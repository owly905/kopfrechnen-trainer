"use strict";

/* k11-Nachrechner (Paket S2): unabhängige Kontrolle von krypto/k11_kurven.js.
   Enthält einen EIGENEN Kurven-Kern (nicht aus helpers.js kopiert) und prüft
   je Technik 206–220 und Stufe 30 Draws: Frage wird geparst, Antwort
   unabhängig nachgerechnet. Dazu: Zahlenwahl-Regeln (S2.3) und ein
   schritte-Prüfer, der jede Zahl einer schritte-Zeile gegen den Kern hält.

   So wird dieses File aufgerufen:
   - Standalone:  node tools/test-k11.js
     Lädt krypto/helpers.js + krypto/k11_kurven.js selbst (vm), läuft
     Nachrechnung + schritte-Prüfung + Zahlenwahl-Regeln (S2.3 — die dürfen
     am Entwurf rot sein!) + Stresstest (je Generator 5000 Draws).
     Exit-Code 0 = Nachrechnung/Stresstest grün, 1 = etwas davon rot.
   - test.js-Hook:  const k11Rep = require("./test-k11.js").start();
     test.js ruft start() NUR, wenn KRYPTO_KATS schon eine Kategorie "k11"
     enthält (k11_kurven.js also geladen ist — vorher wird übersprungen und
     die Integration kann nicht durch k11 rot werden). start() lädt dann
     nichts nach und ruft NUR Nachrechnung + schritte-Prüfung — NICHT die
     Regeln und NICHT den Stresstest. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DURCHLAEUFE = 5000;
const DRAWS = 30;

/* ---------- Unabhängiger Kurven-Kern (eigenständig geschrieben) ---------- */

function kMod(n, m) { return ((n % m) + m) % m; }

function kInv(a, p) {           /* Inverses durch Ausprobieren */
  a = kMod(a, p);
  for (let x = 1; x < p; x++) if (a * x % p === 1) return x;
  return null;
}

function kAufKurve(x, y, a, b, p) { return kMod(y * y - (x * x * x + a * x + b), p) === 0; }

function kDopp(P, a, p) {       /* Verdopplung; O = null (auch bei y = 0) */
  if (!P || P[1] === 0) return null;
  const lam = kMod(3 * P[0] * P[0] + a, p) * kInv(2 * P[1], p);
  const x = kMod(lam * lam - 2 * P[0], p);
  return [x, kMod(lam * (P[0] - x) - P[1], p)];
}

function kAdd(P, Q, a, p) {     /* Addition inkl. Sonderfälle */
  if (!P) return Q;
  if (!Q) return P;
  if (P[0] === Q[0]) {
    if (kMod(P[1] + Q[1], p) === 0) return null;   /* P + (−P) = O */
    return kDopp(P, a, p);                          /* gleicher Punkt → Verdopplung */
  }
  const lam = kMod(Q[1] - P[1], p) * kInv(Q[0] - P[0], p);
  const x = kMod(lam * lam - P[0] - Q[0], p);
  return [x, kMod(lam * (P[0] - x) - P[1], p)];
}

function kMul(k, P, a, p) {     /* Double-and-Add */
  let R = null, D = P;
  while (k > 0) {
    if (k % 2) R = kAdd(R, D, a, p);
    D = kDopp(D, a, p);
    k = Math.floor(k / 2);
  }
  return R;
}

function kOrdnung(P, a, p) {    /* kleinstes k > 0 mit kP = O */
  let R = P, n = 1;
  while (R) { R = kAdd(R, P, a, p); n++; if (n > 400) return -1; }
  return n;
}

function kIstQuad(p, r) { for (let y = 1; y < p; y++) if (y * y % p === r) return true; return false; }

function kAnzahl(a, b, p) {     /* Punktzahl via quadratische Reste, inklusive O */
  let A = 0, B = 0;
  for (let x = 0; x < p; x++) {
    const r = kMod(x * x * x + a * x + b, p);
    if (r === 0) B++; else if (kIstQuad(p, r)) A++;
  }
  return 2 * A + B + 1;
}

