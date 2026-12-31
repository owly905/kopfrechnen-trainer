"use strict";

/* Lernkarten-Test für Paket S, Teil SL (Auftrag: „zuerst die Aufgabe zeigen“).
   Prüft am Datenstand, was die neuen Lernkarten brauchen — nichts an app.js/Anzeige.

   Geladen (Reihenfolge wie index.html): krypto/helpers.js, k01–k10, erklaerungen.js.
   k11_kurven.js ist absichtlich NICHT dabei: Station 13 kommt erst in S2 in die App
   und zählt nicht zu den 202 Techniken des heutigen Standes.

   Regeln (je Zeile „NAME — erwartet — gefunden — ROT/GRÜN/SKIP“, dazu 2 Beispiele):
   1a  Pflichtfeld „aufgabe“ in e1 der 6 neuen Karten (1, 4, 34, 113, 117, 134).
   1b  Jede Zahl aus „aufgabe“ steht in den schritte-Zeilen.
   1c  Jede Zahl aus „aufgabe“ steht in „Aufpassen“.
   1d  Bildunterschrift (bild-satz) nennt die Aufgabe: „So sieht …“ + alle Zahlen.
   1e  117: beide Reste genannt · 134: „√…“ der Aufgabe genannt.
   1f  Ergebnis der schritte passt zur Aufgabe (unabhängig nachgerechnet).
   1g  Keine fremden Beispiel-Zahlen: Zahlen ≥ 10 gehören zur Aufgabe — erlaubt sind
       Aufgabe-Zahlen, Rüstzahlen des Verfahrens (Ankerquadrat, runde Zahl, Kandidaten,
       Zerlegungsstücke) und Zahlen aus korrekten Ketten der schritte-Zeilen.
   1h  Alle Rechnungen in den schritte-Zeilen stimmen (Ketten nachgerechnet).
   2a  „Beispiel:“-Absatz im html (Techniken mit gen ohne die 6 neuen; fehlen ist
       erlaubt und wird gezählt — künftig ganz als Idee gezeigt).
   2b  Rechnung im „Beispiel:“-Text stimmt (Ketten nachgerechnet).
   2c  Ergebnisart des „Beispiel:“-Texts passt zur ersten Antwort-Zeile gen(1)
       (int/dec gemäß task.format; nur vergleichbar bei numerischer Antwort).
   3   gen(1) liefert je Technik frage, mindestens 1 schritte-Zeile und antwort
       (Bestätigungs-Check für die künftige Karte — kein Fehlschlag-Kandidat).

   Deutung der Textprüfung (dokumentiert, damit kein richtiger Text verbogen wird):
   - Gelesen werden Gleichungsketten aus reinen Zahlen (+ − × ÷ | √ ( ) ^ ² ³ mod ≈ ≡),
     deutsche Dezimalkommas, „|“ als Zusammensetzen (Endziffer-5-Trick), „a⁻¹ mod m“
     als modulares Inverse, „x/y mod m“ als x · y⁻¹ mod m; „… mod m = …“ vergleicht
     mit Rest m. „a ≡ b (mod m)“ braucht den Modul in Klammern. Zahlen, denen direkt
     ein Buchstabe folgt („2A“, „1101₂“), sind Wörter. Binär-/Hex-Literale ohne Index
     werden gelesen, wenn das exakt passt (Zahl binär gelesen gleich).
   - Ketten mit Buchstaben, unlesbare Ketten und „X = Y“ mit lauter einzelnen Zahlen
     werden ÜBERSPRUNGEN und gezählt — sie sind keine Fehler.
   - 1b–1h laufen je Karte nur, wenn „aufgabe“ existiert; sonst SKIP. 1a ist heute ROT.

   Aufruf:   node tools/test-lernkarten.js
   Exit-Code 0 = alles bestanden, 1 = mindestens eine Regel ROT. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const NEUE_KARTEN = [1, 4, 34, 113, 117, 134];

/* ---------- Laden ---------- */
/* Regeln 1–3 laufen über k01–k10, k12 (Paket 10), k13 (Paket 11) und
   k14 (Paket 12). k11 bleibt bewusst draußen und wird unten im
   SN1-Block nur für Regel 4a/4b geladen. */
const KRYPTO_DATEIEN = [
  "krypto/helpers.js", "krypto/k01_addition.js", "krypto/k02_multiplikation.js",
  "krypto/k03_division.js", "krypto/k04_prozent.js", "krypto/k05_teilbarkeit.js",
  "krypto/k06_modular.js", "krypto/k07_potenzen.js", "krypto/k08_gruppen.js",
  "krypto/k09_bits.js", "krypto/k10_koerper.js", "krypto/k12_kombinatorik.js",
  "krypto/k13_sicherheit.js", "krypto/k14_algebra.js",
];
for (const rel of KRYPTO_DATEIEN) {
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
}
vm.runInThisContext(fs.readFileSync(path.join(ROOT, "erklaerungen.js"), "utf8"), { filename: "erklaerungen.js" });

const ALLE_TECHNIKEN = [];
KRYPTO_KATS.forEach((kat) => kat.techniken.forEach((t) => ALLE_TECHNIKEN.push(t)));
const MIT_GEN = ALLE_TECHNIKEN.filter((t) => typeof t.gen === "function");
const ZIELE_2 = MIT_GEN.filter((t) => !NEUE_KARTEN.includes(t.nr));
const titelVon = (nr) => (ALLE_TECHNIKEN.find((t) => t.nr === nr) || {}).titel || ("Technik " + nr);

/* ---------- SN1: app.js im Node laden (nur für Regel 4a/4b) ----------
   Shims wie tools/test.js; danach formel.js, stats.js, karte.js,
   lernpfad.js, k11_kurven.js und app.js (k11 zählt zu den Lernkarten,
   aber NUR Regel 4a/4b benutzt es zusätzlich — k01–k10, k12 und k13
   sind oben schon geladen). */
