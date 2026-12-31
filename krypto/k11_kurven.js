"use strict";

/* Kategorie 11: Elliptische Kurven (Techniken 206–220)
   Punkte: Paare [x, y] mit Koordinaten 0…p−1; O (unendlich ferner Punkt) = null.
   O ist nicht eintippbar (Format "paar") — Fragen rund um O laufen deshalb über
   Ja/Nein (213) oder ganze Zahlen (216, 217); als Ergebnis fällt O nie an.
   Referenzkurve im Lexikon: y² = x³ + 2x + 2 mod 17 mit P = (5, 1),
   2P = (6, 3), 3P = (10, 6), 4P = (3, 1), 8P = (13, 7), 13P = (16, 4),
   12P = (0, 11) und Gruppenordnung 19 — alle Werte einzeln nachgerechnet. */

/* Primzahlen je Stufe (S2.3): nur kopfrechenbare Module — auf schwer auch 17,
   keine 19/23. Gilt für alle Techniken der Station. */
const P_LEICHT = [5, 7, 11], P_MITTEL = [13], P_SCHWER = [17];

/* Kurve y² = x³ + ax + b mod p suchen: nicht singulär (4a³ + 27b² ≢ 0 mod p).
   a ≥ 2 und b ≥ 1, damit der Fragetext immer die Form "x³ + ax + b" hat. */
function kurveSuchen(pListe) {
  for (let i = 0; i < 300; i++) {
    const p = wahle(pListe);
    const a = ri(2, p - 1), b = ri(1, p - 1);
    if (mod(4 * a * a * a + 27 * b * b, p) !== 0) return { p, a, b };
  }
  return null;
}

/* Wie kurveSuchen, aber mit Liste aller affinen Punkte (für Punktaufgaben) */
function kurveMitPunkten(pListe, minPunkte) {
  for (let i = 0; i < 500; i++) {
    const k = kurveSuchen(pListe);
    if (!k) break;
    const punkte = [];
    for (let x = 0; x < k.p; x++) {
      const r = mod(x * x * x + k.a * x + k.b, k.p);
      for (let y = 0; y < k.p; y++) if (y * y % k.p === r) punkte.push([x, y]);
    }
    if (punkte.length >= (minPunkte || 4)) return { p: k.p, a: k.a, b: k.b, punkte };
  }
  return null;
}

/* Zwei Kurvenpunkte mit verschiedener x-Koordinate (P + Q ist dann nie O) */
function zweiPunkte(k) {
  const P = wahle(k.punkte);
  const kandidaten = k.punkte.filter((q) => q[0] !== P[0]);
  return kandidaten.length ? [P, wahle(kandidaten)] : null;
}

function kurvenText(k) { return `y² = x³ + ${k.a}x + ${k.b} mod ${k.p}`; }
function punktStr(P) { return `(${P[0]}, ${P[1]})`; }

/* ---------- Schritt-Bauer für 206–213 (S2) ----------
   Eine kleine Rechnung je Zeile. Läuft ein Ergebnis über p, steht der
   Vielfachen-Abzug gleich am Zeilenende („512 = 30 × 17 + 2"), negative
   Zwischenwerte werden über den negativen Rest verkleinert (Nr. 98). */

/* Negative Zwischenergebnisse mit dem echten Minuszeichen zeigen */
function negStr(v) { return v < 0 ? `−${-v}` : String(v); }

/* SN2: Zwischenwerte zuerst mod p verkleinern („36 ≡ 2 (mod 17) → 2 × 6 = 12"
   statt „36 × 6 = 216"), Faktoren über p/2 als negative Reste (Nr. 98),
   Rest 0 heißt „Rest 0". */
function mulSchritt(prefix, a, b, p, nr) {
  const am = mod(a, p), bm = mod(b, p);
  const negA = 2 * am > p, negB = 2 * bm > p;
  const va = negA ? am - p : am, vb = negB ? bm - p : bm;
  const e = va * vb, m = mod(e, p);
  /* Herkunft nur zeigen, wenn a nicht schon sein Rest ist (36 → 2) und
     nicht schon als negativer Rest da stand („−3" bleibt „−3"). */
  const stA = negA ? (a !== am - p ? `${a} ≡ −${p - am} (mod ${p})` : "")
    : a !== am && a !== am - p ? `${a} ≡ ${am} (mod ${p})` : "";
  const stB = negB ? (b !== bm - p ? `${b} ≡ −${p - bm} (mod ${p})` : "")
    : b !== bm && b !== bm - p ? `${b} ≡ ${bm} (mod ${p})` : "";
  const kopf = stA === stB && stA ? stA : [stA, stB].filter(Boolean).join(", ");
  let t;
  if (negA || negB) {
    const fakt = `${negA ? `(−${p - am})` : am} × ${negB ? `(−${p - bm})` : bm}`;
    t = `${prefix}${kopf ? kopf + " → " : ""}${fakt} = ${negStr(e)}` +
      (mod(e, p) === 0 ? " ≡ 0 (mod " + p + ")" : e === m ? "" : ` ≡ ${m} (mod ${p})`);
  } else {
    t = `${prefix}${kopf ? kopf + " → " : ""}${am} × ${bm} = ${e}`;
    if (e >= p) t += e % p === 0
      ? ` = ${Math.floor(e / p)} × ${p}, Rest 0`
      : ` = ${Math.floor(e / p)} × ${p} + ${e % p}`;
  }
  return { text: t + ".", nr };
}

function addSchritt(prefix, a, b, p, nr) {
  const e = a + b;
  let t = `${prefix}${a} + ${b} = ${e}`;
  if (e >= p) t += e % p === 0
    ? ` = ${Math.floor(e / p)} × ${p}, Rest 0`
    : ` = ${Math.floor(e / p)} × ${p} + ${e % p}`;
  return { text: t + ".", nr };
}

function subSchritt(prefix, a, b, p, nr) {
  const d = a - b;
  let t = `${prefix}${a} − ${b} = ${negStr(d)}`;
  if (d < 0) t += ` ≡ ${mod(d, p)} (mod ${p})`;
  return { text: t + ".", nr };
}

/* Inverses durch Ausprobieren (Nr. 111): n × x = Vielfaches von p plus 1 */
function invSchritt(nenner, p) {
  if (nenner === 1) return { text: `Der Nenner ist 1 — sein Inverses ist ebenfalls 1.` };
  let inv = 1;
  while (nenner * inv % p !== 1) inv++;
  const e = nenner * inv;
  return {
    text: `${nenner} × ${inv} = ${e} = ${(e - 1) / p} × ${p} + 1, also ${inv} ist das Inverse von ${nenner}.`,
    nr: 111,
  };
}

/* Rechte Seite x³ + a·x + b mod p als Schritte; liefert { schritte, r }.
   Große x zuerst verkleinern: x ≡ −(p − x), dann (p − x)³ — das hält alle
   Produkte unter 512 (Nr. 98 für den negativen Rest). */
function rechtsSeite(a, b, p, x) {
  const s = [];
  let x3m;
  if (x === 0) {
    s.push({ text: `x³ = 0 und ${a}·x = 0, also y² ≡ ${b} (mod ${p}).` });
    return { schritte: s, r: b };
  }
  if (2 * x < p) {
    const xx = x * x;
    s.push(mulSchritt("x³ = ", x, x, p));
    if (xx !== x) s.push(mulSchritt("", xx, x, p));   /* bei x = 1 wäre die Zeile doppelt */
    x3m = (x * x * x) % p;
  } else {
    const k = p - x;
    if (k === 1) {
      s.push({ text: `${x} ≡ −1 (mod ${p}), also x³ ≡ −1 ≡ ${p - 1} (mod ${p}).`, nr: 98 });
      x3m = p - 1;
    } else {
      const t3 = (k * k * k) % p;
      s.push({ text: `${x} ≡ −${k} (mod ${p}).`, nr: 98 });
      s.push(mulSchritt("", k, k, p));
      s.push(mulSchritt("", k * k, k, p));
      s.push(t3 === 0
        ? { text: `x³ ≡ 0 (mod ${p}).` }
        : { text: `x³ ≡ −${t3} ≡ ${p - t3} (mod ${p}).` });
      x3m = mod(-t3, p);
    }
  }
  s.push(mulSchritt("a·x = ", a, x, p));
  const axm = (a * x) % p;
  const s1m = (x3m + axm) % p;
  s.push(addSchritt("", x3m, axm, p));
  s.push(addSchritt("", s1m, b, p));
  return { schritte: s, r: (s1m + b) % p };
}