function kQuadAnzNull(a, b, p) { /* [Anzahl Quadrat-x, Anzahl Null-x] */
  let A = 0, B = 0;
  for (let x = 0; x < p; x++) {
    const r = kMod(x * x * x + a * x + b, p);
    if (r === 0) B++; else if (kIstQuad(p, r)) A++;
  }
  return [A, B];
}

function kGewicht(k) { let n = 0; while (k) { n += k % 2; k = Math.floor(k / 2); } return n; }
function kBitLaenge(k) { let n = 0; while (k) { n++; k = Math.floor(k / 2); } return n; }

/* Minimale Termzahl einer Summe aus ± Zweierpotenzen (DP, unabhängig vom
   NAF-Verlauf des Entwurfs: 15 → 2 Terme, 11 → 3 Terme) */
function kNafTerme(k) {
  const memo = new Map();
  const f = (n) => {
    if (n === 0) return 0;
    if (memo.has(n)) return memo.get(n);
    const r = n % 2 === 0 ? f(n / 2)
      : n === 1 ? 1
        : 1 + Math.min(f((n - 1) / 2), f((n + 1) / 2));
    memo.set(n, r);
    return r;
  };
  return f(k);
}

/* Kern-Selbsttest an der Referenzkurve y² = x³ + 2x + 2 mod 17 */
function kernSelbsttest() {
  const fehler = [];
  const a = 2, b = 2, p = 17, P = [5, 1];
  const gleich = (was, x, y) => { if (String(x) !== String(y)) fehler.push(`${was}: ${x} ≠ ${y}`); };
  gleich("P auf Kurve", kAufKurve(5, 1, a, b, p), true);
  gleich("2P", kAdd(P, P, a, p).join(","), "6,3");
  gleich("P+(6,3)", kAdd(P, [6, 3], a, p).join(","), "10,6");
  gleich("P+(−P)", kAdd(P, [5, 16], a, p), null);
  gleich("13P", kMul(13, P, a, p).join(","), "16,4");
  gleich("Ordnung", kOrdnung(P, a, p), 19);
  gleich("#E", kAnzahl(a, b, p), 19);
  gleich("NAF 15", kNafTerme(15), 2);
  gleich("NAF 11", kNafTerme(11), 3);
  return fehler;
}

/* ---------- Frage parsen (nur Zahlen aus dem Fragetext) ---------- */

function kurveAus(frage) {
  const m = frage.match(/y² = x³ \+ (\d+)x \+ (\d+) mod (\d+)/);
  return m ? { a: +m[1], b: +m[2], p: +m[3] } : null;
}

function punkteAus(frage) {
  return (frage.match(/\((\d+), (\d+)\)/g) || []).map((s) => s.match(/\d+/g).map(Number));
}

function gleich(t, mine, was) {
  const x = Array.isArray(t) ? t.join(",") : String(t);
  const y = Array.isArray(mine) ? mine.join(",") : String(mine);
  return x === y ? null : `${was}: Antwort ${x}, nachgerechnet ${y}`;
}

/* ---------- Nachrechnung je Technik (Antwort unabhängig kontrolliert) ---------- */

