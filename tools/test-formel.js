"use strict";

/* Formel-Tests (Paket L4): prueft formel.js UNABHAENGIG vom Schreiber-Code —
   nur gegen den Schnittstellen-Vertrag (katex laden, dann require("../formel.js")).

   Verfahren (klar definiert):
   - KaTeX-Fehler/-Warnungen: 1) Konsole abfangen waehrend FORMEL.html (Writer-eigene
     Renders), 2) "katex-error"/"#cc0000" im HTML suchen, 3) JEDE eindeutige LaTeX-
     Quelle (aus <annotation encoding="application/x-tex">, Rueckfall: katex.renderToString
     wird um eine Mitschnitt-Huelle erweitert) nochmals mit {throwOnError:true, strict:true}
     rendern — Ausnahme oder Strict-Warnung = Testfehler (je Quelle nur 1x, gemerkt).
   - Bedeutung: erwartet vs. gefunden wird nicht zeichenweise verglichen. Beide Seiten
     werden mit demselben KaTeX nach MathML gerendert und kanonisch als S-Ausdruck
     serialisiert (Struktur-Tags mfrac/msup/msqrt/..., Glyphen normalisiert; mstyle/
     mspace/mpadded/semantics fallen weg — \dfrac==\frac, \, ist Zierabstand).
   - Nichts geht verloren (Regel 3): aus Eingabe und Ausgabe (Tags entfernt, Entities
     decodiert) wird je die Folge der signifikanten Zeichen extrahiert — ZIFFERN und
     "−" (U+2212; auch "-" wird dazu normalisiert) muessen als Teilfolge der Ausgabe
     in gleicher Reihenfolge vorkommen (Teilfolge, weil der KaTeX-Span Text doppelt
     enthaelt: MathML + HTML-Darstellung). "/" und Klammern sind bewusst AUSGENOMMEN:
     L2 verlangt / → \dfrac (Stapelbruch statt Schraegstrich, Klammern schluckt der
     Zaehler) — das ist Umformung, kein Verlust. Prosa-Gedankenstriche (–, —) zaehlen
     nicht. Hoshere/super/subscript-Ziffern (², ₂, ⁻ …) werden vorab auf die Grund-
     ziffer normalisiert (Ausgabe zeigt die Grundziffer hoch-/tiefgestellt).
   - Reste ausserhalb von Formeln (Regel 4): nach dem Entfernen aller katex-Spaene
     duerfen ^ √ ∛ ≡ ≤ ≥ ≠ ≈ ± ∓ ∩ ∪ ⊕ ⊗ ¬ ∈ ∤ ⌈ ⌉ ⌊ ⌋ und Hoch-/Tiefstell-Ziffern
     sowie ein Backslash nicht uebrig bleiben. In der LaTeX-Quelle darf in
     \text{...}/\mbox{...} kein deutsches Wort der Liste (Einer, Zehner, …, teilbar,
     ja, nein, "z. B.", "d. h.") stehen — Word-Grenzen, Gross/Klein egal.
   - html-Felder (weg, html): Tags werden vorher gestreift und Entities decodiert,
     der Text laeuft dann wie ein reiner Text durch FORMEL.html. FORMEL.element wird
     separat mit echten HTML-Zeichenketten angetestet (Tags muessen unangetastet bleiben).
   - vendor/katex (Regel 5): katex.min.js/-css, LICENSE, GENAU die .woff2-Dateien aus
     katex.min.css — jeweils in sw.js DATEIEN UND auf der Platte; KaTeX-Version 0.19.5.

   Aufruf: node tools/test-formel.js   oder   eingebunden in tools/test.js
   Exit-Code 0 = bestanden, 1 = Fehler. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const U2212 = "\u2212";


function normalisiereZeichen(c) {
  let s = c.normalize("NFKC");            /* ² -> 2, ₂ -> 2, ⁻ -> -, · bleibt */
  if (s === "-") s = U2212;               /* ASCII-Minus */
  if (s === "\u22C5" || s === "\u00D7") s = "\u00B7"; /* \cdot / \times -> · */
  if (s === "\u00F7") s = ":";            /* \div -> : */
  return s;
}

function signifikant(text) {
  const raus = [];
  for (const ch of text) {
    let c = normalisiereZeichen(ch);
    if (c >= "0" && c <= "9") raus.push(c);
    else if (c === U2212 || c === "+" || c === "\u00B7" || c === ":" ||
             c === "=" || c === "%" || c === "\u2261") raus.push(c);
  }
  return raus;
}

function istTeilfolge(klein, gross) {
  let i = 0;
  for (const c of gross) {
    if (i < klein.length && klein[i] === c) i++;
  }
  return i === klein.length;
}

function decodiere(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"")
          .replace(/&#0?39;/g, "'").replace(/&amp;/g, "&");
}

