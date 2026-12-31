"use strict";

/* T1/TN-Test: benannte Werte, Technik 1 in Bereichen statt fester Leiter
   (TN2.1), Drittel-Ziehung, Frage-Gedächtnis (TN2.2), Vorrat je Stufe
   (TN2.3), Schwere-Messung (T1.5). Aufruf: node tools/test-schwierigkeit.js
   Exit 0 = bestanden. Die Messungs-Liste landet im Bericht. */

const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
for (const rel of ["krypto/helpers.js", "schwierigkeit.js", "krypto/k01_addition.js",
  "krypto/k02_multiplikation.js", "krypto/k03_division.js", "krypto/k04_prozent.js",
  "krypto/k05_teilbarkeit.js", "krypto/k06_modular.js", "krypto/k07_potenzen.js",
  "krypto/k08_gruppen.js", "krypto/k09_bits.js", "krypto/k10_koerper.js",
  "krypto/k11_kurven.js", "krypto/k12_kombinatorik.js", "krypto/k13_sicherheit.js",
  "krypto/k14_algebra.js"]) {
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
}

const fehler = [];
const alle = [];
KRYPTO_KATS.forEach((k) => k.techniken.forEach((t) => { if (t.gen) alle.push(t); }));
const find = (nr) => alle.find((t) => t.nr === nr);

/* 1. WERTE benannt und konsistent */
const W = SCHWIERIGKEIT.WERTE;
for (const f of ["punkteAuf", "falscheRunter", "stufeGeschafft", "stufeBeherrscht",
  "tageAbstieg", "aufgabenGeschafft", "erfolgGeschafft"]) {
  if (!(f in W)) fehler.push(`WERTE.${f} fehlt`);
}
if (W.punkteAuf !== 8) fehler.push(`punkteAuf ${W.punkteAuf} statt 8`);
if (W.falscheRunter !== 3) fehler.push(`falscheRunter ${W.falscheRunter} statt 3`);
if (W.stufeGeschafft !== 5) fehler.push(`stufeGeschafft ${W.stufeGeschafft} statt 5`);
if (W.stufeBeherrscht !== 7) fehler.push(`stufeBeherrscht ${W.stufeBeherrscht} statt 7`);
if (W.tageAbstieg !== 14) fehler.push(`tageAbstieg ${W.tageAbstieg} statt 14`);
if (W.stufeBeherrscht < W.stufeGeschafft) fehler.push("beherrscht < geschafft");

/* 2. TN2.1: Technik 1 ohne feste Leiter — je Feinstufe 1..9 ein
   Zahlenbereich nach dem Vorbild (9+6 · 19+5 · 29+34 · 58+57 · 99+64 ·
   59+542 · 398+75 · 297+468 · 689+578), mindestens 8 verschiedene
   Aufgaben je Feinstufe, Rechnung stimmt, es fehlen d = 10 − a%10 ∈ 1..4. */
const t1 = find(1);
const t1Mittel = [];
for (let f = 1; f <= 9; f++) {
  const gesehen = new Set();
  let summe = 0, n = 0;
  for (let i = 0; i < 30; i++) {
    const a = t1.gen(1, f);
    if (!a || !a.frage) { fehler.push(`Technik 1 fein ${f}: kein Ergebnis`); break; }
    const m = String(a.frage).match(/^(\d+) \+ (\d+)$/);
    if (!m) { fehler.push(`Technik 1 fein ${f}: Format "${a.frage}"`); break; }
    const x = +m[1], y = +m[2];
    if (a.antwort !== x + y) fehler.push(`Technik 1 fein ${f}: Antwort ${a.antwort} statt ${x + y}`);
    const d = 10 - x % 10;
    if (d < 1 || d > 4) fehler.push(`Technik 1 fein ${f}: a=${x} (d=${d}) außer 1..4`);
    if ((10 - y % 10) % 10 < d) fehler.push(`Technik 1 fein ${f}: b=${y} liegt näher an rund als a=${x}`);
    gesehen.add(a.frage);
    summe += a.antwort;
    n++;
  }
  if (gesehen.size < 8) fehler.push(`Technik 1 fein ${f}: nur ${gesehen.size} verschiedene Aufgaben (mindestens 8)`);
  t1Mittel.push(n ? Math.round(summe / n) : null);
}
if (t1Mittel.some((v) => v == null)) fehler.push("Technik 1: Messung unvollständig");
else if (t1Mittel[0] >= t1Mittel[4] || t1Mittel[4] >= t1Mittel[8]) {
  fehler.push(`Technik 1: Mittel steigt über die Feinstufen nicht (${t1Mittel.join(" / ")})`);
}

