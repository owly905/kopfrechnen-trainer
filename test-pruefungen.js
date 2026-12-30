"use strict";

/* Kernprüfung für den Kopfrechnen-Trainer (Befund F).
   Muss NACH app.js UND NACH test-nachrechner.js geladen werden, denn es
   werden die ECHTEN App-Teile benutzt: bewerte(), state, LAYOUTS, TRICKS,
   KRYPTO_KATS.

   Pro Generator und Stufe (1-3) werden ANZAHL Aufgaben erzeugt und geprüft:
   - kein Absturz
   - kein NaN/undefined/null in frage/weg/html/antwort/erwartet
   - die angezeigte Lösung (erwartet aus der echten bewerte) wird von
     bewerte akzeptiert, wenn man sie als Eingabe zurückspielt
   - die Lösung ist mit dem Tastenfeld des Formats tippbar (max. 14 Zeichen)
   - die Antwort ist nicht über alle Aufgaben konstant
   - unabhängige Nachrechnung, wo möglich (NACHRECHNE aus test-nachrechner.js)

   Etappe 2, nur für die Techniken der Stationen 1–3 (1–9, 11–14,
   15–28, 30, 31, 33–38, 75–85) mit schritte-Feld:
   - schritte vorhanden (Pflicht dort, verboten für andere Techniken)
   - kein NaN/undefined/null in den Schritt-Texten
   - nr verweist auf eine Lernpfad-Technik, die nicht SPÄTER im Lernpfad
     steht als die eigene Technik
   - jede Gleichung in den Texten stimmt (unabhängig nachgerechnet,
     links nach rechts, nur ein Operatortyp je Gleichung); Stellennamen
     nach Ziffern ("7 Zehner") werden als Stellenwert gelesen
   - der letzte Schritt nennt das Ergebnis so, wie man es eintippt —
     bei Ja/Nein das Wort mit Grund, bei Rest "q R r"
   - Passung zur Technik: 1 füllt die nähere Zahl mit Abstand 1–4,
     2 bleibt positiv, 11 bekommt keinen glatten Subtrahenden
   Geprüft wird NUR das schritte-Feld — weg und html bleiben unangetastet.

   Aufruf: PRUEF.start({ anzahl, ladefehler }) -> Berichtsobjekt
           PRUEF.text(bericht) -> Text zum Drucken/Loggen */

const ERWARTETE_KATS = ["k01", "k02", "k03", "k04", "k05", "k06", "k07", "k08", "k09", "k10"];

