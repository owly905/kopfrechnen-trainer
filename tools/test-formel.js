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
  return decodiere(String(s).replace(/<\/?[a-zA-Z][^>]*>/g, ""));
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

function restZeichenAusserhalbKatex(html, verweisErlaubt) {
  const text = decodiere(ohneKatexSpan(html));
  const funde = new Set();
  for (const ch of text) {
    /* R4-Verweise (F₃/F₅, x³/x²) bleiben laut Auftrag Text — ihre Hoch-/
       Tief-Zeichen dürfen dann außerhalb der Spans stehen. */
    if (verweisErlaubt && HOCHTIEF_ZEICHEN.has(ch)) continue;
    if (REST_ZEICHEN.has(ch)) funde.add(ch);
    else if (REST_ZEICHEN.has(ch.normalize("NFKC"))) funde.add(ch);
  }
  return [...funde];
}

/* ---------- Prüfungen für Paket L6 (AUFTRAG-Tests 1–5) ---------- */

/* R4-Verweise am Rohtext erkennen: Buchstabe + Hoch-/Tief-Zeichen + „/". */
const HOCHTIEF_ZEICHEN = new Set([..."²³¹⁰⁴⁵⁶⁷⁸⁹⁻⁺ⁿ", ..."₀₁₂₃₄₅₆₇₈₉", ..."₊₋"]);
function verweisImText(text) {
  return /[A-Za-z][²³¹⁰⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]*\//.test(String(text));
}

/* Prüfung 2: Klammern einer Formel balanciert und richtig geordnet.
   ⌊⌋ und ⌈⌉ zählen mit (M1: Klammerpaare wie ( )). */
function klammerBilanz(s) {
  const gegen = { ")": "(", "]": "[", "}": "{", "⌋": "⌊", "⌉": "⌈" };
  const stapel = [];
  for (const c of s) {
    if (c === "(" || c === "[" || c === "{" || c === "⌊" || c === "⌈") stapel.push(c);
    else if (gegen[c]) {
      if (stapel.pop() !== gegen[c]) return `„${c}" ohne passende Gegenklammer`;
    }
  }
  if (stapel.length) return `offene Klammer „${stapel[stapel.length - 1]}"`;
  return null;
}

/* M1: \lfloor/\rfloor und \lceil/\rceil paarweise, JE { }-Ebene — auch
   innerhalb von Zähler und Nenner (\dfrac{...}{...}). */
function stockwerkBilanz(tex) {
  const t = String(tex);
  const ebenen = [new Map()];
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "{") { ebenen.push(new Map()); continue; }
    if (t[i] === "}") {
      const e = ebenen.pop();
      const rest = e.keys().next();
      if (!rest.done) return `offene ${rest.value} in { }-Gruppe`;
      continue;
    }
    if (t[i] !== "\\") continue;
    const m = /^\\(lfloor|rfloor|lceil|rceil)/.exec(t.slice(i));
    if (m) {
      const befehl = m[1];
      const art = befehl.endsWith("floor") ? "\\lfloor" : "\\lceil";
      const e = ebenen[ebenen.length - 1];
      if (befehl[0] === "l") {
        if (e.has(art)) return `offene ${art} ohne Abschluss`;
        e.set(art, true);
      } else {
        if (!e.has(art)) return `${befehl} ohne ${art}`;
        e.delete(art);
      }
      i += m[0].length - 1;
      continue;
    }
  }
  const rest = ebenen[0].keys().next();
  if (!rest.done) return `offene ${rest.value} am Ende`;
  if (ebenen.length > 1) return "unbalancierte { }-Gruppen im LaTeX";
  return null;
}

/* Prüfung 4: im Prosa bleibt keine Rechnung (Zahl Rechenzeichen Zahl).
   ASCII-"-" und ":" fehlen absichtlich: In Anzeige-Texten kommen sie nicht
   als Rechenzeichen vor (Wortstrich bzw. Satzzeichen — per Grep geprüft). */