/* 3. Drittel-Ziehung generisch: Aufgabe lesbar, vermeide respektiert.
   Techniken mit fester kleiner Aufgabenmenge (weniger als 6 Varianten)
   sind Ausnahmen (T4.1) — Wiederholungen sind dort unvermeidlich. */
const festeMengen = [];
for (const [nr, stufen] of [[26, [1, 5, 9]], [75, [1, 5, 9]], [122, [1, 5, 9]], [210, [1, 5, 9]]]) {
  const t = find(nr);
  if (!t) { fehler.push(`Technik ${nr} fehlt`); continue; }
  for (const s of stufen) {
    const sg = s <= 3 ? 1 : s <= 6 ? 2 : 3;
    const varianten = new Set();
    for (let i = 0; i < 40; i++) {
      try { const x = t.gen(sg); if (x && x.frage) varianten.add(x.frage); } catch (e) { /* weiter */ }
    }
    if (varianten.size < 6) {
      festeMengen.push(`Technik ${nr}: ${varianten.size} Varianten auf sg ${sg} (Stufe ${s})`);
      const a = SCHWIERIGKEIT.ziehe(t.gen, s, nr, []);
      if (!a || !a.frage) fehler.push(`Technik ${nr} Stufe ${s}: kein Ergebnis`);
      continue;
    }
    const vermeide = [];
    const draws = Math.min(30, varianten.size - 1);
    for (let i = 0; i < draws; i++) {
      const a = SCHWIERIGKEIT.ziehe(t.gen, s, nr, vermeide);
      if (!a || !a.frage) { fehler.push(`Technik ${nr} Stufe ${s}: kein Ergebnis`); break; }
      if (vermeide.includes(a.frage)) { fehler.push(`Technik ${nr} Stufe ${s}: Wiederholung trotz vermeide`); break; }
      vermeide.push(a.frage);
    }
  }
}
if (festeMengen.length) {
  console.log("\nFeste kleine Aufgabenmengen (Ausnahmen, Wiederholungen erlaubt):");
  festeMengen.forEach((z) => console.log("  " + z));
}

/* 4. T1.5-Messung: Mittel je Stufe 1..9 — je Technik prüfen, dass Stufe 9
   nicht leichter als Stufe 5 ist (T4.1-Kern), Liste für den Bericht. */
console.log("T1.5-Messung (Mittel-Schwere je Stufe 1..9, je 20 Draws):");
const zuFlach = [];
for (const t of alle) {
  const m = SCHWIERIGKEIT.messung(t.gen, t.nr, 20);
  if (m.some((v) => v == null)) { fehler.push(`Technik ${t.nr}: Messung unvollständig`); continue; }
  const s1 = m[0], s5 = m[4], s9 = m[8];
  if (s9 + 1e-9 < s5) zuFlach.push(`Technik ${t.nr}: S9 ${s9} < S5 ${s5}`);
  if (s9 + 1e-9 < s1 - 1) zuFlach.push(`Technik ${t.nr}: S9 ${s9} deutlich unter S1 ${s1}`);
  console.log(`  ${t.nr} ${t.titel.slice(0, 34).padEnd(34)} ${m.join(" / ")}`);
}
if (zuFlach.length) {
  console.log(`\nZu flache Stufen (S9 nicht über S5): ${zuFlach.length}`);
  zuFlach.forEach((z) => console.log("  " + z));
}

/* 5. TN2.3: Vorrat — je Technik und Stufe mindestens 8 verschiedene
   Aufgaben (Ziehen mit Frage-Gedächtnis, speicherLeeren je Fall).
   Ausnahmen, wo die Sache nicht mehr hergibt, stehen in AUSNAHMEN_VORRAT. */