const phantome = { insertBefore(c) { return c; }, appendChild(c) { return c; }, contains() { return false; } };
function elementStub() {
  return {
    hidden: false, textContent: "", innerHTML: "", value: "", className: "",
    dataset: {}, style: {},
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
    addEventListener() {}, removeEventListener() {}, appendChild(c) { return c; },
    removeChild() {}, insertBefore(c) { return c; }, after() {}, before() {},
    append() {}, prepend() {}, replaceWith() {}, insertAdjacentHTML() {},
    insertAdjacentElement(p, el) { return el; }, closest() { return null; }, contains() { return false; },
    get parentElement() { return phantome; }, children: [],
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    querySelectorAll() { return []; }, querySelector() { return null; }, focus() {}, click() {},
  };
}
const elCache = new Map();
globalThis.document = {
  documentElement: elementStub(), body: elementStub(), head: elementStub(),
  getElementById(id) { if (!elCache.has(id)) elCache.set(id, elementStub()); return elCache.get(id); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return elementStub(); }, createTextNode() { return { textContent: "" }; },
  addEventListener() {}, removeEventListener() {},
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
if (!globalThis.navigator) globalThis.navigator = { onLine: true, userAgent: "node-test", language: "de" };
if (!globalThis.location) {
  globalThis.location = { protocol: "http:", host: "localhost", hostname: "localhost",
    origin: "http://localhost", href: "http://localhost/", search: "", hash: "" };
}
for (const rel of ["krypto/k11_kurven.js", "schwierigkeit.js", "tricks.js", "formel.js", "stats.js", "karte.js", "lernpfad.js", "runde.js", "app.js"]) {
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), { filename: rel });
}
const K11_KAT = KRYPTO_KATS.find((k) => k.id === "k11");
const KARTEN_TECH = ALLE_TECHNIKEN.concat(K11_KAT ? K11_KAT.techniken : []);

/* ---------- Text- und Zahl-Hilfen ---------- */
const SUP = { "²": 2, "³": 3, "¹": 1, "⁰": 0, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9, "⁻": "-" };
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const IST_ZIFFER = (c) => c >= "0" && c <= "9";
const IST_BUCHSTABE = (c) => /[A-Za-zÄÖÜäöüß]/.test(c);

function textOhneTags(html) {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&minus;/g, "−").replace(/\s+/g, " ").trim();
}

function zahlToken(text) {
  const out = [];
  const re = /\d+(?:,\d+)?/g;
  let m;
  while ((m = re.exec(String(text)))) out.push(parseFloat(m[0].replace(",", ".")));
  return out;
}

function zahlVorhanden(text, wert) {
  return zahlToken(text).some((v) => Math.abs(v - wert) <= 1e-9 * Math.max(1, Math.abs(wert)));
}

function fmt(v) { return (Math.round(v * 1e6) / 1e6).toString().replace(".", ","); }

/* ---------- Rechnungs-Leser: Tokenizer, Ketten, Auswerter ---------- */
function tokenisiere(text) {
  const tk = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === " " || c === "\n" || c === "\t" || c === "\r") { i++; continue; }
    if (IST_ZIFFER(c)) {
      let j = i, komma = false;
      while (j < text.length) {
        const d = text[j];
        if (IST_ZIFFER(d)) { j++; continue; }
        if (d === "," && !komma && IST_ZIFFER(text[j + 1] || "")) { komma = true; j++; continue; }
        break;
      }
      const nxt = text[j] || "";
      if (nxt in SUP) {
        let e = "", k = j;
        while (k < text.length && text[k] in SUP) { e += SUP[text[k]]; k++; }
        tk.push({ t: "Z", v: parseFloat(text.slice(i, j).replace(",", ".")) });
        tk.push({ t: "E", v: parseFloat(e) });
        i = k; continue;
      }
      if (nxt !== "" && (SUB.includes(nxt) || IST_BUCHSTABE(nxt))) { tk.push({ t: "W" }); i = j; continue; } // „1101₂“, „2A“
      tk.push({ t: "Z", v: parseFloat(text.slice(i, j).replace(",", ".")) });
      i = j; continue;
    }
    if (c === "^" && tk.length && (tk[tk.length - 1].t === "Z" || tk[tk.length - 1].t === "ZU")) {
      if (text[i + 1] === "(") { // Exponent in Klammern: 2^(−3), 3^(12+1)
        let tiefe = 0, k2 = i + 1;
        for (; k2 < text.length; k2++) {
          if (text[k2] === "(") tiefe++;
          else if (text[k2] === ")") { tiefe--; if (tiefe === 0) break; }
        }
        if (k2 < text.length) {
          const innen = evalSeg(tokenisiere(text.slice(i + 2, k2)));
          if (innen && isFinite(innen.v)) { tk.push({ t: "E", v: innen.v }); i = k2 + 1; continue; }
        }
        tk.push({ t: "W" }); i++; continue;
      }
      let k = i + 1, e = "";
      if (text[k] === "-") { e += "-"; k++; }
      while (k < text.length && IST_ZIFFER(text[k])) { e += text[k]; k++; }
      if (e !== "" && e !== "-") { tk.push({ t: "E", v: parseFloat(e) }); i = k; continue; }
      tk.push({ t: "W" }); i++; continue;
    }
    if (c === "+") { tk.push({ t: "O", v: "+" }); i++; continue; }
    if (c === "-" || c === "−") { tk.push({ t: "O", v: "-" }); i++; continue; }
    if (c === "×" || c === "·" || c === "*") { tk.push({ t: "O", v: "*" }); i++; continue; }
    if (c === "÷" || c === "/") { tk.push({ t: "O", v: "/" }); i++; continue; }
    if (c === "|") { tk.push({ t: "O", v: "|" }); i++; continue; }
    if (c === "(") { tk.push({ t: "AU" }); i++; continue; }
    if (c === ")") { tk.push({ t: "ZU" }); i++; continue; }
    if (c === "=") { tk.push({ t: "GL", v: "=" }); i++; continue; }
    if (c === "≡") { tk.push({ t: "GL", v: "≡" }); i++; continue; }
    if (c === "≈") { tk.push({ t: "GL", v: "≈" }); i++; continue; }
    if (c === "√") { tk.push({ t: "WU" }); i++; continue; }
    if (c in SUP && tk.length && tk[tk.length - 1].t === "ZU") { // Exponent nach „)“
      let e = "", k = i;
      while (k < text.length && text[k] in SUP) { e += SUP[text[k]]; k++; }
      tk.push({ t: "E", v: parseFloat(e) });
      i = k; continue;
    }
    if (text.startsWith("mod", i)) { tk.push({ t: "O", v: "mod" }); i += 3; continue; }
    if (text.startsWith("<<", i)) { tk.push({ t: "O", v: "<<" }); i += 2; continue; }
    if (text.startsWith(">>", i)) { tk.push({ t: "O", v: ">>" }); i += 2; continue; }
    tk.push({ t: "W" });
    i++; continue;
  }
  return tk;
}

