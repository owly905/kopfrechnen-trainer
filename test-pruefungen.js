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

   Aufruf: PRUEF.start({ anzahl, ladefehler }) -> Berichtsobjekt
           PRUEF.text(bericht) -> Text zum Drucken/Loggen */

const ERWARTETE_KATS = ["k01", "k02", "k03", "k04", "k05", "k06", "k07", "k08", "k09", "k10"];

const PRUEF = (() => {
  const SCHLIMM = /\bNaN\b|\bundefined\b|\bnull\b/;

  function textSauber(wert, feld) {
    if (typeof wert !== "string") return `${feld} ist kein String (${typeof wert})`;
    const m = SCHLIMM.exec(wert);
    if (m) return `${feld} enthält "${m[0]}"`;
    return null;
  }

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
        if (typeof tech.gen === "function") gens.push({ name: `${k.id} Nr. ${tech.nr} — ${tech.titel}`, gen: tech.gen });
        else theorie++;
      });
    });

    const fehler = [];
    const gesehen = new Map(); /* key -> Eintrag, damit 2000x derselbe Fehler nur 1x erscheint */
    let aufgaben = 0;
    let nachgerechnet = 0;
    let nichtNachgerechnet = 0;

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
