"use strict";

/* T1: Neun feine Stufen. Die Generatoren behalten gen(1..3) — sie werden
   in drei Drittel zerlegt: Stufe 1–3 = leicht (unteres Drittel der
   gen(1)-Schwere), 4–6 = normal (mittleres Drittel der gen(2)), 7–9 =
   schwer (oberes Drittel der gen(3)). Ein Generator darf einen zweiten
   Parameter annehmen: gen(sg, fein) mit fein = 1..9 für feste
   Stufen-Leitern (Vorbild Technik 1). Alle Zahlen, die Auf- und Abstieg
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

  /* Feste Stufen-Leitern (T1.3/T1.4): nr -> 9 Zahlenpaare/Aufgaben,
     Stufe 1 ganz leicht bis Stufe 9. Der Generator mit Leiter nutzt
     gen(sg, fein). Nur Techniken, deren leichtes Drittel zu schwer ist,
     bekommen eine — Station 1 zuerst. */
  const LEITER = {
    1: [[9, 6], [19, 5], [29, 34], [58, 57], [99, 64], [59, 542],
      [398, 75], [297, 468], [689, 578]],
  };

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
    const fein = Math.min(9, Math.max(1, Math.round(stufe) || 1));
    if (nr != null && LEITER[nr]) {
      try { return gen(sg, fein); } catch (e) { /* fällt unten auf Sampling zurück */ }
    }
    const drittel = stufe <= 3 ? 0 : stufe <= 6 ? 1 : 2;
    const pool = [];
    const gesehen = new Set();
    const verboten = new Set((vermeide || []).map(String));
    for (let i = 0; i < 40 && pool.length < 15; i++) {
      let a = null;
      try { a = gen(sg); } catch (e) { a = null; }
      if (!a || !a.frage) continue;
      const sig = a.frage;
      if (gesehen.has(sig) || verboten.has(String(sig))) continue;
      gesehen.add(sig);
      pool.push(a);
    }
    if (!pool.length) {
      /* Alle gezogenen Fragen stehen in vermeide (Technik hat sehr wenige
         Varianten) — lieber eine Wiederholung als keine Aufgabe. */
      for (let i = 0; i < 40; i++) {
        try { const a = gen(sg); if (a && a.frage) return a; } catch (e) { /* weiter */ }
      }
      return null;
    }
    pool.sort((x, y) => schwere(x) - schwere(y));
    const n = pool.length;
    const drittelGrenzen = [Math.max(1, Math.floor(n / 3)), Math.max(1, Math.floor(2 * n / 3))];
    const liste = drittel === 0 ? pool.slice(0, drittelGrenzen[0])
      : drittel === 1 ? pool.slice(drittelGrenzen[0], drittelGrenzen[1])
        : pool.slice(drittelGrenzen[1], n);
    const auswahl = liste.length ? liste : pool;
    return auswahl[Math.floor(Math.random() * auswahl.length)];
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

  return { WERTE, LEITER, schwere, ziehe, messung, sgVon, reiheHtml };
})();