const PROSA_RECHNUNG = /(\d[\d.,]*)\s*([+−×·÷/=<>≤≥≠≈])\s*(\d[\d.,]*)/g;
/* R4-Ausnahmen: Verweise, die bewusst Text bleiben. */
const PROSA_AUSNAHMEN = [
  /Technik\s+\d+(?:\s*\/\s*\d+)+/g,        /* Technik 29/124, 196/202, 53/54 */
  /Technik\s+\d+\s+\+\s+\d+/g,             /* Technik 179 + 172 (Zwei-Verweis) */
  /\bmod\s+\d+(?:\s*\/\s*\d+)+/g,          /* mod 3/9/11 */
  /\b00\/25\/50\/75\b/g,                   /* 00/25/50/75 → teilbar */
];
function rechnungenImProsa(text) {
  let t = String(text);
  for (const rx of PROSA_AUSNAHMEN) t = t.replace(rx, " ");
  const funde = [];
  let m;
  PROSA_RECHNUNG.lastIndex = 0;
  while ((m = PROSA_RECHNUNG.exec(t))) funde.push(m[0]);
  return funde;
}

/* Prüfung 5a: „/" in einer LaTeX-Quelle nur innerhalb von ^{…}/_{…}
   (Hochzahlen). \dfrac und \left(\dfrac{p}{q}\right) enthalten kein „/". */
function slashVerstoss(tex) {
  const gruppe = [];
  let voriges = "";
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    if (c === "\\") { i++; voriges = ""; continue; }  /* Befehlsnamen überspringen */
    if (c === "{") gruppe.push(voriges === "^" || voriges === "_");
    else if (c === "}") gruppe.pop();
    else if (c === "/" && !gruppe.some(Boolean)) {
      return `„/" außerhalb von Hochzahlen („…${tex.slice(Math.max(0, i - 8), i + 8)}…")`;
    }
    if (c !== " ") voriges = c;
  }
  return null;
}

/* Position HINTER der passenden </span> für "<span class=\"katex\">" an at. */
function spanEnde(html, at) {
  const tag = /<span\b[^>]*>|<\/span>/g;
  tag.lastIndex = at + "<span class=\"katex\">".length;
  let tiefe = 1, t;
  while (tiefe > 0 && (t = tag.exec(html))) tiefe += t[0].startsWith("</") ? -1 : 1;
  return tiefe === 0 ? t.index + t[0].length : -1;
}

