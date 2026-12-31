"use strict";

/* Node-Testlauf fuer den Kopfrechnen-Trainer (Befund F).
   Laedt die Dateien exakt in der Reihenfolge, die index.html vorgibt
   (die <script src>-Liste wird aus index.html gelesen — fehlende Dateien
   zaehlen wie im Browser als Ladefehler/404), legt Mini-Shims fuer
   document/localStorage/navigator an und fuehrt dann die gemeinsame
   Prueflogik (test-pruefungen.js) aus.

   Aufruf:   node tools/test.js [Anzahl Aufgaben pro Generator und Stufe]
   Standard: 2000
   Exit-Code 0 = bestanden, 1 = Fehler. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const INDEX = path.join(ROOT, "index.html");

/* ---------- Shims (minimal, nur was app.js/stats.js beim Laden anfassen) ---------- */

const phantome = { insertBefore(c) { return c; }, appendChild(c) { return c; }, contains() { return false; } };
function elementStub() {
  return {
    hidden: false,
    textContent: "",
    innerHTML: "",
    value: "",
    className: "",
    dataset: {},
    style: {},
    classList: {
      _s: new Set(),
      add(...x) { x.forEach((c) => this._s.add(c)); },
      remove(...x) { x.forEach((c) => this._s.delete(c)); },
      toggle(c, f) {
        if (f === undefined) { if (this._s.has(c)) this._s.delete(c); else this._s.add(c); }
        else if (f) this._s.add(c); else this._s.delete(c);
      },
      contains(c) { return this._s.has(c); },
    },
    addEventListener() {},
    removeEventListener() {},
    appendChild(c) { return c; },
    removeChild() {},
    insertBefore(c) { return c; },
    after() {},
    before() {},
    append() {},
    prepend() {},
    replaceWith() {},
    insertAdjacentHTML() {},
    insertAdjacentElement(p, el) { return el; },
    closest() { return null; },
    contains() { return false; },
    /* echtes DOM gibt es hier nicht — gemeinsames Phantom-Eltern-Objekt,
       damit el.parentElement.insertBefore nicht crashen kann */
    get parentElement() { return phantome; },
    children: [],
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    focus() {},
    click() {},
  };
}

const elCache = new Map();
globalThis.document = {
  documentElement: elementStub(),
  body: elementStub(),
  head: elementStub(),
  getElementById(id) {
    if (!elCache.has(id)) elCache.set(id, elementStub());
    return elCache.get(id);
  },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  createElement() { return elementStub(); },
  createTextNode() { return { textContent: "" }; },
  addEventListener() {},
  removeEventListener() {},
};

class LocalStorageShim {
  constructor() { this._m = new Map(); }
  getItem(k) { return this._m.has(k) ? this._m.get(k) : null; }
  setItem(k, v) { this._m.set(String(k), String(v)); }
  removeItem(k) { this._m.delete(k); }
  clear() { this._m.clear(); }
  key(i) { return [...this._m.keys()][i] ?? null; }
  get length() { return this._m.size; }
}
globalThis.localStorage = new LocalStorageShim();
globalThis.alert = () => {};
globalThis.confirm = () => true;
/* Node hat seit v21 ein eigenes navigator-Objekt (ohne serviceWorker) —
   dann reicht das: Die SW-Registrierung in app.js wird uebersprungen. */
if (!globalThis.navigator) {
  globalThis.navigator = { onLine: true, userAgent: "node-test", language: "de" };
}
if (!globalThis.location) {
  globalThis.location = {
    protocol: "http:",
    host: "localhost",
    hostname: "localhost",
    origin: "http://localhost",
    href: "http://localhost/",
    search: "",
    hash: "",
  };
}

/* ---------- Skript-Liste aus index.html (Reihenfolge wie im Browser) ---------- */

const html = fs.readFileSync(INDEX, "utf8");
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
if (srcs.length === 0) {
  console.error("Keine <script src=...> in index.html gefunden — Abbruch.");
  process.exit(1);
}

const ladefehler = [];
function lade(rel) {
  const datei = path.join(ROOT, rel);
  if (!fs.existsSync(datei)) {
    ladefehler.push(`${rel} — Datei nicht gefunden (wie 404 im Browser)`);
    return false;
  }
  const code = fs.readFileSync(datei, "utf8");
  vm.runInThisContext(code, { filename: rel });   /* jede Datei als eigenes Skript: "use strict" gilt pro Datei */
  return true;
}

for (const src of srcs) lade(src);
lade("test-nachrechner.js");
lade("test-pruefungen.js");

