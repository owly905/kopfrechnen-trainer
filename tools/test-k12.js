"use strict";

/* k12-Nachrechner (Paket 10): unabhängige Kontrolle von krypto/k12_kombinatorik.js.
   Der Tester rechnet auf einem ANDEREN Weg nach als der Generator (AUFTRAG
   Paket 10, Punkt 9): kleine Fälle werden wirklich aufgezählt — Folgen,
   Paare, Teilmengen, Kartenpaare — bzw. eingesetzt (233–236), nicht dieselbe
   Formel wie im Entwurf. Je Technik 221–238 und Stufe 30 Draws: Frage wird
   geparst, die Antwort unabhängig bestimmt.
   Die schritte-Arithmetik prüft bereits der Formel-Leser in tools/test.js;
   Zahlenwahl/Vorrat/Steilheit laufen in test-schwierigkeit.js und
   test-lernpfad.js.

   Aufruf wie test-k11.js:
   - test.js-Hook: start() läuft NUR, wenn KRYPTO_KATS schon "k12" enthält
     (k12_kombinatorik.js also geladen — vorher: übersprungen). start()
     lädt nichts nach, sondern rechnet nur die Draws nach.
   - Standalone: node tools/test-k12.js (lädt krypto/helpers.js +
     krypto/k12_kombinatorik.js selbst). */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DRAWS = 30;

/* ---------- EIGENER Zählkern (unabhängig vom Entwurf geschrieben) ---------- */

function kGgt(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const r = a % b; a = b; b = r; }
  return a;
}
function kBruch(z, n) { const g = kGgt(z, n) || 1; return [z / g, n / g]; }

/* C(n, k) — Aufzählung: alle steigenden k-Tupel (0-basiert) durchgehen. */
function kC(n, k) {
  if (k < 0 || k > n) return 0;
  let c = 0;
  const f = (start, rest) => {
    if (rest === 0) { c++; return; }
    for (let i = start; i < n; i++) f(i + 1, rest - 1);
  };
  f(0, k);
  return c;
}

/* n! — Aufzählung aller Reihenfolgen (Used-Array). */
function kPerm(n) {
  let c = 0;
  const used = new Array(n).fill(false);
  const f = (d) => {
    if (d === n) { c++; return; }
    for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; f(d + 1); used[i] = false; }
  };
  f(0);
  return c;
}

/* n!/(n−k)! — Aufzählung: geordnete k-Tupel ohne Wiederholung. */
function kInj(n, k) {
  let c = 0;
  const used = new Array(n).fill(false);
  const f = (d) => {
    if (d === k) { c++; return; }
    for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; f(d + 1); used[i] = false; }
  };
  f(0);
  return c;
}

/* n^k — Aufzählung: alle k-Stellen-Tupel mit Wiederholung. */
function kPow(n, k) {
  let c = 0;
  const f = (d) => {
    if (d === k) { c++; return; }
    for (let i = 0; i < n; i++) f(d + 1);
  };
  f(0);
  return c;
}

/* Pascals Dreieck von Grund auf (Rekursion „Summe der beiden darüber“). */
function kPascalZeile(r) {
  let zeile = [1];
  for (let i = 0; i < r; i++) {
    const next = [1];
    for (let j = 1; j < zeile.length; j++) next.push(zeile[j - 1] + zeile[j]);
    next.push(1);
    zeile = next;
  }
  return zeile;
}

/* ---------- Frage parsen und unabhängig nachrechnen ---------- */

function fehl(was) { return `Frage unlesbar (${was})`; }
function gleich(t, mine, was) {
  const x = Array.isArray(t) ? t.join("/") : String(t);
  const y = Array.isArray(mine) ? mine.join("/") : String(mine);
  return x === y ? null : `${was}: Antwort ${x}, nachgerechnet ${y}`;
}

