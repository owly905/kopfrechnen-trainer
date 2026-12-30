"use strict";

/* Kategorie 6: Modulare Arithmetik (Techniken 96–118) */

KRYPTO_KATS.push({
  id: "k06",
  titel: "6. Modulare Arithmetik",
  techniken: [
    {
      nr: 96, titel: "Divisionsrest", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(3, 9) : stufe === 2 ? ri(8, 19) : ri(12, 29);
        const n = ri(m + 1, stufe <= 2 ? 199 : 999);
        const q = Math.floor(n / m);
        return {
          frage: `${n} mod ${m}`,
          antwort: n % m,
          format: "int",
          weg: `${m} × ${q} = ${m * q}, Rest ${n - m * q}`,
          html: `<p>Das größte Vielfache von ${m} unter ${n} ist ${m * q} (= ${m}·${q}).
            Der Rest: ${n} − ${m * q} = ${n % m}.</p>
            <p><b>Sonderfall:</b> Der Rest ist immer zwischen 0 und ${m - 1} — schnelle Plausibilitätskontrolle.</p>`,
        };
      },
      html: `<p>n mod m = n minus größtes Vielfaches von m, das noch reinpasst.</p>
        <p><b>Beispiel:</b> 38 mod 7 = 3.</p>
        <p><b>Sonderfall:</b> Division mit Rest (Technik 38) liefert dieselbe Zahl — mod ist der Rest-Operator.</p>`,
    },
    {
      nr: 97, titel: "Nächstes Vielfaches", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(6, 9) : stufe === 2 ? ri(11, 15) : ri(16, 29);
        const q = ri(3, stufe <= 2 ? 9 : 19);
        const r = ri(1, m - 1);
        const n = m * q + r;
        return {
          frage: `${n} mod ${m}`,
          antwort: r,
          format: "int",
          weg: `Nächstes Vielfaches unter ${n}: ${m} × ${q} = ${m * q} → ${n} − ${m * q} = ${r}`,
          html: `<p>Suche das Vielfache von ${m} knapp unter ${n}: ${m}·${q} = ${m * q}.
            ${n} − ${m * q} = ${r}.</p>
            <p><b>Sonderfall:</b> Vielfache von 13, 17, 19 auswendig hochzählen zahlt sich in der Krypto aus (Restklassen, CRT).</p>`,
        };
      },
      html: `<p>Vom nächsten Vielfachen aus denken: n = Vielfaches + Rest.</p>
        <p><b>Beispiel:</b> 97 mod 13 = 97 − 91 = 6.</p>
        <p><b>Sonderfall:</b> „Nächstes Vielfaches“ auch nach oben: 97 ≡ −5 mod 17 spart große Reste (Technik 110).</p>`,
    },
    {
      nr: 98, titel: "Negative Reste", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(5, 9) : stufe === 2 ? ri(10, 19) : ri(17, 31);
        const a = -ri(2, stufe <= 2 ? 25 : 60);
        const k = Math.ceil(-a / m);
        return {
          frage: `−${-a} mod ${m}`,
          antwort: mod(a, m),
          format: "int",
          weg: `−${-a} + ${k} × ${m} = ${a + k * m} → ${mod(a, m)}`,
          html: `<p>Addiere Vielfache von ${m}, bis du im positiven Bereich bist:
            −${-a} + ${k}·${m} = ${a + k * m}. Ergebnis: ${mod(a, m)}.</p>
            <p><b>Sonderfall:</b> In der Krypto häufig bei Subtraktionen und Steigungen (EC, Technik 212) —
            der Repräsentant ist immer 0 … ${m - 1}.</p>`,
        };
      },
      html: `<p>Negative Zahl modulo m: Vielfaches von m addieren, bis der Wert positiv ist.</p>
        <p><b>Beispiel:</b> −3 mod 17 = 14.</p>
        <p><b>Sonderfall:</b> Gleiche Kongruenzklasse: −3 ≡ 14 ≡ 31 (mod 17) — ein Wert, viele Namen.</p>`,
    },
    {
      nr: 99, titel: "Negative Repräsentanten", prio: 3,
      gen(stufe) {
        const p = wahle(stufe <= 1 ? [11, 13, 17] : stufe <= 2 ? [19, 23, 29] : [31, 37, 41, 47]);
        const d = ri(1, Math.floor(p / 2) - 1);
        const a = p - d;
        return {
          frage: `${a} als negativer Repräsentant mod ${p}`,
          antwort: -d,
          format: "int",
          weg: `${a} = ${p} − ${d} ≡ −${d} (mod ${p})`,
          html: `<p>${a} liegt nur ${d} unter ${p}: ${a} = ${p} − ${d}, also ≡ −${d} mod ${p}.
            Mit der Taste „−“ eintippen.</p>
            <p><b>Sonderfall:</b> Rechnen mit ±1, ±2 macht Produkte winzig: 16 × 15 mod 17 = (−1)(−2) = 2.</p>`,
        };
      },
      html: `<p>Zahl knapp unter dem Modul als negative Zahl schreiben — Beträge werden kleiner.</p>
        <p><b>Beispiel:</b> 16 ≡ −1 mod 17.</p>
        <p><b>Sonderfall:</b> Genau das nutzt Square-and-Multiply-Abkürzungen (Technik 141) und EC-Steigungen.</p>`,
    },
    {
      nr: 100, titel: "Modulare Addition", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 12) : stufe === 2 ? ri(13, 19) : ri(20, 31);
        const a = ri(1, m - 1), b = ri(1, m - 1);
        const s = a + b, r = s % m;
        return {
          frage: `(${a} + ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg: s < m ? `${a} + ${b} = ${s} (unter ${m}, kein Übertrag)` : `${a} + ${b} = ${s}; ${s} − ${m} = ${r}`,
          html: `<p>${a} + ${b} = ${s}. ${s < m ? `Unter ${m} — fertig.` : `Über ${m}: ${s} − ${m} = ${r}.`}</p>
            <p><b>Sonderfall:</b> Im Ring mod ${m} „wrappt“ die Addition — wie die Uhr von 23 auf 0 springt.</p>`,
        };
      },
      html: `<p>Addieren, dann einmal (oder öfter) den Modul abziehen.</p>
        <p><b>Beispiel:</b> (15 + 8) mod 17 = 23 mod 17 = 6.</p>
        <p><b>Sonderfall:</b> Bei sehr großen Summanden erst beide reduzieren (Technik 103).</p>`,
    },
    {
      nr: 101, titel: "Modulare Subtraktion", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 12) : stufe === 2 ? ri(13, 19) : ri(20, 31);
        let a = ri(0, m - 1), b = ri(0, m - 1);
        if (a === b) b = (b + 1) % m;
        const d = a - b, r = mod(d, m);
        return {
          frage: `(${a} − ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg: d >= 0 ? `${a} − ${b} = ${d}` : `${a} − ${b} = −${-d}; −${-d} + ${m} = ${r}`,
          html: `<p>${a} − ${b} = ${d < 0 ? "−" + (-d) : d}. ${d >= 0 ? `Bereits im Bereich 0…${m - 1}.` : `Negativ — ${m} dazuzählen: −${-d} + ${m} = ${r}.`}</p>
            <p><b>Sonderfall:</b> Negative Ergebnisse sofort korrigieren — bei Kettenrechnungen sonst Folgefehler.</p>`,
        };
      },
      html: `<p>Subtrahieren; bei negativem Ergebnis den Modul addieren.</p>
        <p><b>Beispiel:</b> (3 − 8) mod 17 = −5 + 17 = 12.</p>
        <p><b>Sonderfall:</b> x − x ≡ 0; a − b ≡ a + (−b) — Subtraktion ist Addition des Negativen (Technik 98).</p>`,
    },
    {
      nr: 102, titel: "Modulare Multiplikation", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 12) : stufe === 2 ? ri(13, 19) : ri(20, 31);
        const a = ri(2, m - 1), b = ri(2, m - 1);
        const p = a * b, r = p % m;
        return {
          frage: `${a} × ${b} mod ${m}`,
          antwort: r,
          format: "int",
          weg: `${a} × ${b} = ${p}; ${p} − ${Math.floor(p / m)} × ${m} = ${r}`,
          html: `<p>${a} × ${b} = ${p}. Davon ${Math.floor(p / m)}·${m} = ${Math.floor(p / m) * m} abgezogen:
            Rest ${r}.</p>
            <p><b>Sonderfall:</b> Bei a·b ≥ m² erst reduzieren (Technik 103) — niemals riesige Zwischenprodukte bauen.</p>`,
        };
      },
      html: `<p>Normal multiplizieren, dann Modul abziehen, bis der Rest stimmt.</p>
        <p><b>Beispiel:</b> 8 × 9 mod 13 = 72 mod 13 = 72 − 65 = 7.</p>
        <p><b>Sonderfall:</b> Negative Repräsentanten sparen: 8 × 12 mod 13 = 8 × (−1) = −8 ≡ 5.</p>`,
    },
    {
      nr: 103, titel: "Faktoren vor der Multiplikation reduzieren", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 12) : stufe === 2 ? ri(13, 17) : ri(18, 29);
        const a = m + ri(1, stufe <= 2 ? 8 : 20), b = m + ri(1, stufe <= 2 ? 8 : 20);
        const r1 = a % m, r2 = b % m, r = r1 * r2 % m;
        return {
          frage: `${a} × ${b} mod ${m}`,
          antwort: r,
          format: "int",
          weg: `${a} ≡ ${r1}, ${b} ≡ ${r2} → ${r1} × ${r2} = ${r1 * r2} ≡ ${r}`,
          html: `<p>Erst reduzieren: ${a} ≡ ${r1} (mod ${m}), ${b} ≡ ${r2}.
            Dann ${r1} × ${r2} = ${r1 * r2} ≡ ${r}. Das Produkt bleibt klein.</p>
            <p><b>Sonderfall:</b> a ≡ b ≡ 1 (mod m) ⇒ Produkt ≡ 1 — Basis jeder Rechnung in Restklassen.</p>`,
        };
      },
      html: `<p>Jeden Faktor einzeln modulo reduzieren, bevor multipliziert wird.</p>
        <p><b>Beispiel:</b> 23 × 24 mod 13 = 10 × 11 mod 13 = 110 mod 13 = 6.</p>
        <p><b>Sonderfall:</b> In der Krypto das wichtigste Effizienz-Denkmuster: Zwischenwerte immer klein halten.</p>`,
    },
    {
      nr: 104, titel: "Während der Rechnung reduzieren", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 11) : stufe === 2 ? ri(12, 17) : ri(17, 25);
        const a = ri(2, m - 1), b = ri(2, m - 1), c = ri(2, m - 1);
        const ab = a * b % m;
        const r = ab * c % m;
        return {
          frage: `${a} × ${b} × ${c} mod ${m}`,
          antwort: r,
          format: "int",
          weg: `${a} × ${b} = ${a * b} ≡ ${ab}; ${ab} × ${c} = ${ab * c} ≡ ${r}`,
          html: `<p>Nach jedem Schritt reduzieren: ${a}×${b} = ${a * b} → ${ab}.
            Dann ${ab}×${c} = ${ab * c} → ${r}.</p>
            <p><b>Sonderfall:</b> Bei ${a * b} ≥ ${m * m} unverzichtbar — sonst explodieren Zwischenwerte (RSA-Gedankenmodell).</p>`,
        };
      },
      html: `<p>Produktketten: nach jedem Schritt mod reduzieren, nie das volle Produkt ausrechnen.</p>
        <p><b>Beispiel:</b> 7² mod 13 = 49 mod 13 = 10.</p>
        <p><b>Sonderfall:</b> Genau das macht Square-and-Multiply effizient (Technik 141).</p>`,
    },
    {
      nr: 105, titel: "Modulo einer Summe zerlegen", prio: 3,
      gen(stufe) {
        const m = wahle([7, 9, 11, 13]);
        const a = ri(100, stufe <= 2 ? 999 : 9999), b = ri(100, stufe <= 2 ? 999 : 9999);
        const r1 = a % m, r2 = b % m, r = (r1 + r2) % m;
        return {
          frage: `(${a} + ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg: `${a} ≡ ${r1}, ${b} ≡ ${r2} → ${r1} + ${r2} = ${r1 + r2} ≡ ${r}`,
          html: `<p>Beide Summanden einzeln: ${a} ≡ ${r1}, ${b} ≡ ${r2} (mod ${m}).
            Summe der Reste: ${r1 + r2} ≡ ${r}.</p>
            <p><b>Warum:</b> (a + b) mod m = ((a mod m) + (b mod m)) mod m — Kongruenzen sind additiv.</p>`,
        };
      },
      html: `<p>Summanden einzeln reduzieren, dann die kleinen Reste addieren.</p>
        <p><b>Beispiel:</b> (123 + 456) mod 7 = 4 + 1 = 5.</p>
        <p><b>Sonderfall:</b> Gleiche Regel für Produkte (Technik 103) — Kongruenzen sind ringhomomorph.</p>`,
    },
    {
      nr: 106, titel: "Modulo einer Differenz zerlegen", prio: 3,
      gen(stufe) {
        const m = wahle([7, 9, 11, 13]);
        let a = ri(100, stufe <= 2 ? 999 : 9999), b = ri(100, stufe <= 2 ? 999 : 9999);
        const r1 = a % m, r2 = b % m, r = mod(r1 - r2, m);
        return {
          frage: `(${a} − ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg: `${a} ≡ ${r1}, ${b} ≡ ${r2} → ${r1} − ${r2} = ${r1 - r2 < 0 ? "−" + (r2 - r1) : r1 - r2} ≡ ${r}`,
          html: `<p>Einzelne Reste: ${a} ≡ ${r1}, ${b} ≡ ${r2}. Differenz ${r1 - r2 < 0 ? "−" + (r2 - r1) : r1 - r2}
            ${r1 - r2 < 0 ? `ist negativ — ${m} dazuzählen: ${r}.` : `→ ${r}.`}</p>
            <p><b>Sonderfall:</b> a ≡ b (mod m) ⇔ m | (a − b) — die Definition der Kongruenz, überall in Beweisen.</p>`,
        };
      },
      html: `<p>Differenz der Einzelreste bilden, negativ korrigieren.</p>
        <p><b>Beispiel:</b> (500 − 123) mod 7 = 3 − 4 = −1 ≡ 6.</p>
        <p><b>Sonderfall:</b> Die Differenzform ist der Standardweg, Kongruenzen nachzuweisen.</p>`,
    },
    {
      nr: 107, titel: "Modulo Zehnerpotenz", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? ri(1, 2) : stufe === 2 ? ri(2, 3) : ri(3, 4);
        const n = ri(10 ** k + 1, 10 ** (k + 2));
        return {
          frage: `${n} mod ${10 ** k}`,
          antwort: n % 10 ** k,
          format: "int",
          weg: `Letzte ${k} Ziffer${k > 1 ? "n" : ""} von ${n}: ${n % 10 ** k}`,
          html: `<p>10^${k} teilt alle höheren Stellen weg — es bleiben die letzten ${k} Ziffer${k > 1 ? "n" : ""}:
            ${n % 10 ** k}.</p>
            <p><b>Sonderfall:</b> Genau so funktioniert „% 100“ für Cent-Beträge oder Checksummen über Ziffern.</p>`,
        };
      },
      html: `<p>mod 10^k = letzte k Ziffern ablesen.</p>
        <p><b>Beispiel:</b> 12347 mod 100 = 47.</p>
        <p><b>Sonderfall:</b> Analog mod 2^k = letzte k Bits (Technik 108) — Basis 10 und Basis 2 verhalten sich identisch.</p>`,
    },
    {
      nr: 108, titel: "Modulo Zweierpotenz", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(3, 5) : ri(5, 7);
        const n = ri(2 ** k + 1, 2 ** (k + 4));
        return {
          frage: `${n} mod ${2 ** k}`,
          antwort: n % 2 ** k,
          format: "int",
          weg: `${n} binär = ${inBin(n)}; letzte ${k} Bit(s): ${inBin(n % 2 ** k, k)} = ${n % 2 ** k}`,
          html: `<p>Binär anschauen: ${n} = ${inBin(n)}. Die letzten ${k} Bits ergeben ${inBin(n % 2 ** k, k)} = ${n % 2 ** k}.</p>
            <p><b>Sonderfall:</b> n mod 2^k = n AND (2^k − 1) — Bitmaske statt Division (Technik 183).</p>`,
        };
      },
      html: `<p>mod 2^k = letzte k Bits der Binärdarstellung.</p>
        <p><b>Beispiel:</b> 45 mod 8: 45 = 101101₂, letzte 3 Bits 101 = 5.</p>
        <p><b>Sonderfall:</b> Die Grundlage für Hashing in Tabellen und Masken (Technik 183).</p>`,
    },
    {
      nr: 109, titel: "Stellenweise Modulo-Reduktion", prio: 2,
      gen(stufe) {
        const m = wahle([3, 9]);
        const n = ri(10 ** 5, stufe <= 2 ? 10 ** 6 : 10 ** 7);
        const q = quersumme(n);
        return {
          frage: `${n} mod ${m}`,
          antwort: n % m,
          format: "int",
          weg: `Quersumme ${q} → ${q} mod ${m} = ${q % m}`,
          html: `<p>Für mod ${m}: Quersumme bilden. ${n} → ${q};
            ${q} mod ${m} = ${q % m}. (Grund: 10 ≡ 1 mod ${m}.)</p>
            <p><b>Sonderfall:</b> Gleicher Trick für mod 11 mit alternierender Quersumme (Technik 83).</p>`,
        };
      },
      html: `<p>Große Zahl mod 3/9/11: Ziffernweise reduzieren statt komplett teilen.</p>
        <p><b>Beispiel:</b> 12347 mod 9 = Quersumme 17 → 8.</p>
        <p><b>Sonderfall:</b> Ziffern nacheinander: r = (r·10 + z) mod m — funktioniert für jedes m (Horner, Technik 191).</p>`,
    },
    {
      nr: 110, titel: "Symmetrische Restklassen", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? wahle([11, 13, 17]) : stufe === 2 ? wahle([17, 19, 23]) : wahle([23, 29, 31, 37]);
        const n = ri(2 * m, 9 * m);
        const r = n % m;
        const sym = r <= Math.floor(m / 2) ? r : r - m;
        return {
          frage: `${n} in symmetrischer Restklasse mod ${m}`,
          antwort: sym,
          format: "int",
          weg: `${n} mod ${m} = ${r}; ${sym === r ? `bereits klein genug` : `${r} − ${m} = ${sym < 0 ? "−" + (-sym) : sym}`}`,
          html: `<p>${n} mod ${m} = ${r}.
            ${sym === r
              ? `Liegt schon in −${Math.floor(m / 2)}…${Math.floor(m / 2)} — fertig.`
              : `Symmetrisch heißt bis ±${Math.floor(m / 2)}: ${r} − ${m} = ${sym < 0 ? "−" + (-sym) : sym}.`}
            Negative Zahl mit „−“ eintippen.</p>
            <p><b>Sonderfall:</b> mod 17 mit −8…+8: Rechnungen bleiben klein — Standardtrick bei Fermat-Zahlen und EC.</p>`,
        };
      },
      html: `<p>Rest statt 0…m−1 als −m/2…+m/2 darstellen.</p>
        <p><b>Beispiel:</b> mod 17: 15 ≡ −2.</p>
        <p><b>Sonderfall:</b> Symmetrische Repräsentanten minimieren Produkte — siehe negative Repräsentanten (Technik 99).</p>`,
    },
    {
      nr: 111, titel: "Inverses durch Probieren", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? wahle([5, 7, 11]) : stufe === 2 ? wahle([11, 13, 17]) : wahle([19, 23, 29, 31]);
        const a = ri(2, p - 2);
        const x = inversMod(a, p);
        return {
          frage: `${a}⁻¹ mod ${p}`,
          antwort: x,
          format: "int",
          weg: `${a} × ${x} = ${a * x} = ${Math.floor(a * x / p)}·${p} + 1 → ${x}`,
          html: `<p>Probiere Vielfache von ${a}: ${Array.from({ length: x }, (_, i) => (i + 1) * a % p).join(", ")} …
            Bei ${x}·${a} = ${a * x} = ${Math.floor(a * x / p)}·${p} + 1 → Rest 1.
            Also ${a}⁻¹ = ${x}.</p>
            <p><b>Sonderfall:</b> Existiert genau dann, wenn ggT(a, p) = 1 — bei Primzahlmodul immer außer a ≡ 0.</p>`,
        };
      },
      html: `<p>a⁻¹ mod p: suche x mit a·x ≡ 1 — kleine Tabelle von Vielfachen durchprobieren.</p>
        <p><b>Beispiel:</b> 3⁻¹ mod 7 = 5 (3·5 = 15 = 2·7+1).</p>
        <p><b>Sonderfall:</b> −a hat den negativen Inversen: 4⁻¹ mod 7 = 2 ⇒ (−4)⁻¹ = −2 ≡ 5.</p>`,
    },
    {
      nr: 112, titel: "Inverses durch Vielfache (n·k + 1)", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(9, 12) : stufe === 2 ? ri(13, 17) : ri(18, 26);
        let a = ri(2, n - 1);
        while (ggT(a, n) !== 1) a++;
        const x = inversMod(a, n);
        const q = (a * x - 1) / n;
        return {
          frage: `${a}⁻¹ mod ${n}`,
          antwort: x,
          format: "int",
          weg: `Vielfache von ${n} plus 1: ${Array.from({ length: q }, (_, i) => `${i + 1}·${n}+1`).join(", ")} …
            ${q}·${n}+1 = ${a * x} = ${a}·${x} → ${x}`,
          html: `<p>Liste ${n}+1, ${2 * n}+1, …: irgendeines ist durch ${a} teilbar.
            Hier ${q}·${n} + 1 = ${a * x} = ${a}·${x} — also ist ${x} das Inverse.</p>
            <p><b>Sonderfall:</b> Suchrichtung umgekehrt zu Technik 111 — nützlich, wenn a groß und n klein ist.</p>`,
        };
      },
      html: `<p>Vielfache des Moduls plus 1 durchsuchen; das erste, das a teilt, liefert das Inverse.</p>
        <p><b>Beispiel:</b> 7⁻¹ mod 11 = 8, da 56 = 5·11 + 1.</p>
        <p><b>Sonderfall:</b> In der Krypto: „56 = 5×11+1“ als Merksatz mitnehmen — Muster 5·n+1.</p>`,
    },
    {
      nr: 113, titel: "Erweiterter euklidischer Algorithmus (Bézout)", prio: 3,
      gen(stufe) {
        const n = wahle(stufe <= 1 ? [26, 33, 35] : stufe === 2 ? [51, 65, 77, 85] : [91, 95, 119, 143]);
        let a = ri(3, n - 2);
        while (ggT(a, n) !== 1) a++;
        const r = extEuklid(a, n);
        const x = mod(r.x, n);
        return {
          frage: `${a}⁻¹ mod ${n} (erweiterter Euklid)`,
          antwort: x,
          format: "int",
          weg: `Bézout: ${a}·(${r.x < 0 ? "−" + (-r.x) : r.x}) + ${n}·(${r.y < 0 ? "−" + (-r.y) : r.y}) = ${r.g} → ${a}⁻¹ ≡ ${x}`,
          html: `<p>Erweiterter Euklid liefert ${a}·${r.x} + ${n}·${r.y} = 1.
            Modulo ${n} fällt der ${n}-Term weg: ${a}·${r.x} ≡ 1 — also Inverses ${x}
            (falls ${r.x} negativ: ${x} = ${r.x} + ${n}).</p>
          <p><b>Sonderfall:</b> Der systematische Weg für große Moduln, wo Probieren zu lange dauert (RSA: d = e⁻¹ mod φ(n)).</p>`,
        };
      },
      html: `<p>extEuklid(a, n) liefert x mit a·x ≡ 1 mod n (Bézout-Koeffizient).</p>
        <p><b>Beispiel:</b> 7·(−3) + 26·1 = 1 → 7⁻¹ ≡ −3 ≡ 23 mod 26.</p>
        <p><b>Sonderfall:</b> Immer der Fallback, wenn Vielfachen-Suche zu lang wird.</p>`,
    },
    {
      nr: 114, titel: "Modulare Division", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? wahle([7, 11, 13]) : stufe === 2 ? wahle([13, 17, 19]) : wahle([23, 29, 31]);
        const b = ri(2, n - 2);
        const inv = inversMod(b, n);
        const a = ri(1, n - 1);
        const r = a * inv % n;
        return {
          frage: `${a}/${b} mod ${n}`,
          antwort: r,
          format: "int",
          weg: `${b}⁻¹ ≡ ${inv} → ${a} × ${inv} = ${a * inv} ≡ ${r}`,
          html: `<p>Division wird Multiplikation mit dem Inversen:
            ${b}⁻¹ ≡ ${inv} (denn ${b}·${inv} = ${b * inv} ≡ 1).
            Also ${a}/${b} ≡ ${a}·${inv} = ${a * inv} ≡ ${r}.</p>
            <p><b>Sonderfall:</b> Brüche mod n sind keine Brüche — 3/5 mod 7 = 3·3 = 9 ≡ 2.</p>`,
        };
      },
      html: `<p>a/b mod n = a·b⁻¹ mod n — Nenner invertieren statt teilen.</p>
        <p><b>Beispiel:</b> 3/5 mod 7 = 3 × 3 = 2 (denn 5⁻¹ = 3).</p>
        <p><b>Sonderfall:</b> Nenner mit ggT ≠ 1 zum Modul ist nicht invertierbar — dann Technik 116 (Lösbarkeit).</p>`,
    },
    {
      nr: 115, titel: "Lineare Kongruenzen lösen", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? wahle([5, 7, 11]) : stufe === 2 ? wahle([11, 13, 17]) : wahle([19, 23, 29]);
        const a = ri(2, n - 1), b = ri(1, n - 1);
        const inv = inversMod(a, n);
        const x = b * inv % n;
        return {
          frage: `${a}x ≡ ${b} (mod ${n}) — x?`,
          antwort: x,
          format: "int",
          weg: `x ≡ ${a}⁻¹·${b} ≡ ${inv}·${b} = ${inv * b} ≡ ${x}`,
          html: `<p>Mit ${a}⁻¹ ≡ ${inv} multiplizieren: x ≡ ${inv}·${b} = ${inv * b} ≡ ${x} (mod ${n}).</p>
            <p><b>Sonderfall:</b> Probe: ${a}·${x} = ${a * x} ≡ ${a * x % n} = ${b} ✓.</p>`,
        };
      },
      html: `<p>ax ≡ b mod n: mit dem Inversen von a durchmultiplizieren.</p>
        <p><b>Beispiel:</b> 3x ≡ 2 mod 7 → x ≡ 5·2 = 10 ≡ 3.</p>
        <p><b>Sonderfall:</b> Nur eindeutig lösbar, wenn ggT(a, n) = 1 — sonst mehrere oder keine Lösungen (Technik 116).</p>`,
    },
    {
      nr: 116, titel: "Lösbarkeit von Kongruenzen", prio: 3,
      gen(stufe) {
        const loesbar = Math.random() < 0.5;
        let n, a, b;
        if (loesbar) {
          n = wahle([7, 11, 13, 17]);
          a = ri(2, n - 1);
          b = ri(1, n - 1);
        } else {
          const g = wahle([2, 3, 4]);
          n = g * wahle([5, 7, 9]);
          a = g * ri(1, Math.floor(n / g) - 1);
          b = 1 + g * ri(0, Math.floor((n - 2) / g));   // b durch g teilbar? nein: b ≡ nicht 0 mod g sicherstellen
          b = b % g === 0 ? b + 1 : b;
        }
        const g2 = ggT(a, n);
        const istLoesbar = g2 === 1 || b % g2 === 0;
        return {
          frage: `Ist ${a}x ≡ ${b} (mod ${n}) lösbar?`,
          antwort: istLoesbar,
          format: "bool",
          weg: `ggT(${a}, ${n}) = ${g2}; ${g2 === 1
            ? "ggT = 1 → invertierbar → lösbar"
            : `${g2} teilt ${b}? ${b % g2 === 0 ? "ja → lösbar" : "nein → unlösbar"}`}`,
          html: `<p>ggT(a, n) = ggT(${a}, ${n}) = ${g2}.
            ${g2 === 1
              ? `a ist invertierbar — jede rechte Seite ist erreichbar: lösbar.`
              : `Die Gleichung verlangt, dass ${g2} die ${b} teilt: ${b % g2 === 0 ? `tut es (${b} = ${g2}·${b / g2}) → lösbar.` : `tut sie nicht (Rest ${b % g2}) → unlösbar.`}`}</p>
            <p><b>Sonderfall:</b> Bei ${istLoesbar && g2 > 1 ? `${g2} Lösungen (mod ${n})` : "genau einer Lösung"} — Anzahl = ggT.</p>`,
        };
      },
      html: `<p>ax ≡ b mod n lösbar ⇔ ggT(a, n) teilt b.</p>
        <p><b>Beispiel:</b> 4x ≡ 1 mod 6: ggT(4, 6) = 2 teilt 1 nicht → unlösbar.</p>
        <p><b>Sonderfall:</b> Bei ggT g > 1 und g | b gibt es g verschiedene Lösungen modulo n.</p>`,
    },
    {
      nr: 117, titel: "Chinesischer Restsatz (CRT)", prio: 3,
      gen(stufe) {
        const prim = mischen([3, 5, 7, 11, 13, 17, 19]).slice(0, 2);
        const m1 = prim[0], m2 = prim[1];
        let r1 = ri(0, m1 - 1), r2 = ri(0, m2 - 1);
        /* Befund B.117: r1 = r2 = 0 ergäbe x = 0, gefragt ist das
           kleinste positive x → Fall ausschließen */
        if (r1 === 0 && r2 === 0) r1 = ri(1, m1 - 1);
        let x = r1;
        while (x % m2 !== r2) x += m1;
        return {
          frage: `x ≡ ${r1} (mod ${m1}), x ≡ ${r2} (mod ${m2}) — kleinstes positives x?`,
          antwort: x,
          format: "int",
          weg: `x = ${r1} + ${m1}·k: k = ${(x - r1) / m1} → ${x} (Probe: ${x} mod ${m2} = ${x % m2})`,
          html: `<p>Durchlaufe ${r1}, ${r1 + m1}, ${r1 + 2 * m1}, …:
            bei k = ${(x - r1) / m1} erfüllt ${x} auch die zweite Bedingung
            (${x} mod ${m2} = ${x % m2}). Lösung ${x}, eindeutig mod ${m1 * m2}.</p>
            <p><b>Sonderfall:</b> Formel: x = r₁ + m₁·((r₂ − r₁)·m₁⁻¹ mod m₂) — Rechnen statt Listen.</p>`,
        };
      },
      html: `<p>Simultane Kongruenzen: Vielfache des einen Moduls durchgehen, bis die zweite passt.</p>
        <p><b>Beispiel:</b> x ≡ 2 mod 3, x ≡ 3 mod 5 → x = 8.</p>
        <p><b>Sonderfall:</b> Eindeutig modulo m₁·m₂ (bei teilerfremden Moduln) — RSA-Entschlüsselung nutzt das.</p>`,
    },
    {
      nr: 118, titel: "CRT durch Auflisten", prio: 3,
      gen(stufe) {
        const prim = mischen([3, 5, 7]).slice(0, 2);
        const m1 = Math.max(...prim), m2 = Math.min(...prim);
        const r1 = ri(0, m1 - 1), r2 = ri(0, m2 - 1);
        let x = r1;
        while (x % m2 !== r2) x += m1;
        const liste = [];
        for (let y = r1; y <= x; y += m1) liste.push(y);
        return {
          frage: `x ≡ ${r1} (mod ${m1}), x ≡ ${r2} (mod ${m2}) — x? (auflisten)`,
          antwort: x,
          format: "int",
          weg: `Liste: ${liste.join(", ")} → erstes mit mod ${m2} = ${r2} ist ${x}`,
          html: `<p>Kandidaten erfüllen automatisch Bedingung 1: ${liste.join(", ")}.
            Durchprüfen: ${x} mod ${m2} = ${x % m2} = ${r2} ✓ → Lösung ${x}.</p>
            <p><b>Sonderfall:</b> Mit ${m1}·${m2} = ${m1 * m2} wiederholt sich alles — eindeutig darunter.</p>`,
        };
      },
      html: `<p>Kleine Moduln: Kandidatenliste aufschreiben und abhaken.</p>
        <p><b>Beispiel:</b> x ≡ 2 mod 3, x ≡ 3 mod 5 → 2, 5, 8 → 8.</p>
        <p><b>Sonderfall:</b> Größeren Modul zuerst listen — die Liste wird kürzer.</p>`,
    },
  ],
});
