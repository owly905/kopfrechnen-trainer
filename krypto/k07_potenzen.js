"use strict";

/* Kategorie 7: Quadrate, Potenzen und Wurzeln (Techniken 119–140) */

KRYPTO_KATS.push({
  id: "k07",
  titel: "7. Quadrate, Potenzen und Wurzeln",
  techniken: [
    {
      nr: 119, titel: "Kleine Quadratzahlen abrufen", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 18) : stufe === 2 ? ri(16, 25) : ri(21, 30);
        return {
          frage: `${n}²`,
          antwort: n * n,
          format: "int",
          weg: `${n}² = ${n * n} (Merkwissen — falls vergessen: über Technik 120/121 herleiten)`,
          html: `<p>${n}² = ${n * n} — Merkwissen, direkt aus dem Gedächtnis.
            Falls vergessen: über Zerlegung (Technik 120) oder Ausgleich (Technik 121) herleiten.</p>
            <p><b>Sonderfall:</b> Die Quadrate bis 30² gehören zum Grundrepertoire —
            Diffie-Hellman-Beispiele leben von kleinen Quadraten.</p>`,
          schritte: [
            { text: `Merkzahl: ${n}² ist ${n * n}.`, nr: 119 },
            { text: `Ergebnis: ${n * n}` },
          ],
        };
      },
      html: `<p>Quadrate bis ~30² auswendig wissen: 12²=144, 13²=169, 17²=289, 25²=625.</p>
        <p><b>Beispiel:</b> 17² = 289.</p>
        <p><b>Sonderfall:</b> Unbekannte Quadrate aus Nachbarn bauen (Technik 123).</p>`,
    },
    {
      nr: 120, titel: "Quadrieren durch Zerlegung", prio: 3,
      gen(stufe) {
        const bereich = () => (stufe <= 1 ? ri(12, 25) : stufe === 2 ? ri(26, 49) : ri(51, 99));
        let n = bereich();
        while (n % 10 === 0) n = bereich();
        const z = Math.floor(n / 10) * 10, e = n % 10;
        return {
          frage: `${n}²`,
          antwort: n * n,
          format: "int",
          weg: `${z}² + 2×${z}×${e} + ${e}² = ${z * z} + ${2 * z * e} + ${e * e} = ${n * n}`,
          html: `<p>Zerlege ${n} = ${z} + ${e}: (${z} + ${e})² = ${z}² + 2·${z}·${e} + ${e}² =
            ${z * z} + ${2 * z * e} + ${e * e} = ${n * n}.</p>
            <p><b>Sonderfall:</b> Die drei Blöcke einzeln halten — Zehnerquadrat, Doppeltes, Einerquadrat.</p>`,
          schritte: [
            { text: `${z}² = ${z * z}, ${e}² = ${e * e}.`, nr: 120 },
            { text: `2 × ${z} × ${e} = ${2 * z * e}.` },
            { text: `${z * z} + ${2 * z * e} + ${e * e} = ${n * n}.` },
            { text: `Ergebnis: ${n * n}` },
          ],
        };
      },
      html: `<p>(a + b)² = a² + 2·a·b + b² — Zehner und Einer getrennt quadrieren.</p>
        <p><b>Beispiel:</b> 23² = 400 + 120 + 9 = 529.</p>
        <p><b>Sonderfall:</b> 2·a·b ist der häufigste Fehler — verdoppeln nicht vergessen.</p>`,
    },
    {
      nr: 121, titel: "Quadrieren durch Ausgleich", prio: 3,
      gen(stufe) {
        const a = stufe <= 1 ? 10 * ri(1, 2) : stufe === 2 ? 10 * ri(2, 5) : 10 * ri(5, 10);
        const d = ri(1, Math.min(9, Math.floor(a / 2)));
        const hoch = Math.random() < 0.5;
        const n = hoch ? a + d : a - d;
        const schritte = [
          { text: `${n} liegt ${d} neben der runden ${a}: (${a} ${hoch ? "+" : "−"} ${d})².`, nr: 121 },
          { text: `${a}² = ${a * a}, 2 × ${a} × ${d} = ${2 * a * d}.` },
        ];
        if (hoch) {
          schritte.push({ text: `${a * a} + ${2 * a * d} + ${d * d} = ${n * n}.` });
        } else {
          schritte.push({ text: `${a * a} − ${2 * a * d} = ${a * a - 2 * a * d}.` });
          schritte.push({ text: `${a * a - 2 * a * d} + ${d * d} = ${n * n}.` });
        }
        schritte.push({ text: `Ergebnis: ${n * n}` });
        return {
          frage: `${n}²`,
          antwort: n * n,
          format: "int",
          weg: hoch
            ? `(${a} + ${d})² = ${a}² + 2×${a}×${d} + ${d}² = ${a * a} + ${2 * a * d} + ${d * d} = ${n * n}`
            : `(${a} − ${d})² = ${a}² − 2×${a}×${d} + ${d}² = ${a * a} − ${2 * a * d} + ${d * d} = ${n * n}`,
          html: `<p>${n} liegt ${d} von der runden ${a} entfernt: (${a} ${hoch ? "+" : "−"} ${d})² =
            ${a}² ${hoch ? "+" : "−"} 2·${a}·${d} + ${d}² = ${n * n}.
            ${a}² = ${a * a} kennst du.</p>
            <p><b>Sonderfall:</b> 2. binomische Formel — bei „minus“ nur das mittlere Vorzeichen umdrehen, das letzte bleibt plus.</p>`,
          schritte,
        };
      },
      html: `<p>(a ± d)² = a² ± 2·a·d + d² — zur nächsten runden Zahl ausweichen.</p>
        <p><b>Beispiel:</b> 19² = 400 − 40 + 1 = 361.</p>
        <p><b>Sonderfall:</b> Spezialfall von Technik 120 mit b = ±d — dieselbe Formel, runderer Weg.</p>`,
    },
    {
      nr: 122, titel: "Endziffer 5 quadrieren", prio: 2,
      gen(stufe) {
        /* T1.5: Stufe 7–9 quadriert zweistellige Zehner+5 (205² bis 695²) —
           a·(a+1) ist dann zweistellig × zweistellig. */
        const a = stufe <= 1 ? ri(1, 9) : stufe === 2 ? ri(6, 19) : ri(20, 69);
        const n = a * 10 + 5;
        return {
          frage: `${n}²`,
          antwort: n * n,
          format: "int",
          weg: `${a}×${a + 1} = ${a * (a + 1)}, dann „25“ anhängen → ${n * n}`,
          html: `<p>Endziffer 5: Ziffern davor mal Nachfolger, dann 25 anhängen:
            ${a} × ${a + 1} = ${a * (a + 1)} → ${n * n}.</p>
            <p><b>Warum:</b> (10a + 5)² = 100a² + 100a + 25 = a(a+1)·100 + 25.</p>`,
          schritte: [
            { text: `${a} × ${a + 1} = ${a * (a + 1)}.`, nr: 122 },
            { text: `Daran „25“ anhängen — das ergibt ${n * n}.` },
            { text: `Ergebnis: ${n * n}` },
          ],
        };
      },
      html: `<p>Zahl auf 5 endend: a·(a+1) hinschreiben, „25“ anhängen.</p>
        <p><b>Beispiel:</b> 35² = 3×4 | 25 = 1225.</p>
        <p><b>Sonderfall:</b> 85² = 8×9|25 = 7225; funktioniert für jede Endziffer 5.</p>`,
    },
    {
      nr: 123, titel: "Benachbarte Quadrate", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(10, 20) : stufe === 2 ? ri(21, 30) : ri(31, 49);
        const hoch = Math.random() < 0.7;
        const ziel = hoch ? m + 1 : m - 1;
        return {
          frage: `${m}² = ${m * m}. Wie viel ist ${ziel}²?`,
          antwort: ziel * ziel,
          format: "int",
          weg: hoch
            ? `${m}² + ${m} + ${ziel} = ${m * m} + ${m} + ${ziel} = ${ziel * ziel}`
            : `${m}² − ${ziel} − ${m} = ${m * m} − ${ziel} − ${m} = ${ziel * ziel}`,
          html: `<p>${hoch ? "Hoch" : "Runter"}zählen: ${m}² → ${ziel}² unterscheidet sich um ${m} + ${ziel} =
            ${m + ziel} (Differenz zweier benachbarter Quadrate = Summe der Basen).
            ${m * m} ${hoch ? "+" : "−"} ${m + ziel} = ${ziel * ziel}.</p>
            <p><b>Warum:</b> (n+1)² − n² = 2n + 1 = n + (n+1).</p>`,
          schritte: [
            { text: `${m}² = ${m * m} ist bekannt.`, nr: 123 },
            { text: `Differenz: ${m} + ${ziel} = ${m + ziel}.` },
            { text: `${m * m} ${hoch ? "+" : "−"} ${m + ziel} = ${ziel * ziel}.` },
            { text: `Ergebnis: ${ziel * ziel}` },
          ],
        };
      },
      html: `<p>Von einem bekannten Quadrat aus hoch-/runterzählen: Differenz = Summe der beiden Basen.</p>
        <p><b>Beispiel:</b> 18² = 17² + 17 + 18 = 289 + 35 = 324.</p>
        <p><b>Sonderfall:</b> So baut man unbekannte Quadrate aus bekannten — kette mehrere Schritte.</p>`,
    },
    {
      nr: 124, titel: "Differenz zweier Quadrate", prio: 3,
      gen(stufe) {
        const diff = stufe <= 1 ? 2 : stufe === 2 ? ri(2, 4) : ri(2, 6);
        const b = stufe <= 1 ? ri(5, 12) : stufe === 2 ? ri(13, 25) : ri(20, 49);
        const a = b + diff;
        return {
          frage: `${a}² − ${b}²`,
          antwort: a * a - b * b,
          format: "int",
          weg: `(${a} − ${b})(${a} + ${b}) = ${diff} × ${a + b} = ${a * a - b * b}`,
          html: `<p>Nicht ausrechnen! Differenz der Basen mal Summe der Basen:
            (${a} − ${b})(${a} + ${b}) = ${diff} × ${a + b} = ${a * a - b * b}.</p>
            <p><b>Warum:</b> a² − b² = (a − b)(a + b) — 3. binomische Formel.</p>`,
          schritte: [
            { text: `${a} − ${b} = ${diff}, ${a} + ${b} = ${a + b}.`, nr: 124 },
            { text: `${diff} × ${a + b} = ${a * a - b * b}.` },
            { text: `Ergebnis: ${a * a - b * b}` },
          ],
        };
      },
      html: `<p>a² − b² = (a+b)(a−b) — Quadrate nie einzeln ausrechnen.</p>
        <p><b>Beispiel:</b> 31² − 29² = 2 × 60 = 120.</p>
        <p><b>Sonderfall:</b> In der Krypto auch rückwärts: 143 = 144 − 1 = 12² − 1² (Faktorisieren, Technik 94).</p>`,
    },
    {
      nr: 125, titel: "Kleine Kubikzahlen abrufen", prio: 2,
      gen(stufe) {
        const n = stufe <= 1 ? ri(2, 9) : stufe === 2 ? ri(6, 13) : ri(9, 16);
        return {
          frage: `${n}³`,
          antwort: n ** 3,
          format: "int",
          weg: `${n}³ = ${n ** 3} (auswendig; Kontrolle: ${n}² = ${n * n}, mal ${n})`,
          html: `<p>${n}³ = ${n ** 3} — aus dem Merkwissen.
            Kontrolle über ${n}² = ${n * n}, dann × ${n}.</p>
            <p><b>Sonderfall:</b> 2³=8, 3³=27, 5³=125, 10³=1000 sind Anker fürs Überschlagen.</p>`,
          schritte: [
            { text: `Merkzahl: ${n}³ ist ${n ** 3}.`, nr: 125 },
            { text: `Kontrolle: ${n}² mal ${n} ist ${n ** 3}.` },
            { text: `Ergebnis: ${n ** 3}` },
          ],
        };
      },
      html: `<p>Kubikzahlen bis ~16³ wissen: 11³=1331, 12³=1728, 13³=2197.</p>
        <p><b>Beispiel:</b> 12³ = 1728.</p>
        <p><b>Sonderfall:</b> 1728 = 12³ taucht in Beispielen für Körper-Erweiterungen auf.</p>`,
    },
    {
      nr: 126, titel: "Zweierpotenzen abrufen", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? ri(1, 9) : stufe === 2 ? ri(7, 15) : ri(12, 18);
        const umgekehrt = stufe >= 2 && Math.random() < 0.5;
        if (umgekehrt) {
          const teile = [];
          let v = 2 ** k;
          while (v > 1024) { teile.push(`${v} / 2 = ${v / 2}`); v /= 2; }
          /* TN2: umgekehrt jetzt auch auf sg2 (k kann ≤ 10 sein) — die
             Kettenglieder gibt es nur oberhalb des 1024-Ankers. */
          const schritte = [
            { text: `${2 ** k} liegt auf der Zweierpotenz-Kette — das ist 2^${k}.`, nr: 126 },
          ];
          if (teile.length) schritte.push({ text: teile.join(", ") });
          schritte.push({ text: `Ergebnis: ${k}` });
          return {
            frage: `${2 ** k} = 2^?`,
            antwort: k,
            format: "int",
            weg: `2^${k} = ${2 ** k} (Kette: 1024 → 2048 → … )`,
            html: `<p>Die Kette rückwärts: 1, 2, 4, 8, … 2^${k} = ${2 ** k}.
              Merkpunkte: 2^10 = 1024 ≈ 10³, 2^16 = 65536.</p>`,
            schritte,
          };
        }
        const teile = [];
        let v = 1024;
        while (v > 2 ** k) { teile.push(`${v} / 2 = ${v / 2}`); v /= 2; }
        while (v < 2 ** k) { teile.push(`${v} × 2 = ${v * 2}`); v *= 2; }
        return {
          frage: `2^${k}`,
          antwort: 2 ** k,
          format: "int",
          weg: `2^10 = 1024 als Anker → 2^${k} = ${2 ** k}`,
          html: `<p>2^${k} = ${2 ** k}. Anker: 2^10 = 1024;
            ${k <= 10 ? `dann ${k <= 10 ? "halbieren/verdoppeln" : ""} entlang der Kette.` : `dann ×2 weiterzählen bis ${k}.`}
            Jede Stufe ist exakt Verdoppeln.</p>
            <p><b>Sonderfall:</b> 2^10 ≈ 10³ („1 kB“), 2^20 ≈ 10⁶ — die Brücke zur Zehnerwelt (Technik 252).</p>`,
          schritte: [
            { text: `Merkzahl: 2^${k} = ${2 ** k}.`, nr: 126 },
            { text: teile.length ? teile.join(", ") : "Anker 1024 ist die Zahl selbst." },
            { text: `Ergebnis: ${2 ** k}` },
          ],
        };
      },
      html: `<p>2^k bis 2^16 flüssig: 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536.</p>
        <p><b>Beispiel:</b> 2^13 = 8192.</p>
        <p><b>Sonderfall:</b> Sicherheitsbits, Schlüssellängen und Birthday-Bounds sind alles Zweierpotenz-Rechnungen.</p>`,
    },
    {
      nr: 127, titel: "Zehnerpotenzen abrufen", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? ri(1, 8) : stufe === 2 ? ri(6, 13) : ri(12, 18);
        /* Befund B.127: 10^14 und größer sprengen das Eingabelimit (14
           Stellen) → ab 10^14 nur die Umkehrfrage stellen */
        const umgekehrt = stufe >= 2 && (k >= 14 || Math.random() < 0.5);
        if (umgekehrt) {
          return {
            frage: `${"1" + "0".repeat(k)} = 10^?`,
            antwort: k,
            format: "int",
            weg: `${k} Nullen → 10^${k}`,
            html: `<p>Die Zahl der Nullen zählen: ${k} Stück → Exponent ${k}.</p>`,
            schritte: [
              { text: `${"1" + "0".repeat(k)} hat ${k} Nullen — also 10^${k}.`, nr: 127 },
              { text: `Ergebnis: ${k}` },
            ],
          };
        }
        const name = k === 6 ? "Million" : k === 9 ? "Milliarde" : k === 12 ? "Billion" : k === 15 ? "Billiarde" : k === 18 ? "Trillion" : null;
        const schritte = [
          { text: `10^${k} = ${10 ** k} — 1 mit ${k} Nullen.`, nr: 127 },
        ];
        if (name) schritte.push({ text: `Der Name: ${name}.` });
        schritte.push({ text: `Ergebnis: ${10 ** k}` });
        return {
          frage: `10^${k}`,
          antwort: 10 ** k,
          format: "int",
          weg: `1 mit ${k} Nullen → ${"1" + "0".repeat(k)}`,
          html: `<p>10^${k} = 1 mit ${k} Nullen. Namen: ${
            k === 6 ? "Million" : k === 9 ? "Milliarde" : k === 12 ? "Billion" : k === 15 ? "Billiarde" : k === 18 ? "Trillion" : "Zehnerpotenz"}.</p>
            <p><b>Sonderfall:</b> Einheiten: 10^6 Byte = MB, 10^9 = GB — Vorsätze sind Zehnerpotenzen.</p>`,
          schritte,
        };
      },
      html: `<p>10^k = 1 mit k Nullen; Vorsätze (Kilo/Mega/Giga/Tera) zuordnen.</p>
        <p><b>Beispiel:</b> 10^9 = Milliarde.</p>
        <p><b>Sonderfall:</b> Krypto ist Zweier-Welt: „1 GB“ = 2^30 Byte, nicht 10^9 — immer nachfragen, welche Basis.</p>`,
    },
    {
      nr: 128, titel: "Potenzen gleicher Basis multiplizieren", prio: 3,
      gen(stufe) {
        if (stufe === 3 && Math.random() < 0.5) {
          const m = ri(4, 12), n = ri(3, 9);
          return {
            frage: `x^${m} · x^${n} = x^?`,
            antwort: m + n,
            format: "int",
            weg: `Exponenten addieren: ${m} + ${n} = ${m + n}`,
            html: `<p>Gleiche Basis → Exponenten addieren: x^${m} · x^${n} = x^${m + n}.
              (Basis wird NICHT multipliziert.)</p>`,
            schritte: [
              { text: `Gleiche Basis: Exponenten addieren, ${m} + ${n} = ${m + n}.`, nr: 128 },
              { text: `Also x^${m + n}.` },
              { text: `Ergebnis: ${m + n}` },
            ],
          };
        }
        const b = stufe <= 2 ? 2 : wahle([2, 3]);
        const maxExp = b === 2 ? (stufe <= 1 ? 8 : stufe === 2 ? 10 : 12) : 5;
        const m = ri(1, maxExp - 2), n = ri(1, Math.min(maxExp - m, maxExp - 1));
        return {
          frage: `${b}^${m} × ${b}^${n}`,
          antwort: b ** (m + n),
          format: "int",
          weg: `${b}^${m} × ${b}^${n} = ${b}^(${m}+${n}) = ${b}^${m + n} = ${b ** (m + n)}`,
          html: `<p>Gleiche Basis ${b}: Exponenten addieren — ${b}^${m + n}.
            ${b}^${m} = ${b ** m}, ${b}^${n} = ${b ** n}, Produkt ${b ** m} × ${b ** n} = ${b ** (m + n)}.</p>
            <p><b>Warum:</b> a^m · a^n = (a·a·…·a) m+n-mal — Multiplikation ist „Anhängen“ von Faktoren.</p>`,
          schritte: [
            { text: `Gleiche Basis: Exponenten addieren, ${m} + ${n} = ${m + n}.`, nr: 128 },
            { text: `${b}^${m + n} = ${b ** (m + n)}.` },
            { text: `Ergebnis: ${b ** (m + n)}` },
          ],
        };
      },
      html: `<p>a^m · a^n = a^(m+n) — gleiche Basis: Exponenten addieren.</p>
        <p><b>Beispiel:</b> 2^5 × 2^3 = 2^8 = 256.</p>
        <p><b>Sonderfall:</b> In mod-Potenzen genau dasselbe (Technik 141) — erst recht, wenn Zwischenwerte reduziert werden.</p>`,
    },
    {
      nr: 129, titel: "Potenzen gleicher Basis dividieren", prio: 3,
      gen(stufe) {
        if (stufe === 3 && Math.random() < 0.5) {
          const m = ri(8, 15), n = ri(2, 7);
          return {
            frage: `x^${m} / x^${n} = x^?`,
            antwort: m - n,
            format: "int",
            weg: `Exponenten subtrahieren: ${m} − ${n} = ${m - n}`,
            html: `<p>Division gleicher Basis: Exponenten subtrahieren — x^${m} / x^${n} = x^${m - n}.</p>`,
            schritte: [
              { text: `Exponenten subtrahieren, ${m} − ${n} = ${m - n}.`, nr: 129 },
              { text: `Also x^${m - n}.` },
              { text: `Ergebnis: ${m - n}` },
            ],
          };
        }
        const b = stufe <= 2 ? 2 : wahle([2, 3, 10]);
        const maxExp = b === 2 ? 10 : b === 3 ? 5 : 6;
        const n = ri(1, 4), m = ri(n + 1, maxExp);
        return {
          frage: `${b}^${m} / ${b}^${n}`,
          antwort: b ** (m - n),
          format: "int",
          weg: `${b}^${m} / ${b}^${n} = ${b}^(${m}−${n}) = ${b}^${m - n} = ${b ** (m - n)}`,
          html: `<p>Kürzen: ${b}^${m} / ${b}^${n} = ${b}^${m - n} — ${n} Faktoren ${b} kürzen sich weg.
            ${b}^${m} = ${b ** m}, ${b}^${n} = ${b ** n} → ${b ** m} / ${b ** n} = ${b ** (m - n)}.</p>
            <p><b>Sonderfall:</b> m = n ⇒ Ergebnis 1 (a^k/a^k = a^0 = 1).</p>`,
          schritte: [
            { text: `Exponenten subtrahieren, ${m} − ${n} = ${m - n}.`, nr: 129 },
            { text: `${b}^${m - n} = ${b ** (m - n)}.` },
            { text: `Ergebnis: ${b ** (m - n)}` },
          ],
        };
      },
      html: `<p>a^m / a^n = a^(m−n) — gleiche Basis: Exponenten subtrahieren.</p>
        <p><b>Beispiel:</b> 2^10 / 2^7 = 2^3 = 8.</p>
        <p><b>Sonderfall:</b> n > m gibt negative Exponenten: 2^3/2^5 = 2^(−2) = 1/4 (Technik 131).</p>`,
    },
    {
      nr: 130, titel: "Potenz einer Potenz", prio: 3,
      gen(stufe) {
        if (stufe === 3 && Math.random() < 0.5) {
          const m = ri(2, 6), n = ri(2, 4);
          return {
            frage: `(x^${m})^${n} = x^?`,
            antwort: m * n,
            format: "int",
            weg: `Exponenten multiplizieren: ${m} × ${n} = ${m * n}`,
            html: `<p>Potenz hoch Potenz: Exponenten multiplizieren — (x^${m})^${n} = x^${m * n}.
              Nicht addieren! Das ist der häufigste Fehler.</p>`,
            schritte: [
              { text: `Exponenten multiplizieren, ${m} × ${n} = ${m * n}.`, nr: 130 },
              { text: `Also x^${m * n}.` },
              { text: `Ergebnis: ${m * n}` },
            ],
          };
        }
        const b = stufe <= 1 ? 2 : wahle([2, 3, 5]);
        /* TN2.3: generative Paare statt der 4er-Liste — mehr Vorrat. */
        let m = ri(2, 4), n = ri(2, 4);
        while (b ** (m * n) > 15625) { m = ri(2, 4); n = ri(2, 4); }
        const total = m * n;
        return {
          frage: `(${b}^${m})^${n}`,
          antwort: b ** total,
          format: "int",
          weg: `(${b}^${m})^${n} = ${b}^(${m}·${n}) = ${b}^${total} = ${b ** total}`,
          html: `<p>Innere Potenz zuerst als Wert: ${b}^${m} = ${b ** m}.
            Dann ${n}-mal multiplizieren: (${b ** m})^${n} = ${b}^${total} = ${b ** total}.
            Regel: Exponenten multiplizieren.</p>
            <p><b>Sonderfall:</b> (a^m)^n ≠ a^(m+n) — Verwechslung mit a^m · a^n ist der Klassiker.</p>`,
          schritte: [
            { text: `Exponenten multiplizieren, ${m} × ${n} = ${m * n}.`, nr: 130 },
            { text: `${b}^${m * n} = ${b ** (m * n)}.` },
            { text: `Ergebnis: ${b ** (m * n)}` },
          ],
        };
      },
      html: `<p>(a^m)^n = a^(m·n) — Potenzen stapeln: Exponenten multiplizieren.</p>
        <p><b>Beispiel:</b> (2^3)^2 = 2^6 = 64.</p>
        <p><b>Sonderfall:</b> 2^20 = (2^10)² — Gruppieren großer Exponenten (Technik 138).</p>`,
    },
    {
      nr: 131, titel: "Negative Exponenten", prio: 3,
      gen(stufe) {
        const ziehen = () => {
          const b = stufe <= 2 ? wahle([2, 3, 5]) : wahle([2, 3, 5, 10]);
          const k = stufe <= 1 ? ri(1, 4) : stufe === 2 ? ri(2, 5) : ri(3, 6);
          return [b, k];
        };
        let [b, k] = ziehen();
        while (b ** k > 1024) [b, k] = ziehen();
        return {
          frage: `${b}^(−${k}) als Bruch`,
          antwort: [1, b ** k],
          format: "frac",
          weg: `Negativer Exponent heißt Kehrwert: ${b}^(−${k}) = 1/${b ** k}`,
          html: `<p>Negativer Exponent heißt Kehrwert: ${b}^(−${k}) = 1/${b}^${k}.
            ${b}^${k} = ${b ** k} — der Nenner. Eingabe als Bruch, z. B. „1/${b ** k}“.</p>
            <p><b>Sonderfall:</b> ${b}^0 = 1 — die Grenze der Kette; kleine negative Exponenten sind große Nenner.</p>`,
          schritte: [
            { text: `Negativer Exponent heißt Kehrwert: ${b}^(−${k}) = 1/${b}^${k}.`, nr: 131 },
            { text: `${b}^${k} = ${b ** k} — der Nenner.` },
            { text: `Ergebnis: 1/${b ** k}` },
          ],
        };
      },
      html: `<p>a^(−k) = 1/a^k — negativer Exponent = Kehrwert.</p>
        <p><b>Beispiel:</b> 2^(−3) = 1/8.</p>
        <p><b>Sonderfall:</b> 10^(−3) = 0,001 — Wissenschaftliche Notation nutzt genau das.</p>`,
    },
    {
      nr: 132, titel: "Gebrochene Exponenten", prio: 3,
      gen(stufe) {
        if (stufe <= 1) {
          const w = ri(4, 17);
          return {
            frage: `${w * w}^(1/2)`,
            antwort: w,
            format: "int",
            weg: `^(1/2) heißt Wurzel: √${w * w} = ${w}`,
            html: `<p>Exponent 1/2 = Quadratwurzel: ${w * w}^(1/2) = √${w * w} = ${w}.</p>
              <p><b>Sonderfall:</b> a^(1/3) = Kubikwurzel — 27^(1/3) = 3.</p>`,
            schritte: [
              { text: `Exponent 1/2 heißt Wurzel: Wurzel aus ${w * w} ist ${w}.`, nr: 132 },
              { text: `${w} × ${w} = ${w * w}.` },
              { text: `Ergebnis: ${w}` },
            ],
          };
        }
        if (stufe === 2) {
          const w = ri(2, 9);
          return {
            frage: `${w ** 3}^(1/3)`,
            antwort: w,
            format: "int",
            weg: `^(1/3) heißt Kubikwurzel: ∛${w ** 3} = ${w}`,
            html: `<p>Exponent 1/3 = Kubikwurzel: ${w ** 3}^(1/3) = ${w}, denn ${w}³ = ${w ** 3}.</p>
              <p><b>Sonderfall:</b> Anker: 8, 27, 64, 125, 216, 343 sind Kubikzahlen.</p>`,
            schritte: [
              { text: `Exponent 1/3 heißt Wurzel: Wurzel aus ${w ** 3} ist ${w}.`, nr: 132 },
              { text: `${w} × ${w} × ${w} = ${w ** 3}.` },
              { text: `Ergebnis: ${w}` },
            ],
          };
        }
        /* T1.5: statt der festen 8er-Liste generative Kombinationen —
           mehr Varianten, und Stufe 7–9 rechnet mit größeren Werten */
        const w = ri(2, 8);
        const n = wahle([2, 3, 4]);
        const m = ri(2, 5);
        const b = w ** n;
        const erg = w ** m;
        const wurzel = w;
        return {
          frage: `${b}^(${m}/${n})`,
          antwort: erg,
          format: "int",
          weg: `${b}^(${m}/${n}) = (${b}^(1/${n}))^${m} = ${wurzel}^${m} = ${erg}`,
          html: `<p>Erst die Wurzel, dann die Potenz: ${b}^(1/${n}) = ${wurzel} (denn ${wurzel}^${n} = ${b}).
            Dann hoch ${m}: ${wurzel}^${m} = ${erg}.</p>
            <p><b>Sonderfall:</b> a^(m/n) heißt: erst n-te Wurzel aus a, dann hoch m — Wurzel zuerst ist meist leichter.</p>`,
          schritte: [
            { text: `Erst die ${n}-te Wurzel: ${wurzel}^${n} = ${b}.`, nr: 132 },
            { text: `Dann hoch ${m}: ${wurzel}^${m} = ${erg}.` },
            { text: `Ergebnis: ${erg}` },
          ],
        };
      },
      html: `<p>a^(m/n) heißt: erst n-te Wurzel, dann hoch m.</p>
        <p><b>Beispiel:</b> 8^(2/3) = (∛8)² = 4.</p>
        <p><b>Sonderfall:</b> 4^(3/2) = 2³ = 8 — Wurzel zuerst hält die Zwischenwerte klein.</p>`,
    },
    {
      nr: 133, titel: "Wurzeln eingrenzen", prio: 3,
      gen(stufe) {
        const max = stufe <= 1 ? 99 : stufe === 2 ? 999 : 9999;
        let n = ri(10, max);
        while (Number.isInteger(Math.sqrt(n))) n = ri(10, max);
        const k = Math.floor(Math.sqrt(n));
        return {
          frage: `√${n} liegt zwischen welchen zwei ganzen Zahlen? (kleinere, größere)`,
          antwort: [k, k + 1],
          format: "paar",
          weg: `${k}² = ${k * k} ≤ ${n} < ${(k + 1)}² = ${(k + 1) ** 2} → zwischen ${k} und ${k + 1}`,
          html: `<p>Suche die umgebenden Quadrate: ${k}² = ${k * k} und ${k + 1}² = ${(k + 1) ** 2}.
            ${n} liegt dazwischen → √${n} zwischen ${k} und ${k + 1}.
            (Eingabe: „${k}, ${k + 1}“)</p>
            <p><b>Sonderfall:</b> Für Abschätzungen reicht die Größenordnung — z. B. ist √${n} „gut ${k} und etwas“.</p>`,
          schritte: [
            { text: `${k}² = ${k * k} ist kleiner als ${n}.`, nr: 133 },
            { text: `(${k} + 1)² = ${(k + 1) ** 2} ist größer als ${n}.` },
            { text: `Also liegt die Wurzel zwischen ${k} und ${k + 1}.` },
            { text: `Ergebnis: ${k}, ${k + 1}` },
          ],
        };
      },
      html: `<p>Umgebende Quadratzahlen suchen: √70 zwischen 8 und 9 (64 < 70 < 81).</p>
        <p><b>Beispiel:</b> √500 zwischen 22 (484) und 23 (529).</p>
        <p><b>Sonderfall:</b> Zweierpotenz-Anker: √(2^k) = 2^(k/2) — für gerade k exakt.</p>`,
    },
    {
      nr: 134, titel: "Wurzelkorrektur", prio: 2,
      gen(stufe) {
        let a, d, korr3;
        do {
          a = Math.random() < 0.5 ? 10 * ri(2, stufe <= 1 ? 1 : 4) : (stufe <= 1 ? ri(10, 15) : ri(16, 25));
          /* Befund B.134: d klein halten (relativ zu a), damit die
             Linearisierung nah an der echten Wurzel bleibt — bei a = 10
             und d = 29 wich die Näherung um > 0,09 von √n ab */
          d = ri(1, Math.max(1, Math.min(stufe <= 1 ? 4 : 9, Math.floor(a / 4))));
          korr3 = (1000 * d) / (2 * a);
          /* N2: Genau 5 an der dritten Nachkommastelle des Korrekturwerts
             (korr3 ganz und auf 5 endend) ist ein Runden-Grenzfall: der
             double liegt knapp daneben (20,075 ist 20,074999…), toFixed
             rundet ab, wo die übliche Regel aufrundet — solche Zahlen
             nicht erzeugen, neu ziehen */
        } while (Number.isInteger(korr3) && korr3 % 10 === 5);
        const n = a * a + d;
        const appr = +(a + d / (2 * a)).toFixed(2);
        const korr = d / (2 * a);
        const korrExakt = (1000 * d) % (2 * a) === 0; /* Korrektur exakt darstellbar (z. B. /40) → „=“ statt „≈“ */
        /* P1 (Prüfer): 3/80 = 0,0375 gerundet 0,038 — toFixed allein
           vertrauen nicht (der double liegt knapp darunter, toFixed(3)
           gab 0,037); robust über ×1000 mit Abstand runden. */
        const korrTxt = korrExakt ? dezi(korr) : dezi(Math.round(korr * 1000 + 1e-9) / 1000);
        const apprExakt = (100 * d) % (2 * a) === 0; /* Ergebnis kommt ohne Rundung aus */
        return {
          frage: `√${n} ≈ ? (Näherung über ${a}², auf 2 Nachkommastellen)`,
          antwort: appr,
          format: "dec",
          toleranz: 0.05,
          weg: `√(${a}² + ${d}) ≈ ${a} + ${d}/(2·${a}) ${korrExakt ? "=" : "≈"} ${a} + ${korrTxt} ${apprExakt ? "=" : "≈"} ${dezi(appr)}`,
          html: `<p>${n} liegt ${d} über ${a}² = ${a * a}. Korrekturregel:
            √(${a}² + ${d}) ≈ ${a} + ${d}/(2·${a}) ${korrExakt ? "=" : "≈"} ${a} + ${korrTxt} ${apprExakt ? "=" : "≈"} ${dezi(appr)}.</p>
            <p><b>Sonderfall:</b> Warum: (a + x)² ≈ a² + 2·a·x — linearisieren; der Fehler ist d²/(8a³), hier winzig.</p>`,
          schritte: [
            { text: `${n} liegt ${d} über ${a}² = ${a * a}.`, nr: 134 },
            { text: `Korrektur: ${d} / ${2 * a} ${korrExakt ? "=" : "≈"} ${korrTxt}.` },
            { text: `${a} + ${korrTxt} ${apprExakt ? "=" : "≈"} ${dezi(appr)}.` },
            { text: `Ergebnis: ${dezi(appr)}` },
          ],
        };
      },
      html: `<p>√(a² + d) ≈ a + d/(2a) — Taylor-/Linearisierungs-Näherung.</p>
        <p><b>Beispiel:</b> √101 ≈ 10 + 1/20 = 10,05.</p>
        <p><b>Sonderfall:</b> Dieselbe Linearisierung steckt in Sicherheitsabschätzungen (Fehlerschranken um einen Punkt).</p>`,
    },
    {
      nr: 135, titel: "Wurzeln vereinfachen", prio: 2,
      gen(stufe) {
        const r = wahle([2, 3, 5, 6, 7, 10, 11, 13, 15, 17]);
        const k = stufe <= 1 ? ri(2, 6) : stufe === 2 ? ri(3, 9) : ri(4, 12);
        const n = k * k * r;
        return {
          frage: `√${n} = k√r — (k, r)?`,
          antwort: [k, r],
          format: "paar",
          weg: `${n} = ${k * k} × ${r} = ${k}² × ${r} → √${n} = ${k}√${r}`,
          html: `<p>Größtes Quadrat aus ${n} ziehen: ${n} = ${k}² · ${r} (mit ${r} quadratfrei).
            Also √${n} = ${k}√${r}. (Eingabe: „${k}, ${r}“)</p>
            <p><b>Sonderfall:</b> ${r} muss quadratfrei sein — sonst geht das Ziehen weiter: √50 = √(25·2) = 5√2, nicht √(5·10).</p>`,
          schritte: [
            { text: `${n} = ${k * k} × ${r}.`, nr: 135 },
            { text: `Wurzel aus ${k * k} ist ${k}, übrig bleibt Wurzel ${r}.` },
            { text: `Ergebnis: ${k}, ${r}` },
          ],
        };
      },
      html: `<p>Größten Quadratfaktor aus der Wurzel ziehen: √72 = √(36·2) = 6√2.</p>
        <p><b>Beispiel:</b> √200 = 10√2.</p>
        <p><b>Sonderfall:</b> Der Rest unter der Wurzel ist quadratfrei (2, 3, 5, 6, 7, 10 …).</p>`,
    },
    {
      nr: 136, titel: "Wiederholtes Quadrieren", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? 2 : stufe === 2 ? (Math.random() < 0.5 ? 2 : 3) : (Math.random() < 0.5 ? 3 : 4);
        const a = k === 2 ? ri(2, 9) : k === 3 ? ri(2, 7) : (Math.random() < 0.5 ? 2 : 3);
        const kette = [a];
        for (let i = 1; i <= k; i++) kette.push(kette[i - 1] ** 2);
        const erg = kette[k];
        /* Ein Schritt je Kettenglied. Große Glieder zeigen das Muster
           (N2): w² = (z + e)² = z² + 2·z·e + e² (Technik 120 bis 123),
           256² ist Merkwissen: 256² = 2^16 = 65536 (Merkzahl aus
           Technik 126) — Werte aus der Kette, nichts hart kodiert */
        const schritte = [
          { text: `Wiederholt quadrieren: ${a}, dann immer wieder hoch 2.`, nr: 136 },
        ];
        const glieder = [`${a}`]; /* weg: Kettenglieder, große mit Muster */
        const muster = []; /* html: dieselben Muster-Sätze */
        for (let i = 1; i <= k; i++) {
          const w = kette[i - 1], v = kette[i];
          if (w === 256) {
            const satz = `256² = 2^16 = 65536 — Merkzahl aus Technik 126.`;
            schritte.push({ text: satz });
            glieder.push(`${a}^${2 ** i} = 256² = ${a === 2 ? "65536" : "2^16 = 65536"}`);
            muster.push(satz);
          } else if (w > 30) {
            const z = 10 * Math.floor(w / 10), e = w % 10;
            const satz = `${w}² = (${z} + ${e})² = ${z * z} + ${2 * z * e} + ${e * e} = ${v} — Muster (a + b)² aus Technik 120 bis 123.`;
            schritte.push({ text: satz });
            glieder.push(`${a}^${2 ** i} = ${w}² = (${z} + ${e})² = ${z * z} + ${2 * z * e} + ${e * e} = ${v}`);
            muster.push(satz);
          } else {
            schritte.push({ text: `${w}² = ${v}.` });
            glieder.push(`${a}^${2 ** i} = ${v}`);
          }
        }
        schritte.push({ text: `Ergebnis: ${erg}` });
        return {
          frage: `${a}^(2^${k}) — durch wiederholtes Quadrieren`,
          antwort: erg,
          format: "int",
          weg: glieder.join(", "),
          html: `<p>Kette: ${kette.join(" → ")}. Jeder Schritt quadriert den vorherigen Wert —
            nach ${k} Runden steht ${a}^${2 ** k} = ${erg} da.${muster.length ? ` ${muster.join(" ")}` : ""}</p>
            <p><b>Sonderfall:</b> Genau die innere Schleife von Square-and-Multiply (Technik 141).</p>`,
          schritte,
        };
      },
      html: `<p>a → a² → a⁴ → a⁸ … jede Runde quadrieren; Exponent ist Zweierpotenz.</p>
        <p><b>Beispiel:</b> 3⁴ = 81, 3⁸ = 6561.</p>
        <p><b>Sonderfall:</b> Modular: 3² mod 17 → 3⁴ mod 17 → … (Technik 142) — Werte bleiben klein.</p>`,
    },
    {
      nr: 137, titel: "Exponenten binär zerlegen", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(5, 31) : stufe === 2 ? ri(16, 63) : ri(64, 255);
        const bin = n.toString(2);
        const teile = [];
        for (let i = 0; i < bin.length; i++) {
          if (bin[i] === "1") teile.push(2 ** (bin.length - 1 - i));
        }
        const schritte = [];
        const hoch = bin.length - 1;
        let rest = n - 2 ** hoch;
        schritte.push({ text: `Größte Zweierpotenz: 2^${hoch} = ${2 ** hoch} — abziehen, Rest ${rest}.`, nr: 137 });
        const weitere = teile.slice(1);
        const einzeln = weitere.length > 6 ? weitere.slice(0, -4) : weitere;
        const zumSchluss = weitere.length > 6 ? weitere.slice(-4) : [];
        for (const p of einzeln) {
          const neu = rest - p;
          schritte.push({ text: `${rest} − ${p} = ${neu}, Rest ${neu} — Bit an Stelle ${Math.log2(p)} ist 1.` });
          rest = neu;
        }
        if (zumSchluss.length) {
          const kette = [];
          for (const p of zumSchluss) {
            const neu = rest - p;
            kette.push(`${rest} − ${p} = ${neu}`);
            rest = neu;
          }
          const ks = zumSchluss.map(p => Math.log2(p));
          schritte.push({ text: `${kette.join(", ")} — die Bits an Stelle ${ks.slice(0, -1).join(", ")} und ${ks[ks.length - 1]} sind 1.` });
        }
        schritte.push({ text: `Stellen von links: ${bin}.` });
        schritte.push({ text: `Ergebnis: ${bin}` });
        return {
          frage: `${n} in Binär`,
          antwort: bin,
          format: "bin",
          weg: `${n} = ${teile.join(" + ")} → ${bin}`,
          html: `<p>Zweierpotenzen abräumen: ${n} = ${teile.join(" + ")}.
            Binär: ${bin} (größtes Bit links).</p>
            <p><b>Sonderfall:</b> Diese Zerlegung wählt die Schritte in Square-and-Multiply (Technik 141).</p>`,
          schritte,
        };
      },
      html: `<p>Exponent als Summe von Zweierpotenzen: 13 = 8+4+1 → 1101.</p>
        <p><b>Beispiel:</b> 45 = 32+8+4+1 = 101101.</p>
        <p><b>Sonderfall:</b> Jede 1 im Binärwort wird ein „Multiply“-Schritt — Effizienz hängt an der Zahl der Einsen.</p>`,
    },
    {
      nr: 138, titel: "Exponenten gruppieren", prio: 3,
      gen(stufe) {
        const b = stufe <= 2 ? 2 : wahle([2, 3]);
        const cap = b === 3 ? 6 : (stufe <= 1 ? 12 : 20);
        const m = ri(2, Math.min(4, cap / 2));
        const n = ri(2, Math.floor(cap / m));
        const total = m * n;
        return {
          frage: `${b}^${total} = (${b}^${m})^${n} = ?`,
          antwort: b ** total,
          format: "int",
          weg: `${b}^${m} = ${b ** m}; (${b ** m})^${n} = ${b ** total}`,
          html: `<p>Gruppieren: ${b}^${total} = (${b}^${m})^${n}.
            Innen: ${b}^${m} = ${b ** m}; dann hoch ${n}: ${b ** m}^${n} = ${b ** total}.</p>
            <p><b>Sonderfall:</b> 2^20 = (2^10)² = 1024² — der Klassiker für Schlüsselgrößen (1024² = 1048576).</p>`,
          schritte: [
            { text: `Gruppieren: ${b}^${total} = (${b}^${m})^${n}.`, nr: 138 },
            { text: `Innen: ${b}^${m} = ${b ** m}.` },
            { text: `Dann ${b ** m}^${n} = ${b ** total}.` },
            { text: `Ergebnis: ${b ** total}` },
          ],
        };
      },
      html: `<p>a^(mn) = (a^m)^n — großen Exponenten in Faktoren zerlegen.</p>
        <p><b>Beispiel:</b> 2^20 = (2^10)² = 1024² = 1048576.</p>
        <p><b>Sonderfall:</b> 2^32 = (2^16)² — „4 Milliarden“ kommt von 65536².</p>`,
    },
    {
      nr: 139, titel: "Logarithmen als inverse Potenz", prio: 3,
      gen(stufe) {
        const basis = stufe <= 1 ? 2 : stufe === 2 ? wahle([2, 3]) : wahle([2, 3, 10]);
        const k = basis === 2 ? (stufe <= 1 ? ri(1, 10) : stufe === 2 ? ri(8, 14) : ri(12, 16))
          : basis === 3 ? (stufe <= 2 ? ri(2, 6) : ri(4, 8))
          : ri(2, 9);
        return {
          frage: `log${basis === 10 ? "₁₀" : basis === 2 ? "₂" : "₃"}(${basis ** k})`,
          antwort: k,
          format: "int",
          weg: `${basis}^${k} = ${basis ** k} → log = ${k}`,
          html: `<p>Frage rückwärts: ${basis} hoch was ergibt ${basis ** k}? — ${k}.
            Also log(${basis ** k}) = ${k}.</p>
            <p><b>Sonderfall:</b> Logarithmus ist die Umkehrung des Potenzierens —
            Exponent „herausziehen“.</p>`,
          schritte: [
            { text: `${basis}^${k} = ${basis ** k}.`, nr: 139 },
            { text: `Also log${basis === 10 ? "₁₀" : basis === 2 ? "₂" : "₃"}(${basis ** k}) = ${k}.` },
            { text: `Ergebnis: ${k}` },
          ],
        };
      },
      html: `<p>log_b(b^k) = k — Logarithmus fragt: „b hoch was?“</p>
        <p><b>Beispiel:</b> log₂(1024) = 10.</p>
        <p><b>Sonderfall:</b> In der Krypto: diskreter Logarithmus ist dieselbe Frage in Gruppen (Technik 157) — dort schwer.</p>`,
    },
    {
      nr: 140, titel: "Logarithmen abschätzen", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? ri(5, 10) : stufe === 2 ? ri(8, 12) : ri(10, 16);
        const f = ri(78, 128) / 100;
        const n = Math.round(2 ** k * f);
        const klein = n <= 2 ** k ? 2 ** (k - 1) : 2 ** k;
        const gross = n <= 2 ** k ? 2 ** k : 2 ** (k + 1);
        const exakt = n === 2 ** k; /* n ist selbst die Zweierpotenz → „=“ statt „≈“ */
        const schritte = [
          { text: `${n} liegt zwischen ${klein} und ${gross}.`, nr: 140 },
          { text: `${n} − ${klein} = ${n - klein}, ${gross} − ${n} = ${gross - n}.` },
          { text: exakt ? `${n} ist selbst Zweierpotenz — log₂(${n}) = ${k}.` : `${n} liegt näher an ${2 ** k} — log₂(${n}) ≈ ${k}.` },
          { text: `Ergebnis: ${k}` },
        ];
        return {
          frage: `${n} liegt welcher Zweierpotenz am nächsten? → log₂(${n}) ${exakt ? "=" : "≈"} ? (Exponent)`,
          antwort: k,
          format: "int",
          weg: `${n} liegt zwischen ${klein} und ${gross}; Abstände: ${n} − ${klein} = ${n - klein}, ${gross} − ${n} = ${gross - n} → ${exakt ? `genau ${2 ** k} — log₂ = ${k}` : `näher an ${2 ** k} — log₂ ≈ ${k}`}`,
          html: `<p>${n} liegt zwischen ${klein} und ${gross}. Abstände zu beiden Nachbarn:
            ${n} − ${klein} = ${n - klein}, ${gross} − ${n} = ${gross - n}.</p>
            <p>${exakt ? `Genau ${2 ** k} — also log₂(${n}) = ${k}.` : `Näher an ${2 ** k} — also log₂(${n}) ≈ ${k}.`} (Wichtig: Schätzen heißt hier „nächste Potenz“, nicht exakt.)</p>
            <p><b>Sonderfall:</b> 2^10 = 1024, also rund 1000: „10 Bit ≈ 3 Dezimalstellen“ — Umrechnung.Bit↔Dezimal.</p>`,
          schritte,
        };
      },
      html: `<p>log₂ abschätzen: nächste Zweierpotenz suchen; 2^10 ≈ 1000 als Anker.</p>
        <p><b>Beispiel:</b> log₂(1000) ≈ 10.</p>
        <p><b>Sonderfall:</b> Faustformel: 10 Bit ≈ 3 Dezimalstellen; 128-Bit-Sicherheit ≈ 39 Stellen.</p>`,
    },
  ],
});
