"use strict";

/* k14-Nachrechner (Paket 12, Block 1): unabhängige Kontrolle von
   krypto/k14_algebra.js. Der Tester rechnet auf einem ANDEREN Weg nach
   als der Generator (AUFTRAG Paket 12, Punkt 6): Terme aus dem Fragetext
   gezogen und numerisch ausgewertet (ggT per while-Schleife, Reste per
   %), nicht dieselben Zwischenschritte wie der Generator. Je Technik
   259-268 und Stufe 30 Draws. Aufruf wie test-k13.js: Hook in test.js
   läuft NUR, wenn KRYPTO_KATS schon "k14" enthält; Standalone lädt
   selbst. */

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
function ggT(u, v) { while (v) { const t = u % v; u = v; v = t; } return u; }
function boolCheck(t, soll, was) {
  const s = String(t);
  if (s !== "true" && s !== "false") return `Antwort ${s} kein Ja/Nein (${was})`;
  return (s === "true") === soll ? null : `${was}: Antwort ${s}, erwartet ${soll}`;
}

/* ---------- Frage parsen und unabhängig nachrechnen ---------- */

const CHECKS = {
  /* Ausklammern: alle a × b-Paare aus dem Frage-Term ziehen, Klammer
     numerisch auswerten (Summe bzw. Summe minus dritter Term). */
  259(t, fr) {
    const paare = [...fr.matchAll(/(\d+) × (\d+)/g)].map((m) => [+m[1], +m[2]]);
    if (paare.length < 2) return fehl("Term");
    const a = paare[0][0];
    if (!paare.every((p) => p[0] === a)) return `Faktor ungleich: ${paare.map((p) => p[0]).join(", ")}`;
    const minus = /−/.test(fr.split("=")[0]);
    let innen = paare[0][1] + paare[1][1];
    if (minus) { if (!paare[2]) return fehl("dritter Term"); innen -= paare[2][1]; }
    return gleich(t, a * innen, "Ausklammerung");
  },
  /* Gleichartige Terme: alle Koeffizienten mit Vorzeichen aus dem
     Fragetext ziehen (nacktes x = 1) und aufsummieren. */
  260(t, fr) {
    const term = fr.split("=")[0];
    const teile = [...term.matchAll(/([+\-−])?\s*(?:(\d+)x|^x|(?<=[+\-−]\s)x)/g)];
    if (!teile.length) return fehl("Terme");
    let summe = 0;
    for (const m of teile) {
      const vz = m[1] === "-" || m[1] === "−" ? -1 : 1;
      summe += vz * (m[2] ? +m[2] : 1);
    }
    return gleich(t, summe, "Terme");
  },
  /* Binomische Formeln: (x + a)² — das ? liegt vor „· x" und muss 2a
     sein, das letzte Glied muss a² sein; Ränder-Produkte numerisch. */
  261(t, fr) {
    const binom = /\(x \+ (\d+)\)² = x² \+ \? · x \+ (\d+)/.exec(fr);
    if (binom) {
      const a = +binom[1];
      if (+binom[2] !== a * a) return `Letztes Glied ${binom[2]} ist nicht ${a}²`;
      return gleich(t, 2 * a, "Mittlere Zahl");
    }
    const ausgeschrieben = /\(x \+ (\d+)\)²/.exec(fr);
    const mittlere = /x² \+ \? · x \+ (\d+)/.exec(fr);
    if (ausgeschrieben && mittlere) {
      const a = +ausgeschrieben[1];
      if (+mittlere[1] !== a * a) return `Letztes Glied ${mittlere[1]} ist nicht ${a}²`;
      return gleich(t, 2 * a, "Mittlere Zahl");
    }
    const rand = /(\d+) × (\d+) = \?/.exec(fr);
    if (rand) return gleich(t, +rand[1] * +rand[2], "Produkt");
    return fehl("Form");
  },
  /* Umstellen: drei Gleichungsformen, die Lösung je Form numerisch
     nachgerechnet (Verschieben, Teilen, x auf beiden Seiten). */
  262(t, fr) {
    const beidseitig = /(\d+)x \+ (\d+) = (\d+)x \+ (\d+)/.exec(fr);
    if (beidseitig) {
      const c = +beidseitig[1] - +beidseitig[3];
      if (c <= 0 || (+beidseitig[4] - +beidseitig[2]) % c !== 0) return `keine ganzzahlige Lösung bei ${beidseitig[0]}`;
      return gleich(t, (+beidseitig[4] - +beidseitig[2]) / c, "x beidseitig");
    }
    const teile = /(\d+)x \+ (\d+) = (\d+) /.exec(fr);
    if (teile) {
      const c = +teile[1], b = +teile[3], a = +teile[2];
      if ((b - a) % c !== 0) return `keine ganzzahlige Lösung bei ${c}x + ${a} = ${b}`;
      return gleich(t, (b - a) / c, "Teilen");
    }
    const verschiebe = /x ([+\-−]) (\d+) = (\d+)(?: |$|—)/.exec(fr);
    if (verschiebe) {
      const x = verschiebe[1] === "+" ? +verschiebe[3] - +verschiebe[2] : +verschiebe[3] + +verschiebe[2];
      return gleich(t, x, "Verschieben");
    }
    return fehl("Gleichung");
  },
  /* Kürzen modulo n: Rest = r/k (nur bei ganzzahligem Quotienten),
     Erlaubnis per ggT-Schleife — beides unabhängig von den Schritten. */
  263(t, fr) {
    const m = /(\d+)x ≡ (\d+) \(mod (\d+)\)/.exec(fr);
    if (!m) return fehl("Kongruenz");
    const k = +m[1], r = +m[2], n = +m[3];
    const d = ggT(k, n);
    if (typeof t === "boolean" || String(t) === "true" || String(t) === "false") {
      return boolCheck(t, d === 1, `ggT(${k}, ${n}) = ${d}`);
    }
    if (d !== 1) return `Kürzen um ${k} modulo ${n} verlangt Antwort Ja/Nein (ggT ${d})`;
    if (r % k !== 0) return `r = ${r} nicht durch k = ${k} teilbar`;
    return gleich(t, r / k, "Rest");
  },
  /* Exponenten addieren: alle g^a-Faktoren aus der Frage ziehen und
     addieren; bei Ordnung q zusätzlich modulo q (Rest per %). */
  264(t, fr) {
    const ex = [...fr.matchAll(/g\^(\d+)/g)].map((m) => +m[1]);
    if (ex.length < 2) return fehl("Faktoren");
    const q = /Ordnung (\d+)/.exec(fr);
    const summe = ex.reduce((u, v) => u + v, 0);
    return gleich(t, q ? summe % +q[1] : summe, "Exponent");
  },
  /* Exponenten subtrahieren: g^a / g^b / … — Differenz der Faktoren;
     bei Ordnung q der nichtnegative Rest ((a − b) % q + q) % q. */
  265(t, fr) {
    const ex = [...fr.matchAll(/g\^(\d+)/g)].map((m) => +m[1]);
    if (ex.length < 2) return fehl("Faktoren");
    const q = /Ordnung (\d+)/.exec(fr);
    const diff = ex.reduce((u, v) => u - v);
    return gleich(t, q ? ((diff % +q[1]) + +q[1]) % +q[1] : diff, "Exponent");
  },
  /* Exponenten multiplizieren: (g^a)^b (evtl. verkettet) — Produkt;
     bei Ordnung q der Rest per %. Die Außen-Exponenten stehen an den
     Klammern, nicht an g^ — deshalb Klammer-Muster statt matchAll. */
  266(t, fr) {
    const q = /Ordnung (\d+)/.exec(fr);
    const dreifach = /\(g\^(\d+)\)\^(\d+)\)\^(\d+)/.exec(fr);
    if (dreifach) return gleich(t, +dreifach[1] * +dreifach[2] * +dreifach[3], "Exponent");
    const zweifach = /\(g\^(\d+)\)\^(\d+)/.exec(fr);
    if (!zweifach) return fehl("Faktoren");
    const prod = +zweifach[1] * +zweifach[2];
    return gleich(t, q ? prod % +q[1] : prod, "Exponent");
  },
  /* Inverse: sg1 q − a; sg2 aus g^a · g^b = e ebenfalls q − a;
     sg3 das Inverse vom Inversen ist a selbst. */
  267(t, fr) {
    const doppelt = /Inverse vom Inversen von g\^(\d+) in der Gruppe der Ordnung (\d+)/.exec(fr);
    if (doppelt) {
      const a = +doppelt[1], q = +doppelt[2];
      if (a >= q) return `a = ${a} nicht kleiner als Ordnung ${q}`;
      return gleich(t, a, "Doppelte Inversion");
    }
    const produkt = /g\^(\d+) · g\^b = e in der Gruppe der Ordnung (\d+)/.exec(fr);
    if (produkt) {
      const a = +produkt[1], q = +produkt[2];
      if (a >= q) return `a = ${a} nicht kleiner als Ordnung ${q}`;
      return gleich(t, q - a, "Hochzahl b");
    }
    const einfach = /Inverse von g\^(\d+) in einer Gruppe der Ordnung (\d+)/.exec(fr);
    if (einfach) {
      const a = +einfach[1], q = +einfach[2];
      if (a >= q) return `a = ${a} nicht kleiner als Ordnung ${q}`;
      return gleich(t, q - a, "Inverse-Hochzahl");
    }
    return fehl("Form");
  },
  /* Neutrale Elemente: alle g^a-Faktoren außer den e — Summe der
     Exponenten; e zählt nicht (numerisch: e · x = x). */
  268(t, fr) {
    const ex = [...fr.matchAll(/g\^(\d+)/g)].map((m) => +m[1]);
    if (!ex.length) return fehl("Faktoren");
    return gleich(t, ex.reduce((u, v) => u + v, 0), "Exponent");
  },
};