const CHECKS = {
  206(t, fr) {                                     /* Auswertung */
    const k = kurveAus(fr); const x = fr.match(/an der Stelle x = (\d+)/);
    if (!k || !x) return "Frage unlesbar";
    return gleich(t, kMod((+x[1]) ** 3 + k.a * +x[1] + k.b, k.p), "y²");
  },
  207(t, fr) {                                     /* Zugehörigkeit */
    const k = kurveAus(fr); const P = punkteAus(fr)[0];
    if (!k || !P) return "Frage unlesbar";
    return gleich(t, kAufKurve(P[0], P[1], k.a, k.b, k.p), "Zugehörigkeit");
  },
  208(t, fr) {                                     /* Diskriminante 4a³+27b² */
    const k = kurveAus(fr);
    if (!k) return "Frage unlesbar";
    return gleich(t, kMod(4 * k.a ** 3 + 27 * k.b * k.b, k.p), "4a³+27b²");
  },
  209(t, fr) {                                     /* Negation */
    const k = kurveAus(fr); const P = punkteAus(fr)[0];
    if (!k || !P) return "Frage unlesbar";
    const n = [P[0], kMod(-P[1], k.p)];
    return gleich(t, n, "−P") || (kAufKurve(n[0], n[1], k.a, k.b, k.p) ? null : "−P liegt nicht auf der Kurve");
  },
  210(t, fr) {                                     /* Addition (Ergebnis und O-Fall) */
    const k = kurveAus(fr); const pq = punkteAus(fr);
    if (!k || pq.length < 2) return "Frage unlesbar";
    const S = kAdd(pq[0], pq[1], k.a, k.p);
    if (!S) return "O-Fall: P + Q = O, aber Frage verlangt eintippbares Paar";
    return gleich(t, S, "P+Q") || (kAufKurve(S[0], S[1], k.a, k.b, k.p) ? null : "Ergebnis liegt nicht auf der Kurve");
  },
  211(t, fr) {                                     /* Verdopplung */
    const k = kurveAus(fr); const P = punkteAus(fr)[0];
    if (!k || !P) return "Frage unlesbar";
    const S = kAdd(P, P, k.a, k.p);
    if (!S) return "O-Fall: 2P = O (y = 0) als Paar gefragt";
    return gleich(t, S, "2P") || (kAufKurve(S[0], S[1], k.a, k.b, k.p) ? null : "Ergebnis liegt nicht auf der Kurve");
  },
  212(t, fr) {                                     /* Steigung via Inverse */
    const k = kurveAus(fr); const pq = punkteAus(fr);
    if (!k) return "Frage unlesbar";
    if (/Verdopplungs-Steigung/.test(fr)) {
      const P = pq[0];
      if (!P) return "Frage unlesbar";
      return gleich(t, kMod(3 * P[0] * P[0] + k.a, k.p) * kInv(2 * P[1], k.p) % k.p, "λ (2y)");
    }
    if (pq.length < 2) return "Frage unlesbar";
    return gleich(t, kMod(pq[1][1] - pq[0][1], k.p) * kInv(pq[1][0] - pq[0][0], k.p) % k.p, "λ (Sekante)");
  },
  213(t, fr) {                                     /* Ja/Nein: P + Q = O? */
    const k = kurveAus(fr); const pq = punkteAus(fr);
    if (!k || pq.length < 2) return "Frage unlesbar";
    const istO = pq[1][0] === pq[0][0] && kMod(pq[0][1] + pq[1][1], k.p) === 0;
    return gleich(t, istO, "P+Q = O?");
  },
  214(t, fr) {                                     /* Vielfache kP */
    const k = kurveAus(fr); const P = punkteAus(fr)[0]; const kk = fr.match(/Was ist (\d+)P/);
    if (!k || !P || !kk) return "Frage unlesbar";
    const S = kMul(+kk[1], P, k.a, k.p);
    if (!S) return "O-Fall: kP = O, aber Antwort sollte Paar sein";
    return gleich(t, S, "kP") || (kAufKurve(S[0], S[1], k.a, k.b, k.p) ? null : "kP liegt nicht auf der Kurve");
  },
  215(t, fr) {                                     /* Zerlegung: fehlender Term */
    const kk = fr.match(/für (\d+)P:/);
    if (!kk) return "Frage unlesbar";
    const k = +kk[1];
    const m = fr.match(/heißt (\d+) = ([\d? +]+)\./);
    if (!m) return "Frage ohne Zerlegung („k = 16 + ? + 2“ erwartet)";
    if (+m[1] !== k) return "Zerlegung nennt falschen Skalar";
    if (kGewicht(k) !== 3) return `Skalar ${k} hat ${kGewicht(k)} Einsen — genau 3 erwartet`;
    const teile = m[2].split(" + ").map((s) => s.trim());
    if (teile.length !== 3) return `${teile.length} Terme statt 3`;
    if (teile.filter((s) => s === "?").length !== 1) return "genau ein „?“ erwartet";
    const istPot = (n) => n > 0 && (n & (n - 1)) === 0;
    if (!teile.every((s) => s === "?" || istPot(+s))) return "Terme sind nicht alles Zweierpotenzen";
    const genannt = teile.filter((s) => s !== "?").map(Number);
    if (new Set(genannt).size !== genannt.length) return "doppelte Terme";
    const bits = [];
    for (let q = 1; q <= k; q *= 2) if (k & q) bits.push(q);
    if (!genannt.every((v) => bits.includes(v))) return "genannte Terme passen nicht zur Binärform";
    const fehlt = bits.find((b) => !genannt.includes(b));
    if (genannt.reduce((a, b) => a + b, 0) + fehlt !== k) return "Summe der Terme ≠ Skalar";
    return gleich(t, fehlt, "fehlender Term");
  },
  216(t, fr) {                                     /* Punktordnung */
    const k = kurveAus(fr); const P = punkteAus(fr)[0];
    if (!k || !P) return "Frage unlesbar";
    const o = kOrdnung(P, k.a, k.p);
    if (o < 0) return "Ordnung > 400 — Endlosschleife?";
    return gleich(t, o, "Ordnung");
  },
  217(t, fr) {                                     /* Skalar mod Ordnung */
    const m = fr.match(/Ordnung (\d+)\. Gib (\d+)P als rP/);
    if (!m) return "Frage unlesbar";
    return gleich(t, kMod(+m[2], +m[1]), "r");
  },
  218(t, fr) {                                     /* Aufzählung via quadratische Reste */
    const k = kurveAus(fr);
    if (!k) return "Frage unlesbar";
    const [A, B] = kQuadAnzNull(k.a, k.b, k.p);
    const hint = fr.match(/Quadrate: (\d+) x-Wert(?:e)?, Null: (\d+) x-Wert(?:e)?/);
    if (hint && (+hint[1] !== A || +hint[2] !== B)) return `Hinweis falsch: Quadrate ${hint[1]}, Null ${hint[2]} statt ${A}/${B}`;
    return gleich(t, kAnzahl(k.a, k.b, k.p), "#E");
  },
  219(t, fr) {                                     /* Hasse-Schranke ⌊2√p⌋ */
    const m = fr.match(/über F_(\d+)/);
    if (!m) return "Frage unlesbar";
    return gleich(t, Math.floor(2 * Math.sqrt(+m[1])), "⌊2√p⌋");
  },
  220(t, fr) {                                     /* NAF-Terme */
    const m = fr.match(/Form von (\d+)/);
    if (!m) return "Frage unlesbar";
    return gleich(t, kNafTerme(+m[1]), "Terme");
  },
};