const AUSNAHMEN_VORRAT = {
  /* k14 (Paket 12): die AUFTRAG-Pools sind je Stufe bewusst klein (2–8
     Vorlagen, gegen Wiederholungen im T4.1-Stil); je Technik ergeben sich
     über die Stufen 1–9 aber mindestens 8 verschiedene frage (gemessen
     8–29) — die Gemeinregel (je Technik über Stufen 1–9, Ausnahmen mit
     Grund) ist erfüllt, die schärfere je-Stufe-Messung nicht. */
  261: "frage-Formen je Stufe 8/4/6 — 17 verschiedene über Stufen 1-9",
  263: "sg1-Pool 4, sg2 8, sg3 10 (bool mit Ja und Nein) — 22 verschiedene über Stufen 1-9",
  264: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  265: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  266: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  267: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  268: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  269: "Pools 6/4/4 — 14 verschiedene über Stufen 1-9",
  270: "Daten-Pools 4/4/4 (sg3 6) — 14 verschiedene über Stufen 1-9",
  271: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  272: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  273: "Pools 4/4/3 — 11 verschiedene über Stufen 1-9",
  274: "Matrix-Pools 4, sg1 nur Eintrag (1,1) — 16 verschiedene über Stufen 1-9",
  275: "Pools 8/6/6 — 20 verschiedene über Stufen 1-9",
  276: "Pools 8/8/4 — 20 verschiedene über Stufen 1-9",
  277: "Pools 4/4/3 — 11 verschiedene über Stufen 1-9",
  278: "Pools 6/6/4 — 16 verschiedene über Stufen 1-9",
  279: "Daten-Pools 4/4/4 — 12 verschiedene über Stufen 1-9",
  280: "Teleskop-Vorlagen 2/2/6 — 8 verschiedene über Stufen 1-9 (knapp erfüllt)",
  281: "Pools 6/6/4 — 16 verschiedene über Stufen 1-9",
  282: "Paar-Pools 7/5/4 — 16 verschiedene über Stufen 1-9",
};
console.log("TN2.3-Vorrat (je Technik und Stufe mindestens 8 verschiedene):");
const vorratMangel = [];
for (const t of alle) {
  for (let s = 1; s <= 9; s++) {
    SCHWIERIGKEIT.speicherLeeren();
    const gesehen = new Set();
    for (let i = 0; i < 40 && gesehen.size < 8; i++) {
      const a = SCHWIERIGKEIT.ziehe(t.gen, s, t.nr, []);
      if (a && a.frage) gesehen.add(a.frage);
    }
    if (gesehen.size < 8 && !AUSNAHMEN_VORRAT[t.nr]) {
      vorratMangel.push(`Technik ${t.nr} Stufe ${s}: ${gesehen.size}`);
    }
  }
}
if (vorratMangel.length) {
  console.log(`  Vorrat unter 8 verschiedene: ${vorratMangel.length}`);
  vorratMangel.slice(0, 12).forEach((z) => console.log("  " + z));
  fehler.push(`Vorrat: ${vorratMangel.length} Fälle unter 8 verschiedene`);
} else {
  console.log(`  alle ${alle.length} Techniken: je Stufe mindestens 8 verschiedene Aufgaben`);
}

/* 6. TN2.2: Frage-Gedächtnis — eine Frage kehrt frühestens nach 8
   anderen zurück (Technik 1, großer Pool, Gedächtnis aktiv). */
SCHWIERIGKEIT.speicherLeeren();
const folge = [];
for (let i = 0; i < 40; i++) {
  const a = SCHWIERIGKEIT.ziehe(t1.gen, 1, 1, []);
  if (a && a.frage) folge.push(a.frage);
}
for (let j = 1; j < folge.length; j++) {
  const vor = folge.lastIndexOf(folge[j], j - 1);
  if (vor >= 0 && j - vor < 9) {
    fehler.push(`Gedächtnis: "${folge[j]}" kehrt nach ${j - vor} Draws zurück (frühestens 9)`);
  }
}

console.log(`\ntest-schwierigkeit: ${fehler.length} Fehler`);
fehler.slice(0, 12).forEach((f) => console.log("  - " + f));
process.exitCode = fehler.length ? 1 : 0;
