"use strict";

/* k13-Nachrechner (Paket 11): unabhängige Kontrolle von krypto/k13_sicherheit.js.
   Der Tester rechnet auf einem ANDEREN Weg nach als der Generator
   (AUFTRAG Paket 11, Punkt 6): exakte Zahlenidentitäten (2^a · 2^b
   numerisch multipliziert), exakte Bitlängen über eine while-Schleife
   und Vernünftigkeits-Fenster für die ≈-Näherungen — nicht dieselbe
   Merkregel wie der Generator. Je Technik 239–246 und Stufe 30 Draws.
   Aufruf wie test-k12.js: Hook in test.js läuft NUR, wenn KRYPTO_KATS
   schon "k13" enthält; Standalone lädt selbst. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DRAWS = 30;

/* ---------- Eigener Kern ---------- */

function fehl(was) { return `Frage unlesbar (${was})`; }
function gleich(t, mine, was) {
  const x = Array.isArray(t) ? t.join("/") : String(t);
  const y = Array.isArray(mine) ? mine.join("/") : String(mine);
  return x === y ? null : `${was}: Antwort ${x}, nachgerechnet ${y}`;
}

/* Exakte Bitlänge: kleinste k mit 2^k > n (Schleife, kein log). */
function bitLaenge(n) {
  if (n < 1) return null;
  let k = 0, p = 1;
  while (p <= n) { p *= 2; k++; }
  return k;
}

/* ---------- Frage parsen und unabhängig nachrechnen ---------- */

const CHECKS = {
  /* 2^n ≈ 10^e: Fenster-Prüfung — die Näherung darf nicht mehr als
     50 % daneben liegen (2^10/10^3 = 1,024, kumuliert ≤ 1,33). */
  239(t, fr) {
    /* Erste 2^<digits> im Text ist immer die gesuchte Hochzahl
       (die Merkregel „2^10 ≈ 10^3" steht danach). */
    const m = /2\^(\d+)/.exec(fr);
    if (!m) return fehl("2^n");
    const n = +m[1];
    if (n % 10 !== 0) return `n = ${n} ist kein Vielfaches von 10`;
    const e = t;
    const echt = Math.pow(2, n), naeherung = Math.pow(10, e);
    const q = echt / naeherung;
    if (!(q > 0.5 && q < 2)) return `Näherung 10^${e} zu weit weg: 2^${n}/${10}^${e} = ${q.toFixed(3)}`;
    return null;
  },
  /* 10^m ≈ 2^e: dieselbe Fenster-Prüfung in die andere Richtung. */
  240(t, fr) {
    const m = /10\^(\d+)/.exec(fr);
    if (!m) return fehl("10^m");
    const x = +m[1];
    if (x % 3 !== 0) return `m = ${x} ist kein Vielfaches von 3`;
    const e = t;
    const q = Math.pow(10, x) / Math.pow(2, e);
    if (!(q > 0.5 && q < 2)) return `Näherung 2^${e} zu weit weg: 10^${x}/2^${e} = ${q.toFixed(3)}`;
    return null;
  },
  /* Bitlänge: Zahl aus dem Text holen, exakt per Schleife zählen. */
  241(t, fr) {
    let n = null;
    let m = /Zahl (\d+) (?:braucht|als Binärzahl)/.exec(fr);
    if (m) n = +m[1];
    else if ((m = /Zahl 10\^(\d+)/.exec(fr))) n = Math.pow(10, +m[1]);
    else if ((m = /Zahl 2\^(\d+)/.exec(fr))) n = Math.pow(2, +m[1]);
    else if (/5 · 10\^9/.test(fr)) n = 5e9;
    else if ((m = /braucht (?:ungefähr )?die Zahl (\d+)/.exec(fr))) n = +m[1];
    if (n == null) return fehl("Zahl");
    const k = bitLaenge(n);
    return gleich(t, k, "Bitlänge");
  },
  /* 16^k = 2^(4k): exakte Zahlenidentität. */
  242(t, fr) {
    const m = /(\d+) (?:Hex-Zeichen|Stellen je 16 Zeichen)/.exec(fr);
    if (!m) return fehl("k");
    const k = +m[1];
    if (Math.pow(16, k) !== Math.pow(2, 4 * k)) return `16^${k} ≠ 2^${4 * k}`;
    return gleich(t, 4 * k, "Hex-Bits");
  },
  /* Aufwand: die Hochzahl im Text IST die Antwort (Abruf) — geprüft
     wird, dass Frage-Hochzahl und Antwort zusammenpassen und der
     Zusatzfaktor 2^10 eingerechnet wurde, falls die Frage ihn nennt. */
  243(t, fr) {
    const m = /2\^(\d+) (?:Schlüssel|Kandidaten)/.exec(fr);
    const m2 = /2\^(\d+) (?:Operationen|Schritte)/.exec(fr);
    if (!m && !m2) return fehl("Hochzahl");
    let e;
    if (m) {
      e = +m[1] + (/je Schlüssel 2\^10 Schritte|jeder mit 2\^10 Tests/.test(fr) ? 10 : 0);
    } else {
      e = +m2[1];
    }
    return gleich(t, e, "Aufwand");
  },
  /* 2^a · 2^b = 2^(a+b): numerisch multipliziert, exakt verglichen.
     „2^?" im Text hat keine Ziffern — alle Treffer sind Faktoren. */
  244(t, fr) {
    const faktoren = [...fr.matchAll(/2\^(\d+)/g)].map((x) => +x[1]);
    if (faktoren.length < 2) return fehl("Faktoren");
    const e = t;
    let produkt = 1;
    for (const a of faktoren) produkt *= Math.pow(2, a);
    if (produkt !== Math.pow(2, e)) return `Produkt der Faktoren (${faktoren.join(", ")}) = 2^${Math.round(Math.log2(produkt))}, nicht 2^${e}`;
    return null;
  },
  /* Verlust: Differenz der Hochzahlen, numerisch verifiziert. */
  245(t, fr) {
    const fs2 = [...fr.matchAll(/2\^(\d+)/g)].map((x) => +x[1]);
    if (fs2.length < 2) return fehl("Hochzahlen");
    const hi = Math.max(fs2[0], fs2[1]), lo = Math.min(fs2[0], fs2[1]);
    if (Math.pow(2, hi) / Math.pow(2, lo) !== Math.pow(2, hi - lo)) return `Quotient falsch`;
    return gleich(t, hi - lo, "Verlust");
  },
  /* Union Bound: q / n numerisch — Exponent-Differenz. */
  246(t, fr) {
    const fs2 = [...fr.matchAll(/2\^(\d+)/g)].map((x) => +x[1]);
    if (fs2.length < 2) return fehl("Hochzahlen");
    const qe = fs2[0], n = fs2[1];
    if (Math.pow(2, qe) / Math.pow(2, n) !== Math.pow(2, qe - n)) return `2^${qe}/2^${n} ≠ 2^${qe - n}`;
    return gleich(t, qe - n, "Union Bound");
  },
};