function ketten(text) {
  const tk = tokenisiere(text);
  const out = [];
  let buf = [], eq = 0, mods = [], offen = 0;
  let klammerLeer = -1, klammerOps = 0, nacktGruppe = false; // „(1024) = …“: nackte Klammer ist kein Kettenanfang
  let skipGlTiefe = 0, skipGlErste = false;                  // „(= −6)“: Klammer im Fließtext, das = gehört nicht zur Kette
  const flush = () => {
    if (buf.length && eq >= 1) {
      const segs = [[]], ops = [];
      for (const tok of buf) {
        if (tok.t === "GL") { ops.push(tok); segs.push([]); } else segs[segs.length - 1].push(tok);
      }
      out.push({ segs, ops, mods });
    }
    buf = []; eq = 0; mods = []; offen = 0;
    klammerLeer = -1; klammerOps = 0; nacktGruppe = false;
  };
  const verwerfe = () => { buf = []; eq = 0; mods = []; offen = 0; nacktGruppe = false; };
  for (let k = 0; k < tk.length; k++) {
    const tok = tk[k];
    if (tok.t === "Z" || tok.t === "O" || tok.t === "WU" || tok.t === "E") {
      const letzte = buf[buf.length - 1];
      if (!buf.length) {
        if (tok.t === "O") { if (tok.v === "-") buf.push(tok); continue; } // führendes Minus
        if (tok.t === "E") continue;
        buf.push(tok); continue;
      }
      if (tok.t === "Z" && (letzte.t === "Z" || letzte.t === "ZU" || letzte.t === "E" || letzte.t === "WU")) {
        flush(); buf.push(tok); skipGlErste = false; continue; // zwei Zahlen ohne Operator → Fließtext
      }
      if (tok.t === "E" && !(letzte.t === "Z" || letzte.t === "ZU")) continue;
      if (tok.t !== "Z") { if (klammerLeer >= 0) klammerOps++; nacktGruppe = false; }
      buf.push(tok); skipGlErste = false; continue;
    }
    if (tok.t === "AU") {
      const letzte = buf[buf.length - 1];
      if (!buf.length || letzte.t === "GL" || letzte.t === "O" || letzte.t === "WU" || letzte.t === "AU" || letzte.t === "ZU") {
        if (buf.length === 0) { klammerLeer = 0; klammerOps = 0; } // Gruppenanfang für die Nackt-Prüfung
        buf.push(tok); offen++; continue;
      }
      skipGlTiefe = 1; skipGlErste = true; // „Zahl (…“ — Klammer im Fließtext
      continue;
    }
    if (tok.t === "ZU") {
      if (buf.length && offen > 0) {
        buf.push(tok); offen--;
        if (offen === 0 && klammerLeer >= 0) {
          if (klammerOps === 0) nacktGruppe = true; // nackte Klammer direkt vor „=“ → kein Kettenanfang
          klammerLeer = -1;
        }
        if (skipGlTiefe > 0) { skipGlTiefe--; if (skipGlTiefe === 0) skipGlErste = false; }
        continue;
      }
      if (skipGlTiefe > 0) { skipGlTiefe--; if (skipGlTiefe === 0) skipGlErste = false; continue; }
      flush(); continue;
    }
    if (tok.t === "GL") {
      if (nacktGruppe) { verwerfe(); continue; }        // „(1024) = 10“: weglassen
      if (skipGlTiefe > 0 && skipGlErste) { skipGlErste = false; continue; } // „1010 (= −6)“
      if (!buf.length) continue;
      let iGl = -1;
      for (let q = buf.length - 1; q >= 0; q--) if (buf[q].t === "GL") { iGl = q; break; }
      if (iGl === buf.length - 1) { flush(); continue; }
      if (tok.v === "≡" && !(tk[k + 1] && tk[k + 1].t === "AU" && tk[k + 2] && tk[k + 2].t === "O" && tk[k + 2].v === "mod")) {
        flush(); continue; // „≡“ ohne (mod m) beendet die Kette
      }
      buf.push(tok); eq++; skipGlErste = false; continue;
    }
    flush(); // Wort → Kette zu Ende
  }
  flush();
  return out;
}

function modInverses(a, m) {
  if (!Number.isInteger(a) || !Number.isInteger(m) || m < 2 || m > 1e7) return null;
  a = ((a % m) + m) % m;
  if (a === 0) return null;
  for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
  return null;
}

