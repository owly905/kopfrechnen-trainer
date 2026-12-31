"use strict";

/* Kategorie 10: Endliche Körper und Polynome (Techniken 188–205) */

/* Irreduzible Polynome als Bit-Ints (x^3+x+1 = 1011 usw.) */
const IRRED_3 = [0b1011, 0b1101];
const IRRED_4 = [0b10011, 0b11001, 0b11111];
/* TN2.3: Grad 5 zur Laufzeit gefiltert (keine hand-elisteten Werte) —
   mehr irreduzible Kandidaten für Technik 198. */
const IRRED_5 = [];
for (let v = 0b10000; v <= 0b11111; v++) if (f2irreduzibel(v)) IRRED_5.push(v);

/* Polynom als Text: 1011 → "x³+x+1"
   Befund B/k10: Bit i auslesen mit (a >> i) & 1 — f2bei(i, a) wertet das
   Polynom an der Stelle i AUS, das ist KEIN Bit-Zugriff! */
function polyStr(a) {
  if (a === 0) return "0";
  const g = f2grad(a);
  const teile = [];
  for (let i = g; i >= 0; i--) {
    if ((a >> i) & 1) {
      if (i === 0) teile.push("1");
      else if (i === 1) teile.push("x");
      else teile.push(`x^${i}`);
    }
  }
  return teile.join("+");
}

/* Faktor in einem Produkt: mehrgliedrige Polynome klammern —
   (x^2+x)·(x^2+1), eingliedrige Faktoren (x, x^2, 1) bleiben ohne
   Klammern (Paket L5, Technik 190). Sonst ändert sich die Bedeutung:
   x^2+x·x^2+1 liest sich anders als (x^2+x)·(x^2+1). */
function polyFaktor(a) {
  const s = polyStr(a);
  return s.includes("+") ? `(${s})` : s;
}

/* Q4-Helfer: laufende XOR-Kette (Start 0) und Mod-Iterationen als
   prüfbare Bit-Gleichungen; je 3 Gleichungen pro Schrittzeile (";" trennt). */
function xorZeilen(kopien) {
  let acc = 0;
  const z = [];
  for (const k of kopien) {
    const neu = acc ^ k.v;
    z.push(`${acc.toString(2)} ⊕ ${k.v.toString(2)} = ${neu.toString(2)}`);
    acc = neu;
  }
  const zeilen = [];
  for (let j = 0; j < z.length; j += 3) zeilen.push(z.slice(j, j + 3).join("; ") + ".");
  return zeilen;
}

/* R2.3: dieselbe Kette als Einzelzeilen mit bild (a = laufender Wert,
   b = verschobene Kopie); Start bei der ersten echten Kopie —
   „0 ⊕ x = x" entfällt, die erste Kopie steht nur im Text. */
function xorBildSchritte(kopien) {
  const s = [];
  let acc = 0;
  for (const k of kopien) {
    if (acc === 0) { acc = k.v; continue; }
    const neu = acc ^ k.v;
    s.push({ text: `${acc.toString(2)} ⊕ ${k.v.toString(2)} = ${neu.toString(2)}.`,
      bild: { op: "⊕", a: acc, b: k.v, erg: neu, basis: 2 } });
    acc = neu;
  }
  return s;
}

function modZeilen(a, m) {
  const dm = f2grad(m);
  let cur = a;
  const z = [];
  const bildSchritte = [];
  while (f2grad(cur) >= dm) {
    const s = f2grad(cur) - dm;
    const shifted = m << s;
    const neu = cur ^ shifted;
    const gl = `${cur.toString(2)} ⊕ ${shifted.toString(2)} = ${neu.toString(2)}`;
    z.push(gl);
    bildSchritte.push({ text: gl + ".",
      bild: { op: "⊕", a: cur, b: shifted, erg: neu, basis: 2 } });
    cur = neu;
  }
  const zeilen = [];
  for (let j = 0; j < z.length; j += 3) zeilen.push(z.slice(j, j + 3).join("; ") + ".");
  return { zeilen, rest: cur, bildSchritte };
}