/* ---------- Start ---------- */

function start() {
  const fehler = [];
  let anzahl = 0;
  const kats = typeof KRYPTO_KATS !== "undefined" ? KRYPTO_KATS : [];
  const kat = kats.find((k) => k.id === "k13");
  if (!kat) return { anzahl: 0, fehler: ["k13 nicht geladen"], meldung: "k13 fehlt" };
  const techs = new Map(kat.techniken.map((x) => [x.nr, x]));
  for (let nr = 239; nr <= 246; nr++) {
    const tech = techs.get(nr);
    if (!tech || typeof tech.gen !== "function") { fehler.push(`T${nr}: fehlt oder ohne gen`); continue; }
    const check = CHECKS[nr];
    if (!check) { fehler.push(`T${nr}: kein Nachrechner`); continue; }
    for (let stufe = 1; stufe <= 3; stufe++) {
      for (let i = 0; i < DRAWS; i++) {
        let a;
        try { a = tech.gen(stufe); } catch (e) { fehler.push(`T${nr}/S${stufe}: Absturz — ${e.message}`); break; }
        anzahl++;
        if (!a || a.antwort == null || !a.frage) { fehler.push(`T${nr}/S${stufe}: unvollständige Aufgabe`); continue; }
        let fund = null;
        try { fund = check(a.antwort, String(a.frage)); } catch (e) { fund = `Prüfer stürzt ab: ${e.message}`; }
        if (fund) {
          fehler.push(`T${nr}/S${stufe}: ${fund} — Frage: "${String(a.frage).slice(0, 100)}"` +
            ` Antwort: ${Array.isArray(a.antwort) ? a.antwort.join("/") : a.antwort}`);
        }
      }
    }
  }
  return { anzahl, fehler, meldung: "" };
}

if (require.main === module) {
  for (const rel of ["krypto/helpers.js", "krypto/k13_sicherheit.js"]) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
  }
  const rep = start();
  console.log(`k13-Nachrechnung (Standalone): ${rep.anzahl} Draws — FEHLER: ${rep.fehler.length}`);
  rep.fehler.slice(0, 20).forEach((x) => console.log("  " + x));
  process.exitCode = rep.fehler.length ? 1 : 0;
}

module.exports = { start };
