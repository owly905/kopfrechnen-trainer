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
  /* Substitution: Platzhalter aus der Frage ziehen und numerisch
     einsetzen — linear, quadratisch oder mit x = 2^k. */
  269(t, fr) {
    const linear = /x = (\d+) und y = (\d+).*?(\d+)x \+ (\d+)y/.exec(fr);
    if (linear) return gleich(t, +linear[3] * +linear[1] + +linear[4] * +linear[2], "Einsetzen");
    const quad = /(\d+)x² \+ (\d+)x bei x = (\d+)/.exec(fr);
    if (quad) return gleich(t, +quad[1] * quad[3] * quad[3] + +quad[2] * +quad[3], "Einsetzen");
    const potenz = /x = 2\^(\d+) ein: (?:(\d+) · x|x \+ (\d+)) = \?/.exec(fr);
    if (potenz) {
      const x = Math.pow(2, +potenz[1]);
      return gleich(t, potenz[2] ? +potenz[2] * x : x + +potenz[3], "Einsetzen");
    }
    return fehl("Form");
  },
  /* Systeme: sg1 Addition (2x = s + d), sg2 Substitution
     (2x + a = s), sg3 Subtraktion (x = s1 − s2) — je Form numerisch. */
  270(t, fr) {
    const addition = /x \+ y = (\d+) und x − y = (\d+)/.exec(fr);
    if (addition) return gleich(t, (+addition[1] + +addition[2]) / 2, "x");
    const substitution = /y = x \+ (\d+) und x \+ y = (\d+)/.exec(fr);
    if (substitution) return gleich(t, (+substitution[2] - +substitution[1]) / 2, "x");
    const subtraktion = /(\d+)x \+ y = (\d+) und x \+ y = (\d+)/.exec(fr);
    if (subtraktion) {
      const c = +subtraktion[1] - 1;
      if (c <= 0 || (+subtraktion[2] - +subtraktion[3]) % c !== 0) return `keine glatte Lösung bei ${subtraktion[0]}`;
      return gleich(t, (+subtraktion[2] - +subtraktion[3]) / c, "x");
    }
    return fehl("Form");
  },
  /* Modulare Systeme: eine Gleichung (Rest per Verschieben) oder zwei
     — Addieren gibt 2x ≡ s + d, multipliziert mit (p + 1)/2. */
  271(t, fr) {
    const system = /x \+ y ≡ (\d+) \(mod (\d+)\) und x − y ≡ (\d+) \(mod \2\)/.exec(fr);
    if (system) {
      const p = +system[2];
      const roh = +system[1] + +system[3];
      return gleich(t, ((p + 1) / 2) * roh % p, "Rest");
    }
    const einfach = /x \+ (\d+) ≡ (\d+) \(mod (\d+)\)/.exec(fr);
    if (einfach) {
      const p = +einfach[3];
      return gleich(t, ((+einfach[2] - +einfach[1]) % p + p) % p, "Rest");
    }
    return fehl("Form");
  },
  /* Lineare Interpolation: Steigung aus den zwei Punkten, dann
     Startwert plus Steigung mal Schritte — komplett numerisch. */
  272(t, fr) {
    const m = /f\((-?\d+)\) = (\d+) und f\((-?\d+)\) = (\d+) — gefragt ist f\((-?\d+)\)/.exec(fr);
    if (!m) return fehl("Punkte");
    const steig = (+m[4] - +m[2]) / (+m[3] - +m[1]);
    const e = +m[2] + steig * (+m[5] - +m[1]);
    if (!Number.isInteger(e)) return `kein glattes Ergebnis (${e})`;
    return gleich(t, e, "Interpolation");
  },
  /* Lagrange: 2 Punkte — der Mittelpunkt ist das Mittel der Werte;
     3 Punkte — exakte Lagrange-Gewichte an x = 3 (1, −3, 3) numerisch
     ausgerechnet, NICHT der Differenzen-Weg des Generators. */
  273(t, fr) {
    const drei = /P\(0\) = (\d+), P\(1\) = (\d+), P\(2\) = (\d+) — gefragt ist P\(3\)/.exec(fr);
    if (drei) {
      const e = +drei[1] - 3 * +drei[2] + 3 * +drei[3];
      return gleich(t, e, "Lagrange 3 Punkte");
    }
    const zwei = /P\((-?\d+)\) = (\d+) und P\((-?\d+)\) = (\d+) — gefragt ist P\((-?\d+)\)/.exec(fr);
    if (zwei) {
      const w1 = (+zwei[5] - +zwei[3]) / (+zwei[1] - +zwei[3]);
      const e = w1 * +zwei[2] + (1 - w1) * +zwei[4];
      return gleich(t, e, "Lagrange 2 Punkte");
    }
    return fehl("Form");
  },
  /* Matrizen multiplizieren: beide Matrizen aus der Frage ziehen,
     Zeile mal Spalte numerisch — genau ein Eintrag gefragt. */
  274(t, fr) {
    const m = /\[\[(\d+), (\d+)\], \[(\d+), (\d+)\]\] und \[\[(\d+), (\d+)\], \[(\d+), (\d+)\]\]/.exec(fr);
    const z = /Zeile (\d+), Spalte (\d+)/.exec(fr);
    if (!m || !z) return fehl("Matrizen");
    const links = +z[1] === 1 ? [+m[1], +m[2]] : [+m[3], +m[4]];
    const rechts = +z[2] === 1 ? [+m[5], +m[7]] : [+m[6], +m[8]];
    return gleich(t, links[0] * rechts[0] + links[1] * rechts[1], "Eintrag");
  },
  /* Determinante: ad − bc direkt aus den Frage-Einträgen. */
  275(t, fr) {
    const m = /\[\[(\d+), (\d+)\], \[(\d+), (\d+)\]\] = \?/.exec(fr);
    if (!m) return fehl("Matrix");
    return gleich(t, +m[1] * +m[4] - +m[2] * +m[3], "Determinante");
  },
  /* Invertieren: Determinante numerisch, Eintrag je Fall (det 1,
     det −1, modulo p mit Inversen-Schleife) — unabhängig von den
     Generator-Schritten. */
  276(t, fr) {
    const mod = /Inverse modulo (\d+): Eintrag Zeile 1, Spalte 1 der Inversen von \[\[(\d+), (\d+)\], \[(\d+), (\d+)\]\]/.exec(fr);
    if (mod) {
      const p = +mod[1];
      const detRoh = +mod[2] * +mod[5] - +mod[3] * +mod[4];
      const det = ((detRoh % p) + p) % p;
      let inv = 1;
      while (inv * det % p !== 1) inv++;
      return gleich(t, +mod[5] * inv % p, "Eintrag modulo");
    }
    const m = /\[\[(\d+), (\d+)\], \[(\d+), (\d+)\]\] — gefragt ist der Eintrag Zeile (\d), Spalte (\d)/.exec(fr);
    if (!m) return fehl("Matrix");
    const det = +m[1] * +m[4] - +m[2] * +m[3];
    if (det === 1) return gleich(t, +m[5] === 1 ? (+m[6] === 1 ? +m[1] : -+m[2]) : (+m[6] === 1 ? -+m[3] : +m[4]), "Eintrag");
    if (det === -1) return gleich(t, +m[5] === 1 ? (+m[6] === 1 ? -+m[4] : +m[2]) : (+m[6] === 1 ? +m[3] : -+m[1]), "Eintrag");
    return `Determinante ${det} nicht 1 oder −1`;
  },
  /* Gauß: Zeilen kombinieren — je Form numerisch (Addieren,
     Subtrahieren mit Koeffizient, Dreiecksform rückwärts). */
  277(t, fr) {
    const drei = /x = (\d+), y \+ x = (\d+), z \+ y \+ x = (\d+) — gefragt ist z/.exec(fr);
    if (drei) {
      const y = +drei[2] - +drei[1];
      return gleich(t, +drei[3] - +drei[1] - y, "z");
    }
    const mitKoeff = /Zeile 1 ist 2x \+ y = (\d+), Zeile 2 ist x \+ y = (\d+) — gefragt ist y/.exec(fr);
    if (mitKoeff) {
      const x = +mitKoeff[1] - +mitKoeff[2];
      return gleich(t, +mitKoeff[2] - x, "y");
    }
    const einfach = /Zeile 1 ist x \+ y = (\d+), Zeile 2 ist x − y = (\d+) — gefragt ist y/.exec(fr);
    if (einfach) {
      const y = (+einfach[1] - +einfach[2]) / 2;
      if (!Number.isInteger(y)) return `kein glattes y bei ${einfach[0]}`;
      return gleich(t, y, "y");
    }
    return fehl("Form");
  },
  /* Skalarprodukt: beide Vektoren aus der Frage ziehen (auch mit
     negativen Einträgen) und paarweise multipliziert summieren. */
  278(t, fr) {
    const m = /\((-?\d+(?:, -?\d+)*)\) und \((-?\d+(?:, -?\d+)*)\) = \?/.exec(fr);
    if (!m) return fehl("Vektoren");
    const v = m[1].split(", ").map(Number);
    const w = m[2].split(", ").map(Number);
    if (v.length !== w.length) return `Längen ${v.length} gegen ${w.length}`;
    return gleich(t, v.reduce((u, x, i) => u + x * w[i], 0), "Skalarprodukt");
  },
  /* Pairings: alle e(g^a, h^b)-Paare aus der Frage ziehen; eines
     heißt Produkt der Exponenten, zwei heißt ab + cd (bilinear
     zusammenmultipliziert). */
  279(t, fr) {
    const paare = [...fr.matchAll(/e\(g\^(\d+), h\^(\d+)\)/g)].map((m) => [+m[1], +m[2]]);
    if (!paare.length) return fehl("Pairing");
    const e = paare.reduce((u, p) => u + p[0] * p[1], 0);
    return gleich(t, e, "Exponent");
  },
  /* Teleskop: GLIEDER WEISE aufsummieren mit ganzzahligen Brüchen
     (Zähler/Nenner wachsen, dann ggT kürzen) — ganz anderer Weg als
     die 1/a − 1/(b+1)-Abkürzung des Generators. */
  280(t, fr) {
    const glieder = [...fr.matchAll(/1\/\((\d+)·(\d+)\)/g)].map((m) => [+m[1], +m[2]]);
    if (glieder.length < 3) return fehl("Glieder");
    let z = 0, n = 1;
    for (const [a, b] of glieder) {
      if (b !== a + 1) return `Glied ${a}/${b} nicht k·(k+1)`;
      z = z * (a * b) + n;
      n *= a * b;
    }
    const d = ggT(z, n);
    return gleich(t, [z / d, n / d], "Teleskopsumme");
  },
  /* Dreiecksungleichung: größter Abstand = Summe ALLER Wegstücke,
     direkt aus der Frage gezählt (2 oder 3 Stücke). */
  281(t, fr) {
    const zwei = /A nach C sind (\d+), C nach B sind (\d+)/.exec(fr);
    if (zwei) return gleich(t, +zwei[1] + +zwei[2], "Größter Abstand");
    const drei = /A nach C sind (\d+), C nach D sind (\d+), D nach B sind (\d+)/.exec(fr);
    if (drei) return gleich(t, +drei[1] + +drei[2] + +drei[3], "Größter Abstand");
    const seiten = /zwei Seiten sind (\d+) und (\d+) lang/.exec(fr);
    if (seiten) return gleich(t, +seiten[1] + +seiten[2], "Größte Seite");
    return fehl("Form");
  },
  /* Umordnen: die Antwort ist die Summe ALLER Zahlen in der Frage —
     unabhängig davon, wie der Generator sie gepaart hat. */
  282(t, fr) {
    const m = /Geschickt umordnen: ((?:\d+ \+ )+\d+) = \?/.exec(fr);
    if (!m) return fehl("Kette");
    const z = m[1].split(" + ").map(Number);
    if (z.length < 4) return `nur ${z.length} Zahlen`;
    return gleich(t, z.reduce((u, x) => u + x, 0), "Summe");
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
  for (let nr = 259; nr <= 282; nr++) {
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
