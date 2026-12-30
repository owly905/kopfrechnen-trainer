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
        /* NACHT: Vielfache in Stücken — q teilen in Zehnerblock q1 und
           Rest q2, je Stück ein Mal-Schritt mit Restabzug. */
        const q1 = Math.floor(q / 10) * 10;
        const q2 = q - q1;
        const schritte = [];
        if (q1 > 0) {
          schritte.push({ text: `${m} × ${q1} = ${m * q1}, ${n} − ${m * q1} = ${n - m * q1}.`, nr: 96 });
          if (q2 > 0) {
            schritte.push({ text: `${m} × ${q2} = ${m * q2}, ${n - m * q1} − ${m * q2} = ${n % m}.` });
          }
        } else {
          schritte.push({ text: `${m} × ${q2} = ${m * q2}, ${n} − ${m * q2} = ${n % m}.`, nr: 96 });
        }
        schritte.push({ text: `Ergebnis: ${n % m}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${m}`,
          antwort: n % m,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Der Rest ist immer zwischen 0 und ${m - 1} — schnelle Plausibilitätskontrolle.</p>`,
          schritte,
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
        /* NACHT: nächstes Vielfaches suchen, dann Rest abziehen. */
        const schritte = [
          { text: `Nächstes Vielfaches unter ${n} — ${m} × ${q} = ${m * q}.`, nr: 97 },
          { text: `${n} − ${m * q} = ${r}.` },
          { text: `Ergebnis: ${r}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Vielfache von 13, 17, 19 auswendig hochzählen zahlt sich in der Krypto aus (Restklassen, CRT).</p>`,
          schritte,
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
        /* NACHT: k Vielfache von m dazuzählen — als Mal-Schritt plus
           Subtraktion des Betrags, alle Werte positiv. */
        const schritte = [
          { text: `Vielfache von ${m} addieren, bis die Zahl positiv ist.`, nr: 98 },
          { text: `${m} × ${k} = ${k * m}, ${k * m} − ${-a} = ${a + k * m}.` },
          { text: `Ergebnis: ${mod(a, m)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `−${-a} mod ${m}`,
          antwort: mod(a, m),
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> In der Krypto häufig bei Subtraktionen und Steigungen (EC, Technik 212) —
            der Repräsentant ist immer 0 … ${m - 1}.</p>`,
          schritte,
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
        /* NACHT: Abstand zum Modul nennen, eine Subtraktion — der
           negative Repräsentant ist genau dieser Abstand. */
        const schritte = [
          { text: `${a} liegt nur ${d} unter ${p}.`, nr: 99 },
          { text: `${p} − ${d} = ${a}.` },
          { text: `Ergebnis: −${d}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a} als negativer Repräsentant mod ${p}`,
          antwort: -d,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p>Mit der Taste „−“ eintippen.</p>
            <p><b>Sonderfall:</b> Rechnen mit ±1, ±2 macht Produkte winzig: 16 × 15 mod 17 ist (−1)(−2) ist 2.</p>`,
          schritte,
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
        /* NACHT: addieren (s ≤ 2m − 2), dann höchstens einmal m abziehen. */
        const schritte = [
          { text: `${a} + ${b} = ${s}.`, nr: 100 },
          s >= m ? { text: `${s} − ${m} = ${r}.` } : { text: `Unter ${m} — fertig.` },
          { text: `Ergebnis: ${r}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `(${a} + ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Im Ring mod ${m} „wrappt“ die Addition — wie die Uhr von 23 auf 0 springt.</p>`,
          schritte,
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
        /* N5: kein Operand ≡ 0 — beide Reste ab 1 ziehen (und
           verschieden), dann steht nie „− 0“ in den Schritten. */
        let a = ri(1, m - 1), b = ri(1, m - 1);
        while (b === a) b = ri(1, m - 1);
        const d = a - b, r = mod(d, m);
        /* NACHT: Differenz in positiver Richtung rechnen; fällt sie
           negativ aus, einmal m abziehen statt addieren. */
        const schritte = d >= 0
          ? [
              { text: `${a} − ${b} = ${d}.`, nr: 101 },
              { text: `Im Bereich 0 bis ${m - 1} — fertig.` },
              { text: `Ergebnis: ${d}` },
            ]
          : [
              { text: `${b} − ${a} = ${-d} — die Differenz fällt negativ aus.`, nr: 101 },
              { text: `${m} − ${-d} = ${r} — der Rest.` },
              { text: `Ergebnis: ${r}` },
            ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `(${a} − ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Negative Ergebnisse sofort korrigieren — bei Kettenrechnungen sonst Folgefehler.</p>`,
          schritte,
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
        /* NACHT: a·b < m² — genau EINE Abzieh-Stufe genügt. */
        const k = Math.floor(p / m);
        const schritte = [
          { text: `${a} × ${b} = ${p}.`, nr: 102 },
          k === 0
            ? { text: `Schon unter ${m} — kein Abzug nötig.` }
            : { text: `${k} × ${m} = ${k * m}, ${p} − ${k * m} = ${r}.` },
          { text: `Ergebnis: ${r}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a} × ${b} mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Bei a·b ≥ m² erst reduzieren (Technik 103) — niemals riesige Zwischenprodukte bauen.</p>`,
          schritte,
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
        /* NACHT: negativen Vertreter nehmen, wenn er kleiner ist (38 ≡ 16 ≡ −6 mod 22, −6 × 7 → 2). */
        const r1 = a % m, r2 = b % m;
        const neg1 = r1 > m / 2, neg2 = r2 > m / 2;
        const mag1 = neg1 ? m - r1 : r1, mag2 = neg2 ? m - r2 : r2;
        const betrag = mag1 * mag2, prod = betrag % m;
        const r = neg1 !== neg2 ? (m - prod) % m : prod;
        /* N2 (103): den mod-Weg zeigen (36 − 28 = 8) und deutlich sagen,
           was passiert — negative Seite ausrechnen, dann mit (mod m)
           zurueck: −6 × 6 = −36 ≡ 6 (mod 14). */
        const s1 = neg1 ? -mag1 : mag1, s2 = neg2 ? -mag2 : mag2;
        /* P1-12: negative Faktoren nach „×" in Klammern, echtes Minuszeichen. */
        const zf = (v) => (v < 0 ? `(−${-v})` : `${v}`);
        const ka = (a - r1) / m, kb = (b - r2) / m;
        const schritte = [
          { text: `${a} − ${r1} = ${ka * m} = ${ka} × ${m} — also ${a} ≡ ${r1} (mod ${m}).`, nr: 103 },
          { text: `${b} − ${r2} = ${kb * m} = ${kb} × ${m} — also ${b} ≡ ${r2} (mod ${m}).` },
        ];
        if (neg1 || neg2) {
          const teile = [];
          if (neg1) teile.push(`${a} ≡ ${r1} ≡ −${mag1} (mod ${m})`);
          if (neg2) teile.push(`${b} ≡ ${r2} ≡ −${mag2} (mod ${m})`);
          schritte.push({ text: `${teile.join(", ")} — als negative Repräsentanten rechnen.` });
        }
        if (mag1 === 0 || mag2 === 0) schritte.push({ text: `Ein Rest ist 0 — das Produkt ist 0.` });
        else if (neg1 !== neg2) {
          /* N6-Prüfer: der Rest-Sprung benannt — k·m dazu zählen. */
          const k = Math.ceil(betrag / m), km = k * m;
          schritte.push({ text: `${zf(s1)} × ${zf(s2)} = −${betrag} — im Modul ${m} wird daraus ${r}: ${km} dazu (${km} = ${k} × ${m}).` });
        } else {
          const k2 = (betrag - prod) / m, km2 = betrag - prod;
          schritte.push({ text: k2 === 0
            ? `${mag1} × ${mag2} = ${betrag} — schon unter ${m}, der Rest bleibt ${prod}.`
            : `${mag1} × ${mag2} = ${betrag} — ${km2} = ${k2} × ${m} abziehen: ${betrag} − ${km2} = ${prod}.` });
        }
        schritte.push({ text: `Ergebnis: ${r}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a} × ${b} mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> a ≡ b ≡ 1 (mod m) ⇒ Produkt ≡ 1 — Basis jeder Rechnung in Restklassen.</p>`,
          schritte,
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
        /* NACHT: nach jeder Multiplikation sofort reduzieren — jede Stufe bleibt unter m². */
        const k1 = Math.floor(a * b / m), k2 = Math.floor(ab * c / m);
        const schritte = [
          { text: `${a} × ${b} = ${a * b}.`, nr: 104 },
          k1 === 0
            ? { text: `Schon unter ${m} — kein Abzug.` }
            : { text: `${k1} × ${m} = ${k1 * m}, ${a * b} − ${k1 * m} = ${ab}.` },
        ];
        if (ab === 0) {
          schritte.push({ text: `Zwischenrest 0 — alles Weitere ist 0.` });
        } else {
          schritte.push({ text: `${ab} × ${c} = ${ab * c}.` });
          if (k2 === 0) schritte.push({ text: `Bleibt unter ${m} — kein Abzug mehr.` });
          else schritte.push({ text: `${k2} × ${m} = ${k2 * m}, ${ab * c} − ${k2 * m} = ${r}.` });
        }
        schritte.push({ text: `Ergebnis: ${r}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a} × ${b} × ${c} mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Bei ${a * b} ≥ ${m * m} unverzichtbar — sonst explodieren Zwischenwerte (RSA-Gedankenmodell).</p>`,
          schritte,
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
        const a = ri(100, 999), b = ri(100, 999);
        const r1 = a % m, r2 = b % m, r = (r1 + r2) % m;
        /* NACHT: durchgängig dreistellig — je Zahl das Zehner- und das Einer-Stück
           des Quotienten abziehen (wie Technik 96), Reste je Reduktion zeigen. */
        const qa = Math.floor(a / m), qb = Math.floor(b / m);
        const qa1 = Math.floor(qa / 10) * 10, qa2 = qa - qa1;
        const qb1 = Math.floor(qb / 10) * 10, qb2 = qb - qb1;
        const aZw = a - m * qa1, bZw = b - m * qb1;
        const schritte = [];
        if (qa1 === 0) {
          schritte.push({ text: `${m} × ${qa2} = ${m * qa2}, ${a} − ${m * qa2} = ${r1}.`, nr: 105 });
        } else {
          schritte.push({ text: `${m} × ${qa1} = ${m * qa1}, ${a} − ${m * qa1} = ${aZw}.`, nr: 105 });
          if (qa2 > 0) schritte.push({ text: `${m} × ${qa2} = ${m * qa2}, ${aZw} − ${m * qa2} = ${r1}.` });
        }
        if (qb1 === 0) {
          schritte.push({ text: `${m} × ${qb2} = ${m * qb2}, ${b} − ${m * qb2} = ${r2}.` });
        } else {
          schritte.push({ text: `${m} × ${qb1} = ${m * qb1}, ${b} − ${m * qb1} = ${bZw}.` });
          if (qb2 > 0) schritte.push({ text: `${m} × ${qb2} = ${m * qb2}, ${bZw} − ${m * qb2} = ${r2}.` });
        }
        const s = r1 + r2;
        if (r1 === 0 && r2 === 0) schritte.push({ text: `Beide Reste 0 — Rest 0.` });
        else if (r1 === 0) schritte.push({ text: `Rest 0 trägt nichts bei — ${r2} bleibt.` });
        else if (r2 === 0) schritte.push({ text: `Rest 0 trägt nichts bei — ${r1} bleibt.` });
        else schritte.push({ text: s < m ? `${r1} + ${r2} = ${s}.` : `${r1} + ${r2} = ${s}, ${s} − ${m} = ${r}.` });
        schritte.push({ text: `Ergebnis: ${r}` });
        const weg = schritte.map((x) => x.text).join(" ");
        return {
          frage: `(${a} + ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Gleiche Regel für Produkte (Technik 103) — Kongruenzen sind ringhomomorph.</p>`,
          schritte,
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
        const a = ri(100, 999), b = ri(100, 999);
        const r1 = a % m, r2 = b % m, r = mod(r1 - r2, m);
        /* NACHT: durchgängig dreistellig — je Zahl das Zehner- und das Einer-Stück
           des Quotienten abziehen (wie Technik 96); Differenz nur mit positiven Gleichungen. */
        const qa = Math.floor(a / m), qb = Math.floor(b / m);
        const qa1 = Math.floor(qa / 10) * 10, qa2 = qa - qa1;
        const qb1 = Math.floor(qb / 10) * 10, qb2 = qb - qb1;
        const aZw = a - m * qa1, bZw = b - m * qb1;
        const schritte = [];
        if (qa1 === 0) {
          schritte.push({ text: `${m} × ${qa2} = ${m * qa2}, ${a} − ${m * qa2} = ${r1}.`, nr: 106 });
        } else {
          schritte.push({ text: `${m} × ${qa1} = ${m * qa1}, ${a} − ${m * qa1} = ${aZw}.`, nr: 106 });
          if (qa2 > 0) schritte.push({ text: `${m} × ${qa2} = ${m * qa2}, ${aZw} − ${m * qa2} = ${r1}.` });
        }
        if (qb1 === 0) {
          schritte.push({ text: `${m} × ${qb2} = ${m * qb2}, ${b} − ${m * qb2} = ${r2}.` });
        } else {
          schritte.push({ text: `${m} × ${qb1} = ${m * qb1}, ${b} − ${m * qb1} = ${bZw}.` });
          if (qb2 > 0) schritte.push({ text: `${m} × ${qb2} = ${m * qb2}, ${bZw} − ${m * qb2} = ${r2}.` });
        }
        if (r1 === r2) schritte.push({ text: `Beide Reste gleich — Rest 0.` });
        else if (r1 > r2 && r2 === 0) schritte.push({ text: `Zweiter Rest ist 0 — ${r1} bleibt.` });
        else if (r1 > r2) schritte.push({ text: `${r1} − ${r2} = ${r1 - r2}.` });
        else if (r1 === 0) schritte.push({ text: `${r2} ist zu groß: ${m} − ${r2} = ${r} — der Rest.` });
        else schritte.push({ text: `${r2} − ${r1} = ${r2 - r1} — zu groß: ${m} − ${r2 - r1} = ${r}.` });
        schritte.push({ text: `Ergebnis: ${r}` });
        const weg = schritte.map((x) => x.text).join(" ");
        return {
          frage: `(${a} − ${b}) mod ${m}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> a ≡ b (mod m) ⇔ m | (a − b) — die Definition der Kongruenz, überall in Beweisen.</p>`,
          schritte,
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
        const r = n % 10 ** k;
        const schritte = [
          { text: `Letzte ${k} Ziffer${k > 1 ? "n" : ""} von ${n} ablesen: ${r}.`, nr: 107 },
          { text: `Ergebnis: ${r}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${10 ** k}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Genau so funktioniert „% 100“ für Cent-Beträge oder Checksummen über Ziffern.</p>`,
          schritte,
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
        const m = 2 ** k;
        /* N5: n mindestens doppelt so gross wie der Modul (n ≥ 2·m), sonst
           neu ziehen; Vielfache von m ausgeschlossen (Rest 0 wäre trivial).
           Der Weg ist das Abziehen von Zweierpotenzen — Bits nur in der
           Erklärung. */
        let n;
        do { n = ri(2 * m + 1, 2 ** (k + 4)); } while (n % m === 0);
        let x = n;
        const schritte = [];
        while (x >= m) {
          const p = 2 ** Math.floor(Math.log2(x));
          schritte.push(schritte.length === 0
            ? { text: `Größte Zweierpotenz unter ${x} — ${p} — abziehen: ${x} − ${p} = ${x - p}.`, nr: 108 }
            : { text: `Weiter mit ${p} — ${x} − ${p} = ${x - p}.` });
          x -= p;
        }
        schritte.push({ text: `${x} liegt unter ${m} — der Rest.` });
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${m}`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Warum das Abziehen genügt:</b> Jede abgezogene Zweierpotenz ab ${m} ist ein Vielfaches von ${m} — die letzten ${k} Bits ändern sich nicht.</p>
            <p><b>Sonderfall:</b> n mod 2^k ist n AND (2^k − 1) — Bitmaske statt Division (Technik 183).</p>`,
          schritte,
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
        const schritte = [
          { text: `${String(n).split("").join(" + ")} = ${q} — die Quersumme.`, nr: 109 },
        ];
        if (q >= m) {
          const kA = Math.floor(q / m);
          schritte.push({ text: `${kA} × ${m} = ${kA * m}, ${q} − ${kA * m} = ${n % m}.` });
        } else {
          schritte.push({ text: `Die Quersumme ist unter ${m} — fertig.` });
        }
        schritte.push({ text: `Ergebnis: ${n % m}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} mod ${m}`,
          antwort: n % m,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Gleicher Trick für mod 11 mit alternierender Quersumme (Technik 83).</p>`,
          schritte,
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
        const q = Math.floor(n / m);
        const r = n % m;
        const sym = r <= Math.floor(m / 2) ? r : r - m;
        const schritte = [
          { text: `${m} × ${q} = ${m * q}, ${n} − ${m * q} = ${r}.`, nr: 110 },
        ];
        if (r <= Math.floor(m / 2)) {
          schritte.push({ text: `Liegt schon im Bereich −${Math.floor(m / 2)} bis ${Math.floor(m / 2)} — fertig.` });
        } else {
          schritte.push({ text: `${m} − ${r} = ${m - r} — symmetrisch als −${m - r}.` });
        }
        schritte.push({ text: `Ergebnis: ${sym < 0 ? `−${-sym}` : sym}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} in symmetrischer Restklasse mod ${m}`,
          antwort: sym,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> mod 17 mit −8…+8: Rechnungen bleiben klein — Standardtrick bei Fermat-Zahlen und EC.</p>`,
          schritte,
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
        let a = ri(2, p - 2);
        let x = inversMod(a, p);
        while (x > 6) { a = ri(2, p - 2); x = inversMod(a, p); }
        const schritte = [
          { text: `Vielfache von ${a} durchprobieren, bis der Rest 1 kommt.`, nr: 111 },
        ];
        for (let k = 1; k < x; k++) {
          schritte.push({ text: `${k} × ${a} = ${k * a}, Rest ${k * a % p} — nicht 1.` });
        }
        schritte.push({ text: `${x} × ${a} = ${a * x}, Rest 1 — Treffer.` });
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a}⁻¹ mod ${p}`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Existiert genau dann, wenn ggT(a, p) ist 1 — bei Primzahlmodul immer außer a ≡ 0.</p>`,
          schritte,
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
        let x = inversMod(a, n);
        let q = (a * x - 1) / n;
        while (q > 6) { a = ri(2, n - 1); while (ggT(a, n) !== 1) a++; x = inversMod(a, n); q = (a * x - 1) / n; }
        const schritte = [
          { text: `Vielfache von ${n} plus 1 durchsehen — das erste, das durch ${a} teilbar ist, liefert das Inverse.`, nr: 112 },
        ];
        for (let k = 1; k < q; k++) {
          schritte.push({ text: `${k} × ${n} = ${k * n}, ${k * n} + 1 = ${k * n + 1} — nicht durch ${a} teilbar.` });
        }
        schritte.push({ text: `${q} × ${n} = ${q * n}, ${q * n} + 1 = ${a * x} — durch ${a} teilbar: ${a * x} / ${a} = ${x}.` });
        schritte.push({ text: `Also ${a} × ${x} = ${a * x} = ${q * n} + 1 ≡ 1 (mod ${n}) — das Inverse ist ${x}.` });
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a}⁻¹ mod ${n}`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Suchrichtung umgekehrt zu Technik 111 — nützlich, wenn a groß und n klein ist.</p>`,
          schritte,
        };
      },
      html: `<p>Vielfache des Moduls plus 1 durchsuchen; das erste, das a teilt, liefert das Inverse.</p>
        <p><b>Beispiel:</b> 7⁻¹ mod 11 = 8, da 56 = 5·11 + 1.</p>
        <p><b>Sonderfall:</b> In der Krypto: „56 = 5×11+1“ als Merksatz mitnehmen — Muster 5·n+1.</p>`,
    },
    {
      nr: 113, titel: "Erweiterter euklidischer Algorithmus (Bézout)", prio: 3,
      gen(stufe) {
        /* P1-8: Wertraum „leicht" auf Module bis 60 erweitert — nur Module,
           bei denen n − 1 einen echten Teiler a ≥ 3 hat (sonst bliebe nur
           das triviale a = n − 1). Ziehen bleibt unter n − 1 (früher konnte
           a beim Korrigieren über n hinausrutschen). */
        const n = wahle(stufe <= 1
          ? [21, 22, 23, 25, 26, 27, 28, 29, 31, 33, 34, 35, 36, 37, 39, 40, 41, 43, 45, 46, 47, 49, 50, 51, 52, 53, 55, 56, 57, 58, 59]
          : stufe === 2 ? [34, 35, 38, 39, 45, 46] : [45, 46, 51, 52, 55, 57, 58, 60]);
        /* Echte Euclid-Divisionen bis Rest 1 zaehlen (ohne Vertauschung
           und ohne die letzte 0-Division) — NACHT: hoechstens 3 zeigen. */
        const divBis1 = (x, y) => { let c = 0; while (y > 0) { const t = x % y; c++; if (t === 1) return c; x = y; y = t; } return c; };
        /* N2 (113): Stufen unterscheiden — „leicht" 1 Division bis Rest 1,
           „normal" 2, „schwer" 2 oder 3. Nach 200 Versuchen gilt die
           Obergrenze (hoechstens 3). */
        const sollDiv = stufe <= 1 ? 1 : stufe === 2 ? 2 : (Math.random() < 0.5 ? 2 : 3);
        /* P1-8: a = n − 1 ist trivial (25⁻¹ mod 26) — echtes a suchen und
           a = n − 1 erst am Ende mit etwa 1/10 setzen. */
        const ziehe = () => {
          let v = ri(3, n - 2);
          while (ggT(v, n) !== 1) { v++; if (v > n - 2) v = ri(3, n - 2); }
          return v;
        };
        let a = ziehe();
        let ziel = 0;
        while (ziel < 200 && divBis1(n, a) !== sollDiv) {
          a = ziehe();
          ziel++;
        }
        while (divBis1(n, a) > 3) a = ziehe();
        /* Nur etwa jede zehnte Aufgabe mit dem trivialen a = n − 1. */
        if (Math.random() < 0.1) a = n - 1;
        const r = extEuklid(a, n);
        const x = mod(r.x, n);
        const schritte = [
          { text: `Erweiterter Euklid: Division mit Rest, bis der Rest 1 steht.`, nr: 113 },
        ];
        /* N2 (113): der Rueckweg — jede Zeile zeigen, der Tester rechnet
           jede Zeile nach (AUFTRAG-Beispiel 8⁻¹ mod 39). Vorwaerts die
           Divisionen, dann umstellen, einsetzen, zusammenfassen. */
        const mul = (k, v) => (k === 1 ? `${v}` : `${k} × ${v}`);
        const divs = [];
        {
          let x0 = n, y0 = a;
          while (y0 > 0) {
            const q = Math.floor(x0 / y0), rest = x0 % y0;
            divs.push({ q, rest });
            if (rest === 1) break;
            x0 = y0; y0 = rest;
          }
        }
        {
          let x0 = n, y0 = a;
          for (const d of divs) {
            const q = Math.floor(x0 / y0);
            schritte.push({ text: `${q} × ${y0} = ${q * y0}, ${x0} − ${q * y0} = ${d.rest} — Rest ${d.rest}.` });
            x0 = y0; y0 = d.rest;
          }
        }
        const [q1, q2, q3] = divs.map((d) => d.q);
        const r1 = divs[0].rest, r2 = divs[1] ? divs[1].rest : 0;
        if (divs.length === 1) {
          /* n = q1·a + 1 → 1 = n − q1·a — Koeffizient von a negativ */
          schritte.push({ text: `Nach dem Rest umstellen: 1 = ${n} − ${q1} × ${a}.` });
          schritte.push({ text: `Negativer Faktor: −${q1} + ${n} = ${x}.` });
        } else if (divs.length === 2) {
          /* a = q2·r1 + 1 → 1 = a − q2·r1; r1 = n − q1·a einsetzen:
             1 = (1 + q1·q2)·a − q2·n */
          schritte.push({ text: `Nach dem Rest umstellen: 1 = ${a} − ${q2} × ${r1}.` });
          schritte.push({ text: `Für ${r1} setzen wir ${n} − ${q1} × ${a} ein: 1 = ${a} − ${q2} × (${n} − ${q1} × ${a}).` });
          schritte.push({ text: `Zusammenfassen: 1 = ${mul(x, a)} − ${mul(q2, n)}.` });
        } else {
          /* r1 = q3·r2 + 1 → 1 = r1 − q3·r2; r2 = a − q2·r1 und
             r1 = n − q1·a einsetzen: 1 = (1+q2·q3)·n − ((1+q2·q3)·q1+q3)·a */
          const c = 1 + q2 * q3, mFac = c * q1 + q3;
          schritte.push({ text: `Nach dem Rest umstellen: 1 = ${r1} − ${q3} × ${r2}.` });
          schritte.push({ text: `Für ${r2} setzen wir ${a} − ${q2} × ${r1} ein: 1 = ${r1} − ${q3} × (${a} − ${q2} × ${r1}).` });
          schritte.push({ text: `Zusammenfassen: 1 = ${mul(c, r1)} − ${mul(q3, a)}.` });
          schritte.push({ text: `Für ${r1} setzen wir ${n} − ${q1} × ${a} ein: 1 = ${mul(c, `(${n} − ${q1} × ${a})`)} − ${mul(q3, a)}.` });
          schritte.push({ text: `Zusammenfassen: 1 = ${mul(c, n)} − ${mFac} × ${a}.` });
          schritte.push({ text: `Negativer Faktor: −${mFac} + ${n} = ${x}.` });
        }
        schritte.push({ text: `Also ${a} × ${x} = ${a * x} ≡ 1 (mod ${n}) — das Inverse ist ${x}.` });
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a}⁻¹ mod ${n} (erweiterter Euklid)`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Der systematische Weg für große Moduln, wo Probieren zu lange dauert (RSA: d ist e⁻¹ mod φ(n)).</p>`,
          schritte,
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
        let b = ri(2, n - 2);
        let inv = inversMod(b, n);
        while (inv > 6) { b = ri(2, n - 2); inv = inversMod(b, n); }
        let a = ri(1, n - 1);
        while (ggT(a, b) !== 1) a = ri(1, n - 1);
        const r = a * inv % n;
        /* N2 (114): die Versuche zeigen (wie Technik 111), nicht nur
           das Ergebnis — 10 × 1 = 10, 10 × 2 = 20 ≡ 1 (mod 19). */
        const versuche = [];
        for (let k = 1; k <= inv; k++) versuche.push(`${b} × ${k} = ${b * k}`);
        versuche[versuche.length - 1] += ` ≡ 1 (mod ${n})`;
        const schritte = [
          { text: `Versuche: ${versuche.join(", ")}.`, nr: 114 },
          a * inv < n
            ? { text: `${a} × ${inv} = ${a * inv} — schon unter ${n}.` }
            : { text: `${a} × ${inv} = ${a * inv} — ${a * inv - r} = ${Math.floor(a * inv / n)} × ${n} abziehen → ${r}.` },
          { text: `Ergebnis: ${r}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a}/${b} mod ${n}`,
          antwort: r,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Brüche mod n sind keine Brüche — 3/5 mod 7 ist 3·3 = 9 ≡ 2.</p>`,
          schritte,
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
        let a = ri(2, n - 1), b = ri(1, n - 1);
        /* NACHT: Inverses höchstens 6 — Schritt 2 bleibt klein. */
        let inv = inversMod(a, n);
        while (inv > 6) { a = ri(2, n - 1); inv = inversMod(a, n); }
        const x = b * inv % n;
        /* N2 (115): die Versuche zeigen (wie Technik 111) — 10 × 1 = 10,
           10 × 2 = 20 ≡ 1 (mod 19). */
        const versuche = [];
        for (let k = 1; k <= inv; k++) versuche.push(`${a} × ${k} = ${a * k}`);
        versuche[versuche.length - 1] += ` ≡ 1 (mod ${n})`;
        const schritte = [
          { text: `Versuche: ${versuche.join(", ")}.`, nr: 115 },
          inv * b < n
            ? { text: `${inv} × ${b} = ${inv * b} — schon unter ${n}.` }
            : { text: `${inv} × ${b} = ${inv * b} — ${inv * b - x} = ${Math.floor(inv * b / n)} × ${n} abziehen → ${x}.` },
          { text: `Einsetzen zur Probe: ${a} × ${x} = ${a * x} ≡ ${b} (mod ${n}).` },
          { text: `Ergebnis: ${x}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${a}x ≡ ${b} (mod ${n}) — x?`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> ${n} ist eine Primzahl, also ist ${a} invertierbar und x existiert sicher.</p>`,
          schritte,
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
        /* NACHT: Wörter statt ≡/→, Schlussschritt mit Ja/Nein plus Grund. */
        /* N2 (116): den ggT mit Euklid zeigen, nicht nur nennen. */
        const schritte = [{ text: `ggT von ${a} und ${n} mit Euklid:`, nr: 116 }];
        {
          let x0 = n, y0 = a;
          while (y0 > 0) {
            const q = Math.floor(x0 / y0), rest = x0 % y0;
            schritte.push({ text: `${q} × ${y0} = ${q * y0}, ${x0} − ${q * y0} = ${rest} — Rest ${rest}.` });
            x0 = y0; y0 = rest;
          }
        }
        schritte.push({ text: `Der letzte Rest vor 0 ist der ggT: ${g2}.` });
        if (g2 === 1) {
          schritte.push({ text: `ggT 1 — ${a} ist invertierbar, jede rechte Seite ist erreichbar.` });
          schritte.push({ text: `Ja — ggT 1, also lösbar.` });
        } else if (b % g2 === 0) {
          schritte.push({ text: `${b} / ${g2} = ${b / g2} — geht glatt auf.` });
          schritte.push({ text: `Ja — ${g2} teilt ${b}.` });
        } else {
          schritte.push({ text: Math.floor(b / g2) === 0
            ? `Unter ${g2} — kein Vielfaches passt: 0 × ${g2} = 0, ${b} − 0 = ${b % g2} — Rest ${b % g2}, geht nicht auf.`
            : `${g2} × ${Math.floor(b / g2)} = ${g2 * Math.floor(b / g2)}, ${b} − ${g2 * Math.floor(b / g2)} = ${b % g2} — Rest ${b % g2}, geht nicht auf.` });
          schritte.push({ text: `Nein — ${g2} teilt ${b} nicht.` });
        }
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Ist ${a}x ≡ ${b} (mod ${n}) lösbar?`,
          antwort: istLoesbar,
          format: "bool",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Bei ${istLoesbar && g2 > 1 ? `${g2} Lösungen (mod ${n})` : "genau einer Lösung"} — Anzahl ist ggT.</p>`,
          schritte,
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
        /* NACHT: k höchstens 6 (Schrittzahl), ab Stufe 2 k ≠ 0;
           r1 = r2 = 0 ergäbe x = 0, gefragt ist das kleinste positive x. */
        let r1, r2, x, k;
        do {
          r1 = ri(0, m1 - 1);
          r2 = ri(0, m2 - 1);
          if (r1 === 0 && r2 === 0) r1 = ri(1, m1 - 1);
          x = r1;
          while (x % m2 !== r2) x += m1;
          k = (x - r1) / m1;
        } while (k > 6 || (stufe > 1 && k === 0));
        const schritte = [{ text: `Start bei ${r1} — Bedingung 1 erfüllt, Schrittweite ${m1}.`, nr: 117 }];
        for (let y = r1; ; y += m1) {
          const treffer = y === x;
          schritte.push({ text: `${y} mod ${m2} ist ${y % m2}${treffer ? " — Treffer." : ` — nicht ${r2}.`}` });
          if (treffer) break;
        }
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `x ≡ ${r1} (mod ${m1}), x ≡ ${r2} (mod ${m2}) — kleinstes positives x?`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Formel: x ist r₁ + m₁·((r₂ − r₁)·m₁⁻¹ mod m₂) — Rechnen statt Listen.</p>`,
          schritte,
        };
      },
      html: `<p>Simultane Kongruenzen: Vielfache des einen Moduls durchgehen, bis die zweite passt.</p>
        <p><b>Beispiel:</b> x ≡ 2 mod 3, x ≡ 3 mod 5 → x = 8.</p>
        <p><b>Sonderfall:</b> Eindeutig modulo m₁·m₂ (bei teilerfremden Moduln) — RSA-Entschlüsselung nutzt das.</p>`,
    },
    {
      nr: 118, titel: "CRT durch Auflisten", prio: 3,
      gen(stufe) {
        /* NACHT: ab Stufe 2 ohne 3 — sonst ist Position 4–6 mit m2 = 3
           unerreichbar (Endlosschleife); m1 = max bleibt, größere Liste kürzer. */
        const prim = mischen(stufe <= 1 ? [3, 5, 7] : [5, 7, 11]).slice(0, 2);
        const m1 = Math.max(...prim), m2 = Math.min(...prim);
        /* NACHT: Treffer an Stelle 2–3 / 3–4 / 4–6 der Liste. */
        let r1, r2, x, pos;
        do {
          r1 = ri(0, m1 - 1);
          r2 = ri(0, m2 - 1);
          x = r1;
          while (x % m2 !== r2) x += m1;
          pos = (x - r1) / m1 + 1;
        } while (pos < (stufe <= 1 ? 2 : stufe === 2 ? 3 : 4) || pos > (stufe <= 1 ? 3 : stufe === 2 ? 4 : 6));
        const liste = [];
        for (let y = r1; y <= x; y += m1) liste.push(y);
        const schritte = [{ text: `Kandidaten: ${r1} plus Vielfache von ${m1} — prüfen gegen mod ${m2}.`, nr: 118 }];
        for (const y of liste) {
          schritte.push({ text: `${y} mod ${m2} ist ${y % m2}${y === x ? " — Treffer." : ` — nicht ${r2}.`}` });
        }
        schritte.push({ text: `Ergebnis: ${x}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `x ≡ ${r1} (mod ${m1}), x ≡ ${r2} (mod ${m2}) — x? (auflisten)`,
          antwort: x,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Mit ${m1}·${m2} = ${m1 * m2} wiederholt sich alles — eindeutig darunter.</p>`,
          schritte,
        };
      },
      html: `<p>Kleine Moduln: Kandidatenliste aufschreiben und abhaken.</p>
        <p><b>Beispiel:</b> x ≡ 2 mod 3, x ≡ 3 mod 5 → 2, 5, 8 → 8.</p>
        <p><b>Sonderfall:</b> Größeren Modul zuerst listen — die Liste wird kürzer.</p>`,
    },
  ],
});