if (!globalThis.PRUEF || !globalThis.NACHRECHNE) {
  console.error("Prueflogik wurde nicht geladen (app.js oder Test-Datei abgestuerzt?). Abbruch.");
  ladefehler.forEach((x) => console.error("  - " + x));
  process.exit(1);
}

/* ---------- Selbsttest des Formel-Lesers (N1.2) ---------- */
let lesRep = null;
try {
  lesRep = PRUEF.formelSelbsttest();
} catch (e) {
  lesRep = { ok: 0, falsch: 0, fehler: [`Selbsttest abgestürzt: ${e.message}`] };
}
lesRep.fehler.forEach((x) => console.log("  [Formel-Leser] " + x));
console.log(`Formel-Leser-Selbsttest (N1): ${lesRep.ok} richtige + ${lesRep.falsch} falsche Gleichungen gelesen — FEHLER: ${lesRep.fehler.length}`);

/* ---------- Pruefung ausfuehren ---------- */

const anzahl = Number(process.argv[2]) || 2000;
let rep = null;
try {
  rep = PRUEF.start({ anzahl, ladefehler });
} catch (e) {
  console.error("Pruefung abgestuerzt: " + (e && e.stack ? e.stack : e));
  process.exit(1);
}

console.log(PRUEF.text(rep));

/* ---------- Statistik-Tests (stats.js): Import, Serie, Reset ----------
   Nur Node — test.html laedt sie nicht, im Browser wuerden sie das echte
   localStorage und damit die Fortschritte des Nutzers zuruecksetzen. */
const statsRep = require("./test-stats.js").start(ROOT);
statsRep.fehler.forEach((x) => console.log("  " + x));
console.log(`Statistik-Tests (stats.js): ${statsRep.anzahl} — FEHLER: ${statsRep.fehler.length}`);

/* ---------- Lernpfad-Tests (lernpfad.js + Freischaltung) ----------
   Laufen im Hauptkontext (index-Skripte sind schon geladen); der Test
   sichert den localStorage-Zustand vorher und stellt ihn danach zurück. */
const lpRep = require("./test-lernpfad.js").start(ROOT);
lpRep.fehler.forEach((x) => console.log("  " + x));
console.log(`Lernpfad-Tests (lernpfad.js): ${lpRep.anzahl} — FEHLER: ${lpRep.fehler.length}`);

/* ---------- Stations-Prüfungen (Regeln der Etappen A–C) ---------- */
const stationRep = require("./test-stationen.js").start(Math.min(anzahl, 400));
stationRep.fehler.forEach((x) => console.log(`  [Stationen] ${x.key}: ${x.detail}${x.mal > 1 ? ` (x${x.mal})` : ""}`));
console.log(`Stations-Tests: ${stationRep.anzahl} Aufgaben — FEHLER: ${stationRep.fehler.length}`);

/* ---------- Formel-Tests (Paket L4: formel.js + KaTeX, siehe test-formel.js) ---------- */
const formelRep = require("./test-formel.js").start(ROOT);
formelRep.fehler.forEach((x) => console.log("  " + x));
console.log(`Formel-Tests: ${formelRep.anzahl} — FEHLER: ${formelRep.fehler.length} (Dauer ${formelRep.dauerSek.toFixed(1)} s)`);

/* ---------- Runden-Tests (Paket M2/M4: runde.js, siehe test-runde.js) ---------- */
const rundeRep = require("./test-runde.js").start(ROOT);
rundeRep.fehler.forEach((x) => console.log("  " + x));
console.log(`Runden-Tests (runde.js): ${rundeRep.anzahl} — FEHLER: ${rundeRep.fehler.length}`);

/* ---------- Karten-Tests (P3: karte.js, siehe test-karte.js) ---------- */
const karteRep = require("./test-karte.js").start();
karteRep.fehler.forEach((x) => console.log(`  [Karten] ${x.key}: ${x.detail}${x.mal > 1 ? ` (x${x.mal})` : ""}`));
console.log(`Karten-Tests (karte.js): ${karteRep.anzahl} — FEHLER: ${karteRep.fehler.length}`);

/* ---------- k11-Nachrechnung (Paket S2, siehe tools/test-k11.js) ----------
   Läuft NUR, wenn KRYPTO_KATS schon eine Kategorie "k11" enthält
   (k11_kurven.js also geladen — vorher: übersprungen, Integration bleibt
   grün). Der Hook ruft nur Nachrechnung + schritte-Prüfung, nie die
   Zahlenwahl-Regeln und nie den Stresstest (die laufen standalone). */