/* schritte-Prüfer: jede Zahl einer schritte-Zeile gegen den Kern halten.
   Erlaubt sind: Zahlen aus dem Kern (Parameter, Koordinaten, k, λ, x₃/y₃,
   Inverses, Potenzen), p − x, Reduktion mod p und Summe/Differenz/Produkt
   zweier erlaubter Zahlen derselben Zeile. Ohne schritte: Meldung
   „keine schritte" — mit schritte: echte Zahl-für-Zahl-Prüfung. */
function schrittePruefen(auf) {
  const schritte = auf && auf.schritte;
  if (!Array.isArray(schritte) || schritte.length === 0) return { meldung: "keine schritte", fehler: [] };
  const fehler = [];
  const k = kurveAus(auf.frage || "");
  const p = k ? k.p : 0, punkte = punkteAus(auf.frage || "");
  const erlaubt = new Set([0]);
  if (k) {
    erlaubt.add(k.a); erlaubt.add(k.b); erlaubt.add(p);
    for (const P of punkte) {
      erlaubt.add(P[0]); erlaubt.add(P[1]); erlaubt.add(kMod(-P[1], p));
      erlaubt.add(P[0] ** 3); erlaubt.add(P[0] ** 3 + k.a * P[0] + k.b);
      erlaubt.add(3 * P[0] * P[0]); erlaubt.add(3 * P[0] * P[0] + k.a); erlaubt.add(2 * P[1]);
      const o = kOrdnung(P, k.a, p);
      if (o > 0) erlaubt.add(o);
    }
    /* Kernwerte der Aufgabe vorbereiten: λ, x₃, y₃, Inverses */
    for (const P of punkte) {
      for (const Q of punkte) {
        const gleichX = P[0] === Q[0];
        const nenner = gleichX ? 2 * P[1] : Q[0] - P[0];
        const zaehler = gleichX ? 3 * P[0] * P[0] + k.a : Q[1] - P[1];
        const lam = kMod(zaehler, p) * kInv(nenner, p) % p;
        const S = kAdd(P, Q, k.a, p);
        erlaubt.add(kMod(zaehler, p)); erlaubt.add(kMod(nenner, p));
        erlaubt.add(kInv(nenner, p)); erlaubt.add(lam);
        if (S) { erlaubt.add(S[0]); erlaubt.add(S[1]); erlaubt.add(lam * (P[0] - S[0]) - P[1]); }
      }
      /* Kette der Vielfachen P, 2P, 3P … (Ordnung, Double-and-Add) */
      let R = P;
      for (let i = 2; i <= 12 && R; i++) {
        const nenner2 = R[0] === P[0] ? 2 * P[1] : P[0] - R[0];
        const zaehler2 = R[0] === P[0] ? 3 * R[0] * R[0] + k.a : P[1] - R[1];
        const lam2 = kMod(zaehler2, p) * kInv(nenner2, p) % p;
        const V = kAdd(R, P, k.a, p);
        erlaubt.add(kMod(zaehler2, p)); erlaubt.add(kMod(nenner2, p));
        erlaubt.add(kInv(nenner2, p)); erlaubt.add(lam2);
        if (V) { erlaubt.add(V[0]); erlaubt.add(V[1]); erlaubt.add(lam2 * (R[0] - V[0]) - R[1]); }
        R = V;
      }
    }
    erlaubt.add(4 * k.a ** 3); erlaubt.add(27 * k.b * k.b); erlaubt.add(4 * k.a ** 3 + 27 * k.b * k.b);
    /* 218 (Aufzählung über quadratische Reste): die x-Werte laufen
       vollständig von 0 bis p − 1 — sie sind Aufzählungsindex, kein Ergebnis. */
    if (p > 0 && /Quadrate: \d+/.test(auf.frage)) {
      for (let x = 0; x < p; x++) erlaubt.add(x);
    }
  }
  const kk = (auf.frage.match(/(?:Was ist |für |Form von |Gib )(\d+)P/) || [])[1];
  if (kk) erlaubt.add(+kk);
  for (let i = 0; i <= 10; i++) erlaubt.add(2 ** i);
  /* Auch alle Zahlen der Frage sind gegebene Werte (x, Punkte, k, p …) */
  for (const m of (auf.frage.match(/\d+/g) || [])) erlaubt.add(+m);
  /* Zeile für Zeile: jede Zahl muss im Kern stehen oder aus bereits
     erklärten Zahlen (Kern + frühere Zeilen + schon erklärte Zahlen
     derselben Zeile) ableitbar sein: +, −, ×, ⌊÷⌋, mod p, p − x.
     Keine Tautologie: eine unerklärte Zahl erklärt sich nicht selbst. */
  const erklaert = new Set(erlaubt);
  schritte.forEach((s, i) => {
    const text = typeof s === "string" ? s : String((s && s.text) || "");
    const zeile = text.replace(/−/g, "-").replace(/–/g, "-").replace(/\d+₂/g, "BIN").replace(/Nr\. \d+/g, "REF");
    const zahlen = [...new Set((zeile.match(/\d+/g) || []).map(Number))];
    const offen = zahlen.filter((n) => !erklaert.has(n));
    for (let runde = 0; runde < 10 && offen.length; runde++) {
      const liste = [...erklaert];
      for (let idx = offen.length - 1; idx >= 0; idx--) {
        if (ableitbar(offen[idx], liste, erklaert, p)) { erklaert.add(offen[idx]); offen.splice(idx, 1); }
      }
    }
    offen.forEach((n) => fehler.push(`schritte[${i}]: Zahl ${n} nicht aus dem Kern nachvollziehbar („${text.slice(0, 60)}…")`));
  });
  return { meldung: null, fehler };
}

