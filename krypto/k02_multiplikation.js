"use strict";

/* Kategorie 2: Multiplikation (Techniken 15–32) */

KRYPTO_KATS.push({
  id: "k02",
  titel: "2. Multiplikation",
  techniken: [
    {
      nr: 15, titel: "Distributivgesetz", prio: 3,
      gen(stufe) {
        /* B2: jeder Produkt-Schritt nur kleines Einmaleins/Nullen — m
           bleibt 3–9 (×10-Aufgaben braucht niemand zu zerlegen); bei
           zweistelligem z wird z*10 in Hunderter/Zehner zerlegt
           (540 × 8 → 500 + 40). */
        const z = stufe <= 1 ? ri(2, 4) : stufe === 2 ? ri(2, 9) : ri(10, 99);
        const e = ri(1, 9);
        const t = z * 10 + e;
        const m = ri(3, 9);
        const gross = z * 10;
        const teileG = z <= 9 ? [gross] : blockeVon(gross);
        const produkte = teileG.map((p) => p * m);
        const zw = produkte.reduce((x, y) => x + y, 0);
        const schritte = [
          { text: `${t} zerlegen: ${gross} + ${e}.`, nr: 15 },
        ];
        if (teileG.length === 1) {
          schritte.push({ text: `${gross} × ${m} = ${zw}` });
        } else {
          schritte.push({ text: `${gross} zerlegen: ${teileG.join(" + ")}, ${teileG.length === 2 ? "beide" : "alle"} mit ${m} multiplizieren.` });
          teileG.forEach((p, i) => schritte.push({ text: `${p} × ${m} = ${produkte[i]}` }));
          schritte.push(schrittUebertragAdd({ text: `${produkte[0]} + ${zw - produkte[0]} = ${zw}` }, produkte[0], zw - produkte[0]));
        }
        schritte.push({ text: `${e} × ${m} = ${e * m}` });
        schritte.push(schrittUebertragAdd({ text: `${zw} + ${e * m} = ${t * m}` }, zw, e * m));
        schritte.push({ text: `Ergebnis: ${t * m}` });
        const wegLinks = teileG.length === 1
          ? `${gross} × ${m}`
          : `(${teileG.join(" + ")}) × ${m}`;
        return {
          frage: `${t} × ${m}`,
          antwort: t * m,
          format: "int",
          weg: `${t} × ${m} = ${wegLinks} + ${e} × ${m} = ${zw} + ${e * m} = ${t * m}`,
          html: `<p>Zerlege ${t} = ${gross} + ${e}` +
            (teileG.length > 1 ? ` (${gross} = ${teileG.join(" + ")})` : "") +
            ` und multipliziere beide Teile mit ${m}: ${zw} + ${e * m} = ${t * m}.</p>
            <p><b>Warum:</b> a · (b + c) = a·b + a·c — hier nutzt du es von rechts nach links.</p>`,
          schritte,
        };
      },
      html: `<p>Zweistellige Zahl in Zehner und Einer zerlegen, beide Teile einzeln multiplizieren, addieren.</p>
        <p><b>Beispiel:</b> 17 × 6 = 10 × 6 + 7 × 6 = 60 + 42 = 102.</p>
        <p><b>Sonderfall:</b> Das ist die Grundtechnik — fast alle anderen (×9, ×11, Ausgleich) sind Spezialfälle davon.</p>`,
    },
    {
      nr: 16, titel: "Multiplikation durch Ausgleich", prio: 3,
      gen(stufe) {
        /* B3: höchstens 4 von der runden Zahl entfernt. B2: beide
           Faktoren kanonisch (Einmaleins/Zehner), damit „rund × b" und
           „d × b" erlaubte Schritte sind; die Differenz zerlegen. */
        const d = ri(1, 4);
        const rund = stufe <= 2 ? ri(2, 9) * 10 : ri(1, 9) * 100;
        const a = rund - d;
        const b = stufe === 1 ? ri(3, 9) : stufe === 2 ? ri(6, 10) : ri(2, 9) * 10;
        return {
          frage: `${a} × ${b}`,
          antwort: a * b,
          format: "int",
          weg: `${a} × ${b} = ${rund} × ${b} − ${d} × ${b} = ${rund * b} − ${d * b} = ${a * b}`,
          html: `<p>${a} liegt ${d} unter der ${rund}: ${a} × ${b} = (${rund} − ${d}) × ${b} =
            ${rund * b} − ${d * b} = ${a * b}.</p>
            <p><b>Sonderfall:</b> Auch nach oben: 43 × 5 = (40 + 3) × 5 — der Ausgleich geht immer zur nächsten runden Zahl.</p>`,
          schritte: [
            { text: `${a} ist nah an ${rund}: rechne mit ${rund}, das ist ${d} zu viel.`, nr: 16 },
            { text: `${rund} × ${b} = ${rund * b}` },
            { text: `${d} × ${b} = ${d * b}` },
            ...schrittSubBlocke(rund * b, d * b),
            { text: `Ergebnis: ${a * b}` },
          ],
        };
      },
      html: `<p>Krummen Faktor zur runden Zahl verschieben, zu viel gerechtes abziehen.</p>
        <p><b>Beispiel:</b> 19 × 5 = 20 × 5 − 1 × 5 = 100 − 5 = 95.</p>
        <p><b>Sonderfall:</b> Genau Technik 1, nur für Produkte — bei Faktoren nahe 10, 20, 50, 100 besonders wirkungsvoll.</p>`,
    },
    {
      nr: 17, titel: "Verdoppeln", prio: 3,
      gen(stufe) {
        const a = stufe <= 1 ? ri(11, 89) : stufe === 2 ? ri(101, 899) : ri(111, 999);
        const k = stufe <= 2 ? 2 : 4;
        const mal = k === 2 ? "2" : "4";
        return {
          frage: `${a} × ${mal}`,
          antwort: a * k,
          format: "int",
          weg: k === 2
            ? `${a} × 2 = ${a} + ${a} = ${2 * a}`
            : `${a} × 4 = doppelt verdoppeln: ${2 * a}, dann ${4 * a}`,
          html: k === 2
            ? `<p>Verdoppeln heißt addieren: ${a} + ${a} = ${2 * a}.</p>`
            : `<p>×4 = zweimal verdoppeln: ${a} → ${2 * a} → ${4 * a}.</p>
               <p><b>Sonderfall:</b> Jede Zweierpotenz entsteht durch wiederholtes Verdoppeln (Technik 126).</p>`,
          schritte: k === 2 ? [
            { text: `Verdoppeln ist Addieren: ${a} + ${a}.`, nr: 17 },
            schrittUebertragAdd({ text: `${a} + ${a} = ${2 * a}` }, a, a),
            { text: `Ergebnis: ${2 * a}` },
          ] : [
            { text: `×4 = zweimal verdoppeln.`, nr: 17 },
            schrittUebertragAdd({ text: `Erst: ${a} × 2 = ${2 * a}` }, a, a),
            schrittUebertragAdd({ text: `Dann: ${2 * a} × 2 = ${4 * a}` }, 2 * a, 2 * a),
            { text: `Ergebnis: ${4 * a}` },
          ],
        };
      },
      html: `<p>Verdoppeln ist Addieren der Zahl mit sich selbst — die schnellste Multiplikation überhaupt.</p>
        <p><b>Beispiel:</b> 37 × 2 = 74.</p>
        <p><b>Sonderfall:</b> ×4, ×8, … durch mehrfaches Verdoppeln — Grundlage von Double-and-Add (Technik 214).</p>`,
    },
    {
      nr: 18, titel: "Halbieren und Verdoppeln", prio: 3,
      gen(stufe) {
        /* B3: das neue Produkt muss wirklich leichter sein — der
           halbierte Faktor c bleibt einstellig (nie 5, damit a nie
           glatt wird), der verdoppelte ist ein ungerades Vielfaches
           von 5 (nie glatt, nie Faktor 10). Nie 10 × 45 oder 12 × 10.
           a-Räume disjunkt: Stufe 1/2 immer a ≤ 18, Stufe 3 immer
           a ≥ 24 — keine Aufgabe kann in zwei Stufen vorkommen. */
        const teile = stufe === 1 ? 2 : stufe === 2 ? wahle([2, 4]) : wahle([4, 8]);
        const c = teile === 2 ? wahle([2, 3, 4, 6, 7, 8, 9])
          : stufe === 2 ? wahle([2, 3, 4])
          : teile === 4 ? wahle([6, 7, 8, 9])
          : wahle([3, 4, 6, 7, 8, 9]);
        const bPool = teile === 2 ? [5, 15, 25, 35, 45]
          : stufe === 2 ? [5, 15, 25, 75]
          : teile === 4 ? [5, 15, 25, 75, 125]
          : [25, 75, 125];
        const a = c * teile;
        let b = wahle(bPool);
        if (b === 5 && a <= 10) b = wahle(bPool.filter((x) => x !== 5));
        const runden = teile === 2 ? 1 : teile === 4 ? 2 : 3;
        const malWort = runden === 1 ? "" : `${runden === 2 ? "zwei" : "drei"}mal `;
        const swap = Math.random() < 0.5;
        const frage = swap ? `${b} × ${a}` : `${a} × ${b}`;
        const schritte = [
          { text: `Das Produkt bleibt gleich: ${a} ${malWort}halbieren, ${b} ${malWort}verdoppeln.`, nr: 18 },
        ];
        const halbK = [a], doppK = [b];
        let af = a, bf = b;
        for (let i = 0; i < runden; i++) {
          schritte.push({ text: `${af} / 2 = ${af / 2} — ${bf} × 2 = ${bf * 2}` });
          af /= 2;
          bf *= 2;
          halbK.push(af);
          doppK.push(bf);
        }
        schritte.push({ text: `${af} × ${bf} = ${a * b}` });
        schritte.push({ text: `Ergebnis: ${a * b}` });
        return {
          frage,
          antwort: a * b,
          format: "int",
          weg: `${frage} = ${a / teile} × ${teile * b} = ${a * b}`,
          html: `<p>Halbiere ${halbK.join(" → ")} und verdopple ${doppK.join(" → ")} — das Produkt bleibt gleich:
            ${af} × ${bf} = ${a * b}.</p>
            <p><b>Warum:</b> a·b = (a/2)·(2b) — ein Faktor halbieren ist der andere verdoppeln.</p>`,
          schritte,
        };
      },
      html: `<p>Einen Faktoren halbieren, den anderen verdoppeln — bis eine Seite leicht ist.</p>
        <p><b>Beispiel:</b> 16 × 35 = 8 × 70 = 560.</p>
        <p><b>Sonderfall:</b> Funktioniert nur, wenn ein Faktor gerade ist —
        genau das macht die Bauernmultiplikation systematisch (Technik 31).</p>`,
    },
    {
      nr: 19, titel: "Mit 5 multiplizieren", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 5`,
          antwort: n * 5,
          format: "int",
          weg: `${n} × 5 = ${n} × 10 / 2 = ${n * 10} / 2 = ${n * 5}`,
          html: `<p>Erst ×10 (Anhängen einer Null: ${n * 10}), dann halbieren: ${n * 10}/2 = ${n * 5}.</p>
            <p><b>Sonderfall:</b> Bei ungeraden ${n} wird das Halbieren erst nach dem ×10 glatt — deshalb immer zuerst die Null anhängen.</p>`,
          schritte: [
            { text: `×5 = erst ×10, dann halbieren.`, nr: 19 },
            { text: `${n} × 10 = ${n * 10}` },
            { text: `${n * 10} / 2 = ${n * 5}` },
            { text: `Ergebnis: ${n * 5}` },
          ],
        };
      },
      html: `<p>×5 = ×10 und dann halbieren.</p>
        <p><b>Beispiel:</b> 48 × 5 = 480 / 2 = 240.</p>
        <p><b>Sonderfall:</b> Dieselbe Idee für ×50 (×100/2, Technik 24) und ×15 (×10 + die Hälfte davon, Technik 22).</p>`,
    },
    {
      nr: 20, titel: "Mit 9 multiplizieren", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 9`,
          antwort: n * 9,
          format: "int",
          weg: `${n} × 9 = ${n} × 10 − ${n} = ${n * 10} − ${n} = ${n * 9}`,
          html: `<p>×10 (${n * 10}) und die Zahl selbst wieder abziehen: ${n * 10} − ${n} = ${n * 9}.</p>
            <p><b>Sonderfall:</b> Verwandt: ×99 (Technik 25), ×11 (plus statt minus, Technik 21) —
            immer auf die nächste Zehnerpotenz ausweichen.</p>`,
          schritte: [
            { text: `×9 = ×10 minus die Zahl selbst.`, nr: 20 },
            { text: `${n} × 10 = ${n * 10}` },
            ...schrittSubBlocke(n * 10, n),
            { text: `Ergebnis: ${n * 9}` },
          ],
        };
      },
      html: `<p>×9 = ×10 minus die Zahl selbst.</p>
        <p><b>Beispiel:</b> 37 × 9 = 370 − 37 = 333.</p>
        <p><b>Sonderfall:</b> Probe über die Quersumme: Ergebnisse von ×9 haben Quersumme 9.</p>`,
    },
    {
      nr: 21, titel: "Mit 11 multiplizieren", prio: 2,
      gen(stufe) {
        const n = stufe <= 1 ? ri(12, 89) : stufe === 2 ? ri(91, 499) : ri(501, 9999);
        return {
          frage: `${n} × 11`,
          antwort: n * 11,
          format: "int",
          weg: `${n} × 11 = ${n} × 10 + ${n} = ${n * 10} + ${n} = ${n * 11}`,
          html: `<p>×10 (${n * 10}) plus die Zahl selbst: ${n * 11}.</p>
            <p><b>Trick für zweistellige ${n}:</b> Ziffern auseinanderziehen und innere Summe einsetzen —
            bei Übertrag rechts weiterrechnen. ${n} × 11: die Ziffern von ${n * 11} „umrahmen“ die Summe der Ziffern von ${n}.</p>`,
          schritte: [
            { text: `×11 = ×10 plus die Zahl selbst.`, nr: 21 },
            { text: `${n} × 10 = ${n * 10}` },
            ...schrittAddBlocke(n * 10, n),
            { text: `Ergebnis: ${n * 11}` },
          ],
        };
      },
      html: `<p>×11 = ×10 plus die Zahl selbst.</p>
        <p><b>Beispiel:</b> 43 × 11 = 430 + 43 = 473 — oder: 4 (4+3) 3 = 473.</p>
        <p><b>Sonderfall:</b> Bei Ziffernsumme ≥ 10 wandert der Übertrag: 87 × 11 = 9(15)7 = 957.</p>`,
    },
    {
      nr: 22, titel: "Mit 15 multiplizieren", prio: 2,
      gen(stufe) {
        const n = stufe <= 1 ? ri(12, 49) : stufe === 2 ? ri(51, 99) : ri(101, 499);
        return {
          frage: `${n} × 15`,
          antwort: n * 15,
          format: "int",
          weg: `${n} × 15 = ${n} × 10 + ${n} × 5 = ${n * 10} + ${Math.round(n * 10 / 2)} = ${n * 15}`,
          html: `<p>×15 = ×10 plus Hälfte von ×10: ${n * 10} + ${n * 5} = ${n * 15}.
            Die Hälfte von ${n * 10} ist ${n * 5} — nur eine Verdopplungs-Halbier-Operation nötig.</p>`,
          schritte: [
            { text: `×15 = ×10 plus die Hälfte des ×10-Ergebnisses.`, nr: 22 },
            { text: `${n} × 10 = ${n * 10}` },
            { text: `${n * 10} / 2 = ${n * 5}` },
            ...schrittAddBlocke(n * 10, n * 5),
            { text: `Ergebnis: ${n * 15}` },
          ],
        };
      },
      html: `<p>×15 = ×10 + ×5 (also plus die Hälfte des ×10-Ergebnisses).</p>
        <p><b>Beispiel:</b> 36 × 15 = 360 + 180 = 540.</p>
        <p><b>Sonderfall:</b> Dasselbe Muster: ×25 = ×100/4, ×150 = ×15 mit angehängter Null.</p>`,
    },
    {
      nr: 23, titel: "Mit 25 multiplizieren", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(4, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 25`,
          antwort: n * 25,
          format: "int",
          weg: `${n} × 25 = ${n} × 100 / 4 = ${n * 100} / 4 = ${n * 25}`,
          html: `<p>×100 (${n * 100}), dann durch 4 teilen (zweimal halbieren):
            ${n * 100} → ${n * 50} → ${n * 25}.</p>
            <p><b>Sonderfall:</b> Division durch 4 ist doppeltes Halbieren — deshalb braucht man die 25er nie „auszurechnen“.</p>`,
          schritte: [
            { text: `×25 = ×100, dann zweimal halbieren.`, nr: 23 },
            { text: `${n} × 100 = ${n * 100}` },
            { text: `${n * 100} / 2 = ${n * 50}` },
            { text: `${n * 50} / 2 = ${n * 25}` },
            { text: `Ergebnis: ${n * 25}` },
          ],
        };
      },
      html: `<p>×25 = ×100 und dann durch 4 teilen.</p>
        <p><b>Beispiel:</b> 48 × 25 = 4800 / 4 = 1200.</p>
        <p><b>Sonderfall:</b> 25 = 100/4 — deshalb auch: erst durch 4 teilen, dann Nullen anhängen, wenn n durch 4 geht (z. B. 24 × 25 = 6 × 100).</p>`,
    },
    {
      nr: 24, titel: "Mit 50 multiplizieren", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(4, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 50`,
          antwort: n * 50,
          format: "int",
          weg: `${n} × 50 = ${n} × 100 / 2 = ${n * 100} / 2 = ${n * 50}`,
          html: `<p>×100 (${n * 100}), dann halbieren: ${n * 50}.</p>
            <p><b>Sonderfall:</b> Bei geradem n zuerst halbieren, dann Nullen: ${n} → ${n / 2} → ${n / 2} × 100.</p>`,
          schritte: [
            { text: `×50 = ×100, dann halbieren.`, nr: 24 },
            { text: `${n} × 100 = ${n * 100}` },
            { text: `${n * 100} / 2 = ${n * 50}` },
            { text: `Ergebnis: ${n * 50}` },
          ],
        };
      },
      html: `<p>×50 = ×100 und halbieren.</p>
        <p><b>Beispiel:</b> 38 × 50 = 3800 / 2 = 1900.</p>
        <p><b>Sonderfall:</b> Prozentrechnung: 50 % von n ist genau n × 50 / 100.</p>`,
    },
    {
      nr: 25, titel: "Mit 99 multiplizieren", prio: 2,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 99`,
          antwort: n * 99,
          format: "int",
          weg: `${n} × 99 = ${n} × 100 − ${n} = ${n * 100} − ${n} = ${n * 99}`,
          html: `<p>×100 (${n * 100}), dann ${n} abziehen: ${n * 99}.</p>
            <p><b>Sonderfall:</b> Gleiches Muster für ×999, ×98 (−2×n) — immer zur nächsten Hunderterpotenz ausweichen.</p>`,
          schritte: [
            { text: `×99 = ×100 minus die Zahl selbst.`, nr: 25 },
            { text: `${n} × 100 = ${n * 100}` },
            ...schrittSubBlocke(n * 100, n),
            { text: `Ergebnis: ${n * 99}` },
          ],
        };
      },
      html: `<p>×99 = ×100 minus die Zahl selbst.</p>
        <p><b>Beispiel:</b> 27 × 99 = 2700 − 27 = 2673.</p>
        <p><b>Sonderfall:</b> Zweistelliges n × 99: n − 1 vorne, Komplement von n hinten (27 → 26 | 73).</p>`,
    },
    {
      nr: 26, titel: "Mit 125 multiplizieren", prio: 2,
      gen(stufe) {
        const n = stufe <= 1 ? ri(4, 49) : stufe === 2 ? ri(51, 199) : ri(201, 999);
        return {
          frage: `${n} × 125`,
          antwort: n * 125,
          format: "int",
          weg: `${n} × 125 = ${n} × 1000 / 8 = ${n * 1000} / 8 = ${n * 125}`,
          html: `<p>×1000 (${n * 1000}), dann dreimal halbieren: ${n * 500} → ${n * 250} → ${n * 125}.</p>
            <p><b>Sonderfall:</b> 125 = 1000/8 — der zugehörige Bruch 1/8 = 0,125 (Technik 49).</p>`,
          schritte: [
            { text: `×125 = ×1000, dann dreimal halbieren.`, nr: 26 },
            { text: `${n} × 1000 = ${n * 1000}` },
            { text: `${n * 1000} / 2 = ${n * 500}` },
            { text: `${n * 500} / 2 = ${n * 250}` },
            { text: `${n * 250} / 2 = ${n * 125}` },
            { text: `Ergebnis: ${n * 125}` },
          ],
        };
      },
      html: `<p>×125 = ×1000 und durch 8 teilen (dreimal halbieren).</p>
        <p><b>Beispiel:</b> 32 × 125 = 32000 / 8 = 4000.</p>
        <p><b>Sonderfall:</b> Ist n durch 8 teilbar, zuerst teilen: 24 × 125 = 3 × 1000.</p>`,
    },
    {
      nr: 27, titel: "Faktoren zerlegen", prio: 3,
      gen(stufe) {
        /* B3: nur Zerlegungen, die einen RUNDEN Wert ergeben — a endet
           auf 5 (a × 2 = 10·(a/5), a × 4 = 20·(a/5)), b = c × d mit
           d ≠ 5 (b nie glatt, nie Faktor 10). a × c entsteht durch
           schrittweises Verdoppeln (× 2 ist immer ein erlaubter
           Schritt): 25 × 12 = 25 × 4 × 3 = 100 × 3 = 300.
           Stufen-Pools disjunkt: S1 {15, 25} mit kleinen b, S2 {35, 45}
           bzw. 75, S3 nur c = 8 mit großen b bzw. 125 — keine Aufgabe
           kann in zwei Stufen vorkommen. */
        const c = stufe <= 2 ? wahle([2, 4]) : 8;
        const a = stufe === 1 ? wahle([15, 25])
          : stufe === 2 ? (c === 2 ? wahle([35, 45]) : 75)
          : wahle([25, 75, 125]);
        /* Stufe 3: b = 24/32 (d = 3/4) könnte Stufe 1 mit c = 4 auch
           bauen — deshalb bei 25/75 nur d ≥ 6 (b ≥ 48). */
        const dMin = stufe === 3 && a !== 125 ? 6 : 3;
        let d = ri(dMin, 9);
        while ((c * d) % 10 === 0) d = ri(dMin, 9);   /* d = 5 gäbe glattes b: neu ziehen */
        const b = c * d;
        const runden = c === 2 ? 1 : c === 4 ? 2 : 3;
        const swap = Math.random() < 0.5;
        const frage = swap ? `${b} × ${a}` : `${a} × ${b}`;
        const schritte = [
          { text: `${b} zerlegen: ${c} × ${d}.`, nr: 27 },
        ];
        const kette = [a];
        let t = a;
        for (let i = 0; i < runden; i++) {
          schritte.push({ text: `${t} × 2 = ${t * 2}` });
          t *= 2;
          kette.push(t);
        }
        schritte.push({ text: `${a * c} × ${d} = ${a * b}` });
        schritte.push({ text: `Ergebnis: ${a * b}` });
        return {
          frage,
          antwort: a * b,
          format: "int",
          weg: `${frage} = ${a} × ${c} × ${d} = ${a * c} × ${d} = ${a * b}`,
          html: `<p>Zerlege ${b} = ${c} × ${d} und verdopple ${a} ${runden === 1 ? "einmal" : runden === 2 ? "zweimal" : "dreimal"}:
            ${kette.join(" → ")}. Dann ${a * c} × ${d} = ${a * b}.</p>
            <p><b>Warum:</b> Assoziativgesetz: a·(b·c) = (a·b)·c — du darfst Klammern frei ziehen.</p>`,
          schritte,
        };
      },
      html: `<p>Zerlege einen Faktor in günstige Teile (5, 2, 4, 8 …), bis die andere Seite leicht wird.</p>
        <p><b>Beispiel:</b> 25 × 12 = 25 × 4 × 3 = 100 × 3 = 300.</p>
        <p><b>Sonderfall:</b> Immer auf 2-er- und 5-er-Potenzzen achten: Sie machen Zehner (2×5=10).</p>`,
    },
    {
      nr: 28, titel: "Distributiv zerlegen", prio: 3,
      gen(stufe) {
        /* B3: der NÄHERE runde Wert — auch nach unten (156 × 103 =
           156 × 100 + 156 × 3), höchstens 4 entfernt. B2: a × z10 nur
           mit kanonischen Faktoren bzw. Zehnerpotenz; krummes a wird
           für a × d zerlegt. */
        /* L5: Stufen getrennt — leicht: 1 bis 2 vom runden Wert entfernt,
           normal: 3 bis 4 (vorher war Stufe 2 = Stufe 1); schwer bleibt
           1 bis 4. */
        const d = stufe <= 1 ? ri(1, 2) : stufe === 2 ? ri(3, 4) : ri(1, 4);
        const drunter = wahle([true, false]);
        /* Stufe 3: krummes a nur, wenn a × d höchstens 2 Blöcke hat —
           sonst wird die Schrittkette zu lang (höchstens 9 Schritte). */
        const a = stufe <= 2 ? ri(2, 9) * 10
          : d <= 2 ? ri(11, 199)
          : (() => { let x = ri(11, 99); while (x % 10 !== 0 && blockeVon(x * d).length > 2) x = ri(11, 99); return x; })();
        const z10 = stufe <= 2 ? ri(2, 9) * 10 : 100;
        const b = drunter ? z10 - d : z10 + d;
        const gross = a * z10, klein = a * d;
        const schritte = [
          { text: `${b} ist ${d} ${drunter ? "unter" : "über"} der runden ${z10}: rechne mit ${z10}, das ist ${d} zu ${drunter ? "viel" : "wenig"}.`, nr: 28 },
          { text: `${a} × ${z10} = ${gross}` },
        ];
        const teileA = blockeVon(a);
        if (d === 1) {
          /* ×1 ist die Identität — der Erstschritt („1 zu viel") sagt es schon. */
        } else if (d === 2) {
          /* × 2 direkt als Verdoppeln zeigen (Befund: „200 + 148"). */
          schritte.push(schrittUebertragAdd({ text: `${a} verdoppeln: ${a} × 2 = ${2 * a}` }, a, a));
        } else if (teileA.length === 1) {
          schritte.push({ text: `${a} × ${d} = ${klein}` });
        } else {
          const teile = teileA.map((p) => p * d);
          schritte.push({ text: `${a} zerlegen: ${teileA.join(" + ")}, ${teileA.length === 2 ? "beide" : "alle"} mit ${d} multiplizieren.` });
          teileA.forEach((p, i) => schritte.push({ text: `${p} × ${d} = ${teile[i]}` }));
          let sum = teile[0];
          for (let i = 1; i < teile.length; i++) {
            schritte.push(schrittUebertragAdd({ text: `${sum} + ${teile[i]} = ${sum + teile[i]}` }, sum, teile[i]));
            sum += teile[i];
          }
        }
        if (drunter) schritte.push(...schrittSubBlocke(gross, klein));
        else schritte.push(...schrittAddBlocke(gross, klein));
        schritte.push({ text: `Ergebnis: ${a * b}` });
        return {
          frage: `${a} × ${b}`,
          antwort: a * b,
          format: "int",
          weg: `${a} × ${b} = ${a} × (${z10} ${drunter ? "−" : "+"} ${d}) = ${gross} ${drunter ? "−" : "+"} ${klein} = ${a * b}`,
          html: `<p>${b} = ${z10} ${drunter ? "−" : "+"} ${d}: ${a} × (${z10} ${drunter ? "−" : "+"} ${d}) =
            ${gross} ${drunter ? "−" : "+"} ${klein} = ${a * b}.</p>
            <p><b>Warum:</b> a·(b ∓ c) = a·b ∓ a·c — Subtrahend-Zerlegung wie in Technik 2, nur für Produkte.</p>`,
          schritte,
        };
      },
      html: `<p>Den krummen Faktor als Differenz zu einer runden Zahl schreiben.</p>
        <p><b>Beispiel:</b> 23 × 17 = 23 × (20 − 3) = 460 − 69 = 391.</p>
        <p><b>Sonderfall:</b> Am stärksten, wenn der andere Faktor groß und die Rundung nah ist (×20, ×50, ×100).</p>`,
    },
    {
      nr: 29, titel: "Differenz zweier Quadrate (Malnehmen)", prio: 3,
      gen(stufe) {
        /* NACHT: Mitte leicht — glatter Zehner oder höchstens 25, Abstand
           klein. Redraw zieht m UND d neu, solange der kleine Faktor
           einstellig würde (bei m = 10 reicht d allein nicht). */
        let m, d;
        if (stufe <= 1) {
          do { m = Math.random() < 0.5 ? ri(11, 25) : 10 * ri(1, 2); d = ri(1, 4); } while (m - d < 10);
        } else if (stufe === 2) {
          do { m = Math.random() < 0.5 ? ri(11, 25) : 10 * ri(2, 6); d = ri(1, 6); } while (m - d < 10);
        } else {
          do { m = 10 * ri(2, 12); d = ri(1, 9); } while (m - d < 10);
        }
        const a = m - d, b = m + d, z = m / 10, ans = m * m - d * d;
        const mitte = m % 10 === 0
          ? `${z}² = ${z * z}, mal 100 ist ${m * m}`
          : `${m}² = ${m * m} ist Merkwissen (Technik 119)`;
        const schritte = [
          { text: `${a} × ${b} — beide Faktoren liegen ${d} neben der Mitte ${m}.`, nr: 29 },
          { text: `${mitte}.` },
          { text: `${d}² = ${d * d}.` },
          { text: `${m * m} − ${d * d} = ${ans}.` },
          { text: `Ergebnis: ${ans}` },
        ];
        return {
          frage: `${a} × ${b}`,
          antwort: ans,
          format: "int",
          weg: `${a} × ${b} — Mitte ${m}, Abstand ${d}. ${mitte}. ${d}² = ${d * d}. ${m * m} − ${d * d} = ${ans}.`,
          html: `<p>${a} × ${b} — beide Faktoren liegen ${d} neben der Mitte ${m}. ${mitte}. ${d}² = ${d * d}.
            ${m * m} − ${d * d} = ${ans}.</p>
            <p><b>Warum:</b> (a − d)(a + d) gibt a² − d² — 3. binomische Formel rückwärts.</p>`,
          schritte,
        };
      },
      html: `<p>Zwei Faktoren gleich weit von einer runden Zahl: Quadrat der Mitte minus Quadrat des Abstands.</p>
        <p><b>Beispiel:</b> 19 × 21 = 400 − 1 = 399.</p>
        <p><b>Sonderfall:</b> Klassiker der Krypto: 143 = 144 − 1 = 11 × 13 (Technik 94) —
        auch umgekehrt zum Faktorisieren nutzbar.</p>`,
    },
    {
      nr: 30, titel: "Multiplikation nahe 100", prio: 2,
      gen(stufe) {
        /* d1, d2 ≤ 9 — sonst wäre der Schritt „d1 × d2" kein Einmaleins. */
        const a = ri(91, 99), b = ri(91, 99);
        const d1 = 100 - a, d2 = 100 - b;
        return {
          frage: `${a} × ${b}`,
          antwort: a * b,
          format: "int",
          weg: `${a} × ${b} = 10000 − ${(d1 + d2) * 100} + ${d1 * d2} = ${a * b}`,
          html: `<p>Abstände zur 100: ${d1} und ${d2}.
            100·100 − (${d1}+${d2})·100 + ${d1}·${d2} = 10000 − ${(d1 + d2) * 100} + ${d1 * d2} = ${a * b}.</p>
            <p><b>Warum:</b> (100 − ${d1})(100 − ${d2}) — distributives Ausmultiplizieren der Klammer.</p>`,
          schritte: [
            { text: `Abstände zur 100: ${a} fehlen ${d1}, ${b} fehlen ${d2}.`, nr: 30 },
            { text: `${d1} + ${d2} = ${d1 + d2}` },
            { text: `${d1 + d2} × 100 = ${(d1 + d2) * 100}` },
            { text: `${d1} × ${d2} = ${d1 * d2}` },
            ...schrittSubBlocke(10000, (d1 + d2) * 100),
            schrittUebertragAdd({ text: `${10000 - (d1 + d2) * 100} + ${d1 * d2} = ${a * b}` }, 10000 - (d1 + d2) * 100, d1 * d2),
            { text: `Ergebnis: ${a * b}` },
          ],
        };
      },
      html: `<p>Zwei Zahlen nahe 100: 10000 minus (Summe der Abstände)·100 plus Produkt der Abstände.</p>
        <p><b>Beispiel:</b> 97 × 96 = 10000 − 700 + 12 = 9312.</p>
        <p><b>Sonderfall:</b> Mit negativen Abständen (Zahlen über 100) geht es genauso: 103 × 105 = 10000 + 800 + 15.</p>`,
    },
    {
      nr: 31, titel: "Russische Bauernmultiplikation", prio: 3,
      gen(stufe) {
        const a = stufe <= 1 ? ri(3, 15) : stufe === 2 ? ri(15, 45) : ri(45, 127);
        const b = stufe <= 2 ? ri(3, 19) : ri(21, 49);
        const paare = [];
        let x = a, y = b;
        while (x >= 1) { paare.push([x, y]); x = Math.floor(x / 2); y *= 2; }
        const treffer = paare.filter((p) => p[0] % 2 === 1);
        /* Befund C.31: die Zweierpotenzen aufführen, nicht die ungeraden
           linken Werte (13 = 8 + 4 + 1, nicht 13 + 3 + 1) */
        const potenzen = paare
          .map((p, i) => (p[0] % 2 === 1 ? 2 ** i : null))
          .filter(Boolean)
          .reverse();
        const schritte = [];
        paare.forEach((p, i) => {
          schritte.push(i === 0
            ? { text: `Startpaar (${p[0]}, ${p[1]}): links halbieren (abrunden), rechts verdoppeln.`, nr: 31 }
            : { text: `${paare[i - 1][0]} halbiert (abrunden) → ${p[0]} — ${paare[i - 1][1]} verdoppelt → ${p[1]}` });
        });
        const rechte = treffer.map((p) => p[1]);
        if (rechte.length > 1) {
          schritte.push({ text: `Rechts addieren, wo links ungerade: ${rechte.join(" + ")} = ${a * b}` });
        } else {
          schritte.push({ text: `Nur bei (${treffer[0][0]}, ${rechte[0]}) ist links ungerade — nur dieser Wert zählt.` });
        }
        schritte.push({ text: `Ergebnis: ${a * b}` });
        return {
          frage: `${a} × ${b} (Bauernregel)`,
          antwort: a * b,
          format: "int",
          weg: `Paare (${paare.map((p) => `${p[0]}|${p[1]}`).join(", ")}) → rechts addieren, wo links ungerade:
            ${treffer.map((p) => p[1]).join(" + ")} = ${a * b}`,
          html: `<p>Bilde die Paare durch Halbieren/Verdoppeln:
            ${paare.map((p) => `(${p[0]}, ${p[1]})`).join(", ")}.
            Addiere die rechten Werte bei ungeraden linken:
            ${treffer.map((p) => p[1]).join(" + ")} = ${a * b}.
            (${a} = ${potenzen.join(" + ")} in Zweierpotenzen zerlegt.)</p>
            <p><b>Sonderfall:</b> Genau dieses Muster sind Square-and-Multiply (Technik 141)
            und Double-and-Add (Technik 214).</p>`,
          schritte,
        };
      },
      html: `<p>Links fortlaufend halbieren, rechts verdoppeln; rechte Werte bei ungeradem linken Wert addieren.</p>
        <p><b>Beispiel:</b> 13 × 7: (13,7), (6,14), (3,28), (1,56) → 7 + 28 + 56 = 91.</p>
        <p><b>Sonderfall:</b> Verwandt mit Square-and-Multiply und Double-and-Add —
        die Binärdarstellung des linken Faktors wählt die Summanden.</p>`,
    },
    {
      nr: 32, titel: "Dezimalstellen getrennt behandeln", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const d = ri(1, 9);
        const n = stufe <= 2 ? ri(11, 89) : ri(111, 999);
        const faktor = d / 10 ** k;
        const antw = +(d * n / 10 ** k).toFixed(k);
        return {
          frage: `${dezi(faktor.toFixed(k))} × ${n}`,
          antwort: antw,
          format: "dec",
          weg: `${dezi(faktor.toFixed(k))} × ${n} = ${d} × ${n} / ${10 ** k} = ${d * n} / ${10 ** k} = ${deziFix(antw, k)}`,
          html: `<p>Schiebe das Komma weg: ${dezi(faktor.toFixed(k))} = ${d}/${10 ** k}.
            Also ${d} × ${n} = ${d * n}, dann durch ${10 ** k} (Komma um ${k} Stelle${k > 1 ? "n" : ""} nach links):
            ${deziFix(antw, k)}.</p>
            <p><b>Sonderfall:</b> Erst die Ziffern, dann die Kommas — Prozentrechnen (Technik 53–55) lebt von dieser Trennung.</p>`,
          schritte: [
            { text: `${dezi(faktor.toFixed(k))} = ${d}/${10 ** k} — Komma um ${k} Stelle${k > 1 ? "n" : ""} nach links.`, nr: 32 },
            { text: `${d} × ${n} = ${d * n}.` },
            { text: `${d * n} / ${10 ** k} = ${dezi(antw)} — Komma wandert nach links.` },
            { text: `Ergebnis: ${dezi(antw)}` },
          ],
        };
      },
      html: `<p>Kommazahl als Bruch über Zehnerpotenz auffassen: Ziffern separat rechnen, Komma am Ende setzen.</p>
        <p><b>Beispiel:</b> 0,03 × 692 = 3 × 692 / 100 = 20,76.</p>
        <p><b>Sonderfall:</b> Nie mit Kommazahlen „im Kopf jonglieren“ — die Zehnerpotenz ist nur Buchhaltung.</p>`,
    },
  ],
});
