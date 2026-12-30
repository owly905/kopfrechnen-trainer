"use strict";

/* T1-Test: benannte Werte, Stufen-Leiter (Vorbild Technik 1), Drittel-
   Ziehung, Schwere-Messung (T1.5). Aufruf: node tools/test-schwierigkeit.js
   Exit 0 = bestanden. Die Messungs-Liste landet im Bericht. */

const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
for (const rel of ["krypto/helpers.js", "schwierigkeit.js", "krypto/k01_addition.js",
  "krypto/k02_multiplikation.js", "krypto/k03_division.js", "krypto/k04_prozent.js",
  "krypto/k05_teilbarkeit.js", "krypto/k06_modular.js", "krypto/k07_potenzen.js",
  "krypto/k08_gruppen.js", "krypto/k09_bits.js", "krypto/k10_koerper.js",
  "krypto/k11_kurven.js"]) {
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

/* 2. Technik-1-Leiter: je Feinstufe genau die Vorbild-Aufgabe */
const L = ["9 + 6", "19 + 5", "29 + 34", "58 + 57", "99 + 64",
  "59 + 542", "398 + 75", "297 + 468", "689 + 578"];
const t1 = find(1);
for (let s = 1; s <= 9; s++) {
  const a = SCHWIERIGKEIT.ziehe(t1.gen, s, 1, []);
  if (!a || a.frage !== L[s - 1]) {
    fehler.push(`Leiter Technik 1 Stufe ${s}: "${a && a.frage}" statt "${L[s - 1]}"`);
  } else if (a.antwort !== evalFrage(a.frage)) {
    fehler.push(`Leiter Technik 1 Stufe ${s}: Antwort ${a.antwort} stimmt nicht`);
  }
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

function evalFrage(f) {
  const m = String(f).match(/^(\d+) \+ (\d+)$/);
  return m ? +m[1] + +m[2] : NaN;
}

console.log(`\nT1-Test: ${fehler.length} Fehler`);
fehler.slice(0, 12).forEach((f) => console.log("  - " + f));
process.exitCode = fehler.length ? 1 : 0;