/* Ist n aus bereits erklärten Zahlen u ableitbar? */
function ableitbar(n, liste, menge, p) {
  for (const u of liste) {
    if (p > 0 && kMod(u, p) === n) return true;                   /* mod p */
    if (p > 0 && u > 0 && u < p && p - u === n) return true;       /* p − x */
    if (u > 0 && Math.floor(Math.sqrt(u)) === n) return true;      /* ⌊√u⌋ (nahe Quadrat) */
    if (u > 0 && Math.round(Math.sqrt(u)) === n) return true;      /* gerundete Wurzel */
    if (n === (u + 1) * (u + 1) || n === (u - 1) * (u - 1)) return true;  /* (u±1)² */
    if (menge.has(n - u) || menge.has(u - n)) return true;         /* u+v=n bzw. u−v=n */
    if (u !== 0 && n % u === 0 && menge.has(n / u)) return true;   /* u·v=n */
    if (n > 0 && u >= n) {
      const q = Math.floor(u / n);                                /* ⌊u/v⌋=n → v nahe u/n */
      if (q !== 0 && menge.has(q) && Math.floor(u / q) === n) return true;
      if (q + 1 > 0 && menge.has(q + 1) && Math.floor(u / (q + 1)) === n) return true;
    }
  }
  return false;
}

