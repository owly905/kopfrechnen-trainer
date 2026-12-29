"use strict";

/* Unabhängige Nachrechner für den Test (Teil der Prüflogik).
   Wird eingebunden NACH app.js, aber VOR test-pruefungen.js.

   Grundsatz (Befund F): Alles hier ist SELBST gerechnet — KEINE Helfer aus
   krypto/helpers.js. Werte werden aus dem FRAGE-Text zurückgelesen; bei den
   F₂-Polynomen bewusst aus dem Polynom-Text der Frage und NICHT über polyStr,
   damit ein Fehler in polyStr auffallen muss. */

const NACHRECHNE = (() => {
  /* ---------- unabhängige Mathematik ---------- */

  function tggt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const r = a % b; a = b; b = r; } return a; }
  function tistPrim(n) { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function tfaktoren(n) { const f = []; let p = 2; while (p * p <= n) { while (n % p === 0) { f.push(p); n /= p; } p++; } if (n > 1) f.push(n); return f; }
  function tphi(n) { let c = 0; for (let k = 1; k <= n; k++) if (tggt(k, n) === 1) c++; return c; }
  function tmodpow(b, e, m) { let r = 1; b = ((b % m) + m) % m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e = Math.floor(e / 2); } return r; }
  function tkuerze(z, n) { const g = tggt(z, n) || 1; return [z / g, n / g]; }
  function tinvers(a, n) { for (let x = 1; x < n; x++) if ((a * x) % n === 1) return x; return null; }

  /* ---------- F₂-Polynome (Bit 0 = konstantes Glied), unabhängig ---------- */

  function p2grad(a) { return a === 0 ? -1 : a.toString(2).length - 1; }
  function p2mul(a, b) { let r = 0; while (b) { if (b & 1) r ^= a; a <<= 1; b >>= 1; } return r >>> 0; }
  function p2mod(a, m) { const d = p2grad(m); if (d < 0) return a; a = a >>> 0; while (p2grad(a) >= d) a ^= m << (p2grad(a) - d); return a; }
  function p2gcd(a, b) { while (b) { const r = p2mod(a, b); a = b; b = r; } return a; }
  function p2div(a, b) { let q = 0; const db = p2grad(b); while (p2grad(a) >= db) { const d = p2grad(a) - db; q |= 1 << d; a ^= b << d; } return [q, a]; }
  function p2irred(f) {
    if ((f & 1) === 0) return false;                    /* Nullstelle 0 */
    let paritaet = 0; for (let x = f; x; x >>= 1) paritaet ^= x & 1;
    if (paritaet === 0) return false;                   /* Nullstelle 1 */
    const g = p2grad(f);
    for (let d = 2; d <= Math.floor(g / 2); d++) {
      for (let q = 1 << d; q < (1 << (d + 1)); q++) {
        if (p2grad(q) === d && p2irred(q) && p2mod(f, q) === 0) return false;
      }
    }
    return true;
  }

  /* Polynom-Text "x^3+x+1" → Bit-Zahl.
     Wirft bei unlesbarem Text: In einer k10-Frage ist das immer ein
     Polynom — wenn nicht, ist etwas kaputt (z. B. polyStr). */
  function polyAusText(s) {
    let a = 0;
    for (const teil of s.split("+")) {
      const t = teil.trim();
      if (t === "1") a |= 1;
      else if (t === "x") a |= 2;
      else {
        const m = /^x\^(\d+)$/.exec(t);
        if (!m) throw new Error(`Polynomtext nicht lesbar: "${s}"`);
        a |= 1 << Number(m[1]);
      }
    }
    return a;
  }

  /* Faktorpaar (x, y) mit x·y = n, gleiche Parität, am nächsten an √n
     (kleinstes a ≥ √n mit a²−n = b², also x = a−b, y = a+b) — genau die
     kanonische Zerlegung aus Befund B/94–95. Null, wenn es kein solches
     Paar gibt. */
  function fermatPaar(n) {
    if (n < 4) return null;
    let a = Math.ceil(Math.sqrt(n));
    while (a <= n) {
      const b2 = a * a - n;
      const b = Math.round(Math.sqrt(b2));
      if (b * b === b2) return [a - b, a + b];
      a++;
    }
    return null;
  }

  /* ---------- Ergebnis-Helfer ---------- */

  function nachrechnen(a) {
    const f = String(a.frage);
    const erg = (ok, soll, ist) => ({ ok: !!ok, detail: `nachgerechnet ${soll}, Antwort ${ist} — "${f.slice(0, 70)}"` });
    const intOk = (x) => erg(x === a.antwort, x, a.antwort);
    const boolOk = (x) => erg(!!x === !!a.antwort, !!x, a.antwort);
    const binOk = (x) => erg(x.toString(2) === String(a.antwort), x.toString(2), a.antwort);
    const decOk = (x, tol) => erg(Math.abs(x - a.antwort) <= (tol != null ? tol : 0.005) + 1e-9, x, a.antwort);
    const fracOk = (z2, n2) => {
      let ist = null;
      if (Array.isArray(a.antwort)) ist = [Number(a.antwort[0]), Number(a.antwort[1])];
      else if (typeof a.antwort === "string" && a.antwort.includes("/")) {
        const p = a.antwort.split("/");
        ist = [Number(p[0]), Number(p[1])];
      }
      const gl = !!ist && ist.length === 2 && ist.every(Number.isFinite) &&
        tkuerze(z2, n2)[0] === tkuerze(ist[0], ist[1])[0] &&
        tkuerze(z2, n2)[1] === tkuerze(ist[0], ist[1])[1];
      return erg(gl, `${z2}/${n2}`, JSON.stringify(a.antwort));
    };
    const paarOk = (x, y) => {
      const gl = Array.isArray(a.antwort) && a.antwort.length === 2 &&
        Number(a.antwort[0]) === x && Number(a.antwort[1]) === y;
      return erg(gl, `${x}, ${y}`, JSON.stringify(a.antwort));
    };
    const listOk = (soll) => {
      const ist = Array.isArray(a.antwort) ? [...a.antwort].sort((x, y) => x - y) : null;
      return erg(!!ist && soll.length === ist.length && soll.every((v, i) => v === ist[i]), soll.join("×"), JSON.stringify(a.antwort));
    };
    let m;

    /* ===== k10: F₂-Polynome — Polynomtext aus der FRAGE zurücklesen ===== */

    if ((m = /^\(([^()]+)\) \+ \(([^()]+)\) über F₂/.exec(f))) {
      const x = polyAusText(m[1]), y = polyAusText(m[2]);
      return x == null || y == null ? null : binOk(x ^ y);
    }
    if ((m = /^\(([^()]+)\) · \(([^()]+)\) über F₂/.exec(f))) {
      const x = polyAusText(m[1]), y = polyAusText(m[2]);
      return x == null || y == null ? null : binOk(p2mul(x, y));
    }
    if ((m = /^\(([^()]+)\)² über F₂/.exec(f))) {
      const x = polyAusText(m[1]);
      return x == null ? null : binOk(p2mul(x, x));
    }
    if ((m = /^([^ ]+) geteilt durch ([^ ]+) über F₂/.exec(f))) {
      const x = polyAusText(m[1]), y = polyAusText(m[2]);
      if (x == null || y == null) return null;
      const [q, r] = p2div(x, y);
      return erg(Array.isArray(a.antwort) && String(a.antwort[0]) === q.toString(2) && String(a.antwort[1]) === r.toString(2),
        `${q.toString(2)}, ${r.toString(2)} (Bitfolgen)`, JSON.stringify(a.antwort));
    }
    if ((m = /^([^ ]+) mod ([^ ]+) über F₂/.exec(f))) {
      const x = polyAusText(m[1]), y = polyAusText(m[2]);
      return x == null || y == null ? null : binOk(p2mod(x, y));
    }
    if ((m = /^ggT\(([^()]+), ([^()]+)\) über F₂/.exec(f))) {
      const x = polyAusText(m[1]), y = polyAusText(m[2]);
      return x == null || y == null ? null : binOk(p2gcd(x, y));
    }
    if ((m = /^Ist (.+) \(([01]+)\) irreduzibel über F₂\?/.exec(f))) {
      const x = polyAusText(m[1]);
      if (x == null) return null;
      return erg(p2irred(x) === !!a.antwort, p2irred(x), a.antwort);
    }
    if ((m = /^([x0-9^+]+) als Bitstring$/.exec(f))) {
      const x = polyAusText(m[1]);
      return x == null ? null : binOk(x);
    }
    if ((m = /^([01]+) = x\^(\d+) \+ x\^\?/.exec(f))) {
      const bits = m[1].split("").reverse().map((c, i) => c === "1" ? i : -1).filter((i) => i >= 0);
      return erg(bits.length === 2 && bits.includes(Number(m[2])) && bits.find((i) => i !== Number(m[2])) === a.antwort,
        bits.join(","), a.antwort);
    }
    if ((m = /^([01]+(?: ⊕ [01]+)+)/.exec(f))) {
      const teile = m[1].split(" ⊕ ").map((t) => parseInt(t, 2));
      return binOk(teile.reduce((x, y) => x ^ y, 0));
    }
    if ((m = /^([01]+) · ([01]+) in GF\(2\^(\d+)\) mod ([01]+)/.exec(f))) {
      return binOk(p2mod(p2mul(parseInt(m[1], 2), parseInt(m[2], 2)), parseInt(m[4], 2)));
    }
    if ((m = /^([01]+) · x in GF\(2\^(\d+)\) mod ([01]+)/.exec(f))) {
      return binOk(p2mod(parseInt(m[1], 2) << 1, parseInt(m[3], 2)));
    }
    if ((m = /^Frobenius in GF\(2³\) mod ([01]+): ([01]+)/.exec(f))) {
      return binOk(p2mod(p2mul(parseInt(m[2], 2), parseInt(m[2], 2)), parseInt(m[1], 2)));
    }
    if ((m = /^([01]+) · ([01]+) über F₂/.exec(f))) return binOk(p2mul(parseInt(m[1], 2), parseInt(m[2], 2)));
    if ((m = /^Ist Z\/(\d+) \(Restklasse mit Multiplikation\) ein Körper\?/.exec(f))) {
      return boolOk(tistPrim(Number(m[1])));
    }
    if ((m = /Wie viele Elemente hat der Körper F_(\d+)\^(\d+)\?/.exec(f))) {
      return intOk(Number(m[1]) ** Number(m[2]));
    }

    /* ===== modulare Arithmetik (k06) ===== */

    if ((m = /^\((\d+) \+ (\d+)\) mod (\d+)$/.exec(f))) return intOk((Number(m[1]) + Number(m[2])) % Number(m[3]));
    if ((m = /^\((\d+) [−-] (\d+)\) mod (\d+)$/.exec(f))) return intOk(((Number(m[1]) - Number(m[2])) % Number(m[3]) + Number(m[3])) % Number(m[3]));
    if ((m = /^(\d+) × (\d+) × (\d+) mod (\d+)$/.exec(f))) return intOk((Number(m[1]) * Number(m[2]) % Number(m[4])) * Number(m[3]) % Number(m[4]));
    if ((m = /^(\d+) × (\d+) mod (\d+)$/.exec(f))) return intOk(Number(m[1]) * Number(m[2]) % Number(m[3]));
    if ((m = /^(\d+)\/(\d+) mod (\d+)$/.exec(f))) {
      const inv = tinvers(Number(m[2]), Number(m[3]));
      return inv == null ? null : intOk(Number(m[1]) * inv % Number(m[3]));
    }
    if ((m = /^(\d+)⁻¹ mod (\d+)(?: \([^)]*\))?$/.exec(f))) {
      const inv = tinvers(Number(m[1]), Number(m[2]));
      return inv == null ? null : intOk(inv);
    }
    if ((m = /^(\d+)x ≡ (\d+) \(mod (\d+)\) — x\?$/.exec(f))) {
      const n = Number(m[3]);
      for (let x = 0; x < n; x++) if (Number(m[1]) * x % n === Number(m[2])) return intOk(x);
      return null;
    }
    if ((m = /^Ist (\d+)x ≡ (\d+) \(mod (\d+)\) lösbar\?$/.exec(f))) {
      const g = tggt(Number(m[1]), Number(m[3]));
      return boolOk(g === 1 || Number(m[2]) % g === 0);
    }
    if ((m = /^x ≡ (\d+) \(mod (\d+)\), x ≡ (\d+) \(mod (\d+)\)/.exec(f))) {
      const [r1, m1, r2, m2] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      /* Technik 117 verlangt das kleinste POSITIVE x; Technik 118 („auflisten“)
         die kleinste nichtnegative Lösung — dort ist 0 eine gültige Antwort */
      const positiv = /kleinstes positives x\?/.test(f);
      for (let x = positiv ? 1 : 0; x <= m1 * m2; x++) if (x % m1 === r1 && x % m2 === r2) return intOk(x);
      return null;
    }
    if ((m = /^(\d+) als negativer Repräsentant mod (\d+)$/.exec(f))) {
      return intOk(Number(m[1]) - Number(m[2]));
    }
    if ((m = /^(\d+) in symmetrischer Restklasse mod (\d+)$/.exec(f))) {
      const r = Number(m[1]) % Number(m[2]);
      return intOk(r <= Math.floor(Number(m[2]) / 2) ? r : r - Number(m[2]));
    }
    if ((m = /^[−-]?(\d+) mod (\d+)(?: \([^)]*\))?$/.exec(f))) {
      return intOk(((Number((m[0].startsWith("−") || m[0].startsWith("-") ? "-" + m[1] : m[1])) % Number(m[2])) + Number(m[2])) % Number(m[2]));
    }

    /* ===== k08: Gruppen, φ, Euler/Fermat ===== */

    if ((m = /^φ\((\d+)\^(\d+)\) = φ\((\d+)\)$/.exec(f))) return intOk(tphi(Number(m[3])));
    if ((m = /^φ\((\d+)\) = (\d+)\. Was ist (\d+)\^(\d+) mod (\d+)\?$/.exec(f))) return intOk(tmodpow(Number(m[3]), Number(m[4]), Number(m[5])));
    if ((m = /^φ\((\d+)\)\??(?: \([^)]*\))?$/.exec(f)) && a.format === "int") return intOk(tphi(Number(m[1])));
    if ((m = /^Wie viele Elemente hat Z_(\d+)\*/.exec(f))) return intOk(tphi(Number(m[1])));
    if ((m = /^Kleinste positive Zahl L mit (\d+)\^L ≡ 1 \(mod (\d+)\)\?$/.exec(f))) {
      const p = Number(m[2]);
      for (let L = 1; L < p; L++) if (tmodpow(Number(m[1]), L, p) === 1) return intOk(L);
      return null;
    }
    if ((m = /^Kann eine Gruppe mit (\d+) Elementen ein Element der Ordnung (\d+) haben\?$/.exec(f))) {
      return boolOk(Number(m[1]) % Number(m[2]) === 0);
    }
    if ((m = /^Ist (\d+) ein Generator von Z_(\d+)\*\?$/.exec(f))) {
      const p = Number(m[2]);
      let o = 1;
      while (o < p && tmodpow(Number(m[1]), o, p) !== 1) o++;
      return boolOk(o === p - 1);
    }
    if ((m = /^Wie viele Generatoren hat die zyklische Gruppe Z_(\d+)\*/.exec(f))) return intOk(tphi(Number(m[1]) - 1));
    if ((m = /^In einer zyklischen Gruppe: ord\(g\) = (\d+)\. Was ist ord\(g\^(\d+)\)\?$/.exec(f))) {
      const L = Number(m[1]), k = Number(m[2]);
      return intOk(L / tggt(L, k));
    }
    if ((m = /^(\d+)\^x ≡ (\d+) \(mod (\d+)\) — kleinstes x\?$/.exec(f))) {
      const p = Number(m[3]);
      for (let x = 1; x < p; x++) if (tmodpow(Number(m[1]), x, p) === Number(m[2])) return intOk(x);
      return null;
    }
    if ((m = /^Ist (\d+) ein quadratischer Rest mod (\d+)\?/.exec(f))) {
      const p = Number(m[2]);
      return boolOk(tmodpow(Number(m[1]), (p - 1) / 2, p) === 1);
    }
    if ((m = /^x = (\d+) löst x² ≡ (\d+) \(mod (\d+)\)\. Wie heißt die zweite Lösung y ≠ \d+\?$/.exec(f))) {
      return intOk(Number(m[3]) - Number(m[1]));
    }
    if ((m = /^Legendre-Symbol \((\d+)\/(\d+)\) — 1 oder [−-]1\?$/.exec(f))) {
      const p = Number(m[2]);
      return intOk(tmodpow(Number(m[1]), (p - 1) / 2, p) === 1 ? 1 : -1);
    }
    if ((m = /^x² ≡ (\d+) \(mod (\d+)\) — kleinste positive Lösung\?$/.exec(f))) {
      const p = Number(m[2]);
      for (let x = 1; x < p; x++) if ((x * x) % p === Number(m[1])) return intOk(x);
      return null;
    }
    if ((m = /^Potenzen von (\d+) mod (\d+): .+\. Was ist (\d+)\^(\d+) mod (\d+)\?$/.exec(f))) {
      return intOk(tmodpow(Number(m[3]), Number(m[4]), Number(m[5])));
    }
    if ((m = /^ord\((\d+)\) = (\d+) in Z_(\d+)\*\. Was ist (\d+)\^(\d+) mod (\d+)\?$/.exec(f))) {
      return intOk(tmodpow(Number(m[4]), Number(m[5]), Number(m[6])));
    }
    if ((m = /^(\d+)\^\(2\^(\d+)\) mod (\d+)\)$/.exec(f))) return intOk(tmodpow(Number(m[1]), 2 ** Number(m[2]), Number(m[3])));
    if ((m = /^(\d+)\^(\d+) mod (\d+)(?: \([^)]*\))?$/.exec(f))) return intOk(tmodpow(Number(m[1]), Number(m[2]), Number(m[3])));

    /* ===== k07: Potenzen, Wurzeln, Logarithmen ===== */

    if ((m = /^(\d+)²$/.exec(f))) return intOk(Number(m[1]) * Number(m[1]));
    if ((m = /^(\d+)³$/.exec(f))) return intOk(Number(m[1]) ** 3);
    if ((m = /^(\d+)² = (\d+)\. Wie viel ist (\d+)²\?$/.exec(f))) return intOk(Number(m[3]) * Number(m[3]));
    if ((m = /^(\d+)² [−-] (\d+)²$/.exec(f))) return intOk(Number(m[1]) ** 2 - Number(m[2]) ** 2);
    if ((m = /^(\d+) in Binär$/.exec(f))) return binOk(Number(m[1]));
    if ((m = /^2\^(\d+)$/.exec(f))) return intOk(2 ** Number(m[1]));
    if ((m = /^(\d+) = 2\^\?$/.exec(f))) {
      const k = Math.round(Math.log2(Number(m[1])));
      return 2 ** k === Number(m[1]) ? intOk(k) : null;
    }
    if ((m = /^10\^(\d+)$/.exec(f))) return intOk(10 ** Number(m[1]));
    if ((m = /^1(0+) = 10\^\?$/.exec(f))) return intOk(m[1].length);
    if ((m = /^x\^(\d+) · x\^(\d+) = x\^\?$/.exec(f))) return intOk(Number(m[1]) + Number(m[2]));
    if ((m = /^x\^(\d+) \/ x\^(\d+) = x\^\?$/.exec(f))) return intOk(Number(m[1]) - Number(m[2]));
    if ((m = /^\(x\^(\d+)\)\^(\d+) = x\^\?$/.exec(f))) return intOk(Number(m[1]) * Number(m[2]));
    if ((m = /^(\d+)\^(\d+) × (\d+)\^(\d+)$/.exec(f)) && m[1] === m[3]) return intOk(Number(m[1]) ** (Number(m[2]) + Number(m[4])));
    if ((m = /^(\d+)\^(\d+) \/ (\d+)\^(\d+)$/.exec(f)) && m[1] === m[3] && Number(m[2]) > Number(m[4])) {
      return intOk(Number(m[1]) ** (Number(m[2]) - Number(m[4])));
    }
    if ((m = /^\((\d+)\^(\d+)\)\^(\d+)$/.exec(f))) return intOk(Number(m[1]) ** (Number(m[2]) * Number(m[3])));
    if ((m = /^(\d+)\^\([−-](\d+)\) als Bruch$/.exec(f))) return fracOk(1, Number(m[1]) ** Number(m[2]));
    if ((m = /^(\d+)\^\(1\/2\)$/.exec(f))) {
      const w = Math.sqrt(Number(m[1]));
      return Number.isInteger(w) ? intOk(w) : decOk(w, a.toleranz);
    }
    if ((m = /^(\d+)\^\(1\/3\)$/.exec(f))) {
      const w = Math.round(Math.cbrt(Number(m[1])));
      return w * w * w === Number(m[1]) ? intOk(w) : null;
    }
    if ((m = /^(\d+)\^\((\d+)\/(\d+)\)$/.exec(f))) return decOk(Number(m[1]) ** (Number(m[2]) / Number(m[3])), a.toleranz);
    if ((m = /^√(\d+) liegt zwischen welchen zwei ganzen Zahlen\? \(kleinere, größere\)$/.exec(f))) {
      const w = Math.sqrt(Number(m[1]));
      if (Number.isInteger(w)) return null;
      return paarOk(Math.floor(w), Math.ceil(w));
    }
    if ((m = /^√(\d+) ≈ \? \(Näherung über (\d+)², auf 2 Nachkommastellen\)$/.exec(f))) {
      const n = Number(m[1]), anchor = Number(m[2]);
      const appr = anchor + (n - anchor * anchor) / (2 * anchor);
      /* Befund B.134: wer die ECHTE Wurzel (auf 2 Stellen) eintippt, muss
         bestehen → die Näherung darf höchstens um die Toleranz von √n
         abweichen (plus Rundung auf 2 Nachkommastellen) */
      const echt = Math.sqrt(n);
      const tol = (a.toleranz != null ? a.toleranz : 0.005) + 0.005 + 1e-9;
      const ok = Math.abs(a.antwort - appr) <= 0.005 + 1e-9 && Math.abs(a.antwort - echt) <= tol;
      return erg(ok, `≈ ${appr} (echt ${echt})`, a.antwort);
    }
    if ((m = /^√(\d+) = k√r — \(k, r\)\?$/.exec(f))) {
      const n = Number(m[1]);
      let best = [1, n];
      for (let k = 1; k * k <= n; k++) if (n % (k * k) === 0) best = [k, n / (k * k)];
      return paarOk(best[0], best[1]);
    }
    if ((m = /^(\d+)\^\(2\^(\d+)\) — durch wiederholtes Quadrieren$/.exec(f))) {
      const e = Number(m[1]) ** (2 ** Number(m[2]));
      return Number.isSafeInteger(e) ? intOk(e) : null;
    }
    if ((m = /^(\d+)\^(\d+) = \((\d+)\^(\d+)\)\^(\d+) = \?$/.exec(f))) return intOk(Number(m[1]) ** Number(m[2]));
    if ((m = /^log₁₀\((\d+)\)$/.exec(f))) {
      const k = Math.round(Math.log10(Number(m[1])));
      return 10 ** k === Number(m[1]) ? intOk(k) : null;
    }
    if ((m = /^log₂\((\d+)\)$/.exec(f))) {
      const k = Math.round(Math.log2(Number(m[1])));
      return 2 ** k === Number(m[1]) ? intOk(k) : null;
    }
    if ((m = /^log₃\((\d+)\)$/.exec(f))) {
      const v = Number(m[1]);
      for (let k = 1; k < 30; k++) if (3 ** k === v) return intOk(k);
      return null;
    }
    if ((m = /^(\d+) liegt welcher Zweierpotenz am nächsten\? → log₂\((\d+)\) ≈ \? \(Exponent\)$/.exec(f))) {
      const n = Number(m[2]);
      let best = null, gleiche = 0;
      for (let k = 0; k <= 60; k++) {
        const d = Math.abs(n - 2 ** k);
        if (best == null || d < best[1]) { best = [k, d]; gleiche = 1; }
        else if (d === best[1]) gleiche++;
      }
      /* bei Gleichstand (z. B. 24 genau zwischen 16 und 32) ist die Antwort mehrdeutig */
      return gleiche > 1 || best == null ? null : intOk(best[0]);
    }

    /* ===== Teilbarkeit, ggT, Teiler (k05) ===== */

    if ((m = /^ggT\((\d+), (\d+)\)\??$/.exec(f))) return intOk(tggt(Number(m[1]), Number(m[2])));
    if ((m = /^kgV\((\d+), (\d+)\)$/.exec(f))) return intOk(Number(m[1]) * Number(m[2]) / tggt(Number(m[1]), Number(m[2])));
    if ((m = /^Ist (\d+) durch (\d+) teilbar\?$/.exec(f))) return boolOk(Number(m[1]) % Number(m[2]) === 0);
    if ((m = /^(\d+) in Primfaktoren$/.exec(f))) return listOk(tfaktoren(Number(m[1])));
    if ((m = /^Größte Zweierpotenz, die (\d+) teilt$/.exec(f))) {
      let n = Number(m[1]), k = 0;
      while (n % 2 === 0) { n /= 2; k++; }
      return intOk(2 ** k);
    }
    if ((m = /^Ist (\d+) prim\?$/.exec(f))) return boolOk(tistPrim(Number(m[1])));
    if ((m = /^Wie viele Teiler hat (\d+)\?$/.exec(f))) {
      const ex = tfaktoren(Number(m[1]));
      let t = 1, i = 0;
      while (i < ex.length) { let k = 1; while (ex[i + k] === ex[i]) k++; t *= k + 1; i += k; }
      return intOk(t);
    }
    if ((m = /^(\d+)\^(\d+) × (\d+)\^(\d+) — wie viele Teiler\?$/.exec(f))) {
      return intOk((Number(m[2]) + 1) * (Number(m[4]) + 1));
    }
    if ((m = /^Sind (\d+) und (\d+) teilerfremd\?$/.exec(f))) return boolOk(tggt(Number(m[1]), Number(m[2])) === 1);
    if ((m = /^(\d+) = \? × \?/.exec(f)) || (m = /^(\d+) per Fermat faktorisieren: \? × \? \(Paar am nächsten an √\d+\)$/.exec(f))) {
      const paar = fermatPaar(Number(m[1]));
      if (paar == null || paar[0] < 2) {
        return erg(false, `kein Paar mit gleicher Parität und Faktoren > 1 für ${m[1]}`, JSON.stringify(a.antwort));
      }
      return listOk(paar);
    }

    /* ===== Division, Brüche (k03) ===== */

    if ((m = /^(\d+) : (\d+) \(Quotient und Rest\)$/.exec(f))) {
      const n = Number(m[1]), t = Number(m[2]);
      return erg(Array.isArray(a.antwort) && Math.floor(n / t) === a.antwort[0] && n % t === a.antwort[1],
        `${Math.floor(n / t)} R ${n % t}`, JSON.stringify(a.antwort));
    }
    if ((m = /^(\d+)\/(\d+) = 1 [−-] \?\/(\d+)$/.exec(f))) return intOk(Number(m[2]) - Number(m[1]));
    if ((m = /^(\d+)\/(\d+) ≈ 1\/\?$/.exec(f))) return intOk(Math.round(Number(m[2]) / Number(m[1])));
    if ((m = /^(\d+)\/(\d+) vollständig kürzen$/.exec(f))) {
      const [z2, n2] = tkuerze(Number(m[1]), Number(m[2]));
      return fracOk(z2, n2);
    }
    if ((m = /^(\d+)\s?\/\s?(\d+)(?: \([^)]*\))?$/.exec(f))) {
      const n = Number(m[1]), t = Number(m[2]);
      return a.format === "int" ? intOk(n / t) : decOk(n / t, a.toleranz);
    }
    if ((m = /^1\/(\d+) \+ 1\/(\d+)$/.exec(f))) {
      const [z2, n2] = tkuerze(Number(m[1]) + Number(m[2]), Number(m[1]) * Number(m[2]));
      return fracOk(z2, n2);
    }
    if ((m = /^\((\d+)\/(\d+)\) \/ \((\d+)\/(\d+)\)$/.exec(f))) {
      const [z2, n2] = tkuerze(Number(m[1]) * Number(m[4]), Number(m[2]) * Number(m[3]));
      return fracOk(z2, n2);
    }
    if ((m = /^(\d+)\/(\d+) × (\d+)\/(\d+)$/.exec(f))) {
      const [z2, n2] = tkuerze(Number(m[1]) * Number(m[3]), Number(m[2]) * Number(m[4]));
      return fracOk(z2, n2);
    }
    if ((m = /^Ist (\d+)\/(\d+) > (\d+)\/(\d+)\?$/.exec(f))) {
      return boolOk(Number(m[1]) * Number(m[4]) > Number(m[3]) * Number(m[2]));
    }
    if ((m = /^1\/(\d+) als Dezimalzahl$/.exec(f))) return decOk(1 / Number(m[1]), 1e-6);
    if ((m = /^(\d+),(\d+) als Bruch$/.exec(f))) {
      const [z2, n2] = tkuerze(Number(m[1] + m[2]), 10 ** m[2].length);
      return fracOk(z2, n2);
    }
    if ((m = /^0,(\d+)… als Bruch$/.exec(f))) {
      const z = Number(m[1]);
      const [z2, n2] = tkuerze(z, 10 ** m[1].length - 1);
      return fracOk(z2, n2);
    }

    /* ===== Prozente und Wahrscheinlichkeiten (k04) ===== */

    if ((m = /^([\d,]+) % von (\d+)$/.exec(f))) {
      return decOk((Number(m[1].replace(",", ".")) / 100) * Number(m[2]), a.toleranz);
    }
    if ((m = /^Ereignis trifft in ([\d,]+) % der Fälle ein — Gegenwahrscheinlichkeit in Prozent\?$/.exec(f))) {
      return decOk(100 - Number(m[1].replace(",", ".")), a.toleranz);
    }
    if ((m = /^von ([\d,]+) % auf ([\d,]+) % — relative Änderung in Prozent(?: \(auf 1 Nachkommastelle\))?\?$/.exec(f))) {
      const alt = Number(m[1].replace(",", ".")), neu = Number(m[2].replace(",", "."));
      return decOk((neu - alt) / alt * 100, a.toleranz);
    }
    if ((m = /^P\(A\) = ([\d,]+), P\(B\) = ([\d,]+), unabhängig — P\(A ∩ B\)(?: \(auf 3 Nachkommastellen\))?\?$/.exec(f))) {
      return decOk(Number(m[1].replace(",", ".")) * Number(m[2].replace(",", ".")), a.toleranz);
    }
    if ((m = /^P\(A\) = ([\d,]+), P\(B\) = ([\d,]+), disjunkt — P\(A ∪ B\)\?$/.exec(f))) {
      return decOk(Number(m[1].replace(",", ".")) + Number(m[2].replace(",", ".")), a.toleranz);
    }
    if ((m = /^P\(A\) = ([\d,]+), P\(B\) = ([\d,]+) — Union-Bound-Schranke für P\(A ∪ B\)\?$/.exec(f))) {
      return decOk(Number(m[1].replace(",", ".")) + Number(m[2].replace(",", ".")), a.toleranz);
    }
    if ((m = /^P\(A ∩ B\) = ([\d,]+), P\(B\) = ([\d,]+) — P\(A \| B\)(?: \(auf 2 Nachkommastellen\))?\?$/.exec(f))) {
      return decOk(Number(m[1].replace(",", ".")) / Number(m[2].replace(",", ".")), a.toleranz);
    }
    if ((m = /^P\(A\) = ([\d,]+), P\(B\|A\) = ([\d,]+), P\(B\|¬A\) = ([\d,]+) — P\(B\)\?$/.exec(f))) {
      const pa = Number(m[1].replace(",", ".")), pba = Number(m[2].replace(",", ".")), pbna = Number(m[3].replace(",", "."));
      return decOk(pa * pba + (1 - pa) * pbna, a.toleranz);
    }
    if ((m = /^Odds (\d+):(\d+) — Wahrscheinlichkeit als Bruch$/.exec(f))) return fracOk(Number(m[1]), Number(m[1]) + Number(m[2]));
    if ((m = /^\((\d+)\/(\d+)\)\^(\d+)$/.exec(f))) {
      const z = Number(m[1]), n = Number(m[2]), k = Number(m[3]);
      if (a.format === "frac") return fracOk(z ** k, n ** k);
      return decOk((z / n) ** k, a.toleranz);
    }
    if ((m = /^Erfolgs-W'keit (\d+)\/(\d+), (\d+) unabhängige Versuche — P\(mindestens ein Erfolg\)\?$/.exec(f))) {
      const z = Number(m[1]), n = Number(m[2]), k = Number(m[3]);
      if (a.format === "frac") {
        const [rz, rn] = tkuerze(n ** k - (n - z) ** k, n ** k);
        return fracOk(rz, rn);
      }
      return decOk(1 - (1 - z / n) ** k, a.toleranz);
    }
    if ((m = /^(\d+) Versuche, Erfolgsw'keit ([\d,]+) — erwartete Anzahl Erfolge\?$/.exec(f))) {
      return decOk(Number(m[1]) * Number(m[2].replace(",", ".")), a.toleranz);
    }
    if ((m = /^Erfolgs-W'keit ([\d,]+) pro Versuch — erwartete Wartezeit bis zum ersten Erfolg\?$/.exec(f))) {
      return decOk(1 / Number(m[1].replace(",", ".")), a.toleranz);
    }
    if ((m = /^1 [−-] \(1 [−-] ([\d,]+)\)\^(\d+) ≈ \?(?: \([^)]*\))?$/.exec(f))) {
      return decOk(1 - (1 - Number(m[1].replace(",", "."))) ** Number(m[2]), a.toleranz);
    }
    if ((m = /^(\d+) Zufallswerte aus (\d+) Bit \(2\^(\d+)\) — Kollisionswahrscheinlichkeit ≈ \?(?: \([^)]*\))?$/.exec(f))) {
      const q = Number(m[1]), N = 2 ** Number(m[3]);
      const v1 = (q * (q - 1) / 2) / N, v2 = (q * q / 2) / N;
      const tol = (a.toleranz != null ? a.toleranz : 0.00005) + 1e-12;
      const ok = Math.abs(v1 - a.antwort) <= tol || Math.abs(v2 - a.antwort) <= tol;
      return erg(ok, `${v1} bzw. ${v2}`, a.antwort);
    }
    if ((m = /^Angreifer trifft mit ([\d,]+) %, Raten gäbe 50 % — Vorteil\?$/.exec(f))) {
      /* Vorteil als Wahrscheinlichkeit (52 % − 50 % = 0,02) */
      return decOk((Number(m[1].replace(",", ".")) - 50) / 100, a.toleranz);
    }

    /* ===== Grundrechenarten (k01/k02, Curriculum) ===== */

    if ((m = /^(\d+) \+ \? = (\d+)$/.exec(f))) return intOk(Number(m[2]) - Number(m[1]));
    if ((m = /^(\d+),(\d+) × (\d+)$/.exec(f))) {
      const x = Number(m[1] + "." + m[2]);
      return decOk(x * Number(m[3]), 0.5 * 10 ** -m[2].length + 1e-9);
    }
    if ((m = /^(\d+) [−-] (\d+),(\d+)$/.exec(f))) {
      return decOk(Number(m[1]) - Number(m[2] + "." + m[3]), 0.5 * 10 ** -m[3].length + 1e-9);
    }
    if ((m = /^1 [−-] 0,(\d+)$/.exec(f))) return decOk(1 - Number("0." + m[1]), 0.005);
    if ((m = /^(\d+) × (\d+)(?: \(Bauernregel\))?$/.exec(f))) return intOk(Number(m[1]) * Number(m[2]));
    if (/^\d+( \+ \d+)+$/.test(f)) {
      const summe = f.split(" + ").reduce((s, x) => s + Number(x), 0);
      return intOk(summe);
    }
    if ((m = /^(\d+) \+ (\d+) \(auf (Zehner|Hunderter) gerundet\)$/.exec(f))) {
      /* Überschlag: erst beide Summanden runden, dann addieren */
      const e = m[3] === "Zehner" ? 10 : 100;
      return intOk(Math.round(Number(m[1]) / e) * e + Math.round(Number(m[2]) / e) * e);
    }
    if ((m = /^[−-](\d+) \+ (\d+)$/.exec(f))) return intOk(Number(m[2]) - Number(m[1]));
    if ((m = /^[−-](\d+) [−-] (\d+)$/.exec(f))) return intOk(-Number(m[1]) - Number(m[2]));
    if ((m = /^(\d+) [−-] (\d+)$/.exec(f))) return intOk(Number(m[1]) - Number(m[2]));

    return null;   /* Frage nicht nachrechenbar */
  }

  return nachrechnen;
})();

globalThis.NACHRECHNE = NACHRECHNE;
