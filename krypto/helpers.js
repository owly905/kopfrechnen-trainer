"use strict";

/* Geteilte Helfer für alle Krypto-Kategorien:
   Zufall, Zahlentheorie, Bits, F₂-Polynome (Bitstrings), elliptische Kurven.
   Krypto-Kategorien registrieren sich in KRYPTO_KATS (siehe k01…k16). */

const KRYPTO_KATS = [];

/* ---------- Schritt-Helfer für schritte-Felder (Etappe 2) ----------
   Jeder Schritt nennt genau eine kleine Rechnung mit Zwischenergebnis.
   Überträge werden mit Stellennamen ausgeschrieben („7 Zehner + 7 Zehner
   = 14 Zehner, also 1 Hunderter"), Leihen nach dem Auseinandernahme-
   Muster („4 Zehner reichen nicht für 9. 441 = 300 + 141. 141 − 90 = 51.
   300 + 51 = 351.") — beide mit bild: die Rechnung des Schritts
   untereinander ({ op, a, b, erg }), die die App rechtsbündig in
   Festbreite neben den Text setzt. Glatte Zwischenergebnisse, die man
   direkt sieht (40 + 60 = 100, 36 + 4 = 40), bekommen weder Hinweis
   noch bild. Große Summanden/Subtrahenden zerlegen die Block-Helfer
   schrittAddBlocke/schrittSubBlocke (größter Block zuerst). */

const STELLNAMEN = { 1: "Einer", 10: "Zehner", 100: "Hunderter", 1000: "Tausender" };

/* Übertrag: hängt den Hinweis an s.text und setzt s.bild; op ist die
   Hauptoperation des Schritts ("+" oder "×" beim Verdoppeln). */
function schrittUebertragAdd(s, x, y, bild) {
  if ((x + y) % 10 === 0) return s;   /* glatte Zahl sieht man direkt */
  for (let p = 1; p <= y; p *= 10) {
    const dy = Math.floor(y / p) % 10;
    if (!dy) continue;
    const dx = Math.floor(x / p) % 10;
    if (dx + dy >= 10) {
      const name = STELLNAMEN[p] || "Stelle";
      const rest = dx + dy - 10;
      s.text += ` — ${dx} ${name} + ${dy} ${name} = ${dx + dy} ${name}, ` +
        `also 1 ${STELLNAMEN[p * 10] || "Stelle"}` + (rest ? ` + ${rest} ${name}` : "");
      s.bild = bild || { op: "+", a: x, b: y, erg: x + y };
      return s;
    }
  }
  return s;
}

/* Leihen: Auseinandernahme-Muster — erst benennen, was fehlt, dann die
   Zahl nehmen (höheren Teil minus 1 geliehene Einheit, gepolsterte
   Stelle), den Subtrahenden vom gepolsterten Teil abziehen und den Rest
   zurückgeben:
   „4 Zehner reichen nicht für 9. 441 = 300 + 141. 141 − 90 = 51.
   300 + 51 = 351." bzw. „3 Einer reichen nicht für 9. 53 = 40 + 13.
   13 − 9 = 4. 40 + 4 = 44." Bei 1 heißt es „1 Einer reicht nicht" (ebenso Zehner,
    Hunderter, Tausender). Das alte Umpacken („44 Zehner = 34 Zehner +
   10 Zehner", „… geliehen") kommt nirgends mehr vor. Das Muster braucht
   y unterhalb der Lehn-Stelle (y < 10·p) — sonst keine Geschichte. */
function schrittLehnSub(s, x, y) {
  if (x < y) return s;   /* negatives Ergebnis: Lehn-Geschichte passt nicht */
  for (let p = 1; p <= y; p *= 10) {
    const dy = Math.floor(y / p) % 10;
    if (!dy) continue;
    const dx = Math.floor(x / p) % 10;
    if (dx < dy) {
      if (y >= p * 10) return s;   /* y reicht über die Stelle hinaus */
      if (x === p * 10) return s;  /* 10000 − 1000: direkt sichtbar */
      const name = STELLNAMEN[p] || "Stelle";
      const rest = x - (x % (p * 10)) - p * 10;
      const gepolstert = x - rest;
      const d1 = gepolstert - y;
      if (rest > 0) {
        s.text += ` — ${dx} ${name} ${dx === 1 ? "reicht" : "reichen"} nicht für ${dy}. ${x} = ${rest} + ${gepolstert}.` +
          ` ${gepolstert} − ${y} = ${d1}. ${rest} + ${d1} = ${x - y}.`;
      } else {
        /* Die geliehene Einheit leert die Stelle darüber ganz (142 − 90):
           dann die ganze Einheit als gepolsterten Teil nehmen. */
        const oben = p * 10, d2 = oben - y;
        s.text += ` — ${dx} ${name} ${dx === 1 ? "reicht" : "reichen"} nicht für ${dy}. ${x} = ${x - oben} + ${oben}.` +
          ` ${oben} − ${y} = ${d2}. ${x - oben} + ${d2} = ${x - y}.`;
      }
      s.bild = { op: "−", a: x, b: y, erg: x - y };
      return s;
    }
  }
  return s;
}