/* ---------- Lauf: Draws ziehen, Nachrechnung (+ Regeln optional) ---------- */

function durchlauf(mitRegeln) {
  const kat = KRYPTO_KATS.find((k) => k.id === "k11");
  if (!kat) return { anzahl: 0, fehler: [], meldung: "k11 nicht geladen", techStatus: {}, regel: null };
  const fehler = [];
  let anzahl = 0, ohneSchritte = 0, mitSchritte = 0, abstuerze = 0;
  const techStatus = {};       /* nr → { ok, erstes } */
  const regel = mitRegeln ? { moduln: {}, k214: [], k216: [], k217: [], k218: [], k219: {}, k215: [] } : null;

  kat.techniken.forEach((t) => {
    if (!t.gen) return;
    for (let stufe = 1; stufe <= 3; stufe++) {
      for (let i = 0; i < DRAWS; i++) {
        let auf = null;
        try { auf = t.gen(stufe); } catch (e) {
          abstuerze++;
          if (!techStatus[t.nr]) techStatus[t.nr] = { ok: 0, erstes: `Absturz: ${e.message}` };
          continue;
        }
        if (!auf || !auf.frage || auf.antwort === null || auf.antwort === undefined) {
          if (!techStatus[t.nr]) techStatus[t.nr] = { ok: 0, erstes: "Aufgabe leer/null" };
          continue;
        }
        anzahl++;
        const sch = schrittePruefen(auf);
        sch.fehler.forEach((x) => fehler.push(`T${t.nr} S${stufe}: ${x}`));
        if (sch.meldung) ohneSchritte++; else mitSchritte++;
        if (regel) sammelRegel(regel, t.nr, stufe, auf);
        const pruef = CHECKS[t.nr];
        if (!pruef) { if (!techStatus[t.nr]) techStatus[t.nr] = { ok: 0, erstes: "kein Check definiert" }; continue; }
        let fund = null;
        try { fund = pruef(auf.antwort, auf.frage); } catch (e) { fund = `Check abgestürzt: ${e.message}`; }
        if (!techStatus[t.nr]) techStatus[t.nr] = { ok: 0, erstes: null };
        if (fund) { if (!techStatus[t.nr].erstes) techStatus[t.nr].erstes = `S${stufe} ${fund}`; fehler.push(`T${t.nr} S${stufe}: ${fund}`); }
        else techStatus[t.nr].ok++;
      }
    }
  });
  return { anzahl, fehler, abstuerze, ohneSchritte, mitSchritte, techStatus, regel };
}

/* ---------- Zahlenwahl-Regeln (S2.3) — läuft NUR standalone ---------- */

function sammelRegel(regel, nr, stufe, auf) {
  const fr = auf.frage;
  const k = kurveAus(fr);
  if (regel.moduln[nr] === undefined) regel.moduln[nr] = {};
  if (k) {
    regel.moduln[nr][stufe] = regel.moduln[nr][stufe] || new Set();
    regel.moduln[nr][stufe].add(k.p);
  }
  if (nr === 214) {
    const m = fr.match(/Was ist (\d+)P/);
    if (m) regel.k214.push({ stufe, k: +m[1] });
  }
  if (nr === 215) regel.k215.push({ stufe, zerlegung: /\?/.test(fr) && / = [\d? +]+\./.test(fr) });
  if (nr === 216) regel.k216.push({ stufe, ord: auf.antwort });
  if (nr === 217) {
    const m = fr.match(/Ordnung (\d+)\. Gib (\d+)P/);
    if (m) regel.k217.push({ stufe, k: +m[2] });
  }
  if (nr === 218) {
    const m = fr.match(/mod (\d+)/);
    if (m) regel.k218.push(+m[1]);
  }
  if (nr === 219) {
    const m = fr.match(/über F_(\d+)/);
    if (m) {
      regel.k219[stufe] = regel.k219[stufe] || new Set();
      regel.k219[stufe].add(fr);
    }
  }
}