/* ---------- Start ---------- */

function start() {
  const fehler = [];
  let anzahl = 0;
  const kats = typeof KRYPTO_KATS !== "undefined" ? KRYPTO_KATS : [];
  const kat = kats.find((k) => k.id === "k14");
  if (!kat) return { anzahl: 0, fehler: ["k14 nicht geladen"], meldung: "k14 fehlt" };
  const techs = new Map(kat.techniken.map((x) => [x.nr, x]));
  for (let nr = 259; nr <= 268; nr++) {
    const tech = techs.get(nr);
    if (!tech || typeof tech.gen !== "function") { fehler.push(`T${nr}: fehlt oder ohne gen`); continue; }
    const check = CHECKS[nr];
    if (!check) { fehler.push(`T${nr}: kein Nachrechner`); continue; }
    for (let stufe = 1; stufe <= 3; stufe++) {
      for (let i = 0; i < DRAWS; i++) {
        let a;
        try { a = tech.gen(stufe); } catch (e) { fehler.push(`T${nr}/S${stufe}: Absturz - ${e.message}`); break; }
        anzahl++;
        if (!a || a.antwort == null || !a.frage) { fehler.push(`T${nr}/S${stufe}: unvollständige Aufgabe`); continue; }
        let fund = null;
        try { fund = check(a.antwort, String(a.frage)); } catch (e) { fund = `Prüfer stürzt ab: ${e.message}`; }
        if (fund) {
          fehler.push(`T${nr}/S${stufe}: ${fund} - Frage: "${String(a.frage).slice(0, 100)}"` +
            ` Antwort: ${Array.isArray(a.antwort) ? a.antwort.join("/") : a.antwort}`);
        }
      }
    }
  }
  return { anzahl, fehler, meldung: "" };
}

if (require.main === module) {
  for (const rel of ["krypto/helpers.js", "krypto/k14_algebra.js"]) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
  }
  const rep = start();
  console.log(`k14-Nachrechnung (Standalone): ${rep.anzahl} Draws - FEHLER: ${rep.fehler.length}`);
  rep.fehler.slice(0, 20).forEach((x) => console.log("  " + x));
  process.exitCode = rep.fehler.length ? 1 : 0;
}

module.exports = { start };