function evalSeg(seg) {
  for (const tok of seg) {
    if (tok.t === "E" && tok.v < 0 && !seg.some((x) => x.t === "O" && x.v === "mod")) return null; // „a⁻¹“ braucht mod
  }
  let p = 0;
  const peek = () => seg[p];
  function potenz(v) {
    let e = null;
    for (;;) {
      const tok = peek();
      if (tok && tok.t === "E") { p++; v = Math.pow(v, tok.v); e = tok.v; } else return { v, e };
    }
  }
  function faktor() {
    const tok = peek();
    if (!tok) return null;
    if (tok.t === "O" && tok.v === "-") {
      p++;
      const f = faktor();
      if (!f) return null;
      return potenz(-f.v);
    }
    if (tok.t === "Z") { p++; return potenz(tok.v); }
    if (tok.t === "WU") {
      p++;
      const f = faktor();
      if (!f || f.v < 0) return null;
      return potenz(Math.sqrt(f.v));
    }
    if (tok.t === "AU") {
      p++;
      const v = ausdr();
      if (v === null) return null;
      const zu = peek();
      if (!zu || zu.t !== "ZU") return null;
      p++;
      return potenz(v.v);
    }
    return null;
  }
  function term() {
    let a = faktor();
    if (a === null) return null;
    for (;;) {
      const tok = peek();
      if (tok && tok.t === "O" && (tok.v === "*" || tok.v === "/" || tok.v === "mod" || tok.v === "|" || tok.v === "<<" || tok.v === ">>")) {
        p++;
        if (tok.v === "<<" || tok.v === ">>") { // Bits: „101 << 2“ liest 101 binär = 5, mal 2²
          const b = faktor();
          if (b === null) return null;
          const s = String(a.v);
          if (!/^[01]+$/.test(s) || !Number.isInteger(b.v) || b.v < 0 || b.v > 60) return null;
          const bin = parseInt(s, 2);
          a = { v: tok.v === "<<" ? bin * Math.pow(2, b.v) : Math.floor(bin / Math.pow(2, b.v)), e: null };
          continue;
        }
        if (tok.v === "|") { // Zusammensetzen: 3×4 | 25 = 1225
          const b = faktor();
          if (b === null) return null;
          if (!Number.isInteger(a.v) || !Number.isInteger(b.v) || a.v < 0 || b.v < 0) return null;
          a = potenz(parseFloat(String(a.v) + String(b.v)));
          if (a === null) return null;
          continue;
        }
        const b = faktor();
        if (b === null) return null;
        if (tok.v === "*") { a = { v: a.v * b.v, e: null }; continue; }
        if (tok.v === "/") {
          const n1 = peek(), n2 = peek();
          if (n1 && n1.t === "O" && n1.v === "mod" && n2 && n2.t === "Z" && Number.isInteger(b.v)) {
            p += 2; // x/y mod m = x · y⁻¹ mod m
            const inv = modInverses(b.v, n2.v);
            if (inv === null) return null;
            a = { v: (((a.v * inv) % n2.v) + n2.v) % n2.v, e: null };
            continue;
          }
          a = { v: a.v / b.v, e: a.e };
          continue;
        }
        const m = b.v;
        if (!Number.isInteger(m) || m < 2) return null;
        if (a.e === -1 && Number.isInteger(a.v)) { // a⁻¹ mod m
          const inv = modInverses(a.v, m);
          if (inv === null) return null;
          a = { v: inv, e: null };
          continue;
        }
        if (!Number.isInteger(a.v)) return null;
        a = { v: ((a.v % m) + m) % m, e: null };
        continue;
      }
      return a;
    }
  }
  function ausdr() {
    let a = term();
    if (a === null) return null;
    for (;;) {
      const tok = peek();
      if (tok && tok.t === "O" && (tok.v === "+" || tok.v === "-")) {
        p++;
        const b = term();
        if (b === null) return null;
        a = { v: tok.v === "+" ? a.v + b.v : a.v - b.v, e: null };
      } else return a;
    }
  }
  const r = ausdr();
  if (r === null || !isFinite(r.v)) return null;
  if (p !== seg.length) return null;
  return r;
}

function istBinaerliteral(v) {
  return Number.isInteger(v) && v >= 100 && /^[01]+$/.test(String(v));
}

function zahlenInKette(k) {
  const out = [];
  for (const s of k.segs) for (const tok of s) if (tok.t === "Z") out.push(tok.v);
  return out;
}

function modgleich(a, b, m) {
  return Math.abs((((a % m) + m) % m) - (((b % m) + m) % m)) <= 1e-9;
}

function pruefeKette(k) {
  const werte = [], trailMod = [];
  for (const s of k.segs) {
    if (!s.length) return { art: "unlesbar" };
    let mod = null; // „… mod m“ am Segmentende bleibt Operator und liefert zugleich den Restkontext
    if (s.length >= 2 && s[s.length - 2].t === "O" && s[s.length - 2].v === "mod" && s[s.length - 1].t === "Z") {
      mod = s[s.length - 1].v;
    }
    const r = evalSeg(s);
    if (r === null) return { art: "unlesbar" };
    werte.push(r.v);
    trailMod.push(mod);
  }
  if (k.segs.every((s) => s.length === 1 && s[0].t === "Z")) return { art: "mehrdeutig" };
  let effMod = null; // ein „mod m“ im Text gilt für die weiteren Vergleiche derselben Kette weiter
  for (let i = 0; i < k.ops.length; i++) {
    const a = werte[i], b = werte[i + 1];
    const op = k.ops[i].v;
    const m = k.mods[i] || trailMod[i];
    if (m != null) effMod = m;
    let ok;
    if (op === "=" && effMod != null) ok = modgleich(a, b, effMod);
    else if (op === "=") ok = Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
      || (istBinaerliteral(b) && parseInt(String(b), 2) === Math.round(a))
      || (istBinaerliteral(a) && parseInt(String(a), 2) === Math.round(b));
    else if (op === "≈") ok = Math.abs(a - b) <= Math.max(0.005, 0.002 * Math.max(Math.abs(a), Math.abs(b)));
    else ok = modgleich(a, b, m);
    if (!ok) return { art: "falsch", grund: `${fmt(a)} ${op}${effMod != null ? " (mod " + effMod + ")" : ""} ${fmt(b)}`, kette: k };
  }
  return { art: "ok", werte };
}

function ketteAlsText(k) {
  return k.segs.map((s) => s.map((x) => {
    if (x.t === "Z") return fmt(x.v);
    if (x.t === "E") return "^" + fmt(x.v);
    if (x.t === "WU") return "√";
    return x.v;
  }).join(" ")).join(" = ");
}

function beispielAbsaetze(html) {
  const out = [];
  const re = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(String(html)))) {
    const t = textOhneTags(m[1]);
    if (/Beispiel\s*:/.test(t)) out.push(t);
  }
  return out;
}

/* ---------- Aufgaben der 6 Karten: erwartete Ergebnisse ---------- */
function kongruenzen(aufgabe) {
  const out = [];
  const re = /≡\s*(\d+)\s*\(mod\s*(\d+)\)/g;
  let m;
  while ((m = re.exec(String(aufgabe)))) out.push([parseFloat(m[1]), parseFloat(m[2])]);
  return out;
}

function crt(paar) {
  if (paar.length < 2) return null;
  const r1 = paar[0][0], m1 = paar[0][1], r2 = paar[1][0], m2 = paar[1][1];
  for (let k = 0; k < m2; k++) {
    const x = r1 + k * m1;
    if ((x - r2) % m2 === 0) return x;
  }
  return null;
}

