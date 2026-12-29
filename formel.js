/* formel.js (Paket L2): wandelt normalen Text in HTML mit KaTeX-Formeln.
   Die Generatoren liefern weiter normalen Text; erst die Anzeige ruft
   FORMEL.html(text) bzw. FORMEL.element(el). Ohne katex (global, aus
   vendor/katex/katex.min.js) wird der Text nur HTML-maskiert zurück-
   gegeben — nie eine leere Anzeige, nie ein roter Fehlertext. */

(function () {
  "use strict";

  /* ---------- kleine Helfer ---------- */

  function mask(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function katexDa() {
    return typeof katex !== "undefined" && !!katex &&
      typeof katex.renderToString === "function";
  }

  function renderDirect(tex) {
    try {
      const html = katex.renderToString(tex, {
        throwOnError: false, strict: false,
      });
      if (typeof html === "string" && html.indexOf("katex") !== -1) return html;
    } catch (e) { /* fällt auf den Originaltext zurück */ }
    return null;
  }

  /* Zeichen, die zu einem Formel-Kandidaten gehören dürfen (inkl.
     Variablen-Buchstaben und Freizeichen DAZWISCHEN); deutsche Wörter
     werden im Zerleger herausgeschnitten. */
  const MATH_ZEICHEN = /[0-9A-Za-zφψ?+\-−×·÷*/=<>()[\]{}^_%,²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉√∛≡⌈⌉⌊⌋≤≥≠≈⇔⇒∩∪⊕⊗¬∈∤±∓…]/;

  /* Wörter, die IN Formeln erlaubt sind; alles andere mit 2+ Buchstaben
     trennt den Kandidaten (deutscher Satz bleibt Satz). */
  const MATH_WOERTER = new Set(["mod", "ggT", "kgV", "log", "lim", "max", "min", "ord"]);

  /* Sonderzeichen → LaTeX-Befehle (in Formeln). */
  const ZEICHEN = {
    "×": "\\times ", "·": "\\cdot ", "÷": "\\div ", "−": "-",
    "≤": "\\le ", "≥": "\\ge ", "≠": "\\neq ", "≈": "\\approx ",
    "≡": "\\equiv ", "⇔": "\\Leftrightarrow ", "⇒": "\\Rightarrow ",
    "∩": "\\cap ", "∪": "\\cup ", "⊕": "\\oplus ", "⊗": "\\otimes ",
    "¬": "\\neg ", "∈": "\\in ", "∤": "\\nmid ", "±": "\\pm ",
    "∓": "\\mp ", "⌈": "\\lceil ", "⌉": "\\rceil ",
    "⌊": "\\lfloor ", "⌋": "\\rfloor ", "φ": "\\varphi ", "ψ": "\\psi ",
  };

  /* Unicode-Hoch- und Tiefstellung → Basiszeichen. */
  const HOCH = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5",
    "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
  const TIEF = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5",
    "₆": "6", "₇": "7", "₈": "8", "₉": "9" };

  /* ---------- Zerleger: Text → Stücke ---------- */

  /* Ein Stück: { formel: true/false, text: Stücktext }. Prosa-Stücke
     behalten ihre originalen Leerzeichen; Formel-Stücke sind getrimmt. */

  function balanz(st, i) {
    /* findet die schließende Klammer für st[i]; liefert {ende} oder null */
    const auf = st[i], zu = auf === "(" ? ")" : "]";
    let tiefe = 0;
    for (let j = i; j < st.length; j++) {
      if (st[j] === auf) tiefe++;
      else if (st[j] === zu) { tiefe--; if (tiefe === 0) return { ende: j }; }
    }
    return null;
  }

  /* Läufe an deutschen Wörtern (2+ Buchstaben, nicht in MATH_WOERTER)
     trennen; das Wort selbst bleibt als eigenes Prosa-Stück erhalten.
     Ausnahme: 2-buchstabige Kleinbuchstaben-Wörter IN Klammergruppen
     sind Variablen (np) und bleiben in der Gruppe — nur wenn direkt
     ")" folgt (im Lauf oder `nach`, dem ersten Zeichen nach dem Lauf). */
  function laufZerlegen(lauf, stuecke, nach) {
    let start = 0, i = 0, tiefe = 0;
    const n = lauf.length;
    while (i < n) {
      if (lauf[i] === "(" || lauf[i] === "[") { tiefe++; i++; continue; }
      if (lauf[i] === ")" || lauf[i] === "]") { if (tiefe > 0) tiefe--; i++; continue; }
      const m = /^[A-Za-z]+/.exec(lauf.slice(i));
      if (!m) { i++; continue; }
      const wort = m[0];
      const erlaubt = wort.length === 1 || MATH_WOERTER.has(wort) ||
        (wort.length === 2 && /^[a-z]{2}$/.test(wort) && tiefe > 0 &&
         (lauf[i + 2] === ")" ||
          (lauf[i + 2] === undefined && (nach === ")" || nach === undefined))));
      if (!erlaubt) {
        if (i > start) stuecke.push(lauf.slice(start, i));
        stuecke.push(wort);
        start = i + wort.length;
      }
      i += wort.length;
    }
    if (start < n) stuecke.push(lauf.slice(start));
  }

  /* Math-Zeichen mit Blick auf das nächste Zeichen: ein ASCII-Buchstabe,
     dem ein deutscher Umlaut/ß folgt, gehört zu einem deutschen Wort
     (z. B. „(Näherung") und darf KEINEN Formel-Lauf starten/strecken. */
  function mathZeichen(c, naechster) {
    if (!MATH_ZEICHEN.test(c)) return false;
    if (/[A-Za-z]/.test(c) && /[ÄÖÜäöüß]/.test(naechster || "")) return false;
    return true;
  }

  function zerlege(text) {
    const stuecke = [];
    const n = text.length;
    let i = 0;
    while (i < n) {
      if (mathZeichen(text[i], text[i + 1])) {
        let j = i, letzterMath = i;
        while (j < n) {
          const c = text[j];
          if (mathZeichen(c, text[j + 1])) { j++; letzterMath = j; continue; }
          if (c === " " && j + 1 < n && mathZeichen(text[j + 1], text[j + 2])) {
            j += 2; letzterMath = j; continue;
          }
          break;
        }
        laufZerlegen(text.slice(i, letzterMath), stuecke, text[letzterMath]);
        i = letzterMath;
      } else {
        let j = i;
        while (j < n && !mathZeichen(text[j], text[j + 1])) j++;
        stuecke.push(text.slice(i, j));
        i = j;
      }
    }
    return stuecke
      .filter((st) => st !== "")
      .flatMap((st) => {
        /* Satz-Fragezeichen am Stück-Ende gehört zum Satz — außer es
           ist Exponent-Platzhalter (x^?) */
        let teile;
        if (/\?$/.test(st) && !/\^$/.test(st.slice(0, -1))) {
          const kopf = st.slice(0, -1);
          teile = [];
          if (kopf.trim() !== "") teile.push(kopf);
          teile.push("?");
        } else {
          teile = [st];
        }
        /* Eine öffnende Klammer am Stück-Ende gehört zum nachfolgenden
           deutschen Satz („(Näherung") — nicht in die Formel ziehen. */
        const letzte = teile.length - 1;
        const getr = teile[letzte].trimEnd();
        if (getr.endsWith("(")) {
          const kopf = getr.slice(0, -1);
          const neu = [];
          if (kopf.trim() !== "") neu.push(kopf);
          neu.push("(");
          teile.splice(letzte, 1, ...neu);
        }
        return teile;
      })
      .map((st) => {
        const getrimmt = st.replace(/\s+/g, " ").trim();
        if (getrimmt === "") return { formel: false, text: st };
        return { formel: hatMarker(getrimmt), text: st };
      });
  }

  /* Hat das Stück einen Grund, Formel zu werden? */
  function hatMarker(st) {
    if (/[\^_]/.test(st)) return true;                       /* 2^10, F_2^3 */
    if (/[²³⁰¹⁴⁵⁶⁷⁸⁹⁻]/.test(st)) return true;               /* x², 7⁻¹ */
    if (/[₀₁₂₃₄₅₆₇₈₉]/.test(st)) return true;               /* 1011₂ */
    if (/[√∛≡⌈⌉⌊⌋≤≥≠≈⇔⇒∩∪⊕⊗¬∈∤±∓·]/.test(st)) return true;  /* Wurzel, Rest, Operatoren */
    if (/\bmod\b/.test(st)) return true;                     /* 17 mod 5 */
    if (/\d\s*%/.test(st)) return true;                      /* 15 % */
    if (/\d,\d/.test(st)) return true;                       /* 6,84 (Komma direkt zwischen Ziffern) */
    if (/\d\s*\/\s*[\d(]/.test(st) || /[)]\s*\/\s*[\dA-Za-z(]/.test(st)) return true; /* 15/35, (a − b)/2 */
    if (/[A-Za-z]\(/.test(st) && /φ|ψ|ggT|kgV|log/.test(st)) return true; /* φ(26), ggT(12, 18) */
    return false;
  }

  /* ---------- Konverter: Formel-Stück → LaTeX ---------- */

  /* Charakterweise; `bruch` erlaubt \dfrac (oben ja, in Hochzahlen nein —
     dort bleibt 1/2 schräg). Liefert null bei Unerwartetem → Prosa. */
  function conv(st, bruch) {
    let out = "";
    let i = 0;
    const n = st.length;
    while (i < n) {
      const c = st[i];
      if (c === " ") { out += " "; i++; continue; }
      if (ZEICHEN[c]) { out += ZEICHEN[c]; i++; continue; }
      if (HOCH[c]) {
        let exp = "";
        while (i < n && HOCH[st[i]]) exp += HOCH[st[i++]];
        out += "^{" + exp + "}";
        continue;
      }
      if (TIEF[c]) {
        let ind = "";
        while (i < n && TIEF[st[i]]) ind += TIEF[st[i++]];
        out += "_{" + ind + "}";
        continue;
      }
      if (c === "^" || c === "_") {
        /* " ^ " mit Leerzeichen ist XOR (Bit-Operatoren), kein Exponent;
           auch "^ maske" direkt nach "(" ist XOR. */
        if (c === "^" && (st[i + 1] === " " || i === st.length - 1) &&
            (st[i - 1] === " " || st[i - 1] === "(")) {
          out += "\\oplus "; i++; continue;
        }
        i++;
        let inhalt;
        if (st[i] === "(" || st[i] === "[") {
          const g = balanz(st, i);
          if (!g) return null;
          inhalt = st.slice(i + 1, g.ende);
          i = g.ende + 1;
        } else {
          const m = /^[0-9A-Za-z?]+/.exec(st.slice(i));
          if (m) { inhalt = m[0]; i += m[0].length; }
          else if (/^[φψ]/.test(st.slice(i))) {
            /* 8^φ(91): Funktion samt Klammergruppe als Exponent */
            const m2 = /^[φψ]\s*(\([^()]*\))?/.exec(st.slice(i));
            if (!m2) return null;
            inhalt = m2[0]; i += m2[0].length;
          }
          else return null;
        }
        const inner = conv(inhalt, false);   /* in Hochzahlen bleibt 1/2 schräg */
        if (inner === null) return null;
        out += c + "{" + inner + "}";
        continue;
      }
      if (c === "√" || c === "∛") {
        i++;
        out += c === "∛" ? "\\sqrt[3]{" : "\\sqrt{";
        let inhalt;
        if (st[i] === "(") {
          const g = balanz(st, i);
          if (!g) return null;
          inhalt = st.slice(i + 1, g.ende);
          i = g.ende + 1;
        } else {
          const m = /^[0-9A-Za-z²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]+/.exec(st.slice(i));
          if (!m) return null;
          inhalt = m[0]; i += m[0].length;
        }
        const inner = conv(inhalt, true);   /* Bruch unter der Wurzel stapelt */
        if (inner === null) return null;
        out += inner + "}";
        continue;
      }
      if (bruch && /[0-9(]/.test(c) && !/[0-9.,\/]/.test(st[i - 1] || "")) {
        /* echter Bruch: linker Operand (Zahl oder Klammergruppe) + "/" +
           rechter Operand; mindestens ein Operand ist mehrstellig.
           Nicht mitten in einer Dezimalzahl anfangen (0,125 / 0,25 →
           125 ist kein Zähler) und keine Kette 00/25/50/75 aufreißen
           (rechter Operand direkt vor weiterem "/" → Aufzählung). */
        const l = bruchOperand(st, i);
        if (l) {
          const m = /^\s*\/\s*/.exec(st.slice(l.ende));
          if (m) {
            const r = bruchOperand(st, l.ende + m[0].length);
            if (r && !/^\s*\//.test(st.slice(r.ende)) &&
                (l.operand.length > 1 || r.operand.length > 1) &&
                !/^[A-Za-z]{2,}/.test(l.operand.trim()) &&
                !/^[A-Za-z]{2,}/.test(r.operand.trim())) {
              const ln = conv(l.operand.trim(), false);
              const rn = conv(r.operand.trim(), false);
              if (ln !== null && rn !== null) {
                out += "\\dfrac{" + ln + "}{" + rn + "}";
                i = r.ende;
                continue;
              }
            }
          }
        }
      }
      if (c === "%") { out += "\\%"; i++; continue; }
      if (c === "…") { out += "\\ldots "; i++; continue; }
      if (c === ",") {
        if (/\d/.test(out.slice(-1)) && i + 1 < n && /\d/.test(st[i + 1])) {
          out += "{,}"; i++; continue;
        }
        out += ","; i++; continue;
      }
      if (c === "(") {
        const pm = /^\(\s*mod\s+([^)]+)\)/.exec(st.slice(i));
        if (pm) {
          const inner = conv(pm[1].trim(), true);
          if (inner === null) return null;
          out += "\\pmod{" + inner + "}";
          i += pm[0].length;
          continue;
        }
        out += "("; i++; continue;
      }
      if (/[A-Za-z]/.test(c)) {
        const m = /^[A-Za-z]+/.exec(st.slice(i));
        const wort = m[0];
        if (wort === "mod") { out += "\\bmod "; i += 3; continue; }
        if (wort === "ggT" || wort === "kgV" || wort === "ord") {
          out += "\\operatorname{" + wort + "}"; i += wort.length; continue;
        }
        if (wort === "log") { out += "\\log "; i += 3; continue; }
        if (wort === "min" || wort === "max" || wort === "lim") {
          out += "\\" + wort + " "; i += wort.length; continue;
        }
        if (wort.length <= 2) { out += wort; i += wort.length; continue; }
        return null;   /* deutsches Wort im Formel-Stück → lieber gar nicht */
      }
      if (/[0-9]/.test(c)) {
        const m = /^[0-9]+/.exec(st.slice(i));
        out += m[0]; i += m[0].length; continue;
      }
      out += c; i++;   /* = < > ( ) [ ] { } und Übliches durchreichen */
    }
    return out.replace(/\s+/g, " ").trim();
  }

  /* Operand für einen Bruch: Zahl-Zug oder Klammergruppe ab Position i.
     Klammergruppen werden ohne die äußeren Klammern geliefert
     ((a − b)/2 → Zähler a − b). */
  function bruchOperand(st, i) {
    if (st[i] === "(") {
      const g = balanz(st, i);
      if (!g) return null;
      return { operand: st.slice(i + 1, g.ende), ende: g.ende + 1 };
    }
    const m = /^[0-9]+/.exec(st.slice(i));
    if (!m) return null;
    return { operand: m[0], ende: i + m[0].length };
  }

  /* Ein Formel-Stück → katex-HTML oder null (dann bleibt es Text). */
  function stueckFormel(st) {
    const getrimmt = st.replace(/\s+/g, " ").trim();
    /* Pass-Through (Orchestrator-Regel): \( ... \) ganz umschlossen. */
    if (/^\\\(\s/.test(getrimmt) && /\s\\\)$/.test(getrimmt)) {
      const tex = getrimmt.slice(2, getrimmt.length - 2).trim();
      return renderDirect(tex) || mask(getrimmt);
    }
    if (!hatMarker(getrimmt)) return null;
    const tex = conv(getrimmt, true);
    if (tex === null || tex === "") return null;
    return renderDirect(tex) || mask(getrimmt);
  }

  /* ---------- Öffentliche Funktionen ---------- */

  /* Reiner Text (Frage, Lösung, schritte, weg, Titel) → HTML-String.
     Immer ein String, nie null. */
  function html(text) {
    const s = text == null ? "" : String(text);
    if (!katexDa()) return mask(s);
    const getrimmt = s.replace(/\s+/g, " ").trim();
    /* Pass-Through: der GANZE Text ist \( ... \) — eine einzige Formel. */
    if (/^\\\(\s/.test(getrimmt) && /\s\\\)$/.test(getrimmt)) {
      return stueckFormel(getrimmt) || mask(s);
    }
    const teile = [];
    for (const st of zerlege(s)) {
      if (!st.formel) { teile.push(mask(st.text)); continue; }
      const f = stueckFormel(st.text);
      if (f === null) { teile.push(mask(st.text)); continue; }
      /* Ein Leerzeichen zwischen Satz und Formel, wenn keins da ist. */
      let letzter = teile.length ? teile[teile.length - 1] : "";
      if (letzter !== "" && !/\s$/.test(letzter)) teile.push(" ");
      teile.push(f);
      continue;
    }
    return teile.join("");
  }

  /* Fertiges HTML (html-Felder): wandelt Textknoten in-place; Tags wie
     <b> und <p> bleiben in Ruhe. In Node ohne DOM tut sie nichts. */
  function element(el) {
    if (!el || typeof document === "undefined" || !document.createTreeWalker) return;
    if (el.nodeType === 3) {   /* einzelner Textknoten direkt */
      ersetzeTextknoten(el);
      return;
    }
    const w = document.createTreeWalker(el, 4 /* SHOW_TEXT */);
    const knoten = [];
    let k = w.nextNode();
    while (k) { knoten.push(k); k = w.nextNode(); }
    for (const k2 of knoten) ersetzeTextknoten(k2);
  }

  function ersetzeTextknoten(knoten) {
    const s = knoten.nodeValue;
    if (!s || !/\S/.test(s)) return;
    if (!katexDa()) return;
    if (s.indexOf("katex") !== -1) return;   /* schon gerendert */
    const frag = document.createDocumentFragment();
    let geaendert = false;
    for (const st of zerlege(s)) {
      if (!st.formel) { frag.appendChild(document.createTextNode(st.text)); continue; }
      const f = stueckFormel(st.text);
      if (f === null) { frag.appendChild(document.createTextNode(st.text)); continue; }
      const span = document.createElement("span");
      span.innerHTML = f;
      frag.appendChild(span);
      geaendert = true;
    }
    if (geaendert && knoten.parentNode) {
      knoten.parentNode.replaceChild(frag, knoten);
    }
  }

  const FORMEL = { html: html, element: element };

  globalThis.FORMEL = FORMEL;
  if (typeof module !== "undefined" && module.exports) module.exports = FORMEL;
})();