/* Große Summanden/Subtrahenden zerlegen: y in Stellenblöcke (größter
   zuerst), jeder Schritt zieht einen Block hinzu bzw. ab. Jeder Schritt
   hat so höchstens EINEN Übertrag bzw. EIN Leihen — Hinweis + bild setzt
   der jeweilige Einzelschritt-Helfer. Rückgabe: Liste von Schritten
   (Aufruf: schritte.push(...schrittAddBlocke(x, y))). */
function blockeVon(y) {
  const b = [];
  for (let p = 1; p <= y; p *= 10) {
    const d = Math.floor(y / p) % 10;
    if (d) b.unshift(d * p);
  }
  return b;
}

function schrittAddBlocke(x, y) {
  const schritte = [];
  let t = x;
  for (const b of blockeVon(y)) {
    schritte.push(schrittUebertragAdd({ text: `${t} + ${b} = ${t + b}` }, t, b));
    t += b;
  }
  return schritte;
}

function schrittSubBlocke(x, y) {
  const schritte = [];
  let t = x;
  for (const b of blockeVon(y)) {
    schritte.push(schrittLehnSub({ text: `${t} − ${b} = ${t - b}` }, t, b));
    t -= b;
  }
  return schritte;
}

/* ---------- Zufall ---------- */
const ri = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const wahle = (arr) => arr[ri(0, arr.length - 1)];