function regelnPruefen(regel) {
  const roh = [];
  const erlaubeP = new Set([5, 7, 11, 13, 17]);
  /* Moduln nur 5, 7, 11, 13, 17 — nicht 19/23 (219 ist Hasse, keine Kurve) */
  for (const nrS of Object.keys(regel.moduln)) {
    const nr = +nrS;
    if (nr === 219) continue;
    for (const stufeS of Object.keys(regel.moduln[nr])) {
      for (const p of regel.moduln[nr][stufeS]) {
        if (!erlaubeP.has(p)) roh.push(`Modul ${p} bei Technik ${nr}, Stufe ${stufeS} — erlaubt nur 5/7/11/13/17`);
      }
    }
  }
  for (const { stufe, k } of regel.k214) {
    const max = stufe === 1 ? 4 : stufe === 2 ? 6 : 8;
    if (k > max) roh.push(`214 Stufe ${stufe}: kP mit k = ${k} — erlaubt bis ${max}`);
  }
  if (!regel.k216.length) roh.push("216: keine Ordnungs-Aufgabe gefallen");
  for (const { stufe, ord } of regel.k216) {
    if (ord > 7) roh.push(`216 Stufe ${stufe}: Ordnung ${ord} — höchstens 7`);
    const ok = stufe === 1 ? ord === 2 || ord === 5 : ord === 5 || ord === 7;
    if (!ok) roh.push(`216 Stufe ${stufe}: Ordnung ${ord} — Stufe ${stufe} erwartet ${stufe === 1 ? "2 oder 5" : "5 oder 7"}`);
  }
  for (const { k } of regel.k217) {
    if (k >= 1000) roh.push(`217: Skalar ${k} — höchstens dreistellig`);
  }
  for (const p of regel.k218) {
    if (p !== 5 && p !== 7) roh.push(`218: Modul ${p} — nur p = 5 oder 7`);
  }
  for (const stufeS of Object.keys(regel.k219)) {
    const n = regel.k219[stufeS].size;
    if (n <= 4) roh.push(`219 Stufe ${stufeS}: nur ${n} verschiedene Aufgaben — mehr Primzahlen bis 101 nötig`);
  }
  const k215schlecht = regel.k215.filter((x) => !x.zerlegung).length;
  if (regel.k215.length && k215schlecht) roh.push(`215: ${k215schlecht} Draw(s) ohne Zerlegungsfrage („22 = 16 + ? + 2“)`);
  if (!regel.k215.length) roh.push("215: keine Aufgabe gefallen");
  /* doppelte Funde (gleicher Text) zusammenfassen: "x (n-mal)" */
  const zaehl = new Map();
  for (const b of roh) zaehl.set(b, (zaehl.get(b) || 0) + 1);
  const befunde = [...zaehl.entries()].map(([b, n]) => n > 1 ? `${b} (${n}-mal)` : b);
  return befunde;
}

/* ---------- Standalone: laden, laufen, Stresstest ---------- */

function lade() {
  if (typeof KRYPTO_KATS !== "undefined" && KRYPTO_KATS.some((k) => k.id === "k11")) return;
  for (const rel of ["krypto/helpers.js", "krypto/k11_kurven.js"]) {
    const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
    vm.runInThisContext(code, { filename: rel });
  }
}