function streifeTags(s) {
  return decodiere(String(s).replace(/<[^>]*>/g, ""));
}

/* katex-Spaene (mit MathML+HTML) aus der Ausgabe entfernen, Rest ist Satztext */
function ohneKatexSpan(html) {
  let out = "", i = 0;
  for (;;) {
    const m = /<span class="katex">/.exec(html.slice(i));
    if (!m) { out += html.slice(i); break; }
    out += html.slice(i, i + m.index);
    let tiefe = 1, j = i + m.index + m[0].length;
    const tag = /<span\b[^>]*>|<\/span>/g;
    tag.lastIndex = j;
    let t;
    while (tiefe > 0 && (t = tag.exec(html))) {
      tiefe += t[0].startsWith("</") ? -1 : 1;
      j = t.index + t[0].length;
    }
    i = j;
  }
  return out;
}

/* Zeichen, die NIE als Rohzeichen in der Ausgabe uebrig bleiben duerfen
   (ausserhalb katex-Spaene). "-" (auch U+2212) ist erlaubt: bleibt laut Vertrag. */
const REST_ZEICHEN = new Set([..."^√∛≡≤≥≠≈±∓∩∪⊕⊗¬∈∤⌈⌉⌊⌋", "\\",
  ..."²³¹⁰⁴⁵⁶⁷⁸⁹⁻⁺ⁿ₀₁₂₃₄₅₆₇₈₉₊₋"]);

function restZeichenAusserhalbKatex(html) {
  const text = decodiere(ohneKatexSpan(html));
  const funde = new Set();
  for (const ch of text) {
    if (REST_ZEICHEN.has(ch)) funde.add(ch);
    else if (REST_ZEICHEN.has(ch.normalize("NFKC"))) funde.add(ch);
  }
  return [...funde];
}

/* ---------- MathML-Kanonisierung (S-Ausdruck) ---------- */
const AUFLOESEN = new Set(["semantics", "mstyle", "mpadded", "mphantom", "mrow", "math"]);
const WEGWERFEN = new Set(["mspace", "annotation", "annotation-xml"]);
/* Blatt-Tags liefern nur ihren Text — sonst wuerden Zier-Unterschiede
   (\text{Ja} vs. Ja, {,} vs. ,) den Vergleich sprengen, die gleich bedeuten. */
const BLAETTER = new Set(["mtext", "mo", "mi", "mn", "ms", "mprescripts", "none"]);
/* Struktur-Tags, die im Kanon auftauchen (Bedeutungstragend). */
const STRUKTUR = new Set(["mfrac", "msup", "msub", "msubsup", "msqrt", "mroot",
  "mtable", "mtr", "mtd", "munder", "mover", "munderover", "mmultiscripts",
  "merror", "menclose", "maction"]);

function kanonisiereMathML(mathml) {
  const anfang = mathml.indexOf("<math");
  if (anfang < 0) return null;
  const quelle = mathml.slice(anfang);
  const tok = /<\/?([a-zA-Z-]+)((?:"[^"]*"|[^">])*)\/?>|([^<]+)/g;
  let m, out = "";
  let inWeg = 0;
  while ((m = tok.exec(quelle))) {
    if (m[1]) {
      const tag = m[1], selbst = /\/>$/.test(m[0]), zu = m[0].startsWith("</");
      if (WEGWERFEN.has(tag)) {
        if (!selbst) inWeg += zu ? -1 : 1;
        continue;
      }
      if (inWeg > 0) continue;
      if (AUFLOESEN.has(tag) || BLAETTER.has(tag)) continue; /* nur Text/Glyphen */
      if (STRUKTUR.has(tag) && !zu && !selbst) out += "(" + tag + " ";
      continue;
    }
    if (inWeg > 0) continue;
    let t = decodiere(m[3]).replace(/\s+/g, " ").trim();
    if (t) out += t + " ";
  }
  return out.replace(/\s+/g, " ").trim();
}

function latexZuKanon(ltx, memo, katexObj) {
  if (memo.has(ltx)) return memo.get(ltx);
  let wert;
  try {
    const html = katexObj.renderToString(ltx, { throwOnError: true, strict: true, output: "mathml" });
    wert = { ok: true, kanon: kanonisiereMathML(html) };
  } catch (e) {
    wert = { ok: false, fehler: String(e && e.message || e) };
  }
  memo.set(ltx, wert);
  return wert;
}

/* deutsches Wort in \text{...} / \mbox{...} der LaTeX-Quelle? */
const WOERTER = ["einer", "zehner", "hunderter", "tausender", "rest", "ergebnis",
  "nicht", "also", "weil", "oder", "und", "wenn", "durch", "teilbar", "ja", "nein",
  "z\\. ?b\\.", "d\\. ?h\\."];