function mischen(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* Zufällige Primzahl aus einem Bereich (für Stufen klein → groß) */
function primZufall(min, max) {
  const liste = [];
  for (let n = min; n <= max; n++) if (istPrim(n)) liste.push(n);
  return wahle(liste);
}

/* ---------- Formatierung (deutsch) ---------- */
function dezi(x) { return String(x).replace(".", ","); }
function deziFix(x, stellen) { return x.toFixed(stellen).replace(".", ","); }
function bruchStr(z, n) { return n === 1 ? String(z) : `${z}/${n}`; }

/* ---------- Zahlentheorie ---------- */
function ggT(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }
function kgV(a, b) { return Math.abs(a / ggT(a, b) * b); }
function mod(n, m) { return ((n % m) + m) % m; }

function modpow(basis, expo, m) {
  let r = 1, b = mod(basis, m);
  while (expo > 0) {
    if (expo & 1) r = r * b % m;
    b = b * b % m;
    expo = Math.floor(expo / 2);
  }
  return r;
}

function istPrim(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

const PRIM_BIS_100 = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43,
  47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

function primfaktoren(n) {
  const f = [];
  let p = 2;
  while (p * p <= n) {
    while (n % p === 0) { f.push(p); n /= p; }
    p++;
  }
  if (n > 1) f.push(n);
  return f;
}

function teilerAnzahl(n) {
  const f = primfaktoren(n);
  let anz = 1, i = 0;
  while (i < f.length) {
    let k = 1, j = i;
    while (j < f.length && f[j] === f[i]) { k++; j++; }
    anz *= k; i = j;
  }
  return anz;
}

/* Erweiterter euklidischer Algorithmus: a·x + b·y = g */
function extEuklid(a, b) {
  if (b === 0) return { g: a, x: 1, y: 0 };
  const r = extEuklid(b, a % b);
  return { g: r.g, x: r.y, y: r.x - Math.floor(a / b) * r.y };
}

function inversMod(a, n) {
  const r = extEuklid(mod(a, n), n);
  if (r.g !== 1) return null;
  return mod(r.x, n);
}

/* Multiplikative Ordnung von g modulo Primzahl p (g ≠ 0) */
function ordnung(g, p) {
  let t = mod(g, p), k = 1;
  while (t !== 1) { t = t * g % p; k++; }
  return k;
}

function istPrimitiveWurzel(g, p) { return ordnung(g, p) === p - 1; }

function quadratreste(p) {
  const s = new Set();
  for (let x = 1; x < p; x++) s.add(x * x % p);
  return s;
}

function wurzelMod(a, p) {
  a = mod(a, p);
  for (let x = 0; x < p; x++) if (x * x % p === a) return x;
  return null;
}

/* Diskreter Logarithch: g^k ≡ z (mod p); null, wenn nicht lösbar */
function diskretLog(g, z, p) {
  let t = 1;
  for (let k = 0; k < p; k++) {
    if (t === mod(z, p)) return k;
    t = t * g % p;
  }
  return null;
}

function phi(n) {
  const f = [...new Set(primfaktoren(n))];
  let r = n;
  for (const p of f) r = r / p * (p - 1);
  return r;
}

function kuerze(z, n) {
  const g = ggT(z, n) || 1;
  return [z / g, n / g];
}

/* ---------- Binär / Hex ---------- */
function ausBin(s) { return parseInt(s, 2); }
function ausHex(s) { return parseInt(s, 16); }
function inBin(n, breite) {
  const s = n.toString(2);
  return breite ? s.padStart(breite, "0") : s;
}
function inHex(n, breite) {
  const s = n.toString(16).toUpperCase();
  return breite ? s.padStart(breite, "0") : s;
}
function hammingGewicht(n) { return n.toString(2).split("1").length - 1; }
function bitlaenge(n) { return n === 0 ? 0 : n.toString(2).length; }

/* ---------- F₂-Polynome: Bitstring als Zahl, Bit 0 = konstantes Glied ----------
   Beispiel: x³ + x + 1  ↔  Bits (von links) 1011  ↔  als Zahl 0b1011 = 11 */

function f2grad(a) { return a === 0 ? -1 : (31 - Math.clz32(a)); }

function f2mul(a, b) {           /* Multiplikation ohne Übertrag */
  let r = 0;
  while (b) {
    if (b & 1) r ^= a;
    a <<= 1; b >>= 1;
  }
  return r >>> 0;
}

function f2mod(a, m) {            /* Rest von a modulo Polynom m */
  const dm = f2grad(m);
  if (dm < 0) return a;
  a = a >>> 0;
  while (f2grad(a) >= dm) a ^= m << (f2grad(a) - dm);
  return a >>> 0;
}

function f2gcd(a, b) {
  while (b) { const r = f2mod(a, b); a = b; b = r; }
  return a;
}

/* f an x ∈ {0,1} auswerten (für Irreduzibilität Grad ≤ 3) */
function f2bei(x, f) {
  if (x === 0) return f & 1;
  return hammingGewicht(f) & 1;   /* x = 1: alle Koeffizienten addieren */
}

/* Irreduzibel über F₂: f(0) ≠ 0, f(1) ≠ 0 und kein Teiler g mit
   2 ≤ Grad(g) ≤ ⌊Grad(f)/2⌋ (jede echte Zerlegung hat einen Faktor
   bis zum halben Grad — gültig für ALLE Grade, nicht nur 2–3). */
function f2irreduzibel(f) {
  if ((f & 1) === 0) return false;          /* Teilbar durch x */
  const d = f2grad(f);
  if (d < 1) return false;                   /* Konstantes Polynom */
  if (d === 1) return true;                  /* x+1 ist irreduzibel */
  if (f2bei(1, f) === 0) return false;        /* Teilbar durch x+1 */
  for (let g = 3; g < 2 ** (Math.floor(d / 2) + 1); g++) {
    if ((g & 1) === 0 || f2grad(g) < 2) continue;
    if (f2mod(f, g) === 0) return false;
  }
  return true;
}

/* ---------- Elliptische Kurven: Punkt = [x, y], O (unendlich) = null ---------- */

function kurveErstellen() {
  /* Kleine Kurve y² = x³ + ax + b mod p mit einem gefundenen Punkt */
  for (let versuch = 0; versuch < 200; versuch++) {
    const p = wahle([7, 11, 13, 17, 19, 23]);
    const a = ri(0, p - 1), b = ri(0, p - 1);
    if (mod(4 * a * a * a + 27 * b * b, p) === 0) continue;
    const qr = quadratreste(p);
    for (let x = 0; x < p; x++) {
      const y2 = mod(x * x * x + a * x + b, p);
      if (qr.has(y2)) {
        const y = [...qr].find((v) => v * v % p === y2);
        return { p, a, b, P: [x, y] };
      }
    }
  }
  return null;
}

function punktNeg(P, p) { return P ? [P[0], mod(-P[1], p)] : null; }

function punktDopp(P, p, a) {
  if (!P || P[1] === 0) return null;
  const lam = mod((3 * P[0] * P[0] + a) * inversMod(2 * P[1], p), p);
  const x = mod(lam * lam - 2 * P[0], p);
  const y = mod(lam * (P[0] - x) - P[1], p);
  return [x, y];
}

function punktAdd(P, Q, p, a) {
  if (!P) return Q;
  if (!Q) return P;
  if (P[0] === Q[0]) {
    if (mod(P[1] + Q[1], p) === 0) return null;   /* P + (−P) = O */
    return punktDopp(P, p, a);
  }
  const lam = mod((Q[1] - P[1]) * inversMod(Q[0] - P[0], p), p);
  const x = mod(lam * lam - P[0] - Q[0], p);
  const y = mod(lam * (P[0] - x) - P[1], p);
  return [x, y];
}

function punktMal(k, P, p, a) {
  let R = null, Q = P;
  while (k > 0) {
    if (k & 1) R = punktAdd(R, Q, p, a);
    Q = punktDopp(Q, p, a);
    k >>= 1;
  }
  return R;
}

function punktOrdnung(P, p, a) {
  if (!P) return 1;
  let R = P, k = 1;
  while (R) { R = punktAdd(R, P, p, a); k++; }
  return k;
}
