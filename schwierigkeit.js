"use strict";

/* T1: Neun feine Stufen. Die Generatoren behalten gen(1..3) — TN1 teilt
   JEDES gen in drei Teile: Stufe 1/4/7 = leichtestes Drittel von
   gen(1)/gen(2)/gen(3), Stufe 2/5/8 = mittleres, Stufe 3/6/9 = schwerstes
   (Drittel-Index (stufe − 1) % 3). Kleine Vorräte: 11–14 Varianten
   ziehen über gleitende Fenster (leichteste/schwerste zwei Drittel,
   mittlere Stufe alles), darunter ganzer Pool — ein Fenster darf nur
   stehen, wenn es mindestens 8 verschiedene Aufgaben hergibt (TN2.3).
   Generatoren dürfen einen zweiten Parameter annehmen: gen(sg, fein)
   für feste Feinstufen-Bereiche (Vorbild Technik 1, TN2.1). Alle Zahlen,
   die Auf- und Abstieg steuern, stehen oben benannt (T2.9) — Anzeige,
   Texte und Tests lesen sie von hier. */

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

  /* Schwere-Heuristik (T1.2, TN1.3): Schritte dominieren, dazu Größe
     der Zahlen in der Frage (Summe der Stellen, nicht nur das Maximum),
     Überträge/Leihen bei a + b und a − b, Länge der Antwort. Kein
     Technik-Wissen nötig — schritte haben alle Stationen (Paket R/Q/S). */
  function schwere(auf) {
    if (!auf || !auf.frage) return 0;
    const schritte = Array.isArray(auf.schritte) ? auf.schritte.length : 0;
    const zahlen = String(auf.frage).match(/\d+/g) || [];
    const stellen = zahlen.reduce((s, z) => s + z.length, 0);
    const antwort = String(Array.isArray(auf.antwort) ? auf.antwort.join(",") : auf.antwort);
    return schritte * 3 + stellen * 2 + 2 * uebertraege(String(auf.frage)) + antwort.length;
  }

  /* TN1.3: Überträge bei a + b, Leihen bei a − b — das erste Muster im
     Fragentext. 69 + 18 (1 Übertrag) ist schwerer als 62 + 31 (keiner). */
  function uebertraege(text) {
    const m = text.match(/(\d+) ?([+−\-–]) ?(\d+)/);
    if (!m) return 0;
    const a = m[1], b = m[3];
    const L = Math.max(a.length, b.length);
    if (m[2] === "+") {
      let n = 0, carry = 0;
      for (let i = 1; i <= L; i++) {
        const da = +a[a.length - i] || 0, db = +b[b.length - i] || 0;
        if (da + db + carry >= 10) { n++; carry = 1; } else carry = 0;
      }
      return n;
    }
    let n = 0, borrow = 0;
    for (let i = 1; i <= L; i++) {
      const da = (+a[a.length - i] || 0) - borrow, db = +b[b.length - i] || 0;
      if (da < db) { n++; borrow = 1; } else borrow = 0;
    }
    return n;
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

  /* TN1.4: Ja/Nein erst auslosen, dann aus dieser Hälfte ziehen.
     Enthält die Liste Ja/Nein-Aufgaben (format „bool"), wird die
     Antwort per Münzwurf gewählt und nur aus dieser Hälfte gezogen —
     sonst ist auf einer Stufe fast immer dieselbe Antwort richtig und
     man kann raten. Nicht-bool-Aufgaben bleiben unangetastet. */
  function boolHalbe(liste) {
    const bools = liste.filter((a) => a.format === "bool");
    if (!bools.length) return liste;
    const wunsch = Math.random() < 0.5;
    let quelle = bools.filter((a) => !!a.antwort === wunsch);
    if (!quelle.length) quelle = bools.filter((a) => !!a.antwort !== wunsch);
    return liste.filter((a) => a.format !== "bool").concat(quelle);
  }

  /* T1.2/TN1: etwa 15 Aufgaben ziehen, nach Schwere ordnen (gleiche
     Schwere zufällig gemischt), das Drittel der Stufe nehmen. Kleine
     Vorräte über Fenster/ganzen Pool (siehe Kopf). Gleiche Aufgaben
     (frage) nicht wiederholen — auch nicht gegen die vermeide-Liste
     (zweite Aufgabe derselben Technik in der Runde). */
  function ziehe(gen, stufe, nr, vermeide) {
    const sg = sgVon(stufe);
    /* TN1.1: Drittel-Index je Stufe — 1/4/7 → 0, 2/5/8 → 1, 3/6/9 → 2. */
    const drittel = (stufe - 1) % 3;
    /* TN3: einstieg() — Techniken, deren gen(1) zu schwer für Stufe 1
       ist, können einen eigenen Einstiegs-Generator haben. Auf Stufe 1
       zieht die App aus IHM (ganzer Pool — alle einstieg-Aufgaben sind
       schon leicht, ein Drittel würde nur Varietät wegnehmen). Weiche
       Abhängigkeit: LP_TECHNIKEN ist nicht in jedem Kontext geladen. */
    let quelle = gen, einstiegAktiv = false;
    if (stufe === 1 && nr != null && typeof LP_TECHNIKEN !== "undefined" && LP_TECHNIKEN) {
      const t = LP_TECHNIKEN[nr];
      if (t && typeof t.einstieg === "function") { quelle = t.einstieg; einstiegAktiv = true; }
    }
    /* TN2.2: vermeide (diese Runde) und das Frage-Gedächtnis der
       Technik (letzte 8, über Runden hinweg) zusammen verbieten. */
    const bekannt = nr != null ? letzteFragen.get(nr) || [] : [];
    const verboten = new Set((vermeide || []).map(String).concat(bekannt));
    const pool = [];
    const gesehen = new Set();
    for (let i = 0; i < 40 && pool.length < 15; i++) {
      let a = null;
      try { a = quelle(sg); } catch (e) { a = null; }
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
          const a = quelle(sg);
          if (a && a.frage) { merken(nr, a.frage); return a; }
        } catch (e) { /* weiter */ }
      }
      return null;
    }
    /* TN1.3: nach Schwere ordnen, gleiche Schwere zufällig mischen
       (sort ist stabil — ohne Zufalls-Remis würde die Reihenfolge des
       Generators durchschimmern). */
    const geordnet = pool
      .map((a) => ({ a, s: schwere(a), z: Math.random() }))
      .sort((x, y) => x.s - y.s || x.z - y.z)
      .map((e) => e.a);
    const n = geordnet.length;
    let liste;
    if (einstiegAktiv) {
      /* TN3: ganzer einstieg-Pool — alle Aufgaben sind Stufe-1-leicht. */
      liste = geordnet;
    } else if (n < 15) {
      /* TN2.3/TN1: kleine Vorräte — harte Drittel wären dort 3–4
         Aufgaben (der Nutzer sähe immer dieselben). Gleitende Fenster
         mit Größe ⌈n/2⌉ + 1: Stufe 1 = die leichtesten, Stufe 3 = die
         schwersten, Stufe 2 = alles; das Fenster überlappt nur knapp,
         die Trennung ist fast so scharf wie bei harten Dritteln. Aber
         nur, wenn jedes Fenster mindestens 8 verschiedene Aufgaben
         hergibt (n ≥ 13), sonst ganzer Pool — flach innerhalb der
         Gruppe, im T4.1-Test strukturell ausgenommen. */
      const fenster = Math.ceil(n / 2) + 1;
      liste = n >= 13 && fenster >= 8
        ? (drittel === 0 ? geordnet.slice(0, fenster)
          : drittel === 1 ? geordnet
          : geordnet.slice(n - fenster, n))
        : geordnet;
    } else {
      const drittelGrenzen = [Math.max(1, Math.floor(n / 3)), Math.max(1, Math.floor(2 * n / 3))];
      liste = drittel === 0 ? geordnet.slice(0, drittelGrenzen[0])
        : drittel === 1 ? geordnet.slice(drittelGrenzen[0], drittelGrenzen[1])
        : geordnet.slice(drittelGrenzen[1], n);
    }
    /* TN1.4: Ja/Nein erst auslosen, dann aus dieser Hälfte ziehen. */
    liste = boolHalbe(liste);
    const auf = liste[Math.floor(Math.random() * liste.length)];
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