const WORT_RE = new RegExp("\\b(" + WOERTER.join("|") + ")\\b", "i");
const TEXT_BLOECKE = /\\(?:text|mbox|mathrm)\s*\{([^{}]*)\}/g;

function deutscheWoerterInTextBloecken(latex) {
  const funde = [];
  let m;
  TEXT_BLOECKE.lastIndex = 0;
  while ((m = TEXT_BLOECKE.exec(latex))) {
    const inhalt = m[1];
    if (WORT_RE.test(inhalt)) funde.push(inhalt.trim());
  }
  return funde;
}

/* ---------- Feste Paare (Regel 1): Text → erwartetes LaTeX ----------
   latex: String | Array aus Strings/Varianten-Arrays (je ein Formelsegment).
   ohneFormel: Satz muss FORMELFREI bleiben. offen: Formel erlaubt, aber
   Verlust-/Rest-Checks gelten; ohne LaTeX-Vergleich. passDurchlauf: \( … \)
   ganz umschlossen — Inhalt wird 1:1 gerendert (Orchestrator-Ergänzung).
   passFehler: kaputter Pass-Through — darf nicht abstürzen, keinen roten
   Fehlertext zeigen und muss den maskierten Originaltext zeigen. */
const PAARE = [
  /* k01 Addition/Subtraktion/Dezimalzahlen */
  { kat: "k01", text: "7 Zehner + 7 Zehner = 14 Zehner, also 1 Hunderter.", offen: true },
  { kat: "k01", text: "3 Einer reichen nicht für 9. 53 = 40 + 13. 13 − 9 = 4. 40 + 4 = 44.", offen: true },
  { kat: "k01", text: "4 Zehner reichen nicht für 9. 441 = 300 + 141. 141 − 90 = 51. 300 + 51 = 351.", offen: true },
  { kat: "k01", text: "Berechne 0,5 + 0,25.", latex: ["0{,}5+0{,}25"] },
  { kat: "k01", text: "6,84 − 2,4 = 4,44", latex: ["6{,}84-2{,}4=4{,}44"] },
  /* k02 Multiplikation */
  { kat: "k02", text: "156 × 7 = 100 × 7 + 50 × 7 + 6 × 7", offen: true },
  { kat: "k02", text: "16 × 35 = 8 × 70", offen: true },
  { kat: "k02", text: "25 × 12 = 25 × 4 × 3 = 100 × 3", offen: true },
  { kat: "k02", text: "174 × 102 = 174 × 100 + 174 × 2", offen: true },
  { kat: "k02", text: "Berechne 12 × 25.", offen: true },
  /* k03 Division */
  { kat: "k03", text: "148 / 4 = 100 / 4 + 48 / 4", latex: ["\\dfrac{148}{4}=\\dfrac{100}{4}+\\dfrac{48}{4}"] },
  { kat: "k03", text: "Berechne 720 / 12.", latex: ["\\dfrac{720}{12}"] },
  { kat: "k03", text: "Wie viel ist 96 / 8?", latex: ["\\dfrac{96}{8}"] },
  { kat: "k03", text: "7 × 10 = 70, 127 − 70 = 57, 7 × 8 = 56, 57 − 56 = 1, 10 + 8 = 18, Ergebnis 18 R 1.", offen: true },
  { kat: "k03", text: "Halbiere 232: 232 / 2 = 116.", latex: ["\\dfrac{232}{2}=116"] },
  /* k04 Prozent */
  { kat: "k04", text: "von 15 % auf 20 % — relative Änderung in Prozent?", offen: true },
  { kat: "k04", text: "20 % von 150 = 30", offen: true },
  { kat: "k04", text: "15 % = 0,15", latex: ["15\\%=0{,}15"] },
  /* k05 Teilbarkeit */
  { kat: "k05", text: "Ist 285 durch 8 teilbar?", ohneFormel: true },
  { kat: "k05", text: "Welchen Rest lässt 285 bei 8?", ohneFormel: true },
  { kat: "k05", text: "13 × 5 = 65, 75 − 65 = 10, Rest 10.", offen: true },
  { kat: "k05", text: "48 = ? × ? (Differenz zweier Quadrate)", offen: true },
  { kat: "k05", text: "75 ist nicht durch 13 teilbar, also auch 75 nicht.", offen: true },
  /* k06 Modular */
  { kat: "k06", text: "Was ist 17 mod 5?", latex: [["17\\bmod 5", "17\\bmod5"]] },
  { kat: "k06", text: "Berechne 23 mod 4.", latex: [["23\\bmod 4", "23\\bmod4"]] },
  { kat: "k06", text: "Löse x ≡ 5 (mod 13).", latex: [["x\\equiv 5\\pmod{13}", "x \\equiv 5 \\pmod{13}"]] },
  { kat: "k06", text: "14 mod 3 und 15 mod 3", latex: [["14\\bmod 3", "14\\bmod3"], ["15\\bmod 3", "15\\bmod3"]] },
  { kat: "k06", text: "Berechne z ≡ 6 (mod 26).", latex: [["z\\equiv 6\\pmod{26}"]] },
  { kat: "k06", text: "Berechne 7 + 11 mod 5.", latex: [["(7+11)\\bmod 5", "7+11\\bmod 5"]] },
  /* k07 Potenzen/Wurzeln/log */
  { kat: "k07", text: "Was ist 2^10?", latex: ["2^{10}"] },
  { kat: "k07", text: "Berechne 2^10 mod 1000.", latex: ["2^{10}\\bmod 1000"] },
  { kat: "k07", text: "Berechne √50.", latex: ["\\sqrt{50}"] },
  { kat: "k07", text: "Berechne √(10² + 9).", latex: ["\\sqrt{10^2+9}"] },
  { kat: "k07", text: "Berechne ∛27.", latex: ["\\sqrt[3]{27}"] },
  { kat: "k07", text: "log₂(8) = 3", latex: ["\\log_2(8)=3"] },
  { kat: "k07", text: "Berechne 7⁻¹.", latex: ["7^{-1}"] },
  { kat: "k07", text: "Berechne 2^(k/2).", latex: ["2^{k/2}"] },
  { kat: "k07", text: "16 = 2⁴", latex: ["16=2^4"] },
  { kat: "k07", text: "Berechne x² + 3x.", latex: ["x^2+3x"] },
  { kat: "k07", text: "Berechne (a^m)^n.", latex: ["(a^m)^n"] },
  { kat: "k07", text: "Berechne log_b(8).", latex: ["\\log_b(8)"] },
  { kat: "k07", text: "Berechne F_2^3.", latex: [["F_2^3", "{F_2}^3"]] },
  /* k08 Gruppen/Euklid/φ */
  { kat: "k08", text: "Berechne (a − b)/2.", latex: ["\\dfrac{a-b}{2}"] },
  { kat: "k08", text: "Berechne φ(4^3) = φ(64).", latex: [["\\varphi(4^3)=\\varphi(64)", "\\phi(4^3)=\\phi(64)"]] },
  { kat: "k08", text: "Berechne ggT(240, 28).", latex: [["\\mathrm{ggT}(240,28)", "\\operatorname{ggT}(240,28)", "\\gcd(240,28)", "\\text{ggT}(240,28)"]] },
  { kat: "k08", text: "Berechne 2^6 mod 7.", latex: ["2^6\\bmod 7"] },
  { kat: "k08", text: "Zerlege 240 = 2^4 · 3 · 5.", latex: ["240=2^4\\cdot3\\cdot5"] },
  /* k09 Bits */
  { kat: "k09", text: "Schreibe 1011₂ als Dezimalzahl.", latex: ["1011_2"] },
  { kat: "k09", text: "1011₂ + 0110₂ = 10001₂", latex: ["1011_2+0110_2=10001_2"] },
  { kat: "k09", text: "Berechne 0 ⊕ 1.", latex: ["0\\oplus 1"] },
  { kat: "k09", text: "Verschiebe 1 << 4 = 16.", offen: true },
  { kat: "k09", text: "13 = 1101₂", latex: ["13=1101_2"] },
  /* k10 Endliche Körper */
  { kat: "k10", text: "Berechne (x² + x)·(x² + 1) + x.", latex: ["(x^2+x)\\cdot(x^2+1)+x"] },
  { kat: "k10", text: "Berechne (x^3+x^2+x) + (1).", latex: ["(x^3+x^2+x)+(1)"] },
  { kat: "k10", text: "Rechne in F₂.", latex: [["\\mathrm{F}_2", "\\text{F}_2", "F_2"]] },
  { kat: "k10", text: "Ist x^3+x^2+x+1 (1101) irreduzibel über F₂?", offen: true },
  { kat: "k10", text: "Gilt p ∤ a?", latex: ["p\\nmid a"] },
  { kat: "k10", text: "Berechne ⌈log₂(n)⌉.", latex: ["\\lceil\\log_2(n)\\rceil"] },
  { kat: "k10", text: "Berechne g^(q−1) ≡ 1 (mod p).", latex: ["g^{q-1}\\equiv 1\\pmod{p}"] },
  { kat: "k10", text: "Berechne 3⁴ mod 5.", latex: ["3^4\\bmod 5"] },
  /* Sätze ohne Formel (Reste) */
  { kat: "allg", text: "Tippe das Ergebnis ein.", ohneFormel: true },
  { kat: "allg", text: "Multipliziere mit 10 und teile durch 2.", ohneFormel: true },
  { kat: "allg", text: "z. B. 25 × 4 = 100.", offen: true },
  /* Pass-Through \( … \) (Orchestrator-Ergänzung): Übertrag-/Leih-Bild + x² */
  { kat: "app", passDurchlauf: true, text: "\\( \\begin{array}{r}1357 \\\\ +90 \\\\ \\hline 1447\\end{array} \\)",
    latex: ["\\begin{array}{r}1357 \\\\ +90 \\\\ \\hline 1447\\end{array}"] },
  { kat: "app", passDurchlauf: true, text: "\\( x^2 \\)", latex: ["x^2"] },
  { kat: "app", passFehler: true, text: "\\( \\begin{array}{r} \\end{hsdj}" },
];

