"use strict";

/* Lernpfad-Tests (Etappe 1 + Etappe 2): Stationen, Voraussetzungen,
   Freischaltung, Stufen, Rundenbau, Einstufungstest, Migration alter
   Daten; Etappe 2: geschafft-Feld (dauerhaft beherrscht), Auffüll-Regel
   (A1) und Zufalls-Lerner (85 % / 70 %, seeded).

   Nur Node: tools/test.js bindet diese Datei NACH den index-Skripten und
   NACH test-stats.js ein (test.html im Browser lädt sie bewusst NICHT —
   die Tests setzen den Fortschritt zurück).

   Ansatz: anders als test-stats.js nutzen diese Tests die Skripte, die
   tools/test.js schon per vm in den Hauptkontext geladen hat (lernpfad.js,
   stats.js, app.js). Der localStorage-Zustand wird vorher gesichert und
   am Ende zurückgesetzt; der Ablauf ist komplett deterministisch
   (LERNPFAD.runde würfelt nicht). */

function start() {
  const fehler = [];
  const tests = [];
  const pruef = (name, fn) => tests.push([name, fn]);
  const gleich = (ist, soll, msg) => {
    if (ist !== soll) throw new Error(`${msg}: ist ${JSON.stringify(ist)}, erwartet ${JSON.stringify(soll)}`);
  };
  const wahr = (b, msg) => { if (!b) throw new Error(msg); };

  /* Skripte geladen? (const-Bindungen liegen im globalen Lexikon-Scope,
     nicht auf globalThis — daher Vorab-Prüfung per typeof) */
  if (typeof LERNPFAD === "undefined" || typeof STATS === "undefined" ||
      typeof EINST === "undefined" || typeof kryptoPool === "undefined" ||
      typeof state === "undefined") {
    fehler.push("[Lernpfad] index-Skripte (lernpfad.js, stats.js, app.js) sind nicht geladen — test-lernpfad.js braucht sie im Hauptkontext.");
    return { anzahl: 0, fehler };
  }

  /* ---------- Zustand sichern ---------- */
  const snap = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    snap.push([k, localStorage.getItem(k)]);
  }
  const altEinst = {
    adaptiv: EINST.adaptiv, anzahl: EINST.anzahl,
    nurDrei: EINST.nurDrei, freiesUeben: EINST.freiesUeben,
  };

  function frisch() {
    STATS.zuruecksetzen();
    LERNPFAD.zuruecksetzen();
    EINST.adaptiv = true;
    EINST.anzahl = 8;
    EINST.nurDrei = false;
    EINST.freiesUeben = false;
  }

  /* Direktes Meistern (T2.6): 56 Richtige genügen — 8 Punkte heben je
     eine Stufe, Stufe 7 ist nach 48 Richtigen erreicht, die letzten 8
     setzen die richtige Antwort AUF Stufe 7 (beherrscht) und Stufe 8.
     EMA bleibt 1, n ist längst über 5 → auch „geschafft" greift. Wie in
     der App (pruefen) wird nach jeder Antwort nachAntwort gerufen —
     sonst zählt die Technik weiter als „nie geschafft" und blockt
     Voraussetzungen, Stationen und die Neue-Technik-Grenze. */
  const kKey = (nr) => LP_TECHNIKEN[nr].key;
  function meistern(nr) {
    for (let i = 0; i < 56; i++) {
      STATS.aktualisieren(kKey(nr), true, 1);
      LERNPFAD.nachAntwort(nr, kKey(nr));
    }
  }

  /* ---------- 1) Struktur ---------- */
  pruef("Struktur: jede gen-Technik in genau einer Station, Theorie draußen", () => {
    frisch();
    const alleGen = Object.keys(LP_TECHNIKEN).map(Number).sort((a, b) => a - b);
    const inStationen = [];
    LERNPFAD_STATIONEN.forEach((st, i) => st.tech.forEach((nr) => {
      wahr(LP_TECHNIKEN[nr], `Station ${i + 1} listet Technik ${nr} ohne Generator (Geist/Eingabefehler)`);
      inStationen.push(nr);
    }));
    gleich(inStationen.length, alleGen.length, "Anzahl Techniken in Stationen");
    gleich(JSON.stringify([...inStationen].sort((a, b) => a - b)), JSON.stringify(alleGen),
      "Stationen decken genau die gen-Techniken ab (nichts fehlt, nichts doppelt)");
    wahr(new Set(inStationen).size === inStationen.length, "keine Technik in zwei Stationen");
    KRYPTO_KATS.forEach((kat) => kat.techniken.forEach((t) => {
      if (!t.gen) wahr(!inStationen.includes(t.nr), `Theorie-Technik ${t.nr} darf in keiner Station stehen`);
    }));
    Object.entries(LERNPFAD_STUFE_BRAUCHT).forEach(([nr, stufen]) => {
      wahr(LP_TECHNIKEN[Number(nr)], `Stufen-Sperre für unbekannte Technik ${nr}`);
      Object.values(stufen).flat().forEach((v) =>
        wahr(LP_TECHNIKEN[v], `Stufen-Sperre ${nr} verweist auf unbekannte Technik ${v}`));
    });
  });

  /* ---------- 2) Voraussetzungen ---------- */
  pruef("Voraussetzungen: existieren, liegen im Lernpfad früher — dadurch keine Zyklen", () => {
    frisch();
    const pos = new Map(LP_REIHENFOLGE.map((nr, i) => [nr, i]));
    Object.entries(LERNPFAD_VORAUS).forEach(([n, vor]) => {
      const nr = Number(n);
      wahr(pos.has(nr), `Voraussetzungen für Technik ${nr}, die nicht im Lernpfad liegt`);
      vor.forEach((v) => {
        wahr(pos.has(v), `Technik ${nr} braucht ${v} — ${v} liegt nicht im Lernpfad`);
        wahr(pos.get(v) < pos.get(nr),
          `Reihenfolge: Technik ${nr} braucht ${v}, aber ${v} kommt erst später`);
      });
    });
    /* Ein Zyklus würde zwei einander widersprechende „früher"-Forderungen
       brauchen — mit pos.get(v) < pos.get(nr) für alle Kanten ausgeschlossen. */
  });

  /* ---------- 3) Neuer Nutzer ---------- */
  pruef("Neuer Nutzer: nur Station 1, alles „leicht“, Lernkarten, max. 2 neue pro Runde", () => {
    frisch();
    gleich(LERNPFAD.aktuelleStation(), 0, "startet in Station 1");
    gleich(LERNPFAD.naechsteNeue().nr, 1, "erste neue Technik ist 1");

    const picks = LERNPFAD.runde(8);
    gleich(picks.length, 8, "erste Runde hat 8 Aufgaben (am Anfang mit neuen aufgefüllt)");
    picks.forEach((p) => {
      gleich(LERNPFAD.stationVonNr(p.nr), 0, `Technik ${p.nr} kommt aus Station 1`);
      gleich(p.stufe, 1, `Technik ${p.nr} startet auf „leicht"`);
      wahr(LERNPFAD.istFrei(p.nr), `Technik ${p.nr} ist frei`);
      wahr(p.lerneKarte, `neue Technik ${p.nr} trägt eine Lernkarte`);
      wahr(p.katTitel.startsWith("Station 1:"), `Kontextzeile für ${p.nr}`);
    });
    gleich(new Set(picks.map((p) => p.nr)).size, 4, "leerer Wiederholungs-Pool: 4 neue (2 + Auffüllen)");

    picks.forEach((p) => { STATS.aktualisieren(p.key, true, 1); LERNPFAD.karteGemerkt(p.nr); });

    /* zweite Runde: nur 1 neue Technik (12 ist die letzte freie aus
       Station 1 — Station 2 ist noch geschlossen, 80%-Regel), Rest
       Wiederholung aus dem Pool */
    const r2 = LERNPFAD.runde(8);
    gleich(r2.length, 8, "zweite Runde voll");
    const neue2 = [...new Set(r2.filter((p) => p.lerneKarte).map((p) => p.nr))];
    gleich(neue2.length, 1, "nur 1 neue: Station 2 noch geschlossen (80 % fehlen)");
    wahr(neue2.includes(12), "zuerst die letzte freie Technik aus Station 1 (12)");
    gleich(LERNPFAD.istStationOffen(1), false, "Station 2 bleibt zu (4/13 beherrscht)");
    r2.forEach((p) => {
      gleich(LERNPFAD.stationVonNr(p.nr), 0, `Technik ${p.nr} stammt aus der offenen Station 1`);
      if (neue2.includes(p.nr)) wahr(p.lerneKarte, `neue Technik ${p.nr} mit Lernkarte`);
      else wahr(!p.lerneKarte, `Wiederholung ${p.nr}: keine Karte mehr (einmal gesehen genügt)`);
    });
  });

  /* ---------- 4) Perfekter Lerner ---------- */
  pruef("Perfekter Lerner: volle Runden, nie Gesperrtes, am Ende alles beherrscht (Stufe 7 + richtig)", () => {
    frisch();
    let runden = 0;
    let alle = false;
    while (runden < 4000) {
      const picks = LERNPFAD.runde(8);
      gleich(picks.length, 8, `perfekte Runde ${runden + 1} muss 8 Aufgaben haben`);
      picks.forEach((p) => {
        wahr(LERNPFAD.istFrei(p.nr), `Runde ${runden + 1}: gesperrte Technik ${p.nr} wurde angeboten`);
        STATS.aktualisieren(p.key, true, 1);
        LERNPFAD.nachAntwort(p.nr, p.key);
      });
      runden++;
      if (LP_REIHENFOLGE.every((nr) => LERNPFAD.istBeherrscht(nr))) { alle = true; break; }
    }
    wahr(alle, `Perfekter Lerner beherrscht nach ${runden} Runden noch nicht alles`);
    LP_REIHENFOLGE.forEach((nr) => wahr(LERNPFAD.istBeherrscht(nr), `Technik ${nr} muss beherrscht sein`));

    /* T2: beherrscht = richtig auf Stufe 7 (bei Sperre die höchste erlaubte).
       Die gespeicherte Stufe ist dann mindestens so hoch. */
    LP_REIHENFOLGE.forEach((nr) => {
      const e = STATS.daten.t[LP_TECHNIKEN[nr].key];
      const nötig = Math.min(SCHWIERIGKEIT.WERTE.stufeBeherrscht, LERNPFAD.stufeFuer(nr, 9));
      wahr(e.stufe >= nötig, `Technik ${nr}: Stufe ${e.stufe} liegt unter ${nötig}`);
    });
  });

  /* ---------- 5) 70-%-Lerner ---------- */
  pruef("70-%-Lerner: volle Runden, nie Gesperrtes, nirgends dauerhaft hängen", () => {
    frisch();
    /* Deterministisch: je Technik 3 Falsche, dann 7 Richtige (Lernphase 70 %),
       danach gefestigt — wie echte Lerner nach Wiederholungen. */
    const zaehler = new Map();
    const istRichtig = (key) => {
      const c = zaehler.get(key) || 0;
      zaehler.set(key, c + 1);
      return c >= 10 || (c % 10) >= 3;
    };
    let runden = 0;
    let alle = false;
    while (runden < 5000) {
      const picks = LERNPFAD.runde(8);
      gleich(picks.length, 8, `70-%-Runde ${runden + 1} muss 8 Aufgaben haben`);
      picks.forEach((p) => {
        wahr(LERNPFAD.istFrei(p.nr), `70-%: gesperrte Technik ${p.nr} wurde angeboten`);
        STATS.aktualisieren(p.key, istRichtig(p.key), 1);
        LERNPFAD.nachAntwort(p.nr, p.key);
      });
      runden++;
      if (LP_REIHENFOLGE.every((nr) => LERNPFAD.istBeherrscht(nr))) { alle = true; break; }
    }
    wahr(alle, `70-%-Lerner kommt nach ${runden} Runden nicht durch alle Stationen (hängt)`);
    /* „einmal frei bleibt frei": der Wert darf sinken, die Freiheit nicht */
    const eine = LP_REIHENFOLGE[0];
    for (let i = 0; i < 6; i++) STATS.aktualisieren(LP_TECHNIKEN[eine].key, false, 1);
    wahr(!LERNPFAD.istBeherrscht(eine), "nach 6 Falschen nicht mehr beherrscht");
    wahr(LERNPFAD.istFrei(eine), "einmal frei bleibt frei (Freischaltung ist dauerhaft)");
    gleich(LERNPFAD.runde(8).length, 8, "Runde bleibt trotzdem voll");
  });

  /* ---------- 6) Schwierigkeit ---------- */
  pruef("Stufen: 8 Punkte hoch, 3 Falsche runter (nie unter 0/1), Sperre kappe; Curriculum wie Modus 2 (TN4)", () => {
    frisch();
    const k2 = LP_TECHNIKEN[2].key;
    const k10 = LP_TECHNIKEN[10].key;
    gleich(STATS.stufe(k2), 1, "neue Technik: Stufe 1");
    for (let i = 0; i < 7; i++) STATS.aktualisieren(k2, true, 1);
    gleich(STATS.stufe(k2), 1, "7 Punkte: noch Stufe 1");
    STATS.aktualisieren(k2, true, 1);
    gleich(STATS.stufe(k2), 2, "8 Punkte: Stufe 2");
    gleich(STATS.daten.t[k2].punkte, 0, "Punkte nach dem Aufstieg wieder bei 0");
    STATS.aktualisieren(k2, false, 1);
    gleich(STATS.daten.t[k2].punkte, 0, "Falsch bei 0 Punkten: bleibt 0 (nie unter 0)");
    STATS.aktualisieren(k2, false, 1);
    gleich(STATS.stufe(k2), 2, "2 Falsche: noch keine Stufe gewechselt");
    STATS.aktualisieren(k2, false, 1);
    gleich(STATS.stufe(k2), 1, "3 Falsche in Folge: Stufe runter (nie unter 1)");
    gleich(STATS.daten.t[k2].punkte, 0, "Punkte nach dem Abstieg wieder bei 0");
    /* T2.6: Stufe 7 von Technik 2 braucht geschaffte Technik 10 —
       bis dahin kappen Stufen-Sperren auf die mittleren Stufen */
    gleich(LERNPFAD.stufeFuer(2, 7), 6, "Stufe 7 von Technik 2 ist gesperrt (Technik 10 fehlt)");
    gleich(LERNPFAD.stufeFuer(2, 9), 6, "auch Stufe 9 von Technik 2 kapppt auf 6");
    meistern(10);
    gleich(LERNPFAD.stufeFuer(2, 7), 7, "nach Technik 10: Stufe 7 frei");
    /* Curriculum-Keys (t…): TN4 — dieselben Punkte-Regeln wie Modus 2,
       neue Tricks starten auf Stufe 1 (kein Klassifikations-Sprung mehr) */
    const tk = "t1:zerlegen";
    gleich(STATS.stufe(tk), 1, "neuer Trick: Stufe 1");
    STATS.aktualisieren(tk, true, 1);
    gleich(STATS.stufe(tk), 1, "1 Punkt: noch Stufe 1");
    for (let i = 0; i < 7; i++) STATS.aktualisieren(tk, true, 1);
    gleich(STATS.stufe(tk), 2, "8 Punkte: Stufe 2 — dieselben Regeln wie in Modus 2");
    /* T2.10: feste Stufe bleibt leicht/normal/schwer = mittleres Drittel */
    EINST.adaptiv = false;
    EINST.stufe = 2;
    gleich(STATS.stufe(k2), 5, "feste Stufe „normal“: Stufe 5");
    EINST.stufe = 1;
    gleich(STATS.stufe(k2), 2, "feste Stufe „leicht“: Stufe 2");
    EINST.stufe = 3;
    gleich(STATS.stufe(k2), 8, "feste Stufe „schwer“: Stufe 8");
    EINST.adaptiv = true;
    /* T2.4: mehr als 14 Tage Pause → nächste Aufgabe eine Stufe leichter
       (die gespeicherte Stufe bleibt) */
    STATS.daten.t[k2].stufe = 6;
    STATS.daten.t[k2].maxStufe = 6;
    STATS.daten.t[k2].letzte = "2026-12-01";   /* weit zurück (Testlauf Ende Dez. 2026) */
    gleich(stufeFuerEintrag({ key: k2, nr: 2 }), 5, "Pause > 14 Tage: nächste Aufgabe eine Stufe leichter (6 − 1)");
    STATS.daten.t[k2].letzte = null;
    gleich(stufeFuerEintrag({ key: k2, nr: 2 }), 6, "ohne Pause: wieder die gespeicherte Stufe");
  });

  /* ---------- 7) Freischaltregeln ---------- */
  pruef("Freischaltung: geschafft ab 5 Aufgaben & EMA ≥ 0,75 & Stufe 5; Voraussetzungen öffnen", () => {
    frisch();
    const k5 = LP_TECHNIKEN[5].key;   /* keine Voraussetzungen */
    for (let i = 0; i < 4; i++) STATS.aktualisieren(k5, true, 1);
    gleich(LERNPFAD.istGeschafft(5), false, "4 Aufgaben: noch nicht geschafft (mind. 5)");
    gleich(LERNPFAD.istFrei(6), false, "Technik 6 gesperrt, solange Voraussetzung 5 fehlt");
    STATS.aktualisieren(k5, false, 1);   /* 4 richtig, 1 falsch → EMA 0,75, aber nur Stufe 1 */
    gleich(LERNPFAD.istGeschafft(5), false, "5 Aufgaben, EMA 0,75, aber Stufe 1: nicht geschafft");
    gleich(LERNPFAD.istBeherrscht(5), false, "beherrscht ist strenger: richtig auf Stufe 7 fehlt");
    meistern(5);   /* treibt die Stufe hoch (löst geschafft UND beherrscht aus) */
    gleich(LERNPFAD.istGeschafft(5), true, "Stufe 5 erreicht: geschafft (schaltet frei)");
    gleich(LERNPFAD.istBeherrscht(5), true, "richtig auf Stufe 7: beherrscht");
    gleich(LERNPFAD.istFrei(6), true, "Technik 6 frei, weil 5 (geschafft) Voraussetzung erfüllt");
    /* knapp daneben: EMA unter 75 % reicht nicht — Stufe wird nachgezogen */
    frisch();
    const k9 = LP_TECHNIKEN[9].key;
    STATS.aktualisieren(k9, false, 1);
    for (let i = 0; i < 4; i++) STATS.aktualisieren(k9, true, 1);   /* EMA 0,68 */
    STATS.daten.t[k9].stufe = 5;
    STATS.daten.t[k9].maxStufe = 5;
    gleich(LERNPFAD.istGeschafft(9), false, "5 Aufgaben, Stufe 5, aber EMA 0,68: nicht geschafft");
    STATS.aktualisieren(k9, true, 1);   /* EMA steigt über 0,75 */
    gleich(STATS.geschafft(k9, 9), true, "EMA über 75 %: geschafft-Regel greift");
    LERNPFAD.nachAntwort(9, k9);   /* wie in der App: Regel erfüllt → dauerhaft */
    gleich(LERNPFAD.istGeschafft(9), true, "nachAntwort trägt in die dauerhafte Liste");
    /* unbekannte Nummern sperren nichts (221+ gehört seit Paket 10
       zu Station 14 — hier jetzt eine wirklich unbekannte Nummer) */
    gleich(LERNPFAD.istFrei(999), true, "unbekannte Technik sperrt nichts");
  });

  /* ---------- 8) Einstufungstest ---------- */
  pruef("Einstufungstest: 1 Aufgabe je Technik, 3 bei Ja/Nein — alle müssen richtig sein", () => {
    frisch();
    const picks = LERNPFAD.einstufung(0);
    gleich(picks.length, 13, "Station 1: 13 Aufgaben (je 1 pro Technik — keine Ja/Nein hier)");
    picks.forEach((p) => {
      gleich(LERNPFAD.stationVonNr(p.nr), 0, "nur Techniken aus Station 1");
      gleich(p.stufe, 5, `Einstufung: Stufe 5 (T2.10), nicht ${p.stufe}`);
      wahr(!p.lerneKarte, "Einstufung ohne Lernkarte");
      wahr(p.aufgabe && p.aufgabe.frage, `Aufgabe für Technik ${p.nr} mitgeliefert`);
    });
    /* Station 5 enthält Technik 10 (Voraussetzung 5) — gesperrt, aber testbar */
    wahr(LERNPFAD.einstufung(4).some((p) => p.nr === 10), "gesperrte Technik 10 ist im Einstufungstest");
    /* Ja/Nein-Technik (Teilbarkeit, Station 3): drei Aufgaben, alle müssen richtig sein */
    const b = LERNPFAD.einstufung(2).filter((p) => p.nr === 77);
    gleich(b.length, 3, "Ja/Nein-Technik 77 hat 3 Aufgaben im Einstufungstest");
    b.forEach((p) => gleich(p.aufgabe.format, "bool", "Technik 77 fragt Ja/Nein"));
    /* Auswertung: nur vollständig richtige Techniken werden eingestuft */
    state.einstufung = 2;
    state.aufgaben = b;
    state.protokoll = [];
    gleich(einstufungUebernehmen().length, 1, "Gruppe für Technik 77 angelegt");
    wahr(!LERNPFAD.istBeherrscht(77), "unbeantwortet: nichts eingestuft");
    state.protokoll = b.map((p) => ({ key: p.key, nr: p.nr, titel: p.titel, ok: true }));
    einstufungUebernehmen();
    wahr(LERNPFAD.istBeherrscht(77), "alle 3 richtig: 77 gilt als beherrscht");
    /* 2 richtig, 1 falsch -> nicht bestanden */
    LERNPFAD.zuruecksetzen();
    const b2 = LERNPFAD.einstufung(2).filter((p) => p.nr === 77);
    state.einstufung = 2;
    state.aufgaben = b2;
    state.protokoll = b2.map((p, i) => ({ key: p.key, nr: p.nr, titel: p.titel, ok: i < 2 }));
    einstufungUebernehmen();
    wahr(!LERNPFAD.istBeherrscht(77), "2 von 3 richtig: nicht bestanden");
    /* Abbruch: nur vollständig beantwortete Techniken zählen */
    LERNPFAD.zuruecksetzen();
    const b3 = LERNPFAD.einstufung(2).filter((p) => p.nr === 77);
    state.einstufung = 2;
    state.aufgaben = b3;
    state.protokoll = b3.slice(0, 2).map((p) => ({ key: p.key, nr: p.nr, titel: p.titel, ok: true }));
    einstufungUebernehmen();
    wahr(!LERNPFAD.istBeherrscht(77), "Abbruch bei 2/3 beantwortet: nicht übernommen");
    /* dauerhaft (Einstufung lebt in kr.lernpfad, nicht in kr.stats) */
    LERNPFAD.einstufen([1, 3, 4]);
    [1, 3, 4].forEach((nr) => wahr(LERNPFAD.istBeherrscht(nr), `Technik ${nr} gilt als beherrscht`));
    gleich(LERNPFAD.einstufung(0).length, 10, "nach der Einstufung sind 3 Techniken erledigt");
    STATS.zuruecksetzen();
    [1, 3, 4].forEach((nr) => wahr(LERNPFAD.istBeherrscht(nr), `Technik ${nr} bleibt eingestuft`));
    state.einstufung = null;
    state.aufgaben = [];
    state.protokoll = [];
  });

  /* ---------- 9) Migration alter Daten / alter Exporte ---------- */
  pruef("Migration: alter Export ohne stufe/folge — Werte bleiben, Stufen werden abgeleitet", () => {
    frisch();
    const k93 = LP_TECHNIKEN[93].key;
    const k2 = LP_TECHNIKEN[2].key;
    const alt = {
      t: {
        [k93]: { n: 12, r: 11, ema: 0.95, zeiten: [2.5], letzte: "2026-12-01" },
        [k2]: { n: 6, r: 2, ema: 0.4, zeiten: [], letzte: "2026-12-02" },
      },
      serie: { letzter: "2026-12-02", anzahl: 3 },
      heute: 4,
      gesamt: 18,
    };
    STATS.importieren(JSON.stringify(alt));
    const e93 = STATS.daten.t[k93];
    gleich(e93.n, 12, "n bleibt erhalten");
    gleich(STATS.daten.gesamt, 18, "gesamt bleibt erhalten");
    gleich(STATS.daten.serie.anzahl, 3, "Serie bleibt erhalten");
    gleich(e93.stufe, 7, "alte „sicher“-Technik: Migration 3 → 7");
    gleich(e93.folge, 0, "folge-Default 0");
    gleich(STATS.daten.t[k2].stufe, 1, "alte „schwach“-Technik: Stufe 1 abgeleitet");
    wahr(LERNPFAD.istBeherrscht(93), "93 zählt als beherrscht (n ≥ 5, EMA ≥ 0,75)");
    wahr(LERNPFAD.istFrei(93), "93 ist frei");
    wahr(LERNPFAD.istFrei(2), "schon geübte Technik bleibt frei (alte Statistik)");
    wahr(!LERNPFAD.istFrei(6), "nie geübte Technik 6 bleibt gesperrt (Voraussetzung 5 fehlt)");
    /* neuer Export enthält stufe/folge UND kr.lernpfad und übersteht einen Re-Import */
    LERNPFAD.karteGemerkt(2);
    const exportJson = STATS.exportieren();
    wahr(JSON.parse(exportJson).lernpfad != null, "Export enthält kr.lernpfad");
    wahr(JSON.parse(exportJson).lernpfad.karten.includes(2), "Lernkarte im Export");
    STATS.importieren(exportJson);
    gleich(STATS.daten.t[k93].stufe, 7, "stufe überlebt den Re-Import");
    gleich(STATS.daten.t[k93].n, 12, "n überlebt den Re-Import");
    wahr(LERNPFAD.karteGesehen(2), "Lernkarte überlebt den Re-Import");
    /* alter Export OHNE lernpfad-Feld: Import lässt den vorhandenen
       Lernpfad unangetastet (hier: Einstufung von 1 bleibt bestehen) */
    LERNPFAD.einstufen([1]);
    const altOhne = JSON.parse(STATS.exportieren());
    delete altOhne.lernpfad;
    STATS.importieren(JSON.stringify(altOhne));
    wahr(LERNPFAD.istBeherrscht(1), "alter Export: Einstufung von 1 bleibt erhalten");
    gleich(LERNPFAD.einstufung(0).length, 12, "alter Export: 1 zählt als erledigt (13-1)");
  });

  /* ---------- 9b) TN4-Migration: Modus 1 erbt die bisherige Stufe ---------- */
  pruef("TN4-Migration: t…-Keys erben die bisherige Stufe (sicher 7, ok 4, schwach 1, neu 1), k…-Keys bleiben", () => {
    frisch();
    const k9 = LP_TECHNIKEN[9].key;
    const alt = {
      t: {
        "t9:bsp-sicher": { n: 20, r: 19, ema: 0.96, zeiten: [], letzte: "2026-12-05" },
        "t9:bsp-schwach": { n: 6, r: 2, ema: 0.4, zeiten: [], letzte: "2026-12-05" },
        "t9:bsp-ok": { n: 8, r: 6, ema: 0.8, zeiten: [], letzte: "2026-12-05" },
        "t9:bsp-neu": { n: 0, r: 0, ema: null, zeiten: [], letzte: null },
        /* k…-Key mit bereits geführter Stufe (Stand nach T2) — unangetastet */
        [k9]: { n: 4, r: 4, ema: 1, zeiten: [], letzte: "2026-12-05",
          stufe: 9, folge: 0, punkte: 2, maxStufe: 9, maxOkStufe: 9 },
      },
      serie: { letzter: "2026-12-05", anzahl: 2 },
      heute: 1,
      gesamt: 38,
    };
    STATS.importieren(JSON.stringify(alt));
    gleich(STATS.daten.t["t9:bsp-sicher"].stufe, 7, "„sicher“-Trick erbt Stufe 7");
    gleich(STATS.daten.t["t9:bsp-schwach"].stufe, 1, "„schwach“-Trick erbt Stufe 1");
    gleich(STATS.daten.t["t9:bsp-ok"].stufe, 4, "„ok“-Trick erbt Stufe 4");
    gleich(STATS.daten.t["t9:bsp-neu"].stufe, 1, "nie geübter Trick startet auf Stufe 1");
    gleich(STATS.daten.t[k9].stufe, 9, "k…-Key: geführte Stufe bleibt unangetastet");
    gleich(STATS.daten.v, 4, "Datenstand 4 ist vermerkt");
    /* ab jetzt zählen die Punkte auch für t…-Keys (Punkte-Regeln wie Modus 2) */
    STATS.aktualisieren("t9:bsp-neu", true, 1);
    gleich(STATS.daten.t["t9:bsp-neu"].punkte, 1, "erster Punkt beim t…-Key");
    /* Re-Import des neuen Exports: die ererbten Stufen bleiben (v gesetzt) */
    STATS.importieren(STATS.exportieren());
    gleich(STATS.daten.t["t9:bsp-sicher"].stufe, 7, "Re-Import: ererbte Stufe bleibt");
    gleich(STATS.daten.t["t9:bsp-neu"].punkte, 1, "Re-Import: Punkte bleiben");
  });

  /* ---------- 10) App-Filter (kryptoPool) ---------- */
  pruef("App-Filter: „Alle gemischt“ zeigt nur freie Techniken, „Freies Üben“ alles", () => {
    frisch();
    const katAlt = state.kat;
    state.kat = "alle";
    const pool = kryptoPool();
    /* frei ohne Vorbedingung UND in der offenen Station 1: 1, 3, 4, 5, 12 —
       die anderen Vorbedingungs-freien (15, 17, 27, 33, 75, 76, 119, …)
       liegen in noch geschlossenen Stationen */
    gleich(pool.length, 5, "frisch: nur die freien Techniken der offenen Station 1");
    [1, 3, 4, 5, 12].forEach((nr) =>
      wahr(pool.some((e) => e.nr === nr), `Technik ${nr} muss im freien Pool sein`));
    [15, 17, 27, 33, 75, 76, 119, 125, 126, 127].forEach((nr) =>
      wahr(!pool.some((e) => e.nr === nr), `Technik ${nr} liegt in geschlossener Station`));
    EINST.freiesUeben = true;
    gleich(kryptoPool().length, Object.keys(LP_TECHNIKEN).length,
      "Freies Üben: alle Techniken im Pool");
    EINST.freiesUeben = false;
    state.kat = katAlt;
  });

  /* ---------- 11) Stationen öffnen ---------- */
  pruef("Stationen: 80 %-Regel öffnet, einmal offen bleibt offen, istFrei prüft die Station", () => {
    frisch();
    gleich(LERNPFAD.istStationOffen(0), true, "Station 1 offen");
    gleich(LERNPFAD.istStationOffen(1), false, "Station 2 zu");
    wahr(!LERNPFAD.istFrei(15), "Technik 15 gesperrt (Station 2 zu)");
    wahr(!LERNPFAD.istFrei(119), "Technik 119 gesperrt (Station 6 zu) trotz leerer Voraussetzungen");
    const fh = LERNPFAD.fehlt(119);
    gleich(fh.station, 5, "fehlt meldet Station 6 als Hindernis");
    gleich(fh.vor.length, 0, "keine Voraussetzungen — Liste bleibt leer");
    /* 10 von 13 beherrscht: noch zu (10 < 0,8 · 13 = 10,4) */
    [1, 3, 4, 5, 6, 7, 8, 9, 11, 12].forEach(meistern);
    gleich(LERNPFAD.istStationOffen(1), false, "10/13 = 77 %: Station 2 zu");
    meistern(13);   /* 11/13 = 84,6 % */
    gleich(LERNPFAD.istStationOffen(1), true, "11/13 ≥ 80 %: Station 2 offen");
    wahr(LERNPFAD.istFrei(15), "Technik 15 jetzt frei");
    wahr(!LERNPFAD.istFrei(16), "Technik 16 braucht 15");
    meistern(15);
    wahr(LERNPFAD.istFrei(16), "Technik 16 frei, weil 15 beherrscht ist");
    /* einmal offen bleibt offen: Beherrschung unter 80 % drücken */
    STATS.aktualisieren(kKey(13), false, 1);
    STATS.aktualisieren(kKey(13), false, 1);
    gleich(LERNPFAD.istBeherrscht(13), false, "Technik 13 wieder unbeherrscht (EMA < 0,75)");
    wahr(LERNPFAD.istGeschafft(13), "einmal beherrscht: bleibt dauerhaft geschafft");
    gleich(LERNPFAD.istStationOffen(1), true, "einmal offen bleibt offen (geschafft zählt, nicht der aktuelle Wert)");
  });

  /* ---------- 12) Rundenbau ---------- */
  pruef("Rundenbau: Festigungs-Viertel (beherrscht, Rotation), Bremsen ab 6 offenen", () => {
    frisch();
    /* Station 1 komplett beherrscht, Station 2 zu 11/16 — Station 2 offen */
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].forEach(meistern);
    const r1 = LERNPFAD.runde(8);
    gleich(r1.length, 8, "Runde voll");
    gleich(r1.filter((p) => p.grund === "festigung").length, 2, "2 von 8 als Festigung");
    r1.filter((p) => p.grund === "festigung").forEach((p) =>
      wahr(LERNPFAD.istBeherrscht(p.nr), `Festigung ${p.nr} muss beherrscht sein`));
    gleich([...new Set(r1.filter((p) => p.grund === "neu").map((p) => p.nr))].length, 2,
      "2 neue Techniken (offen < 6)");
    r1.filter((p) => p.grund.startsWith("neu")).forEach((p) =>
      wahr(LERNPFAD.istFrei(p.nr), `neue Technik ${p.nr} frei`));
    /* Rotation: 4 Runden ohne Antworten — verschiedene Festigungs-Techniken */
    const festNrs = new Set();
    for (let i = 0; i < 4; i++) {
      LERNPFAD.runde(8).filter((p) => p.grund === "festigung").forEach((p) => festNrs.add(p.nr));
    }
    wahr(festNrs.size >= 6, `Rotation über den Runden-Zähler: ${festNrs.size} verschiedene in 4 Runden`);
    /* Bremsen: offen ≥ 6 → keine neuen Techniken mehr */
    [26, 27, 28, 31].forEach((nr) => STATS.aktualisieren(kKey(nr), true, 1));   /* geübt, unbeherrscht */
    meistern(28); meistern(30);   /* 15/16 beherrscht → Station 3 öffnet */
    [33, 75, 76, 77].forEach((nr) => STATS.aktualisieren(kKey(nr), true, 1));
    const offenVor = LP_REIHENFOLGE.filter((nr) =>
      LERNPFAD.istFrei(nr) && (STATS.daten.t[LP_TECHNIKEN[nr].key] || {}).n > 0 &&
      !LERNPFAD.istGeschafft(nr)).length;
    wahr(offenVor >= 6, `Aufbau: ${offenVor} geübte, nie geschaffte Techniken (≥ 6 erwartet)`);
    const rb = LERNPFAD.runde(8);
    gleich(rb.length, 8, "Runde bleibt voll");
    gleich(rb.filter((p) => p.grund.startsWith("neu")).length, 0,
      "Bremsen: keine neuen Techniken bei 6+ offenen");
  });

  /* ---------- 13) Simulationen: 100 %, seeded 85 % und 70 % ---------- */
  pruef("Simulationen: Runden ab 5 voll, nie geschlossene Stationen, Bremsen — 100 % und 85 % lernen durch, 70 % kommt vorwärts", () => {
    /* Seeded Zufalls-Lerner (mulberry32, fester Startwert): jede Antwort
       ist mit Wahrscheinlichkeit quote richtig — dauerhaft, nicht wie
       früher „am Anfang schlecht, dann gefestigt". Wie in der App zählt
       jede Antwort auch für geschafft (nachAntwort). */
    /* Obergrenze je Lauf: mit Station 16 (Paket 12) braucht der
       100-%-Lerner mehr Runden — 2500 reichten für 15 Stationen. */
    const OBERGRENZE = 4000;
    const mulberry32 = (seed) => () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    function sim(quote, laenge, seed) {
      frisch();
      const rng = mulberry32(seed);
      const zuFall = quote >= 1 ? () => true : () => rng() < quote;
      const letzteRunde = new Map();
      let maxPause = 0, maxOffen = 0, maxStation = 0;
      const stationMarks = {};
      let runde = 0, fertig = false, stationFehler = 0, bremseFehler = 0, kurzAb5 = 0;
      let gesamt = 0, aufStation1 = null;   /* T4.2: Aufgaben-Zähler */
      /* T2/T4: der neue Stufenaufstieg (8 Punkte je Stufe) macht den
         Lernpfad gewollt viel länger als früher — Obergrenze von 300 auf
         2500 Runden erhöht; die niedrigen Quoten laufen bewusst bis zum
         Anschlag, um „hängt nirgends" zu zeigen. Der Schwanz (VORAUS-
         Kette 214→220, Station 13) grindet sequenziell und braucht die
         letzten ~100 Runden. Station 16 (Paket 12) verlängert den
         Pfad erneut — Obergrenze jetzt OBERGRENZE. */
      while (runde < OBERGRENZE) {
        runde++;
        const offenVor = LP_REIHENFOLGE.filter((nr) =>
          LERNPFAD.istFrei(nr) && !!(STATS.daten.t[LP_TECHNIKEN[nr].key] || {}).n &&
          !LERNPFAD.istGeschafft(nr)).length;
        maxOffen = Math.max(maxOffen, offenVor);
        const picks = LERNPFAD.runde(laenge);
        if (runde >= 5 && picks.length !== laenge) kurzAb5++;
        picks.forEach((p) => {
          const stat = LERNPFAD.stationVonNr(p.nr);
          if (stat >= 0 && !LERNPFAD.istStationOffen(stat)) stationFehler++;
          wahr(LERNPFAD.istFrei(p.nr), `Runde ${runde}: gesperrte Technik ${p.nr} angeboten`);
          if (offenVor >= 6 && p.grund.startsWith("neu")) bremseFehler++;
          const letzte = letzteRunde.get(p.nr);
          if (letzte != null) maxPause = Math.max(maxPause, runde - letzte - 1);
          letzteRunde.set(p.nr, runde);
          const ok = zuFall();
          STATS.aktualisieren(p.key, ok, 1);
          LERNPFAD.nachAntwort(p.nr, p.key);
        });
        gesamt += picks.length;
        if (aufStation1 == null &&
            LERNPFAD_STATIONEN[0].tech.every((nr) => LERNPFAD.istGeschafft(nr))) {
          aufStation1 = gesamt;   /* T4.2: Aufgaben bis Station 1 komplett */
        }
        const initialeNeu = [...new Set(picks.filter((p) => p.grund === "neu").map((p) => p.nr))];
        if (initialeNeu.length > 2) bremseFehler++;
        let st = 0;
        while (LERNPFAD.istStationOffen(st + 1)) st++;
        maxStation = Math.max(maxStation, st);
        if (LP_REIHENFOLGE.every((nr) => LERNPFAD.istGeschafft(nr))) { fertig = true; break; }
        if ([50, 100, 250, 500, 1000].includes(runde)) stationMarks[runde] = LERNPFAD.aktuelleStation() + 1;
      }
      gleich(stationFehler, 0, "nie eine Technik aus geschlossener Station");
      gleich(bremseFehler, 0, "Neue-Technik-Grenze verletzt");
      gleich(kurzAb5, 0, "Runden ab Runde 5 sind immer voll");
      /* Ziele: 100 % lernt alles; 85 % kommt bis Station 10; 70 % schafft
         mindestens Station 4 — Schwankungen fangen sich, weil geschafft
         dauerhaft zählt und Blockaden nicht mehr ewig halten. */
      if (quote >= 1) wahr(fertig, `100 % (Länge ${laenge}) lernt innerhalb von ${OBERGRENZE} Runden alles`);
      if (quote === 0.85) wahr(LERNPFAD.istStationOffen(9), `85 % (Länge ${laenge}, Seed ${seed}) erreicht Station 10`);
      if (quote === 0.7) wahr(LERNPFAD.istStationOffen(3), `70 % (Länge ${laenge}, Seed ${seed}) erreicht Station 4`);
      return {
        quote: `${Math.round(quote * 100)} %`, laenge, seed,
        fertig: fertig ? "ja" : "nein", station: maxStation + 1,
        stationen: [50, 100, 250, 500, 1000].map((m) => stationMarks[m] == null ? "✓" : stationMarks[m]),
        maxOffen, maxPause, station1: aufStation1, aufgaben: gesamt,
      };
    }

    const ergebnisse = [];
    [8, 10, 12].forEach((laenge) => ergebnisse.push(sim(1, laenge, 0)));
    [0.85, 0.7].forEach((quote) => {
      [8, 12].forEach((laenge) => {
        for (let seed = 1; seed <= 3; seed++) ergebnisse.push(sim(quote, laenge, seed));
      });
    });
    console.log(`  Simulationen (${OBERGRENZE} Runden Obergrenze; Stationen nach Runde 50/100/250/500/1000, „✓“ = schon fertig):`);
    ergebnisse.forEach((e) =>
      console.log(`  Lerner ${e.quote}${e.seed ? ` · Seed ${e.seed}` : ""} · Länge ${e.laenge} — fertig ${e.fertig}, ` +
        `Station ${e.station} · Stationen: ${e.stationen.join("/")} · max. offen (nie geschafft): ${e.maxOffen} · ` +
        `max. Wiederholungspause: ${e.maxPause} Runden · Aufgaben bis Station 1: ` +
        `${e.station1 == null ? "nicht geschafft" : e.station1} · Aufgaben gesamt: ${e.aufgaben}`));
  });

  /* ---------- 14) Export/Import/Reset mit Lernpfad ---------- */
  pruef("Export/Import: Lernpfad wandert mit (leeres Gerät), alter Export geht weiter, Reset räumt beides", () => {
    frisch();
    meistern(1); meistern(3); meistern(4); meistern(5);
    LERNPFAD.einstufen([2]);
    LERNPFAD.karteGemerkt(5);
    wahr(LERNPFAD.istFrei(6), "6 frei (5 beherrscht, Station 1 offen)");
    const exportJson = STATS.exportieren();
    const lpExport = JSON.parse(exportJson).lernpfad;
    wahr(lpExport != null, "Export enthält kr.lernpfad");
    gleich(lpExport.eingestuft.includes(2), true, "Einstufung im Export");
    wahr(Array.isArray(lpExport.geschafft), "geschafft im Export");
    gleich(lpExport.geschafft.includes(2), true, "eingestufte 2 ist geschafft");
    gleich(lpExport.geschafft.includes(5), true, "geübte 5 ist geschafft");
    gleich(lpExport.offen.length, 0, "offene Stationen im Export (Station 2 noch zu)");
    /* leeres Gerät: alles löschen, dann importieren */
    localStorage.clear();
    STATS.zuruecksetzen();
    LERNPFAD.zuruecksetzen();
    gleich(LERNPFAD.einstufung(0).length, 13, "leeres Gerät: 13 Techniken im Test");
    STATS.importieren(exportJson);
    wahr(LERNPFAD.istBeherrscht(2), "Import stellt Einstufung von 2 her");
    wahr(LERNPFAD.karteGesehen(5), "Import stellt Lernkarten her");
    wahr(LERNPFAD.istFrei(6), "Import stellt Freischaltungen her");
    wahr(LERNPFAD.istGeschafft(2) && LERNPFAD.istGeschafft(5), "Import stellt geschafft her");
    /* alter Export MIT lernpfad, aber OHNE geschafft-Feld: Ableitung aus
       dem (bereits importierten) Statistikstand */
    const altMitLp = JSON.parse(exportJson);
    delete altMitLp.lernpfad.geschafft;
    LERNPFAD.zuruecksetzen();
    STATS.importieren(JSON.stringify(altMitLp));
    wahr(LERNPFAD.istGeschafft(1) && LERNPFAD.istGeschafft(2) && LERNPFAD.istGeschafft(5),
      "alter Lernpfad-Export ohne geschafft: wird abgeleitet");
    wahr(!LERNPFAD.istGeschafft(7), "nie beherrscht/eingestuft: nicht geschafft");
    /* alter Export OHNE lernpfad-Feld: Lernpfad bleibt, wie er ist */
    const alt = JSON.parse(exportJson);
    delete alt.lernpfad;
    LERNPFAD.einstufen([7]);
    STATS.importieren(JSON.stringify(alt));
    wahr(LERNPFAD.istBeherrscht(7), "alter Export: neue Einstufung 7 bleibt");
    wahr(LERNPFAD.istBeherrscht(2), "alter Export: Einstufung 2 bleibt ebenfalls");
    /* kombinierter Reset (wie der App-Button): Statistik UND Lernpfad */
    STATS.zuruecksetzen();
    LERNPFAD.zuruecksetzen();
    gleich(localStorage.getItem("kr.lernpfad"), null, "kr.lernpfad nach Reset weg");
    wahr(!LERNPFAD.istBeherrscht(2), "nach Reset nichts mehr beherrscht");
    /* Robustheit: Müll im Import wirft nicht (offen speichert 0-basierte
       Stationsindizes: 1 = Station 2) */
    LERNPFAD.importieren(null);
    LERNPFAD.importieren({ offen: [99, -1, "x", 1] });
    gleich(LERNPFAD.istStationOffen(1), true, "offen=[1] → Station 2 offen");
    LERNPFAD.importieren({ dran: "murks" });
    gleich(LERNPFAD.runde(8).length, 8, "nach Müll-Import läuft die Runde weiter");
  });

  /* ---------- 15) Eingestufte, nie geübte in der Festigung ---------- */
  pruef("Festigung: nur eingestufte, nie geübte Techniken rücken gelegentlich nach", () => {
    frisch();
    meistern(1); meistern(3); meistern(4);
    LERNPFAD.einstufen([12]);   /* eingestuft, nie geübt */
    let treffer = 0;
    for (let i = 0; i < 6; i++) {
      const r = LERNPFAD.runde(8);
      gleich(r.length, 8, `Runde ${i + 1} voll`);
      r.filter((p) => p.grund === "festigung" && p.nr === 12).forEach(() => treffer++);
      r.forEach((p) => wahr(LERNPFAD.istFrei(p.nr), `Technik ${p.nr} frei`));
      r.forEach((p) => STATS.aktualisieren(p.key, true, 1));
    }
    wahr(treffer >= 1, "eingestufte, nie geübte Technik 12 taucht in der Festigung auf");
    wahr(STATS.daten.t[kKey(12)].n > 0, "sie wurde auch tatsächlich geübt");
  });

  /* ---------- 16) Auffüll-Regel (A1) ---------- */
  pruef("Auffüll-Regel: Pool zu klein -> eingestufte, nie geübte (je ≤ 2×) vor neuen", () => {
    /* Fall 1: Station 1 komplett eingestuft (nie geübt) — der
       Wiederholungs-Pool ist leer, trotzdem muss die Runde voll werden */
    frisch();
    LERNPFAD.einstufen([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14]);
    const r12 = LERNPFAD.runde(12);
    gleich(r12.length, 12, "Länge 12: Runde voll");
    const fuell = r12.filter((p) => p.grund === "auffuellen");
    wahr(fuell.length >= 2, `Auffüll-Picks vorhanden (${fuell.length})`);
    fuell.forEach((p) => {
      gleich(LERNPFAD.stationVonNr(p.nr), 0, "Auffüllen nutzt die eingestuften Station-1-Techniken");
      const e = STATS.daten.t[LP_TECHNIKEN[p.nr].key];
      wahr(!e || e.n === 0, `Auffüll-Technik ${p.nr} war nie geübt`);
    });
    wahr(!r12.some((p) => p.grund === "neu-auffuellen"), "Auffüll-Regel greift VOR neuen Techniken");
    /* Fall 2: ALLES eingestuft — es gibt keine neue Technik mehr, das
       Auffüllen trägt die ganze Runde */
    frisch();
    LERNPFAD.einstufen(LP_REIHENFOLGE.slice());
    const r8 = LERNPFAD.runde(8);
    gleich(r8.length, 8, "Länge 8: Runde voll");
    wahr(r8.some((p) => p.grund === "auffuellen"), "Auffüllen trägt die Runde");
    wahr(r8.every((p) => p.grund === "festigung" || p.grund === "auffuellen"),
      "keine neuen und keine Wiederholungen (Pool ist leer)");
    const zaehl = new Map();
    r8.forEach((p) => zaehl.set(p.nr, (zaehl.get(p.nr) || 0) + 1));
    wahr([...zaehl.values()].every((n) => n <= 2), "je Technik höchstens 2× pro Runde");
  });

  /* ---------- 17) geschafft: Ableitung, nachAntwort, Key-Guard, Export ---------- */
  pruef("geschafft: aus altem Stand abgeleitet, nachAntwort mit Key-Guard, Export wandert mit", () => {
    frisch();
    meistern(1); meistern(3);
    /* Alter Bestand ohne geschafft-Feld (minimaler Objekt-Import): die
       Ableitung läuft über den aktuellen Statistikstand. */
    LERNPFAD.importieren({ runde: 5, dran: { [1]: 5 } });
    wahr(LERNPFAD.istGeschafft(1), "1 aus Statistikstand abgeleitet");
    wahr(LERNPFAD.istGeschafft(3), "3 aus Statistikstand abgeleitet");
    wahr(!LERNPFAD.istGeschafft(5), "5 bleibt offen");
    gleich(LERNPFAD.exportieren().runde, 5, "Runden-Zähler bleibt erhalten");
    LERNPFAD.bereit();
    wahr(LERNPFAD.istGeschafft(1) && LERNPFAD.istGeschafft(3), "bereit() ist idempotent");
    /* Dip: aktueller Wert sinkt, geschafft bleibt */
    STATS.aktualisieren(kKey(1), false, 1);
    STATS.aktualisieren(kKey(1), false, 1);
    gleich(LERNPFAD.istBeherrscht(1), false, "1 wieder unbeherrscht");
    wahr(LERNPFAD.istGeschafft(1), "aber dauerhaft geschafft");
    /* nachAntwort: markiert, sobald geschafft (Stufe 5) — Key-Guard gegen
       den Curriculum-Modus (gleiche Nummer, anderer Key) */
    for (let i = 0; i < 40; i++) STATS.aktualisieren(kKey(5), true, 1);   /* Stufe 5 bei 32 Richtigen */
    wahr(!LERNPFAD.istGeschafft(5), "Stufe 5 erreicht, aber noch nicht markiert (kein nachAntwort)");
    LERNPFAD.nachAntwort(5, "k99:5");
    wahr(!LERNPFAD.istGeschafft(5), "falscher Key: nichts markiert");
    LERNPFAD.nachAntwort(5, kKey(5));
    wahr(LERNPFAD.istGeschafft(5), "5 nach geschafft-Regel dauerhaft geschafft");
    LERNPFAD.nachAntwort(999, "x");   /* unbekannte Nummer: kein Absturz */
    for (let i = 0; i < 4; i++) STATS.aktualisieren(kKey(5), false, 1);
    LERNPFAD.nachAntwort(5, kKey(5));
    wahr(LERNPFAD.istGeschafft(5), "Falschantworten ziehen geschafft nicht zurück");
    /* Export wandert mit */
    const ex = JSON.parse(STATS.exportieren()).lernpfad;
    wahr(Array.isArray(ex.geschafft) && ex.geschafft.includes(1) && ex.geschafft.includes(5),
      "geschafft im Export");
  });

  /* ---------- 18) T4.1 Schwere-Leiter (TN1) ---------- */
  pruef("T4.1: Schwere steigt je Stufenschritt (je Gruppe echt) und fällt nie deutlich — Ausnahmen mit Grund", () => {
    frisch();
    /* TN1: jedes gen ist in drei Drittel geteilt (Stufe 1/4/7 = leichtestes
       Drittel von gen(1)/gen(2)/gen(3), 2/5/8 = mittleres, 3/6/9 =
       schwerstes). Verlangt wird je Technik (Mehrer von 3 Läufen):
       (B) je Gruppe echtes Steigen (Drittel-Ende ≥ Drittel-Anfang + 0,5) —
           außer die Gruppe ist strukturell flach: Pool < 13 Varianten
           (ganzer Pool, TN2-Entscheidung gegen Wiederholungen) oder
           schwer-blind (Schwere-Spannweite < 2 — die Heuristik kann dort
           beweisbar nichts unterscheiden);
       (A) kein Stufenschritt fällt über 25 %;
       (D) Stufe 9 ≥ Stufe 1 + 2.
       AUSNAHMEN unten: Pools mit Material, die trotzdem nicht steigen —
       Grund je Technik; die Bandierung folgt in TN3 bzw. Folgetreffen. */
    const ZIEHE = 30, LAEUFE = 3;
    const AUSNAHMEN = {
      /* Feste 0,xx-Textformen — die Heuristik sieht fast nichts */
      61: "Wahrscheinlichkeiten: Dezimalzahlen immer 0,xx, feste Schritte — Heuristik sieht keinen Unterschied",
      66: "Unabhängige Wiederholungen: Festform n Versuche mit p = 0,xx — Schritte konstant, nur der Text wächst leicht",
      67: "Mindestens ein Erfolg: 1 − (1−p)^n, gleiche Bauform je Stufe wie T61/T66",
      68: "Union Bound: dieselbe Festform mit 0,xx-Zahlen wie T61",
      73: "Sicherheitsvorteil: Textaufgabe mit 0,xx-Zahlen, feste 3 Schritte",
      74: "Totale Wahrscheinlichkeit: Zweig-Schema je Stufe gleich, Zahlen bleiben 0,xx",
      99: "Negative Repräsentanten: kleine Zahlen mit festem Wortlaut, sg2/sg3 ziehen aus derselben kleinen Menge",
      /* Abruf/Rezept mit fester Schritt- und Stellenzahl */
      119: "Kleine Quadratzahlen: reiner Abruf (2 Schritte), konstant klein",
      120: "Quadrieren durch Zerlegung: feste 4 Schritte; die Zahlengröße bewegt die Messung kaum",
      123: "Benachbarte Quadrate: (n±1)² mit festen Schritten — Anstieg +0,2 unter der Schwelle",
      126: "Zweierpotenzen abrufen: Kette mit festen Schritten; Anstieg nur über die Antwortlänge",
      127: "Zehnerpotenzen abrufen: Merkwissen; ab 10^14 nur Umkehrfrage (Eingabelimit) — Anstieg zu schwach",
      128: "Potenzen gleicher Basis: b^x / b^y mit fester Form; Gruppenwechsel fällt (gen(2) enthält leichte Formen)",
      130: "Potenz einer Potenz: (b^m)^n konstante Form; kleine Basen lassen sg3 leicht starten",
      131: "Negative Exponenten: 1/b^k mit fester Form — Schritte konstant",
      134: "Wurzelkorrektur: k×k ≤ a < (k+1)² — Rezeptform, Zahlengröße variiert kaum",
      136: "Wiederholtes Quadrieren: Exponent halbieren — feste Schritte, Anstieg +0,2",
      138: "Exponenten gruppieren: Festform; Basen 2/3 bleiben klein, Gruppenwechsel fällt leicht",
      139: "Logarithmen als inverse Potenz: Abruf, Antwort 1–2 Ziffern — Anstieg +0,2",
      150: "φ(pq) = (p−1)(q−1): Rezept mit 3 Schritten; sg3 hält die Form nicht (fällt auf sg2-Niveau)",
      151: "Gruppenordnung: n − 1 bzw. Faktorzerlegung, Form konstant",
      159: "Quadratische Reste: Euler-Kriterium bzw. Liste — Form konstant",
      160: "Symmetrie x² = (−x)²: Einzeiler — konstant",
      163: "Kleine modulare Quadratwurzeln: Rezept konstant",
      189: "Polynommultiplikation: distributiv — Schritte wachsen mit dem Grad, nicht mit der Stufe",
      194: "Polynom → Bitstring: Bit für Bit — konstante Form",
      195: "Bitstring → Polynom: Einsen abzählen — konstante Form",
      196: "Polynom modulo Polynom: xor-Reduktion — Schritte hängen an den Einsen, nicht an der Stufe; Gruppenwechsel fällt teils",
      197: "Quadrieren in Charakteristik 2: Summe der Quadrate — 1–2 Schritte konstant",
      198: "Irreduzibilität prüfen: feste Teiler-Kandidaten x, x+1, x²+x+1 — die Grad-Bandierung hilft der Heuristik kaum",
      199: "Euklid für Polynome: Restketten-Länge zufällig — Gruppenwechsel fällt teils",
      201: "Primkörper F_p: p^m-Kette — konstante Form",
      202: "Erweiterungskörper F2^m: Gruppenwechsel fällt teils (Restketten zufällig)",
      203: "Multiplikation mit x: Bitshift des Polynoms — 1 Schritt konstant",
      204: "Körperordnung: p^m-Kette — konstante Form (Familie T61)",
      205: "Frobenius: x^p → x — Einzeiler",
      215: "Skalar binär zerlegen: Schritte = Bitlänge des Skalars, variiert zufällig statt mit der Stufe",
      220: "Signed-Digit: 15P = 16P − P — Form konstant",
      /* k12 (Paket 10): Zähltechniken mit AUFTRAG-Deckeln — Anstieg teils
         unter der 0,5-/2-Schwelle; Bandierung im Folgetreffen. */
      223: "Fakultäten: Deckel n ≤ 7 — Kette wächst je n nur um 1 Schritt, sg-Pools überschneiden sich; Gesamtanstieg < 2",
      224: "Fakultäten kürzen: Kettenlänge = n − k, sg1/sg2 oft gleich lang (TN3-Befund) — Bandierung im Folgetreffen",
      225: "Permutationen: Deckel n ≤ 7, sg3 nur n = 6/7 — Ketten konstant lang, Drittel-Trennung läuft leer",
      226: "Variationen mit Wiederholung: n^k — sg-Pools mischen Basis- und Stellengröße, Mittellagen fallen zusammen",
      227: "Variationen ohne Wiederholung: Ketten nur 2–3 Schritte, Anstieg über die Stellenzahl zu schwach für 0,5",
      229: "Symmetrie: gespiegeltes j nur 2/3 (Deckel k ≤ 3) — sg3 wächst nur über n, Anstieg unter der Schwelle",
      232: "Teilmengen: Deckel n ≤ 10 — die 2^n-Kette wächst je Stufe um einen Faktor, Gruppensteigung flach",
      236: "Arithmetische Summen: Gauß-Trick hält die Schrittzahl konstant, Anstieg nur über die Ziffern (+0,3-Schema)",
      238: "Zurücklegen: Antwort stets Bruch < 1 mit fester Schrittform — Heuristik sieht kaum Unterschied (Familie T61)",
      /* Rechenrezepte mit fester Schritt- und Stellenzahl je Stufe */
      8: "Neunerkomplement: 9 − x, immer 1 Übertrag, feste Stellen — Anstieg +0,2",
      9: "Zehnerkomplement: zweistellig minus einstellig mit Leihe — feste Schritte und Stellen, Anstieg +0,3",
      20: "Mit 9 multiplizieren: x10 − n — feste Schritte, Anstieg nur über die Stellen",
      90: "Teileranzahl-Formel: feste 3 Schritte ((a+1)(b+1)) — Anstieg nur über Exponenten und Produktgröße",
      35: "Division durch 5: verdoppeln, dann durch 10 — feste 4 Schritte; Banden steigen nur über die Stellen (Familie T36/T37)",
      36: "Division durch 25: ×4 / durch 100 — feste Schritte",
      37: "Wiederholtes Halbieren: halbieren bis ungerade — Schrittzahl variiert zufällig, nicht mit der Stufe",
      51: "Periodische Dezimalzahlen: n/7-Familie — feste Zyklen",
      54: "1 %: durch 100 teilen — feste 2 Schritte, Anstieg +0,2",
      55: "0,1 %: durch 1000 teilen — wie T54",
      62: "Bedingte Wahrscheinlichkeit: Bruch in Bruch — Form konstant",
      72: "Birthday Bound: Festform mit Bruch-Antwort — Heuristik sieht den Bitunterschied kaum (Familie T61)",
      88: "Primzahltest bis zur Wurzel: Probierteiler-Schleife — Schrittzahl hängt an der Zahl, nicht an der Stufe",
      94: "Differenz zweier Quadrate: Faktorisieren a = u·v — Rezept konstant",
      95: "Fermat-Faktorisierung: Kette ≤ 2 Fehlversuche (Befund B.95) — Schrittzahl hängt an der Faktor-Nähe, nicht an der Stufe; Aufstieg über die Zahlengröße je Band",
      111: "Inverses durch Probieren: Probe k·a mod n — Schrittzahl zufällig, nicht stufenabhängig",
      133: "Wurzeln eingrenzen: k² ≤ a < (k+1)² — Rezept konstant",
      144: "Potenzen von −1: Vorzeichenregel — konstante Mini-Aufgaben",
      152: "Elementordnung: Potenzen durchprobieren — Schrittzahl zufällig (Ordnung der Zufallsbasis)",
      154: "Generatoren mit Primteilern: Prüfschema konstant",
      /* Kompositions-Generatoren: der Gruppenwechsel fällt über 25 % */
      50: "Dezimalzahl in Bruch: gen(2) mischt leichte gen(1)-Formen → 3→4 fällt; Bandierung im Folgetreffen",
      87: "Zweierpotenzen ausklammern: gen(2) enthält kleine n → 3→4 fällt −28 %; Bandierung im Folgetreffen",
      91: "ggT bestimmen: Euclid-Schrittzahl zufällig — Gruppenwechsel fällt teils; Bandierung im Folgetreffen",
      112: "Inverses durch Vielfache: gen(2) beginnt leicht → 3→4 fällt; Bandierung im Folgetreffen",
      117: "CRT: gen(1) misst groß (Reste-Kombis), gen(2) klein anfangend → 3→4 fällt −32 %; Bandierung im Folgetreffen",
      143: "Kleine Potenzzyklen: Gruppenwechsel fällt teils (Ordnung der Zufallsbasis); Bandierung im Folgetreffen",
      157: "Kleine diskrete Logarithmen: gen(2) listen-light → 3→4 fällt −30 %; Bandierung im Folgetreffen",
      182: "XOR-Terme kürzen: gen(2) light, sg3 springt hoch (75 Punkte) — Bandierung im Folgetreffen",
      /* k11-Grenzfälle (Paket-10-Nachtlauf): der Schwere-Hub hängt an der
         Zufalls-größe von x innerhalb der p-Bänder — die Gruppenwechsel
         3→4 und 6→7 fallen je Lauf teils unter 25 %, teils nicht. */
      206: "Kurvengleichung: schweres Drittel der Vorfahre-stufe (großes x bei kleinem p) liegt über dem leichten der nächsten — Bandierung im Folgetreffen",
      /* k14 (Paket 12): Rezepte mit fester Schritt- und Stellenzahl —
         der Schwere-Anstieg Stufe 1 → 9 liegt unter der 2-Punkte-Schwelle. */
      269: "Substitution: sg3 ersetzt die zwei Platzhalter durch einen (x = 2^k) — weniger Zahlen in frage/schritte als sg1, Rezeptform gleich",
      274: "Kleine Matrizen multiplizieren: festes 3-Schritte-Rezept, einstellige Pools — sg3 fragt nur weitere Einträge derselben Form ab",
      275: "Determinanten: festes ad − bc-Rezept; sg3 wächst nur in den Ziffern, a·d ≈ b·c hält die Antwort klein",
      277: "Gauß-Elimination: sg3 Dreiecksform — 4 Schritte, aber kleine Zahlen; die 3 × 3-Struktur sieht die Heuristik in schritte/frage kaum",
    };
    /* strukturelle Ausnahme je Gruppe EINMAL messen (nicht je Lauf) */
    const struktur = new Map();
    for (const nr of LP_REIHENFOLGE) {
      const t = LP_TECHNIKEN[nr];
      if (!t || !t.gen) continue;
      const gruppen = [0, 3, 6].map((g) => {
        const sg = g / 3 + 1;
        const fragen = new Set();
        for (let i = 0; i < 120; i++) {
          try { const a = t.gen(sg); if (a && a.frage) fragen.add(String(a.frage)); } catch (e) { /* weg */ }
        }
        const werte = new Set();
        let lo = Infinity, hi = -Infinity;
        for (let s = g + 1; s <= g + 3; s++) {
          SCHWIERIGKEIT.speicherLeeren();
          for (let i = 0; i < 20; i++) {
            const a = SCHWIERIGKEIT.ziehe(t.gen, s, nr, []);
            if (!a) continue;
            const w = SCHWIERIGKEIT.schwere(a);
            werte.add(w); lo = Math.min(lo, w); hi = Math.max(hi, w);
          }
        }
        return fragen.size < 13 || werte.size <= 2 || hi - lo < 2;
      });
      struktur.set(nr, gruppen);
    }
    const zaehler = new Map();
    for (let lauf = 0; lauf < LAEUFE; lauf++) {
      SCHWIERIGKEIT.speicherLeeren();
      for (const nr of LP_REIHENFOLGE) {
        const t = LP_TECHNIKEN[nr];
        if (!t || !t.gen) continue;
        const ms = SCHWIERIGKEIT.messung(t.gen, nr, ZIEHE);
        if (ms.some((v) => v == null)) continue;
        const e = zaehler.get(nr) || { b: 0, a: 0, d: 0 };
        const gruppen = struktur.get(nr);
        if ([0, 3, 6].some((g) => !gruppen[g / 3] && ms[g + 2] < ms[g] + 0.5)) e.b++;
        if ([0, 1, 2, 3, 4, 5, 6, 7].some((i) => ms[i + 1] < ms[i] * 0.75)) e.a++;
        if (ms[8] < ms[0] + 2) e.d++;
        zaehler.set(nr, e);
      }
    }
    const rueck = [];
    for (const [nr, e] of zaehler) {
      const t = LP_TECHNIKEN[nr];
      const ausnahme = AUSNAHMEN[nr];
      if (e.b >= 2 && !ausnahme) rueck.push(`T${nr} („${t.titel}“): Steigung je Gruppe fehlt`);
      if (e.a >= 2 && !ausnahme) rueck.push(`T${nr} („${t.titel}“): Stufenschritt fällt über 25 %`);
      if (e.d >= 2 && !ausnahme) rueck.push(`T${nr} („${t.titel}“): Stufe 9 endet unter Stufe 1 + 2`);
    }
    gleich(rueck.length, 0, rueck.length ? rueck.join(" · ") : "alle Regeln erfüllt");
  });

  /* ---------- 18b) TN3: Stufe 1 wirklich leicht (Stationen 1–5) ---------- */
  pruef("TN3: Stufe 1 — höchstens 2 kleine Rechnungen (≤ 4 Schritte), kleine Zahlen; einstieg(), wo gen(1) zu schwer ist", () => {
    frisch();
    /* Stationen 1 bis 5 = 74 Techniken (T4.5-Prüfer-Basis) */
    const basis = new Set();
    LERNPFAD_STATIONEN.slice(0, 5).forEach((st) => st.tech.forEach((nr) => basis.add(nr)));
    /* Ausnahmen mit Grund: die Technik braucht auf jeder Stufe mehr als
       4 Schritte (z. B. Zerlegung mit Zwischenrechnungen) — der Test
       verlangt dann nur, dass die Aufgabe die Technik WIRKLICH benutzt. */
    const AUSNAHMEN = {
    };
    const rueck = [];
    for (const nr of [...basis].sort((x, y) => x - y)) {
      const t = LP_TECHNIKEN[nr];
      if (!t || !t.gen) continue;
      let maxS = 0, ohne = 0;
      for (let i = 0; i < 15; i++) {
        SCHWIERIGKEIT.speicherLeeren();
        const a = SCHWIERIGKEIT.ziehe(t.gen, 1, nr, []);
        if (!a || !a.frage) { ohne++; continue; }
        const s = Array.isArray(a.schritte) ? a.schritte.length : 0;
        if (s > maxS) maxS = s;
      }
      if (ohne >= 15) rueck.push(`T${nr} („${t.titel}“): Stufe 1 liefert keine Aufgabe`);
      else if (maxS > 4 && !AUSNAHMEN[nr]) rueck.push(`T${nr} („${t.titel}“): bis zu ${maxS} Schritte auf Stufe 1`);
    }
    gleich(rueck.length, 0, rueck.length ? rueck.join(" · ") : "Stufe 1 überall leicht genug");
  });

  /* ---------- 19) T4.3 Pendeln ---------- */
  pruef("T4.3 Pendeln: kann bis Stufe 5 alles, darüber nichts — die Stufe pendelt um 5/6, geschafft bleibt", () => {
    frisch();
    const k = kKey(1);
    /* der Lerner antwortet richtig, solange die gespeicherte Stufe ≤ 5
       ist, und falsch darüber — die Stufe ist damit der Regler. Wie in
       der App (pruefen) ruft jede Antwort auch nachAntwort — sonst wird
       „geschafft“ nie markiert und der letzte Assert prüft ins Leere. */
    let maxS = 1, erreicht5 = false, minNach5 = 9;
    for (let i = 0; i < 200; i++) {
      const e = STATS.daten.t[k];
      const ok = (e ? e.stufe : 1) <= SCHWIERIGKEIT.WERTE.stufeGeschafft;
      STATS.aktualisieren(k, ok, 1);
      LERNPFAD.nachAntwort(1, k);
      const sNach = STATS.daten.t[k].stufe;
      maxS = Math.max(maxS, sNach);
      if (sNach >= 5) erreicht5 = true;
      if (erreicht5) minNach5 = Math.min(minNach5, sNach);
      if (i >= 60) {
        wahr(sNach >= 5 && sNach <= 6, `eingeschwungene Stufe ${sNach} außerhalb 5/6 (Antwort ${i})`);
      }
    }
    gleich(maxS, 6, "er steigt nie über 6 (dort kann er nichts mehr)");
    wahr(minNach5 >= 5, `nach Stufe 5 nie darunter gefallen (min ${minNach5})`);
    wahr(LERNPFAD.istGeschafft(1), "Stufe 5 war erreicht — dauerhaft geschafft bleibt");
  });

  /* ---------- 20) T4.4 Umstellung mit altem Lernstand ---------- */
  pruef("T4.4 Umstellung: alter Stand (Stufe 1-3, ohne punkte/maxStufe) wird gemappt und die Runde läuft", () => {
    frisch();
    STATS.zuruecksetzen();
    /* alter Stand, wie er vor T2 gespeichert war: keine Felder punkte/
       maxStufe/maxOkStufe, Stufe 1-3, n/ema/letzte da */
    STATS.importieren(JSON.stringify({
      t: {
        [kKey(1)]: { n: 12, ema: 0.83, stufe: 1, letzte: "2026-12-20" },
        [kKey(3)]: { n: 7, ema: 0.86, stufe: 2, letzte: "2026-12-28" },
        [kKey(5)]: { n: 9, ema: 0.78, stufe: 3, letzte: "2026-12-30" },
        "t1:zerlegen": { n: 4, ema: 0.5, stufe: 3, letzte: "2026-12-01" },
      },
      serie: { anzahl: 3, letzterTag: "2026-12-30", heute: 12, gesamt: 405 },
    }));
    gleich(STATS.stufe(kKey(1)), 1, "alt „schwach“ (Stufe 1) bleibt Stufe 1");
    gleich(STATS.stufe(kKey(3)), 4, "alt „ok“ (Stufe 2) → Stufe 4 (mittleres Drittel)");
    gleich(STATS.stufe(kKey(5)), 7, "alt „sicher“ (Stufe 3) → Stufe 7");
    gleich(STATS.daten.t["t1:zerlegen"].stufe, 1, "TN4: Curriculum-Key erbt die bisherige Anzeige-Stufe (EMA 0,5 → schwach → 1)");
    gleich(STATS.stufe("t1:zerlegen"), 1, "TN4: die gespeicherte Stufe ist jetzt maßgeblich (dieselbe wie vorher angezeigt)");
    /* TN4: ab jetzt führt auch der Curriculum-Key seine Stufe mit Punkten */
    STATS.aktualisieren("t1:zerlegen", true, 1);
    gleich(STATS.daten.t["t1:zerlegen"].punkte, 1, "TN4: erster Punkt beim Curriculum-Key");
    /* wie in der App: einmal beherrscht genügt für die geschafft-Liste —
       nur 5 (n 9, EMA 0,78, jetzt Stufe 7) ist alt-beherrscht */
    LERNPFAD.nachAntwort(5, kKey(5));
    wahr(LERNPFAD.istGeschafft(5), "5 (alt „sicher“) landet in der geschafft-Liste");
    wahr(!LERNPFAD.istGeschafft(3), "3 (alt „ok“) bleibt offen");
    wahr(LERNPFAD.istFrei(6), "6 ist frei — seine Voraussetzung 5 ist geschafft");
    wahr(!LERNPFAD.istFrei(15), "15 bleibt gesperrt — Station 1 ist erst zu 1/13 geschafft (80-%-Regel)");
    /* und die nächste Runde läuft mit dem gemappten Stand sauber voll */
    gleich(LERNPFAD.runde(8).length, 8, "Runde nach der Migration voll");
    gleich(LERNPFAD.stufeFuer(5, STATS.stufe(kKey(5))), 7, "5 wird auf Stufe 7 angeboten (keine Sperre)");
  });

  /* ---------- laufen lassen ---------- */
  tests.forEach(([name, fn]) => {
    try { fn(); } catch (e) { fehler.push(`[Lernpfad] ${name} — ${e.message}`); }
  });

  /* ---------- Aufräumen: Zustand zurücksetzen ---------- */
  try {
    STATS.zuruecksetzen();
    LERNPFAD.zuruecksetzen();
    if (typeof localStorage.clear === "function") localStorage.clear();
    snap.forEach(([k, v]) => localStorage.setItem(k, v));
    Object.assign(EINST, altEinst);
  } catch (e) {
    fehler.push(`[Lernpfad] Aufräumen fehlgeschlagen — ${e.message}`);
  }

  return { anzahl: tests.length, fehler };
}

module.exports = { start };
