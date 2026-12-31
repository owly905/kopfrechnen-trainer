"use strict";

/* k13-Nachrechner (Paket 11): unabhängige Kontrolle von krypto/k13_sicherheit.js.
   Der Tester rechnet auf einem ANDEREN Weg nach als der Generator
   (AUFTRAG Paket 11, Punkt 6): exakte Zahlenidentitäten (2^a · 2^b
   numerisch multipliziert), exakte Bitlängen über eine while-Schleife
   und Vernünftigkeits-Fenster für die ≈-Näherungen — nicht dieselbe
   Merkregel wie der Generator. Je Technik 239–258 und Stufe 30 Draws.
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
  /* Birthday: n-Bit-Hash → Aufwand ≈ 2^(n/2). Direkt: n aus
     „<n>-Bit-Hash“, Antwort n/2. Umkehrung: erste Hochzahl e im Text,
     Antwort 2e (Wurzel rückwärts). */
  247(t, fr) {
    const m = /(\d+)-Bit-Hash/.exec(fr);
    if (m) {
      const n = +m[1];
      if (n % 2 !== 0) return `n = ${n} ist ungerade`;
      return gleich(t, n / 2, "Birthday");
    }
    const e = /2\^(\d+)/.exec(fr);
    if (!e) return fehl("2^(n/2)");
    return gleich(t, 2 * +e[1], "Birthday-Umkehr");
  },
  /* √(2^e) = 2^(e/2): numerisch — 2^h mal sich selbst ergibt 2^e. */
  248(t, fr) {
    const m = /2\^(\d+)/.exec(fr);
    if (!m) return fehl("2^e");
    const e = +m[1];
    if (e % 2 !== 0) return `e = ${e} ist ungerade`;
    if (Math.pow(2, t) * Math.pow(2, t) !== Math.pow(2, e)) return `2^${t} · 2^${t} ≠ 2^${e}`;
    return null;
  },
  /* log₂(2^a · 2^b [· 2^c]) = a + b [+ c]: Produkt numerisch
     multipliziert, das Ergebnis muss 2^t sein. */
  249(t, fr) {
    const f = [...fr.matchAll(/2\^(\d+)/g)].map((x) => +x[1]);
    if (f.length < 2) return fehl("Faktoren");
    let produkt = 1;
    for (const a of f) produkt *= Math.pow(2, a);
    if (produkt !== Math.pow(2, t)) return `Produkt der Faktoren (${f.join(", ")}) = 2^${Math.round(Math.log2(produkt))}, nicht 2^${t}`;
    return null;
  },
  /* log₂(2^a / 2^b) = a − b: Quotient numerisch. */
  250(t, fr) {
    const f = [...fr.matchAll(/2\^(\d+)/g)].map((x) => +x[1]);
    if (f.length < 2) return fehl("Hochzahlen");
    const q = Math.pow(2, f[0]) / Math.pow(2, f[1]);
    if (q !== Math.pow(2, t)) return `2^${f[0]}/2^${f[1]} = 2^${Math.round(Math.log2(q))}, nicht 2^${t}`;
    return null;
  },
  /* Min-Entropie: −log₂(p_max) — Denominator n aus „1/n“, geprüft
     wird 2^t = n (t = log₂ n, numerisch). */
  251(t, fr) {
    const m = /1\/(\d+)/.exec(fr);
    if (!m) return fehl("p_max");
    const n = +m[1];
    if (Math.pow(2, t) !== n) return `−log₂(1/${n}) = ${t} falsch (2^${t} ≠ ${n})`;
    return null;
  },
  /* Gleichverteilung: log₂(N) — geprüft wird 2^t = N. */
  252(t, fr) {
    const m = /(\d+) (?:gleichwahrscheinliche|Werte, alle gleich)/.exec(fr);
    if (!m) return fehl("N");
    const n = +m[1];
    if (Math.pow(2, t) !== n) return `log₂(${n}) = ${t} falsch (2^${t} ≠ ${n})`;
    return null;
  },
  /* Shannon: die Wahrscheinlichkeiten der Frage (mit deutschen
     Vervielfältigungs-Wörtern) lesen und −Σ (k/n)·log₂ n exakt
     summieren — Zweierbrüche sind in Fließkomma exakt. */
  253(t, fr) {
    const wort = { zwei: 2, vier: 4, acht: 8 };
    const teile = [];
    const re = /(?:(zwei|vier|acht)mal )?1\/(\d+)/g;
    let m;
    while ((m = re.exec(fr))) teile.push([wort[m[1]] || 1, +m[2]]);
    if (!teile.length) return fehl("Wahrscheinlichkeiten");
    let summe = 0;
    for (const [k, n] of teile) summe += k * (1 / n) * Math.log2(n);
    if (Math.abs(summe - t) > 1e-9) return `−Σ p log₂ p = ${summe}, nicht ${t}`;
    return null;
  },
  /* Wissenschaftliche Notation: Zahl = a · 10^t mit 1 ≤ a < 10 —
     a/x per Dividier-Schleife ermittelt (nicht per Textlänge). */
  254(t, fr) {
    const p1 = /\((\d+) · 10\^(\d+)\) · \((\d+) · 10\^(\d+)\)/.exec(fr);
    const p2 = p1 ? null : /Mantissen (\d+) und (\d+), Zehnerpotenzen 10\^(\d+) und 10\^(\d+)/.exec(fr);
    if (p1 || p2) {
      const p = p1 || p2;
      /* p1: (a · 10^e1) · (b · 10^e2) — p2: Mantissen a und b, … */
      const a = p1 ? +p[1] : +p[1], e1 = p1 ? +p[2] : +p[3];
      const b = p1 ? +p[3] : +p[2], e2 = p1 ? +p[4] : +p[4];
      const mErg = a * b;
      if (!(mErg >= 1 && mErg < 10)) return `Mantisse ${mErg} nicht in [1, 10)`;
      if (a * Math.pow(10, e1) * (b * Math.pow(10, e2)) !== mErg * Math.pow(10, t)) return `Hochzahl ${t} passt nicht zum Produkt`;
      return null;
    }
    const m = /(?:Zahl|von) (\d+)/.exec(fr);
    if (!m) return fehl("Zahl");
    const n = +m[1];
    let a = n, x = 0;
    while (a >= 10) { a /= 10; x++; }
    if (!(a >= 1 && a < 10)) return `Mantisse ${a} nicht in [1, 10)`;
    return gleich(t, x, "Notation");
  },
  /* Dominante Terme: exponentiell überwiegt immer für große n —
     gefragt nach der Zweierpotenz (Ja) oder dem Polynomterm (Nein). */
  255(t, fr) {
    const m = /n\^(\d+)/.exec(fr);
    if (!m) return fehl("Polynomterm");
    const k = +m[1];
    if (![3, 5, 10, 20, 50].includes(k)) return `Potenz ${k} unerwartet`;
    const frageExp = /Zweierpotenz 2\^n|2\^n vorn|Überwiegt die Zweierpotenz/.test(fr);
    const s = String(t);
    if (s !== "true" && s !== "false") return `Antwort ${s} kein Ja/Nein`;
    return (s === "true") === frageExp ? null : `k = ${k}: Antwort ${s}, erwartet ${frageExp}`;
  },
  /* Fester Vergleich: 2^n und n^3 an der Stelle n numerisch ausrechnen
     (Zweierpotenz per Anker 2^10 · 2^r, nicht per Textlänge). */
  256(t, fr) {
    const m = /n = (\d+)/.exec(fr);
    if (!m) return fehl("Stelle n");
    const n = +m[1];
    if (![8, 9, 10, 12, 16, 20, 24].includes(n)) return `Stelle ${n} unerwartet`;
    const zwei = Math.pow(2, n), pot = Math.pow(n, 3);
    const frageExp = /liegt 2\^n vorn|liegt die Zweierpotenz 2\^n vorn/.test(fr);
    const soll = frageExp ? zwei > pot : pot > zwei;
    const s = String(t);
    if (s !== "true" && s !== "false") return `Antwort ${s} kein Ja/Nein`;
    return (s === "true") === soll ? null : `n = ${n}: 2^n = ${zwei}, n^3 = ${pot}, Antwort ${s}, erwartet ${soll}`;
  },
  /* Vernachlässigbar: Ja = exponentiell fallend (auch mit Polynomfaktor
     oder Wurzel-Hochzahl), Nein = polynomiell oder konstant — der
     Funktionstyp wird aus dem Fragetext klassifiziert. */
  257(t, fr) {
    let typ, soll;
    if (/1\/n\^10/.test(fr)) { typ = "zehn"; soll = false; }
    else if (/Wurzel aus n/.test(fr)) { typ = "wurzel"; soll = true; }
    else if (/0,001/.test(fr)) { typ = "konst"; soll = false; }
    else if (/· 1\/2\^n/.test(fr)) { typ = "prod"; soll = true; }
    else if (/1\/2\^n/.test(fr)) { typ = "zwei"; soll = true; }
    else if (/1\/n/.test(fr)) { typ = "log"; soll = false; }
    else return fehl("Funktion");
    const s = String(t);
    if (s !== "true" && s !== "false") return `Antwort ${s} kein Ja/Nein (${typ})`;
    return (s === "true") === soll ? null : `${typ}: Antwort ${s}, erwartet ${soll}`;
  },
  /* Vorteile addieren: k gleiche Vorteile von je 1/2^b senken die
     Hochzahl um log₂(k) (numerisch: k/2^b = 1/2^(b − log₂ k)); Hybrid
     2^s Schritte senken um s — beides numerisch verifiziert. */
  258(t, fr) {
    const bm = /1\/2\^(\d+)/.exec(fr);
    if (!bm) return fehl("Vorteil");
    const b = +bm[1];
    const hm = /2\^(\d+) (?:Schritten|Versuche)/.exec(fr);
    if (hm) {
      if (hm.index > bm.index) return fehl("Reihenfolge Hybrid");
      const soll = b - +hm[1];
      if (Math.pow(2, +hm[1]) / Math.pow(2, b) !== Math.pow(2, -soll)) return `Hybrid-Hochzahl ${t} passt nicht zu 2^${hm[1]}/2^${b}`;
      return gleich(t, soll, "Hybrid");
    }
    const km = /(zwei|vier|acht|sechzehn) gleiche/i.exec(fr);
    if (!km) return fehl("Anzahl");
    const logk = { zwei: 1, vier: 2, acht: 3, sechzehn: 4 }[km[1].toLowerCase()];
    if (Math.pow(2, logk) / Math.pow(2, b) !== Math.pow(2, -(b - logk))) return `Summe passt nicht zu ${logk === 1 ? 2 : Math.pow(2, logk)}/2^${b}`;
    return gleich(t, b - logk, "Summe");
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
  for (let nr = 239; nr <= 258; nr++) {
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