/* ---------- Der Läufer ---------- */

function start(root) {
  const t0 = Date.now();
  const fehler = [];
  let anzahl = 0;
  const einmal = new Set(); /* einmal geprüfte Texte (Bulk/Lexikon) */
  const strengMemo = new Map(); /* latex → {ok, kanon|fehler} */
  const formelDatei = path.join(root, "formel.js");
  const katexDatei = path.join(root, "vendor", "katex", "katex.min.js");

  /* Minimale Stubs, damit helpers.js/k*.js auch einzeln (node tools/test-formel.js) laufen */
  if (!globalThis.document) globalThis.document = { compatMode: "CSS1Compat", doctype: { name: "html" }, getElementById: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} } }) };
  if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  if (!globalThis.navigator) globalThis.navigator = { onLine: true };
  if (!globalThis.location) globalThis.location = { href: "http://localhost/" };

  /* KaTeX ZUERST laden (Vertrag), Mitschnitt-Hülle anbringen */
  let katexObj = null;
  try {
    katexObj = globalThis.katex || require(katexDatei);
    globalThis.katex = katexObj;
  } catch (e) {
    fehler.push(`vendor/katex/katex.min.js lädt nicht: ${e.message}`);
  }
  const spyAufrufe = [];
  if (katexObj && typeof katexObj.renderToString === "function") {
    const echtRender = katexObj.renderToString.bind(katexObj);
    katexObj.renderToString = function (latex, opts) {
      try { spyAufrufe.push(String(latex)); } catch (_) { /* ignore */ }
      return echtRender(latex, opts);
    };
  }

  /* formel.js — erst NACH katex laden (Vertrag). */
  let FORMEL = null;
  if (!fs.existsSync(formelDatei)) {
    fehler.push("formel.js fehlt (L2 nicht fertig)");
  } else {
    try {
      FORMEL = require(formelDatei);
      if (!FORMEL && globalThis.FORMEL) FORMEL = globalThis.FORMEL;
      if (!FORMEL || typeof FORMEL.html !== "function") {
        fehler.push("formel.js lädt, liefert aber kein FORMEL.html (module.exports/globalThis.FORMEL)");
        FORMEL = null;
      }
    } catch (e) {
      fehler.push(`formel.js lädt nicht: ${e.message}`);
      FORMEL = null;
    }
  }

  /* Krypto-Kategorien: die Bindung ist global-LEXIKALISCH (const in helpers.js,
     per vm.runInThisContext) und hängt NICHT an globalThis — deshalb über den
     bloßen Bezeichner prüfen/lesen, NIE globalThis.KRYPTO_KATS zuweisen.
     Nur nachladen, wenn die Bindung überhaupt fehlt; existiert sie (auch leer),
     würde erneutes Laden const-Doppeldeklarationen brechen. */
  let kats = null;
  try {
    if (typeof KRYPTO_KATS !== "undefined" && Array.isArray(KRYPTO_KATS)) kats = KRYPTO_KATS;
  } catch (_) { kats = null; }
  if (!kats || kats.length === 0) {
    const katListe = ["krypto/helpers.js", "krypto/k01_addition.js", "krypto/k02_multiplikation.js",
      "krypto/k03_division.js", "krypto/k04_prozent.js", "krypto/k05_teilbarkeit.js",
      "krypto/k06_modular.js", "krypto/k07_potenzen.js", "krypto/k08_gruppen.js",
      "krypto/k09_bits.js", "krypto/k10_koerper.js"];
    for (const rel of katListe) {
      const p = path.join(root, rel);
      if (!fs.existsSync(p)) { fehler.push(`${rel} fehlt`); continue; }
      const code = fs.readFileSync(p, "utf8");
      if (!code.trim()) { fehler.push(`${rel} ist leer (Schreiber nicht fertig?)`); continue; }
      try { vm.runInThisContext(code, { filename: rel }); } catch (e) { fehler.push(`${rel} Absturz beim Laden: ${e.message}`); }
    }
    try {
      if (typeof KRYPTO_KATS !== "undefined" && Array.isArray(KRYPTO_KATS)) kats = KRYPTO_KATS; else kats = null;
    } catch (_) { kats = null; }
    if (!kats || kats.length === 0) fehler.push("KRYPTO_KATS ist leer — keine Kategorie geladen");
  }

  /* kleine Prüfhelfer */
  const f = (msg) => fehler.push(msg);
  function mitKonsolenFang(fn) {
    const fang = [];
    const altE = console.error, altW = console.warn;
    console.error = (...a) => fang.push(a.map(String).join(" "));
    console.warn = (...a) => fang.push(a.map(String).join(" "));
    try { return { wert: fn(), fang }; } finally { console.error = altE; console.warn = altW; }
  }
  function spanAnzahl(out) { return (String(out).match(/<span class="katex">/g) || []).length; }
  function latexQuellen(out) {
    const annots = [...String(out).matchAll(/annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)]
      .map((m) => decodiere(m[1]));
    if (annots.length) return annots;
    if (spyAufrufe.length) return spyAufrufe.slice();
    return null;
  }
  function verlust(text, out) {
    const solle = signifikant(text);
    const hatte = signifikant(streifeTags(out));
    if (istTeilfolge(solle, hatte)) return null;
    let i = 0;
    for (const c of hatte) { if (i < solle.length && solle[i] === c) i++; }
    return `Ziffern/− verloren: gesucht [${solle.join("")}] gefunden [${hatte.slice(0, 80).join("")}] (erstmals fehlt "${solle[i] ?? "?"}" an Position ${i})`;
  }
  function pruefeText(text, ctx) {
    anzahl++;
    spyAufrufe.length = 0;
    let res;
    try { res = mitKonsolenFang(() => FORMEL.html(text)); } catch (e) {
      f(`[Absturz] ${ctx} — ${e.message}`); return;
    }
    const out = res.wert;
    const katexWarn = res.fang.filter((x) => /katex/i.test(x) && /warn|strict/i.test(x));
    if (katexWarn.length) f(`[KaTeX-Warnung] ${ctx} — ${katexWarn[0].slice(0, 140)}`);
    if (typeof out !== "string" || out === "") { f(`[Leer] ${ctx} — FORMEL.html gab keinen Text`); return; }
    if (/katex-error|#cc0000/i.test(out)) f(`[KaTeX-Fehler] ${ctx} — roter Fehlertext/katex-error im HTML`);
    const reste = restZeichenAusserhalbKatex(out);
    if (reste.length) f(`[Reste] ${ctx} — außerhalb katex-Spans: ${reste.join(" ")}`);
    const v = verlust(text, out);
    if (v) f(`[Verlust] ${ctx} — ${v}`);
    const quellen = latexQuellen(out);
    if (quellen) {
      for (const ltx of quellen) {
        const r = latexZuKanon(ltx, strengMemo, katexObj);
        if (!r.ok) f(`[KaTeX-Fehler] ${ctx} — strict-Render von "${ltx.slice(0, 80)}": ${r.fehler}`);
        const woerter = deutscheWoerterInTextBloecken(ltx);
        if (woerter.length) f(`[Deutsches Wort in Formel] ${ctx} — \\text{${woerter[0]}}`);
      }
    } else if (spanAnzahl(out) > 0) {
      f(`[LaTeX unermittelbar] ${ctx} — katex-Span ohne annotation und ohne Mitschnitt`);
    }
    return out;
  }

  /* Phase A: feste Paare */
  if (FORMEL) {
    for (const p of PAARE) {
      anzahl++;
      const ctx = `Paar ${p.kat}: "${p.text.length > 70 ? p.text.slice(0, 70) + "…" : p.text}"`;
      spyAufrufe.length = 0;
      let out;
      try { out = FORMEL.html(p.text); } catch (e) { f(`[Absturz] ${ctx} — ${e.message}`); continue; }
      if (typeof out !== "string" || out === "") { f(`[Leer] ${ctx}`); continue; }
      if (/katex-error|#cc0000/i.test(out)) f(`[KaTeX-Fehler] ${ctx} — roter Fehlertext im HTML`);
      const n = spanAnzahl(out);
      if (p.passFehler) {
        if (n !== 0) f(`[Pass-Through] ${ctx} — kaputte Formel als katex gerendert (${n} Spans)`);
        else if (!out.includes("\\begin{array}")) f(`[Pass-Through] ${ctx} — maskierter Originaltext fehlt`);
        continue;
      }
      const sollN = p.ohneFormel ? 0 : (Array.isArray(p.latex) ? p.latex.length : 1);
      if (p.ohneFormel && n !== 0) f(`[Formel in Prosa] ${ctx} — Satz sollte ohne Formel bleiben, hat ${n}`);
      if (!p.ohneFormel && !p.offen && n !== sollN) {
        f(`[Segmentzahl] ${ctx} — ${n} katex-Spans, erwartet ${sollN}`);
      }
      if (!p.ohneFormel && !p.offen && n > 0) {
        const quellen = latexQuellen(out);
        if (!quellen) f(`[LaTeX unermittelbar] ${ctx} — keine annotation/Mitschnitt`);
        else {
          const meine = Array.isArray(p.latex) ? p.latex : [p.latex];
          for (let i = 0; i < Math.min(meine.length, quellen.length); i++) {
            const varianten = Array.isArray(meine[i]) ? meine[i] : [meine[i]];
            const got = latexZuKanon(quellen[i], strengMemo, katexObj);
            if (!got.ok) { f(`[KaTeX-Fehler] ${ctx} — "${quellen[i].slice(0, 80)}": ${got.fehler}`); continue; }
            const hits = varianten.map((v) => latexZuKanon(v, strengMemo, katexObj));
            if (hits.some((h) => h.ok && h.kanon === got.kanon)) continue;
            f(`[Bedeutung] ${ctx} — erwartet ${JSON.stringify(varianten[0])}, gefunden "${quellen[i].slice(0, 80)}" (kanon ${got.kanon})`);
          }
        }
      }
      if (n > 0) {
        const quellen = latexQuellen(out) || [];
        for (const ltx of quellen) {
          const woerter = deutscheWoerterInTextBloecken(ltx);
          if (woerter.length) f(`[Deutsches Wort in Formel] ${ctx} — \\text{${woerter[0]}}`);
        }
      }
      const reste = restZeichenAusserhalbKatex(out);
      if (reste.length) f(`[Reste] ${ctx} — außerhalb katex-Spans: ${reste.join(" ")}`);
      const v = verlust(p.text, out);
      if (v) f(`[Verlust] ${ctx} — ${v}`);
    }
    if (PAARE.length < 60) f(`[Abdeckung] nur ${PAARE.length} feste Paare (mindestens 60 verlangt)`);
  }

    /* Phase B: alle Techniken × Stufen 1–3 × 50 Aufgaben (Regel 2) */
  if (FORMEL && kats.length) {
    let techniken = 0, aufgaben = 0, texte = 0, eindeutig = 0;
    for (const kat of kats) {
      for (const t of (kat.techniken || [])) {
        if (typeof t.gen !== "function") continue;
        techniken++;
        for (let stufe = 1; stufe <= 3; stufe++) {
          for (let i = 0; i < 50; i++) {
            let a;
            try { a = t.gen(stufe); } catch (e) {
              f(`[Absturz] ${kat.id || "?"} Nr. ${t.nr} — ${t.titel} / Stufe ${stufe}: ${e.message}`);
              continue;
            }
            aufgaben++;
            const felder = [["frage", a && a.frage],
              ["weg", a && a.weg != null ? streifeTags(a.weg) : null],
              ["html", a && a.html != null ? streifeTags(a.html) : null]];
            if (a && Array.isArray(a.schritte)) {
              a.schritte.forEach((s, j) => felder.push([`schritt ${j + 1}`, s && s.text]));
            }
            for (const [feldName, text] of felder) {
              if (text == null || text === "") continue;
              texte++;
              if (einmal.has(text)) continue; /* gleicher Text → gleiches Ergebnis */
              einmal.add(text); eindeutig++;
              pruefeText(text, `${kat.id || "?"} Nr. ${t.nr} — ${t.titel} / Stufe ${stufe}, ${feldName}`);
            }
          }
        }
      }
    }
    if (techniken === 0) f("[Abdeckung] keine einzige Technik mit gen() gefunden");
  }

  /* Phase C: Lexikon — Titel + Inhalt (html) aller KRYPTO_KATS-Techniken */
  if (FORMEL && kats.length) {
    let mitHtml = 0;
    for (const kat of kats) {
      for (const t of (kat.techniken || [])) {
        if (t.titel != null && t.titel !== "" && !einmal.has("T:" + t.titel)) {
          einmal.add("T:" + t.titel);
          pruefeText(String(t.titel), `Lexikon Titel ${kat.id || "?"} Nr. ${t.nr}`);
        }
        if (typeof t.html === "string" && t.html !== "") {
          mitHtml++;
          const inhalt = streifeTags(t.html);
          if (!einmal.has(inhalt)) { einmal.add(inhalt); pruefeText(inhalt, `Lexikon Inhalt ${kat.id || "?"} Nr. ${t.nr}`); }
        }
      }
    }
    if (mitHtml === 0) f("[Lexikon] keine Technik hat einen html-Inhalt — Lexikon bliebe ungetestet");
  }

  /* Phase D: FORMEL.element mit echten HTML-Zeichenketten (Tags bleiben) */
  if (FORMEL) {
    const muster = ["<p>Schritt: <b>x² + 1</b> und √50</p>", "<b>weg</b> mit 15/35 und 2^10"];
    let laeuft = null;
    for (const s of muster) {
      anzahl++;
      let roh = null;
      try { roh = FORMEL.element(s); } catch (_) { roh = null; }
      if (roh == null) {
        try { const el = { innerHTML: s }; FORMEL.element(el); roh = el.innerHTML; } catch (_) { roh = null; }
      }
      if (roh == null) {
        try { const el = { innerHTML: s, textContent: s, childNodes: [] }; FORMEL.element(el); roh = el.innerHTML; } catch (_) { roh = null; }
      }
      if (roh == null) { f(`[element] FORMEL.element nicht in Node benutzbar ("${s.slice(0, 30)}…")`); laeuft = null; break; }
      laeuft = laeuft || "ok";
      const rohStr = typeof roh === "string" ? roh : (roh && typeof roh.innerHTML === "string" ? roh.innerHTML : null);
      if (!rohStr) { f(`[element] kein HTML zurück ("${s.slice(0, 30)}…")`); continue; }
      if (!rohStr.includes("<b>") && !rohStr.includes("<p>")) f(`[element] Tags gingen verloren ("${s.slice(0, 30)}…")`);
      if (/katex-error|#cc0000/i.test(rohStr)) f(`[element] KaTeX-Fehler im HTML ("${s.slice(0, 30)}…")`);
      const v = verlust(streifeTags(s), rohStr);
      if (v) f(`[element][Verlust] "${s.slice(0, 30)}…" — ${v}`);
    }
    if (typeof FORMEL.element !== "function") f("[element] FORMEL.element fehlt (Vertrag L2.1)");
  }

  /* Phase E: vendor/katex ↔ sw.js DATEIEN ↔ Platte (Regel 5) */
  anzahl++;
  {
    const vendorDateien = [];
    if (!katexObj) f("[vendor] KaTeX lädt nicht — Version prüfbar? nein");
    else if (katexObj.version !== "0.19.5") f(`[vendor] KaTeX-Version ${katexObj.version}, erwartet 0.19.5`);
    try {
      const swQuelle = fs.readFileSync(path.join(root, "sw.js"), "utf8");
      const block = swQuelle.match(/DATEIEN\s*=\s*\[([\s\S]*?)\];/);
      const eintraege = block ? [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
      vendorDateien.push(...eintraege.filter((e) => e.startsWith("vendor/katex/")));
      for (const solllDatei of ["vendor/katex/katex.min.js", "vendor/katex/katex.min.css", "vendor/katex/LICENSE"]) {
        if (!vendorDateien.includes(solllDatei)) f(`[vendor] ${solllDatei} fehlt in sw.js DATEIEN`);
      }
      const css = fs.readFileSync(path.join(root, "vendor", "katex", "katex.min.css"), "utf8");
      const cssFonts = new Set([...css.matchAll(/fonts\/([^)"'\s?]+\.woff2)/g)].map((m) => m[1]));
      if (cssFonts.size !== 20) f(`[vendor] katex.min.css referenziert ${cssFonts.size} woff2, erwartet 20`);
      for (const name of cssFonts) {
        const rel = `vendor/katex/fonts/${name}`;
        if (!vendorDateien.includes(rel)) f(`[vendor] ${rel} fehlt in sw.js DATEIEN`);
        if (!fs.existsSync(path.join(root, rel))) f(`[vendor] ${rel} fehlt auf der Platte`);
      }
      const ordner = path.join(root, "vendor", "katex", "fonts");
      if (fs.existsSync(ordner)) {
        const aufPlatte = new Set(fs.readdirSync(ordner).filter((x) => x.endsWith(".woff2")));
        for (const x of aufPlatte) if (!cssFonts.has(x)) f(`[vendor] fonts/${x} liegt auf der Platte, wird aber von katex.min.css nicht referenziert`);
        if (aufPlatte.size !== cssFonts.size) f(`[vendor] Platte hat ${aufPlatte.size} woff2, CSS verlangt ${cssFonts.size}`);
      } else f("[vendor] vendor/katex/fonts fehlt komplett");
      for (const e of vendorDateien) if (!fs.existsSync(path.join(root, e))) f(`[vendor] ${e} steht in sw.js DATEIEN, fehlt aber auf der Platte`);
    } catch (e) {
      f(`[vendor] Prüfung abgestürzt: ${e.message}`);
    }
  }

  return { fehler, anzahl, dauerSek: (Date.now() - t0) / 1000 };
}

module.exports = { start };

if (require.main === module) {
  const rep = start(path.resolve(__dirname, ".."));
  rep.fehler.slice(0, 40).forEach((x) => console.log("  " + x));
  if (rep.fehler.length > 40) console.log(`  … und ${rep.fehler.length - 40} weitere`);
  console.log(`Formel-Tests: ${rep.anzahl} — FEHLER: ${rep.fehler.length} (Dauer ${rep.dauerSek.toFixed(1)} s)`);
  process.exit(rep.fehler.length ? 1 : 0);
}