const CHECKS = {
  /* Produktregel — Aufzählung: alle Stellen-Kombinationen durchzählen. */
  221(t, fr) {
    const st = [...String(fr).matchAll(/Stelle: (\d+) Möglichkeiten/g)].map((m) => +m[1]);
    let f = null;
    if (st.length >= 2) f = st;
    else {
      const m = /(\d+) Hintergrundbilder und (\d+) Klingeltöne/.exec(fr)
        || /Münze \((\d+) Seiten\) und ein Würfel \((\d+) Seiten\)/.exec(fr)
        || /einen roten Schalter mit (\d+) Stellungen und einen grünen mit (\d+)/.exec(fr)
        || /erst durch (\d+) Tore und dann durch (\d+) Gassen/.exec(fr)
        || /(\d+) Vorspeisen mit (\d+) Hauptgerichten/.exec(fr);
      if (m) f = [+m[1], +m[2]];
    }
    if (!f) return fehl("keine Faktoren");
    let c = 0;
    const zaehl = (d) => {
      if (d === f.length) { c++; return; }
      for (let i = 1; i <= f[d]; i++) zaehl(d + 1);
    };
    zaehl(0);
    return gleich(t, c, "Produktregel");
  },
  /* Summenregel — Fälle erkennen, je Fall aufzählen (Produkt), addieren. */
  222(t, fr) {
    let m = /listet (\d+) Codes der Länge \d+ und (\d+) Codes der Länge \d+/.exec(fr)
      || /(\d+) rote und (\d+) blaue Schlüssel/.exec(fr)
      || /(\d+) PDFs und (\d+) Bilder/.exec(fr);
    if (m) return gleich(t, +m[1] + +m[2], "Summenregel");
    m = /(?:PINs mit|Blöcke aus) (\d+) und (?:mit |aus )?(\d+)/.exec(fr);
    const a = /je Stelle (\d+) (?:Tasten|Werte)/.exec(fr);
    if (!m || !a) return fehl("Fälle/Länge");
    /* Aufzählung je Fall (Länge 1..max), dann Summe. */
    const fall = (L) => kPow(+a[1], L);
    return gleich(t, fall(+m[1]) + fall(+m[2]), "Summenregel");
  },
  /* Fakultäten — erste Zahl im Fragetext ist n; alle Reihenfolgen zählen. */
  223(t, fr) {
    const m = String(fr).match(/\d+/);
    const n = m ? +m[0] : 0;
    if (!n || n > 7) return fehl("n");
    return gleich(t, kPerm(n), "Fakultät");
  },
  /* Fakultäten kürzen — Aufzählung: geordnete Auswahl der übrigen Länge. */
  224(t, fr) {
    const m = /(\d+)!\/(\d+)!/.exec(fr);
    if (!m) return fehl("n!/k!");
    const n = +m[1], k = +m[2];
    if (k >= n) return `Nenner nicht kleiner als Zähler: ${n}!/${k}!`;
    return gleich(t, kInj(n, n - k), "Fakultäten kürzen");
  },
  /* Permutationen — wie 223: erste Zahl ist n. */
  225(t, fr) {
    const m = String(fr).match(/\d+/);
    const n = m ? +m[0] : 0;
    if (!n || n > 7) return fehl("n");
    return gleich(t, kPerm(n), "Permutation");
  },
  /* Variationen mit Wiederholung — alle Folgen aufzählen. */
  226(t, fr) {
    let n, k, m;
    if ((m = /(\d+) Tasten und (\d+) Stellen/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /(\d+) Runden mit je (\d+) Ausgängen/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /(\d+) Drehringe mit je (\d+) Rasten/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else return fehl("n/k");
    return gleich(t, kPow(n, k), "Variation mit Wiederholung");
  },
  /* Variationen ohne Wiederholung — geordnete Tupel ohne Wiederholung. */
  227(t, fr) {
    let n, k, m;
    if ((m = /(\d+) Stellen aus (\d+) Zeichen/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /Bei (\d+) Läufern werden die ersten (\d+) Plätze/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /Aus (\d+) (?:verschiedenfarbigen Kugeln|Schlüsseln) werden (\d+)/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /nutzt (\d+) von (\d+) Bauteilen/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /(\d+) von (\d+) (?:Posten|Prüfwerten)/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else return fehl("n/k");
    if (k > n) return `k = ${k} > n = ${n} ohne Wiederholung unmöglich`;
    return gleich(t, kInj(n, k), "Variation ohne Wiederholung");
  },
  /* Binomialkoeffizienten — alle k-Teilmengen aufzählen. */
  228(t, fr) {
    let n, k, m;
    if ((m = /(\d+)er-Teams aus (\d+) Personen/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /Aus (\d+) Karten werden (\d+) aufgedeckt/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /wählt (\d+) von (\d+) Prüfwerten/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /Von (\d+) Schlüsseln werden (\d+) nachgeschnitten/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /(\d+) von (\d+) Materialproben/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else return fehl("n/k");
    return gleich(t, kC(n, k), "Binomialkoeffizient");
  },
  /* Symmetrie — dieselbe Aufzählung, ohne den Spiegel-Schritt zu nutzen. */
  229(t, fr) {
    let n, k, m;
    if ((m = /^C\((\d+), (\d+)\) berechnen/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /Aus (\d+) Karten werden (\d+) abgegeben/.exec(fr))) { n = +m[1]; k = +m[2]; }
    else if ((m = /nimmt (\d+) von (\d+) Werten auf/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else if ((m = /(\d+)er-Gruppen aus (\d+) Teilnehmern/.exec(fr))) { k = +m[1]; n = +m[2]; }
    else return fehl("n/k");
    return gleich(t, kC(n, k), "Symmetrie");
  },
  /* Pascal — Lücke parsen, Dreieck von Grund auf bauen; nebenbei wird
     die im Frage-Text gezeigte Zeile gegen das Dreieck geprüft. */
  230(t, fr) {
    const luecke = /Lücke: ([\d_ ]+)\./.exec(fr);
    if (!luecke) return fehl("Lücke");
    const tokens = luecke[1].trim().split(/\s+/);
    const j = tokens.indexOf("_");
    if (j < 0) return fehl("Unterstrich");
    const r = tokens.length - 1;
    if (r < 1 || r > 7) return `Zeile ${r} außerhalb 1–7`;
    const zeile = kPascalZeile(r);
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] !== "_" && +tokens[i] !== zeile[i]) {
        return `Eintrag ${i + 1} der Zeile (${tokens[i]}) ≠ Dreieckswert ${zeile[i]}`;
      }
    }
    return gleich(t, zeile[j], "Pascal");
  },
  /* Paare zählen — alle Paare i < j aufzählen. */
  231(t, fr) {
    const m = /wenn (\d+) Personen/.exec(fr) || /(\d+) Geräte tauschen/.exec(fr)
      || /Hinrunde mit (\d+) Teams/.exec(fr) || /(\d+) Knoten werden/.exec(fr)
      || /bei (\d+) Unterhändlern/.exec(fr);
    if (!m) return fehl("n");
    const n = +m[1];
    let c = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++;
    return gleich(t, c, "Paare");
  },
  /* Teilmengen — alle Bitmasken 0..2^n−1 durchzählen. */
  232(t, fr) {
    const m = /mit (\d+) Elementen/.exec(fr) || /(\d+) Ja\/Nein-Fragen/.exec(fr)
      || /(\d+) Schalter/.exec(fr) || /nutzt (\d+) Bits/.exec(fr);
    if (!m) return fehl("n");
    const n = +m[1];
    if (n > 10) return `n = ${n} über dem AUFTRAG-Deckel 10`;
    let c = 0;
    for (let mask = 0; mask < (1 << n); mask++) c++;
    return gleich(t, c, "Teilmengen");
  },
  /* Inklusion-Exklusion — einsetzen (Aufzählen braucht Element-Identitäten). */
  233(t, fr) {
    let m = /(\d+) Personen lernen Deutsch, (\d+) lernen Englisch, (\d+) (?:lernt|lernen) beide/.exec(fr)
      || /(\d+) Protokolle bestehen Test A, (\d+) Test B, (\d+) (?:besteht|bestehen) beide/.exec(fr);
    if (m) return gleich(t, +m[1] + +m[2] - +m[3], "Inklusion-Exklusion");
    m = /(\d+) mit Deutsch, (\d+) mit Englisch, (\d+) mit Französisch; (\d+) (?:lernt|lernen) Deutsch und Englisch, (\d+) (?:lernt|lernen) Deutsch und Französisch, (\d+) (?:lernt|lernen) Englisch und Französisch, (\d+) (?:lernt|lernen) alle drei/.exec(fr)
      || /(\d+) Anfragen gehen an Server A, (\d+) an Server B, (\d+) an Server C; (\d+) an A und B, (\d+) an A und C, (\d+) an B und C, (\d+) an alle drei/.exec(fr);
    if (!m) return fehl("Mengen");
    const [a, b, c, ab, ac, bc, tt] = m.slice(1).map(Number);
    return gleich(t, a + b + c - ab - ac - bc + tt, "3 Mengen");
  },
  /* Schubfach — einsetzen: k Sorten, k + 1 erzwingt das Doppel. */
  234(t, fr) {
    const m = /(\d+) Sockenfarben/.exec(fr) || /(\d+) mögliche Ausgaben/.exec(fr)
      || /(\d+) Kalendertage/.exec(fr) || /(\d+) Aufkleber-Farben/.exec(fr);
    if (!m) return fehl("k");
    return gleich(t, +m[1] + 1, "Schubfach");
  },
  /* Geometrische Summen — Summe unabhängig aufsummieren. */
  235(t, fr) {
    let m = /1 \+ 2 \+ 4 \+ … \+ (\d+)/.exec(fr);
    if (m) {
      const ende = +m[1];
      let s = 0;
      for (let p = 1; p <= ende; p *= 2) s += p;
      return gleich(t, s, "geometrische Summe");
    }
    m = /bis Stufe (\d+) inklusive/.exec(fr);
    if (m) {
      const st = +m[1];
      let s = 0;
      for (let i = 0; i <= st; i++) s += Math.pow(2, i);
      return gleich(t, s, "geometrische Summe");
    }
    /* m = 2: explizite Liste ohne Ellipse (1 + 2 + 4). */
    if (/1 \+ 2 \+ 4/.test(fr) || /1, dann 2, dann 4 Kopien/.test(fr)) {
      return gleich(t, 7, "geometrische Summe");
    }
    return fehl("Summe");
  },
  /* Arithmetische Summen — Summe unabhängig aufsummieren. */
  236(t, fr) {
    let m = /1 \+ 2 \+ … \+ (\d+)/.exec(fr) || /(\d+) Runden zahlen/.exec(fr);
    if (m) {
      const n = +(m[2] || m[1]);
      let s = 0;
      for (let i = 1; i <= n; i++) s += i;
      return gleich(t, s, "arithmetische Summe");
    }
    m = /2 \+ 4 \+ … \+ (\d+)/.exec(fr);
    if (m) {
      const ende = +m[1];
      let s = 0;
      for (let i = 2; i <= ende; i += 2) s += i;
      return gleich(t, s, "gerade Summe");
    }
    m = /Runde (\d+) (\d+) Euro/.exec(fr);
    if (m) {
      const st = +m[1];
      let s = 0;
      for (let i = 1; i <= st; i++) s += 2 * i;
      return gleich(t, s, "gerade Summe");
    }
    return fehl("Summe");
  },
  /* Binomialverteilung — alle Treffer/Niete-Folgen aufzählen. */
  237(t, fr) {
    const pDrittel = fr.includes("1/3");
    const m = /wird (\d+)-mal geworfen .* genau (\d+)-mal Kopf/.exec(fr)
      || /liefert (\d+) Bits .* genau (\d+) Ein(?:s|en)/.exec(fr)
      || /(\d+) Versuche .* genau (\d+) Treffer/.exec(fr)
      || /(\d+) Bauteile .* genau (\d+) Ausf(?:all|älle)/.exec(fr)
      || /(\d+) Pakete .* genau (\d+) Verlust(?:e)?/.exec(fr);
    if (!m) return fehl("n/k");
    const n = +m[1], k = +m[2];
    if (n > 4) return `n = ${n} über dem AUFTRAG-Deckel 4`;
    if (k < 0 || k > n) return `k = ${k} außerhalb 0..${n}`;
    const gesamt = 1 << n;
    if (!pDrittel) {
      let count = 0;
      for (let mask = 0; mask < gesamt; mask++) {
        let e = 0;
        for (let i = 0; i < n; i++) if (mask & (1 << i)) e++;
        if (e === k) count++;
      }
      return gleich(t, kBruch(count, gesamt), "Binomialverteilung");
    }
    /* p = 1/3: je Folge (1/3)^k · (2/3)^(n−k) — gemeinsamer Nenner 3^n. */
    let z = 0;
    for (let mask = 0; mask < gesamt; mask++) {
      let e = 0;
      for (let i = 0; i < n; i++) if (mask & (1 << i)) e++;
      if (e === k) z += Math.pow(2, n - e);
    }
    return gleich(t, kBruch(z, Math.pow(3, n)), "Binomialverteilung");
  },
  /* Zurücklegen — alle geordneten Kartenpaare aufzählen. */
  238(t, fr) {
    const m = /(\d+) rote und (\d+) blaue Karte/.exec(fr)
      || /(\d+) schwarze und (\d+) weiß(?:e[rn]?|en) Stein/.exec(fr);
    if (!m) return fehl("Farben");
    const r = +m[1], b = +m[2];
    const mit = fr.includes("mit Zurücklegen");
    const erstFarbe = fr.includes("beide rot") || fr.includes("beide schwarz");
    const zweitFarbe = fr.includes("beide blau") || fr.includes("beide weiß");
    const m2 = r + b;
    let gesamt = 0, guenst = 0;
    for (let i = 0; i < m2; i++) {
      for (let j = 0; j < m2; j++) {
        if (!mit && i === j) continue;
        gesamt++;
        const ir = i < r, jr = j < r;
        if (erstFarbe && ir && jr) guenst++;
        else if (zweitFarbe && !ir && !jr) guenst++;
        else if (!erstFarbe && !zweitFarbe && ir !== jr) guenst++;
      }
    }
    return gleich(t, kBruch(guenst, gesamt), "Zurücklegen");
  },
};

/* ---------- Start ---------- */

function start() {
  const fehler = [];
  let anzahl = 0;
  const kats = typeof KRYPTO_KATS !== "undefined" ? KRYPTO_KATS : [];
  const kat = kats.find((k) => k.id === "k12");
  if (!kat) return { anzahl: 0, fehler: ["k12 nicht geladen"], meldung: "k12 fehlt" };
  const techs = new Map(kat.techniken.map((x) => [x.nr, x]));
  for (let nr = 221; nr <= 238; nr++) {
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
  for (const rel of ["krypto/helpers.js", "krypto/k12_kombinatorik.js"]) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
  }
  const rep = start();
  console.log(`k12-Nachrechnung (Standalone): ${rep.anzahl} Draws — FEHLER: ${rep.fehler.length}`);
  rep.fehler.slice(0, 20).forEach((x) => console.log("  " + x));
  process.exitCode = rep.fehler.length ? 1 : 0;
}

module.exports = { start };
