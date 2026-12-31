"use strict";
/* Sicherheitsparameter und Größenordnungen (Station 15): Zweier- und
   Zehnerpotenzen koppeln, Bitlängen, Schlüsselraum, Aufwand, Union
   Bound. Paket 11 (AUFTRAG 352-364): Näherungen (2^10 ≈ 10^3) immer
   als solche nennen (≈, „ungefähr"), gefragt ist meist der EXPONENT;
   nur Vielfache von 10 bzw. 3 bei den Näherungen; schritte von Anfang
   an, eine kleine Rechnung je Schritt, höchstens 12. Blöcke: 239-246,
   dann 247-254, dann 255-258 mit Station 15. */

KRYPTO_KATS.push({
  id: "k13",
  titel: "13. Sicherheitsparameter",
  techniken: [
    {
      nr: 239, titel: "2^10 ≈ 10^3", prio: 3,
      gen(stufe) {
        /* Zweier- zur Zehnerpotenz: je 10 Zweierpotenzen ≈ 3
           Zehnerpotenzen. Nur Vielfache von 10 (AUFTRAG). */
        const n = stufe <= 1 ? wahle([10, 20, 30, 40]) : stufe === 2 ? wahle([50, 60, 70, 80]) : wahle([90, 100, 110, 120]);
        const e = (n / 10) * 3;
        const story = wahle([
          `2^${n} ≈ 10^? (Näherung: 2^10 ≈ 10^3) — gefragt ist die Hochzahl der Zehnerpotenz.`,
          `Ein Schlüsselraum hat die Größe 2^${n} — als Zehnerpotenz ungefähr wie groß? (Näherung: 2^10 ≈ 10^3, gefragt ist der Exponent)`,
        ]);
        const schritte = [
          { text: `${story} Merkregel: 2^10 ≈ 10^3 — je 10 Zweier-Stufen entsprechen 3 Zehner-Stufen.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${n} / 10 × 3 = ${(n / 10) * 3}.` });
        } else {
          schritte.push({ text: `${n} / 10 = ${n / 10}.` });
          schritte.push({ text: `${n / 10} × 3 = ${e}.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${n} = (2^10)^${n / 10} ≈ (10^3)^${n / 10} = 10^${e} (Näherung).`,
          html: `<p>Merkregel: 2^10 ≈ 10^3 (1024 gegenüber 1000 — knapp daneben).</p>
            <p><b>Beispiel:</b> 2^30 ≈ 10^9, denn 30 / 10 = 3 und 3 × 3 = 9.</p>
            <p><b>Sonderfall:</b> Die Regel stimmt nur für Vielfache von 10 —
            dazwischen erst auf ein Vielfaches runden (Technik 241).</p>`,
          schritte,
        };
      },
      html: `<p>2^10 ≈ 10^3 — je 10 Zweier-Stufen ≈ 3 Zehner-Stufen.</p>
        <p><b>Beispiel:</b> 2^30 ≈ 10^9 (1024^3 ≈ 10^9).</p>
        <p><b>Sonderfall:</b> Nur Vielfache von 10; die Näherung bleibt knapp
        über der echten Zehnerpotenz.</p>`,
    },
    {
      nr: 240, titel: "10^6 ≈ 2^20", prio: 3,
      gen(stufe) {
        /* Zehner- zur Zweierpotenz: je 3 Zehner-Stufen ≈ 10
           Zweier-Stufen. Nur durch 3 teilbare Exponenten (AUFTRAG). */
        const m = stufe <= 1 ? wahle([3, 6, 9, 12]) : stufe === 2 ? wahle([15, 18, 21, 24]) : wahle([27, 30, 33, 36]);
        const e = (m / 3) * 10;
        const story = wahle([
          `10^${m} ≈ 2^? (Näherung: 10^3 ≈ 2^10) — gefragt ist die Hochzahl der Zweierpotenz.`,
          `Eine Zahlung von 10^${m} Cent — als Zweierpotenz ungefähr wie groß? (Näherung: 10^3 ≈ 2^10, gefragt ist der Exponent)`,
        ]);
        const schritte = [
          { text: `${story} Merkregel: 10^3 ≈ 2^10 — je 3 Zehner-Stufen ≈ 10 Zweier-Stufen.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${m} / 3 × 10 = ${e}.` });
        } else {
          schritte.push({ text: `${m} / 3 = ${m / 3}.` });
          schritte.push({ text: `${m / 3} × 10 = ${e}.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 10^${m} = (10^3)^${m / 3} ≈ (2^10)^${m / 3} = 2^${e} (Näherung).`,
          html: `<p>Rückrichtung zur Merkregel 2^10 ≈ 10^3: 10^3 ≈ 2^10.</p>
            <p><b>Beispiel:</b> 10^6 ≈ 2^20, denn 6 / 3 = 2 und 2 × 10 = 20.</p>
            <p><b>Sonderfall:</b> Nur Exponenten, die durch 3 gehen —
            sonst erst abrunden, dann korrigieren (Technik 241).</p>`,
          schritte,
        };
      },
      html: `<p>10^3 ≈ 2^10 — je 3 Zehner-Stufen entsprechen 10 Zweier-Stufen.</p>
        <p><b>Beispiel:</b> 10^12 ≈ 2^40 (10^6 ≈ 2^20, doppelt: 2 × 20 = 40).</p>
        <p><b>Sonderfall:</b> Nur Exponenten, die durch 3 gehen.</p>`,
    },
    {
      nr: 241, titel: "Bitlänge abschätzen", prio: 3,
      gen(stufe) {
        /* Bitlänge = kleinstes k mit 2^k > n (2^(k−1) ≤ n < 2^k).
           sg1: exakt für kleine Zahlen. sg2/3: 10^m über die Merkregel,
           sg3 zusätzlich 5·10^9 und der Sonderfall 2^e selbst. */
        if (stufe <= 1) {
          const k = ri(3, 7);
          const n = ri(Math.pow(2, k - 1), Math.pow(2, k) - 1);
          const story = wahle([
            `Wie viele Bit braucht die Zahl ${n} (binär notiert)?`,
            `Die Zahl ${n} braucht als Binärzahl wie viele Stellen (Bit)?`,
          ]);
          return {
            frage: story,
            antwort: k,
            format: "int",
            weg: `${story} 2^${k - 1} = ${Math.pow(2, k - 1)} ≤ ${n} < ${Math.pow(2, k)} = 2^${k} → ${k} Bit.`,
            html: `<p>Bitlänge: die kleinste Zweierpotenz über der Zahl gibt die Stellenzahl.</p>
              <p><b>Beispiel:</b> 100 liegt zwischen 64 und 128 → 7 Bit.</p>
              <p><b>Sonderfall:</b> Eine Zweierpotenz selbst braucht eine Stelle mehr:
              2^6 = 64 braucht 7 Bit (Stellen 0 bis 6).</p>`,
            schritte: [
              { text: `${story} Zweierpotenzen: 2^${k - 1} = ${Math.pow(2, k - 1)}, 2^${k} = ${Math.pow(2, k)}.` },
              { text: `${n} liegt zwischen ${Math.pow(2, k - 1)} und ${Math.pow(2, k)} — die kleinste darüber: 2^${k}.` },
              { text: `Ergebnis: ${k}` },
            ],
          };
        }
        const m = stufe === 2 ? wahle([6, 9, 12, 15, 18]) : wahle([21, 24, 27, 30]);
        const forms = [
          { wert: Math.pow(10, m) > 9e15 ? null : Math.pow(10, m), text: `10^${m}`, e: (m / 3) * 10 },
        ];
        if (stufe >= 3) {
          if (m === 30) forms.push({ wert: 5e9, text: "5 · 10^9", e: 33 });
          forms.push({ wert: Math.pow(2, 40), text: "2^40", e: 41 });
        }
        const f = wahle(forms.length === 1 ? [forms[0]] : forms);
        const story = wahle([
          `Wie viele Bit braucht ungefähr die Zahl ${f.text}? (Näherung über 2^10 ≈ 10^3 erlaubt)`,
          `Die Zahl ${f.text} als Binärzahl — wie viele Stellen (Bit)?`,
        ]);
        const schritte = [
          { text: `${story} Merkregel: 10^3 ≈ 2^10 — je 3 Zehner-Stufen ≈ 10 Zweier-Stufen.` },
        ];
        if (f.e === 41) {
          schritte.push({ text: `2^40 zählt selbst als untere Grenze mit — Bit-Stellen 0 bis 40: 40 + 1 = 41.` });
        } else if (f.e === 33) {
          schritte.push({ text: `10^9 ≈ 2^30; 5 · 10^9 liegt zwischen 2^32 ≈ 4,3 · 10^9 und 2^33 ≈ 8,6 · 10^9 → 33 Bit.` });
        } else {
          schritte.push({ text: `${m} / 3 = ${m / 3}, ${m / 3} × 10 = ${f.e} — ungefähr 2^${f.e}.` });
        }        schritte.push({ text: `Ergebnis: ${f.e}` });
        const weg2 = f.text === "2^40"
          ? `2^40 selbst zählt als untere Grenze mit — Bit-Stellen 0 bis 40, also 40 + 1 = 41 Bit.`
          : `${f.text} ≈ 2^${f.e} → ${f.e} Bit (Näherung).`;
        return {
          frage: story,
          antwort: f.e,
          format: "int",
          weg: weg2,
          html: `<p>Bitlänge großer Zahlen über die Merkregel 10^3 ≈ 2^10.</p>
            <p><b>Beispiel:</b> 10^6 ≈ 2^20 → 20 Bit (exakt: 2^20 = 1048576 > 10^6).</p>
            <p><b>Sonderfall:</b> 2^40 selbst braucht 41 Bit — die Zweierpotenz zählt
            als untere Grenze mit (Stellen 0 bis 40).</p>`,
          schritte,
        };
      },
      html: `<p>Bitlänge: die kleinste Zweierpotenz über der Zahl.</p>
        <p><b>Beispiel:</b> 10^9 braucht 30 Bit (2^30 ≈ 10^9).</p>
        <p><b>Sonderfall:</b> Zweierpotenzen selbst brauchen eine Stelle mehr.</p>`,
    },
    {
      nr: 242, titel: "Schlüsselraum", prio: 3,
      gen(stufe) {
        /* 128 Bit → 2^128 Schlüssel; Hex-Alphabet (16 = 2^4):
           16^k = 2^(4k) — nur glatte Zahlen (AUFTRAG). Gefragt ist
           der Exponent. */
        const k = stufe <= 1 ? wahle([2, 3, 4, 5]) : stufe === 2 ? wahle([4, 5, 6, 7]) : wahle([8, 9, 10, 12, 14, 16]);
        const e = 4 * k;
        const story = wahle([
          `Ein Code besteht aus ${k} Hex-Zeichen (Alphabet: 16 Zeichen) — 16^${k} = 2^? Schlüssel (gefragt ist der Exponent).`,
          `Ein Schlüsselbund nutzt ${k} Stellen je 16 Zeichen — der Schlüsselraum ist 16^${k} = 2^? (gefragt ist die Hochzahl).`,
        ]);
        const schritte = [
          { text: `${story} 16 = 2^4 — jede Hex-Stelle trägt 4 Bit.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${k} × 4 = ${e}.` });
        } else {
          schritte.push({ text: `(2^4)^${k} = 2^${4 * k} — Hochzahlen multiplizieren: ${k} × 4 = ${e}.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 16^${k} = (2^4)^${k} = 2^${e}.`,
          html: `<p>Schlüsselraum = Alphabet^Stellen; mit 16 = 2^4 wird daraus eine Zweierpotenz.</p>
            <p><b>Beispiel:</b> 8 Stellen je 16 Zeichen: 16^8 = 2^32.</p>
            <p><b>Sonderfall:</b> 128 Bit → 2^128 Schlüssel — die Hochzahl IST die
            Bit-Angabe (Technik 243).</p>`,
          schritte,
        };
      },
      html: `<p>Schlüsselraum = Alphabet^Stellen.</p>
        <p><b>Beispiel:</b> 8 Hex-Stellen: 16^8 = 2^32 Schlüssel.</p>
        <p><b>Sonderfall:</b> Bit-Angabe und Zweierpotenz-Hochzahl sind dasselbe.</p>`,
    },
    {
      nr: 243, titel: "Arbeitsaufwand in Bits", prio: 3,
      gen(stufe) {
        /* 2^e Operationen ↔ e Bit Aufwand — die Hochzahl ist das
           Bit-Maß. sg3 mit einem Zusatz-Faktor 2^10. */
        const e = stufe <= 1 ? wahle([20, 30, 40, 50]) : stufe === 2 ? wahle([60, 70, 80, 90]) : wahle([100, 120, 128]);
        const zusatz = stufe >= 3 && Math.random() < 0.4;
        const ee = zusatz ? e + 10 : e;
        const story = zusatz
          ? wahle([
              `Ein Angriff probiert 2^${e} Schlüssel, je Schlüssel 2^10 Schritte — 2^${e} · 2^10 = 2^${ee} Operationen. Wie viele Bit Aufwand?`,
              `2^${e} Kandidaten, jeder mit 2^10 Tests geprüft — der Aufwand ist 2^${ee} Operationen. Wie viele Bit?`,
            ])
          : wahle([
              `Ein Angriff braucht 2^${e} Operationen — wie viele Bit Aufwand sind das?`,
              `Der Aufwand eines Suchlaufs ist 2^${e} Schritte — als Bit-Angabe?`,
            ]);
        const schritte = zusatz
          ? [
              { text: `${story} Hochzahlen addieren: ${e} + 10 = ${ee}.` },
              { text: `Ergebnis: ${ee}` },
            ]
          : [
              { text: `${story} Die Hochzahl der Zweierpotenz ist die Bit-Angabe: ${e} Bit.` },
              { text: `Ergebnis: ${e}` },
            ];
        return {
          frage: story,
          antwort: ee,
          format: "int",
          weg: `${story} 2^${ee} Operationen — die Hochzahl ${ee} ist die Bit-Angabe.`,
          html: `<p>Arbeitsaufwand wird in Bit gemessen: 2^40 Operationen entsprechen 40 Bit Aufwand.</p>
            <p><b>Beispiel:</b> 2^40 Operationen → 40 Bit Aufwand.</p>
            <p><b>Sonderfall:</b> Mehrere Faktoren: die Hochzahlen addieren sich
            (Technik 244).</p>`,
          schritte,
        };
      },
      html: `<p>2^60 Schritte sind 60 Bit Aufwand.</p>
        <p><b>Beispiel:</b> 2^60 Schritte → 60 Bit.</p>
        <p><b>Sonderfall:</b> Zusatzfaktoren addieren ihre Hochzahlen.</p>`,
    },
    {
      nr: 244, titel: "Exponentielle Faktoren kombinieren", prio: 3,
      gen(stufe) {
        /* 2^a · 2^b = 2^(a+b) — nur Zweierpotenzen (AUFTRAG);
           sg3 drei Faktoren bzw. eine Potenz einer Potenz. */
        const pool = stufe <= 1
          ? [[10, 20], [10, 30], [20, 20], [20, 30]]
          : stufe === 2
            ? [[20, 40], [30, 40], [20, 50], [40, 40], [10, 60]]
            : [[30, 50], [40, 50], [60, 60], [40, 80], [50, 70], [30, 90], [60, 70], [50, 80]];
        let f = wahle(pool);
        const tripel = stufe >= 3 && Math.random() < 0.4;
        const [a, b, c] = tripel ? [f[0], f[1], 30] : [f[0], f[1], 0];
        const e = tripel ? a + b + c : a + b;
        const story = tripel
          ? wahle([
              `2^${a} · 2^${b} · 2^${c} = 2^? — gefragt ist der Exponent.`,
              `Drei Faktoren 2^${a}, 2^${b}, 2^${c} werden multipliziert — die Hochzahl der Summe?`,
            ])
          : wahle([
              `2^${a} · 2^${b} = 2^? — gefragt ist der Exponent.`,
              `Zwei Schlüsselräume der Größe 2^${a} und 2^${b} kombinieren sich zum Produkt 2^? (gefragt ist die Hochzahl).`,
            ]);
        const schritte = [
          { text: `${story} Beim Malnehmen addieren sich die Hochzahlen: ${a} + ${b}${tripel ? ` + ${c}` : ""}.` },
        ];
        if (stufe <= 1 || tripel) {
          schritte.push({ text: `${a} + ${b}${tripel ? ` + ${c}` : ""} = ${e}.` });
        } else {
          schritte.push({ text: `${a} + ${b} = ${e}.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${a} · 2^${b}${tripel ? ` · 2^${c}` : ""} = 2^${e}.`,
          html: `<p>2^a · 2^b = 2^(a+b) — beim Malnehmen addieren sich die Hochzahlen.</p>
            <p><b>Beispiel:</b> 2^10 · 2^20 = 2^30.</p>
            <p><b>Sonderfall:</b> (2^10)^3 = 2^30 — auch beim Potenzieren
            multiplizieren sich die Hochzahlen (Technik 266).</p>`,
          schritte,
        };
      },
      html: `<p>2^a · 2^b = 2^(a+b).</p>
        <p><b>Beispiel:</b> 2^30 · 2^40 = 2^70.</p>
        <p><b>Sonderfall:</b> Drei Faktoren: alle drei Hochzahlen addieren.</p>`,
    },
    {
      nr: 245, titel: "Sicherheitsverlust", prio: 3,
      gen(stufe) {
        /* Nur 2^a statt 2^b Zustände — die Differenz der Hochzahlen
           ist der Bit-Verlust. Pools nach Größe gestaffelt (2-stellig
           → 3-stellig), damit die Leiter echt steigt; sg3 mit Probe. */
        const pool = stufe <= 1
          ? [[48, 64], [50, 80], [40, 56], [60, 88]]
          : stufe === 2
            ? [[70, 100], [80, 120], [64, 96], [90, 120], [72, 104]]
            : [[100, 128], [104, 128], [96, 128], [108, 128], [100, 120]];
        const [a, b] = wahle(pool);
        const v = b - a;
        const story = wahle([
          `Ein Generator liefert nur 2^${a} statt 2^${b} Zustände — wie viele Bit Sicherheit gehen verloren?`,
          `Der Schlüsselraum schrumpft von 2^${b} auf 2^${a} — Verlust in Bit?`,
        ]);
        const schritte = [
          { text: `${story} Differenz der Hochzahlen: ${b} − ${a}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${b} − ${a} = ${v}.` });
        } else if (stufe === 2) {
          schritte.push({ text: `${b} − ${a} = ${v} Bit.` });
        } else {
          schritte.push({ text: `${b} − ${a} = ${v} Bit.` });
          schritte.push({ text: `Probe: 2^${a} · 2^${v} = 2^${b} — Hochzahlen addiert, passt.` });
        }
        schritte.push({ text: `Ergebnis: ${v}` });
        return {
          frage: story,
          antwort: v,
          format: "int",
          weg: `${story} 2^${b} / 2^${a} = 2^${v} — ${v} Bit Verlust.`,
          html: `<p>Der Verlust ist die Differenz der Hochzahlen: 2^128 → 2^100 verliert 28 Bit.</p>
            <p><b>Beispiel:</b> Ein Faktor 2^10 entspricht 10 Bit Verlust.</p>
            <p><b>Sonderfall:</b> Der Verlust ist der Logarithmus des Schrumpf-Faktors
            (Technik 250).</p>`,
          schritte,
        };
      },
      html: `<p>Der Verlust ist die Differenz der Hochzahlen.</p>
        <p><b>Beispiel:</b> 2^128 → 2^96: 32 Bit weg.</p>
        <p><b>Sonderfall:</b> Ein Faktor 2^10 entspricht 10 Bit.</p>`,
    },
    {
      nr: 246, titel: "Union Bound", prio: 3,
      gen(stufe) {
        /* q Versuche gegen Zielraum n: Erfolg ≤ q/2^n = 2^(qe−n).
           Obere Schranke — dazuschreiben (AUFTRAG). Gefragt ist der
           Exponent (negativ). */
        const n = stufe <= 1 ? 128 : stufe === 2 ? wahle([100, 112, 128]) : wahle([112, 128, 160]);
        const qe = stufe <= 1 ? wahle([10, 16, 20, 30]) : stufe === 2 ? wahle([20, 30]) : wahle([30, 40]);
        const e = qe - n;
        const story = wahle([
          `2^${qe} Versuche gegen einen Zielraum der Größe 2^${n} — höchstens welche Erfolgswahrscheinlichkeit? (Union Bound, obere Schranke; gefragt ist der Exponent der Zweierpotenz, als Zahl)`,
          `Ein Angreifer unternimmt 2^${qe} Versuche auf 2^${n} Möglichkeiten — die obere Schranke für den Erfolg ist 2^? (Union Bound; gefragt ist der Exponent, als Zahl)`,
        ]);
        const schritte = [
          { text: `${story} Union Bound: die Wahrscheinlichkeiten der Versuche addieren sich — die Schranke ist 2^${qe} / 2^${n}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${qe} − ${n} = ${e}.` });
        } else {
          schritte.push({ text: `${qe} − ${n} = ${e} — die Schranke ist 2^${e}.` });
          if (stufe >= 3) {
            schritte.push({ text: `Herleitung: je Versuch 2^−${n}, zusammen q · 2^−${n} = 2^${qe} · 2^−${n} = 2^${e} — die Schranke gilt für alle Ziele gemeinsam (Union Bound).` });
          }
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${qe} / 2^${n} = 2^${e} (obere Schranke).`,
          html: `<p>Union Bound: q Versuche gegen 2^n Möglichkeiten schlagen insgesamt
            höchstens mit q/2^n an.</p>
            <p><b>Beispiel:</b> 2^20 Versuche, n = 128: höchstens 2^(−108).</p>
            <p><b>Sonderfall:</b> Das ist eine OBERE Schranke — der wahre Erfolg kann
            kleiner sein.</p>`,
          schritte,
        };
      },
      html: `<p>Union Bound: Erfolg ≤ q / Zielraum.</p>
        <p><b>Beispiel:</b> 2^20 gegen 2^128 → höchstens 2^(−108).</p>
        <p><b>Sonderfall:</b> Obere Schranke, keine Gleichung.</p>`,
    },
  ],
});