/* NAF (kürzeste Signed-Digit-Form) von k: Terme als Werte, z. B. 15 → [16, −1] */
function nafTeile(k) {
  let z = k, i = 0;
  const teile = [];
  while (z > 0) {
    if (z & 1) {
      if (z % 4 === 3) { teile.push(-(2 ** i)); z += 1; }
      else { teile.push(2 ** i); z -= 1; }
    }
    z >>= 1;
    i++;
  }
  return teile.reverse();
}

function nafText(k) {
  const t = nafTeile(k);
  let s = String(t[0]);
  for (let i = 1; i < t.length; i++) s += t[i] < 0 ? ` − ${-t[i]}` : ` + ${t[i]}`;
  return s;
}

KRYPTO_KATS.push({
  id: "k11",
  titel: "11. Elliptische Kurven",
  techniken: [
    {
      nr: 206, titel: "Kurvengleichung y² = x³ + a·x + b mod p auswerten", prio: 3,
      gen(stufe) {
        const k = kurveSuchen(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const x = ri(0, k.p - 1);
        const y2 = mod(x * x * x + k.a * x + k.b, k.p);
        const rs = rechtsSeite(k.a, k.b, k.p, x);
        const schritte = [
          { text: `Einsetzen: y² ≡ ${x}³ + ${k.a}·${x} + ${k.b} (mod ${k.p}).`, nr: 206 },
          ...rs.schritte,
          { text: `Ergebnis: ${y2}` },
        ];
        return {
          frage: `${kurvenText(k)}: was ist y² an der Stelle x = ${x}?`,
          antwort: y2,
          format: "int",
          weg: `${x}³ = ${x * x * x}; ${x * x * x} + ${k.a}·${x} + ${k.b} = ${x * x * x + k.a * x + k.b} → mod ${k.p}: ${y2}`,
          schritte,
          html: `<p>Einfach einsetzen und modulo p reduzieren — oft wird die Zahl erst nach dem Mod klein.</p>
            <p><b>Beispiel:</b> y² = x³ + 2x + 2 mod 17 an x = 5: 125 + 10 + 2 = 137 ≡ 137 − 8·17 = 1.</p>
            <p><b>Sonderfall:</b> Ist das Ergebnis KEIN Quadrat mod p, gibt es keinen Punkt mit diesem x (Technik 218).</p>`,
        };
      },
      html: `<p>Die Kurve besteht aus allen (x, y) mit y² ≡ x³ + ax + b (mod p) plus dem Punkt O.</p>
        <p><b>Beispiel:</b> y² = x³ + 2x + 2 mod 17: an x = 5 ist die rechte Seite 137 ≡ 1 = 1² → (5, 1) liegt auf der Kurve.</p>
        <p><b>Sonderfall:</b> p ist immer eine kleine Primzahl ≥ 5; alle Werte bleiben im Kopf rechenbar.</p>`,
    },
    {
      nr: 207, titel: "Punktzugehörigkeit prüfen", prio: 3,
      gen(stufe) {
        const k = kurveMitPunkten(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const ja = Math.random() < 0.5;
        let x, y;
        if (ja) {
          [x, y] = wahle(k.punkte);
        } else {
          /* y so ändern, dass der Punkt sicher NICHT auf der Kurve liegt:
             y' ∉ {y, p − y}, denn (p − y)² = y² wäre wieder ein Kurvenpunkt */
          const P = wahle(k.punkte);
          const werte = [];
          for (let t = 0; t < k.p; t++) if (t !== P[1] && t !== mod(-P[1], k.p)) werte.push(t);
          x = P[0];
          y = wahle(werte);
        }
        const r = mod(x * x * x + k.a * x + k.b, k.p);
        const rs = rechtsSeite(k.a, k.b, k.p, x);
        const schritte = [
          { text: `Zuerst die rechte Seite: x³ + ${k.a}·${x} + ${k.b} mod ${k.p}.`, nr: 206 },
          ...rs.schritte,
        ];
        if (y > 0) schritte.push(mulSchritt("y² = ", y, y, k.p));
        schritte.push(ja
          ? { text: `Antwort: Ja — beide Seiten sind ${r}.` }
          : { text: `Antwort: Nein — ${y * y % k.p} ist nicht ${r}.` });
        return {
          frage: `Liegt (${x}, ${y}) auf der Kurve ${kurvenText(k)}?`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `${x}³ + ${k.a}·${x} + ${k.b} ≡ ${r} und ${y}² ≡ ${y * y % k.p} → ja`
            : `${x}³ + ${k.a}·${x} + ${k.b} ≡ ${r}, aber ${y}² ≡ ${y * y % k.p} → nein`,
          schritte,
          html: `<p>Einsetzen und vergleichen: Der Punkt liegt genau dann auf der Kurve, wenn y² die rechte Seite ergibt.</p>
            <p><b>Beispiel:</b> (5, 1): 125 + 10 + 2 = 137 ≡ 1 = 1² → auf der Kurve. (5, 2): 2² = 4 ≠ 1 → nicht darauf.</p>
            <p><b>Sonderfall:</b> Ist x³ + a·x + b ≡ 0, liegt genau EIN Punkt (x, 0) — nicht zwei (Technik 218).</p>`,
        };
      },
      html: `<p>Punktzugehörigkeit heißt: y² ≡ x³ + a·x + b (mod p) — einsetzen, reduzieren, vergleichen.</p>
        <p><b>Beispiel:</b> (5, 1) auf y² = x³ + 2x + 2 mod 17: beide Seiten sind 1 → ja.</p>
        <p><b>Sonderfall:</b> Kein Quadrat als rechte Seite ⇒ gar kein Punkt mit diesem x.</p>`,
    },
    {
      nr: 208, titel: "Diskriminante −16(4a³+27b²) mod p", prio: 3,
      gen(stufe) {
        const k = kurveSuchen(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const d = mod(4 * k.a * k.a * k.a + 27 * k.b * k.b, k.p);
        const a3 = k.a ** 3 % k.p, a4m = 4 * k.a ** 3 % k.p, b27m = 27 * k.b * k.b % k.p;
        const schritte = [
          mulSchritt("a² = ", k.a, k.a, k.p),
          mulSchritt("a³ = ", k.a * k.a % k.p, k.a, k.p),
          mulSchritt("4a³ = ", a3, 4, k.p),
          mulSchritt("b² = ", k.b, k.b, k.p),
          { text: `27 = ${Math.floor(27 / k.p)} × ${k.p} + ${27 % k.p}, also 27 ≡ ${27 % k.p} (mod ${k.p}).` },
          mulSchritt("27b² = ", 27 % k.p, k.b * k.b % k.p, k.p),
          addSchritt("4a³ + 27b² = ", a4m, b27m, k.p),
          { text: `Ergebnis: ${d} — nicht 0, die Kurve ist glatt.` },
        ];
        return {
          frage: `Kurve ${kurvenText(k)}: was ist 4a³ + 27b² mod ${k.p}?`,
          antwort: d,
          format: "int",
          weg: `4·${k.a}³ = ${4 * k.a ** 3}; 27·${k.b}² = ${27 * k.b ** 2}; Summe ${4 * k.a ** 3 + 27 * k.b ** 2} → mod ${k.p}: ${d}`,
          schritte,
          html: `<p>Die Kurve ist genau dann singulär (Spitze/Knoten), wenn 4a³ + 27b² ≡ 0 mod p — dann existieren keine Inversen und die Punktaddition bricht.</p>
            <p><b>Beispiel:</b> y² = x³ + 2x + 2 mod 17: 4·8 + 27·4 = 32 + 108 = 140 ≡ 4 ≠ 0 → glatte Kurve.</p>
            <p><b>Sonderfall:</b> Die volle Diskriminante ist Δ = −16(4a³ + 27b²); der Faktor −16 ändert nichts am Nulltest.</p>`,
        };
      },
      html: `<p>4a³ + 27b² ≡ 0 (mod p) ist der Singularitäts-Test elliptischer Kurven.</p>
        <p><b>Beispiel:</b> a = 2, b = 2, p = 17: 140 ≡ 4 → nicht singulär.</p>
        <p><b>Sonderfall:</b> Nur nicht singuläre Kurven sind Gruppen — alle Aufgaben hier benutzen solche.</p>`,
    },
    {
      nr: 209, titel: "Punktnegation: −(x,y)=(x,−y mod p)", prio: 3,
      gen(stufe) {
        const k = kurveMitPunkten(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const mitY = k.punkte.filter((P) => P[1] !== 0);
        const P = wahle(mitY);
        const ny = mod(-P[1], k.p);
        const schritte = [
          { text: `−${P[1]} ≡ ${k.p} − ${P[1]} = ${ny} (mod ${k.p}).`, nr: 209 },
          { text: `Ergebnis: (${P[0]}, ${ny})` },
        ];
        return {
          frage: `P = ${punktStr(P)} liegt auf ${kurvenText(k)}. Was ist −P?`,
          antwort: [P[0], ny],
          format: "paar",
          weg: `−(x, y) = (x, −y): −${P[1]} ≡ ${k.p} − ${P[1]} = ${mod(-P[1], k.p)} mod ${k.p}`,
          schritte,
          html: `<p>Das Inverse eines Punktes ist seine Spiegelung an der x-Achse: x bleibt, y wird negiert (mod p).</p>
            <p><b>Beispiel:</b> −(5, 1) = (5, 16) mod 17, denn 16 = 17 − 1.</p>
            <p><b>Sonderfall:</b> Für y = 0 ist −P = P — solche Punkte haben Ordnung 2 (Technik 216).</p>`,
        };
      },
      html: `<p>Punktnegation: −(x, y) = (x, p − y) — wieder auf der Kurve, weil y² unverändert bleibt.</p>
        <p><b>Beispiel:</b> −(5, 1) = (5, 16) auf y² = x³ + 2x + 2 mod 17.</p>
        <p><b>Sonderfall:</b> P + (−P) = O (Technik 213) — die senkrechte Gerade an der Stelle x₁ von P durch beide Punkte.</p>`,
    },
    {
      nr: 210, titel: "Punktaddition", prio: 3,
      gen(stufe) {
        const k = kurveMitPunkten(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const pq = zweiPunkte(k);
        const [P, Q] = pq;
        const S = punktAdd(P, Q, k.p, k.a);
        const dym = mod(Q[1] - P[1], k.p), dxm = mod(Q[0] - P[0], k.p);
        const inv = inversMod(dxm, k.p);
        const lam = mod(dym * inv, k.p);
        const lam2m = lam * lam % k.p;
        const x3 = mod(lam2m - P[0] - Q[0], k.p);
        const um = mod(P[0] - x3, k.p);
        const y3 = mod(lam * um - P[1], k.p);
        const tx = lam2m - P[0] - Q[0], ty = lam * um % k.p - P[1];
        const schritte = [
          subSchritt("Zähler: ", Q[1], P[1], k.p),
          subSchritt("Nenner: ", Q[0], P[0], k.p),
          invSchritt(dxm, k.p),
          mulSchritt("λ = ", dym, inv, k.p),
          mulSchritt("λ² = ", lam, lam, k.p),
          { text: `x₃ = ${lam2m} − ${P[0]} − ${Q[0]} = ${negStr(tx)}${tx < 0 ? ` ≡ ${x3} (mod ${k.p})` : ""}.` },
          subSchritt("", P[0], x3, k.p),
          mulSchritt("", lam, um, k.p),
          { text: `y₃ = ${lam * um % k.p} − ${P[1]} = ${negStr(ty)}${ty < 0 ? ` ≡ ${y3} (mod ${k.p})` : ""}.` },
          { text: `Ergebnis: (${x3}, ${y3})` },
        ];
        return {
          frage: `P = ${punktStr(P)} und Q = ${punktStr(Q)} auf ${kurvenText(k)}. Was ist P + Q?`,
          antwort: S,
          format: "paar",
          weg: `λ = (${Q[1]} − ${P[1]})·(${Q[0] - P[0]})⁻¹ ≡ ${lam}; x = λ² − x₁ − x₂ ≡ ${S[0]}, y = λ(x₁ − x) − y₁ ≡ ${S[1]}`,
          schritte,
          html: `<p>Sekante durch P und Q: Steigung λ = (y₂ − y₁)/(x₂ − x₁) mod p (der Nenner wird über das Inverse dividiert), dann x = λ² − x₁ − x₂, y = λ(x₁ − x) − y₁.</p>
            <p><b>Beispiel:</b> P = (5, 1), Q = (6, 3) auf y² = x³ + 2x + 2 mod 17: λ = 2/1 = 2; x = 4 − 11 ≡ 10, y = 2·(5 − 10) − 1 ≡ 6 → (10, 6) = 3P.</p>
            <p><b>Sonderfall:</b> Gleiche x-Koordinaten sind hier ausgeschlossen: dann gilt Verdopplung (211) oder P + (−P) = O (213).</p>`,
        };
      },
      html: `<p>Punktaddition: Verbindungsgerade schneidet die Kurve im dritten Punkt; dessen Spiegelung ist P + Q.</p>
        <p><b>Beispiel:</b> (5, 1) + (6, 3) = (10, 6) auf der Referenzkurve y² = x³ + 2x + 2 mod 17.</p>
        <p><b>Sonderfall:</b> Alle Rechnungen mod p — die Steigung braucht das Inverse der Differenz (Technik 212).</p>`,
    },
    {
      nr: 211, titel: "Punktverdopplung", prio: 3,
      gen(stufe) {
        const k = kurveMitPunkten(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const P = wahle(k.punkte.filter((P) => P[1] !== 0));
        const S = punktDopp(P, k.p, k.a);
        const xxm = P[0] * P[0] % k.p, zam = mod(3 * P[0] * P[0] + k.a, k.p);
        const n2m = 2 * P[1] % k.p;
        const inv = inversMod(n2m, k.p);
        const lam = mod(zam * inv, k.p);
        const lam2m = lam * lam % k.p;
        const x3 = mod(lam2m - 2 * P[0], k.p);
        const um = mod(P[0] - x3, k.p);
        const y3 = mod(lam * um - P[1], k.p);
        const tx = lam2m - 2 * P[0], ty = lam * um % k.p - P[1];
        const schritte = [
          mulSchritt("x² = ", P[0], P[0], k.p),
          mulSchritt("3x² = ", xxm, 3, k.p),
          addSchritt("3x² + a = ", mod(3 * P[0] * P[0], k.p), k.a, k.p),
          mulSchritt("Nenner: ", 2, P[1], k.p),
          invSchritt(n2m, k.p),
          mulSchritt("λ = ", zam, inv, k.p),
          mulSchritt("λ² = ", lam, lam, k.p),
          { text: `x₃ = ${lam2m} − ${P[0]} − ${P[0]} = ${negStr(tx)}${tx < 0 ? ` ≡ ${x3} (mod ${k.p})` : ""}.` },
          subSchritt("", P[0], x3, k.p),
          mulSchritt("", lam, um, k.p),
          { text: `y₃ = ${lam * um % k.p} − ${P[1]} = ${negStr(ty)}${ty < 0 ? ` ≡ ${y3} (mod ${k.p})` : ""}.` },
          { text: `Ergebnis: (${x3}, ${y3})` },
        ];
        return {
          frage: `P = ${punktStr(P)} auf ${kurvenText(k)}. Was ist die Verdopplung 2P?`,
          antwort: S,
          format: "paar",
          weg: `λ = (3·${P[0]}² + ${k.a})/(2·${P[1]}) ≡ ${lam}; x = λ² − 2·${P[0]} ≡ ${S[0]}, y = λ(${P[0]} − x) − ${P[1]} ≡ ${S[1]}`,
          schritte,
          html: `<p>Tangente statt Sekante: λ = (3·x² + a)/(2·y) mod p, dann x₃ = λ² − 2·x, y₃ = λ·(x − x₃) − y.</p>
            <p><b>Beispiel:</b> P = (5, 1) auf y² = x³ + 2x + 2 mod 17: λ = 77/2 ≡ 77·9 ≡ 13; x = 13² − 10 ≡ 6, y = 13·(5 − 6) − 1 ≡ 3 → 2P = (6, 3).</p>
            <p><b>Sonderfall:</b> Bei y = 0 ist die Tangente senkrecht — 2P = O; solche Punkte taugen nicht als Verdopplungs-Start.</p>`,
        };
      },
      html: `<p>Verdopplung: Tangentensteigung λ = (3·x² + a)/(2·y) mod p bestimmen und wie bei der Addition fortsetzen.</p>
        <p><b>Beispiel:</b> 2·(5, 1) = (6, 3) auf der Referenzkurve.</p>
        <p><b>Sonderfall:</b> y = 0 (2-Torsion) → 2P = O, keine Verdopplung möglich.</p>`,
    },
    {
      nr: 212, titel: "Modulare Steigung über Inverse", prio: 3,
      gen(stufe) {
        const pListe = stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER;
        if (Math.random() < 0.5) {
          const k = kurveMitPunkten(pListe);
          const [P, Q] = zweiPunkte(k);
          const dym = mod(Q[1] - P[1], k.p), dxm = mod(Q[0] - P[0], k.p);
          const inv = inversMod(dxm, k.p);
          const lam = mod(dym * inv, k.p);
          return {
            frage: `Steigung von P = ${punktStr(P)} zu Q = ${punktStr(Q)} auf ${kurvenText(k)}: was ist λ = (y₂ − y₁)/(x₂ − x₁) mod ${k.p}?`,
            antwort: lam,
            format: "int",
            weg: `λ = (${Q[1]} − ${P[1]}) · (${Q[0] - P[0]})⁻¹; ${mod(Q[0] - P[0], k.p)}⁻¹ ≡ ${inversMod(Q[0] - P[0], k.p)} → λ ≡ ${lam}`,
            schritte: [
              subSchritt("Zähler: ", Q[1], P[1], k.p),
              subSchritt("Nenner: ", Q[0], P[0], k.p),
              invSchritt(dxm, k.p),
              mulSchritt("λ = ", dym, inv, k.p),
              { text: `Ergebnis: ${lam}` },
            ],
            html: `<p>Division mod p = Multiplikation mit dem Inversen: erst den Bruch bestimmen, dann den Nenner invertieren.</p>
              <p><b>Beispiel:</b> λ = (3 − 1)/(6 − 5) = 2/1 ≡ 2 mod 17.</p>
              <p><b>Sonderfall:</b> Ohne Inverses bleibt nur ausprobieren: a·x ≡ 1 (mod p) durchprobben ist bei kleinen p schnell.</p>`,
          };
        }
        const k = kurveMitPunkten(pListe);
        const P = wahle(k.punkte.filter((P) => P[1] !== 0));
        const xxm = P[0] * P[0] % k.p, zam = mod(3 * P[0] * P[0] + k.a, k.p);
        const n2m = 2 * P[1] % k.p;
        const inv = inversMod(n2m, k.p);
        const lam = mod(zam * inv, k.p);
        return {
          frage: `P = ${punktStr(P)} auf ${kurvenText(k)}: was ist die Verdopplungs-Steigung λ = (3x² + a)/(2y) mod ${k.p}?`,
          antwort: lam,
          format: "int",
          weg: `λ = (${3 * P[0] * P[0]} + ${k.a}) · (${2 * P[1]})⁻¹; ${mod(2 * P[1], k.p)}⁻¹ ≡ ${inversMod(2 * P[1], k.p)} → λ ≡ ${lam}`,
          schritte: [
            mulSchritt("x² = ", P[0], P[0], k.p),
            mulSchritt("3x² = ", xxm, 3, k.p),
            addSchritt("3x² + a = ", mod(3 * P[0] * P[0], k.p), k.a, k.p),
            mulSchritt("Nenner: ", 2, P[1], k.p),
            invSchritt(n2m, k.p),
            mulSchritt("λ = ", zam, inv, k.p),
            { text: `Ergebnis: ${lam}` },
          ],
          html: `<p>Die Tangentensteigung braucht das Inverse von 2y mod p — dasselbe Spiel wie bei der Sekante.</p>
            <p><b>Beispiel:</b> P = (5, 1), a = 2, p = 17: (75 + 2)·2⁻¹ = 77·9 ≡ 13.</p>
            <p><b>Sonderfall:</b> 2y ≡ 0 heißt y = 0 → Verdopplung unmöglich (2P = O).</p>`,
        };
      },
      html: `<p>Steigungen auf elliptischen Kurven sind mod-p-Brüche: (y₂ − y₁) · (x₂ − x₁)⁻¹ bzw. (3x² + a) · (2y)⁻¹.</p>
        <p><b>Beispiel:</b> 77/2 mod 17 = 77·9 mod 17 = 13.</p>
        <p><b>Sonderfall:</b> Das Inverse existiert immer, wenn der Nenner ≠ 0 mod p ist (p prim).</p>`,
    },
    {
      nr: 213, titel: "Punkt im Unendlichen: P+(−P)=O", prio: 3,
      gen(stufe) {
        const k = kurveMitPunkten(stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER);
        const P = wahle(k.punkte);
        const ja = Math.random() < 0.5;
        const Q = ja ? punktNeg(P, k.p) : wahle(k.punkte.filter((q) => q[0] !== P[0]));
        const ny = mod(-P[1], k.p);
        const schritte = [];
        if (ja) {
          schritte.push(P[1] === 0
            ? { text: `y = 0, also −P = (${P[0]}, 0) = P.`, nr: 209 }
            : { text: `−${P[1]} ≡ ${k.p} − ${P[1]} = ${ny} (mod ${k.p}), also −P = (${P[0]}, ${ny}).`, nr: 209 });
          schritte.push({ text: `P + (−P) = O: die Gerade durch P und −P ist senkrecht (x = ${P[0]}) und schneidet die Kurve sonst nur in O.` });
          schritte.push({ text: `Antwort: Ja — Q ist der Gegenpunkt von P, also P + Q = O.` });
        } else {
          schritte.push(P[1] === 0
            ? { text: `−P = (${P[0]}, 0) = P.`, nr: 209 }
            : { text: `−P = (${P[0]}, ${ny}), denn ${k.p} − ${P[1]} = ${ny}.`, nr: 209 });
          schritte.push({ text: `Q = (${Q[0]}, ${Q[1]}) hat eine andere x-Koordinate (${Q[0]} ≠ ${P[0]}), also ist Q nicht −P.` });
          schritte.push({ text: `Antwort: Nein — P + Q ist ein gewöhnlicher Punkt, nicht O.` });
        }
        return {
          frage: `P = ${punktStr(P)} und Q = ${punktStr(Q)} auf ${kurvenText(k)}. Ist P + Q = O?`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `Q = (x, −y) ist genau das Negativ von P → P + (−P) = O`
            : `x₂ = ${Q[0]} ≠ x₁ = ${P[0]} → die Verbindung ist keine senkrechte Gerade → P + Q ist ein endlicher Punkt`,
          schritte,
          html: `<p>O ist das neutrale Element: P + O = P. Genau dann ist P + Q = O, wenn Q = −P (gleiche x, y-Summe ≡ 0 mod p).</p>
            <p><b>Beispiel:</b> (5, 1) + (5, 16) = O mod 17, denn 1 + 16 = 17 ≡ 0.</p>
            <p><b>Sonderfall:</b> Mit y = 0 gilt −P = P, also P + P = O — Ordnung 2.</p>`,
        };
      },
      html: `<p>P + (−P) = O: Die Senkrechte durch P und −P trifft die Kurve nur „im Unendlichen".</p>
        <p><b>Beispiel:</b> (5, 1) + (5, 16) = O auf der Referenzkurve.</p>
        <p><b>Sonderfall:</b> O selbst ist nicht eintippbar — deshalb Ja/Nein-Fragen oder Ordnungs-Fragen (216).</p>`,
    },
    {
      nr: 214, titel: "Double-and-Add", prio: 3,
      gen(stufe) {
        const pListe = stufe <= 1 ? P_LEICHT : stufe === 2 ? P_MITTEL : P_SCHWER;
        /* Zahlenwahl (SN2): die Aufgabe stellt die Verdopplungen bereit
           (P, 2P, 4P …), gerechnet wird nur der letzte Schritt — leicht
           2P/3P, mittel 5P/6P mit P, 2P, 4P, schwer 7P als 4P + 3P oder
           8P als 2 × 4P (manchmal ein überflüssiger Punkt in der Aufgabe).
           Kein Ergebnis darf auf O fallen. */
        const kListe = stufe <= 1 ? [2, 3] : stufe === 2 ? [5, 6] : [7, 8];
        let k = null, P = null, P2 = null, P3 = null, P4 = null, S = null, kk = 0;
        for (let i = 0; i < 300 && !S; i++) {
          k = kurveMitPunkten(pListe);
          if (!k) continue;
          kk = wahle(kListe);
          /* P mit y = 0 fällt in der Kette auf O — deshalb nur y ≠ 0 */
          const mitY = k.punkte.filter((q) => q[1] !== 0);
          if (!mitY.length) continue;
          const Q = wahle(mitY);
          const Q2 = punktDopp(Q, k.p, k.a);
          const Q3 = Q2 ? punktAdd(Q2, Q, k.p, k.a) : null;
          const Q4 = Q2 ? punktDopp(Q2, k.p, k.a) : null;
          let s = null;
          if (kk === 2) s = Q2;
          else if (kk === 3) s = Q2 ? punktAdd(Q2, Q, k.p, k.a) : null;
          else if (kk === 5) s = Q4 && Q4[0] !== Q[0] ? punktAdd(Q4, Q, k.p, k.a) : null;
          else if (kk === 6) s = Q4 && Q4[0] !== Q2[0] ? punktAdd(Q4, Q2, k.p, k.a) : null;
          else if (kk === 7) s = Q3 && Q4 && Q4[0] !== Q3[0] ? punktAdd(Q4, Q3, k.p, k.a) : null;
          else if (kk === 8) s = Q4 && Q4[1] !== 0 ? punktDopp(Q4, k.p, k.a) : null;
          if (s) { P = Q; P2 = Q2; P3 = Q3; P4 = Q4; S = s; }
        }
        if (!S) return null;
        /* --- Schritte: die Double-and-Add-Kette, eine Zeile je Wert in der
           Reihenfolge Zähler, Nenner, Inverses, λ, x, y; jede Multiplikation
           steht mit Zwischenwert in der Zeile. 16 Zeilen reichen für 8P. --- */
        const p = k.p, a = k.a;
        const abzug = (e) => e >= p ? (e % p === 0
          ? ` = ${Math.floor(e / p)} × ${p}, Rest 0`
          : ` = ${Math.floor(e / p)} × ${p} + ${e % p}`) : "";
        const vz = (v) => v < 0 ? `−${-v}` : `${v}`;
        const invZu = (d) => { if (!d) return 0; let m = 1; while (d * m % p !== 1) m++; return m; };
        /* Zähler 3x² + a (große x zuerst über den negativen Rest verkleinern) */
        const zaehlerZeile = (x) => {
          if (2 * x < p) {
            const xx = x * x, xm = xx % p, t1 = 3 * xm, t1m = t1 % p, t2 = t1m + a;
            return `Zähler: ${x} × ${x} = ${xx}${abzug(xx)}, 3 × ${xm} = ${t1}${abzug(t1)}, ${t1m} + ${a} = ${t2}${abzug(t2)} → ${mod(t2, p)}.`;
          }
          const kx = p - x, kv = kx * kx, km = kv % p, t1 = 3 * km, t1m = t1 % p, t2 = t1m + a;
          return `Zähler: ${x} ≡ −${kx} (mod ${p}); ${kx} × ${kx} = ${kv}${abzug(kv)}, 3 × ${km} = ${t1}${abzug(t1)}, ${t1m} + ${a} = ${t2}${abzug(t2)} → ${mod(t2, p)}.`;
        };
        const inversesZeile = (d) => {
          const m = invZu(d);
          const t = d === 1 ? "der Nenner ist 1, sein Inverses ist ebenfalls 1"
            : `${d} × ${m} = ${d * m}${abzug(d * m)}`;
          return `Inverses: ${t} → ${m}.`;
        };
        const nennerZeile = (y) => {
          const dy = 2 * y;
          return `Nenner: 2 × ${y} = ${dy}${abzug(dy)}; ${inversesZeile(mod(dy, p))}`;
        };
        const lamZeile = (z, m) => `λ = ${z} × ${m} = ${z * m}${abzug(z * m)} → ${mod(z * m, p)}.`;
        const xZeile = (l, x1, x2, x3) => {
          const lSq = 2 * l > p
            ? (p - l === 1
              ? `${l} ≡ −1 (mod ${p}), 1 × 1 = 1 → 1`
              : `${l} ≡ −${p - l} (mod ${p}), ${(p - l) * (p - l)}${abzug((p - l) * (p - l))} → ${l * l % p}`)
            : `${l} × ${l} = ${l * l}${abzug(l * l)} → ${l * l % p}`;
          const tx = l * l % p - x1 - x2;
          return `x₃: ${lSq}; ${l * l % p} − ${x1} − ${x2} = ${vz(tx)}${tx < 0 ? ` ≡ ${x3} (mod ${p})` : ""} → x₃ = ${x3}.`;
        };
        const yZeile = (l, x1, x3, y1, name, letzter) => {
          const s = x1 - x3, s2 = mod(s, p), pr = l * (s < 0 ? s2 : s), prm = pr % p;
          const ty = prm - y1, y3 = mod(ty, p);
          return `y₃: ${x1} − ${x3} = ${vz(s)}${s < 0 ? ` ≡ ${s2} (mod ${p})` : ""}; ` +
            `${l} × ${s < 0 ? s2 : s} = ${pr}${abzug(pr)} → ${prm}; ${prm} − ${y1} = ${vz(ty)}${ty < 0 ? ` ≡ ${y3} (mod ${p})` : ""} → ` +
            `${name} = (${x3}, ${y3}).${letzter ? ` Antwort: (${x3}, ${y3}).` : ""}`;
        };
        /* Eine Verdopplung = 5 Zeilen, eine Addition = 5 Zeilen */
        const verdBlock = (P0, name, letzter) => {
          const d = punktDopp(P0, p, a);
          const z = mod(3 * P0[0] * P0[0] + a, p), ne = mod(2 * P0[1], p), m = invZu(ne);
          return [
            { text: zaehlerZeile(P0[0]) },
            { text: nennerZeile(P0[1]) },
            { text: lamZeile(z, m) },
            { text: xZeile(mod(z * m, p), P0[0], P0[0], d[0]) },
            { text: yZeile(mod(z * m, p), P0[0], d[0], P0[1], name, letzter) },
          ];
        };
        const addBlock = (A, B, name, letzter) => {
          const z = mod(B[1] - A[1], p), d = mod(B[0] - A[0], p), m = invZu(d);
          const S3 = punktAdd(A, B, p, a);
          const dyR = B[1] - A[1], dxR = B[0] - A[0];
          return [
            { text: `Zähler: ${B[1]} − ${A[1]} = ${vz(dyR)}${dyR < 0 ? ` ≡ ${z} (mod ${p})` : ""}; Nenner: ${B[0]} − ${A[0]} = ${vz(dxR)}${dxR < 0 ? ` ≡ ${d} (mod ${p})` : ""}.` },
            { text: inversesZeile(d) },
            { text: lamZeile(z, m) },
            { text: xZeile(mod(z * m, p), A[0], B[0], S3[0]) },
            { text: yZeile(mod(z * m, p), A[0], S3[0], A[1], name, letzter) },
          ];
        };
        const zerl = {
          2: "2P = P + P: einmal verdoppeln (Nr. 211).",
          3: "3P = 2P + P: 2P steht, P addieren (Nr. 210).",
          5: "5P = 4P + P: 4P steht, P addieren (Nr. 210).",
          6: "6P = 4P + 2P: 4P steht, 2P addieren (Nr. 210).",
          7: "7P = 4P + 3P: 4P steht, 3P addieren (Nr. 210).",
          8: "8P = 2 × 4P: 4P steht, einmal verdoppeln (Nr. 211).",
        }[kk];
        const wegZerl = {
          2: "P + P", 3: "2P + P", 5: "4P + P",
          6: "4P + 2P", 7: "4P + 3P", 8: "2 × 4P",
        }[kk];
        let schritte = [{ text: zerl }];
        if (kk === 2) schritte = schritte.concat(verdBlock(P, "2P", true));
        if (kk === 3) schritte = schritte.concat(addBlock(P2, P, "3P", true));
        if (kk === 5) schritte = schritte.concat(addBlock(P4, P, "5P", true));
        if (kk === 6) schritte = schritte.concat(addBlock(P4, P2, "6P", true));
        if (kk === 7) schritte = schritte.concat(addBlock(P4, P3, "7P", true));
        if (kk === 8) schritte = schritte.concat(verdBlock(P4, "8P", true));
        /* Die Aufgabe nennt die bereitgestellten Vielfachen (SN2): die
           Verdopplungskette steht, gefragt ist nur der letzte Schritt. */
        let teile;
        if (kk === 2) teile = [`P = ${punktStr(P)}`];
        else if (kk === 3) teile = [`P = ${punktStr(P)}`, `2P = ${punktStr(P2)}`];
        else if (kk === 5 || kk === 6) teile = [`P = ${punktStr(P)}`, `2P = ${punktStr(P2)}`, `4P = ${punktStr(P4)}`];
        else if (kk === 7) teile = [`P = ${punktStr(P)}`, `2P = ${punktStr(P2)}`, `3P = ${punktStr(P3)}`, `4P = ${punktStr(P4)}`];
        else {
          /* 8P: P und 4P stehen da; manchmal zusätzlich 2P (überflüssig) */
          const extra = wahle(["", "", "", "2P"]);
          teile = [`P = ${punktStr(P)}`];
          if (extra === "2P") teile.push(`2P = ${punktStr(P2)}`);
          teile.push(`4P = ${punktStr(P4)}`);
        }
        const frageKern = kk === 2 ? "Was ist 2P (Double-and-Add)?"
          : `Was ist ${kk}P = ${wegZerl} (Double-and-Add)?`;
        return {
          frage: `${teile.join(", ")} auf ${kurvenText(k)}. ${frageKern}`,
          antwort: S,
          format: "paar",
          weg: `${kk}P = ${wegZerl} → ${punktStr(S)}`,
          schritte,
          html: `<p>kP wie modulare Exponentiation: P, 2P, 4P, 8P … bereitstellen (Verdopplungen) und die Einsen der Binärform von k addieren.</p>
            <p><b>Beispiel:</b> 13P = 8P + 4P + P: auf der Referenzkurve ist 13·(5, 1) = (16, 4) — 3 Verdopplungen, 2 Additionen.</p>
            <p><b>Sonderfall:</b> Läuft kP auf O, war k ein Vielfaches der Punktordnung (Technik 217).</p>`,
        };
      },
      html: `<p>Double-and-Add: k binär zerlegen, P wiederholt verdoppeln, die Punkte zu den Einsen addieren — O(log k) Schritte statt k.</p>
        <p><b>Beispiel:</b> 13 = 1101₂ = 8 + 4 + 1 → 13P = 8P + 4P + P (Referenzkurve: (16, 4)).</p>
        <p><b>Sonderfall:</b> Signed-Digit (220) spart mit 16P − P noch Additionen.</p>`,
    },
    {
      nr: 215, titel: "Skalar binär zerlegen", prio: 3,
      gen(stufe) {
        /* Zahlenwahl (Tester-Fund): die FRAGE stellt die Zerlegung
           („22 = 16 + ? + 2"), nicht die Anzahl der Verdopplungen.
           Deshalb nur Skalare mit genau 3 Einsen in der Binärform. */
        const min = stufe <= 1 ? 2 : stufe === 2 ? 16 : 32;
        const max = stufe <= 1 ? 15 : stufe === 2 ? 31 : 63;
        const kListe = [];
        for (let i = min; i <= max; i++) if (hammingGewicht(i) === 3) kListe.push(i);
        const kk = wahle(kListe);
        const pot = [];
        for (let q = 1; q <= kk; q *= 2) if (kk & q) pot.push(q);
        pot.reverse();                           /* absteigend: [16, 4, 2] */
        const hi = ri(0, 2);                     /* welcher Term gefragt ist */
        const teile = pot.map((v, i) => (i === hi ? "?" : `${v}`));
        const rest1 = kk - pot[0];
        return {
          frage: `Double-and-Add für ${kk}P: die Zerlegung heißt ${kk} = ${teile.join(" + ")}. Welche Zweierpotenz kommt aufs Fragezeichen?`,
          antwort: pot[hi],
          format: "int",
          weg: `${kk} = ${pot[0]} + ${pot[1]} + ${pot[2]} (${kk.toString(2)}₂) → fehlender Term ${pot[hi]}`,
          schritte: [
            { text: `Größte Zweierpotenz in ${kk}: ${pot[0]}, denn 2 × ${pot[0]} = ${2 * pot[0]} ist mehr als ${kk}.` },
            { text: `${kk} − ${pot[0]} = ${rest1}; die größte Zweierpotenz darin ist ${pot[1]}, denn 2 × ${pot[1]} = ${2 * pot[1]} ist mehr als ${rest1}.` },
            { text: `${rest1} − ${pot[1]} = ${pot[2]}; das ist selbst eine Zweierpotenz.` },
            { text: `${kk} = ${pot[0]} + ${pot[1]} + ${pot[2]} → aufs Fragezeichen kommt ${pot[hi]}; Ergebnis: ${pot[hi]}` },
          ],
          html: `<p>Double-and-Add braucht die Zerlegung des Skalars: Zweierpotenzen von groß nach klein, den Rest immer weiter verkleinern.</p>
            <p><b>Beispiel:</b> 22 = 16 + 4 + 2 (10110₂) — alle drei Terme werden addiert: 22P = 16P + 4P + 2P.</p>
            <p><b>Sonderfall:</b> Zweierpotenzen selbst (8, 16, 32 …) haben genau einen Term.</p>`,
        };
      },
      html: `<p>Skalar k binär zerlegen: Einsen − 1 = Additionen, Stellenzahl − 1 = Verdopplungen.</p>
        <p><b>Beispiel:</b> 13 = 1101₂: 2 Additionen, 3 Verdopplungen.</p>
        <p><b>Sonderfall:</b> Das ist dasselbe Double-and-Add wie bei modularen Exponentiationen — nur mit Punkten.</p>`,
    },
    {
      nr: 216, titel: "Punktordnung bestimmen", prio: 3,
      gen(stufe) {
        /* Zahlenwahl (SN2): die Aufgabe listet die ersten Vielfachen bis zur
           x-Kollision — Ordnung 5 (Kollision 2P/3P), 7 (3P/4P) oder 2
           (P mit y = 0). Kein langes Rechnen, nur die Kollision lesen. */
        const pListe = stufe <= 1 ? [5, 7] : stufe === 2 ? [11, 13] : [17];
        const ordWunsch = stufe <= 1 ? [2, 5] : stufe === 2 ? [5, 7] : [7, 5];
        for (let versuch = 0; versuch < 300; versuch++) {
          const k = kurveMitPunkten(pListe, 4);
          if (!k) continue;
          const ord = wahle(ordWunsch);
          if (ord === 2) {
            const yNull = k.punkte.find((q) => q[1] === 0);
            if (!yNull) continue;
            return {
              frage: `P = ${punktStr(yNull)} auf ${kurvenText(k)}. Kleinstes k > 0 mit kP = O?`,
              antwort: 2,
              format: "int",
              weg: `P hat y = 0 → 2P = O → Ordnung 2`,
              schritte: [
                { text: `P hat y = 0 — die Gerade von P + P ist senkrecht → O (Nr. 213).` },
                { text: `P + P = O → kleinstes k > 0 ist 2; Ergebnis: 2` },
              ],
              html: `<p>Die ersten Vielfachen zeigen die x-Kollision: gleicher x-Wert, gespiegeltes y heißt negatives Vielfaches (Nr. 209).</p>
                <p><b>Beispiel:</b> 3P = −2P → 3P + 2P = 5P = O → Ordnung 5.</p>
                <p><b>Sonderfall:</b> Punkte mit y = 0 haben Ordnung 2; die Ordnung teilt die Gruppenordnung (Satz von Lagrange).</p>`,
            };
          }
          const qualifiziert = [];
          for (const P of k.punkte) {
            if (P[1] === 0) continue;
            if (punktOrdnung(P, k.p, k.a) === ord) qualifiziert.push(P);
          }
          if (!qualifiziert.length) continue;
          const P = wahle(qualifiziert);
          const P2 = punktDopp(P, k.p, k.a);
          const P3 = P2 ? punktAdd(P2, P, k.p, k.a) : null;
          const P4 = P3 ? punktAdd(P3, P, k.p, k.a) : null;
          if (ord === 5 && P3) {
            return {
              frage: `P = ${punktStr(P)}, 2P = ${punktStr(P2)}, 3P = ${punktStr(P3)} auf ${kurvenText(k)}. Kleinstes k > 0 mit kP = O?`,
              antwort: 5,
              format: "int",
              weg: `2P = ${punktStr(P2)}, 3P = ${punktStr(P3)} → 3P = −2P → 5P = O → Ordnung 5`,
              schritte: [
                { text: `2P = ${punktStr(P2)} und 3P = ${punktStr(P3)} — gleicher x-Wert; ${P2[1]} + ${P3[1]} = ${k.p} → 3P = −2P (Nr. 209).` },
                { text: `3P + 2P = −2P + 2P = O → 5P = O; die Ordnung teilt 5.` },
                { text: `P ist nicht O → kleinstes k > 0 ist 5; Ergebnis: 5` },
              ],
              html: `<p>Die ersten Vielfachen zeigen die x-Kollision: gleicher x-Wert, gespiegeltes y heißt negatives Vielfaches (Nr. 209).</p>
                <p><b>Beispiel:</b> 3P = −2P → 3P + 2P = 5P = O → Ordnung 5.</p>
                <p><b>Sonderfall:</b> Punkte mit y = 0 haben Ordnung 2; die Ordnung teilt die Gruppenordnung (Satz von Lagrange).</p>`,
            };
          }
          if (ord === 7 && P4) {
            return {
              frage: `P = ${punktStr(P)}, 2P = ${punktStr(P2)}, 3P = ${punktStr(P3)}, 4P = ${punktStr(P4)} auf ${kurvenText(k)}. Kleinstes k > 0 mit kP = O?`,
              antwort: 7,
              format: "int",
              weg: `3P = ${punktStr(P3)}, 4P = ${punktStr(P4)} → 4P = −3P → 7P = O → Ordnung 7`,
              schritte: [
                { text: `3P = ${punktStr(P3)} und 4P = ${punktStr(P4)} — gleicher x-Wert; ${P3[1]} + ${P4[1]} = ${k.p} → 4P = −3P (Nr. 209).` },
                { text: `3P + 4P = −3P + 3P = O → 7P = O; die Ordnung teilt 7.` },
                { text: `P ist nicht O → kleinstes k > 0 ist 7; Ergebnis: 7` },
              ],
              html: `<p>Die ersten Vielfachen zeigen die x-Kollision: gleicher x-Wert, gespiegeltes y heißt negatives Vielfaches (Nr. 209).</p>
                <p><b>Beispiel:</b> 3P = −2P → 3P + 2P = 5P = O → Ordnung 5.</p>
                <p><b>Sonderfall:</b> Punkte mit y = 0 haben Ordnung 2; die Ordnung teilt die Gruppenordnung (Satz von Lagrange).</p>`,
            };
          }
        }
        return null;
      },
      html: `<p>Punktordnung: kleinste Zahl k > 0 mit kP = O — Vielfache durchprobieren, bis O herauskommt.</p>
        <p><b>Beispiel:</b> (5, 1) auf y² = x³ + 2x + 2 mod 17 hat Ordnung 19.</p>
        <p><b>Sonderfall:</b> Ordnung 2 ⟺ y = 0; die Ordnung teilt immer die Anzahl der Kurvenpunkte.</p>`,
    },
    {
      nr: 217, titel: "Skalar modulo Punktordnung reduzieren", prio: 3,
      gen(stufe) {
        const n = wahle(stufe <= 1 ? [5, 7, 9, 11] : stufe === 2 ? [12, 13, 15, 17] : [19, 20, 21, 23]);
        /* Zahlenwahl (Tester-Fund): Skalar höchstens dreistellig (vorher bis
           1 000 000); gerechnet wird der Rest von k modulo Ordnung. */
        const kk = stufe <= 1 ? ri(10, 99) : stufe === 2 ? ri(100, 399) : ri(400, 999);
        const r = kk % n;
        /* Division im Kopf: erst die Zehnerblöcke, dann den Rest */
        const q10 = Math.floor(kk / (10 * n)), r10 = kk - q10 * 10 * n;
        const q1 = Math.floor(r10 / n), q = 10 * q10 + q1;
        const schritte = [
          { text: `Warum der Weg kurz ist: ${n}P = O, also zählt nur der Rest von ${kk} bei Division durch ${n} — ${kk}P = rP mit 0 ≤ r < ${n}.` },
        ];
        if (q10 > 0) {
          schritte.push({ text: `${n} × ${10 * q10} = ${10 * q10 * n}, denn ${n} × ${q10} = ${n * q10} (mal 10).` });
          schritte.push({ text: `${kk} − ${10 * q10 * n} = ${r10}.` });
        }
        if (q1 > 0) schritte.push({ text: `${n} × ${q1} = ${n * q1}; ${r10} − ${n * q1} = ${r}.` });
        schritte.push({ text: `${kk} = ${q} × ${n} + ${r} → ${kk}P = ${r}P${r === 0 ? " = O" : ""}; Ergebnis: ${r}` });
        return {
          frage: `P hat die Ordnung ${n}. Gib ${kk}P als rP an (0 ≤ r < ${n}): r = ?`,
          antwort: r,
          format: "int",
          weg: `${kk} = ${q}·${n} + ${r} → ${kk}P = ${r}P${r === 0 ? " = O" : ""}`,
          schritte,
          html: `<p>nP = O heißt: kP hängt nur von k mod n ab — riesige Skalare auf den Rest reduzieren.</p>
            <p><b>Beispiel:</b> Ordnung 19: 100P = 5P, denn 100 = 5·19 + 5.</p>
            <p><b>Sonderfall:</b> Rest 0 heißt kP = O — die Antwort 0 ist hier sinnvoll (k ist Vielfaches der Ordnung).</p>`,
        };
      },
      html: `<p>Wie bei modularen Exponentiationen (Technik 147): Skalar mod Ordnung nehmen, dann erst Double-and-Add.</p>
        <p><b>Beispiel:</b> Ordnung 19, Skalar 100 → Rest 5 → 100P = 5P.</p>
        <p><b>Sonderfall:</b> Rest 0 → Ergebnis O, ohne eine einzige Punktrechnung.</p>`,
    },
    {
      nr: 218, titel: "Kleine Kurvenpunkte über quadratische Reste aufzählen", prio: 2,
      gen(stufe) {
        /* Zahlenwahl (Tester-Fund): nur p = 5 oder 7 — so bleibt die
           Aufzählung je x im Kopf. Stufe 1 bekommt den QR-Hinweis. */
        const mitHinweis = stufe === 1;
        const pListe = stufe === 3 ? [7] : [5, 7];
        const k = kurveSuchen(pListe);
        const qr = quadratreste(k.p);
        let A = 0, B = 0;
        const jeX = [];
        for (let x = 0; x < k.p; x++) {
          const r = mod(x * x * x + k.a * x + k.b, k.p);
          if (r === 0) { B++; jeX.push({ x, r, art: "null" }); }
          else if (qr.has(r)) { A++; jeX.push({ x, r, art: "quad" }); }
          else jeX.push({ x, r, art: "kein" });
        }
        const anz = 2 * A + B + 1, p = k.p;
        /* Quadrate mod p: die Hälfte genügt, der Rest spiegelt sich */
        const teileQ = [];
        for (let y = 1; 2 * y < p; y++) teileQ.push(`${y}² = ${y * y}${y * y >= p ? ` ≡ ${y * y % p}` : ""}`);
        const qs = [...qr].filter((v) => v !== 0).sort((u, v) => u - v);
        /* SN2: je x höchstens 2 Schritte — Rechnung („Für x = 4: …") und
           Urteil getrennt; der reduzierte Wert steht am Ende der Rechnung,
           kein „→ Wert. → Wert"-Wiederholen; Rest 0 heißt „Rest 0". */
        const abzugStr = (e, q) => e >= q ? (e % q === 0
          ? ` = ${Math.floor(e / q)} × ${q}, Rest 0`
          : ` = ${Math.floor(e / q)} × ${q} + ${e % q}`) : "";
        const xSchritte = ({ x, art, r }) => {
          const liste = [];
          if (x === 0) {
            liste.push({ text: `Für x = ${x}: x³ = 0 und ${k.a}·x = 0, also y² ≡ ${k.b} (mod ${p}).` });
          } else if (2 * x < p) {
            const x3 = x * x * x, x3m = x3 % p, ax = k.a * x, axm = ax % p;
            const s1 = x3m + axm, s1m = s1 % p, s2 = s1m + k.b, s2m = s2 % p;
            liste.push({ text: `Für x = ${x}: x³ = ${x3}${abzugStr(x3, p)}; ` +
              `${k.a} × ${x} = ${ax}${abzugStr(ax, p)}; ${x3m} + ${axm} = ${s1}${abzugStr(s1, p)}; ` +
              `${s1m} + ${k.b} = ${s2}${abzugStr(s2, p)}.` });
          } else {
            const kx = p - x, k3 = kx * kx * kx, x3m = mod(-k3, p), ax = k.a * kx, axm = mod(-ax, p);
            const s1 = x3m + axm, s1m = s1 % p, s2 = s1m + k.b, s2m = s2 % p;
            liste.push({ text: `Für x = ${x}: ${x} ≡ −${kx} (mod ${p}), x³ ≡ −${k3} ≡ ${x3m} (mod ${p}); ` +
              `${k.a} × ${kx} = ${ax}${abzugStr(ax, p)} → −${ax % p} ≡ ${axm} (mod ${p}); ` +
              `${x3m} + ${axm} = ${s1}${abzugStr(s1, p)}; ${s1m} + ${k.b} = ${s2}${abzugStr(s2, p)}.` });
          }
          liste.push({ text: art === "null" ? `Die rechte Seite ist 0 — genau 1 Punkt (y = 0).`
            : art === "quad" ? `${r} ist ein Quadrat — 2 Punkte (±y).`
            : `${r} ist kein Quadrat — 0 Punkte.` });
          return liste;
        };
        const schritte = [
          { text: `${teileQ.join(", ")} — das sind die Quadrate mod ${p}; dazu die 0.` },
          ...jeX.flatMap((e) => xSchritte(e)),
          { text: `Quadrate: ${A} ${A === 1 ? "x-Wert" : "x-Werte"} → 2 × ${A} = ${2 * A} Punkte; Null: ${B} ${B === 1 ? "x-Wert" : "x-Werte"} → ${B} ${B === 1 ? "Punkt" : "Punkte"}; dazu O: ${2 * A} + ${B} + 1 = ${anz}; Ergebnis: ${anz}` },
        ];
        return {
          frage: mitHinweis
            ? `Kurve ${kurvenText(k)}: Quadrate: ${A} ${A === 1 ? "x-Wert" : "x-Werte"}, Null: ${B} ${B === 1 ? "x-Wert" : "x-Werte"}. Wie viele Punkte hat die Kurve (inklusive O)?`
            : `Kurve ${kurvenText(k)}: wie viele Punkte hat die Kurve (inklusive O)?`,
          antwort: anz,
          format: "int",
          weg: mitHinweis
            ? `je Quadrat 2 Punkte: 2·${A} = ${2 * A}; Null gibt 1 Punkt: +${B}; plus O: +1 → ${anz}`
            : `x durchtesten: Quadrate geben 2 Punkte, 0 gibt 1 Punkt, plus O → ${anz}`,
          schritte,
          html: `<p>Quadrate mod p zählen: Jede rechte Seite ≠ 0, die ein Quadrat ist, gibt genau 2 Punkte (±y); 0 gibt genau 1 Punkt; dazu O.</p>
            <p><b>Beispiel:</b> Referenzkurve mod 17: 9 der 17 x-Werte sind Quadrate, keiner ist 0 → 2·9 + 1 = 19 Punkte.</p>
            <p><b>Sonderfall:</b> x³ + a·x + b ≡ 0 liefert den einzelnen Punkt (x, 0) mit Ordnung 2.</p>`,
        };
      },
      html: `<p>Punkte aufzählen: für jedes x prüfen, ob x³ + a·x + b ein Quadrat mod p ist — Quadrat ⇒ 2 Punkte, 0 ⇒ 1 Punkt, plus O.</p>
        <p><b>Beispiel:</b> y² = x³ + 2x + 2 mod 17 hat 2·9 + 0 + 1 = 19 Punkte.</p>
        <p><b>Sonderfall:</b> Quadrate mod 17: {1, 2, 4, 8, 9, 13, 15, 16} — die Hälfte von 1…16.</p>`,
    },
    {
      nr: 219, titel: "Hasse-Schranke: p+1 ± 2√p", prio: 2,
      gen(stufe) {
        /* Zahlenwahl (Tester-Fund): mehr Primzahlen in den Pool — Hasse
           ist eine Abschätzung, hier sind größere p erlaubt (anders als
           bei den Rechen-Techniken). TN2.3: Bänder verbreitert (9/9/16),
           damit je Stufe mindestens 8 verschiedene Aufgaben ziehbar sind. */
        const p = wahle(stufe <= 1 ? [3, 5, 7, 11, 13, 17, 19, 23, 29]
          : stufe === 2 ? [31, 37, 41, 43, 47, 53, 59, 61, 67]
          : [71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149]);
        const x = Math.floor(2 * Math.sqrt(p));
        /* Weg im Kopf: Ansatz über die nächste Quadratzahl, dann Vergleich
           über 4p (n ≤ 2√p ⟺ n² ≤ 4p) — ohne Dezimalbrüche. */
        const a = Math.round(Math.sqrt(p)), n0 = 2 * a, vierp = 4 * p;
        const schritte = [
          { text: `Ansatz: ${p} liegt nahe ${a * a} = ${a}², also 2√${p} ≈ ${n0}.` },
          { text: `Zum Vergleichen quadrieren: ${n0} ≤ 2√${p} gilt genau dann, wenn ${n0}² ≤ 4 × ${p} = ${vierp}.` },
        ];
        if (n0 * n0 <= vierp) {
          schritte.push({ text: `${n0}² = ${n0 * n0} ≤ ${vierp} — geht; (${n0} + 1)² = ${(n0 + 1) * (n0 + 1)} > ${vierp} — geht nicht mehr.` });
        } else {
          schritte.push({ text: `${n0}² = ${n0 * n0} > ${vierp} — zu groß; (${n0} − 1)² = ${(n0 - 1) * (n0 - 1)} ≤ ${vierp} — geht.` });
        }
        schritte.push({ text: `Also ${x} ≤ 2√${p} < ${x + 1} → ⌊2√${p}⌋ = ${x}; Ergebnis: ${x}` });
        return {
          frage: `Hasse-Schranke für eine Kurve über F_${p}: um wie viele Punkte weicht #E höchstens von ${p + 1} ab (⌊2√${p}⌋)?`,
          antwort: x,
          format: "int",
          weg: `4·${p} = ${vierp}; ${x}² = ${x * x} ≤ ${vierp} < ${(x + 1) * (x + 1)} = ${x + 1}² → ⌊2√${p}⌋ = ${x}`,
          schritte,
          html: `<p>#E liegt immer in [p + 1 − 2√p, p + 1 + 2√p] — grob: „die Punktanzahl pendelt um p + 1".</p>
            <p><b>Beispiel:</b> p = 17: 2√17 ≈ 8,25 → #E ∈ [10, 26]; die Referenzkurve hat 19 — drin.</p>
            <p><b>Sonderfall:</b> Ganzzahlig gerundet ist die maximale Abweichung ⌊2√p⌋ (nach unten, weil #E ganzzahlig ist).</p>`,
        };
      },
      html: `<p>Hasse: p + 1 ± 2√p begrenzt die Punktanzahl — „Budget" für Kurvensuche und Sicherheitsabschätzungen.</p>
        <p><b>Beispiel:</b> p = 17 → [10, 26]; tatsächlich 19.</p>
        <p><b>Sonderfall:</b> Fürs Kopfrechnen reicht √p auf 1–2 Nachkommastellen.</p>`,
    },
    {
      nr: 220, titel: "Signed-Digit-Darstellung: 15P=16P−P", prio: 2,
      gen(stufe) {
        const k = stufe <= 1 ? ri(3, 15) : stufe === 2 ? ri(16, 31) : ri(32, 127);
        const teile = nafTeile(k);
        /* Schritte: der NAF-Lauf von rechts — ungerade Stelle mod 4 prüfen,
           Borrow sauber mit −Zeichen, geradzahlige Stellen nur halbieren. */
        /* SN2: jeder Schritt nennt seinen Stellenwert */
        const schritte = [];
        let z = k, i = 0;
        while (z > 0) {
          if ((z & (z - 1)) === 0) {
            schritte.push({ text: `${z} ist Zweierpotenz → Term +${z * 2 ** i} an Stellenwert ${z * 2 ** i} — fertig.` });
            break;
          }
          if (z & 1) {
            if (z % 4 === 3) {
              schritte.push({ text: `Stellenwert ${2 ** i}; ${z} ≡ 3 (mod 4) → Term −${2 ** i}; ${z} + 1 = ${z + 1} geht nach links und halbiert: ${(z + 1) / 2}.` });
              z = (z + 1) >> 1;
            } else {
              schritte.push({ text: `Stellenwert ${2 ** i}; ${z} ≡ 1 (mod 4) → Term +${2 ** i}; übrig ${z - 1}, das ist gerade → halbiert: ${(z - 1) / 2}.` });
              z = (z - 1) >> 1;
            }
            i++;
          } else {
            schritte.push({ text: `Stellenwert ${2 ** i}; ${z} = 2 × ${z / 2} → halbieren, dort steht 0.` });
            z >>= 1;
            i++;
          }
        }
        const termWort = teile.length === 1 ? "Term" : "Terme";
        schritte.push({ text: `${k} = ${nafText(k)} → ${teile.length} ${termWort}; Ergebnis: ${teile.length}` });
        return {
          frage: `Signed-Digit-Form von ${k} (kürzeste Summe aus ± Zweierpotenzen): wie viele Terme ≠ 0?`,
          antwort: teile.length,
          format: "int",
          weg: `${k} = ${nafText(k)} → ${teile.length} ${termWort} (statt ${hammingGewicht(k)} in reiner Binärform)`,
          schritte,
          html: `<p>NAF (Non-Adjacent Form): ist der Rest bei der Division durch 4 gleich 3, kommt der Minus-Term — 3 = 4 − 1, 7 = 8 − 1, 15 = 16 − 1. Minimalzahl an ±-Termen, eindeutig.</p>
            <p><b>Beispiel:</b> 15 = 16 − 1: 2 Terme statt 4 (1111₂). 15P = 16P − P mit einer einzigen Subtraktion.</p>
            <p><b>Sonderfall:</b> Gerade k haben dasselbe Term-Ziel wie k/2 (nur eine Verdopplung mehr).</p>`,
        };
      },
      html: `<p>Signed-Digit (NAF): k als Summe/Differenz von Zweierpotenzen mit möglichst wenigen Termen — 15P = 16P − P.</p>
        <p><b>Beispiel:</b> 15 = 16 − 1 (2 Terme), 7 = 8 − 1, 11 = 16 − 4 − 1 (3 Terme).</p>
        <p><b>Sonderfall:</b> Weniger Terme = weniger Punktadditionen bei Double-and-Add (214).</p>`,
    },
  ],
});