let k11Rep = { anzahl: 0, fehler: [], meldung: "" };
if (typeof KRYPTO_KATS !== "undefined" && KRYPTO_KATS.some((k) => k.id === "k11")) {
  k11Rep = require("./test-k11.js").start();
  k11Rep.fehler.slice(0, 10).forEach((x) => console.log("  [k11] " + x));
}
console.log(`k11-Nachrechnung: ${k11Rep.anzahl} Draws — FEHLER: ${k11Rep.fehler.length}${k11Rep.meldung ? ` (${k11Rep.meldung})` : ""}`);

/* ---------- k12-Nachrechnung (Paket 10, siehe tools/test-k12.js) ----------
   Wie k11: läuft NUR, wenn KRYPTO_KATS schon "k12" enthält; start()
   rechnet je Technik 221–238 und Stufe 30 Draws die Antwort unabhängig
   nach (Aufzählen/Einsetzen — AUFTRAG Paket 10, Punkt 9). */
let k12Rep = { anzahl: 0, fehler: [], meldung: "" };
if (typeof KRYPTO_KATS !== "undefined" && KRYPTO_KATS.some((k) => k.id === "k12")) {
  k12Rep = require("./test-k12.js").start();
  k12Rep.fehler.slice(0, 10).forEach((x) => console.log("  [k12] " + x));
}
console.log(`k12-Nachrechnung: ${k12Rep.anzahl} Draws — FEHLER: ${k12Rep.fehler.length}${k12Rep.meldung ? ` (${k12Rep.meldung})` : ""}`);

/* ---------- k13-Nachrechnung (Paket 11, siehe tools/test-k13.js) ----------
   Wie k11/k12: läuft NUR, wenn KRYPTO_KATS schon "k13" enthält; start()
   rechnet je Technik 239–258 und Stufe 30 Draws die Antwort unabhängig
   nach (Fenster/Bitlängen-Schleife/exakte Identitäten — AUFTRAG Paket 11). */
let k13Rep = { anzahl: 0, fehler: [], meldung: "" };
if (typeof KRYPTO_KATS !== "undefined" && KRYPTO_KATS.some((k) => k.id === "k13")) {
  k13Rep = require("./test-k13.js").start();
  k13Rep.fehler.slice(0, 10).forEach((x) => console.log("  [k13] " + x));
}
console.log(`k13-Nachrechnung: ${k13Rep.anzahl} Draws — FEHLER: ${k13Rep.fehler.length}${k13Rep.meldung ? ` (${k13Rep.meldung})` : ""}`);

/* ---------- k14-Nachrechnung (Paket 12, siehe tools/test-k14.js) ----------
   Wie k11/k12/k13: läuft NUR, wenn KRYPTO_KATS schon "k14" enthält;
   start() rechnet je Technik 259-268 und Stufe 30 Draws die Antwort
   unabhängig nach (Terme aus der Frage gezogen und numerisch
   ausgewertet, ggT per Schleife — AUFTRAG Paket 12). */
let k14Rep = { anzahl: 0, fehler: [], meldung: "" };
if (typeof KRYPTO_KATS !== "undefined" && KRYPTO_KATS.some((k) => k.id === "k14")) {
  k14Rep = require("./test-k14.js").start();
  k14Rep.fehler.slice(0, 10).forEach((x) => console.log("  [k14] " + x));
}
console.log(`k14-Nachrechnung: ${k14Rep.anzahl} Draws — FEHLER: ${k14Rep.fehler.length}${k14Rep.meldung ? ` (${k14Rep.meldung})` : ""}`);

const bestanden =
  rep.fehler.length === 0 && rep.ladefehler.length === 0 &&
  lesRep.fehler.length === 0 &&
  statsRep.fehler.length === 0 && lpRep.fehler.length === 0 &&
  stationRep.fehler.length === 0 && formelRep.fehler.length === 0 &&
  rundeRep.fehler.length === 0 && karteRep.fehler.length === 0 &&
  k11Rep.fehler.length === 0 && k12Rep.fehler.length === 0 &&
  k13Rep.fehler.length === 0 && k14Rep.fehler.length === 0;
console.log(`GESAMT (Aufgaben + Statistik + Stationen + Formel + Runde + Karten + k11 + k12 + k13 + k14): ${bestanden ? "BESTANDEN" : "FEHLGESCHLAGEN"}`);
process.exit(bestanden ? 0 : 1);