KRYPTO_KATS.push({
  id: "k10",
  titel: "10. Endliche Körper und Polynome",
  techniken: [
    {
      nr: 188, titel: "Polynomaddition", prio: 3,
      gen(stufe) {
        const grad = stufe <= 1 ? 2 : stufe === 2 ? 3 : 4;
        const a = ri(2 ** grad, 2 ** (grad + 1) - 1);
        const b = ri(1, 2 ** grad - 1);
        const erg = a ^ b;
        /* Q4: F₂-Regel und XOR-Gleichung als Schritte; die Poly-Lesung
           bleibt Prosa (der Formel-Leser überspringt x-Gleichungen). */
        const schritte = [
          { text: `Über F₂ ist Addieren XOR; 1 ⊕ 1 = 0.`, nr: 188 },
          { text: `Als Polynome: ${polyFaktor(a)} + ${polyFaktor(b)} = ${polyStr(erg) || "0"}.` },
          { text: `${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)}.`,
            bild: { op: "⊕", a, b, erg, basis: 2 } },
          { text: `Ergebnis: ${erg.toString(2)}` },
        ];
        return {
          frage: `(${polyStr(a)}) + (${polyStr(b)}) über F₂ — als Bitstring`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `koeffizientenweise, 1+1=0: ${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)} (${polyStr(erg) || "0"})`,
          schritte,
          html: `<p>Gleiche Exponenten addieren, 1+1 = 0 (charakteristik 2):
            ${polyStr(a)} + ${polyStr(b)} = ${polyStr(erg) || "0"}.
            Als Bits: ${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)}.</p>
            <p><b>Sonderfall:</b> Gleiche Terme heben sich komplett auf — nichts „bleibt 2x“.</p>`,
        };
      },
      html: `<p>Polynome addieren: Koeffizienten gleicher Exponenten; über F₂ ist 1+1 = 0.</p>
        <p><b>Beispiel:</b> (x²+x+1)+(x+1) = x².</p>
        <p><b>Sonderfall:</b> Über F₂ ist Addition = XOR (Technik 192); über F₃/F₅ gilt 1+1=2, 2+2=−1 …</p>`,
    },
    {
      nr: 189, titel: "Polynommultiplikation", prio: 3,
      gen(stufe) {
        const g1 = stufe <= 1 ? 1 : stufe === 2 ? 2 : ri(2, 3);
        const g2 = stufe <= 1 ? ri(1, 2) : 2;
        const a = ri(2 ** g1, 2 ** (g1 + 1) - 1);
        const b = ri(2 ** g2, 2 ** (g2 + 1) - 1);
        const erg = f2mul(a, b);
        /* Q4: je 1 in b eine versetzte Kopie von a benennen, dann laufend
           XOR-en; R2.3: je XOR eine bild-Zeile, Start bei der ersten
           Kopie (kein „0 ⊕ x"). */
        const kopien = [];
        for (let i = 0; i <= g2; i++) if ((b >> i) & 1) kopien.push({ i, v: a << i });
        const schritte = [
          { text: `Jeder Term von (${polyStr(a)}) mal jeder von (${polyStr(b)}); Exponenten addieren, dann XOR.`, nr: 189 },
          { text: `Die Grade sind ${g1} und ${g2}; ${g1} + ${g2} = ${g1 + g2}.` },
        ];
        for (const k of kopien) schritte.push({ text: `Die 1 an Stelle ${k.i} liefert die Kopie ${k.v.toString(2)}.` });
        for (const s of xorBildSchritte(kopien)) schritte.push(s);
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `(${polyStr(a)}) · (${polyStr(b)}) über F₂ — als Bitstring`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `jeder Term von ${polyStr(a)} mal jeden von ${polyStr(b)}, Exponenten addieren, XOR: ${erg.toString(2)}`,
          schritte,
          html: `<p>Jeder Term mal jeden: ${polyFaktor(a)} · ${polyFaktor(b)} =
            ${polyStr(erg)} → ${erg.toString(2)}.
            Exponenten addieren (x^i · x^j = x^(i+j)), dann XOR.</p>
            <p><b>Sonderfall:</b> „Überträge“ gibt es nicht — gleiche Zwischenterme XOR-en weg (Technik 193).</p>`,
        };
      },
      html: `<p>Term mal Term (Exponenten addieren), Zwischenergebnisse über F₂ zusammen-XOR-en.</p>
        <p><b>Beispiel:</b> (x²+1)(x+1) = x³+x²+x+1.</p>
        <p><b>Sonderfall:</b> Ohne Reduktion wächst der Grad auf Summe der Grade (Reduktion: Technik 196/202).</p>`,
    },
    {
      nr: 190, titel: "Polynomdivision", prio: 3,
      gen(stufe) {
        const gb = stufe <= 1 ? 1 : 2;
        const b = ri(2 ** gb, 2 ** (gb + 1) - 1);         // Grad gb, Leitkoeffizient 1
        const gq = stufe <= 1 ? wahle([1, 2]) : stufe === 2 ? 2 : 3;
        const q = ri(2 ** gq, 2 ** (gq + 1) - 1);
        const r = ri(0, 2 ** gb - 1);                      // Grad < gb
        const a = f2mul(q, b) ^ r;
        /* Q4: Schuldivision als XOR-Kette; R2.3: je Subtraktion eine
           bild-Zeile (Rest ⊕ verschobener Teiler = neuer Rest). */
        const dm = f2grad(b);
        let cur = a;
        const stellen = [];
        const schritte = [
          { text: `Division wie in der Schule; der höchste Term wird weggehoben, der Rest sinkt unter Grad ${dm}.`, nr: 190 },
        ];
        while (f2grad(cur) >= dm) {
          const s = f2grad(cur) - dm;
          const shifted = b << s;
          const neu = cur ^ shifted;
          schritte.push({ text: `${cur.toString(2)} ⊕ ${shifted.toString(2)} = ${neu.toString(2)}.`,
            bild: { op: "⊕", a: cur, b: shifted, erg: neu, basis: 2 } });
          cur = neu;
          stellen.push(s);
        }
        const stListe = stellen.slice(0, -1).join(", ") + (stellen.length > 1 ? " und " : "") + stellen[stellen.length - 1];
        schritte.push({ text: `Der Quotient ${q.toString(2)} sammelt die Stellen ${stListe}.` });
        schritte.push({ text: `Der Rest ${r.toString(2)} hat Grad unter ${dm}.` });
        schritte.push({ text: `Ergebnis: ${q.toString(2)}, ${r.toString(2)} — Quotient zuerst, dann Rest.` });
        return {
          frage: `${polyStr(a)} geteilt durch ${polyStr(b)} über F₂ — (Quotient, Rest) als Bitfolgen (z. B. 110, 10)`,
          antwort: [Number(q.toString(2)), Number(r.toString(2))],
          format: "paar",
          weg: `${polyStr(a)} = ${polyFaktor(b)}·${polyFaktor(q)} + ${polyStr(r) || "0"} → Q=${q.toString(2)}, R=${r.toString(2)}`,
          schritte,
          html: `<p>Divisionsgleichung: ${polyStr(a)} = ${polyFaktor(b)} · ${polyFaktor(q)}
            ${r > 0 ? ` + ${polyStr(r)}` : ``}.
            Quotient ${q.toString(2)}, Rest ${r.toString(2)} (Grad des Rests < Grad des Divisors).</p>
            <p><b>Sonderfall:</b> Führende Terme kürzen sich immer (Leitkoeffizienten sind 1) —
            „dividieren“ heißt hier nur XOR-en und runterstufen.</p>`,
        };
      },
      html: `<p>Polynomdivision: höchste Terme wegheben (XOR), Grad des Divisors unterschreiten = Rest.</p>
        <p><b>Beispiel:</b> (x³+x) ÷ (x+1): Q = x²+x, R = 0.</p>
        <p><b>Sonderfall:</b> Teilt der Divisor exakt, ist der Rest 0 — das ist der Irreduzibilitätstest (Technik 198).</p>`,
    },
    {
      nr: 191, titel: "Horner-Schema", prio: 3,
      gen(stufe) {
        const m = wahle([3, 4, 6, 7, 8, 9, 11, 12, 13]);
        const stellen = stufe <= 1 ? ri(3, 4) : stufe === 2 ? ri(4, 5) : ri(4, 5);
        const ziffern = Array.from({ length: stellen }, () => ri(0, 9));
        if (ziffern[0] === 0) ziffern[0] = ri(1, 9);
        let r = ziffern[0] % m;
        const schritte = [{ text: `Erste Ziffer ${ziffern[0]} — Startrest ${r}.`, nr: 191 }];
        for (const z of ziffern.slice(1)) {
          const rAlt = r;
          const v = rAlt * 10 + z;
          r = v % m;
          const reduziere = v >= m ? `, ${v} − ${Math.floor(v / m) * m} = ${v % m}.` : ` — unter ${m}, kein Reduzieren.`;
          schritte.push({ text: rAlt === 0
            ? `Rest 0 — Ziffer ${z}${z === 0 ? " ändert nichts" : " dazu"}: ${v}${reduziere}`
            : z === 0
              ? `${rAlt} × 10 = ${rAlt * 10} — Ziffer 0 ändert nichts${reduziere}`
              : `${rAlt} × 10 = ${rAlt * 10}, ${rAlt * 10} + ${z} = ${v}${reduziere}` });
        }
        const n = Number(ziffern.join(""));
        schritte.push({ text: `Ergebnis: ${n % m}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${m} (ziffernweise per Horner)`,
          antwort: n % m,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Warum:</b> Die Zahl ist ein Polynom in 10 — ziffernweise bleibt jeder Zwischenwert klein.</p>`,
          schritte,
        };
      },
      html: `<p>Ziffernweise reduzieren: r = (r·B + z) mod m — Basis B (hier 10), nie große Zwischenwerte.</p>
        <p><b>Beispiel:</b> 1234 mod 7: 1 → 12→5 → 53→4 → 44→2.</p>
        <p><b>Sonderfall:</b> Basis 2 für Bits (Technik 109) — Hashing und Seriennummern-Checks laufen so.</p>`,
    },
    {
      nr: 192, titel: "Polynomaddition über F₂ als XOR", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 3 : stufe === 2 ? 4 : 5;
        const a = ri(2 ** (bits - 1), 2 ** bits - 1);
        const b = ri(1, 2 ** (bits - 1) - 1);
        const erg = a ^ b;
        /* Q4: eine XOR-Gleichung mit bild, dann das Ergebnis. */
        const schritte = [
          { text: `F₂-Addition ist XOR; 1 ⊕ 1 = 0.`, nr: 192 },
          { text: `${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)}.`,
            bild: { op: "⊕", a, b, erg, basis: 2 } },
          { text: `Ergebnis: ${erg.toString(2)}` },
        ];
        return {
          frage: `${a.toString(2)} ⊕ ${b.toString(2)} — Polynomaddition über F₂ (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `1+1=0: ${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)}`,
          schritte,
          html: `<p>Über F₂ ist „plus“ genau XOR: ${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)}.
            (${polyStr(a)} + ${polyStr(b)} = ${polyStr(erg) || "0"}.)</p>
            <p><b>Sonderfall:</b> Deshalb sind F₂-Polynome ints: XOR ist die Addition, Bit i der Koeffizient von x^i.</p>`,
        };
      },
      html: `<p>F₂-Addition = XOR: gleiche Bits löschen sich, verschiedene bleiben.</p>
        <p><b>Beispiel:</b> 111 XOR 011 = 100 (x²+x+1 plus x+1 gleich x²).</p>
        <p><b>Sonderfall:</b> In Hardware ist XOR ein Gatter — F₂-Arithmetik ist „gratis“.</p>`,
    },
    {
      nr: 193, titel: "Polynommultiplikation über F₂ ohne Übertrag", prio: 3,
      gen(stufe) {
        const g1 = stufe <= 1 ? 2 : 3;
        const g2 = stufe <= 1 ? 1 : 2;
        const a = ri(2 ** g1, 2 ** (g1 + 1) - 1);
        const b = ri(2 ** g2, 2 ** (g2 + 1) - 1);
        const erg = f2mul(a, b);
        /* Q4: Bit-Sicht — je 1 in b eine versetzte Kopie von a, laufend XOR;
           R2.3: je XOR eine bild-Zeile, Start bei der ersten Kopie. */
        const kopien = [];
        for (let i = 0; i <= g2; i++) if ((b >> i) & 1) kopien.push({ i, v: a << i });
        const schritte = [
          { text: `Versetzte Kopien von ${a.toString(2)} für jede 1 in ${b.toString(2)}; XOR statt Addition.`, nr: 193 },
          { text: `Die Grade sind ${g1} und ${g2}; ${g1} + ${g2} = ${g1 + g2}.` },
        ];
        for (const k of kopien) schritte.push({ text: `Die 1 an Stelle ${k.i} liefert die Kopie ${k.v.toString(2)}.` });
        for (const s of xorBildSchritte(kopien)) schritte.push(s);
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `${a.toString(2)} · ${b.toString(2)} über F₂, ohne Überträge (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `versetzte Kopien von ${a.toString(2)} (für jede 1 in ${b.toString(2)}), dann XOR: ${erg.toString(2)}`,
          schritte,
          html: `<p>Für jede 1 in ${b.toString(2)}: ${a.toString(2)} versetzt kopieren; alle Kopien XOR-en:
            Ergebnis ${erg.toString(2)}. Kein Übertrag — 1+1 = 0.</p>
            <p><b>Sonderfall:</b> Genau die Carryless-Multiplication (Technik 187) — hier in Polynom-Sprache.</p>`,
        };
      },
      html: `<p>Schriftlich multiplizieren, aber Zeilen XOR-en statt addieren.</p>
        <p><b>Beispiel:</b> 101 · 11: 101 ⊕ 1010 = 1111.</p>
        <p><b>Sonderfall:</b> Grad des Produkts = Grad a + Grad b (solange nicht reduziert wird).</p>`,
    },
    {
      nr: 194, titel: "Polynom → Bitstring", prio: 3,
      gen(stufe) {
        const grad = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(3, 4) : ri(4, 6);
        let a = 2 ** grad;                                  // Leitterm x^grad
        for (let i = 0; i < grad; i++) if (Math.random() < 0.4) a += 2 ** i;
        if (a === 2 ** grad && grad >= 1) a += 1;           // reines x^grad vermeiden
        /* Q4: Terme benennen, Bitanzahl als Gleichung; R2.4: Bit für Bit,
           welcher Term da ist und welcher fehlt. */
        const bitFuerBit = [];
        let gesetzt = 0;
        for (let i = grad; i >= 0; i--) {
          if ((a >> i) & 1) gesetzt++;
          bitFuerBit.push(`${i === 0 ? "1" : i === 1 ? "x" : `x^${i}`} ${(a >> i) & 1 ? "da" : "fehlt"}`);
        }
        const lueckig = grad + 1 > gesetzt;
        const schritte = [
          { text: `Koeffizient von x^i ist Bit i, von rechts gezählt; der höchste Exponent steht links.`, nr: 194 },
          { text: `Bit für Bit (x^${grad} bis 1): ${bitFuerBit.join(", ")}.` },
          { text: `Grad ${grad} heißt ${grad + 1} Bits; ${grad} + 1 = ${grad + 1}.` },
        ];
        if (lueckig) schritte.push({ text: `Fehlende Terme sind 0-Bits, der Bitstring rückt sie nicht auf.` });
        schritte.push({ text: `Ergebnis: ${a.toString(2)}` });
        return {
          frage: `${polyStr(a)} als Bitstring`,
          antwort: a.toString(2),
          format: "bin",
          weg: `Koeffizienten von x^${grad} bis x^0: ${a.toString(2)}`,
          schritte,
          html: `<p>Exponenten abdecken: ${polyStr(a)} setzt Bits bei ${Array.from({ length: grad + 1 }, (_, i) => i)
            .filter((i) => ((a >> i) & 1) === 1).map((i) => `x^${i}`).join(", ")}.
            Bitstring (höchster Exponent zuerst): ${a.toString(2)}.</p>
            <p><b>Sonderfall:</b> Fehlende Terme = 0-Bits — x³+x+1 ist 1011, NICHT 1111.</p>`,
        };
      },
      html: `<p>Koeffizient von x^i = Bit i (von rechts gezählt); höchster Exponent links.</p>
        <p><b>Beispiel:</b> x³+x+1 ↔ 1011.</p>
        <p><b>Sonderfall:</b> Bitlinks = Leitkoeffizient 1 — führende Nullen existieren nicht.</p>`,
    },
    {
      nr: 195, titel: "Bitstring → Polynom", prio: 3,
      gen(stufe) {
        const grad = stufe <= 1 ? ri(3, 6) : stufe === 2 ? ri(4, 8) : ri(5, 8);
        let luecke = ri(1, grad - 1);
        const a = 2 ** grad + 2 ** luecke;
        /* Q4: Stellen abzählen; Aufbesserung Grad bis 7 (eine Lücke bleibt —
           zwei Lücken fielen beim Nachrechner unter das 2-Einsen-Muster). */
        const schritte = [
          { text: `Bits von rechts nummerieren; die Stelle ganz rechts ist Bit 0.`, nr: 195 },
          { text: `${a.toString(2)} hat Einsen an den Stellen ${grad} und ${luecke}; das höchste Bit steht vorn.` },
          { text: `Zwischen den Einsen liegen ${grad - luecke - 1} Nullen; ${grad} − ${luecke} − 1 = ${grad - luecke - 1}.` },
          { text: `Als Polynom: x^${grad} + x^${luecke}.` },
          { text: `Ergebnis: ${luecke}` },
        ];
        return {
          frage: `${a.toString(2)} = x^${grad} + x^? — fehlender Exponent?`,
          antwort: luecke,
          format: "int",
          weg: `Bits: ${a.toString(2)} — gesetzt sind x^${grad} und x^${luecke}`,
          schritte,
          html: `<p>Bitfolge von rechts nummerieren (0, 1, 2, …): ${a.toString(2)} hat Einsen bei
            x^${grad} und x^${luecke}. Also Polynom x^${grad} + x^${luecke}.</p>
            <p><b>Sonderfall:</b> Bit 0 ist der konstante Term (…+1); z. B. 1001 = x³+1.</p>`,
        };
      },
      html: `<p>Bit i (von rechts) = Koeffizient von x^i; Bitstring rückwärts als Exponenten lesen.</p>
        <p><b>Beispiel:</b> 1101 ↔ x³+x²+1.</p>
        <p><b>Sonderfall:</b> Nullen überspringen — 10001 ist x⁴+1, ohne x³/x²/x-Terme.</p>`,
    },
    {
      nr: 196, titel: "Polynom modulo Polynom reduzieren", prio: 3,
      gen(stufe) {
        const gm = stufe <= 1 ? 2 : 3;
        const m = ri(2 ** gm, 2 ** (gm + 1) - 1);
        const ga = stufe <= 1 ? ri(gm, gm + 1) : stufe === 2 ? ri(gm + 1, gm + 2) : ri(gm + 1, gm + 3);
        let a = ri(2 ** ga, 2 ** (ga + 1) - 1);
        const erg = f2mod(a, m);
        /* Q4: jede Wegheb-Iteration als XOR-Gleichung (Helfer modZeilen);
           R2.3: je Subtraktion eine eigene bild-Zeile. */
        const mz = modZeilen(a, m);
        const schritte = [
          { text: `Rest wie in der Schuldivision; solange der Grad ≥ ${gm} ist, wird der höchste Term weggehoben.`, nr: 196 },
        ];
        for (const s of mz.bildSchritte) schritte.push(s);
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `${polyStr(a)} mod ${polyStr(m)} über F₂ — als Bitstring`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `höchsten Term mit ${polyStr(m)} wegheben, wiederholen: Rest ${erg.toString(2)} (${polyStr(erg) || "0"})`,
          schritte,
          html: `<p>Divisions-Rest: solange Grad(${polyStr(a)}) ≥ Grad(${polyStr(m)}), höchstes Bit mit
            ${m.toString(2)} versetzt XOR-en. Rest: ${erg.toString(2)}.</p>
            <p><b>Sonderfall:</b> Der Rest hat immer Grad < ${gm} — die „Ziffern“ des Körpers GF(2^${gm}).</p>`,
        };
      },
      html: `<p>Polynom-Rest wie Schuldivision: höchste Terme weg-XOR-en bis Grad < Divisorgrad.</p>
        <p><b>Beispiel:</b> x³ mod (x²+1) = x (denn x³ = x·(x²+1) + x).</p>
        <p><b>Sonderfall:</b> In GF(2^m) hält genau diese Reduktion alle Werte unter 2^m.</p>`,
    },
    {
      nr: 197, titel: "Quadrieren in Charakteristik 2", prio: 3,
      gen(stufe) {
        const grad = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(2, 3) : 4;
        const a = ri(2 ** grad, 2 ** (grad + 1) - 1);
        const erg = f2mul(a, a);
        /* Q4: Quadrieren = Spreizen; die gespreizten Einzelbits werden
           zur Kontrolle laufend XOR-verknüpft. Aufbesserung S2 (Grad 2-3,
           vorher 8 frage-Varianten). */
        const kopien = [];
        const stStellen = [];
        for (let i = 0; i <= grad; i++) if ((a >> i) & 1) { kopien.push({ i, v: 1 << (2 * i) }); stStellen.push(i); }
        const sqStellen = stStellen.map((i) => 2 * i);
        const schritte = [
          { text: `Charakteristik 2: (a + b)² = a² + b²; Quadrieren spreizt, Bit i wandert zu 2i.`, nr: 197 },
          { text: `${a.toString(2)} hat 1en an den Stellen ${stStellen.slice(0, -1).join(", ")}${stStellen.length > 1 ? " und " : ""}${stStellen[stStellen.length - 1]}; quadriert stehen sie bei ${sqStellen.slice(0, -1).join(", ")}${sqStellen.length > 1 ? " und " : ""}${sqStellen[sqStellen.length - 1]}.` },
        ];
        for (const z of xorZeilen(kopien)) schritte.push({ text: z });
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `(${polyStr(a)})² über F₂ — als Bitstring`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `(a+b)² = a²+b²: jedes Bit rückt von Position i auf 2i: ${a.toString(2)} → ${erg.toString(2)}`,
          schritte,
          html: `<p>Charakteristik 2: (a+b)² = a²+b² (kein Mischterm!).
            Jedes Bit verdoppelt seine Position: ${a.toString(2)} → ${erg.toString(2)}
            (${polyStr(a)} quadrat = ${polyStr(erg)}).</p>
            <p><b>Sonderfall:</b> Quadrieren ist NUR Spreizen — im Sekundenbruchteil; Grundlage des Frobenius (Technik 205).</p>`,
        };
      },
      html: `<p>(a+b)² = a²+b² über F₂ — Quadrieren spreizt Bits: Position i → 2i.</p>
        <p><b>Beispiel:</b> (x²+x+1)² = x⁴+x²+1 (111 → 10101).</p>
        <p><b>Sonderfall:</b> Keine Überträge, keine Mischterme — 2ab fällt weg (2 = 0).</p>`,
    },
    {
      nr: 198, titel: "Irreduzibilität kleiner Polynome prüfen", prio: 3,
      gen(stufe) {
        /* TN2.3: nach Grad gebändert — sg1 kleine Polynome (Grad 2–4),
           sg2 gemischt (3–4), sg3 große (4–5); Vorrat je Band ≥ 8. Die
           reduziblen Produkte behalten q ≤ Grad 2, damit der Weg mit
           x, x+1, x²+x+1 vollständig bleibt. */
        const irre = stufe <= 1 ? wahle([...IRRED_3, 0b111])
          : stufe === 2 ? wahle([...IRRED_3, ...IRRED_4])
          : wahle([...IRRED_4, ...IRRED_5, 0b111]);
        const reduzibel = (() => {
          const p = wahle(stufe <= 1 ? [0b11, 0b101] : [0b11, 0b101, 0b111, 0b1011]);
          const q = wahle([0b11, 0b101, 0b111]);
          return f2mul(p, q);
        })();
        const f = Math.random() < 0.5 ? irre : reduzibel;
        const istIrred = f2irreduzibel(f);
        /* Q4: alle Kandidaten bis halbem Grad mit XOR-Resten prüfen;
           der Treffer (Rest 0) entscheidet Ja/Nein. */
        const d = f2grad(f);
        const kand = d <= 3 ? ["x", "x+1"] : ["x", "x+1", "x²+x+1"];
        const teiler = kand.map((s, i) => [s, [2, 3, 7][i]]);
        const schritte = [
          { text: `Echte Teiler kommen paarweise; der kleinere Faktor hat höchstens halben Grad, es genügt das Testen bis Grad ${Math.floor(d / 2)}.`, nr: 198 },
          { text: `Kandidaten sind ${kand.slice(0, -1).join(", ")} und ${kand[kand.length - 1]}.` },
        ];
        let treffer = null;
        for (const [name, m] of teiler) {
          const mz = modZeilen(f, m);
          for (const z of mz.zeilen) schritte.push({ text: z });
          const rest = mz.rest;
          schritte.push({ text: rest === 0
            ? `Der Rest ist 0, also teilt ${name}.`
            : `Der Rest ist ${rest.toString(2)}, also teilt ${name} nicht.` });
          if (rest === 0 && treffer === null) treffer = name;
        }
        schritte.push({ text: istIrred
          ? `Antwort: Ja — kein Kandidat liefert den Rest 0; ${f.toString(2)} ist irreduzibel.`
          : `Antwort: Nein — der Rest 0 bei ${treffer} zeigt einen echten Teiler.` });
        return {
          frage: `Ist ${polyStr(f)} (${f.toString(2)}) irreduzibel über F₂?`,
          antwort: istIrred,
          format: "bool",
          weg: `Teiler bis Grad ${Math.floor(f2grad(f) / 2)} testen: x (${f & 1}), x+1 (${f2mod(f, 3)}), x²+x+1 (${f2mod(f, 7)}) — ` +
            `${istIrred ? "kein Teiler → irreduzibel" : "Teiler gefunden → reduzibel"}`,
          schritte,
          html: `<p>Teiler bis Grad ${Math.floor(f2grad(f) / 2)} durchprobieren:
            x teilt? (${(f & 1) === 0 ? "ja" : "nein"}) · x+1 teilt? (Rest mod 11₂ = ${f2mod(f, 3)})
            · x²+x+1 teilt? (Rest mod 111₂ = ${f2mod(f, 7)}).
            ${istIrred ? `Nichts teilt → ${polyStr(f)} ist irreduzibel.` : `Ein Teiler gefunden → reduzibel.`}</p>
            <p><b>Sonderfall:</b> Warum halbe Gradgrenze: wie bei Primzahlen √n (Technik 88), nur in Grad.</p>`,
        };
      },
      html: `<p>Irreduzibel = keine echten Teiler: Teste x, x+1, x²+x+1 … bis halber Grad.</p>
        <p><b>Beispiel:</b> x³+x+1 (1011) ist irreduzibel — x³+x²+1 auch; x³+x²+x+1 = (x+1)(x²+1) nicht.</p>
        <p><b>Sonderfall:</b> Grad-2-Polynome: einzig x²+x+1 ist irreduzibel (die anderen haben x oder x+1 als Teiler).</p>`,
    },
    {
      nr: 199, titel: "Euklidischer Algorithmus für Polynome", prio: 3,
      gen(stufe) {
        const ga = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(3, 4) : ri(4, 5);
        const gb = stufe <= 1 ? ri(1, 2) : ri(2, 3);
        /* R2.3: je Subtraktion eine bild-Zeile — lange Euklid-Ketten würden
           mit den 3 Textschritten über 12 Schritte; deshalb a, b neu ziehen,
           bis höchstens 9 bild-Zeilen zusammenkommen. */
        let a, b;
        for (let versuch = 0; ; versuch++) {
          a = ri(2 ** ga, 2 ** (ga + 1) - 1);
          b = ri(2 ** gb, 2 ** (gb + 1) - 1);
          let n = 0, x0 = a, y0 = b;
          while (y0 > 0) { const mz0 = modZeilen(x0, y0); n += mz0.bildSchritte.length; x0 = y0; y0 = mz0.rest; }
          if (n <= 9 || versuch >= 40) break;
        }
        const kette = [];
        let x = a, y = b;
        while (y > 0) { kette.push(`${x.toString(2)} mod ${y.toString(2)} = ${f2mod(x, y).toString(2)}`); const r = f2mod(x, y); x = y; y = r; }
        const g = f2gcd(a, b);
        /* Q4: jede Euklid-Iteration als XOR-Kette (Helfer modZeilen).
           S1.4: vor jeder neuen Division sagt die erste Zeile, was durch
           was geteilt wird — sonst sieht man nicht, woher der neue
           Dividend herkommt. Der Satz steht in derselben Zeile vor dem
           ersten Abzug; die Abzüge selbst bleiben je einzeln. */
        const schritte = [
          { text: `Euklid für Polynome: der Rest wird der neue Divisor; der letzte Rest vor 0 ist der ggT.`, nr: 199 },
        ];
        let u = a, v = b;
        let erstesPaar = true;
        while (v > 0) {
          const mz = modZeilen(u, v);
          const ansage = `Jetzt ${u.toString(2)} durch ${erstesPaar ? "" : "den Rest "}${v.toString(2)}. `;
          for (let i = 0; i < mz.bildSchritte.length; i++) {
            const s = mz.bildSchritte[i];
            schritte.push(i === 0 ? { text: `${ansage}${s.text}`, bild: s.bild } : s);
          }
          u = v;
          v = mz.rest;
          erstesPaar = false;
        }
        schritte.push({ text: `Der letzte Rest vor 0 ist ${g.toString(2)}; er ist der ggT.` });
        schritte.push({ text: `Ergebnis: ${g.toString(2)}` });
        return {
          frage: `ggT(${polyStr(a)}, ${polyStr(b)}) über F₂ — als Bitstring`,
          antwort: g.toString(2),
          format: "bin",
          weg: kette.slice(0, 3).join("; ") + (kette.length > 3 ? "; …" : "") + ` → ggT ${g.toString(2)}`,
          schritte,
          html: `<p>Euklid mit Resten: ${kette.slice(0, 3).join("; ")}${kette.length > 3 ? "; …" : ""}.
            Letzter Rest ≠ 0: ${g.toString(2)} (${polyStr(g) || "1"}).</p>
            <p><b>Sonderfall:</b> ggT = 1 (Bitstring „1“) ⇒ teilerfremd ⇒ Inverse existieren (Technik 200).</p>`,
        };
      },
      html: `<p>Polynom-ggT: (a, b) → (b, a mod b) — derselbe Euklid, nur mit Polynomresten.</p>
        <p><b>Beispiel:</b> ggT(x³+x, x²+1) = x²+1.</p>
        <p><b>Sonderfall:</b> Genau so prüft man Irreduzibilitäts- und Inversen-Fragen in GF(2^m).</p>`,
    },
    {
      nr: 200, titel: "Erweiterter Euklid für Polynome", prio: 3,
      html: `<p>Wie Euklid (Technik 199), aber jede Zeile rückwärts als Kombination a·u + b·v schreiben —
            am Ende steht das Inverse: u ≡ a⁻¹ mod b, wenn ggT = 1.</p>
        <p><b>Beispiel:</b> In GF(2³) mod 1011 ist 110 · 011 = 1, also 110⁻¹ = 011.</p>
        <p><b>Sonderfall:</b> Praktisch wichtig für AES-ähnliche Körper (S-Box-Inverse); zum Üben reicht Technik 199 — deshalb nur Theorie.</p>`,
    },
    {
      nr: 201, titel: "Primkörper Fₚ", prio: 3,
      gen(stufe) {
        const ja = Math.random() < 0.5;
        const n = ja
          ? (stufe <= 1 ? wahle([5, 7, 11, 13]) : stufe === 2 ? wahle([17, 19, 23, 29]) : primZufall(31, 97))
          : wahle(stufe <= 1 ? [8, 9, 10, 15] : stufe === 2 ? [21, 25, 27, 33] : [35, 49, 51, 65, 91]);
        /* Q4: ja → Primprobe mit Restgleichungen; nein → Nullteiler als
           Gleichungskette. */
        const schritte = [
          { text: `Z/n ist genau dann ein Körper, wenn n prim ist; sonst gibt es Nullteiler.`, nr: 201 },
        ];
        if (ja) {
          const probe = [];
          for (const p of [2, 3, 5, 7]) {
            if (p * p > n) break;
            probe.push(`${n} = ${p} × ${Math.floor(n / p)} + ${n % p}`);
          }
          for (let j = 0; j < probe.length; j += 3) schritte.push({ text: probe.slice(j, j + 3).join("; ") + "." });
          const letzt = Number(probe[probe.length - 1].match(/= (\d+) ×/)[1]);
          schritte.push({ text: `Teiler müssten höchstens ${letzt} sein (${letzt} × ${letzt} liegt unter ${n}), keine gefunden.` });
          schritte.push({ text: `Antwort: Ja — ${n} ist prim, Z/${n} ist der Körper F_${n}.` });
        } else {
          const p0 = primfaktoren(n)[0];
          const q = n / p0;
          schritte.push({ text: `${n} = ${p0} × ${q}; beide Faktoren sind von 0 verschieden.` });
          schritte.push({ text: `${p0} × ${q} = ${n} ≡ 0 (mod ${n}) ohne Null-Faktor; Nullteiler.` });
          schritte.push({ text: `Antwort: Nein — ${n} = ${p0} × ${q} hat Nullteiler, kein Körper.` });
        }
        return {
          frage: `Ist Z/${n} (Restklasse mit Multiplikation) ein Körper?`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `${n} ist prim → alle 1…${n - 1} invertierbar → Körper`
            : `${n} = ${primfaktoren(n).join("×")} → Nullteiler (${primfaktoren(n)[0]}·${n / primfaktoren(n)[0]} ≡ 0) → kein Körper`,
          schritte,
          html: ja
            ? `<p>${n} ist prim: kein Produkt zweier Nicht-Null-Werte ist 0 —
              jedes Element ≠ 0 hat ein Inverses. Z/${n} ist der Körper F_${n}.</p>`
            : `<p>${n} ist nicht prim: ${primfaktoren(n).join("×")} —
              ${primfaktoren(n)[0]} · ${n / primfaktoren(n)[0]} = ${n} ≡ 0 ohne dass ein Faktor 0 ist
              (Nullteiler!). Kein Inverses möglich ⇒ kein Körper.</p>
              <p><b>Sonderfall:</b> Nullteiler sind der Todesstoß für Inverse — deshalb sind Körper fast immer Restklassen mod PRIMZAHL.</p>`,
        };
      },
      html: `<p>Z/n ist Körper gdw n prim: Nullteiler verhindern Inverse.</p>
        <p><b>Beispiel:</b> Z/7: jedes Element invertierbar (F₇). Z/8: 2·4 = 0 — kein Körper.</p>
        <p><b>Sonderfall:</b> Der Grund, warum Krypto mod Primzahlen (oder 2^m-Polynome) rechnet.</p>`,
    },
    {
      nr: 202, titel: "Erweiterungskörper F₂ᵐ", prio: 3,
      gen(stufe) {
        const grad = stufe <= 1 ? 3 : 4;
        const m = wahle(grad === 3 ? IRRED_3 : IRRED_4);
        const a = ri(1, 2 ** grad - 1), b = ri(1, 2 ** grad - 1);
        const produkt = f2mul(a, b);
        const erg = f2mod(produkt, m);
        /* Q4: Produkt-Zeile und Reduktions-Zeile getrennt (AUFTRAG 6);
           R2.3: je XOR eine bild-Zeile (a = bisheriges Produkt, b =
           Teilprodukt bzw. verschobenes Reduktionspolynom), Start bei der
           ersten Kopie. Die Zwischenzeile „Das Produkt ist …" entfällt nur,
           wenn Produkt- und Reduktionsphase beide bild-Zeilen haben —
           der letzte Produkt-Schritt endet dann schon mit dem Produkt. */
        const kopien = [];
        for (let i = 0; i <= f2grad(b); i++) if ((b >> i) & 1) kopien.push({ i, v: a << i });
        const produktZeilen = xorBildSchritte(kopien);
        const schritte = [
          { text: `Erst ohne Überträge multiplizieren, dann mod ${m.toString(2)} reduzieren.`, nr: 202 },
        ];
        for (const k of kopien) schritte.push({ text: `Die 1 an Stelle ${k.i} liefert die Kopie ${k.v.toString(2)}.` });
        for (const s of produktZeilen) schritte.push(s);
        const mz = modZeilen(produkt, m);
        if (!produktZeilen.length || !mz.bildSchritte.length) {
          schritte.push({ text: `Das Produkt ist ${produkt.toString(2)}.` });
        }
        if (mz.bildSchritte.length) {
          for (const s of mz.bildSchritte) schritte.push(s);
        } else {
          schritte.push({ text: `Das Produkt bleibt unter 2^${grad}, kein Reduzieren nötig.` });
        }
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `${a.toString(2)} · ${b.toString(2)} in GF(2^${grad}) mod ${m.toString(2)} (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `carryless: ${f2mul(a, b).toString(2)}, dann mod ${m.toString(2)}: ${erg.toString(2)}`,
          schritte,
          html: `<p>Zwei Schritte: 1) multiplizieren ohne Überträge:
            ${a.toString(2)} ⊗ ${b.toString(2)} = ${f2mul(a, b).toString(2)}.
            2) mod ${m.toString(2)} reduzieren: ${erg.toString(2)}.</p>
            <p><b>Sonderfall:</b> Das ist die AES-Feldarithmetik (GF(2⁸) mod 100011011) im Kleinen.</p>`,
        };
      },
      html: `<p>GF(2^m): multiplizieren wie F₂-Polynome, dann mod irreduziblem Grad-m-Polynom reduzieren.</p>
        <p><b>Beispiel:</b> GF(2³) mod 1011: 110 · 11 = 1010, mod 1011 = 1.</p>
        <p><b>Sonderfall:</b> Die 256 Elemente von GF(2⁸) entsprechen den Bytes — jede AES-Operation ist diese Arithmetik.</p>`,
    },
    {
      nr: 203, titel: "Multiplikation mit x", prio: 3,
      gen(stufe) {
        const grad = stufe <= 2 ? 3 : 4;
        const m = wahle(grad === 3 ? IRRED_3 : IRRED_4);
        const a = ri(1, 2 ** grad - 1);
        const erg = f2mod(a << 1, m);
        /* Q4: Shift benennen; bei Überlauf eine XOR-Zeile plus Merksatz. */
        const shifted = a << 1;
        const grenz = 2 ** grad;
        const grenzBits = "1" + "0".repeat(grad);
        const schritte = [
          { text: `Mit x multiplizieren heißt: alle Bits rücken eine Stelle nach links.`, nr: 203 },
          { text: `${a.toString(2)} wird zu ${shifted.toString(2)}.` },
        ];
        if (shifted >= grenz) {
          schritte.push({ text: `${shifted.toString(2)} ⊕ ${m.toString(2)} = ${erg.toString(2)}.` });
          schritte.push({ text: `Merksatz: x^${grad} ist ${(m ^ grenz).toString(2)}, denn ${m.toString(2)} ⊕ ${grenzBits} = ${(m ^ grenz).toString(2)}.` });
        } else {
          schritte.push({ text: `Der Grad ${f2grad(a)} rückt auf ${f2grad(a) + 1}; ${f2grad(a)} + 1 = ${f2grad(a) + 1}, unter der Grenze ${grad}.` });
        }
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `${a.toString(2)} · x in GF(2^${grad}) mod ${m.toString(2)} (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          schritte,
          weg: a << 1 >= 2 ** grad
            ? `Shift: ${(a << 1).toString(2)} — Überlauf: x^${grad} ≡ ${(m - 2 ** grad).toString(2)}-Anteil reduzieren → ${erg.toString(2)}`
            : `Shift: ${(a << 1).toString(2)} — passt ohne Reduktion`,
          html: `<p>x-malnehmen = Linksshift: ${a.toString(2)} → ${(a << 1).toString(2)}.
            ${a << 1 >= 2 ** grad
              ? `Grad-${grad}-Grenze überschritten: mod ${m.toString(2)} reduzieren → ${erg.toString(2)}.`
              : `Noch unter der Grenze — fertig.`}</p>
            <p><b>Sonderfall:</b> x^${grad} ≡ ${polyStr(m - 2 ** grad)} (mod ${m.toString(2)}) —
            das reduzierte x^${grad} ist der einzige Merksatz des Körpers.</p>`,
        };
      },
      html: `<p>·x = Linksshift; bei Grad-Überlauf das reduzierte x^m nachziehen (Rundlauf-Schritt).</p>
        <p><b>Beispiel:</b> GF(2³) mod 1011: 111·x = 1110 → Überlauf → 1110 ⊕ 1011 = 101.</p>
        <p><b>Sonderfall:</b> LFSR und AES-MixColumns machen genau diesen Schritt in Hardware.</p>`,
    },
    {
      nr: 204, titel: "Körperordnung", prio: 2,
      gen(stufe) {
        const p = stufe <= 1 ? 2 : wahle([2, 3, 5]);
        /* TN2: gestaffelt nach Größenordnung — sg1 2^m bis 512, sg2 bis
           5-stellig, sg3 4–6-stellig; Vorrat je Band ≥ 8. */
        const m = stufe <= 1 ? ri(2, 9)
          : stufe === 2 ? (p === 2 ? ri(5, 9) : ri(4, 6))
          : p === 2 ? ri(10, 12) : p === 3 ? ri(6, 8) : ri(4, 6);
        /* Q4: Aufbesserung S1 (m bis 5) und S3 (m je nach p gestaffelt);
           Potenzkette durch Verdoppeln, Merkwissen Station 6. */
        const schritte = [
          { text: `Der Körper F_${p}^${m} hat ${p}^${m} Elemente; m Stellen mit je ${p} Werten.`, nr: 204 },
        ];
        const kette = [];
        let e = 1, val = p;
        kette.push(`${p}^${e} = ${val}`);
        while (e * 2 <= m) {
          const neu = val * val;
          kette.push(`${p}^${e * 2} = ${neu}`);
          e *= 2;
          val = neu;
        }
        const rest = m - e;
        if (rest > 0) kette.push(`${p}^${m} = ${p}^${e} × ${p}^${rest}; ${val} × ${p ** rest} = ${p ** m}`);
        for (let j = 0; j < kette.length; j += 3) schritte.push({ text: kette.slice(j, j + 3).join("; ") + "." });
        if (p === 2) schritte.push({ text: `Die Zweierpotenzen bis 2^10 sind Merkwissen aus Station 6.` });
        schritte.push({ text: `Ergebnis: ${p ** m}` });
        return {
          frage: `Wie viele Elemente hat der Körper F_${p}^${m}?`,
          antwort: p ** m,
          format: "int",
          weg: `${p}^${m} = ${p ** m} (jedes der ${m} „Ziffern“ hat ${p} Werte)`,
          schritte,
          html: `<p>F_${p}^${m}: Elemente sind Grad-${m}-Tupel mit ${p} Werten pro Stelle —
            insgesamt ${p}^${m} = ${p ** m}. Für p = 2: alle ${m}-Bit-Muster.</p>
            <p><b>Sonderfall:</b> F₂⁸ = 256 = die Bytes; F_p = p selbst (m = 1).</p>`,
        };
      },
      html: `<p>|F_p^m| = p^m — Tupel-Denken: m Stellen mit je p Werten.</p>
        <p><b>Beispiel:</b> F₂⁸ hat 2⁸ = 256 Elemente.</p>
        <p><b>Sonderfall:</b> Die multiplikative GRUPPE hat p^m − 1 Elemente (ohne die 0).</p>`,
    },
    {
      nr: 205, titel: "Frobenius-Abbildung", prio: 2,
      gen(stufe) {
        if (stufe === 3) {
          /* Q4-Aufbesserung: GF(2⁴) dazu (vorher nur IRRED_3), a ≤ 15. */
          const m = wahle([...IRRED_3, ...IRRED_4]);
          const grad = f2grad(m);
          const a = ri(1, 2 ** grad - 1);
          const quadrat = f2mul(a, a);
          const erg = f2mod(quadrat, m);
          const kopien = [];
          const stStellen = [];
          for (let i = 0; i <= grad; i++) if ((a >> i) & 1) { kopien.push({ i, v: 1 << (2 * i) }); stStellen.push(i); }
          const sqStellen = stStellen.map((i) => 2 * i);
          const schritte = [
            { text: `Frobenius quadriert in Charakteristik 2; Bit i wandert zu 2i.`, nr: 205 },
            { text: `${a.toString(2)} hat 1en an den Stellen ${stStellen.slice(0, -1).join(", ")}${stStellen.length > 1 ? " und " : ""}${stStellen[stStellen.length - 1]}; quadriert stehen sie bei ${sqStellen.slice(0, -1).join(", ")}${sqStellen.length > 1 ? " und " : ""}${sqStellen[sqStellen.length - 1]}${kopien.length > 1 ? `; die erste Spreizung ${kopien[0].v.toString(2)} ist der Startwert der Kette` : ""}.` },
          ];
          /* R2.3-Nachtrag: keine „0 ⊕ x"-Rechnung — der laufende Wert beginnt
             mit der ersten Spreizung (im Schritt davor benannt), die erste
             echte XOR-Rechnung zweier Nicht-Null-Werte kommt zuerst. */
          const z = [];
          let acc = 0;
          for (const k of kopien) {
            if (acc === 0) { acc = k.v; continue; }
            const neu = acc ^ k.v;
            z.push(`${acc.toString(2)} ⊕ ${k.v.toString(2)} = ${neu.toString(2)}`);
            acc = neu;
          }
          if (z.length) {
            for (let j = 0; j < z.length; j += 3) schritte.push({ text: z.slice(j, j + 3).join("; ") + "." });
          } else {
            schritte.push({ text: `Das Quadrat ist ${quadrat.toString(2)}.` });
          }
          const mz = modZeilen(quadrat, m);
          if (mz.zeilen.length) for (const z of mz.zeilen) schritte.push({ text: z });
          else schritte.push({ text: `Das Quadrat bleibt unter 2^${grad}, kein Reduzieren nötig.` });
          schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
          return {
            frage: `Frobenius in GF(2^${grad}) mod ${m.toString(2)}: ${a.toString(2)} ↦ ? (quadrieren, binär antworten)`,
            antwort: erg.toString(2),
            format: "bin",
            weg: `in Charakteristik 2 ist Frobenius das Quadrieren: ${a.toString(2)}² → ${erg.toString(2)}`,
            schritte,
            html: `<p>a ↦ a²: In GF(2^m) ist das Quadrieren (Charakteristik 2).
              ${a.toString(2)} → ${erg.toString(2)} (nach Reduktion).</p>
              <p><b>Sonderfall:</b> Frobenius ist F₂-LINEAR — (a+b)² = a²+b² (Technik 197).</p>`,
          };
        }
        const p = stufe <= 1 ? wahle([5, 7, 11]) : primZufall(13, 23);
        const a = ri(2, p - 1);
        /* Q4: Fermat-Form — prim nennen, Regel als Prosa, Instanz als
           geprüfte ≡-Gleichung; S2 zeigt zusätzlich den Weg über p−1. */
        const schritte = [
          { text: `${p} ist prim; der Frobenius fixiert den Primkörper F_${p}.`, nr: 205 },
          { text: `Frobenius: a^${p} ≡ a (mod ${p}); ${a}^${p} ≡ ${a} (mod ${p}).` },
        ];
        if (stufe === 2) schritte.push({ text: `Fermat: ${a}^${p - 1} ≡ 1 (mod ${p}).` });
        schritte.push({ text: `Ergebnis: ${a}` });
        return {
          frage: `${a}^${p} mod ${p}`,
          antwort: a,
          format: "int",
          weg: `Frobenius fixiert F_${p}: a^${p} ≡ a (mod ${p}) — hier ${a}`,
          schritte,
          html: `<p>Frobenius in F_${p}: a ↦ a^${p} = a („freshman's dream“ wird wahr).
            Also ${a}^${p} ≡ ${a} (mod ${p}) — das ist Fermat in Körper-Sprache
            (beide Seiten durch a teilen: a^${p - 1} ≡ 1).</p>
            <p><b>Sonderfall:</b> Die Fixpunkte sind genau die Elemente des Primkörpers — Frobenius „findet“ F_p in Erweiterungen.</p>`,
        };
      },
      html: `<p>Frobenius: a ↦ a^p; in Fₚ fixiert es jedes Element (a^p = a), in F₂ᵐ quadriert es.</p>
        <p><b>Beispiel:</b> 3⁵ mod 5 = 3.</p>
        <p><b>Sonderfall:</b> In F_(p^m) ist die m-fache Iteration die Identität — die Spur/Galois-Gruppe steckt darin.</p>`,
    },
  ],
});
