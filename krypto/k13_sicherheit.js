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
            <p><b>Beispiel:</b> 2^30 = (2^10)^3 = 1024^3 = 1073741824 — gerundet rund 10^9; denn 30 / 10 = 3 und 3 × 3 = 9.</p>
            <p><b>Sonderfall:</b> Die Regel stimmt nur für Vielfache von 10 —
            dazwischen erst auf ein Vielfaches runden (Technik 241).</p>`,
          schritte,
        };
      },
      html: `<p>2^10 ≈ 10^3 — je 10 Zweier-Stufen ≈ 3 Zehner-Stufen.</p>
        <p><b>Beispiel:</b> 2^30 = (2^10)^3 = 1024^3 = 1073741824 — gerundet rund 10^9.</p>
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
            <p><b>Beispiel:</b> 10^6 = (10^3)^2 — gerundet rund 2^20; denn 6 / 3 = 2 und 2 × 10 = 20.</p>
            <p><b>Sonderfall:</b> Nur Exponenten, die durch 3 gehen —
            sonst erst abrunden, dann korrigieren (Technik 241).</p>`,
          schritte,
        };
      },
      html: `<p>10^3 ≈ 2^10 — je 3 Zehner-Stufen entsprechen 10 Zweier-Stufen.</p>
        <p><b>Beispiel:</b> 10^12 = (10^3)^4 — gerundet rund 2^40, denn 12 / 3 = 4 und 4 × 10 = 40.</p>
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
          schritte.push({ text: `2^40 zählt selbst als untere Grenze mit — die Bit-Stellen laufen von 0 bis 40, also 41 Stück.` });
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
          html: `<p>Schlüsselraum = Zeichen je Stelle hoch Stellenzahl; mit 16 = 2^4 wird daraus eine Zweierpotenz.</p>
            <p><b>Beispiel:</b> 8 Stellen je 16 Zeichen: 16^8 = 2^32.</p>
            <p><b>Sonderfall:</b> 128 Bit → 2^128 Schlüssel — die Hochzahl IST die
            Bit-Angabe (Technik 243).</p>`,
          schritte,
        };
      },
      html: `<p>Schlüsselraum = Zeichen je Stelle hoch Stellenzahl.</p>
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
          `Ein Angreifer unternimmt 2^${qe} Versuche auf 2^${n} Möglichkeiten — die obere Schranke für den Erfolg ist eine Zweierpotenz (Union Bound; gefragt ist ihre Hochzahl, als Zahl)`,
        ]);
        const schritte = [
          { text: `${story} Union Bound: die Wahrscheinlichkeiten der Versuche addieren sich — die Schranke ist 2^${qe} / 2^${n}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${qe} − ${n} = ${e}.` });
        } else {
          schritte.push({ text: `${qe} − ${n} = ${e} — die Schranke ist die Zweierpotenz mit der Hochzahl ${e}.` });
          if (stufe >= 3) {
            schritte.push({ text: `Herleitung: ein Versuch trifft mit 1/2^${n}, zusammen 2^${qe} Versuche mit 2^${qe} / 2^${n} — das ist die Zweierpotenz mit der Hochzahl ${e} (Union Bound).` });
          }
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${qe} / 2^${n} — die Schranke ist die Zweierpotenz mit der Hochzahl ${e} (obere Schranke).`,
          html: `<p>Union Bound: q Versuche gegen 2^n Möglichkeiten schlagen insgesamt
            höchstens mit q/2^n an.</p>
            <p><b>Beispiel:</b> 2^20 Versuche, n = 128: höchstens 1/2^108.</p>
            <p><b>Sonderfall:</b> Das ist eine OBERE Schranke — der wahre Erfolg kann
            kleiner sein.</p>`,
          schritte,
        };
      },
      html: `<p>Union Bound: die Erfolgswahrscheinlichkeit ist höchstens Versuche geteilt durch Zielraum-Größe.</p>
        <p><b>Beispiel:</b> 2^20 gegen 2^128 → höchstens 1/2^108.</p>
        <p><b>Sonderfall:</b> Obere Schranke, keine Gleichung.</p>`,
    },
    {
      nr: 247, titel: "Birthday-Sicherheit", prio: 3,
      gen(stufe) {
        /* n-Bit-Hash → Kollisionsaufwand ≈ 2^(n/2); nur gerade n
           (AUFTRAG). sg3 zusätzlich die Umkehrung (Aufwand → Bitzahl). */
        const pool = stufe <= 1
          ? [40, 60, 80, 100]
          : stufe === 2
            ? [120, 140, 160, 180]
            : [200, 220, 240, 260];
        const n = wahle(pool);
        const umkehr = stufe >= 3 && Math.random() < 0.4;
        const e = n / 2;
        const story = umkehr
          ? `Ein Angriff mit rund 2^${e} Rechnungen knackt die Kollisionssicherheit — wie viele Bit muss der Hash haben? (Birthday: Aufwand ≈ 2^(n/2), gefragt ist n)`
          : wahle([
              `Ein ${n}-Bit-Hash — der Kollisionsaufwand ist ungefähr 2^? (Birthday, gefragt ist der Exponent).`,
              `Wie teuer sind Kollisionen für einen ${n}-Bit-Hash ungefähr? (Birthday: 2^(n/2), gefragt ist der Exponent der Zweierpotenz)`,
            ]);
        const schritte = [
          { text: `${story} Birthday-Merkregel: der Aufwand wächst mit der Wurzel — Hochzahl ${umkehr ? "verdoppelt: 2 × " + e + " = " + n : "halbieren: " + n + " / 2 = " + e}.` },
          { text: `Ergebnis: ${umkehr ? n : e}` },
        ];
        return {
          frage: story,
          antwort: umkehr ? n : e,
          format: "int",
          weg: `${story} Birthday: Aufwand ≈ 2^${e} (Wurzel aus 2^${n}; Näherung).`,
          html: `<p>Birthday-Sicherheit: ein n-Bit-Hash kollidiert nach ungefähr
            2^(n/2) Versuchen — die Wurzel der Zweierpotenz.</p>
            <p><b>Beispiel:</b> 80 Bit → 2^40, denn 80 / 2 = 40.</p>
            <p><b>Sonderfall:</b> Umkehrung: Aufwand 2^40 heißt 80 Bit Hash —
            die Hochzahl verdoppelt sich.</p>`,
          schritte,
        };
      },
      html: `<p>Birthday: n-Bit-Hash → Kollisionsaufwand ≈ 2^(n/2).</p>
        <p><b>Beispiel:</b> 120 Bit → 2^60 (Wurzel: 120 / 2 = 60).</p>
        <p><b>Sonderfall:</b> Umkehrung: 2^60 Aufwand ↔ 120 Bit.</p>`,
    },
    {
      nr: 248, titel: "Quadratwurzel großer Zweierpotenzen", prio: 3,
      gen(stufe) {
        /* √(2^e) = 2^(e/2) — Hochzahl halbieren; nur gerade e
           (AUFTRAG). sg1 e ≤ 50, sg2 ≤ 110, sg3 bis 240. */
        const pool = stufe <= 1
          ? [20, 30, 40, 50]
          : stufe === 2
            ? [60, 80, 90, 110]
            : [140, 160, 200, 240];
        const e = wahle(pool);
        const h = e / 2;
        const story = wahle([
          `Die Wurzel aus 2^${e} — das Ergebnis als Zweierpotenz, gefragt ist der Exponent.`,
          `√(2^${e}) = 2^? (gefragt ist die Hochzahl des Ergebnisses)`,
        ]);
        const schritte = [
          { text: `${story} Wurzel heißt Hochzahl halbieren: ${e} / 2 = ${h}.` },
          { text: `Ergebnis: ${h}` },
        ];
        return {
          frage: story,
          antwort: h,
          format: "int",
          weg: `${story} Wurzel aus 2^${e} ist 2^${h}, denn 2^${h} · 2^${h} = 2^${e}.`,
          html: `<p>Die Wurzel aus 2^e halbiert die Hochzahl: √(2^e) = 2^(e/2).</p>
            <p><b>Beispiel:</b> √(2^60) = 2^30, denn 2^30 · 2^30 = 2^60.</p>
            <p><b>Sonderfall:</b> Nur gerade Hochzahlen — sonst erst aufrunden
            (Birthday nutzt dieselbe Wurzel, Technik 247).</p>`,
          schritte,
        };
      },
      html: `<p>√(2^e) = 2^(e/2) — Wurzel halbiert die Hochzahl.</p>
        <p><b>Beispiel:</b> √(2^140) = 2^70.</p>
        <p><b>Sonderfall:</b> Nur gerade Hochzahlen.</p>`,
    },
    {
      nr: 249, titel: "Logarithmus eines Produkts", prio: 3,
      gen(stufe) {
        /* log₂(2^a · 2^b) = a + b — nur Zweierpotenzen (AUFTRAG);
           sg3 zusätzlich drei Faktoren (fester Zusatz 20). */
        const pool = stufe <= 1
          ? [[10, 20], [20, 30], [10, 40], [30, 30]]
          : stufe === 2
            ? [[20, 50], [40, 40], [30, 60], [50, 50], [20, 70]]
            : [[40, 60], [50, 80], [60, 70], [40, 90], [80, 80], [70, 90], [50, 100], [60, 90]];
        let f = wahle(pool);
        const tripel = stufe >= 3 && Math.random() < 0.4;
        const c = 20;
        const e = tripel ? f[0] + f[1] + c : f[0] + f[1];
        const story = tripel
          ? wahle([
              `log₂(2^${f[0]} · 2^${f[1]} · 2^${c}) = ? (gefragt ist das Ergebnis des Logarithmus)`,
              `Drei Faktoren 2^${f[0]}, 2^${f[1]}, 2^${c} — log₂ des Produkts?`,
            ])
          : wahle([
              `log₂(2^${f[0]} · 2^${f[1]}) = ? (gefragt ist das Ergebnis des Logarithmus)`,
              `Der Logarithmus zur Basis 2 von 2^${f[0]} · 2^${f[1]}?`,
            ]);
        const schritte = [
          { text: `${story} Beim Malnehmen addieren sich die Hochzahlen: ${f[0]} + ${f[1]}${tripel ? ` + ${c}` : ""}.` },
        ];
        if (stufe <= 1 || tripel) {
          schritte.push({ text: `${f[0]} + ${f[1]}${tripel ? ` + ${c}` : ""} = ${e}.` });
        } else {
          schritte.push({ text: `${f[0]} + ${f[1]} = ${e}.` });
        }
        schritte.push({ text: `log₂(2^${e}) = ${e} — der Logarithmus holt die Hochzahl zurück.` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${f[0]} · 2^${f[1]}${tripel ? ` · 2^${c}` : ""} = 2^${e}, also log₂ = ${e}.`,
          html: `<p>log₂(2^a · 2^b) = a + b — der Logarithmus verwandelt
            Malnehmen in Addieren.</p>
            <p><b>Beispiel:</b> log₂(2^40 · 2^60) — die Exponenten addieren sich: 40 + 60 = 100.</p>
            <p><b>Sonderfall:</b> Drei Faktoren: alle drei Hochzahlen addieren
            (Technik 244).</p>`,
          schritte,
        };
      },
      html: `<p>log₂(2^a · 2^b) = a + b.</p>
        <p><b>Beispiel:</b> log₂(2^50 · 2^80) — die Exponenten addieren sich: 50 + 80 = 130.</p>
        <p><b>Sonderfall:</b> Drei Faktoren: alle addieren.</p>`,
    },
    {
      nr: 250, titel: "Logarithmus eines Quotienten", prio: 3,
      gen(stufe) {
        /* log₂(2^a / 2^b) = a − b mit a > b — nur Zweierpotenzen,
           glatte Differenzen (AUFTRAG). */
        const pool = stufe <= 1
          ? [[60, 20], [80, 30], [70, 10], [90, 30]]
          : stufe === 2
            ? [[100, 30], [120, 40], [110, 20], [90, 30], [100, 20]]
            : [[140, 30], [160, 40], [150, 20], [180, 60], [200, 80], [130, 10]];
        const [a, b] = wahle(pool);
        const e = a - b;
        const story = wahle([
          `log₂(2^${a} / 2^${b}) = ? (gefragt ist das Ergebnis des Logarithmus)`,
          `Der Logarithmus zur Basis 2 von 2^${a} geteilt durch 2^${b}?`,
        ]);
        const schritte = [
          { text: `${story} Beim Teilen subtrahieren sich die Hochzahlen: ${a} − ${b} = ${e}; der Quotient ist 2^${e}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `log₂(2^${e}) = ${e}.` });
        } else {
          schritte.push({ text: `log₂(2^${e}) = ${e} — der Logarithmus holt die Hochzahl zurück.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} 2^${a} / 2^${b} = 2^${e}, also log₂ = ${e}.`,
          html: `<p>log₂(2^a / 2^b) = a − b — der Logarithmus verwandelt
            Teilen in Subtrahieren.</p>
            <p><b>Beispiel:</b> log₂(2^140 / 2^30) — die Exponenten subtrahieren sich: 140 − 30 = 110.</p>
            <p><b>Sonderfall:</b> Negative Ergebnisse, wenn b größer ist —
            hier bleibt a über b (Technik 246 nutzt die Differenz).</p>`,
          schritte,
        };
      },
      html: `<p>log₂(2^a / 2^b) = a − b.</p>
        <p><b>Beispiel:</b> log₂(2^200 / 2^80) — die Exponenten subtrahieren sich: 200 − 80 = 120.</p>
        <p><b>Sonderfall:</b> Zähler-Hochzahl minus Nenner-Hochzahl.</p>`,
    },
    {
      nr: 251, titel: "Min-Entropie", prio: 3,
      gen(stufe) {
        /* −log₂(p_max) mit p_max = 1/2 bis 1/256 (AUFTRAG): Zweier-
           brüche → die Antwort ist der Nenner-Exponent. */
        const pool = stufe <= 1
          ? [2, 4, 8, 16]
          : stufe === 2
            ? [8, 16, 32, 64]
            : [64, 128, 256];
        const n = wahle(pool);
        const e = Math.round(Math.log2(n));
        const story = wahle([
          `Die häufigste Ausgabe eines Generators tritt mit Wahrscheinlichkeit 1/${n} auf — die Min-Entropie ist −log₂(p): wie viele Bit?`,
          `Maximalwahrscheinlichkeit 1/${n} — wie viele Bit Min-Entropie (−log₂ der größten Wahrscheinlichkeit)?`,
          `p_max = 1/${n} — die Min-Entropie −log₂(p_max) als Bitzahl?`,
        ]);
        const schritte = [
          { text: `${story} ${n} = 2^${e} — der Bruch 1/${n} hat den Logarithmus −${e}.` },
          { text: `−(−${e}) = ${e} — die Min-Entropie kehrt das Vorzeichen um.` },
          { text: `Ergebnis: ${e}` },
        ];
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} −log₂(1/${n}) = log₂(${n}) = ${e} Bit.`,
          html: `<p>Min-Entropie = −log₂(p_max) — die kleinste Bitzahl, die die
            häufigste Ausgabe noch verbaut.</p>
            <p><b>Beispiel:</b> p_max = 1/128 → 7 Bit, denn 128 = 2^7.</p>
            <p><b>Sonderfall:</b> p_max = 1/2 → nur 1 Bit — der Generator kann
            im ungünstigsten Fall Münze sein.</p>`,
          schritte,
        };
      },
      html: `<p>Min-Entropie: −log₂(p_max).</p>
        <p><b>Beispiel:</b> p_max = 1/256 → 8 Bit.</p>
        <p><b>Sonderfall:</b> p_max = 1/2 → 1 Bit (Münzfall).</p>`,
    },
    {
      nr: 252, titel: "Entropie gleichverteilter Werte", prio: 3,
      gen(stufe) {
        /* log₂(N) für N = 2^k gleichwahrscheinliche Ausgänge
           (AUFTRAG): die Antwort ist die Hochzahl. */
        const pool = stufe <= 1
          ? [256, 512, 1024, 2048]
          : stufe === 2
            ? [4096, 8192, 16384, 32768]
            : [65536, 131072, 262144, 524288];
        const n = wahle(pool);
        const e = Math.round(Math.log2(n));
        const story = wahle([
          `Ein Zufallsgenerator hat ${n} gleichwahrscheinliche Ausgänge — die Entropie ist log₂(N): wie viele Bit?`,
          `${n} Werte, alle gleich wahrscheinlich — die Entropie log₂(N) in Bit?`,
        ]);
        const schritte = [
          { text: `${story} ${n} = 2^${e} — der Logarithmus zur Basis 2 liest die Hochzahl ab.` },
          { text: `log₂(${n}) = ${e}.` },
          { text: `Ergebnis: ${e}` },
        ];
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: `${story} log₂(${n}) = ${e} Bit (Gleichverteilung).`,
          html: `<p>Gleichverteilung über N Werte: Entropie = log₂(N).</p>
            <p><b>Beispiel:</b> 4096 gleichwahrscheinliche Werte → 12 Bit,
            denn 4096 = 2^12.</p>
            <p><b>Sonderfall:</b> Das ist die Maximale Entropie — jede ungleiche
            Verteilung hat weniger (Technik 251/253).</p>`,
          schritte,
        };
      },
      html: `<p>Gleichverteilung über N Werte: Entropie = log₂(N).</p>
        <p><b>Beispiel:</b> 65536 Werte → 16 Bit.</p>
        <p><b>Sonderfall:</b> Maximale Entropie; Min-Entropie (T251) ist nie größer.</p>`,
    },
    {
      nr: 253, titel: "Shannon-Entropie", prio: 3,
      gen(stufe) {
        /* −Σ p log₂(p) mit p = 1/2, 1/4, 1/8 (AUFTRAG): Vertauschen
           von p und log₂ p macht jeden Term zu p · Exponent. Antworten
           glatt auf eine Dezimale (1 / 1,5 / 2 / 2,5 / 3). Die Frage
           listet die Wahrscheinlichkeiten KOMPAKT („zweimal 1/4“) —
           sonst würde die Stellenzahl der Aufgabe nur an der Länge der
           Wahrscheinlichkeitsliste hängen und die Stufen auseinander-
           fallen (Stufen 1 und 3 mehr als 25 % unterschieden). */
        const sets = stufe <= 1
          ? [["1/2 1/4 1/4", 1.5], ["1/4 1/4 1/4 1/4", 2], ["1/2 1/8 1/8 1/8 1/8", 2]]
          : stufe === 2
            ? [["1/2 1/8 1/8 1/8 1/8", 2], ["1/4 1/4 1/8 1/8 1/8 1/8", 2.5], ["1/4 1/4 1/4 1/4", 2]]
            : [["1/4 1/4 1/8 1/8 1/8 1/8", 2.5], ["1/8 1/8 1/8 1/8 1/8 1/8 1/8 1/8", 3], ["1/2 1/4 1/4", 1.5]];
        const [pListe, w] = wahle(sets);
        const teile = pListe.split(" ").map((x) => x.slice(2));
        const wort = { 2: "zwei", 4: "vier", 8: "acht" };
        const gruppen = new Map();
        for (const x of teile) gruppen.set(x, (gruppen.get(x) || 0) + 1);
        const liste = [...gruppen.entries()].map(([x, anzahl]) =>
          anzahl > 1 ? `${wort[anzahl]}mal 1/${x}` : `1/${x}`);
        const story = wahle([
          `Ein Quelltext-Modell gibt die Werte mit den Wahrscheinlichkeiten ${liste.join(", ")} aus — die Shannon-Entropie −Σ p log₂(p) als Kommazahl?`,
          `Shannon-Entropie für die Wahrscheinlichkeiten ${liste.join(", ")} — Ergebnis auf eine Dezimale?`,
          `Eine Quelle streut ihre Ausgaben über die Wahrscheinlichkeiten ${liste.join(", ")} — wie viele Bit Shannon-Entropie (−Σ p log₂(p))?`,
        ]);
        /* Terme je Wahrscheinlichkeit: 1/n → −(1/n) · e mit n = 2^e;
           Vielfache mit Zählerwort („2mal“), damit Σ nachvollziehbar ist. */
        const terme = [...gruppen.entries()].map(([x, anzahl]) => {
          const e = Math.round(Math.log2(+x));
          return `${anzahl > 1 ? anzahl + "mal " : ""}1/${x} · (−${e}) = −${dezi(1 / +x * e)}`;
        });
        const schritte = stufe <= 1
          ? [
              { text: `${story} Jeder Term: p · log₂(p) — der Logarithmus von 1/${teile[0]} ist −${Math.round(Math.log2(+teile[0]))}.` },
              { text: `Terme: ${terme.join(", ")}${gruppen.size === 1 ? " (alle gleich)" : ""}.` },
              { text: `Summe der Terme: −${dezi(w)} → Entropie −(−${dezi(w)}) = ${dezi(w)}; Ergebnis: ${dezi(w)}` },
            ]
          : [
              { text: `${story} Jeder Term: p · log₂(p) — der Logarithmus von 1/${teile[0]} ist −${Math.round(Math.log2(+teile[0]))}.` },
              { text: `Terme: ${terme.join(", ")}${gruppen.size === 1 ? " (alle gleich)" : ""}.` },
              { text: `Summe der Terme: −${dezi(w)} — die Entropie dreht das Vorzeichen: −(−${dezi(w)}) = ${dezi(w)}.` },
              { text: `Ergebnis: ${dezi(w)}` },
            ];
        return {
          frage: story,
          antwort: +w.toFixed(1),
          format: "dec",
          weg: `${story} −Σ p log₂(p) = ${dezi(w)} Bit.`,
          html: `<p>Shannon-Entropie: −Σ p log₂(p) — Mittelwert der Überraschung.</p>
            <p><b>Beispiel:</b> 1/2, 1/4, 1/4 → 0,5 + 0,5 + 0,5 = 1,5 Bit.</p>
            <p><b>Sonderfall:</b> Nur p = 1/2, 1/4, 1/8 — deren Logarithmen sind
            −1, −2, −3 (Merkwissen, Technik 251).</p>`,
          schritte,
        };
      },
      html: `<p>Shannon-Entropie: −Σ p log₂(p).</p>
        <p><b>Beispiel:</b> 1/8 achtmal → 3 Bit.</p>
        <p><b>Sonderfall:</b> p = 1/2, 1/4, 1/8 haben die Logarithmen −1, −2, −3.</p>`,
    },
    {
      nr: 254, titel: "Wissenschaftliche Notation", prio: 3,
      gen(stufe) {
        /* Zahl = a · 10^x mit 1 ≤ a < 10 — gefragt ist x (AUFTRAG).
           sg2/3 zusätzlich Produkte (a · 10^m) · (b · 10^k). */
        const pool = stufe <= 1
          ? [[45000, 4], [67000, 4], [8900, 3], [5200, 3]]
          : stufe === 2
            ? [[45000000, 7], [6700000, 6], [520000, 5], [3400000, 6]]
            : [[4500000000, 9], [67000000000, 10], [520000000, 8], [3400000000, 9]];
        const [zahl, x] = wahle(pool);
        const produkte = stufe <= 1 ? [] : stufe === 2
          ? [[[3, 4], [2, 5]], [[4, 3], [2, 4]]]
          : [[[4, 6], [2, 7]], [[3, 7], [3, 6]]];
        const prod = produkte.length && Math.random() < 0.4 ? wahle(produkte) : null;
        const mErg = prod ? prod[0][0] * prod[1][0] : null;
        const xErg = prod ? prod[0][1] + prod[1][1] : null;
        const story = prod
          ? wahle([
              `(${prod[0][0]} · 10^${prod[0][1]}) · (${prod[1][0]} · 10^${prod[1][1]}) — das Ergebnis als a · 10^x, gefragt ist x.`,
              `Mantissen ${prod[0][0]} und ${prod[1][0]}, Zehnerpotenzen 10^${prod[0][1]} und 10^${prod[1][1]} — die Hochzahl x des Produkts?`,
            ])
          : wahle([
              `Die Zahl ${zahl} als a · 10^x mit a zwischen 1 und 10 — gefragt ist x.`,
              `Wissenschaftliche Notation von ${zahl} — wie lautet die Hochzahl der Zehnerpotenz?`,
            ]);
        const schritte = prod
          ? [
              { text: `${story} Mantissen malnehmen: ${prod[0][0]} × ${prod[1][0]} = ${mErg}; Hochzahlen addieren: ${prod[0][1]} + ${prod[1][1]} = ${xErg}.` },
              { text: `Ergebnis: ${xErg}` },
            ]
          : [
              { text: `${story} ${zahl} hat ${String(zahl).length - 1} Stellen nach der ersten Ziffer — Komma um ${x} Stellen: ${zahl} = ${(zahl / Math.pow(10, x)).toFixed(1).replace(".", ",")} · 10^${x}.` },
              { text: `Ergebnis: ${x}` },
            ];
        return {
          frage: story,
          antwort: prod ? xErg : x,
          format: "int",
          weg: prod
            ? `${story} ${mErg} · 10^${xErg} — gefragt war die Hochzahl: ${xErg}.`
            : `${story} ${zahl} = ${(zahl / Math.pow(10, x)).toFixed(1).replace(".", ",")} · 10^${x}.`,
          html: `<p>Wissenschaftliche Notation: Zahl = a · 10^x mit 1 ≤ a < 10 —
            x zählt die Stellen vor dem Komma.</p>
            <p><b>Beispiel:</b> 4500 = 4,5 · 10^3.</p>
            <p><b>Sonderfall:</b> Produkte: Mantissen malnehmen, Hochzahlen
            addieren — Technik 244 mit Zehnerpotenzen.</p>`,
          schritte,
        };
      },
      html: `<p>Wissenschaftliche Notation: Zahl = a · 10^x, 1 ≤ a < 10.</p>
        <p><b>Beispiel:</b> 4500000000 = 4,5 · 10^9.</p>
        <p><b>Sonderfall:</b> Produkte: (3 · 10^4) · (2 · 10^5) = 6 · 10^9.</p>`,
    },
    {
      nr: 255, titel: "Dominante Terme erkennen", prio: 3,
      gen(stufe) {
        /* Welcher Term überwiegt für große n? Exponentiell schlägt immer
           polynomiell, auch mit Vorfaktor (AUFTRAG 255). Bei „für große n"
           steht immer dabei, dass es ums Wachstum geht. sg1 ohne Vorfaktor,
           sg2 mit Vorfaktor 1000000, sg3 mit 1000000000; Probe ab sg2.
           Pools je Stufe 12 Varianten (T4.1-Exemption, wie T239). */
        const k = stufe <= 1 ? wahle([3, 5]) : stufe === 2 ? wahle([10, 20]) : wahle([10, 50]);
        const vor = stufe <= 1 ? 0 : stufe === 2 ? 1000000 : 1000000000;
        const expFragt = Math.random() < 0.5;
        const poly = `${vor ? vor + " · " : ""}n^${k}`;
        const story = expFragt
          ? wahle([
              `Überwiegt für große n — beim Wachstum, nicht an einer festen Stelle — die Zweierpotenz 2^n gegenüber ${poly}?`,
              `Liegt für große n die Zweierpotenz 2^n vorn gegenüber ${poly}? (Es geht ums Wachstum.)`,
              `Welcher Term überwiegt für große n — 2^n oder ${poly}? Überwiegt die Zweierpotenz? (Wachstumsfrage)`,
            ])
          : wahle([
              `Überwiegt für große n — beim Wachstum, nicht an einer festen Stelle — der Polynomterm ${poly} gegenüber 2^n?`,
              `Liegt für große n der Polynomterm ${poly} vorn gegenüber 2^n? (Es geht ums Wachstum.)`,
              `Welcher Term überwiegt für große n — ${poly} oder 2^n? Überwiegt der Polynomterm? (Wachstumsfrage)`,
            ]);
        const schritte = [
          { text: `${story} Bei „für große n" zählt nur das Wachstum, nicht eine feste Stelle.` },
          expFragt
            ? { text: `2^n verdoppelt sich mit jedem Schritt — das überholt jede feste Potenz n^${k}${vor ? `, auch mit dem Vorfaktor ${vor}` : ""}.` }
            : { text: `n^${k} setzt nur ${k} feste Faktoren an${vor ? ` — auch mit dem Vorfaktor ${vor} bleibt es polynomiell` : ""} — 2^n verdoppelt dagegen unendlich oft.` },
        ];
        if (stufe >= 2) {
          schritte.push({ text: `Probe bei n = 1000 — 2^1000 mit der Merkregel rund 10^300, dagegen 1000^${k} = 10^${3 * k} — die Zweierpotenz liegt vorn.` });
        }
        schritte.push({ text: expFragt
          ? `Ergebnis: Ja — exponentiell wächst schneller als polynomiell.`
          : `Ergebnis: Nein — für große n überwiegt die Zweierpotenz.` });
        return {
          frage: story,
          antwort: expFragt,
          format: "bool",
          weg: `${story} Für große n überwiegt 2^n — exponentiell wächst schneller als jedes feste n^${k}${vor ? `, auch mit dem Vorfaktor ${vor}` : ""}.`,
          html: `<p>Dominante Terme: für große n überwiegt der exponentielle Term —
            2^n schlägt jedes feste n^k, auch mit Vorfaktor.</p>
            <p><b>Beispiel:</b> 2^n gegen n^3 — bei n = 10 liegt 2^10 = 1024 vorn
            gegen 10^3 = 1000, und der Vorsprung wächst mit jedem n.</p>
            <p><b>Sonderfall:</b> 1000000 · n^10 bleibt polynomiell — der
            Vorfaktor verschiebt nur, wo die Zweierpotenz überholt.</p>`,
          schritte,
        };
      },
      html: `<p>Dominante Terme: exponentiell schlägt polynomiell — für große n überwiegt 2^n gegen jedes feste n^k.</p>
        <p><b>Beispiel:</b> bei n = 20 liegt 2^20 = 1048576 gegen 20^3 = 8000 weit vorn.</p>
        <p><b>Sonderfall:</b> „Für große n" meint das Wachstum, nicht eine feste Stelle — bei kleinen n kann n^3 noch vorn liegen.</p>`,
    },
    {
      nr: 256, titel: "Polynomiell gegen exponentiell an einer Stelle", prio: 3,
      gen(stufe) {
        /* Vergleich an einer FESTEN Stelle (AUFTRAG 256): n^3 gegen 2^n
           ausrechnen. Die Wende liegt bei n = 10 (1024 gegen 1000) — sg1
           vergleicht direkt (2^8/2^9/2^10 aus der Tabelle), sg2/3 bauen
           2^n über den Anker 2^10 auf, sg3 mit Zwischenstand extra. */
        const n = stufe <= 1 ? wahle([8, 9, 10]) : stufe === 2 ? wahle([12, 20]) : wahle([16, 20, 24]);
        const zweierVorn = Math.random() < 0.5;
        const story = zweierVorn
          ? wahle([
              `Vergleich an der festen Stelle n = ${n} — liegt 2^n vorn gegenüber n^3? Rechne beide Terme aus.`,
              `Bei n = ${n} — liegt die Zweierpotenz 2^n vorn, wenn man den Polynomterm n^3 dagegen hält? Beide Terme ausrechnen.`,
            ])
          : wahle([
              `Vergleich an der festen Stelle n = ${n} — liegt n^3 vorn gegenüber 2^n? Rechne beide Terme aus.`,
              `Bei n = ${n} — liegt der Polynomterm n^3 vorn, wenn man die Zweierpotenz 2^n dagegen hält? Beide Terme ausrechnen.`,
            ]);
        const pot = Math.pow(n, 3), zwei = Math.pow(2, n);
        const ja = (zwei > pot) === zweierVorn;
        const schritte = [
          { text: `${story} Beide Terme ausrechnen:` },
          { text: `Der Polynomterm: ${n}^3 = ${pot}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `Die Zweierpotenz: 2^${n} = ${zwei}.` });
          schritte.push({ text: `${Math.max(pot, zwei)} gegen ${Math.min(pot, zwei)}. Ergebnis: ${ja ? "Ja" : "Nein"} — ${zwei > pot ? "die Zweierpotenz" : "der Polynomterm n^3"} liegt vorn.` });
        } else {
          const rest = n - 10;
          schritte.push({ text: `Die Zweierpotenz über den Anker: 2^${n} = 2^10 · 2^${rest} = 1024 · ${Math.pow(2, rest)} = ${zwei}.` });
          if (stufe >= 3) {
            schritte.push({ text: `Zwischenstand: der Polynomterm liegt bei ${pot}, die Zweierpotenz bei ${zwei}.` });
          }
          schritte.push({ text: `${Math.max(pot, zwei)} gegen ${Math.min(pot, zwei)} — vorn liegt ${zwei > pot ? "die Zweierpotenz" : "der Polynomterm n^3"}.` });
          schritte.push({ text: `Ergebnis: ${ja ? "Ja" : "Nein"} — ${zwei > pot ? `2^${n} liegt vorn` : `n^3 liegt bei n = ${n} noch vorn`}.` });
        }
        return {
          frage: story,
          antwort: ja,
          format: "bool",
          weg: `${story} ${n}^3 = ${pot} gegen 2^${n} = ${zwei} — vorn liegt ${zwei > pot ? `die Zweierpotenz 2^${n}` : `der Polynomterm n^3`}.`,
          html: `<p>Fester Vergleich: beide Terme an einer Stelle n ausrechnen —
            die Wende liegt bei n = 10.</p>
            <p><b>Beispiel:</b> bei n = 10 liegt 10^3 = 1000 gegen 2^10 = 1024 —
            die Zweierpotenz vorn.</p>
            <p><b>Sonderfall:</b> bei n = 8 liegt n^3 = 512 gegen 2^8 = 256 noch
            vorn — erst ab n = 10 gewinnt 2^n.</p>`,
          schritte,
        };
      },
      html: `<p>Polynomiell gegen exponentiell an einer festen Stelle: beide Terme ausrechnen und vergleichen.</p>
        <p><b>Beispiel:</b> bei n = 12 liegt 12^3 = 1728 gegen 2^12 = 4096 — die Zweierpotenz mehr als doppelt so hoch.</p>
        <p><b>Sonderfall:</b> die Wende liegt bei n = 10 (1000 gegen 1024).</p>`,
    },
    {
      nr: 257, titel: "Vernachlässigbare Funktionen", prio: 3,
      gen(stufe) {
        /* Ja/Nein (AUFTRAG 257): Ja = exponentiell fallend (auch mit
           Polynomfaktor oder Wurzel-Hochzahl), Nein = polynomiell oder
           konstant. Der Grund steht im letzten Schritt. sg1 zwei Fälle,
           sg2 vier, sg3 alle sechs; sg2/3 mit Probe, sg3 mit Anwendung. */
        const typen = stufe <= 1 ? ["zwei", "zehn"]
          : stufe === 2 ? ["zwei", "prod", "log"]
          : ["zwei", "prod", "wurzel", "log", "zehn", "konst"];
        const typ = wahle(typen);
        const vorlagen = {
          zwei: [
            `Ist die Funktion 1/2^n vernachlässigbar?`,
            `Vernachlässigbar oder nicht: die Funktion 1/2^n?`,
            `Die Funktion 1/2^n — fällt sie für große n unter jeden polynomiellen Bruch?`,
            `Kryptographie-Prüfung: ist die Funktion 1/2^n vernachlässigbar?`,
          ],
          prod: [
            `Ist die Funktion n^5 · 1/2^n vernachlässigbar?`,
            `Vernachlässigbar oder nicht: n^5 · 1/2^n?`,
            `Die Funktion n^5 · 1/2^n — vernachlässigbar, ja oder nein?`,
            `Kryptographie-Prüfung: ist n^5 · 1/2^n vernachlässigbar?`,
          ],
          wurzel: [
            `Ist die Funktion mit dem Nenner 2 hoch die Wurzel aus n vernachlässigbar?`,
            `Vernachlässigbar oder nicht: der Bruch mit dem Nenner 2 hoch die Wurzel aus n?`,
            `Der Nenner wächst wie 2 hoch die Wurzel aus n — ist der Bruch vernachlässigbar?`,
            `Kryptographie-Prüfung: der Bruch mit dem Nenner 2 hoch die Wurzel aus n — vernachlässigbar?`,
          ],
          log: [
            `Ist die Funktion 1/n vernachlässigbar?`,
            `Vernachlässigbar oder nicht: die Funktion 1/n?`,
            `Die Funktion 1/n — fällt sie für große n unter jeden exponentiellen Bruch?`,
            `Kryptographie-Prüfung: ist die Funktion 1/n vernachlässigbar?`,
          ],
          zehn: [
            `Ist die Funktion 1/n^10 vernachlässigbar?`,
            `Vernachlässigbar oder nicht: die Funktion 1/n^10?`,
            `Die Funktion 1/n^10 — fällt sie für große n unter jeden exponentiellen Bruch?`,
            `Kryptographie-Prüfung: ist 1/n^10 vernachlässigbar?`,
          ],
          konst: [
            `Ist die Funktion 0,001 vernachlässigbar?`,
            `Vernachlässigbar oder nicht: die Funktion 0,001?`,
            `Die Funktion 0,001 — fällt sie für große n überhaupt?`,
            `Kryptographie-Prüfung: ist die Funktion 0,001 vernachlässigbar?`,
          ],
        };
        /* sg3 nutzt je Fall 2 Vorlagen — Pool 12 (T4.1-Exemption, wie T239). */
        const story = wahle(stufe >= 3 ? vorlagen[typ].slice(0, 2) : vorlagen[typ]);
        const kern = {
          zwei: {
            ja: true,
            s1: `Der Nenner 2^n wächst exponentiell — er überholt jedes feste Polynom.`,
            s2: `Daher fällt 1/2^n für große n unter jeden Bruch 1/p(n).`,
            probe: `Probe: bei n = 100 liegt der Bruch mit der Merkregel bei rund 1/10^30 — winzig.`,
            anw: `Anwendung: q = 2^80 Abfragen gegen einen n-Bit-Zielraum enden mit vernachlässigbarer Erfolgswahrscheinlichkeit (Technik 246).`,
            erg: `Ergebnis: Ja — exponentiell fallen ist vernachlässigbar.`,
          },
          prod: {
            ja: true,
            s1: `Der Polynomfaktor n^5 wächst — aber viel langsamer, als 2^n wächst.`,
            s2: `Die Zweierpotenz dominiert: n^5 · 1/2^n fällt exponentiell.`,
            probe: `Probe bei n = 100 — 100^5 = 10^10, dagegen 2^100 mit der Merkregel rund 10^30 — der Bruch liegt bei rund 1/10^20 — winzig.`,
            anw: `Anwendung: ein fester Polynomfaktor ändert die Vernachlässigbarkeit nicht — n^5 · 1/2^n fällt wie 1/2^n exponentiell.`,
            erg: `Ergebnis: Ja — der exponentielle Anteil überwiegt (Technik 255).`,
          },
          wurzel: {
            ja: true,
            s1: `Der Exponent ist die Wurzel aus n — er wächst langsamer als n, aber ohne jede Grenze.`,
            s2: `Irgendwann überholt 2 hoch die Wurzel aus n jede feste Potenz — der Bruch fällt unter jeden polynomiellen Bruch.`,
            probe: `Probe: bei n = 10000 ist die Wurzel aus n gleich 100 — der Bruch liegt bei 1/2^100, mit der Merkregel rund 1/10^30 — winzig.`,
            anw: `Anwendung: entscheidend ist, unter welchen polynomiellen Brüchen der Wert fällt — auch eine langsam wachsende Hochzahl schafft das, solange sie ohne Grenze wächst.`,
            erg: `Ergebnis: Ja — auch diese Funktion ist vernachlässigbar.`,
          },
          log: {
            ja: false,
            s1: `Die Zweierpotenz-Schreibweise: der Nenner ist 2 hoch log₂(n) — und diese Zweierpotenz ist wieder n.`,
            s2: `Der Bruch ist also nur 1/n — polynomiell, nicht exponentiell.`,
            probe: `Probe: bei n = 1024 ist log₂(1024) = 10, der Nenner also 2^10 = 1024 — der Bruch bleibt 1/n.`,
            anw: `Anwendung: die Hochzahl log₂(n) wächst zu langsam — die Zweierpotenz entfaltet keine exponentielle Kraft.`,
            erg: `Ergebnis: Nein — 1/n fällt zu langsam für Vernachlässigbarkeit.`,
          },
          zehn: {
            ja: false,
            s1: `Der Nenner n^10 wächst nur polynomiell.`,
            s2: `Exponentiell fallende Brüche überholen ihn für große n — polynomiell fallen ist nicht vernachlässigbar.`,
            probe: `Probe: bei n = 100 liegt der Bruch bei 1/10^20 — klein, aber 1/2^n liegt mit der Merkregel bei rund 1/10^30 und fällt weiter.`,
            anw: `Anwendung: eine feste Hochzahl wie 10 reicht nie — die Sicherheit braucht einen Nenner, der mit n wächst.`,
            erg: `Ergebnis: Nein — nur exponentielles Fallen zählt.`,
          },
          konst: {
            ja: false,
            s1: `0,001 ist ein fester Wert — er fällt gar nicht.`,
            s2: `Vernachlässigbar heißt: fällt für große n unter jeden polynomiellen Bruch — ein fester Wert bleibt, wo er ist.`,
            probe: `Probe: auch 0,000001 wäre nicht vernachlässigbar — der Startwert spielt keine Rolle.`,
            anw: `Anwendung: ein fester Restfehler bleibt sichtbar, egal wie groß n wird.`,
            erg: `Ergebnis: Nein — ohne Fallen keine Vernachlässigbarkeit.`,
          },
        }[typ];
        const schritte = [
          { text: `${story} ${kern.s1}` },
          { text: kern.s2 },
        ];
        if (stufe >= 2) schritte.push({ text: kern.probe });
        if (stufe >= 3) schritte.push({ text: kern.anw });
        schritte.push({ text: kern.erg });
        return {
          frage: story,
          antwort: kern.ja,
          format: "bool",
          weg: {
            zwei: `${story} Der Nenner 2^n wächst exponentiell — 1/2^n fällt unter jeden polynomiellen Bruch: Ja.`,
            prod: `${story} n^5 · 1/2^n fällt exponentiell — die Zweierpotenz überwiegt: Ja.`,
            wurzel: `${story} Die Hochzahl wächst wie die Wurzel aus n — der Wert fällt unter jeden polynomiellen Bruch: Ja.`,
            log: `${story} 2 hoch log₂(n) ist wieder n — der Bruch ist 1/n: Nein.`,
            zehn: `${story} n^10 wächst nur polynomiell: Nein.`,
            konst: `${story} 0,001 fällt gar nicht: Nein.`,
          }[typ],
          html: `<p>Vernachlässigbar = der Wert fällt unter jeden polynomiellen
            Bruch — exponentielle Nenner schaffen das, auch eine langsam
            wachsende Hochzahl wie die Wurzel aus n.</p>
            <p><b>Beispiel:</b> 1/2^n fällt exponentiell — Ja; 1/n^10 fällt nur
            polynomiell — Nein.</p>
            <p><b>Sonderfall:</b> n^5 · 1/2^n bleibt vernachlässigbar — die
            Zweierpotenz überwiegt (Technik 255).</p>`,
          schritte,
        };
      },
      html: `<p>Vernachlässigbare Funktionen: exponentiell fallen heißt vernachlässigbar, polynomiell oder konstant fällt nicht.</p>
        <p><b>Beispiel:</b> 1/2^100 ist mit der Merkregel rund 1/10^30 — winzig; 0,001 dagegen bleibt ein fester Wert.</p>
        <p><b>Sonderfall:</b> 1/n sieht wie ein Zweierpotenz-Bruch aus (Hochzahl log₂(n)), fällt aber nur wie 1/n — Nein.</p>`,
    },
    {
      nr: 258, titel: "Sicherheitsvorteile addieren", prio: 3,
      gen(stufe) {
        /* Vorteile addieren als obere Schranke (AUFTRAG 258): k gleiche
           Vorteile von je 1/2^b senken die Hochzahl um log₂(k); Hybrid:
           2^s Schritte senken um s (Union Bound, Technik 246). Gefragt ist
           die Hochzahl der Gesamtschranke (als Zahl). sg1 doppelt, sg2
           doppelt/vier, sg3 acht/sechzehn/hybrid — Stufe 9 nur hybrid
           (schwerste Form), damit die Drittel echt steigen (T4.1). */
        const formen = stufe <= 1 ? ["doppelt"] : stufe === 2 ? ["doppelt", "vier"] : stufe >= 9 ? ["hybrid"] : ["acht", "sechzehn", "hybrid"];
        const form = wahle(formen);
        const b = stufe <= 1 ? wahle([40, 50, 60, 80]) : stufe === 2 ? wahle([60, 80, 100]) : wahle([60, 80, 100, 128]);
        const s = wahle([10, 20]);
        const wort = { doppelt: "Zwei", vier: "Vier", acht: "Acht", sechzehn: "Sechzehn" }[form];
        const klein = { doppelt: "zwei", vier: "vier", acht: "acht", sechzehn: "sechzehn" }[form];
        const logk = { doppelt: 1, vier: 2, acht: 3, sechzehn: 4 }[form];
        const e = form === "hybrid" ? b - s : b - logk;
        const story = form === "hybrid"
          ? wahle([
              `Ein Angriff mit 2^${s} Schritten, jeder Schritt trifft mit 1/2^${b} — die obere Schranke für den Gesamterfolg (Union Bound) ist eine Zweierpotenz; gefragt ist ihre Hochzahl (als Zahl).`,
              `2^${s} Versuche, jeder mit Erfolgswahrscheinlichkeit 1/2^${b} — die Summe als obere Schranke ist eine Zweierpotenz (Union Bound); gefragt ist die Hochzahl.`,
            ])
          : wahle([
              `${wort} gleiche Vorteile, jeder 1/2^${b} — die obere Schranke für den Gesamterfolg ist eine Zweierpotenz; gefragt ist ihre Hochzahl (als Zahl).`,
              `Ein Angriff bündelt ${klein} gleiche Vorteile von je 1/2^${b} — zusammengefasst als obere Schranke eine Zweierpotenz; gefragt ist die Hochzahl.`,
            ]);
        const fak = logk === 1 ? 2 : logk === 2 ? 4 : logk === 3 ? 8 : 16;
        const schritte = form === "hybrid"
          ? [
              { text: `${story} Union Bound (Technik 246): die Einzelwahrscheinlichkeiten kommen zusammen — 2^${s} · 1/2^${b}.` },
              { text: `Die Hochzahl: ${b} − ${s} = ${e} — die Schranke liegt bei 1/2^${e}.` },
              { text: `Ergebnis: ${e}` },
            ]
          : [
              { text: logk === 1
                ? `${story} Zusammenzählen heißt Verdoppeln: 1/2^${b} + 1/2^${b} = 2 · 1/2^${b}.`
                : `${story} ${wort} gleiche Brüche heißen ${fak} · 1/2^${b}.` },
              { text: logk === 1
                ? `Ein Verdoppeln senkt die Hochzahl: ${b} − 1 = ${e}.`
                : `${wort} = 2^${logk} — ${logk} Verdopplungen senken die Hochzahl: ${b} − ${logk} = ${e}.` },
              { text: `Ergebnis: ${e}` },
            ];
        return {
          frage: story,
          antwort: e,
          format: "int",
          weg: form === "hybrid"
            ? `${story} 2^${s} · 1/2^${b} — die Schranke liegt bei 1/2^${e} (obere Schranke).`
            : `${story} ${fak} · 1/2^${b} = 1/2^${e} — die Hochzahl ${e}.`,
          html: `<p>Vorteile addieren heißt: Hochzahlen abziehen — k gleiche Vorteile
            von je 1/2^b senken die Hochzahl um log₂(k).</p>
            <p><b>Beispiel:</b> 1/2^40 + 1/2^40 = 2 · 1/2^40 = 1/2^39 — ein
            Vorteil dazugeschenkt.</p>
            <p><b>Sonderfall:</b> Hybrid: 2^10 Schritte von je 1/2^40 zusammen
            ergeben (Union Bound, Technik 246) die Schranke 1/2^30.</p>`,
          schritte,
        };
      },
      html: `<p>Sicherheitsvorteile addieren als obere Schranke: gleiche Vorteile senken die Hochzahl um log₂(k), Hybrid-Angriffe um die Schritt-Hochzahl.</p>
        <p><b>Beispiel:</b> vier gleiche Vorteile von je 1/2^80 — zusammen 4 · 1/2^80 = 1/2^78.</p>
        <p><b>Sonderfall:</b> 2^20 Abfragen von je 1/2^128 — zusammen (Union Bound) 1/2^108.</p>`,
    },
  ],
});