const PRUEF = (() => {
  const SCHLIMM = /\bNaN\b|\bundefined\b|\bnull\b/;

  /* ---------- schritte-Prüfung (Liste fertiger Stationen) ---------- */

  /* Stationen 1–3 = Techniken 1–9, 11–14, 15–28, 30, 31, 33–38, 75–85
     (aus dem Lernpfad gelesen, nicht hart codiert; ohne lernpfad.js leer).
     NACHT 30.12.: 0-basierte Liste der FERTIGEN Stationen — jede fertige
     Station kommt dazu, schritte sind dort Pflicht, sonst verboten. */
  const FERTIGE_STATIONEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const SCHRITE_TECH = (() => {
    try {
      const s = new Set();
      FERTIGE_STATIONEN.forEach((i) => LERNPFAD_STATIONEN[i].tech.forEach((n) => s.add(n)));
      return s;
    } catch (e) { return new Set(); }
  })();

  /* Gleichungen in Schritt-Texten: komplette Kette vor dem = greifen
     ("3 + 10 + 6 = 19" als EINE Gleichung, nicht "10 + 6 = 19").
     Operatoren: + − × · / : (Division, z. B. "480 / 2 = 240"). */
  /* Etappe 3: rechte Seite darf wiederum eine Kette sein — die Leih-Hinweise
     nennen das Umpacken ("35 = 20 + 15", "56 Zehner = 46 Zehner + 10 Zehner"),
     und die rechte Seite muss als Ganzes rechnen, nicht nur die erste Zahl. */
  const GLEICHUNG = /(-?[\d.,]+(?:\s*[+×·:/-]\s*-?[\d.,]+)*)\s*=\s*(-?[\d.,]+(?:\s*[+×·:/-]\s*-?[\d.,]+)*)/g;

  /* Stellennamen nach Ziffern sind Stellenwert-Beschreibungen, keine
     Zahlen: "7 Zehner + 7 Zehner = 14 Zehner" rechnet als "7 + 7 = 14". */
  const STELLWORT = /\s*(Tausendstel|Hundertstel|Zehntel|Tausender|Hunderter|Zehner|Einer)\b/g;

  function normText(s) {
    return String(s).replace(/−/g, "-").replace(/,/g, ".");
  }

  /* Kette auswerten: "3 + 10 + 6" -> 19, links nach rechts.
     Gemischte Operatoren sind ein Fehler (bewusst streng: der Test soll
     nicht raten, was gemeint war). Der Blick hinter die Zahl verhindert,
     dass das Minuszeichen von "-69" als Operator gelesen wird. */
  function ketteAuswerten(kette) {
    const teile = kette.trim().split(/(?<=[\d.,])\s*([+×·:/-])\s*/);
    let wert = Number(teile[0]);
    if (!Number.isFinite(wert)) return { fehler: `Zahl unlesbar: "${teile[0].slice(0, 40)}"` };
    let art = null;
    for (let i = 1; i + 1 < teile.length; i += 2) {
      const x = Number(teile[i + 1]);
      if (!Number.isFinite(x)) return { fehler: `Zahl unlesbar: "${teile[i + 1].slice(0, 40)}"` };
      if (art == null) art = teile[i];
      else if (teile[i] !== art) return { fehler: `gemischte Operatoren "${art}" und "${teile[i]}"` };
      if (art === "+") wert += x;
      else if (art === "-") wert -= x;
      else if (art === "×" || art === "·") wert *= x;
      else wert /= x;
    }
    return { wert };
  }

  /* Enthält der Schritt das Ergebnis so, wie man es eintippt? Leerzeichen
     weg ("12 R 5" tippt man als "12R5", "5, 7" als "5,7"); davor und
     dahinter darf keine Ziffer/das Komma stehen ("5" in "105" zählt
     nicht). Für Ja/Nein reicht das Wort selbst mit Grund im Text. */
  function enthaeltErgebnis(letzterNorm, variante) {
    const step = letzterNorm.replace(/\s+/g, "");
    const vz = String(variante).replace(/\s+/g, "");
    if (!vz) return false;
    let i = step.indexOf(vz);
    while (i >= 0) {
      const davor = i === 0 ? "" : step[i - 1];
      const dahinter = i + vz.length >= step.length ? "" : step[i + vz.length];
      if (!/[\d.,]/.test(davor) && !/[\d.,]/.test(dahinter)) return true;
      i = step.indexOf(vz, i + 1);
    }
    return false;
  }

  function textSauber(wert, feld) {
    if (typeof wert !== "string") return `${feld} ist kein String (${typeof wert})`;
    const m = SCHLIMM.exec(wert);
    if (m) return `${feld} enthält "${m[0]}"`;
    return null;
  }

  /* Etappe 3: bild — Schriftrechnung eines Schritts ({ op, a, b, erg }).
     Form prüfen und a op b = erg unabhängig nachrechnen (op wie im Text:
     „−" und "-" gelten als Minus, "×"/"*"/"·" als Mal). */
  const BILD_OPS = {
    "+": (x, y) => x + y,
    "-": (x, y) => x - y, "−": (x, y) => x - y,
    "×": (x, y) => x * y, "*": (x, y) => x * y, "·": (x, y) => x * y,
    "/": (x, y) => (y === 0 ? NaN : x / y), ":": (x, y) => (y === 0 ? NaN : x / y),
  };
  function pruefeBild(bild, nr) {
    const feld = `Schritt ${nr}: bild`;
    if (!bild || typeof bild !== "object" || Array.isArray(bild)) return `${feld} ist kein Objekt`;
    const { op, a, b, erg } = bild;
    if (typeof op !== "string" || !Object.prototype.hasOwnProperty.call(BILD_OPS, op)) {
      return `${feld}: unbekanntes op ${JSON.stringify(op)}`;
    }
    for (const k of ["a", "b", "erg"]) {
      if (!Number.isFinite(bild[k])) return `${feld}: ${k} ist keine Zahl (${JSON.stringify(bild[k])})`;
    }
    const soll = BILD_OPS[op](a, b);
    if (Math.abs(soll - erg) > 1e-9) return `${feld}: ${a} ${op} ${b} = ${soll}, nicht ${erg}`;
    return null;
  }

  /* Hinweis-Form der Schritt-Helfer: „geliehen", das Leih-Muster
     („reichen nicht für") oder Übertrags-Kette „ — 7 Zehner + 7 Zehner
     = 14 Zehner". Solche Schritte brauchen bild. */
  const HINWEIS_BILD = /geliehen|(reichen|reicht) nicht für| — \d+ (Einer|Zehner|Hunderter|Tausender) \+ \d+ (Einer|Zehner|Hunderter|Tausender) = \d+/;

  function antwortSauber(x) {
    if (x === undefined || x === null) return false;
    if (typeof x === "number") return Number.isFinite(x);
    if (typeof x === "boolean") return true;
    if (typeof x === "string") return !SCHLIMM.test(x);
    if (Array.isArray(x)) return x.every(antwortSauber);
    return false;
  }

  /* Tippbar: Loesung muss sich mit dem Format-Tastenfeld tippen lassen.
     "−" (U+2212) zaehlt als "-", Leerzeichen braucht keine Taste
     (Rest "5 R 2" tippt man als "5R2", Paar "5, 7" als "5,7"). */
  function tippbarProblem(format, erwartet) {
    const layout = LAYOUTS[format];
    if (!layout) return `unbekanntes Format "${format}"`;
    if (format === "bool") {
      return erwartet === "Ja" || erwartet === "Nein"
        ? null
        : `Bool-Lösung "${erwartet}" ist weder "Ja" noch "Nein"`;
    }
    const erlaubt = new Set(layout.filter((t) => t !== "⌫").map((t) => (t === "−" ? "-" : t)));
    const tipp = String(erwartet).replace(/−/g, "-").replace(/ /g, "");
    if (tipp.length > 14) return `Lösung "${erwartet}" braucht ${tipp.length} Tasten (> 14)`;
    for (const c of tipp) {
      if (!erlaubt.has(c)) return `Zeichen "${c}" fehlt im Tastenfeld von ${format} (Lösung "${erwartet}")`;
    }
    return null;
  }

  /* Passung zur Technik (Teil-1-Punkt 3): die Aufgabe muss die Technik
     wirklich brauchen. Fehlertext oder null. */
  function passtZurTechnik(lpNr, a) {
    const f = normText(a.frage);
    if (lpNr === 1) {
      const m = /^(\d+)\s*\+\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a + b`;
      const dA = (10 - Number(m[1]) % 10) % 10, dB = (10 - Number(m[2]) % 10) % 10;
      if (dA < 1 || dA > 4) return `a endet auf ${Number(m[1]) % 10} — es fehlen ${dA} (nur 1–4 erlaubt)`;
      if (dA > dB) return `a liegt ${dA} vor der runden Zahl, b nur ${dB} — b wäre die zu füllende Zahl`;
    }
    if (lpNr === 2) {
      const m = /^(\d+)\s*-\s*(\d+(?:\.\d+)?)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      const aZ = Number(m[1]), bZ = Number(m[2]);
      const dB = (10 - bZ % 10) % 10;
      if (dB <= 0 || dB > 4) return `b = ${m[2]} liegt ${dB} vor der runden Zahl (nur 0 < Abstand ≤ 4)`;
      if (aZ - bZ <= 0) return `Ergebnis ${aZ - bZ} ≤ 0 — negative Zahlen kommen erst mit Technik 12`;
    }
    if (lpNr === 9) {
      const m = /^(\d+)\s*-\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      if (Number(m[2]) % 10 === 0) return `b = ${m[2]} endet auf 0 — 1000 − 900 braucht kein Zehnerkomplement`;
    }
    if (lpNr === 11) {
      const m = /^(\d+)\s*-\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      const y = Number(m[2]) % 10;
      if (y < 6) return `b = ${m[2]} endet auf ${y} — mehr als 4 bis zum Zehner, Verschieben um ${10 - y} macht es schwerer`;
    }
    return null;
  }

  function start(opts) {
    const N = opts && opts.anzahl ? Math.max(1, Math.floor(opts.anzahl)) : 2000;
    const ladefehler = (opts && opts.ladefehler) || [];
    const t0 = Date.now();

    /* Generatorliste: aktive Trick-Muster + alle Krypto-Techniken mit gen() */
    const gens = [];
    let theorie = 0;
    TRICKS.forEach((t) => {
      if (t.status === "aktiv" && Array.isArray(t.muster)) {
        t.muster.forEach((m) => gens.push({ name: `Trick ${t.id} Muster ${m.key} — ${m.name}`, gen: m.gen }));
      }
    });
    KRYPTO_KATS.forEach((k) => {
      k.techniken.forEach((tech) => {
        if (typeof tech.gen === "function") {
          gens.push({ name: `${k.id} Nr. ${tech.nr} — ${tech.titel}`, gen: tech.gen, lpNr: tech.nr, kat: k.id });
        } else theorie++;
      });
    });

    const fehler = [];
    const gesehen = new Map(); /* key -> Eintrag, damit 2000x derselbe Fehler nur 1x erscheint */
    let aufgaben = 0;
    let nachgerechnet = 0;
    let nichtNachgerechnet = 0;
    let schritteGeprueft = 0;
    let bildGeprueft = 0;
    const schritteTech = new Set();

    function meld(g, stufe, art, detail) {
      const key = `${g.name}|${stufe}|${art}`;
      const alt = gesehen.get(key);
      if (alt) { alt.mal++; return; }
      const e = { name: g.name, stufe, art, detail: String(detail).slice(0, 300), mal: 1 };
      gesehen.set(key, e);
      fehler.push(e);
    }

    for (const g of gens) {
      if (typeof g.gen !== "function") { meld(g, 0, "Generator", "gen ist keine Funktion"); continue; }
      for (let stufe = 1; stufe <= 3; stufe++) {
        const antworten = new Set();
        let abgebrochen = false;
        for (let i = 0; i < N; i++) {
          let a;
          try { a = g.gen(stufe); }
          catch (e) { meld(g, stufe, "Absturz", `${e.name}: ${e.message}`); abgebrochen = true; break; }
          aufgaben++;

          if (!a || typeof a !== "object") {
            meld(g, stufe, "Rückgabe", `kein Objekt: ${typeof a}`);
            abgebrochen = true;
            break;
          }
          for (const feld of ["frage", "weg", "html"]) {
            const p = textSauber(a[feld], feld);
            if (p) meld(g, stufe, "Feld", p);
          }
          if (typeof a.frage !== "string" || a.frage.length === 0) meld(g, stufe, "Feld", "frage ist leer");
          if (!antwortSauber(a.antwort)) {
            meld(g, stufe, "Feld", `antwort unbrauchbar: ${JSON.stringify(a.antwort) ?? String(a.antwort)}`);
          }

          /* Angezeigte Lösung: erst erwartet aus der echten bewerte holen,
             dann erwartet als Eingabe zurueckspielen -> muss ok sein. */
          let erg = null;
          state.eingabe = "";
          try { erg = bewerte(a); }
          catch (e) { meld(g, stufe, "bewerte", `Absturz: ${e.name}: ${e.message}`); }
          if (erg) {
            const erwartet = erg.erwartet;
            const p = textSauber(erwartet, "erwartet (angezeigte Lösung)");
            if (p) meld(g, stufe, "bewerte", p);
            if (typeof erwartet === "string") {
              state.eingabe = erwartet;
              try {
                const erg2 = bewerte(a);
                if (!erg2.ok) {
                  meld(g, stufe, "Anzeige",
                    `angezeigte Lösung "${erwartet}" wird von bewerte NICHT akzeptiert ` +
                    `(format ${a.format}, antwort ${JSON.stringify(a.antwort) ?? String(a.antwort)})`);
                }
              } catch (e) { meld(g, stufe, "bewerte", `Absturz mit Lösung: ${e.message}`); }
              const t = tippbarProblem(a.format, erwartet);
              if (t) meld(g, stufe, "Tastenfeld", t);
            }
          }

          try { antworten.add(JSON.stringify(a.antwort)); }
          catch (e) { antworten.add(String(a.antwort)); }

          /* ---------- schritte prüfen (Etappe 2, Stationen 1–3) ---------- */
          if (g.lpNr != null) {
            const hatSchritte = SCHRITE_TECH.has(g.lpNr);
            const schritte = Array.isArray(a.schritte) ? a.schritte : null;
            if (hatSchritte && (!schritte || schritte.length < 2)) {
              meld(g, stufe, "schritte", `fehlend oder zu kurz (${schritte ? schritte.length : 0} Schritte)`);
            } else if (!hatSchritte && schritte) {
              meld(g, stufe, "schritte", "schritte vorhanden, obwohl nicht in fertiger Station");
            } else if (hatSchritte) {
              schritteGeprueft++;
              schritteTech.add(g.name);
              let schritteOk = true;
              schritte.forEach((s, i) => {
                if (!s || typeof s.text !== "string" || !s.text.trim()) {
                  meld(g, stufe, "schritte", `Schritt ${i + 1}: text fehlt`);
                  schritteOk = false;
                  return;
                }
                const p = textSauber(s.text, `Schritt ${i + 1}`);
                if (p) { meld(g, stufe, "schritte", p); schritteOk = false; }
                if (s.nr != null) {
                  if (!Number.isInteger(s.nr) || !LP_TECHNIKEN[s.nr]) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: nr ${JSON.stringify(s.nr)} ist keine Lernpfad-Technik`);
                    schritteOk = false;
                  } else if (LP_REIHENFOLGE.indexOf(s.nr) > LP_REIHENFOLGE.indexOf(g.lpNr)) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: nr ${s.nr} steht später im Lernpfad als die eigene Technik ${g.lpNr}`);
                    schritteOk = false;
                  }
                }
                /* jede Gleichung unabhängig nachrechnen (links nach rechts);
                   Stellennamen ("7 Zehner") vorher abziehen */
                const text = normText(s.text).replace(STELLWORT, "");
                GLEICHUNG.lastIndex = 0;
                let m;
                while ((m = GLEICHUNG.exec(text)) !== null) {
                  const lhs = ketteAuswerten(m[1]);
                  const rhs = ketteAuswerten(m[2]);
                  if (lhs.fehler) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: ${lhs.fehler} in "${m[1].trim()}"`);
                    schritteOk = false;
                  } else if (rhs.fehler) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: ${rhs.fehler} in "${m[2].trim()}"`);
                    schritteOk = false;
                  } else if (Math.abs(lhs.wert - rhs.wert) > 1e-9) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: "${m[1].trim()} = ${m[2].trim()}" stimmt nicht (${lhs.wert} ≠ ${rhs.wert})`);
                    schritteOk = false;
                  }
                }
                /* Etappe 3: bild — wenn vorhanden nachrechnen; Schritte mit
                   Übertrags-/Leih-Hinweis müssen ein bild haben */
                if (s.bild != null) {
                  const bf = pruefeBild(s.bild, i + 1);
                  if (bf) { meld(g, stufe, "schritte", bf); schritteOk = false; }
                  else bildGeprueft++;
                } else if (HINWEIS_BILD.test(s.text)) {
                  meld(g, stufe, "schritte", `Schritt ${i + 1}: Übertrags-/Leih-Hinweis, aber kein bild`);
                  schritteOk = false;
                }
              });
              /* letzter Schritt nennt das Ergebnis so, wie man es eintippt;
                 Ja/Nein-Aufgaben brauchen das Wort mit Grund im letzten Schritt */
              if (schritteOk) {
                const letzter = normText(schritte[schritte.length - 1].text);
                const varianten = a.format === "bool"
                  ? [erg && typeof erg.erwartet === "string" ? erg.erwartet : null]
                  : [String(a.antwort), erg && typeof erg.erwartet === "string" ? erg.erwartet : null]
                    .map((v) => (v == null ? null : normText(v)))
                    .filter((v) => v != null);
                if (!varianten.some((v) => enthaeltErgebnis(letzter, v))) {
                  meld(g, stufe, "schritte",
                    `letzter Schritt "${letzter}" nennt das Ergebnis (${varianten.join(" / ")}) nicht so, wie man es eintippt`);
                }
              }
            }
            /* Passung zur Technik (Station 1, Teil-1-Punkt 3) */
            if ([1, 2, 9, 11].includes(g.lpNr)) {
              const pv = passtZurTechnik(g.lpNr, a);
              if (pv) meld(g, stufe, "Technik-Passung", pv);
            }
          }

          /* Unabhaengige Nachrechnung */
          let nr = null;
          try { nr = NACHRECHNE(a); }
          catch (e) { meld(g, stufe, "Nachrechner", `Absturz: ${e.name}: ${e.message}`); }
          if (nr === null) nichtNachgerechnet++;
          else {
            nachgerechnet++;
            if (!nr.ok) meld(g, stufe, "Nachrechnung", nr.detail);
          }
        }
        if (!abgebrochen && antworten.size < 2) {
          meld(g, stufe, "Konstant", `Antwort über alle ${N} Aufgaben konstant: ${[...antworten][0]}`);
        }
      }
    }

    const kats = KRYPTO_KATS.map((k) => k.id);
    const fehlendeKats = ERWARTETE_KATS.filter((id) => !kats.includes(id));
    return {
      anzahl: N,
      generatoren: gens.length,
      theorie,
      aufgaben,
      geplant: gens.length * 3 * N,
      nachgerechnet,
      nichtNachgerechnet,
      schritteGeprueft,
      schritteTech: schritteTech.size,
      bildGeprueft,
      fehler,
      ladefehler,
      kats,
      fehlendeKats,
      dauerSek: Math.round((Date.now() - t0) / 100) / 10,
    };
  }

  function text(rep) {
    const z = (n) => n.toLocaleString("de-DE");
    const L = [];
    L.push(`Aufgaben pro Generator und Stufe: ${z(rep.anzahl)}`);
    L.push(`Generatoren: ${rep.generatoren} (Trick-Muster + Krypto-Techniken), nur Theorie: ${rep.theorie}`);
    L.push(`Aufgaben erzeugt: ${z(rep.aufgaben)} von ${z(rep.geplant)} geplant — Dauer ${rep.dauerSek} s`);
    L.push(`Unabhängig nachgerechnet: ${z(rep.nachgerechnet)} — nicht prüfbar: ${z(rep.nichtNachgerechnet)}`);
    L.push(`Schritte geprüft (fertige Stationen): ${z(rep.schritteGeprueft)} Aufgaben in ${rep.schritteTech} Techniken` +
      ` — bild nachgerechnet: ${z(rep.bildGeprueft)} Schritte`);
    L.push(`Kategorien geladen: ${rep.kats.join(", ") || "keine"}` +
      (rep.fehlendeKats.length ? ` — FEHLEN: ${rep.fehlendeKats.join(", ")}` : ""));
    if (rep.ladefehler.length) {
      L.push(`Ladefehler (Dateien aus index.html): ${rep.ladefehler.length}`);
      rep.ladefehler.forEach((x) => L.push(`  - ${x}`));
    }
    L.push(`FEHLER: ${rep.fehler.length}`);
    rep.fehler.forEach((e) => {
      L.push(`  [${e.art}] ${e.name} / Stufe ${e.stufe} — ${e.detail}${e.mal > 1 ? ` (x${z(e.mal)})` : ""}`);
    });
    L.push(rep.fehler.length === 0 && rep.ladefehler.length === 0
      ? "ERGEBNIS: BESTANDEN"
      : "ERGEBNIS: FEHLGESCHLAGEN");
    return L.join("\n");
  }

  return { start, text };
})();

globalThis.PRUEF = PRUEF;