/* HTML-Maskierung wie formel.js (dort intern, hier für den Stück-Abgleich). */
function htmlMask(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
  { kat: "k02", text: "156 × 7 = 100 × 7 + 50 × 7 + 6 × 7", latex: ["156 \\times 7 = 100 \\times 7 + 50 \\times 7 + 6 \\times 7"] },
  { kat: "k02", text: "16 × 35 = 8 × 70", latex: ["16 \\times 35 = 8 \\times 70"] },
  { kat: "k02", text: "25 × 12 = 25 × 4 × 3 = 100 × 3", latex: ["25 \\times 12 = 25 \\times 4 \\times 3 = 100 \\times 3"] },
  { kat: "k02", text: "174 × 102 = 174 × 100 + 174 × 2", latex: ["174 \\times 102 = 174 \\times 100 + 174 \\times 2"] },
  { kat: "k02", text: "Berechne 12 × 25.", latex: ["12 \\times 25"] },
  /* k03 Division */
  { kat: "k03", text: "148 / 4 = 100 / 4 + 48 / 4", latex: ["\\dfrac{148}{4}=\\dfrac{100}{4}+\\dfrac{48}{4}"] },
  { kat: "k03", text: "Berechne 720 / 12.", latex: ["\\dfrac{720}{12}"] },
  { kat: "k03", text: "Wie viel ist 96 / 8?", latex: ["\\dfrac{96}{8}"] },
  { kat: "k03", text: "7 × 10 = 70, 127 − 70 = 57, 7 × 8 = 56, 57 − 56 = 1, 10 + 8 = 18, Ergebnis 18 R 1.",
    latex: ["7 \\times 10 = 70", "127 - 70 = 57", "7 \\times 8 = 56", "57 - 56 = 1", "10 + 8 = 18"] },
  { kat: "k03", text: "Halbiere 232: 232 / 2 = 116.", latex: ["\\dfrac{232}{2}=116"] },
  /* k04 Prozent */
  { kat: "k04", text: "von 15 % auf 20 % — relative Änderung in Prozent?", offen: true },
  { kat: "k04", text: "20 % von 150 = 30", latex: ["20 \\%", "150 = 30"] },
  { kat: "k04", text: "15 % = 0,15", latex: ["15\\%=0{,}15"] },
  /* k05 Teilbarkeit */
  { kat: "k05", text: "Ist 285 durch 8 teilbar?", ohneFormel: true },
  { kat: "k05", text: "Welchen Rest lässt 285 bei 8?", ohneFormel: true },
  { kat: "k05", text: "13 × 5 = 65, 75 − 65 = 10, Rest 10.", latex: ["13 \\times 5 = 65", "75 - 65 = 10"] },
  { kat: "k05", text: "48 = ? × ? (Differenz zweier Quadrate)", latex: ["48 = ? \\times ?"] },
  { kat: "k05", text: "75 ist nicht durch 13 teilbar, also auch 75 nicht.", ohneFormel: true },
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
  { kat: "k09", text: "Verschiebe 1 << 4 = 16.", latex: ["1 \\mathbin{<<} 4 = 16"] },
  { kat: "k09", text: "13 = 1101₂", latex: ["13=1101_2"] },
  /* k10 Endliche Körper */
  { kat: "k10", text: "Berechne (x² + x)·(x² + 1) + x.", latex: ["(x^2+x)\\cdot(x^2+1)+x"] },
  { kat: "k10", text: "Berechne (x^3+x^2+x) + (1).", latex: ["(x^3+x^2+x)+(1)"] },
  { kat: "k10", text: "Rechne in F₂.", latex: [["\\mathrm{F}_2", "\\text{F}_2", "F_2"]] },
  { kat: "k10", text: "Ist x^3+x^2+x+1 (1101) irreduzibel über F₂?", latex: ["x^{3}+x^{2}+x+1 (1101)", "F_{2}"] },
  { kat: "k10", text: "Gilt p ∤ a?", latex: ["p\\nmid a"] },
  { kat: "k10", text: "Berechne ⌈log₂(n)⌉.", latex: ["\\lceil\\log_2(n)\\rceil"] },
  { kat: "k10", text: "Berechne g^(q−1) ≡ 1 (mod p).", latex: ["g^{q-1}\\equiv 1\\pmod{p}"] },
  { kat: "k10", text: "Berechne 3⁴ mod 5.", latex: ["3^4\\bmod 5"] },
  /* Sätze ohne Formel (Reste) */
  { kat: "allg", text: "Tippe das Ergebnis ein.", ohneFormel: true },
  { kat: "allg", text: "Multipliziere mit 10 und teile durch 2.", ohneFormel: true },
  { kat: "allg", text: "z. B. 25 × 4 = 100.", latex: ["25 \\times 4 = 100"] },
  /* Paket L6 (R1–R9): ein festes Paar je Regel-Beispiel. Alte Paare, die
     Rechnungen als Text erwartet haben, wurden oben auf latex umgestellt
     (R2) — im Bericht benannt. */
  /* R1 Leerzeichen (in den Texten ergänzt, hier die berichtigten Sätze) */
  { kat: "R1", text: "Lösung 21, eindeutig mod 39.", latex: ["\\bmod 39"] },
  { kat: "R1", text: "Chinesischer Restsatz (CRT)", ohneFormel: true },
  { kat: "R1", text: "(Technik 29/124)", ohneFormel: true },
  /* R2 alle Rechnungen, → als \to, Erzwingung nach „Richtig wäre" */
  { kat: "R2", text: "798 × 99", latex: ["798 \\times 99"] },
  { kat: "R2", text: "441 − 90 = 51", latex: ["441 - 90 = 51"] },
  { kat: "R2", text: "8 × 7 + 4", latex: ["8 \\times 7 + 4"] },
  { kat: "R2", text: "n = 5", latex: ["n = 5"] },
  { kat: "R2", text: "×99 = ×100", latex: ["\\times 99 = \\times 100"] },
  { kat: "R2", text: "12 → 13", latex: ["12 \\to 13"] },
  { kat: "R2", text: "Technik 38", ohneFormel: true },
  { kat: "R2", text: "Grad-m-Polynom", ohneFormel: true },
  { kat: "R2", text: "Richtig wäre: 51", erzwungen: true, latex: ["51"] },
  { kat: "R2", text: "Richtig wäre: 18 R 1", erzwungen: true, latex: ["18 \\text{R} 1"] },
  { kat: "R2", text: "Richtig wäre: Ja", erzwungen: true, ohneFormel: true },

  /* M1: ⌊⌋/⌈⌉ als Klammerpaare (auch um Brüche), << >> ein Operator,
     AND/OR/XOR/NOT mit Abstand, φ( immer Formel, | zwischen Wörtern Text. */
  { kat: "M1", text: "⌊61/4⌋", latex: ["\\left\\lfloor \\dfrac{61}{4} \\right\\rfloor"] },
  { kat: "M1", text: "⌈√10⌉", latex: ["\\left\\lceil \\sqrt{10} \\right\\rceil"] },
  { kat: "M1", text: "1 << 4 = 16", latex: ["1 \\mathbin{<<} 4 = 16"], htmlEnthalt: "mbin" },
  { kat: "M1", text: "x >> 2", latex: ["x \\mathbin{>>} 2"] },
  { kat: "M1", text: "n AND (2^k − 1) = n mod 2^k",
    latex: ["n \\mathbin{\\mathrm{AND}} (2^{k} - 1) = n \\bmod 2^{k}"] },
  { kat: "M1", text: "φ(15)?", latex: ["\\varphi(15)"] },
  { kat: "M1", text: "P(krank | positiv)", ohneFormel: true },
  /* R3 Brüche einheitlich stapeln */
  { kat: "R3", text: "1/5 und 3/8", latex: ["\\dfrac{1}{5}", "\\dfrac{3}{8}"] },
  { kat: "R3", text: "p/q", latex: ["\\dfrac{p}{q}"] },
  { kat: "R3", text: "0,125 / 0,5", latex: ["\\dfrac{0{,}125}{0{,}5}"] },
  { kat: "R3", text: "a·b / ggT(a, b)", latex: ["\\dfrac{a\\cdot b}{\\operatorname{ggT}(a, b)}"] },
  { kat: "R3", text: "P(A∩B) / P(B)", latex: ["\\dfrac{P(A\\cap B)}{P(B)}"] },
  { kat: "R3", text: "2^8 / 2^1", latex: ["\\dfrac{2^{8}}{2^{1}}"] },
  { kat: "R3", text: "123/3 = 120/3 + 3 / 3", latex: ["\\dfrac{123}{3} = \\dfrac{120}{3} + \\dfrac{3}{3}"] },
  /* R4 Verweise bleiben Text */
  { kat: "R4", text: "Große Zahl mod 3/9/11", ohneFormel: true },
  { kat: "R4", text: "über F₃/F₅ gilt 1+1=2", latex: ["1+1=2"] },
  { kat: "R4", text: "00/25/50/75 → teilbar", ohneFormel: true },
  /* R5 Dezimalzahlen: ggT-Kommas, 20.000 ist eine Zahl */
  { kat: "R5", text: "ggT(84, 126) = 42", latex: ["\\operatorname{ggT}(84, 126) = 42"] },
  { kat: "R5", text: "ggT(30, 12)", latex: ["\\operatorname{ggT}(30, 12)"] },
  { kat: "R5", text: "20.000 / 4", latex: ["\\dfrac{20.000}{4}"] },
  /* R6 zerschnittene Wörter */
  { kat: "R6", text: "für n = p·q", latex: ["n = p\\cdot q"] },
  /* R7 Klammern nur mit Gegenklammer, \mid, GF(2^m) */
  { kat: "R7", text: "(Tipp: 6 ≡ −1)", latex: ["6 \\equiv -1"] },
  { kat: "R7", text: "P(A|B)", latex: ["P(A\\mid B)"] },
  { kat: "R7", text: "GF(2^m)", latex: ["\\mathrm{GF}(2^{m})"] },
  /* R8 mod nur mit Zahl/Variable dahinter */
  { kat: "R8", text: "nach jedem Schritt mod reduzieren", ohneFormel: true },
  /* R9 Indizes r₁ m₂ */
  { kat: "R9", text: "x = r₁ + m₁·((r₂ − r₁)·m₁⁻¹ mod m₂)",
    latex: ["x = r_{1} + m_{1}\\cdot ((r_{2} - r_{1})\\cdot m_{1}^{-1} \\bmod m_{2})"] },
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

  /* Durchsicht-Liste (L6, AUFTRAG): „Text | Stücke" für alle Lexikon-Texte
     und je Technik 3 Aufgaben (Stufe 1) — zum Durchsehen auf falsche
     Bedeutung, fehlende Leerzeichen und nicht umgewandelte Rechnungen.
     Aufruf: node tools/test-formel.js --stuecke  (Ausgabe: STUECKE_AUS). */
  if (process.argv.includes("--stuecke")) {
    const zeilen = [];
    for (const kat of (kats || [])) {
      for (const t of (kat.techniken || [])) {
        const felder = [];
        if (t.titel != null && t.titel !== "") felder.push(["titel", String(t.titel)]);
        if (typeof t.html === "string" && t.html !== "") felder.push(["inhalt", streifeTags(t.html)]);
        for (let k = 0; k < 3; k++) {
          let a = null;
          try { a = t.gen(1); } catch (_) { continue; }
          if (!a) continue;
          if (a.frage) felder.push(["frage", String(a.frage)]);
          if (a.weg) felder.push(["weg", streifeTags(a.weg)]);
        }
        for (const [herkunft, text] of felder) {
          const st = FORMEL ? FORMEL.teile(text) : [];
          const stListe = st.map((s) =>
            (s.formel ? "F" : "T") + "[" + s.text.replace(/\s+/g, " ") + "]").join(" ");
          zeilen.push(`${kat.id || "?"} ${t.nr ?? "?"} ${herkunft} | ${String(text).replace(/\s+/g, " ")} | ${stListe}`);
        }
      }
    }
    const ziel = process.env.STUECKE_AUS || path.join(require("os").tmpdir(), "stuecke-liste.txt");
    fs.writeFileSync(ziel, zeilen.join("\r\n"), "utf8");
    console.log(`Stück-Liste: ${zeilen.length} Zeilen → ${ziel}`);
    return { fehler: [], anzahl: zeilen.length, dauerSek: (Date.now() - t0) / 1000 };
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
    const reste = restZeichenAusserhalbKatex(out, verweisImText(text));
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
    phaseF(text, out, ctx, false);
    return out;
  }

  /* ---------- Phase F: Stücke + Scans (L6, AUFTRAG-Tests 1–5) ---------- */
  function phaseF(text, out, ctx, erzw) {
    if (!FORMEL || typeof FORMEL.teile !== "function") { f(`[teile] FORMEL.teile fehlt — ${ctx}`); return; }
    /* Pass-Through \( … \) ganz umschlossen: anderer Weg, hier nicht prüfbar. */
    const g = String(text).replace(/\s+/g, " ").trim();
    if (/^\\\(\s/.test(g) && /\s\\\)$/.test(g)) return;
    let stuecke;
    try { stuecke = FORMEL.teile(text, !!erzw); } catch (e) {
      f(`[teile-Absturz] ${ctx} — ${e.message}`); return;
    }
    if (!Array.isArray(stuecke) || stuecke.length === 0) { f(`[teile] keine Stücke — ${ctx}`); return; }
    /* Prüfung 1: Alle Stücke hintereinander ergeben genau den Text. */
    let join = "";
    for (const s of stuecke) {
      if (typeof s.text !== "string" || typeof s.formel !== "boolean") {
        f(`[teile] Stück ohne text/formel — ${ctx}`); return;
      }
      join += s.text;
    }
    if (join !== text) f(`[Stücke] ${ctx} — Konkatenation weicht ab`);
    /* Prüfungen 2, 3, 4 und 5b, Stück für Stück. */
    for (let i = 0; i < stuecke.length; i++) {
      const s = stuecke[i];
      if (s.formel) {
        if (i > 0 && stuecke[i - 1].formel) f(`[Stücke] ${ctx} — zwei Formel-Stücke direkt hintereinander`);
        const bilanz = klammerBilanz(s.text);
        if (bilanz) f(`[Klammern] ${ctx} — ${bilanz} in Formel "${s.text.slice(0, 60)}"`);
        if (i > 0 && !stuecke[i - 1].formel && /[\p{L}]$/u.test(stuecke[i - 1].text)) {
          f(`[Grenze] ${ctx} — Buchstabe „${stuecke[i - 1].text.slice(-1)}" direkt vor Formel "${s.text.slice(0, 24)}"`);
        }
        if (i + 1 < stuecke.length && !stuecke[i + 1].formel && /^[\p{L}]/u.test(stuecke[i + 1].text)) {
          f(`[Grenze] ${ctx} — Buchstabe „${stuecke[i + 1].text.slice(0, 1)}" direkt nach Formel "${s.text.slice(-24)}"`);
        }
      } else {
        for (const treffer of rechnungenImProsa(s.text)) {
          f(`[Rechnung im Text] ${ctx} — "${treffer}"`);
        }
        if (/\bTechnik\s*$/u.test(s.text) && stuecke[i + 1] && stuecke[i + 1].formel) {
          f(`[Technik-Formel] ${ctx} — Formel direkt nach „Technik": "${stuecke[i + 1].text.slice(0, 30)}"`);
        }
      }
    }
    /* Prüfung 1 (HTML-Seite) + 5a: Außerhalb der katex-Spans steht genau
       der Satztext — Stück für Stück; „/" nur in Hochzahlen. */
    if (typeof out !== "string") return;
    const quellen = latexQuellen(out) || [];
    let ann = 0;
    let o = 0;
    for (let i = 0; i < stuecke.length; i++) {
      const s = stuecke[i];
      if (!s.formel) {
        const soll = htmlMask(s.text);
        if (!out.startsWith(soll, o)) {
          f(`[Stücke] ${ctx} — HTML-Text weicht ab: erwartet "${soll.slice(0, 40)}", gefunden "${out.slice(o, o + 40)}"`);
          return;
        }
        o += soll.length;
        continue;
      }
      const davorLeer = i > 0 && !stuecke[i - 1].formel && !/\s$/.test(stuecke[i - 1].text);
      let p = out[o] === " " ? o + 1 : o;  /* von html() eingefügtes Freizeichen */
      if (out.startsWith('<span class="katex">', p)) {
        const ende = spanEnde(out, p);
        if (ende < 0) { f(`[Stücke] ${ctx} — katex-Span unbalanciert`); return; }
        o = ende;
        if (ann < quellen.length) {
          const sv = slashVerstoss(quellen[ann]);
          if (sv) f(`[Schrägstrich] ${ctx} — ${sv} (Quelle "${quellen[ann].slice(0, 60)}")`);
          const stock = stockwerkBilanz(quellen[ann]);
          if (stock) f(`[Klammern] ${ctx} — ${stock} (LaTeX "${quellen[ann].slice(0, 60)}")`);
          ann++;
        }
      } else {
        /* Stück bleibt Text (konv null: original; Render-Fallback: eingeebnet) */
        const original = htmlMask(s.text);
        if (out.startsWith(original, o)) { o += original.length; continue; }
        const geglaettet = htmlMask(s.text.replace(/\s+/g, " ").trim());
        const basis = davorLeer && out[o] === " " ? o + 1 : o;
        if (out.startsWith(geglaettet, basis)) { o = basis + geglaettet.length; continue; }
        f(`[Stücke] ${ctx} — HTML-Text weicht ab: erwartet "${original.slice(0, 40)}", gefunden "${out.slice(o, o + 40)}"`);
        return;
      }
    }
    if (out.length > o) f(`[Stücke] ${ctx} — HTML-Rest hinter den Stücken: "${out.slice(o, o + 40)}"`);
  }

  /* Phase A: feste Paare */
  if (FORMEL) {
    for (const p of PAARE) {
      anzahl++;
      const ctx = `Paar ${p.kat}: "${p.text.length > 70 ? p.text.slice(0, 70) + "…" : p.text}"`;
      spyAufrufe.length = 0;
      let out;
      try { out = FORMEL.html(p.text, !!p.erzwungen); } catch (e) { f(`[Absturz] ${ctx} — ${e.message}`); continue; }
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
      if (p.htmlEnthalt && !out.includes(p.htmlEnthalt)) {
        /* M1: Kanonisierung glättet \mathbin — das sichtbare HTML prüfen. */
        f(`[HTML] ${ctx} — "${p.htmlEnthalt}" fehlt im gerenderten HTML`);
      }
      if (n > 0) {
        const quellen = latexQuellen(out) || [];
        for (const ltx of quellen) {
          const woerter = deutscheWoerterInTextBloecken(ltx);
          if (woerter.length) f(`[Deutsches Wort in Formel] ${ctx} — \\text{${woerter[0]}}`);
        }
      }
      const reste = restZeichenAusserhalbKatex(out, verweisImText(p.text));
      if (reste.length) f(`[Reste] ${ctx} — außerhalb katex-Spans: ${reste.join(" ")}`);
      const v = verlust(p.text, out);
      if (v) f(`[Verlust] ${ctx} — ${v}`);
      if (!p.passDurchlauf && !p.passFehler) phaseF(p.text, out, ctx, !!p.erzwungen);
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

module.exports = { start, stockwerkBilanz };

if (require.main === module) {
  const rep = start(path.resolve(__dirname, ".."));
  rep.fehler.slice(0, 40).forEach((x) => console.log("  " + x));
  if (rep.fehler.length > 40) console.log(`  … und ${rep.fehler.length - 40} weitere`);
  console.log(`Formel-Tests: ${rep.anzahl} — FEHLER: ${rep.fehler.length} (Dauer ${rep.dauerSek.toFixed(1)} s)`);
  process.exit(rep.fehler.length ? 1 : 0);
}
