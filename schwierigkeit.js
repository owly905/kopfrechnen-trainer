"use strict";

/* T1: Neun feine Stufen. Die Generatoren behalten gen(1..3) — sie werden
   in drei Drittel zerlegt: Stufe 1–3 = leicht (unteres Drittel der
   gen(1)-Schwere), 4–6 = normal (mittleres Drittel der gen(2)), 7–9 =
   schwer (oberes Drittel der gen(3)). Generatoren dürfen einen zweiten
   Parameter annehmen: gen(sg, fein) für feste Feinstufen-Bereiche
   (Vorbild Technik 1, TN2.1). Alle Zahlen, die Auf- und Abstieg
   steuern, stehen oben benannt (T2.9) — Anzeige, Texte und Tests lesen
   sie von hier. */

const SCHWIERIGKEIT = (() => {

  /* Benannte Werte (T2.9): EINE Stelle oben. */
  const WERTE = {
    punkteAuf: 8,          /* richtige Punkte bis zur nächsten Stufe */
    falscheRunter: 3,      /* Falsche in Folge bis eine Stufe runter */
    stufeGeschafft: 5,     /* geschafft ab dieser Stufe (schaltet frei) */
    stufeBeherrscht: 7,    /* beherrscht ab dieser Stufe (grün) */
    tageAbstieg: 14,       /* Tage Pause, nach denen eine Stufe leichter kommt */
    aufgabenGeschafft: 5,  /* mindestens so viele Aufgaben für „geschafft" */
    erfolgGeschafft: 0.75, /* Erfolgswert ab hier (EMA) */
    stufeMax: 9,           /* oberste Stufe (T3: 9 Punkte in der Reihe) */
  };

  /* TN2.2: die letzten FRAGEN_IM_KOPF Fragen je Technik merken (auch
     über Runden hinweg) und nicht wieder stellen, solange es andere
     gibt. speicherLeeren() beim Statistik-Reset aufrufen. */
  const FRAGEN_IM_KOPF = 8;
  const letzteFragen = new Map();

  function merken(nr, frage) {
    if (nr == null || !frage) return;
    const liste = (letzteFragen.get(nr) || []).filter((f) => f !== String(frage));
    liste.push(String(frage));
    while (liste.length > FRAGEN_IM_KOPF) liste.shift();
    letzteFragen.set(nr, liste);
  }

  function speicherLeeren() { letzteFragen.clear(); }

  /* Schwere-Heuristik (T1.2): Zahl der Schritte dominiert, dazu Größe
     der Zahlen in der Frage und Länge der Antwort. Kein Technik-Wissen
     nötig — schritte haben alle Stationen (Paket R/Q/S). */
  function schwere(auf) {
    if (!auf || !auf.frage) return 0;
    const schritte = Array.isArray(auf.schritte) ? auf.schritte.length : 0;
    const zahlen = String(auf.frage).match(/\d+/g) || [];
    const maxStellen = zahlen.reduce((m, z) => Math.max(m, z.length), 0);
    const antwort = String(Array.isArray(auf.antwort) ? auf.antwort.join(",") : auf.antwort);
    return schritte * 3 + maxStellen * 2 + antwort.length;
  }

  function sgVon(stufe) { return stufe <= 3 ? 1 : stufe <= 6 ? 2 : 3; }

  /* T3.1: eine Punktreihe „●●●○|○○○○○" — voll = ●, leer = ○ (die Form
     unterscheidet auch ohne Farbe), Strich nach dem strichNach-ten
     Punkt (0 = kein Strich). Der Strich markiert die geschafft-Linie:
     der erste volle Punkt dahinter (WERTE.stufeGeschafft) heißt
     „geschafft". Liefert nur die Punkt-Spans — aria-hidden und den
     Vorlese-Text setzt der Aufrufer drumherum. */
  function reiheHtml(voll, gesamt, strichNach) {
    const n = Math.min(gesamt, Math.max(0, Math.round(voll) || 0));
    let html = "";
    for (let i = 1; i <= gesamt; i++) {
      html += `<span class="pu-punkt ${i <= n ? "pu-voll" : "pu-leer"}">${i <= n ? "●" : "○"}</span>`;
      if (i === strichNach) html += `<span class="pu-strich"></span>`;
    }
    return html;
  }

  /* T1.2: etwa 15 Aufgaben ziehen, nach Schwere sortieren, ein Drittel
     nehmen. Gleiche Aufgaben (frage) nicht wiederholen — auch nicht
     gegen die vermeide-Liste (zweite Aufgabe derselben Technik in der
     Runde). Ja/Nein bleibt, wie der Generator es mischt. */
  function ziehe(gen, stufe, nr, vermeide) {
    const sg = sgVon(stufe);
    const drittel = stufe <= 3 ? 0 : stufe <= 6 ? 1 : 2;
    /* TN2.2: vermeide (diese Runde) und das Frage-Gedächtnis der
       Technik (letzte 8, über Runden hinweg) zusammen verbieten. */
    const bekannt = nr != null ? letzteFragen.get(nr) || [] : [];
    const verboten = new Set((vermeide || []).map(String).concat(bekannt));
    const pool = [];
    const gesehen = new Set();
    for (let i = 0; i < 40 && pool.length < 15; i++) {
      let a = null;
      try { a = gen(sg); } catch (e) { a = null; }
      if (!a || !a.frage) continue;
      const sig = String(a.frage);
      if (gesehen.has(sig) || verboten.has(sig)) continue;
      gesehen.add(sig);
      pool.push(a);
    }
    if (!pool.length) {
      /* Alle gezogenen Fragen stehen in vermeide (Technik hat sehr wenige
         Varianten) — lieber eine Wiederholung als keine Aufgabe. */
      for (let i = 0; i < 40; i++) {
        try {
          const a = gen(sg);
          if (a && a.frage) { merken(nr, a.frage); return a; }
        } catch (e) { /* weiter */ }
      }
      return null;
    }
    pool.sort((x, y) => schwere(x) - schwere(y));
    const n = pool.length;
    /* TN2.3: Pool unter 15 (der Generator hat weniger Varianten) —
       Drittel wären dort sinnlos (1–2 Aufgaben je Stufe, der Nutzer
       sähe immer dieselben); alle Stufen des Bereichs ziehen aus dem
       ganzen Pool. Das frisst den Stufen-Unterschied bei kleinen
       Vorräten — im TN1-Test als Ausnahme mit Grund. */
    if (n < 15) {
      const auf = pool[Math.floor(Math.random() * pool.length)];
      merken(nr, auf.frage);
      return auf;
    }
    const drittelGrenzen = [Math.max(1, Math.floor(n / 3)), Math.max(1, Math.floor(2 * n / 3))];
    const liste = drittel === 0 ? pool.slice(0, drittelGrenzen[0])
      : drittel === 1 ? pool.slice(drittelGrenzen[0], drittelGrenzen[1])
        : pool.slice(drittelGrenzen[1], n);
    const auswahl = liste.length ? liste : pool;
    const auf = auswahl[Math.floor(Math.random() * auswahl.length)];
    merken(nr, auf.frage);
    return auf;
  }

  /* T1.5-Messung: Mittel-Schwere je Stufe 1..9 (je anzahl Draws). */
  function messung(gen, nr, anzahl) {
    const mittel = [];
    for (let stufe = 1; stufe <= 9; stufe++) {
      let summe = 0, n = 0;
      for (let i = 0; i < (anzahl || 20); i++) {
        const a = ziehe(gen, stufe, nr, []);
        if (a && a.frage) { summe += schwere(a); n++; }
      }
      mittel.push(n ? Math.round(summe / n * 10) / 10 : null);
    }
    return mittel;
  }

  return { WERTE, schwere, ziehe, messung, sgVon, speicherLeeren, reiheHtml };
})();