function erwarteteAntwort(nr, aufgabe) {
  const s = String(aufgabe);
  if (nr === 1) {
    const m = s.match(/(\d+(?:,\d+)?)\s*\+\s*(\d+(?:,\d+)?)/);
    if (!m) return null;
    return { wert: parseFloat(m[1].replace(",", ".")) + parseFloat(m[2].replace(",", ".")) };
  }
  if (nr === 4) {
    const m = s.match(/(\d+(?:,\d+)?)\s*[−-]\s*(\d+(?:,\d+)?)/);
    if (!m) return null;
    return { wert: parseFloat(m[1].replace(",", ".")) - parseFloat(m[2].replace(",", ".")) };
  }
  if (nr === 34) {
    const m = s.match(/(\d+)\s*[÷/]\s*(\d+)/);
    if (!m) return null;
    const a = +m[1], b = +m[2];
    if (b === 0) return null;
    if (a % b === 0) return { wert: a / b };
    return { wert: Math.floor(a / b), auch: a % b };
  }
  if (nr === 113) {
    const m = s.match(/(\d+)\s*⁻¹\s*mod\s*(\d+)/);
    if (!m) return null;
    const inv = modInverses(+m[1], +m[2]);
    return inv === null ? null : { wert: inv };
  }
  if (nr === 117) {
    const x = crt(kongruenzen(aufgabe));
    return x === null ? null : { wert: x };
  }
  if (nr === 134) {
    const m = s.match(/√\s*(\d+(?:,\d+)?)/);
    if (!m) return null;
    const n = parseFloat(m[1].replace(",", "."));
    let best = Math.round(Math.sqrt(n));
    for (const a of [best - 1, best, best + 1]) if (Math.abs(n - a * a) < Math.abs(n - best * best)) best = a;
    if (best < 1) return null;
    return { wert: Math.round((best + (n - best * best) / (2 * best)) * 100) / 100 };
  }
  return null;
}

/* Rüstzahlen: Zahlen, die zum Verfahren der Aufgabe gehören (Anker, Stücke, Kandidaten). */
function ruestzahlen(nr, aufgabe) {
  const z = zahlToken(aufgabe);
  const out = [];
  if (nr === 1) {
    for (const x of z) out.push(Math.ceil(x / 10) * 10, Math.floor(x / 10) * 10, Math.ceil(x / 100) * 100, Math.floor(x / 100) * 100);
  } else if (nr === 4) {
    const b = z[1];
    if (b != null) out.push(Math.floor(b / 100) * 100, Math.floor((b % 100) / 10) * 10, b % 10);
  } else if (nr === 34) {
    const n = z[0], t = z[1];
    if (n != null && t) out.push(t * Math.floor(n / t), 10 * t * Math.floor(n / (10 * t)));
  } else if (nr === 117) {
    const paar = kongruenzen(aufgabe);
    if (paar.length >= 2) {
      const r1 = paar[0][0], m1 = paar[0][1], m2 = paar[1][1];
      for (let k = 0; k < m2; k++) out.push(r1 + k * m1);
      out.push(m1 * m2);
    }
  } else if (nr === 134) {
    const n = z[0];
    if (n != null) {
      const a = Math.round(Math.sqrt(n));
      out.push(a, a * a, 2 * a, n - a * a);
    }
  }
  return out.filter((v) => Number.isFinite(v));
}

/* ---------- Regel-Meldung ---------- */
const regeln = [];
function meldung(id, name, erwartet, funde, hinweis, proben) {
  regeln.push({ id, name, erwartet, funde, hinweis: hinweis || "", proben: proben || [] });
}
function skip(id, name, erwartet, grund) {
  regeln.push({ id, name, erwartet, funde: [], status: "SKIP", hinweis: grund, proben: [] });
}