function stresstest() {
  const kat = KRYPTO_KATS.find((k) => k.id === "k11");
  let abstuerze = 0, leer = 0, gesamt = 0;
  const beispiele = [];
  kat.techniken.filter((t) => t.gen).forEach((t) => {
    for (let stufe = 1; stufe <= 3; stufe++) {
      let f = 0, l = 0;
      for (let i = 0; i < DURCHLAEUFE; i++) {
        try {
          const task = t.gen(stufe);
          if (!task || !task.frage) {
            l++;
            if (l <= 1 && beispiele.length < 5) beispiele.push(`Technik ${t.nr}, Stufe ${stufe}: leer/null`);
          }
        } catch (e) {
          f++;
          if (beispiele.length < 5) beispiele.push(`Technik ${t.nr}, Stufe ${stufe}: ${e.message}`);
        }
      }
      gesamt += DURCHLAEUFE;
      abstuerze += f;
      leer += l;
      if (f || l) console.log(`Technik ${t.nr} · Stufe ${stufe}: Abstürze ${f}, leer ${l}`);
    }
  });
  console.log(`k11-Generatoren (${kat.techniken.filter((t) => t.gen).length} Techniken, je 3 Stufen): ` +
    `${gesamt} Aufrufe — Abstürze: ${abstuerze}, leer/null: ${leer}`);
  beispiele.forEach((b) => console.log("  Beispiel: " + b));
  return abstuerze + leer;
}

function nachrechnenLaufen() {
  const rep = durchlauf(true);
  const teile = [];
  for (const nr of Object.keys(rep.techStatus).map(Number).sort((a, b) => a - b)) {
    const s = rep.techStatus[nr];
    teile.push(`${nr} ${s.erstes ? "FEHLER:" + s.erstes : "ok"}`);
  }
  console.log(`k11-Nachrechnung: ${rep.anzahl} Draws (30 je Technik und Stufe) — FEHLER: ${rep.fehler.length}, ` +
    `schritte: ${rep.mitSchritte} mit / ${rep.ohneSchritte} ohne`);
  rep.techStatus && teile.forEach((x) => console.log("  " + x));
  const gruppe = {};
  rep.fehler.forEach((f) => { const m = f.match(/^T(\d+)/); const kx = m ? "T" + m[1] : "?"; gruppe[kx] = (gruppe[kx] || 0) + 1; });
  const g = Object.keys(gruppe).sort((a, b) => a - b).map((kx) => `${kx}: ${gruppe[kx]}`).join(", ");
  if (g) console.log(`Fehler je Technik: ${g}`);
  return rep;
}

module.exports = {
  /* test.js-Hook: NUR Nachrechnung + schritte-Prüfung, keine Regeln */
  start() {
    lade();
    const rep = durchlauf(false);
    return {
      anzahl: rep.anzahl,
      fehler: rep.fehler,
      abstuerze: rep.abstuerze,
      meldung: rep.ohneSchritte && rep.mitSchritte ? "schritte teils vorhanden" : rep.ohneSchritte ? "keine schritte (Entwurf)" : "",
    };
  },
  regelnPruefen,
  schrittePruefen,
  CHECKS,
};

if (require.main === module) {
  lade();
  const kernFehler = kernSelbsttest();
  console.log(`Kern-Selbsttest (Referenzkurve mod 17): ${kernFehler.length ? "FEHLER — " + kernFehler.join("; ") : "ok"}`);
  const rep = nachrechnenLaufen();
  rep.fehler.slice(0, 10).forEach((x) => console.log("  [Nachrechnung] " + x));
  const befunde = regelnPruefen(rep.regel);
  const gruppen = {};
  for (const b of befunde) {
    const m = b.match(/^Modul \d+ bei Technik (\d+)/);
    const key = m ? `Modul T${m[1]}` : ((b.match(/^(\d+)/) || [])[1] || "Modul");
    gruppen[key] = (gruppen[key] || 0) + 1;
  }
  console.log(`Zahlenwahl-Regeln (S2.3) — BEFUNDE am Entwurf: ${befunde.length} — ` +
    Object.keys(gruppen).sort().map((k) => `${k}: ${gruppen[k]}`).join(", "));
  befunde.slice(0, 20).forEach((x) => console.log("  [Regel] " + x));
  if (befunde.length > 20) console.log(`  … und ${befunde.length - 20} weitere`);
  const stress = stresstest();
  process.exit(rep.fehler.length || kernFehler.length || stress || befunde.length ? 1 : 0);
}
