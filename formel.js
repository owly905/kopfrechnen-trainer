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

  /* ---------- Tokenizer (Paket L6) ---------- */

  /* Text wird erst in Zeichen-Gruppen geteilt: Wörter (Umlaute und ß
     gehören dazu), Zahlen (auch 20.000 und 6,84), Hoch/Tief-Zeichen,
     Rechenzeichen, Klammern, Satzzeichen, Freizeichen. Aus den Gruppen
     baut teile() die Formeln — Wörter und Satzzeichen beenden sie. */
  const TOKEN = /(\s+)|([\p{L}]+)|(\d+(?:\.\d{3})*(?:,\d+)?)|([²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉])|([+−×·÷*/=<>≤≥≠≈≡⇔⇒∩∪⊕⊗¬∈∤±∓^_√∛⌈⌉⌊⌋→%…|])|([()[\]{}])|([.,;:!?„“«»"'"–—§°])|([\s\S])/gu;

  function tokenisiere(text) {
    const tokens = [];
    for (const m of text.matchAll(TOKEN)) {
      const typ = m[1] !== undefined ? "space"
        : m[2] !== undefined ? "wort"
        : m[3] !== undefined ? "zahl"
        : m[4] !== undefined ? "hochtief"
        : m[5] !== undefined ? "math"
        : m[6] !== undefined ? "klammer"
        : m[7] !== undefined ? "punkt" : "sonst";
      tokens.push({ typ, text: m[0] });
    }
    return tokens;
  }

  /* Wörter, die IN Formeln erlaubt sind; alles andere mit 2+ Buchstaben
     trennt den Kandidaten (deutscher Satz bleibt Satz). */
  const MATH_WOERTER = new Set(["mod", "ggT", "kgV", "log", "lim", "max", "min", "ord", "GF", "Grad",
    "AND", "OR", "NOT", "XOR"]);

  /* Sonderzeichen → LaTeX-Befehle (in Formeln). */
  const ZEICHEN = {
    "×": "\\times ", "·": "\\cdot ", "÷": "\\div ", "−": "-",
    "≤": "\\le ", "≥": "\\ge ", "≠": "\\neq ", "≈": "\\approx ",
    "≡": "\\equiv ", "⇔": "\\Leftrightarrow ", "⇒": "\\Rightarrow ",
    "∩": "\\cap ", "∪": "\\cup ", "⊕": "\\oplus ", "⊗": "\\otimes ",
    "¬": "\\neg ", "∈": "\\in ", "∤": "\\nmid ", "±": "\\pm ",
    "∓": "\\mp ", "⌈": "\\lceil ", "⌉": "\\rceil ",
    "⌊": "\\lfloor ", "⌋": "\\rfloor ", "φ": "\\varphi ", "ψ": "\\psi ",
    "→": "\\to ", "|": "\\mid ",
    "<": "\\lt ", ">": "\\gt ",
  };

  /* Unicode-Hoch- und Tiefstellung → Basiszeichen. */
  const HOCH = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5",
    "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
  const TIEF = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5",
    "₆": "6", "₇": "7", "₈": "8", "₉": "9" };

  /* ---------- Zerleger: Text → Stücke ---------- */

  /* Ein Stück: { formel: true/false, text, plan? }. Prosa-Stücke
     behalten ihre originalen Leerzeichen; Formel-Stücke haben keine
     Freizeichen am Rand (die gehören zum Satz). plan ist die Bruch-
     Analyse des Stücks (nur bei Formel-Stücken). */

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

  /* Rechen-/Vergleichszeichen, die einen Bruch-Operanden beenden
     (Multiplikation ·× bindet, alles andere trennt). */
  const LEVEL1 = new Set(["+", "−", "=", "<", ">", "≤", "≥", "≠", "≈",
    "≡", "⇒", "⇔", "→", "∩", "∪", "⊕", "⊗", "¬", "∈", "∤", "±", "∓",
    "%", "…", "|"]);

  /* Token, die innerhalb eines Bruch-Operanden weiterlaufen dürfen.
     ⌊⌋/⌈⌉ (M1) nie: sie sind Klammerpaare, kein Operandenteil. */
  function operandToken(t) {
    if (t.typ === "zahl" || t.typ === "hochtief") return true;
    if (t.typ === "punkt") return t.text === "?";   /* 1/? — Unbekannter */
    if (t.typ === "wort") return t.text.length === 1 || MATH_WOERTER.has(t.text);
    if (t.typ === "math") return !LEVEL1.has(t.text) && !"⌊⌋⌈⌉".includes(t.text);
    return false;
  }

  /* Bruch-Plan: Zähler/Nenner für den „/" an Lauf-Position si (L6 R3/R4).
     Liefert {ls, le, rs, re} (Zeichenpositionen im Lauf) oder null, wenn
     kein echter Bruch vorliegt: Kette (3/9/11, 00/25/50/75), Hoch-/Tief-
     Zeichen in den Operanden (F₃/F₅), leerer Operand. */
  function bruchOperanden(tokens, base, laufLaenge, si, von, match, plan) {
    const L = laufLaenge;
    const at = (k) => tokens[base + k];
    const klammerAuf = (t) => t.typ === "klammer" && "([{".includes(t.text);
    const klammerZu = (t) => t.typ === "klammer" && ")]}".includes(t.text);
    /* Gehört Token j schon zu einem GEFUNDENEN Bruch? (6/18 × 15/8: der
       Zähler des zweiten „/" darf nicht durch das × in die 18 laufen.) */
    const ueberlappt = (j) => {
      if (!plan || plan.size === 0 || j < 0 || j >= L) return false;
      const a = von[j], b = von[j + 1];
      for (const pl of plan.values()) {
        if (a < pl.re && b > pl.ls) return true;
      }
      return false;
    };
    /* Zähler: rückwärts bis Operator-/Rand-Grenze; eine „)“ öffnet
       rückwärts ihre ganze Gruppe (P(A∩B) / P(B) → Zähler P(A∩B)). */
    let j = si - 1;
    let gruppeEnde = -1;
    while (j >= 0) {
      const t = at(j);
      if (t.typ === "space") { j--; continue; }
      if (klammerZu(t)) {
        const m = match[base + j];
        if (m >= base && m - base < L) {
          if (gruppeEnde < 0) gruppeEnde = j;
          j = m - base;
          continue;
        }
      }
      break;
    }
    if (j < 0) return null;
    if (!operandToken(at(j)) && !klammerAuf(at(j))) return null;
    let ls, le;
    if (gruppeEnde >= 0) { ls = j; le = gruppeEnde + 1; }
    else { ls = j; le = j + 1; }
    for (;;) {
      const t = ls > 0 ? at(ls - 1) : null;
      if (!t) break;
      if (t.typ === "space") {
        let k = ls - 2;
        while (k >= 0 && at(k).typ === "space") k--;
        if (k >= 0 && operandToken(at(k)) && !ueberlappt(k)) { ls = k + 1; continue; }
        break;
      }
      if (t.typ === "math" && t.text === "/") break;
      if (operandToken(t)) {
        if (ueberlappt(ls - 1)) break;
        /* Malzeichen: dahinter darf kein anderer Bruch-Operand stehen,
           sonst würde 6/18 × 15/8 den Zähler „× 18" bekommen. */
        if (t.text === "·" || t.text === "×") {
          let q = ls - 2;
          while (q >= 0 && at(q).typ === "space") q--;
          if (q >= 0 && ueberlappt(q)) {
            /* Zähler beginnt erst hinter dem Malzeichen (ohne Leerraum) —
               sonst stand die Ziffer doppelt: \times 15\dfrac{15}{8}. */
            let r = ls;
            while (r < L && at(r).typ === "space") r++;
            ls = r;
            break;
          }
        }
        ls--; continue;
      }
      if (klammerZu(t)) {
        const m = match[base + ls - 1];
        if (m >= base && m - base < L) { ls = m - base; continue; }
        break;
      }
      break;
    }
    /* Nenner: vorwärts; „(“ nimmt ihre ganze Gruppe. */
    let rj = si + 1;
    while (rj < L && at(rj).typ === "space") rj++;
    if (rj < L && at(rj).typ === "math" && at(rj).text === "−" && rj + 1 < L &&
        (operandToken(at(rj + 1)) || klammerAuf(at(rj + 1)))) rj++;
    if (rj >= L) return null;
    let rs, re;
    if (klammerAuf(at(rj))) {
      const m = match[base + rj];
      if (!(m >= base && m - base < L)) return null;
      rs = rj; re = m - base + 1;
    } else if (!operandToken(at(rj))) {
      return null;
    } else {
      rs = rj; re = rs + 1;
      for (;;) {
        const t = re < L ? at(re) : null;
        if (!t) break;
        if (t.typ === "space") {
          let k = re + 1;
          while (k < L && at(k).typ === "space") k++;
          if (k < L && operandToken(at(k))) { re = k; continue; }
          break;
        }
        if (t.typ === "math" && t.text === "/") break;
        if (t.typ === "math" && (t.text === "·" || t.text === "×")) break;
        if (operandToken(t)) { re++; continue; }
        if (klammerAuf(t)) {
          const m = match[base + re];
          if (m >= base && m - base < L) { re = m - base + 1; continue; }
          break;
        }
        break;
      }
    }
    /* Kette? Rechter Operand endet direkt vor dem nächsten „/" oder der
       Zähler beginnt direkt nach einem. */
    if (re < L && at(re).typ === "math" && at(re).text === "/") return null;
    if (ls > 0 && at(ls - 1).typ === "math" && at(ls - 1).text === "/") return null;
    /* Verweise wie F₃/F₅ bleiben Text (R4): BEIDE Operanden sind genau
       ein Buchstabe mit Hoch-/Tief-Zeichen dahinter. Echte Größen wie
       (2²·3·7)/(2·3²·7) oder d²/(8a³) bleiben Brüche. */
    const verweisOperand = (a, b) => {
      if (b - a < 2) return false;
      if (!(at(a).typ === "wort" && at(a).text.length === 1)) return false;
      for (let k = a + 1; k < b; k++) if (at(k).typ !== "hochtief") return false;
      return true;
    };
    if (verweisOperand(ls, le) && verweisOperand(rs, re)) return null;
    return { ls: von[ls], le: von[le], rs: von[rs], re: von[re] };
  }

  /* Hat der Lauf einen Grund, Formel zu werden? (L6 R2: jede Folge mit
     Rechen- oder Vergleichszeichen; dazu Hoch-/Tiefstellung, Wurzeln,
     mod, %, Dezimalzahlen, echte Brüche, Funktionen, Indizes, →). */
  function laufMarker(t, erzwingen, hatSlash, alleBruch) {
    const s = t.trim();
    if (s === "") return false;
    if (s === "|") return false;   /* M1: | zwischen Wörtern bleibt Text (P(krank | positiv)) */
    if (hatSlash) return alleBruch;   /* „/" nur als echter Bruch (R4) */
    if (erzwingen && /[\d\p{L}]/u.test(s)) return true;
    if (/[\^_]/.test(s)) return true;
    if (/[²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/.test(s)) return true;
    if (/[√∛≡⌈⌉⌊⌋≤≥≠≈⇔⇒∩∪⊕⊗¬∈∤±∓·×÷|+−=<>]/.test(s)) return true;
    if (/→/.test(s)) return true;
    if (/\bmod\b/.test(s)) return true;
    if (/\d\s*%/.test(s)) return true;
    if (/\d,\d/.test(s)) return true;
    if (/[A-Za-zφψ]\(/.test(s)) return true;    /* φ(, ggT(, P( … (M1: Funktionen immer Formel) */
    if (/[A-Za-z]\d/.test(s)) return true;    /* r1, m2 (R9) */
    return false;
  }

  function zerlege(text, erzwingen) {
    const tokens = tokenisiere(text);
    const n = tokens.length;
    const stuecke = [];

    /* Klammer-Spiegel: match[i] = Token-Index der Gegenklammer oder -1 */
    const match = new Array(n).fill(-1);
    const stapel = [];
    for (let i = 0; i < n; i++) {
      if (tokens[i].typ !== "klammer") continue;
      if ("([{".includes(tokens[i].text)) stapel.push(i);
      else {
        const j = stapel[stapel.length - 1];
        if (j !== undefined &&
            "([{".indexOf(tokens[j].text) === ")]}".indexOf(tokens[i].text)) {
          match[j] = i; match[i] = j; stapel.pop();
        }
      }
    }

    /* Tiefe der offenen Klammern vor jedem Token (für , ; als Argument-
       Trenner innerhalb von Klammergruppen). */
    const tiefeVor = new Array(n).fill(0);
    { let t0 = 0;
      for (let i = 0; i < n; i++) {
        tiefeVor[i] = t0;
        const tx = tokens[i].typ === "klammer" ? tokens[i].text : null;
        if (tx === "(" || tx === "[" || tx === "{") t0++;
        else if ((tx === ")" || tx === "]" || tx === "}") && t0 > 0) t0--;
      }
    }

    /* cf: darf das Token Teil einer Formel sein? */
    const cf = new Array(n).fill(false);
    for (let i = 0; i < n; i++) {
      const t = tokens[i];
      if (t.typ === "zahl" || t.typ === "hochtief") cf[i] = true;
      else if (t.typ === "math") cf[i] = t.text !== "→";
      else if (t.typ === "wort") {
        cf[i] = t.text.length === 1 || MATH_WOERTER.has(t.text) ||
          /^[A-F]{2}$/.test(t.text) ||   /* Hex-Ketten wie EA, FF, BB */
          (t.text.length === 2 && /^[a-z]{2}$/.test(t.text) && tiefeVor[i] > 0 &&
           tokens[i + 1] !== undefined && tokens[i + 1].typ === "klammer" &&
           tokens[i + 1].text === ")");
      } else if (t.typ === "punkt") {
        if ((t.text === "," || t.text === ";") && tiefeVor[i] > 0) cf[i] = true;
        else if (t.text === "?") {
          let p = i - 1;
          while (p >= 0 && tokens[p].typ === "space") p--;
          if (p >= 0 && tokens[p].typ === "math") cf[i] = true;
        }
      }
      /* space, sonst, Klammern: unten */
    }
    /* Klammerpaare: nur wenn der Inhalt dazwischen rein formeltauglich
       ist, kommen beide Klammern in die Formel (R7). Innere Paare zuerst
       (kleinste Spannen zuerst). */
    const paare = [];
    for (let i = 0; i < n; i++) if (match[i] > i) paare.push([i, match[i]]);
    paare.sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]));
    for (const [a, b] of paare) {
      let rein = true;
      for (let j = a + 1; j < b; j++) {
        if (tokens[j].typ !== "space" && !cf[j]) { rein = false; break; }
      }
      if (rein) { cf[a] = true; cf[b] = true; }
    }
    /* → nur zwischen Formel-Fähigem (R2) */
    for (let i = 0; i < n; i++) {
      if (tokens[i].typ === "math" && tokens[i].text === "→") {
        let v = i - 1; while (v >= 0 && tokens[v].typ === "space") v--;
        let w = i + 1; while (w < n && tokens[w].typ === "space") w++;
        cf[i] = v >= 0 && w < n && cf[v] && cf[w];
      }
    }
    /* R8: „mod" ist nur mit Zahl oder Variable dahinter formeltauglich
       (nach der Klammer-Markierung, damit „mod (n)" geht). */
    for (let i = 0; i < n; i++) {
      if (tokens[i].typ === "wort" && tokens[i].text === "mod") {
        let k = i + 1;
        while (k < n && tokens[k].typ === "space") k++;
        cf[i] = k < n && cf[k];
      }
    }

    /* Läufe bauen: maximale Folgen aus cf-Tokens; Freizeichen gehören nur
       INNERHALB dazu (am Rand zum Satz). */
    let prosa = "";
    let technikSperre = false;
    let i = 0;
    while (i < n) {
      if (!cf[i]) {
        const t = tokens[i];
        if (t.typ === "wort") {
          if (t.text === "Technik") technikSperre = true;
          else if (t.text.length >= 2) technikSperre = false;
        } else if (t.typ === "punkt") technikSperre = false;
        prosa += t.text;
        i++;
        continue;
      }
      let ende = i + 1;
      while (ende < n) {
        if (cf[ende]) { ende++; continue; }
        if (tokens[ende].typ === "space") {
          let k = ende;
          while (k < n && tokens[k].typ === "space") k++;
          if (k < n && cf[k]) { ende = k; continue; }
        }
        break;
      }
      /* Bruch-Plan für den Lauf (nur wenn ein „/" drin ist) */
      const lauf = tokens.slice(i, ende);
      const plan = new Map();
      let alleBruch = true;
      let hatSlash = false;
      if (lauf.some((t) => t.typ === "math" && t.text === "/")) {
        const von = new Array(lauf.length + 1);
        { let pos = 0;
          for (let k = 0; k <= lauf.length; k++) {
            von[k] = pos;
            if (k < lauf.length) pos += lauf[k].text.length;
          }
        }
        /* „/" in Hoch-/Tief-Klammern (^ ( … ), _ ( … )) bleibt schräg
           (R3) und zählt nicht als Bruch-Kandidat. */
        const hochBereiche = [];
        for (let k = 0; k + 1 < lauf.length; k++) {
          if (!(lauf[k].typ === "math" &&
                (lauf[k].text === "^" || lauf[k].text === "_"))) continue;
          if (lauf[k + 1].typ !== "klammer" ||
              !"([{".includes(lauf[k + 1].text)) continue;
          const m = match[i + k + 1];
          if (m >= i && m - i < lauf.length) {
            hochBereiche.push([k + 1, m - i]);
          }
        }
        const inHoch = (k) =>
          hochBereiche.some(([a, b]) => k > a && k < b);
        for (let k = 0; k < lauf.length; k++) {
          if (!(lauf[k].typ === "math" && lauf[k].text === "/")) continue;
          hatSlash = true;
          if (inHoch(k)) continue;
          const f = bruchOperanden(tokens, i, lauf.length, k, von, match, plan);
          if (f) plan.set(von[k], f); else alleBruch = false;
        }
      }
      const laufText = lauf.map((t) => t.text).join("");
      const gesperrt = technikSperre;   /* nach „Technik" kein Bruch (R4) */
      technikSperre = false;
      if (!gesperrt && laufMarker(laufText, erzwingen, hatSlash, alleBruch)) {
        if (prosa !== "") { stuecke.push({ formel: false, text: prosa }); prosa = ""; }
        stuecke.push({ formel: true, text: laufText, plan });
      } else {
        prosa += laufText;
      }
      i = ende;
    }
    if (prosa !== "") stuecke.push({ formel: false, text: prosa });
    return stuecke;
  }

  /* ---------- Konverter: Formel-Stück → LaTeX ---------- */

  /* Plan-Kopie ohne den Bruch pl — Operanden dürfen ihn nicht neu zeichnen. */
  function planOhne(plan, pl) {
    const kopie = new Map();
    if (plan) for (const [k, v] of plan) if (v !== pl) kopie.set(k, v);
    return kopie;
  }

  /* Zähler/Nenner eines Bruchs konvertieren; äußere Klammern des
     Operanden ablegen ((a − b)/2 → \dfrac{a − b}{2}). bruch=true, damit
     INNERHALB von Operanden weitere Brüche stapeln (Doppelbrüche);
     der gezeichnete Bruch selbst ist vorher aus dem Plan genommen. */
  function bruchKern(root, von, bis, plan, erzw) {
    let a = von, e = bis;
    const roh = root.slice(a, e);
    if (/^\(/.test(roh) && /\)$/.test(roh)) {
      const g = balanz(roh, 0);
      if (g && g.ende === roh.length - 1) { a += 1; e -= 1; }
    }
    return conv(root.slice(a, e), true, a, plan, root, erzw);
  }

  /* Charakterweise. `bruch` erlaubt \dfrac (oben ja, in Hochzahlen nein —
     dort bleibt 1/2 schräg). plan liefert die Bruch-Operanden (Zeichen-
     positionen im Stück), root ist das ganze Stück, off der Versatz von
     st darin. Liefert null bei Unerwartetem → Prosa. */
  function conv(st, bruch, off, plan, root, erzw) {
    let out = "";
    let i = 0;
    const n = st.length;
    let depth = 0;          /* Klammer-Tiefe innerhalb des Stücks */
    let funkTiefe = -1;     /* Tiefe INNEN in einem ggT(/kgV(-Aufruf */
    let warteFunk = false;  /* gerade ggT/kgV gesehen, „(" erwartet */
    /* fracAnfang: Beginn des Zählers → Bruch-Plan (der ganze Bruch wird
       an der Zähler-Position gezeichnet, nicht erst am „/"). */
    const fracAnfang = new Map();
    if (plan) for (const pl of plan.values()) fracAnfang.set(pl.ls, pl);
    while (i < n) {
      const c = st[i];
      if (c === " " || c === "\n" || c === "\t" || c === "\r") {
        out += " "; i++; continue;
      }
      if (c === "⌊" || c === "⌈") {
        /* M1: ⌊ ⌋ / ⌈ ⌉ sind Klammerpaare wie ( ) — der Inhalt kommt in
           \left/\right, damit Brüche darin die Klammer strecken. Die
           Operanden-Analyse lässt die Zeichen draußen (operandToken). */
        const zu = c === "⌊" ? "⌋" : "⌉";
        let tiefe = 0, j = -1;
        for (let k = i; k < n; k++) {
          if (st[k] === c) tiefe++;
          else if (st[k] === zu) { tiefe--; if (tiefe === 0) { j = k; break; } }
        }
        if (j > i) {
          const innen = conv(st.slice(i + 1, j), bruch, off + i + 1, plan, root, erzw);
          if (innen === null) return null;
          out += (c === "⌊" ? "\\left\\lfloor " : "\\left\\lceil ") + innen +
            (c === "⌊" ? " \\right\\rfloor " : " \\right\\rceil ");
          i = j + 1;
          continue;
        }
      }
      if ((c === "<" || c === ">") && st[i + 1] === c) {
        /* M1: << und >> sind EIN Operator, nicht zwei Vergleiche. */
        out += c === "<" ? "\\mathbin{<<} " : "\\mathbin{>>} ";
        i += 2;
        continue;
      }
      if (bruch && fracAnfang.has(off + i)) {
        const pl = fracAnfang.get(off + i);
        const innen = planOhne(plan, pl);
        const Lz = bruchKern(root, pl.ls, pl.le, innen, erzw);
        const Rn = bruchKern(root, pl.rs, pl.re, innen, erzw);
        if (Lz !== null && Rn !== null && Lz !== "" && Rn !== "") {
          out += "\\dfrac{" + Lz + "}{" + Rn + "}";
          i = pl.re - off;
          continue;
        }
      }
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
        let inhaltStart = i + 1;
        i++;
        let inhalt;
        if (st[i] === "(" || st[i] === "[") {
          const g = balanz(st, i);
          if (!g) return null;
          inhalt = st.slice(i + 1, g.ende);
          inhaltStart = i + 1;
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
        const inner = conv(inhalt, false, off + inhaltStart, plan, root, erzw);
        if (inner === null) return null;
        out += c + "{" + inner + "}";
        continue;
      }
      if (c === "√" || c === "∛") {
        let inhaltStart = i + 1;
        i++;
        out += c === "∛" ? "\\sqrt[3]{" : "\\sqrt{";
        let inhalt;
        if (st[i] === "(") {
          const g = balanz(st, i);
          if (!g) return null;
          inhalt = st.slice(i + 1, g.ende);
          inhaltStart = i + 1;
          i = g.ende + 1;
        } else {
          const m = /^[0-9A-Za-z²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]+/.exec(st.slice(i));
          if (!m) return null;
          inhalt = m[0]; i += m[0].length;
        }
        const inner = conv(inhalt, true, off + inhaltStart, plan, root, erzw);
        if (inner === null) return null;
        out += inner + "}";
        continue;
      }
      if (c === "/") {
        if (bruch && plan && plan.has(off + i)) {
          const pl = plan.get(off + i);
          const innen = planOhne(plan, pl);
          const L = bruchKern(root, pl.ls, pl.le, innen, erzw);
          const R = bruchKern(root, pl.rs, pl.re, innen, erzw);
          if (L !== null && R !== null && L !== "" && R !== "") {
            out += "\\dfrac{" + L + "}{" + R + "}";
            i = pl.re - off;
            continue;
          }
        }
        out += "/"; i++; continue;   /* in Hochzahlen: schräg bleibt */
      }
      if (c === "%") { out += "\\%"; i++; continue; }
      if (c === "…") { out += "\\ldots "; i++; continue; }
      if (c === ",") {
        if (funkTiefe >= 0 && depth >= funkTiefe) { out += ","; i++; continue; }
        if (/\d/.test(out.slice(-1)) && i + 1 < n && /\d/.test(st[i + 1])) {
          out += "{,}"; i++; continue;
        }
        out += ","; i++; continue;
      }
      if (c === "(") {
        const pm = /^\(\s*mod\s+([^)]+)\)/.exec(st.slice(i));
        if (pm) {
          const inner = conv(pm[1].trim(), true, 0, null, null, erzw);
          if (inner === null) return null;
          out += "\\pmod{" + inner + "}";
          i += pm[0].length;
          continue;
        }
        depth++;
        if (warteFunk) { funkTiefe = depth; warteFunk = false; }
        const g = balanz(st, i);
        /* Ein Bruch, der GANZ in Klammern steht, bekommt große Klammern
           (Legendre-Symbol Technik 162): \left(\dfrac{p}{q}\right). */
        if (g && bruch && plan) {
          const inhalt = st.slice(i + 1, g.ende);
          const relSlash = inhalt.indexOf("/");
          if (relSlash >= 0 && inhalt.indexOf("/", relSlash + 1) === -1) {
            const absSlash = off + i + 1 + relSlash;
            if (plan.has(absSlash)) {
              const pl = plan.get(absSlash);
              const innen = planOhne(plan, pl);
              const innenRoh = (root.slice(pl.ls, pl.le) + "/" +
                root.slice(pl.rs, pl.re)).replace(/\s+/g, "");
              if (innenRoh === inhalt.replace(/\s+/g, "")) {
                const L = bruchKern(root, pl.ls, pl.le, innen, erzw);
                const R = bruchKern(root, pl.rs, pl.re, innen, erzw);
                if (L !== null && R !== null && L !== "" && R !== "") {
                  out += "\\left(\\dfrac{" + L + "}{" + R + "}\\right)";
                  i = g.ende + 1;
                  continue;
                }
              }
            }
          }
        }
        out += "("; i++; continue;
      }
      if (c === ")") {
        if (funkTiefe >= 0 && depth === funkTiefe) funkTiefe = -1;
        if (depth > 0) depth--;
        out += ")"; i++; continue;
      }
      if (/[A-Za-z]/.test(c)) {
        const m = /^[A-Za-z]+/.exec(st.slice(i));
        const wort = m[0];
        if (wort === "mod") { out += "\\bmod "; i += 3; continue; }
        if (wort === "ggT" || wort === "kgV") {
          out += "\\operatorname{" + wort + "}";
          i += wort.length;
          warteFunk = true;   /* R5: nach ggT(/kgV( nie Dezimalkomma */
          continue;
        }
        if (wort === "ord") { out += "\\operatorname{ord}"; i += 3; continue; }
        if (wort === "Grad") { out += "\\operatorname{Grad}"; i += 4; continue; }
        if (wort === "GF") { out += "\\mathrm{GF}"; i += 2; continue; }
        if (wort === "AND") { out += "\\mathbin{\\mathrm{AND}}"; i += 3; continue; }
        if (wort === "OR") { out += "\\mathbin{\\mathrm{OR}}"; i += 2; continue; }
        if (wort === "NOT") { out += "\\mathbin{\\mathrm{NOT}}"; i += 3; continue; }
        if (wort === "XOR") { out += "\\mathbin{\\mathrm{XOR}}"; i += 3; continue; }
        if (wort === "log") { out += "\\log "; i += 3; continue; }
        if (wort === "min" || wort === "max" || wort === "lim") {
          out += "\\" + wort + " "; i += wort.length; continue;
        }
        if (wort.length === 1) {
          out += wort === "R" && erzw ? "\\text{R}" : wort;
          i += 1;
          /* R9: Buchstabe direkt vor Ziffern → Index (r1 → r_{1}) */
          const dm = /^[0-9]{1,3}/.exec(st.slice(i));
          if (dm && !/[0-9.,]/.test(st[i + dm[0].length] || "")) {
            out += "_{" + dm[0] + "}";
            i += dm[0].length;
          }
          continue;
        }
        if (wort.length === 2) { out += wort; i += 2; continue; }
        return null;   /* deutsches Wort im Formel-Stück → lieber gar nicht */
      }
      if (/[0-9]/.test(c)) {
        const m = /^[0-9]+/.exec(st.slice(i));
        out += m[0]; i += m[0].length; continue;
      }
      out += c; i++;   /* = < > [ ] { } und Übliches durchreichen */
    }
    return out.replace(/\s+/g, " ").trim();
  }

  /* Ein Formel-Stück → katex-HTML oder null (dann bleibt es Text). */
  function stueckFormel(st, erzw) {
    const roh = st.text;
    const getrimmt = roh.replace(/\s+/g, " ").trim();
    /* Pass-Through (Orchestrator-Regel): \( ... \) ganz umschlossen. */
    if (/^\\\(\s/.test(getrimmt) && /\s\\\)$/.test(getrimmt)) {
      const tex = getrimmt.slice(2, getrimmt.length - 2).trim();
      return renderDirect(tex) || mask(getrimmt);
    }
    const tex = conv(roh, true, 0, st.plan || null, roh, !!erzw);
    if (tex === null || tex === "") return null;
    return renderDirect(tex) || mask(getrimmt);
  }

  /* ---------- Öffentliche Funktionen ---------- */

  /* Reiner Text (Frage, Lösung, schritte, weg, Titel) → HTML-String.
     Immer ein String, nie null. erzw (2. Parameter) macht auch nackte
     Zahlen/Variablen zu Formeln — für „Richtig wäre: …" (R2). */
  function html(text, erzw) {
    const s = text == null ? "" : String(text);
    if (!katexDa()) return mask(s);
    const erzwingen = !!erzw;
    const getrimmt = s.replace(/\s+/g, " ").trim();
    /* Pass-Through: der GANZE Text ist \( ... \) — eine einzige Formel. */
    if (/^\\\(\s/.test(getrimmt) && /\s\\\)$/.test(getrimmt)) {
      return stueckFormel({ formel: true, text: getrimmt }, erzwingen) || mask(s);
    }
    const teile = [];
    for (const st of zerlege(s, erzwingen)) {
      if (!st.formel) { teile.push(mask(st.text)); continue; }
      const f = stueckFormel(st, erzwingen);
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
    while (k) {
      /* R1.1: Text in SVG (<text> eines Zahlenstrahls) ausnehmen — der
         Umwandler setzt HTML-Spans hinein, die SVG nicht zeichnen kann
         (Breite danach 0). SVG-Text bleibt ganz normaler SVG-Text. */
      if (k.parentElement && k.parentElement.closest("svg")) {
        k = w.nextNode();
        continue;
      }
      knoten.push(k);
      k = w.nextNode();
    }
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
      const f = stueckFormel(st);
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

  /* Stücke für den Test (L6): zerlege; erzw optional, damit der Test auch
     die Erzwingung nach „Richtig wäre" prüfen kann. */
  function teile(text, erzw) {
    return zerlege(text == null ? "" : String(text), !!erzw);
  }

  const FORMEL = { html: html, element: element, teile: teile };

  globalThis.FORMEL = FORMEL;
  if (typeof module !== "undefined" && module.exports) module.exports = FORMEL;
})();