/* ---------- Regel 1: die 6 neuen Karten ---------- */
{
  const karten = NEUE_KARTEN.map((nr) => ({ nr, e: ERKLAERUNGEN[nr], titel: titelVon(nr) }));
  const fehlend = karten.filter((k) => !k.e || !k.e.e1 || typeof k.e.e1.aufgabe !== "string" || k.e.e1.aufgabe.trim() === "" || zahlToken(k.e.e1.aufgabe).length === 0);
  const mitAufgabe = karten.filter((k) => !fehlend.includes(k));

  meldung("1a", "Pflichtfeld „aufgabe“ in e1", karten.length,
    fehlend.map((k) => `${k.nr} „${k.titel}“: Feld „aufgabe“ fehlt in e1${k.e ? "" : " (ganze Karte fehlt in ERKLAERUNGEN)"}`),
    "", mitAufgabe.slice(0, 2).map((k) => `${k.nr} „${k.titel}“: aufgabe = „${k.e.e1.aufgabe}“`));

  const NAMEN = {
    "1b": ["aufgabe-Zahlen in den schritte-Zeilen", "steht in den schritte-Zeilen"],
    "1c": ["aufgabe-Zahlen in „Aufpassen“", "steht in „Aufpassen“"],
    "1d": ["Bildunterschrift nennt die Aufgabe („So sieht …“)", "genannt in der Bildunterschrift"],
    "1e": ["gegebene Werte genannt (117: beide Reste · 134: √…)", "genannt"],
    "1f": ["Ergebnis der schritte passt zur aufgabe", "passt zum nachgerechneten Ergebnis"],
    "1g": ["keine fremden Beispiel-Zahlen", "nur Zahlen der Aufgabe"],
    "1h": ["Rechnungen in den schritte-Zeilen stimmen", "Ketten stimmen"],
  };
  const funde = {}, proben = {};
  for (const id in NAMEN) { funde[id] = []; proben[id] = []; }

  for (const k of mitAufgabe) {
    const nr = k.nr;
    const aufgabe = k.e.e1.aufgabe;
    const zahlen = [...new Set(zahlToken(aufgabe))];
    const schritteText = (k.e.e1.beispiel || []).map((s) => s.schritt || "").join(" ");
    const aufpassenText = k.e.e1.aufpassen ? `${k.e.e1.aufpassen.falsch || ""} ${k.e.e1.aufpassen.richtig || ""}` : "";
    const bildSatzRoh = k.e.bildHtml ? ((String(k.e.bildHtml).match(/<p class="bild-satz">([\s\S]*?)<\/p>/) || [])[1] || "") : "";
    const bildSatz = textOhneTags(bildSatzRoh);

    const fehlS = zahlen.filter((z) => !zahlVorhanden(schritteText, z));
    const fehlA = zahlen.filter((z) => !zahlVorhanden(aufpassenText, z));
    const fehlB = k.e.bildHtml ? zahlen.filter((z) => !zahlVorhanden(bildSatz, z)) : [];
    if (fehlS.length) funde["1b"].push(`${nr}: ${fehlS.map(fmt).join(", ")} fehlt in den schritte-Zeilen (aufgabe „${aufgabe}“)`);
    else proben["1b"].push(`${nr}: alle Zahlen (${zahlen.map(fmt).join(", ")}) stehen in den schritte-Zeilen`);
    if (fehlA.length) funde["1c"].push(`${nr}: ${fehlA.map(fmt).join(", ")} fehlt in „Aufpassen“ (aufgabe „${aufgabe}“)`);
    else proben["1c"].push(`${nr}: alle Zahlen stehen in „Aufpassen“`);
    if (!k.e.bildHtml) proben["1d"].push(`${nr}: ohne Grafik — Bildunterschrift entfällt`);
    else {
      const soSieht = /So sieht/.test(bildSatz);
      if (fehlB.length || !soSieht) {
        funde["1d"].push(`${nr}: ${fehlB.length ? "Zahlen " + fehlB.map(fmt).join(", ") + " fehlen in der Bildunterschrift" : ""}${fehlB.length && !soSieht ? "; " : ""}${!soSieht ? "Bildunterschrift sagt nicht „So sieht … aus:“" : ""}`);
      } else proben["1d"].push(`${nr}: „So sieht …“ mit allen Zahlen (${zahlen.map(fmt).join(", ")}) in der Bildunterschrift`);
    }

    if (nr === 117) {
      const paar = kongruenzen(aufgabe);
      if (paar.length < 2) funde["1e"].push(`117: weniger als zwei Bedingungen „x ≡ r (mod m)“ in der aufgabe lesbar`);
      else {
        const fehl = paar.slice(0, 2).filter(([r]) => !zahlVorhanden(schritteText, r) || !zahlVorhanden(aufpassenText, r)).map(([r]) => fmt(r));
        if (fehl.length) funde["1e"].push(`117: Rest(e) ${fehl.join(", ")} fehlen in schritte oder Aufpassen`);
        else proben["1e"].push(`117: beide Reste (${paar.slice(0, 2).map(([r]) => fmt(r)).join(", ")}) genannt`);
      }
    }
    if (nr === 134) {
      if (!/√\s*\d|Wurzel aus \d/i.test(schritteText + " " + aufpassenText + " " + bildSatz)) {
        funde["1e"].push(`134: „√…“ der Aufgabe fehlt in schritte, Aufpassen oder Bildunterschrift`);
      } else proben["1e"].push(`134: „√…“ (Radizenden-Wurzel) genannt`);
    }

    const erwartet = erwarteteAntwort(nr, aufgabe);
    const beispiel = k.e.e1.beispiel || [];
    const letzteZeile = beispiel.length ? (beispiel[beispiel.length - 1].schritt || "") : "";
    if (!erwartet) funde["1f"].push(`${nr}: Aufgabe „${aufgabe}“ nicht auswertbar`);
    else {
      const drin = zahlVorhanden(letzteZeile, erwartet.wert) && (erwartet.auch == null || zahlVorhanden(letzteZeile, erwartet.auch));
      if (!drin) funde["1f"].push(`${nr}: letzte schritte-Zeile nennt nicht das nachgerechnete Ergebnis ${fmt(erwartet.wert)}${erwartet.auch != null ? " (Rest " + fmt(erwartet.auch) + ")" : ""} — aufgabe „${aufgabe}“`);
      else proben["1f"].push(`${nr}: Ergebnis ${fmt(erwartet.wert)}${erwartet.auch != null ? "/" + fmt(erwartet.auch) : ""} passt zur aufgabe „${aufgabe}“`);
    }

    // fremde Zahlen ≥ 10 und Ketten der schritte-Zeilen
    const erlaubt = new Set(zahlen.concat(ruestzahlen(nr, aufgabe)));
    for (const zeile of beispiel.map((s) => s.schritt || "")) {
      for (const ket of ketten(zeile)) {
        if (ket.segs.length < 2) continue;
        const r = pruefeKette(ket);
        if (r.art === "ok") {
          for (const v of r.werte.concat(zahlenInKette(ket))) erlaubt.add(v);
          if (proben["1h"].length < 2) proben["1h"].push(`${nr}: ${ketteAlsText(ket)} stimmt`);
        } else if (r.art === "falsch") {
          funde["1h"].push(`${nr}: ${ketteAlsText(r.kette)} → falsch: ${r.grund}`);
        }
      }
    }
    const fremd = [];
    for (const quelle of [schritteText, aufpassenText, bildSatz]) {
      for (const v of zahlToken(quelle)) {
        if (v < 10 || erlaubt.has(v)) continue;
        fremd.push(v);
        erlaubt.add(v); // nur einmal melden
      }
    }
    if (fremd.length) funde["1g"].push(`${nr}: ${fremd.map(fmt).join(", ")} gehört nicht zur Aufgabe „${aufgabe}“`);
    else proben["1g"].push(`${nr}: alle Zahlen ≥ 10 gehören zur Aufgabe`);
  }

  const hinweis1 = mitAufgabe.length < karten.length ? `${karten.length - mitAufgabe.length} Karten ohne „aufgabe“ (Regel 1a)` : "";
  for (const id in NAMEN) {
    if (!mitAufgabe.length) skip(id, NAMEN[id][0], karten.length, "aktiv, sobald „aufgabe“ existiert (Regel 1a)");
    else meldung(id, NAMEN[id][0], mitAufgabe.length, funde[id], hinweis1, proben[id]);
  }
}

/* ---------- Regel 2: alle übrigen Techniken ---------- */
{
  const ohneBeispiel = [];
  const rechnungsFehler = [];
  const artFehler = [];
  const proben = [];
  const proben2a = [];
  let kettenOk = 0, kettenSkip = 0;
  for (const t of ZIELE_2) {
    const absaetze = beispielAbsaetze(t.html);
    if (!absaetze.length) { ohneBeispiel.push(`${t.nr} „${t.titel}“: kein „Beispiel:“-Absatz (künftig ganz als Idee gezeigt)`); continue; }
    if (proben2a.length < 2) proben2a.push(`${t.nr} „${t.titel}“: „Beispiel:“-Absatz vorhanden`);
    let task = null;
    try { task = t.gen(1); } catch (e) { task = null; }
    const format = task && task.format ? task.format : null;
    const antwort = task ? task.antwort : null;
    const vergleichbar = (format === "int" || format === "dec") && typeof antwort === "number";
    let letzterWert = null, letzteKette = null;
    for (const txt of absaetze) {
      const koerper = /Z\/\d|GF\(/.test(txt); // Z/8, GF(2³): „2·4 = 0“ gilt nur modulo n — nicht als dezimale Kette lesbar
      for (const ket of ketten(txt)) {
        if (ket.segs.length < 2) continue;
        if (koerper) { kettenSkip++; continue; }
        const r = pruefeKette(ket);
        if (r.art === "ok") {
          kettenOk++;
          letzterWert = r.werte[r.werte.length - 1];
          letzteKette = ket;
          if (proben.length < 2) proben.push(`${t.nr}: ${ketteAlsText(ket)} stimmt`);
        } else if (r.art === "falsch") rechnungsFehler.push(`${t.nr} „${t.titel}“: ${ketteAlsText(r.kette)} → falsch: ${r.grund}`);
        else kettenSkip++;
      }
    }
    if (vergleichbar && letzterWert != null && letzteKette
      && !letzteKette.segs[letzteKette.segs.length - 1].some((tk2) => tk2.t === "O" && tk2.v === "/")) {
      // Ergebnisart: nur vergleichen, wenn das „Beispiel:“ nicht als Bruch (a/b) schreibt
      const antwortDec = format === "dec";
      const wertDec = !Number.isInteger(letzterWert);
      if (antwortDec !== wertDec) {
        artFehler.push(`${t.nr} „${t.titel}“: „Beispiel:“ endet auf ${fmt(letzterWert)}, erste Antwort-Zeile gen(1) ist ${antwortDec ? "dezimal" : "ganzzahlig"} (${fmt(antwort)})`);
      }
    }
  }
  const hinweis2 = `${kettenOk} Ketten korrekt nachgerechnet, ${kettenSkip} übersprungen (unlesbare oder Körperschreibweise)`;
  meldung("2a", "„Beispiel:“-Absatz im html", ZIELE_2.length, ohneBeispiel,
    ohneBeispiel.length ? `${ohneBeispiel.length} ohne „Beispiel:“ — künftig ganz als Idee gezeigt (erlaubt)` : "", proben2a);
  meldung("2b", "Rechnung im „Beispiel:“-Text stimmt", ZIELE_2.length, rechnungsFehler, hinweis2, proben);
  meldung("2c", "Ergebnisart „Beispiel:“ passt zur ersten Antwort-Zeile", ZIELE_2.length, artFehler,
    `Vergleich int/dec mit task.format von gen(1)`, []);
}

/* ---------- Regel 3: Beispielaufgabe aus gen(1) ---------- */
{
  const mangel = [];
  const proben = [];
  for (const t of MIT_GEN) {
    let task = null;
    try { task = t.gen(1); } catch (e) { mangel.push(`${t.nr} „${t.titel}“: gen(1) stürzt ab (${e.message})`); continue; }
    if (!task) { mangel.push(`${t.nr} „${t.titel}“: gen(1) liefert nichts`); continue; }
    if (!task.frage || String(task.frage).trim() === "") { mangel.push(`${t.nr} „${t.titel}“: frage fehlt`); continue; }
    if (!Array.isArray(task.schritte) || task.schritte.length < 1 || !(task.schritte[0] || {}).text) { mangel.push(`${t.nr} „${t.titel}“: schritte fehlen oder leer`); continue; }
    if (task.antwort == null || task.antwort === "") { mangel.push(`${t.nr} „${t.titel}“: antwort fehlt`); continue; }
    if (proben.length < 2) proben.push(`${t.nr} „${t.titel}“: „${String(task.frage).slice(0, 40)}“ — ${task.schritte.length} schritte, antwort da`);
  }
  meldung("3", "gen(1): frage, ≥1 schritte-Zeile, antwort", MIT_GEN.length, mangel, "", proben);
}

/* ---------- Regel 4: Ergebnis-Zeile der Lernkarte (SN1) ---------- */
/* Je Technik 20 Beispiele (Stufen 1–3 im Wechsel), app.js echt geladen:
   Die gezeigte Zeile beginnt mit „Also: " (reine Rechnung, „?" gefüllt)
   oder „Ergebnis: " (sonst); nie „true"/„false"/„?="; der Wert sieht für
   frac/rest/paar/faktoren nicht wie eine Kommazahl aus; und der Wert ist
   wirklich die Antwort — unabhängig nach den Formatregeln gebildet. */
{
  function gekuerze(z, n) {
    const g = (a, b) => (b ? g(b, a % b) : a);
    const d = g(Math.abs(z), Math.abs(n)) || 1;
    return [Math.abs(z) / d, Math.abs(n) / d];
  }
  function testerWert(a) {
    const soll = a.antwort;
    switch (a.format) {
      case "dec": return { art: "zahl", zahl: Number(soll), tol: a.toleranz != null ? a.toleranz : 1e-9 };
      case "frac": {
        const [z, n] = Array.isArray(soll) ? soll : String(soll).split("/").map(Number);
        const [gz, gn] = gekuerze(z, n);
        return { art: "bruch", text: gn === 1 ? String(gz) : `${gz}/${gn}`, zahl: gz / gn };
      }
      case "bin": return { art: "text", text: String(soll) };
      case "hex": return { art: "text", text: String(soll).toUpperCase() };
      case "faktoren": { const f = [...soll].sort((x, y) => x - y); return { art: "faktoren", text: f.join("×"), f }; }
      case "paar": return { art: "paar", text: `(${soll[0]}, ${soll[1]})`, f: soll };
      case "rest": return { art: "rest", text: `${soll[0]} Rest ${soll[1]}`, f: soll };
      case "bool": return { art: "bool", text: soll ? "Ja" : "Nein", ja: !!soll };
      default: return { art: "zahl", text: String(soll), zahl: Number(soll), tol: 0 };
    }
  }
  const zeilenFehler = [], wertFehler = [], kastenFehler = [], proben = [];
  let gezogen = 0;
  for (const t of KARTEN_TECH) {
    if (typeof t.gen !== "function") continue;
    for (let i = 0; i < 20; i++) {
      let task = null;
      try { task = t.gen((i % 3) + 1); } catch (e) { zeilenFehler.push(`${t.nr}: gen stürzt ab (${e.message})`); continue; }
      if (!task || task.antwort == null || !task.frage) continue;
      gezogen++;
      const erwartung = testerWert(task);
      const zeile = textOhneTags(typeof lernkarteErgebnisHtml === "function" ? lernkarteErgebnisHtml(task) : "");
      const frageRein = /^[0-9\s+\-−×÷·/()=.,^√%?²³¹⁰⁴⁵⁶⁷⁸⁹⁻:]+$/.test(String(task.frage));
      if (!zeile) { zeilenFehler.push(`${t.nr}: keine Ergebnis-Zeile`); continue; }
      if (/true|false/.test(zeile)) zeilenFehler.push(`${t.nr}: Zeile nennt „true“/„false“ — „${zeile}“`);
      if (/^Also: /.test(zeile) && (!frageRein || /\?/.test(zeile))) {
        zeilenFehler.push(`${t.nr}: „Also:"-Zeile nur bei reiner Rechnung ohne offenes „?“ — „${zeile}“`);
      }
      let wertText = null;
      if (/^Ergebnis: /.test(zeile)) wertText = zeile.replace(/^Ergebnis: /, "").trim();
      else {
        const m = zeile.match(/=\s*([^=]+)$/);
        if (m) wertText = m[1].trim();
      }
      if (wertText == null || wertText === "") { wertFehler.push(`${t.nr}: kein Wert lesbar — „${zeile}“`); continue; }
      if (task.format !== "dec" && /^\d+,\d+$/.test(wertText.replace(/\s/g, ""))) {
        wertFehler.push(`${t.nr} (${task.format}): Wert „${wertText}“ sieht wie eine Kommazahl aus`);
      }
      /* Wert ist wirklich die Antwort: letztes „="-Segment gleich der Antwort
         ODER (gefüllte Lücke, „76 + ? = 100“ → „76 + 24 = 100“) die Antwort
         steht als eigenständiger Wert in der Zeile (keine Ziffer davor/dahinter). */
      const glatt = (s) => String(s).replace(/\s+/g, "");
      let wertOk = false;
      if (erwartung.art === "zahl") {
        const x = Number(wertText.replace(/\s/g, "").replace(",", "."));
        if (Number.isFinite(x) && Math.abs(x - erwartung.zahl) <= erwartung.tol + 1e-9) wertOk = true;
        else wertOk = zahlToken(zeile).some((v) => Math.abs(v - erwartung.zahl) <= erwartung.tol + 1e-9);
      } else if (glatt(wertText) === glatt(erwartung.text)) wertOk = true;
      else if (/^Also: /.test(zeile) && !/\?/.test(zeile)) {
        const gZeile = glatt(zeile), gWert = glatt(erwartung.text);
        let i2 = gZeile.indexOf(gWert);
        while (i2 >= 0) {
          const davor = i2 === 0 ? "" : gZeile[i2 - 1];
          const dahinter = i2 + gWert.length >= gZeile.length ? "" : gZeile[i2 + gWert.length];
          if (!/[\d.,]/.test(davor) && !/[\d.,]/.test(dahinter)) { wertOk = true; break; }
          i2 = gZeile.indexOf(gWert, i2 + 1);
        }
      }
      if (!wertOk) wertFehler.push(`${t.nr} (${task.format}): Zeile „${zeile}“ nennt nicht die Antwort „${erwartung.text ?? erwartung.zahl}“`);
      if (proben.length < 2) proben.push(`${t.nr} (${task.format}): „${zeile}“`);
      /* SN1.4: Abstand vor dem Fragezeichen im Beispielaufgaben-Kasten */
      const kasten = textOhneTags(typeof lernkarteAufgabeKasten === "function" ? lernkarteAufgabeKasten(task.frage) : "");
      const ohneGute = kasten.replace(/=\s+\?/g, "");
      if (/=\s*\?/.test(ohneGute)) kastenFehler.push(`${t.nr}: Kasten „${kasten}“ — vor dem Fragezeichen fehlt der Abstand`);
    }
  }
  meldung("4a", "Ergebnis-Zeile der Lernkarte sauber", gezogen,
    [...zeilenFehler, ...wertFehler], "20 Beispiele je Technik (k01–k12), Formatregeln unabhängig nachgebildet", proben);
  meldung("4b", "Abstand vor dem Fragezeichen im Kasten", gezogen, kastenFehler, "", []);
}

/* ---------- Ausgabe ---------- */
console.log(`Lernkarten-Test — Paket S, Teil SL — ${new Date().toISOString().slice(0, 10)}`);
console.log(`Grundlage: ${MIT_GEN.length} Techniken mit gen (k01–k12; k11 nur im SN1-Block), ${NEUE_KARTEN.length} neue Karten, alle „Beispiel:“-Texte.`);
let rot = 0, gruen = 0, skipAnzahl = 0;
for (const r of regeln) {
  r.status = r.funde.length ? "ROT" : (r.status === "SKIP" ? "SKIP" : "GRÜN");
  const gefunden = r.status === "GRÜN" ? 0 : r.funde.length;
  console.log(`${r.id}  ${r.name} — erwartet ${r.erwartet} — gefunden ${gefunden} — ${r.status}${r.hinweis ? " (" + r.hinweis + ")" : ""}`);
  const beispiele = r.status === "GRÜN" ? r.proben : r.funde;
  for (const b of beispiele.slice(0, 2)) console.log(`    · ${b}`);
  if (r.status === "ROT") rot++; else if (r.status === "SKIP") skipAnzahl++; else gruen++;
}
console.log(`Summe: ${rot} ROT · ${gruen} GRÜN · ${skipAnzahl} SKIP → Exit-Code ${rot ? 1 : 0}`);
const kuenftig = regeln.filter((r) => r.status === "SKIP").map((r) => r.id);
if (kuenftig.length) console.log(`Künftige Grüns, sobald „aufgabe“ in e1 steht: ${kuenftig.join(", ")}`);
process.exit(rot ? 1 : 0);
