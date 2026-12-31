"use strict";
/* Algebraische Vereinfachung (Station 16): Ausklammern, gleiche Terme,
   binomische Formeln, Umstellen, Kürzen modulo n, Exponenten-Regeln
   (addieren/subtrahieren/multiplizieren), Inverse und neutrale Elemente.
   Paket 12 (AUFTRAG 366-375): gefragt ist eine ZAHL (Koeffizient, Rest,
   Exponent), nie ein Term; schritte von Anfang an, eine kleine Rechnung
   je Schritt, höchstens 12; Konventionen wie k13 — Variablen-Gleichungen
   (x = …) zählt der Formel-Leser als variabel, Ketten mit Ziffern müssen
   exakt stimmen, Ergebnis im letzten Schritt ohne Satzzeichen direkt
   dahinter. Blöcke: 259-268, dann 269-282 mit Station 16. */

KRYPTO_KATS.push({
  id: "k14",
  titel: "14. Algebraische Vereinfachung",
  techniken: [
    {
      nr: 259, titel: "Gemeinsame Faktoren ausklammern", prio: 3,
      gen(stufe) {
        /* a·b + a·c = a·(b + c) — erst ausklammern, dann die Klammer
           einmallrechnen (AUFTRAG 259: 7 × 23 + 7 × 77 = 7 × 100).
           sg1 zwei Terme mit Summe 100, sg2 drei Terme, sg3 zweistelliger
           Faktor. Pools je Stufe 12/9/9 Varianten (T4.1-Exemption). */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [{ a: 4, b: 23, c: 77 }, { a: 6, b: 36, c: 64 }, { a: 7, b: 23, c: 77 }, { a: 8, b: 52, c: 48 },
             { a: 4, b: 36, c: 64 }, { a: 6, b: 52, c: 48 }, { a: 7, b: 36, c: 64 }, { a: 8, b: 23, c: 77 },
             { a: 4, b: 52, c: 48 }, { a: 6, b: 23, c: 77 }, { a: 7, b: 52, c: 48 }, { a: 8, b: 36, c: 64 }]
          : sg === 2
            ? [{ a: 6, b: 23, c: 27, d: 10 }, { a: 7, b: 31, c: 19, d: 20 }, { a: 8, b: 24, c: 36, d: 15 },
               { a: 6, b: 31, c: 19, d: 10 }, { a: 7, b: 24, c: 36, d: 20 }, { a: 8, b: 23, c: 27, d: 15 },
               { a: 6, b: 24, c: 36, d: 20 }, { a: 7, b: 23, c: 27, d: 15 }, { a: 8, b: 31, c: 19, d: 10 }]
            : [{ a: 12, b: 23, c: 77, d: 20 }, { a: 15, b: 36, c: 64, d: 30 }, { a: 25, b: 23, c: 77, d: 40 },
               { a: 12, b: 36, c: 64, d: 40 }, { a: 15, b: 23, c: 77, d: 50 }, { a: 25, b: 36, c: 64, d: 60 },
               { a: 12, b: 23, c: 77, d: 50 }, { a: 15, b: 36, c: 64, d: 20 }, { a: 25, b: 23, c: 77, d: 30 }];
        const z = wahle(daten);
        const drei = sg >= 2;
        const links = drei ? `${z.a} × ${z.b} + ${z.a} × ${z.c} − ${z.a} × ${z.d}` : `${z.a} × ${z.b} + ${z.a} × ${z.c}`;
        const innen = drei ? z.b + z.c - z.d : z.b + z.c;
        const e = z.a * innen;
        const frage = `${links} = ? (ausklammern lohnt sich hier — gefragt ist der Wert)`;
        const schritte = [
          { text: `Gleicher Faktor: ${z.a} — ausklammern: ${z.a} × (${drei ? `${z.b} + ${z.c} − ${z.d}` : `${z.b} + ${z.c}`}).` },
        ];
        if (drei) {
          schritte.push({ text: `Zuerst die Summe: ${z.b} + ${z.c} = ${z.b + z.c}.` });
          schritte.push({ text: `Dann der Abzug: ${z.b + z.c} − ${z.d} = ${innen}.` });
        } else {
          schritte.push({ text: `In der Klammer: ${z.b} + ${z.c} = ${innen}.` });
        }
        schritte.push({ text: `${z.a} × ${innen} = ${e}.` });
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage,
          antwort: e,
          format: "int",
          weg: `${links} = ${z.a} × ${innen} = ${e} — der gleiche Faktor ${z.a} wurde ausgeklammert.`,
          html: `<p>Gemeinsame Faktoren ausklammern: a · b + a · c = a · (b + c) —
            die Klammer einmal statt zwei Male rechnen.</p>
            <p><b>Beispiel:</b> 7 × 23 + 7 × 77 = 7 × (23 + 77) = 7 × 100 = 700.</p>
            <p><b>Sonderfall:</b> auch Minus zählt: 6 × 31 + 6 × 19 − 6 × 10 =
            6 × (31 + 19 − 10) = 6 × 40 = 240.</p>`,
          schritte,
        };
      },
      html: `<p>Ausklammern: gleiche Faktoren sammeln sich — a · b + a · c = a · (b + c).</p>
        <p><b>Beispiel:</b> 4 × 23 + 4 × 77 = 4 × 100 = 400.</p>
        <p><b>Sonderfall:</b> auch bei drei Termen gilt es: 7 × 52 + 7 × 48 − 7 × 20 = 7 × 80 = 560.</p>`,
    },
    {
      nr: 260, titel: "Gleichartige Terme zusammenfassen", prio: 3,
      gen(stufe) {
        /* 4x + 9x − 5x = 8x — nur die Koeffizienten zählen, das x bleibt
           (AUFTRAG 259: „4x + 9x − 5x = ? · x"). sg1 zwei Terme, sg2 drei
           Terme, sg3 vier Terme mit nacktem x (= 1x). Pools 8/8/8. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[4, 9], [6, 7], [5, 8], [3, 6], [2, 9], [7, 8], [4, 5], [6, 3]]
          : sg === 2
            ? [[4, 9, 5], [6, 7, 8], [5, 8, 2], [3, 6, 4], [9, 7, 6], [8, 5, 3], [7, 9, 2], [6, 8, 5]]
            : [[3, 5, 1, 2], [4, 2, 1, 6], [5, 3, 2, 1], [2, 6, 3, 4], [7, 1, 2, 5], [4, 5, 1, 3], [6, 2, 4, 3], [8, 3, 2, 1]];
        const t = wahle(daten);
        const s = sg === 1 ? t[0] + t[1] : sg === 2 ? t[0] + t[1] - t[2] : t[0] + t[1] - t[2] + t[3];
        const links = sg === 1 ? `${t[0]}x + ${t[1]}x`
          : sg === 2 ? `${t[0]}x + ${t[1]}x − ${t[2] === 1 ? "x" : `${t[2]}x`}`
          : `${t[0]}x + ${t[1]}x − ${t[2] === 1 ? "x" : `${t[2]}x`}${t[3] === 1 ? " + x" : ` + ${t[3]}x`}`;
        const frage = `${links} = ? · x (gefragt ist die Zahl vor x)`;
        const schritte = [];
        if (sg >= 3) {
          schritte.push({ text: `Das nackte x zählt als 1x.` });
          schritte.push({ text: `Ersten zwei Terme: ${t[0]} + ${t[1]} = ${t[0] + t[1]}.` });
          schritte.push({ text: `Dann der Abzug: ${t[0] + t[1]} − ${t[2]} = ${t[0] + t[1] - t[2]}.` });
          schritte.push({ text: `Zuletzt: ${t[0] + t[1] - t[2]} + ${t[3]} = ${s}.` });
        } else if (sg === 2) {
          schritte.push({ text: `Ersten zwei Terme: ${t[0]} + ${t[1]} = ${t[0] + t[1]}.` });
          schritte.push({ text: `Dann der Abzug: ${t[0] + t[1]} − ${t[2]} = ${s}.` });
        } else {
          schritte.push({ text: `Die Koeffizienten zählen sich zusammen: ${t[0]} + ${t[1]} = ${s}.` });
        }
        schritte.push({ text: `${links} = ${s}x. Ergebnis: ${s}` });
        return {
          frage,
          antwort: s,
          format: "int",
          weg: `${links} = ${s}x — nur die Koeffizienten zählen, das x bleibt stehen.`,
          html: `<p>Gleichartige Terme: nur die Zahlen davor zählen — das x
            bleibt als Einheit stehen.</p>
            <p><b>Beispiel:</b> 4x + 9x = 13x, denn 4 + 9 = 13.</p>
            <p><b>Sonderfall:</b> ein nacktes x zählt als 1x — 3x − x = 2x.</p>`,
          schritte,
        };
      },
      html: `<p>Gleichartige Terme zusammenfassen: Koeffizienten zählen, Einheit bleibt.</p>
        <p><b>Beispiel:</b> 4x + 9x − 5x = 8x.</p>
        <p><b>Sonderfall:</b> nur Terme mit demselben Buchstaben verschmelzen — 4x und 4y bleiben getrennt.</p>`,
    },
    {
      nr: 261, titel: "Binomische Formeln", prio: 3,
      gen(stufe) {
        /* Zwei Formen (AUFTRAG 259): (x + a)² = x² + 2ax + a² — gefragt ist
           die mittlere Zahl 2a; und die Differenz-Formel an den Rändern
           von 100: 103 × 97 = (100 + 3) × (100 − 3) = 100² − 3². sg1 nur
           die erste Form, sg2 Produkte an den Rändern, sg3 beide größer.
           Pools 4/4/6. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let form, a, e, frage, schritte, weg;
        if (sg === 1) {
          a = wahle([2, 3, 4, 5]);
          e = 2 * a;
          form = "plus";
          frage = wahle([
            `(x + ${a})² = x² + ? · x + ${a * a} — gefragt ist die Zahl vor x.`,
            `Das Quadrat (x + ${a})² ausgeschrieben: x² + ? · x + ${a * a} — gefragt ist der fehlende Koeffizient.`,
          ]);
          schritte = [
            { text: `Binomische Formel: das Doppelte des Summanden gibt die mittlere Zahl.` },
            { text: `Doppelt: 2 · ${a} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `2a = 2 · ${a} = ${e}.`;
        } else if (sg === 2) {
          a = wahle([3, 4, 6, 8]);
          e = 10000 - a * a;
          form = "rand";
          frage = wahle([
            `${100 + a} × ${100 - a} = ? (Ränder um 100 — Differenz-Formel)`,
          ]);
          schritte = [
            { text: `Ränder um 100 — (${100 + a}) × (${100 - a}) = (100 + ${a}) × (100 − ${a}).` },
            { text: `Differenz-Formel: 100² − ${a}² = 10000 − ${a * a}.` },
            { text: `10000 − ${a * a} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `${100 + a} × ${100 - a} = 100² − ${a}² = ${e}.`;
        } else {
          const paket = wahle([
            { f: "rand", a: 4 }, { f: "rand", a: 5 }, { f: "rand", a: 7 }, { f: "rand", a: 9 },
            { f: "plus", a: 12 }, { f: "plus", a: 15 },
          ]);
          form = paket.f; a = paket.a;
          if (form === "rand") {
            e = 10000 - a * a;
            frage = `${100 + a} × ${100 - a} = ? (Ränder um 100 — Differenz-Formel)`;
            schritte = [
              { text: `Ränder um 100 — (${100 + a}) × (${100 - a}) = (100 + ${a}) × (100 − ${a}).` },
              { text: `100² = 10000 und ${a}² = ${a * a}.` },
              { text: `10000 − ${a * a} = ${e}.` },
              { text: `Ergebnis: ${e}` },
            ];
            weg = `${100 + a} × ${100 - a} = 100² − ${a}² = ${e}.`;
          } else {
            e = 2 * a;
            frage = `(x + ${a})² = x² + ? · x + ${a * a} — gefragt ist die Zahl vor x.`;
            schritte = [
              { text: `Binomische Formel: das Doppelte des Summanden gibt die mittlere Zahl.` },
              { text: `Doppelt: 2 · ${a} = ${e}.` },
              { text: `Das letzte Glied prüfen: ${a}² = ${a * a} — passt zur Frage.` },
              { text: `Ergebnis: ${e}` },
            ];
            weg = `2a = 2 · ${a} = ${e}.`;
          }
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Binomische Formeln: (x + a)^2 = x^2 + 2 · a · x + a^2 und
            (x + a) × (x − a) = x^2 − a^2.</p>
            <p><b>Beispiel:</b> 103 × 97 = (100 + 3) × (100 − 3) = 100^2 − 3^2 = 9991.</p>
            <p><b>Sonderfall:</b> bei (x − a)² wechselt die mittlere Zahl das
            Vorzeichen — ihr Betrag bleibt 2a.</p>`,
          schritte,
        };
      },
      html: `<p>Binomische Formeln als Rechentricks: der Summand verdoppelt
        sich in die Mitte, Ränder um 100 sparen das Rechnen.</p>
        <p><b>Beispiel:</b> 104 × 96 = 100^2 − 4^2 = 9984.</p>
        <p><b>Sonderfall:</b> (x + 5)^2 = x^2 + 10x + 25 — die 25 steht fertig.</p>`,
    },
    {
      nr: 262, titel: "Gleichungen umstellen", prio: 3,
      gen(stufe) {
        /* Lineare Gleichungen mit ganzzahliger Lösung, jeder
           Umformungsschritt einzeln (AUFTRAG 262). sg1 Verschieben
           (+/− auf beiden Seiten), sg2 Teilen nach Abzug, sg3 x auf
           beiden Seiten. Variablen-Gleichungen zählt der Formel-Leser
           als variabel (kein Risiko); die Ziffern-Ketten sind exakt.
           Pools 8/8/8. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [{ op: "+", a: 7, b: 12 }, { op: "−", a: 6, b: 9 }, { op: "+", a: 5, b: 11 }, { op: "−", a: 8, b: 3 },
             { op: "+", a: 9, b: 15 }, { op: "−", a: 4, b: 8 }, { op: "+", a: 6, b: 14 }, { op: "−", a: 7, b: 5 }]
          : sg === 2
            ? [{ c: 2, a: 5, x: 7 }, { c: 3, a: 4, x: 5 }, { c: 4, a: 6, x: 4 }, { c: 5, a: 7, x: 3 },
               { c: 2, a: 8, x: 9 }, { c: 3, a: 9, x: 6 }, { c: 4, a: 5, x: 7 }, { c: 5, a: 6, x: 4 }]
            : [{ p: 7, q: 3, a: 6, b: 14 }, { p: 9, q: 4, a: 8, b: 13 }, { p: 8, q: 5, a: 7, b: 10 },
               { p: 6, q: 2, a: 9, b: 21 }, { p: 7, q: 4, a: 5, b: 8 }, { p: 9, q: 6, a: 6, b: 12 },
               { p: 8, q: 3, a: 4, b: 14 }, { p: 6, q: 1, a: 7, b: 17 }];
        let frage, schritte, weg, x;
        if (sg === 1) {
          const d = wahle(daten);
          x = d.op === "+" ? d.b - d.a : d.b + d.a;
          frage = `Löse die Gleichung x ${d.op} ${d.a} = ${d.b} — gefragt ist x.`;
          schritte = [
            { text: `Ausgang: x ${d.op} ${d.a} = ${d.b}.` },
            d.op === "+"
              ? { text: `Auf beiden Seiten − ${d.a}: x = ${d.b} − ${d.a} = ${x}.` }
              : { text: `Auf beiden Seiten + ${d.a}: x = ${d.b} + ${d.a} = ${x}.` },
            { text: `Ergebnis: ${x}` },
          ];
          weg = `x ${d.op} ${d.a} = ${d.b} → x = ${x} (beide Seiten ${d.op === "+" ? "−" : "+"} ${d.a}).`;
        } else if (sg === 2) {
          const d = wahle(daten);
          const b = d.c * d.x + d.a;
          x = d.x;
          frage = `Löse die Gleichung ${d.c}x + ${d.a} = ${b} — gefragt ist x.`;
          schritte = [
            { text: `Ausgang: ${d.c}x + ${d.a} = ${b}.` },
            { text: `Auf beiden Seiten − ${d.a}: ${d.c}x = ${b} − ${d.a} = ${d.c * d.x}.` },
            { text: `Geteilt durch ${d.c}: x = ${d.c * d.x} / ${d.c} = ${x}.` },
            { text: `Ergebnis: ${x}` },
          ];
          weg = `${d.c}x + ${d.a} = ${b} → ${d.c}x = ${d.c * d.x} → x = ${x}.`;
        } else {
          const d = wahle(daten);
          const c = d.p - d.q;
          x = (d.b - d.a) / c;
          frage = `Löse die Gleichung ${d.p}x + ${d.a} = ${d.q}x + ${d.b} — gefragt ist x.`;
          schritte = [
            { text: `Ausgang: ${d.p}x + ${d.a} = ${d.q}x + ${d.b}.` },
            { text: `Die ${d.q}x auf beiden Seiten weg: ${c}x + ${d.a} = ${d.b}.` },
            { text: `Auf beiden Seiten − ${d.a}: ${c}x = ${d.b} − ${d.a} = ${d.b - d.a}.` },
            { text: `Geteilt durch ${c}: x = ${d.b - d.a} / ${c} = ${x}.` },
            { text: `Ergebnis: ${x}` },
          ];
          weg = `${d.p}x + ${d.a} = ${d.q}x + ${d.b} → ${c}x = ${d.b - d.a} → x = ${x}.`;
        }
        return {
          frage,
          antwort: x,
          format: "int",
          weg,
          html: `<p>Gleichungen umstellen: auf beiden Seiten dasselbe tun, bis
            x allein links steht — jeder Schritt einzeln.</p>
            <p><b>Beispiel:</b> 3x + 5 = 20 → 3x = 15 → x = 5.</p>
            <p><b>Sonderfall:</b> x auf beiden Seiten — erst die kleineren x
            auf beiden Seiten wegnehmen, dann wie gewohnt umstellen.</p>`,
          schritte,
        };
      },
      html: `<p>Umstellen: gleiche Operation auf beiden Seiten, x am Ende allein.</p>
        <p><b>Beispiel:</b> x + 7 = 12 → x = 5.</p>
        <p><b>Sonderfall:</b> Minus vor x — erst auf beiden Seiten +x, dann weiter.</p>`,
    },
    {
      nr: 263, titel: "Kürzen modulo n", prio: 3,
      gen(stufe) {
        /* k·x ≡ r (mod n): um k kürzen geht nur, wenn ggT(k, n) = 1
           (AUFTRAG 263: 3x ≡ 12 (mod 7) → x ≡ 4). sg1 kürzen mit
           teilerfremden Paaren, sg2 Ja/Nein Erlaubnis (beide Fälle),
           sg3 größer gemischt — bool-Einträge mit Ja und Nein (AUFTRAG
           Regel 350: halb und halb). Die Ja/Nein-Antwort wird IMMER aus
           ggT(k, n) = 1 berechnet, nie gespeichert (Prüfer-Fund F2).
           Der Formel-Leser liest ≡ mit (mod m). Pools 4/8/10. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [{ k: 3, n: 7, r: 12 }, { k: 5, n: 11, r: 10 }, { k: 3, n: 11, r: 9 }, { k: 5, n: 7, r: 20 }]
          : sg === 2
            ? [{ k: 4, n: 6, r: 2 }, { k: 6, n: 9, r: 3 }, { k: 4, n: 10, r: 6 }, { k: 6, n: 8, r: 4 },
               { k: 3, n: 7, r: 5 }, { k: 5, n: 11, r: 7 }, { k: 2, n: 9, r: 8 }, { k: 3, n: 8, r: 6 }]
            : [{ form: "int", k: 4, n: 13, r: 24 }, { form: "int", k: 6, n: 13, r: 30 }, { form: "int", k: 9, n: 14, r: 27 },
               { form: "int", k: 8, n: 15, r: 16 }, { form: "bool", k: 5, n: 13, r: 20 }, { form: "bool", k: 3, n: 14, r: 27 },
               { form: "bool", k: 7, n: 15, r: 21 }, { form: "bool", k: 4, n: 11, r: 9 },
               { form: "bool", k: 6, n: 15, r: 9 }, { form: "bool", k: 6, n: 14, r: 8 }];
        const z = wahle(daten);
        let frage, schritte, weg, antwort, format;
        const ggT = (u, v) => { while (v) { const t = u % v; u = v; v = t; } return u; };
        if (sg === 1) {
          const x = z.r / z.k;
          antwort = x; format = "int";
          frage = `${z.k}x ≡ ${z.r} (mod ${z.n}) — um ${z.k} kürzen: x ≡ ? (mod ${z.n}), gefragt ist der Rest.`;
          schritte = [
            { text: `Kürzen um ${z.k} ist erlaubt: ${z.k} und ${z.n} sind teilerfremd.` },
            { text: `Beide Seiten durch ${z.k}: ${z.r} / ${z.k} = ${x}.` },
            { text: `Ergebnis: ${x}` },
          ];
          weg = `${z.k}x ≡ ${z.r} (mod ${z.n}) → x ≡ ${x} (mod ${z.n}).`;
        } else {
          const sollJa = ggT(z.k, z.n) === 1;
          const d = ggT(z.k, z.n);
          if (sg === 3 && z.form === "int") {
            const x = z.r / z.k;
            antwort = x; format = "int";
            frage = `${z.k}x ≡ ${z.r} (mod ${z.n}) — um ${z.k} kürzen: x ≡ ? (mod ${z.n}), gefragt ist der Rest.`;
            schritte = [
              { text: `Kürzen um ${z.k} ist erlaubt: ${z.k} und ${z.n} sind teilerfremd.` },
              { text: `Beide Seiten durch ${z.k}: ${z.r} / ${z.k} = ${x}.` },
              { text: `Probe: ${z.k} · ${x} = ${z.r} — der Rest passt.` },
              { text: `Ergebnis: ${x}` },
            ];
            weg = `${z.k}x ≡ ${z.r} (mod ${z.n}) → x ≡ ${x} (mod ${z.n}).`;
          } else {
            antwort = sollJa; format = "bool";
            frage = `Darf man hier kürzen — ${z.k}x ≡ ${z.r} (mod ${z.n}), Kürzen um ${z.k}? (Ja/Nein, mit Grund im letzten Schritt)`;
            schritte = [
              { text: `ggT prüfen: ${z.k} und ${z.n} — gemeinsam teilen sie ${d === 1 ? "nur die 1" : `die ${d}`}.` },
            ];
            if (sollJa) {
              schritte.push({ text: `Teilerfremd — kürzen um ${z.k} ändert die Lösungsmenge nicht.` });
              schritte.push({ text: `Ergebnis: Ja — ${z.k} und ${z.n} sind teilerfremd.` });
            } else {
              schritte.push({ text: `Kürzen um ${z.k} wäre unzulässig — erst den gemeinsamen Teiler ${d} bearbeiten, dann weiterrechnen.` });
              schritte.push({ text: `Ergebnis: Nein — ${z.k} und ${z.n} haben den gemeinsamen Teiler ${d}.` });
            }
            weg = `${z.k} und ${z.n} teilen ${d === 1 ? "nur die 1" : `die ${d}`} — kürzen ${sollJa ? "erlaubt" : "nicht erlaubt"}.`;
          }
        }
        return {
          frage,
          antwort,
          format,
          weg,
          html: `<p>Kürzen modulo n: k·x mit Rest r modulo n darf um k gekürzt werden,
            wenn k und n teilerfremd sind — sonst verfälscht das Kürzen.</p>
            <p><b>Beispiel:</b> 3x mit Rest 12 modulo 7 — kürzen um 3 gibt x mit Rest 4
            modulo 7, denn 3 und 7 sind teilerfremd.</p>
            <p><b>Sonderfall:</b> 4x mit Rest 8 modulo 6: 4 und 6 teilen die 2 — erst um 2
            kürzen (dann Rest 4 modulo 3) und dann weiter.</p>`,
          schritte,
        };
      },
      html: `<p>Kürzen modulo n geht nur bei Teilerfremdheit von Faktor und Modul.</p>
        <p><b>Beispiel:</b> 3x mit Rest 12 modulo 7, gekürzt um 3 — x hat Rest 4 modulo 7.</p>
        <p><b>Sonderfall:</b> Faktor und Modul teilen mehr als die 1 — Nein, erst den Teiler bearbeiten.</p>`,
    },
    {
      nr: 264, titel: "Exponenten addieren", prio: 3,
      gen(stufe) {
        /* g^a · g^b = g^(a+b) — gefragt ist der Exponent (AUFTRAG 264-268
           gemeinsam); sg3 in einer Gruppe der Ordnung q: Exponent
           modulo q. Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[2, 5], [3, 4], [2, 6], [3, 5]]
          : sg === 2
            ? [[2, 3, 4], [2, 4, 3], [3, 2, 5], [4, 2, 3]]
            : [[5, 6, 7], [4, 5, 7], [6, 7, 11], [8, 9, 11]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg === 1) {
          e = d[0] + d[1];
          frage = `g^${d[0]} · g^${d[1]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Gleiche Basis g — die Hochzahlen addieren sich: ${d[0]} + ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · g^${d[1]} = g^${e}.`;
        } else if (sg === 2) {
          e = d[0] + d[1] + d[2];
          frage = `g^${d[0]} · g^${d[1]} · g^${d[2]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Ersten zwei Faktoren: ${d[0]} + ${d[1]} = ${d[0] + d[1]}.` },
            { text: `Dazu der dritte: ${d[0] + d[1]} + ${d[2]} = ${e}.` },
            { text: `g^${d[0]} · g^${d[1]} · g^${d[2]} = g^${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · g^${d[1]} · g^${d[2]} = g^${e}.`;
        } else {
          const q = d[2];
          const roh = d[0] + d[1];
          e = roh % q;
          frage = `In einer Gruppe der Ordnung ${q}: g^${d[0]} · g^${d[1]} = g^? — gefragt ist der Exponent (modulo ${q}).`;
          schritte = [
            { text: `Gleiche Basis — addieren: ${d[0]} + ${d[1]} = ${roh}.` },
            { text: `Die Ordnung ${q} — der Exponent zählt modulo ${q}, also ${roh} − ${q} = ${e}.` },
            { text: `g^${d[0]} · g^${d[1]} = g^${e} (modulo ${q}).` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · g^${d[1]} = g^${roh} = g^${e} (modulo ${q}).`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Gleiche Basis: die Exponenten addieren sich.</p>
            <p><b>Beispiel:</b> g^3 · g^5 = g^8.</p>
            <p><b>Sonderfall:</b> in einer Gruppe der Ordnung q zählt der
            Exponent modulo q — g^7 · g^6 = g^13 = g^2 bei q = 11.</p>`,
          schritte,
        };
      },
      html: `<p>Exponenten addieren: gleiche Basis, die Hochzahlen addieren sich.</p>
        <p><b>Beispiel:</b> g^3 · g^5 = g^8.</p>
        <p><b>Sonderfall:</b> in der Gruppe der Ordnung q zählt der Exponent modulo q.</p>`,
    },
    {
      nr: 265, titel: "Exponenten subtrahieren", prio: 3,
      gen(stufe) {
        /* g^a / g^b = g^(a−b) — gefragt ist der Exponent; sg3 in der
           Gruppe der Ordnung q auch mit a < b (modulo q dazuzählen).
           Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[7, 3], [8, 5], [9, 4], [6, 2]]
          : sg === 2
            ? [[9, 3, 2], [8, 4, 1], [10, 5, 2], [9, 2, 3]]
            : [[3, 8, 11], [2, 7, 7], [5, 9, 11], [4, 10, 13]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg === 1) {
          e = d[0] - d[1];
          frage = `g^${d[0]} / g^${d[1]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Gleiche Basis g — die Hochzahlen subtrahieren sich: ${d[0]} − ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} / g^${d[1]} = g^${e}.`;
        } else if (sg === 2) {
          e = d[0] - d[1] - d[2];
          frage = `(g^${d[0]} / g^${d[1]}) / g^${d[2]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Ersten zwei: ${d[0]} − ${d[1]} = ${d[0] - d[1]}.` },
            { text: `Dann: ${d[0] - d[1]} − ${d[2]} = ${e}.` },
            { text: `(g^${d[0]} / g^${d[1]}) / g^${d[2]} = g^${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `(g^${d[0]} / g^${d[1]}) / g^${d[2]} = g^${e}.`;
        } else {
          const q = d[2];
          const roh = d[0] - d[1];
          e = roh < 0 ? roh + q : roh;
          frage = `In einer Gruppe der Ordnung ${q}: g^${d[0]} / g^${d[1]} = g^? — gefragt ist der Exponent (modulo ${q}).`;
          schritte = [
            { text: `Subtrahieren: ${d[0]} − ${d[1]} liegt unter 0.` },
            { text: `Modulo ${q}: ${q} dazuzählen — ${d[0]} − ${d[1]} + ${q} = ${e}.` },
            { text: `g^${d[0]} / g^${d[1]} = g^${e} (modulo ${q}).` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} / g^${d[1]} = g^${e} (modulo ${q}).`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Gleiche Basis: beim Teilen subtrahieren sich die Exponenten.</p>
            <p><b>Beispiel:</b> g^8 / g^3 = g^5.</p>
            <p><b>Sonderfall:</b> in der Gruppe der Ordnung q zählt der Exponent
            modulo q — liegt er unter 0, zähle q dazu (g^3 / g^8 = g^6 bei q = 11).</p>`,
          schritte,
        };
      },
      html: `<p>Exponenten subtrahieren: gleiche Basis, beim Teilen zieht sich die Hochzahl ab.</p>
        <p><b>Beispiel:</b> g^8 / g^3 = g^5.</p>
        <p><b>Sonderfall:</b> unter 0 modulo q — q dazuzählen.</p>`,
    },
    {
      nr: 266, titel: "Exponenten multiplizieren", prio: 3,
      gen(stufe) {
        /* (g^a)^b = g^(a·b) — gefragt ist der Exponent; sg2 verkettete
           Klammern, sg3 in der Gruppe der Ordnung q (modulo q). Pools
           4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[3, 4], [2, 5], [4, 3], [2, 3]]
          : sg === 2
            ? [[2, 2, 3], [2, 3, 2], [3, 2, 2], [2, 2, 2]]
            : [[6, 8, 13], [5, 7, 11], [9, 6, 13], [7, 4, 11]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg === 1) {
          e = d[0] * d[1];
          frage = `(g^${d[0]})^${d[1]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Potenz über Potenz — die Hochzahlen multiplizieren sich: ${d[0]} · ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `(g^${d[0]})^${d[1]} = g^${e}.`;
        } else if (sg === 2) {
          e = d[0] * d[1] * d[2];
          frage = `((g^${d[0]})^${d[1]})^${d[2]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Innerste Klammer zuerst: ${d[0]} · ${d[1]} = ${d[0] * d[1]}.` },
            { text: `Dann: ${d[0] * d[1]} · ${d[2]} = ${e}.` },
            { text: `((g^${d[0]})^${d[1]})^${d[2]} = g^${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `((g^${d[0]})^${d[1]})^${d[2]} = g^${e}.`;
        } else {
          const q = d[2];
          const roh = d[0] * d[1];
          const m = Math.floor(roh / q);
          e = roh % q;
          frage = `(g^${d[0]})^${d[1]} in der Gruppe der Ordnung ${q} — der Exponent modulo ${q} ist ?.`;
          schritte = [
            { text: `Hochzahlen multiplizieren: ${d[0]} · ${d[1]} = ${roh}.` },
            { text: `Ordnung ${q} — ${roh} − ${m} · ${q} = ${roh} − ${m * q} = ${e}.` },
            { text: `(g^${d[0]})^${d[1]} = g^${e} (modulo ${q}).` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `(g^${d[0]})^${d[1]} = g^${roh} = g^${e} (modulo ${q}).`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Potenz über Potenz: die Exponenten multiplizieren sich.</p>
            <p><b>Beispiel:</b> (g^3)^4 = g^12.</p>
            <p><b>Sonderfall:</b> in der Gruppe der Ordnung q zählt der Exponent
            modulo q — (g^6)^8 = g^48 = g^9 bei q = 13.</p>`,
          schritte,
        };
      },
      html: `<p>Exponenten multiplizieren: Potenz über Potenz multipliziert die Hochzahlen.</p>
        <p><b>Beispiel:</b> (g^3)^4 = g^12.</p>
        <p><b>Sonderfall:</b> modulo q zählen — Rest nehmen.</p>`,
    },
    {
      nr: 267, titel: "Inverse Gruppenelemente", prio: 3,
      gen(stufe) {
        /* Das Inverse von g^a ist g^(q−a) — gefragt ist die Hochzahl;
           sg2 in Produkt-Form (g^a · g^b = e), sg3 Doppelte Inversion.
           Kein g^(−a) im Text (Caret-Minus unlesbar) — immer über
           „zusammen ergibt es e" / „Ordnung q". Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[3, 10], [2, 8], [4, 9], [3, 7]]
          : sg === 2
            ? [[4, 12], [5, 15], [6, 20], [7, 12]]
            : [[3, 10], [4, 12], [2, 9], [5, 11]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg === 1) {
          e = d[1] - d[0];
          frage = `Das Inverse von g^${d[0]} in einer Gruppe der Ordnung ${d[1]} — geschrieben als g^? (gefragt ist die Hochzahl).`;
          schritte = [
            { text: `Invers heißt: das Produkt ergibt e — die Hochzahlen ergeben zusammen ${d[1]}.` },
            { text: `${d[1]} − ${d[0]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Das Inverse von g^${d[0]} (Ordnung ${d[1]}) ist g^${e}.`;
        } else if (sg === 2) {
          e = d[1] - d[0];
          frage = `g^${d[0]} · g^b = e in der Gruppe der Ordnung ${d[1]} — gefragt ist die Hochzahl b (als Zahl).`;
          schritte = [
            { text: `Zusammen ergibt das e: die beiden Hochzahlen ergeben zusammen ${d[1]}.` },
            { text: `b = ${d[1]} − ${d[0]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · g^${e} = e in der Gruppe der Ordnung ${d[1]}.`;
        } else {
          e = d[0];
          frage = `Das Inverse vom Inversen von g^${d[0]} in der Gruppe der Ordnung ${d[1]} — als Hochzahl gefragt: g^?`;
          schritte = [
            { text: `Erst invers: ${d[1]} − ${d[0]} = ${d[1] - d[0]}.` },
            { text: `Nochmals invers: ${d[1]} − ${d[1] - d[0]} = ${d[0]}.` },
            { text: `Das Inverse vom Inversen ist wieder g^${d[0]} — die Hochzahl ist ${d[0]}.` },
            { text: `Ergebnis: ${d[0]}` },
          ];
          weg = `Das Inverse vom Inversen von g^${d[0]} (Ordnung ${d[1]}) ist wieder g^${d[0]}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Inverses in der Gruppe: das Inverse von g^a ist g^(q−a) —
            zusammen ergeben die Hochzahlen die Ordnung q.</p>
            <p><b>Beispiel:</b> Ordnung 10: das Inverse von g^3 ist g^7, denn 3 + 7 = 10.</p>
            <p><b>Sonderfall:</b> das Inverse vom Inversen ist wieder g^a selbst.</p>`,
          schritte,
        };
      },
      html: `<p>Inverse Gruppenelemente: Hochzahlen ergänzen sich zur Ordnung q.</p>
        <p><b>Beispiel:</b> Ordnung 10: das Inverse von g^3 ist g^7.</p>
        <p><b>Sonderfall:</b> zweimal invers — wieder g^a selbst.</p>`,
    },
    {
      nr: 268, titel: "Neutrale Elemente eliminieren", prio: 3,
      gen(stufe) {
        /* e ändert nichts: e · g^a = g^a — gefragt ist der Exponent;
           sg2 e mitten im Produkt, sg3 zwei e in drei Faktoren. Pools
           4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [2, 3, 4, 5]
          : sg === 2
            ? [[3, 5], [4, 6], [2, 7], [5, 4]]
            : [[2, 3, 1], [4, 2, 2], [3, 3, 2], [5, 2, 3]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg === 1) {
          e = d;
          frage = `e · g^${d} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `e ist das neutrale Element — es ändert nichts: g^${d} bleibt g^${d}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `e · g^${d} = g^${d}.`;
        } else if (sg === 2) {
          e = d[0] + d[1];
          frage = `g^${d[0]} · e · g^${d[1]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `e ist neutral — raus damit: g^${d[0]} · g^${d[1]} bleibt.` },
            { text: `Gleiche Basis: ${d[0]} + ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · e · g^${d[1]} = g^${e}.`;
        } else {
          e = d[0] + d[1] + d[2];
          frage = `g^${d[0]} · e · g^${d[1]} · e · g^${d[2]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Zwei neutrale Elemente — beide raus: g^${d[0]} · g^${d[1]} · g^${d[2]} bleibt.` },
            { text: `Ersten zwei: ${d[0]} + ${d[1]} = ${d[0] + d[1]}.` },
            { text: `Dazu der dritte: ${d[0] + d[1]} + ${d[2]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} · e · g^${d[1]} · e · g^${d[2]} = g^${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Neutrale Elemente: e multipliziert nichts — es fliegt raus,
            die restlichen Hochzahlen addieren sich.</p>
            <p><b>Beispiel:</b> g^3 · e · g^5 = g^8.</p>
            <p><b>Sonderfall:</b> mehrere e nacheinander — jedes fällt einzeln weg.</p>`,
          schritte,
        };
      },
      html: `<p>Neutrale Elemente eliminieren: e ändert nichts und fällt weg.</p>
        <p><b>Beispiel:</b> e · g^4 = g^4.</p>
        <p><b>Sonderfall:</b> mehrere e — alle einzeln raus, Rest addiert sich.</p>`,
    },
    {
      nr: 269, titel: "Substitution", prio: 3,
      gen(stufe) {
        /* Einsetzen kleiner Zahlen (AUFTRAG 269): x = 2^k oder y = x².
           sg1 zwei Platzhalter, sg2 mit x², sg3 mit x = 2^k. Pools 6/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([
            { x: 2, y: 3, a: 2, b: 3 }, { x: 4, y: 1, a: 1, b: 5 }, { x: 3, y: 2, a: 3, b: 2 },
            { x: 2, y: 4, a: 4, b: 1 }, { x: 5, y: 1, a: 1, b: 2 }, { x: 1, y: 5, a: 2, b: 2 },
          ]);
          e = d.a * d.x + d.b * d.y;
          frage = `Setze x = ${d.x} und y = ${d.y} ein: ${d.a}x + ${d.b}y = ? (gefragt ist der Wert)`;
          schritte = [
            { text: `Einsetzen: ${d.a} · ${d.x} + ${d.b} · ${d.y} = ${d.a * d.x} + ${d.b * d.y}.` },
            { text: `${d.a * d.x} + ${d.b * d.y} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `${d.a}x + ${d.b}y bei x = ${d.x}, y = ${d.y} ergibt ${e}.`;
        } else if (sg === 2) {
          const d = wahle([
            { x: 3, a: 1, b: 2 }, { x: 2, a: 3, b: 1 }, { x: 4, a: 1, b: 1 }, { x: 2, a: 2, b: 3 },
          ]);
          e = d.a * d.x * d.x + d.b * d.x;
          frage = `Setze ein: ${d.a}x² + ${d.b}x bei x = ${d.x} — gefragt ist der Wert.`;
          schritte = [
            { text: `Das Quadrat zuerst: ${d.a} · ${d.x}² = ${d.a} · ${d.x * d.x} = ${d.a * d.x * d.x}.` },
            { text: `Der lineare Teil: ${d.b} · ${d.x} = ${d.b * d.x}.` },
            { text: `${d.a * d.x * d.x} + ${d.b * d.x} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `${d.a}x² + ${d.b}x bei x = ${d.x} ergibt ${e}.`;
        } else {
          const d = wahle([
            { k: 3, a: 2 }, { k: 3, a: 5 }, { k: 4, a: 3 }, { k: 4, a: 1 },
          ]);
          const x = Math.pow(2, d.k);
          e = d.a === 1 ? x + 5 : x * d.a;
          frage = `Setze x = 2^${d.k} ein: ${d.a === 1 ? `x + 5` : `${d.a} · x`} = ? (gefragt ist der Wert)`;
          schritte = [
            { text: `x ausrechnen: 2^${d.k} = ${x}.` },
            { text: d.a === 1 ? `x + 5: ${x} + 5 = ${e}.` : `${d.a} · x: ${d.a} · ${x} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `x = 2^${d.k} = ${x} — der Wert ist ${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Substitution: Platzhalter durch ihre Werte ersetzen und
            ausrechnen — Quadrat und Potenz zuerst.</p>
            <p><b>Beispiel:</b> 2x + 3y bei x = 4, y = 2 ergibt 8 + 6 = 14.</p>
            <p><b>Sonderfall:</b> x = 2^k erst als Zahl ausrechnen, dann einsetzen.</p>`,
          schritte,
        };
      },
      html: `<p>Substitution: einsetzen, dann der Reihe nach ausrechnen.</p>
        <p><b>Beispiel:</b> x² + 2x bei x = 3 ergibt 9 + 6 = 15.</p>
        <p><b>Sonderfall:</b> x = 2^3 = 8 — erst die Potenz, dann der Rest.</p>`,
    },
    {
      nr: 270, titel: "Lineare Gleichungssysteme", prio: 3,
      gen(stufe) {
        /* Zwei Gleichungen, zwei Unbekannte, kleine ganze Lösungen
           (AUFTRAG 270). sg1 Additionsverfahren, sg2 Substitution,
           sg3 Subtraktion mit Koeffizient. Gefragt ist EINE Unbekannte.
           Pools 4/4/6. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([
            { s: 7, dd: 3, x: 5, y: 2 }, { s: 9, dd: 5, x: 7, y: 2 }, { s: 10, dd: 2, x: 6, y: 4 },
            { s: 8, dd: 4, x: 6, y: 2 },
          ]);
          e = d.x;
          frage = `Löse das System: x + y = ${d.s} und x − y = ${d.dd} — gefragt ist x.`;
          schritte = [
            { text: `Beide Gleichungen addieren — y fällt weg: 2x = ${d.s} + ${d.dd} = ${2 * d.x}.` },
            { text: `Beide Seiten durch 2: x = ${2 * d.x} / 2 = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `2x = ${d.s} + ${d.dd} = ${2 * d.x} → x = ${e}.`;
        } else if (sg === 2) {
          const d = wahle([
            { a: 1, s: 9, x: 4 }, { a: 2, s: 12, x: 5 }, { a: 1, s: 11, x: 5 }, { a: 3, s: 15, x: 6 },
          ]);
          e = d.x;
          frage = `Löse das System: y = x + ${d.a} und x + y = ${d.s} — gefragt ist x.`;
          schritte = [
            { text: `y einsetzen: x + (x + ${d.a}) = ${d.s}.` },
            { text: `Zusammenfassen: 2x + ${d.a} = ${d.s}, also 2x = ${d.s} − ${d.a} = ${2 * d.x}.` },
            { text: `Beide Seiten durch 2: x = ${2 * d.x} / 2 = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `2x + ${d.a} = ${d.s} → 2x = ${2 * d.x} → x = ${e}.`;
        } else {
          const d = wahle([
            { c: 2, s1: 11, s2: 7, x: 4, y: 3 }, { c: 3, s1: 14, s2: 8, x: 3, y: 5 },
            { c: 2, s1: 13, s2: 9, x: 4, y: 5 }, { c: 3, s1: 16, s2: 10, x: 3, y: 7 },
            { c: 2, s1: 12, s2: 8, x: 4, y: 4 }, { c: 3, s1: 13, s2: 7, x: 3, y: 4 },
          ]);
          e = d.x;
          frage = `Löse das System: ${d.c}x + y = ${d.s1} und x + y = ${d.s2} — gefragt ist x.`;
          schritte = [
            { text: `Erste Gleichung minus zweite — y fällt weg: ${d.c - 1}x = ${d.s1} − ${d.s2} = ${d.s1 - d.s2}.` },
            { text: d.c === 2 ? `x = ${e}.` : `Beide Seiten durch ${d.c - 1}: x = ${d.s1 - d.s2} / ${d.c - 1} = ${e}.` },
            { text: `Probe in der zweiten: ${e} + y = ${d.s2}, also y = ${d.y}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `${d.c - 1}x = ${d.s1} − ${d.s2} = ${d.s1 - d.s2} → x = ${e}, y = ${d.y}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Lineare Systeme: zwei Gleichungen, zwei Unbekannte — addieren
            oder einsetzen, bis eine Unbekannte fällt.</p>
            <p><b>Beispiel:</b> x + y = 7 und x − y = 3: addieren gibt 2x = 10,
            also x = 5.</p>
            <p><b>Sonderfall:</b> unterschiedliche Koeffizienten — erst eine
            Gleichung passend vervielfachen, dann addieren.</p>`,
          schritte,
        };
      },
      html: `<p>Lineare Gleichungssysteme: eine Unbekannte zum Verschwinden bringen.</p>
        <p><b>Beispiel:</b> x + y = 7, x − y = 3 → 2x = 10 → x = 5.</p>
        <p><b>Sonderfall:</b> Probe in der anderen Gleichung sichert y.</p>`,
    },
    {
      nr: 271, titel: "Modulare Gleichungssysteme", prio: 3,
      gen(stufe) {
        /* Systeme modulo p mit p = 5, 7, 11 (AUFTRAG 271). sg1 eine
           modulare Gleichung, sg2/3 zwei Gleichungen — Addieren gibt
           2x ≡ s + d, die Inverse von 2 mod p ist (p + 1) / 2.
           Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([
            { a: 2, b: 6, p: 7 }, { a: 3, b: 8, p: 11 }, { a: 1, b: 5, p: 7 }, { a: 4, b: 9, p: 11 },
          ]);
          e = (d.b - d.a) % d.p;
          frage = `Löse modulo ${d.p}: x + ${d.a} ≡ ${d.b} (mod ${d.p}) — gefragt ist der Rest von x.`;
          schritte = [
            { text: `Auf beiden Seiten − ${d.a}: x ≡ ${d.b} − ${d.a} ≡ ${e} (mod ${d.p}).` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `x ≡ ${d.b} − ${d.a} ≡ ${e} (mod ${d.p}).`;
        } else {
          const d = sg === 2
            ? wahle([
                { p: 5, s: 3, dd: 1 }, { p: 7, s: 4, dd: 2 }, { p: 11, s: 5, dd: 3 }, { p: 7, s: 6, dd: 2 },
              ])
            : wahle([
                { p: 5, s: 4, dd: 2 }, { p: 7, s: 5, dd: 1 }, { p: 11, s: 7, dd: 3 }, { p: 11, s: 6, dd: 2 },
              ]);
          const inv2 = (d.p + 1) / 2;
          const roh = d.s + d.dd;
          e = (inv2 * roh) % d.p;
          frage = `Löse das System modulo ${d.p}: x + y ≡ ${d.s} (mod ${d.p}) und x − y ≡ ${d.dd} (mod ${d.p}) — gefragt ist der Rest von x.`;
          schritte = [
            { text: `Beide addieren — y fällt weg: 2x ≡ ${roh} (mod ${d.p}).` },
            { text: `Die Inverse von 2 modulo ${d.p} ist ${inv2} (2 · ${inv2} = ${2 * inv2}, das ist 1 modulo ${d.p}).` },
            { text: `x ≡ ${inv2} · ${roh} = ${inv2 * roh} — modulo ${d.p} ist das ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `2x ≡ ${roh} (mod ${d.p}) → x ≡ ${inv2} · ${roh} ≡ ${e} (mod ${d.p}).`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Modulare Systeme: addieren macht eine Unbekannte weg — dann
            mit der Inversen des Koeffizienten multiplizieren.</p>
            <p><b>Beispiel:</b> modulo 5: x + y ≡ 3, x − y ≡ 1 → 2x ≡ 4 →
            x ≡ 3 · 4 ≡ 2 (mod 5).</p>
            <p><b>Sonderfall:</b> die Inverse von 2 modulo p ist (p + 1) / 2 —
            bei p = 7 also 4.</p>`,
          schritte,
        };
      },
      html: `<p>Modulare Gleichungssysteme: addieren, dann den Koeffizienten inversieren.</p>
        <p><b>Beispiel:</b> 2x ≡ 4 (mod 5) → x ≡ 2 (mod 5), denn 2 · 3 = 6 ≡ 1 (mod 5).</p>
        <p><b>Sonderfall:</b> Inverse von 2 modulo p ist (p + 1) / 2.</p>`,
    },
    {
      nr: 272, titel: "Lineare Interpolation", prio: 3,
      gen(stufe) {
        /* Zwischen zwei Punkten geradlinig schätzen (AUFTRAG 272),
           glatte Ergebnisse. sg1 Mittelpunkt ab x = 0, sg2 Mittelpunkt
           zwischen größeren Stellen, sg3 beliebige Stelle. Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const d = sg === 1
          ? wahle([
              { x1: 0, y1: 2, x2: 4, y2: 10, xm: 2 }, { x1: 0, y1: 1, x2: 4, y2: 9, xm: 2 },
              { x1: 0, y1: 4, x2: 6, y2: 16, xm: 3 }, { x1: 0, y1: 3, x2: 6, y2: 15, xm: 3 },
            ])
          : sg === 2
            ? wahle([
                { x1: 1, y1: 3, x2: 5, y2: 11, xm: 3 }, { x1: 2, y1: 4, x2: 6, y2: 12, xm: 4 },
                { x1: 1, y1: 5, x2: 5, y2: 13, xm: 3 }, { x1: 2, y1: 2, x2: 6, y2: 14, xm: 4 },
              ])
            : wahle([
                { x1: 0, y1: 1, x2: 5, y2: 16, xm: 3 }, { x1: 1, y1: 2, x2: 6, y2: 17, xm: 4 },
                { x1: 0, y1: 2, x2: 5, y2: 12, xm: 3 }, { x1: 1, y1: 3, x2: 6, y2: 13, xm: 4 },
              ]);
        const steig = (d.y2 - d.y1) / (d.x2 - d.x1);
        const e = d.y1 + steig * (d.xm - d.x1);
        const frage = `Lineare Interpolation: f(${d.x1}) = ${d.y1} und f(${d.x2}) = ${d.y2} — gefragt ist f(${d.xm}) (glatte Zahl).`;
        const schritte = [
          { text: `Steigung: (${d.y2} − ${d.y1}) / ${d.x2 - d.x1} = ${steig}.` },
          { text: `Von ${d.x1} bis ${d.xm} sind es ${d.xm - d.x1} Schritte: ${d.y1} + ${steig} · ${d.xm - d.x1}.` },
        ];
        if (sg >= 2) schritte.push({ text: `${steig} · ${d.xm - d.x1} = ${steig * (d.xm - d.x1)}.` });
        schritte.push({ text: `${d.y1} + ${steig * (d.xm - d.x1)} = ${e}.` });
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage,
          antwort: e,
          format: "int",
          weg: `f(${d.xm}) = ${d.y1} + ${steig} · ${d.xm - d.x1} = ${e}.`,
          html: `<p>Lineare Interpolation: zwischen zwei Punkten geradlinig —
            Steigung mal Schritte plus Startwert.</p>
            <p><b>Beispiel:</b> f(0) = 2, f(4) = 10 → Steigung 2, f(2) = 2 + 2 · 2 = 6.</p>
            <p><b>Sonderfall:</b> der Mittelpunkt ist das Mittel der beiden Werte.</p>`,
          schritte,
        };
      },
      html: `<p>Lineare Interpolation: Steigung mal Schritte plus Startwert.</p>
        <p><b>Beispiel:</b> f(0) = 2, f(4) = 10 → f(2) = 6.</p>
        <p><b>Sonderfall:</b> der Mittelpunkt ist das Mittel der Werte.</p>`,
    },
    {
      nr: 273, titel: "Lagrange-Interpolation", prio: 3,
      gen(stufe) {
        /* Aus 2 (sg1/2) bzw. 3 Punkten (sg3, AUFTRAG 273 „auf schwer")
           den Wert an neuer Stelle — der Generator rechnet mit
           Differenzen, der Nachrechner mit Lagrange-Gewichten
           (anderer Weg, AUFTRAG Punkt 6). Pools 4/4/3. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg <= 2) {
          const d = sg === 1
            ? wahle([
                { y0: 2, y1: 4, ym: 3 }, { y0: 1, y1: 5, ym: 3 }, { y0: 3, y1: 7, ym: 5 }, { y0: 2, y1: 6, ym: 4 },
              ])
            : wahle([
                { y1: 4, y3: 10, ym: 7 }, { y1: 2, y3: 8, ym: 5 }, { y1: 5, y3: 11, ym: 8 }, { y1: 3, y3: 9, ym: 6 },
              ]);
          const x1 = sg === 1 ? 0 : 1;
          const x2 = sg === 1 ? 2 : 3;
          const xm = sg === 1 ? 1 : 2;
          e = (d[sg === 1 ? "y0" : "y1"] + d[sg === 1 ? "y1" : "y3"]) / 2;
          frage = `Lagrange: P(${x1}) = ${sg === 1 ? d.y0 : d.y1} und P(${x2}) = ${sg === 1 ? d.y1 : d.y3} — gefragt ist P(${xm}).`;
          schritte = [
            { text: `Zwei Punkte — die Gewichte an x = ${xm} sind je 1/2.` },
            { text: `1/2 · ${sg === 1 ? d.y0 : d.y1} + 1/2 · ${sg === 1 ? d.y1 : d.y3} = ${(sg === 1 ? d.y0 : d.y1) / 2} + ${(sg === 1 ? d.y1 : d.y3) / 2}.` },
            { text: `${(sg === 1 ? d.y0 : d.y1) / 2} + ${(sg === 1 ? d.y1 : d.y3) / 2} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `P(${xm}) = 1/2 · ${sg === 1 ? d.y0 : d.y1} + 1/2 · ${sg === 1 ? d.y1 : d.y3} = ${e}.`;
        } else {
          const d = wahle([
            { p: [1, 2, 5] }, { p: [0, 3, 8] }, { p: [2, 5, 10] },
          ]);
          const dy1 = d.p[1] - d.p[0], dy2 = d.p[2] - d.p[1];
          const dy3 = dy2 + (dy2 - dy1);
          e = d.p[2] + dy3;
          frage = `Lagrange mit 3 Punkten: P(0) = ${d.p[0]}, P(1) = ${d.p[1]}, P(2) = ${d.p[2]} — gefragt ist P(3).`;
          schritte = [
            { text: `Erste Differenzen: ${d.p[1]} − ${d.p[0]} = ${dy1}, ${d.p[2]} − ${d.p[1]} = ${dy2}.` },
            { text: `Zweite Differenz: ${dy2} − ${dy1} = ${dy2 - dy1} — sie bleibt: nächste erste Differenz ${dy2} + ${dy2 - dy1} = ${dy3}.` },
            { text: `P(3) = ${d.p[2]} + ${dy3} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `P(3) = ${d.p[2]} + ${dy3} = ${e} (Differenzen: ${dy1}, ${dy2}, dann ${dy3}).`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Lagrange-Interpolation: durch so viele Punkte wie nötig geht
            eine glatte Kurve — bei 2 Punkten halb-halb, bei 3 Punkten mit
            Differenzen weiter.</p>
            <p><b>Beispiel:</b> P(0) = 2 und P(2) = 6 → P(1) = 1/2 · 2 + 1/2 · 6 = 4.</p>
            <p><b>Sonderfall:</b> zweite Differenzen bleiben konstant — so springt
            man zur nächsten Stelle.</p>`,
          schritte,
        };
      },
      html: `<p>Lagrange-Interpolation: 2 Punkte halb-halb, 3 Punkte mit Differenzen.</p>
        <p><b>Beispiel:</b> P(0) = 1, P(1) = 2, P(2) = 5 → P(3) = 10.</p>
        <p><b>Sonderfall:</b> bei 2 Punkten ist P mittig das Mittel der Werte.</p>`,
    },
    {
      nr: 274, titel: "Kleine Matrizen multiplizieren", prio: 2,
      gen(stufe) {
        /* 2 × 2 mit einstelligen Zahlen, gefragt ist EIN Eintrag
           (AUFTRAG 274): Zeile mal Spalte, zwei Produkte addieren.
           sg1 nur Eintrag (1, 1), sg2 auch (1, 2)/(2, 1), sg3 alle vier.
           Pools 4/8/8. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const matrizen = [
          { a: 1, b: 2, c: 3, d: 4, e: 2, f: 0, g: 1, h: 3 },
          { a: 2, b: 1, c: 0, d: 3, e: 1, f: 4, g: 2, h: 1 },
          { a: 3, b: 2, c: 1, d: 1, e: 0, f: 2, g: 3, h: 1 },
          { a: 1, b: 3, c: 2, d: 2, e: 2, f: 1, g: 0, h: 3 },
        ];
        const m = wahle(matrizen);
        const zug = sg === 1 ? [[1, 1]] : sg === 2 ? [[1, 1], [1, 2], [2, 1]] : [[1, 1], [1, 2], [2, 1], [2, 2]];
        const [z, s] = wahle(zug);
        const erste = z === 1 ? [m.a, m.b] : [m.c, m.d];
        const zweite = s === 1 ? [m.e, m.g] : [m.f, m.h];
        const e = erste[0] * zweite[0] + erste[1] * zweite[1];
        const frage = `Die Matrizen [[${m.a}, ${m.b}], [${m.c}, ${m.d}]] und [[${m.e}, ${m.f}], [${m.g}, ${m.h}]] multipliziert — gefragt ist der Eintrag Zeile ${z}, Spalte ${s} (als Zahl).`;
        const zW = z === 1 ? "Erste" : "Zweite";
        const sW = s === 1 ? "erste" : "zweite";
        const schritte = [
          { text: `${zW} Zeile mal ${sW} Spalte: ${erste[0]} · ${zweite[0]} + ${erste[1]} · ${zweite[1]} = ${erste[0] * zweite[0]} + ${erste[1] * zweite[1]}.` },
          { text: `${erste[0] * zweite[0]} + ${erste[1] * zweite[1]} = ${e}.` },
          { text: `Ergebnis: ${e}` },
        ];
        return {
          frage,
          antwort: e,
          format: "int",
          weg: `Eintrag (${z}, ${s}): ${erste[0]} · ${zweite[0]} + ${erste[1]} · ${zweite[1]} = ${e}.`,
          html: `<p>Matrizen multiplizieren: Zeile mal Spalte — zwei Produkte
            addieren ergeben einen Eintrag.</p>
            <p><b>Beispiel:</b> [[1, 2], [3, 4]] × [[2, 0], [1, 3]]: Eintrag (1, 1)
            ist 1 · 2 + 2 · 1 = 4.</p>
            <p><b>Sonderfall:</b> jeder Eintrag hat sein eigenes Zeile-Spalte-Paar.</p>`,
          schritte,
        };
      },
      html: `<p>Matrizen multiplizieren: Zeile mal Spalte, ein Eintrag je Paar.</p>
        <p><b>Beispiel:</b> [[1, 2], [3, 4]] × [[2, 0], [1, 3]] → Eintrag (1, 1) = 4.</p>
        <p><b>Sonderfall:</b> gefragt ist immer nur EIN Eintrag.</p>`,
    },
    {
      nr: 275, titel: "Determinanten: ad − bc", prio: 3,
      gen(stufe) {
        /* Determinante der 2 × 2-Matrix: ad − bc (AUFTRAG 275). sg1
           einstellig positiv, sg2 mit negativer Determinante, sg3
           einstellig gemischt (AUFTRAG 274-276/278: einstellige
           Zahlen — Prüfer-Hinweis H1). Pools 8/6/6. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[3, 1, 2, 4], [2, 3, 1, 2], [4, 2, 3, 1], [1, 2, 3, 4], [5, 1, 2, 3], [3, 2, 4, 3], [2, 1, 1, 3], [4, 3, 2, 2]]
          : sg === 2
            ? [[1, 2, 3, 5], [2, 1, 4, 3], [3, 4, 1, 2], [1, 3, 2, 5], [2, 5, 1, 3], [4, 1, 3, 2]]
            : [[9, 8, 7, 6], [8, 9, 7, 8], [9, 7, 6, 5], [7, 9, 6, 8], [9, 6, 8, 5], [9, 8, 6, 7]];
        const d = wahle(daten);
        const e = d[0] * d[3] - d[1] * d[2];
        const frage = `Determinante der Matrix [[${d[0]}, ${d[1]}], [${d[2]}, ${d[3]}]] = ? (Schaubild ad − bc, gefragt ist die Zahl)`;
        const schritte = [
          { text: `ad − bc: ${d[0]} · ${d[3]} − ${d[1]} · ${d[2]} = ${d[0] * d[3]} − ${d[1] * d[2]}.` },
          { text: `${d[0] * d[3]} − ${d[1] * d[2]} = ${e}.` },
          { text: `Ergebnis: ${e}` },
        ];
        return {
          frage,
          antwort: e,
          format: "int",
          weg: `ad − bc = ${d[0]} · ${d[3]} − ${d[1]} · ${d[2]} = ${e}.`,
          html: `<p>Determinante der 2 × 2-Matrix: ad − bc — Diagonale minus
            Gegendiagonale.</p>
            <p><b>Beispiel:</b> [[3, 1], [2, 4]]: 3 · 4 − 1 · 2 = 10.</p>
            <p><b>Sonderfall:</b> Determinante 0 — die Matrix ist nicht invertierbar.</p>`,
          schritte,
        };
      },
      html: `<p>Determinante: ad − bc — Diagonale minus Gegendiagonale.</p>
        <p><b>Beispiel:</b> [[3, 1], [2, 4]] → 10.</p>
        <p><b>Sonderfall:</b> 0 heißt nicht invertierbar.</p>`,
    },
    {
      nr: 276, titel: "Kleine Matrizen invertieren", prio: 2,
      gen(stufe) {
        /* Inverse nur mit Determinante 1 oder −1 (AUFTRAG 276), auf
           „schwer" modulo 5/7. Gefragt ist EIN Eintrag. Kein
           "(1, 1) = x" in schritten (Komma splittet Klauseln!) —
           immer mit Doppelpunkt trennen. Pools 8/8/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([
            { m: [2, 1, 3, 2], z: 1, s: 2 }, { m: [1, 1, 2, 3], z: 1, s: 2 },
            { m: [3, 1, 2, 1], z: 2, s: 1 }, { m: [2, 3, 1, 2], z: 2, s: 1 },
            { m: [2, 1, 3, 2], z: 2, s: 1 }, { m: [1, 1, 2, 3], z: 2, s: 1 },
            { m: [3, 1, 2, 1], z: 1, s: 2 }, { m: [2, 3, 1, 2], z: 1, s: 2 },
          ]);
          const det = d.m[0] * d.m[3] - d.m[1] * d.m[2];
          e = d.z === 1 ? -d.m[1] / det : -d.m[2] / det;
          frage = `Inverse von [[${d.m[0]}, ${d.m[1]}], [${d.m[2]}, ${d.m[3]}]] — gefragt ist der Eintrag Zeile ${d.z}, Spalte ${d.s} (als Zahl).`;
          schritte = [
            { text: `Determinante: ${d.m[0]} · ${d.m[3]} − ${d.m[1]} · ${d.m[2]} = ${det}.` },
            { text: `Bei Determinante 1 tauscht die Inverse die Diagonale und dreht die Vorzeichen — der gesuchte Eintrag ist ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Determinante ${det} — Eintrag (${d.z}, ${d.s}) der Inversen ist ${e}.`;
        } else if (sg === 2) {
          const d = wahle([
            { m: [1, 2, 3, 5], z: 1, s: 1 }, { m: [2, 3, 3, 4], z: 2, s: 2 },
            { m: [1, 3, 1, 2], z: 1, s: 1 }, { m: [3, 5, 2, 3], z: 2, s: 2 },
            { m: [1, 2, 3, 5], z: 2, s: 2 }, { m: [2, 3, 3, 4], z: 1, s: 1 },
            { m: [1, 3, 1, 2], z: 2, s: 2 }, { m: [3, 5, 2, 3], z: 1, s: 1 },
          ]);
          const det = d.m[0] * d.m[3] - d.m[1] * d.m[2];
          e = d.z === 1 ? (d.s === 1 ? -d.m[3] : d.m[1]) : (d.s === 1 ? d.m[2] : -d.m[0]);
          frage = `Inverse von [[${d.m[0]}, ${d.m[1]}], [${d.m[2]}, ${d.m[3]}]] — gefragt ist der Eintrag Zeile ${d.z}, Spalte ${d.s} (als Zahl).`;
          schritte = [
            { text: `Determinante: ${d.m[0]} · ${d.m[3]} − ${d.m[1]} · ${d.m[2]} = ${det}.` },
            { text: `Determinante −1: tauschen, Vorzeichen drehen, zusätzlich umdrehen — der gesuchte Eintrag ist ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Determinante ${det} — Eintrag (${d.z}, ${d.s}) der Inversen ist ${e}.`;
        } else {
          const d = wahle([
            { m: [1, 2, 3, 4], p: 5 }, { m: [1, 3, 2, 4], p: 7 },
            { m: [1, 1, 3, 4], p: 7 }, { m: [2, 3, 1, 2], p: 5 },
          ]);
          const detRoh = d.m[0] * d.m[3] - d.m[1] * d.m[2];
          const det = ((detRoh % d.p) + d.p) % d.p;
          let inv = 1;
          while (inv * det % d.p !== 1) inv++;
          e = (d.m[3] * inv) % d.p;
          frage = `Inverse modulo ${d.p}: Eintrag Zeile 1, Spalte 1 der Inversen von [[${d.m[0]}, ${d.m[1]}], [${d.m[2]}, ${d.m[3]}]] (Rest modulo ${d.p}).`;
          schritte = [
            { text: `Determinante: ${d.m[0]} · ${d.m[3]} − ${d.m[1]} · ${d.m[2]} = ${detRoh}, modulo ${d.p} ist das ${det}.` },
            { text: `Die Inverse von ${det} modulo ${d.p} ist ${inv} (${det} · ${inv} = ${det * inv}, das ist 1 modulo ${d.p}).` },
            { text: `Eintrag (1, 1) ist ${d.m[3]} mal der Inversen: ${d.m[3]} · ${inv} = ${d.m[3] * inv}.` },
            { text: `${d.m[3] * inv} modulo ${d.p} ist ${e}. Ergebnis: ${e}` },
          ];
          weg = `Determinante ${det} modulo ${d.p}, inverse ${inv} — Eintrag (1, 1) ist ${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Matrizen invertieren: Diagonale tauschen, Vorzeichen drehen,
            durch die Determinante teilen — glatt bei Determinante 1 oder −1.</p>
            <p><b>Beispiel:</b> [[2, 1], [3, 2]] hat Determinante 1 — die Inverse
            ist [[2, −1], [−3, 2]].</p>
            <p><b>Sonderfall:</b> modulo p wird das Teilen zur Multiplikation mit
            der Inversen der Determinante.</p>`,
          schritte,
        };
      },
      html: `<p>Matrizen invertieren: Diagonale tauschen, Vorzeichen drehen, durch die Determinante.</p>
        <p><b>Beispiel:</b> [[2, 1], [3, 2]] → Inverse [[2, −1], [−3, 2]].</p>
        <p><b>Sonderfall:</b> modulo p inversiert man die Determinante.</p>`,
    },
    {
      nr: 277, titel: "Gauß-Elimination", prio: 3,
      gen(stufe) {
        /* Zeilen kombinieren, bis eine Unbekannte fällt (AUFTRAG 277):
           sg1 2 × 2 Addieren, sg2 Subtrahieren mit Koeffizient, sg3
           3 × 3 schon in Dreiecksform (rückwärts einsetzen). Pools
           4/4/3. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([
            { s: 7, dd: 3, y: 2 }, { s: 9, dd: 5, y: 2 }, { s: 10, dd: 2, y: 4 }, { s: 8, dd: 4, y: 2 },
          ]);
          e = d.y;
          frage = `Gauß: Zeile 1 ist x + y = ${d.s}, Zeile 2 ist x − y = ${d.dd} — gefragt ist y.`;
          schritte = [
            { text: `Zeile 1 minus Zeile 2 — x fällt weg: 2y = ${d.s} − ${d.dd} = ${2 * d.y}.` },
            { text: `Beide Seiten durch 2: y = ${2 * d.y} / 2 = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `2y = ${d.s} − ${d.dd} = ${2 * d.y} → y = ${e}.`;
        } else if (sg === 2) {
          const d = wahle([
            { s1: 11, s2: 7, x: 4, y: 3 }, { s1: 14, s2: 8, x: 6, y: 2 },
            { s1: 13, s2: 9, x: 4, y: 5 }, { s1: 16, s2: 10, x: 6, y: 4 },
          ]);
          e = d.y;
          frage = `Gauß: Zeile 1 ist 2x + y = ${d.s1}, Zeile 2 ist x + y = ${d.s2} — gefragt ist y.`;
          schritte = [
            { text: `Zeile 1 minus Zeile 2: x = ${d.s1} − ${d.s2} = ${d.x}.` },
            { text: `In Zeile 2 einsetzen: y = ${d.s2} − ${d.x} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `x = ${d.s1} − ${d.s2} = ${d.x}, y = ${d.s2} − ${d.x} = ${e}.`;
        } else {
          const d = wahle([
            { x: 2, sy: 5, sz: 9 }, { x: 1, sy: 6, sz: 10 }, { x: 3, sy: 7, sz: 13 },
          ]);
          const y = d.sy - d.x;
          e = d.sz - d.x - y;
          frage = `Gauß in Dreiecksform: x = ${d.x}, y + x = ${d.sy}, z + y + x = ${d.sz} — gefragt ist z.`;
          schritte = [
            { text: `Erste Zeile: x = ${d.x}.` },
            { text: `Zweite Zeile: y = ${d.sy} − ${d.x} = ${y}.` },
            { text: `Dritte Zeile: z = ${d.sz} − ${d.x} − ${y} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `x = ${d.x}, y = ${y}, z = ${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Gauß-Elimination: Zeilen addieren oder subtrahieren, bis eine
            Unbekannte fällt — dann rückwärts einsetzen.</p>
            <p><b>Beispiel:</b> x + y = 7 und x − y = 3: minus gibt 2y = 4, y = 2.</p>
            <p><b>Sonderfall:</b> Dreiecksform — von oben nach unten direkt
            einsetzen.</p>`,
          schritte,
        };
      },
      html: `<p>Gauß-Elimination: Zeilen kombinieren, dann rückwärts einsetzen.</p>
        <p><b>Beispiel:</b> x + y = 7, x − y = 3 → 2y = 4 → y = 2.</p>
        <p><b>Sonderfall:</b> Dreiecksform von oben nach unten auflösen.</p>`,
    },
    {
      nr: 278, titel: "Skalarprodukte", prio: 3,
      gen(stufe) {
        /* Vektoren mit 2 bis 4 Einträgen paarweise multiplizieren und
           addieren (AUFTRAG 278); sg3 mit negativen Einträgen —
           negative Faktoren in Klammern. Pools 6/6/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[[2, 3], [4, 5]], [[1, 2], [3, 4]], [[3, 1], [2, 2]], [[2, 2], [3, 3]], [[1, 3], [4, 2]], [[3, 2], [2, 1]]]
          : sg === 2
            ? [[[1, 2, 3], [4, 5, 6]], [[2, 1, 1], [3, 2, 4]], [[1, 1, 1], [2, 3, 4]], [[2, 3, 1], [1, 2, 5]], [[3, 1, 2], [1, 2, 3]], [[1, 4, 2], [2, 1, 3]]]
            : [[[2, -1, 3, 4], [1, 5, -2, 2]], [[1, 2, -1, 3], [2, 1, 4, -1]], [[3, -2, 1, 1], [1, 2, -1, 4]], [[2, 3, -1, -1], [1, 1, 4, 2]]];
        const d = wahle(daten);
        const v = d[0], w = d[1];
        const p = v.map((x, i) => x * w[i]);
        const e = p.reduce((u, x) => u + x, 0);
        const fmt = (x) => (x < 0 ? `(${x})` : `${x}`);
        const frage = `Skalarprodukt von (${v.join(", ")}) und (${w.join(", ")}) = ? (gefragt ist die Zahl)`;
        const schritte = [];
        if (sg === 1) {
          schritte.push({ text: `Paarweise: ${v[0]} · ${w[0]} = ${p[0]}, ${v[1]} · ${w[1]} = ${p[1]}.` });
          schritte.push({ text: `${p[0]} + ${p[1]} = ${e}.` });
        } else if (sg === 2) {
          schritte.push({ text: `Paarweise: ${v[0]} · ${w[0]} = ${p[0]}, ${v[1]} · ${w[1]} = ${p[1]}, ${v[2]} · ${w[2]} = ${p[2]}.` });
          schritte.push({ text: `${p[0]} + ${p[1]} + ${p[2]} = ${e}.` });
        } else {
          schritte.push({ text: `Paarweise: ${v[0]} · ${fmt(w[0])} = ${p[0]}, ${v[1]} · ${fmt(w[1])} = ${p[1]}.` });
          schritte.push({ text: `Dazu: ${v[2]} · ${fmt(w[2])} = ${p[2]}, ${v[3]} · ${fmt(w[3])} = ${p[3]}.` });
          schritte.push({ text: `Summe: ${fmt(p[0])} + ${fmt(p[1])} + ${fmt(p[2])} + ${fmt(p[3])} = ${e}.` });
        }
        schritte.push({ text: `Ergebnis: ${e}` });
        return {
          frage,
          antwort: e,
          format: "int",
          weg: `Skalarprodukt: ${p.join(" + ")} = ${e}.`,
          html: `<p>Skalarprodukt: paarweise multiplizieren, alles addieren —
            zwei Vektoren ergeben eine Zahl.</p>
            <p><b>Beispiel:</b> (2, 3) · (4, 5) = 2 · 4 + 3 · 5 = 23.</p>
            <p><b>Sonderfall:</b> negative Einträge in Klammern — die Vorzeichen
            zählen mit.</p>`,
          schritte,
        };
      },
      html: `<p>Skalarprodukt: paarweise multiplizieren, addieren.</p>
        <p><b>Beispiel:</b> (2, 3) · (4, 5) = 23.</p>
        <p><b>Sonderfall:</b> negative Einträge — Vorzeichen zählen mit.</p>`,
    },
    {
      nr: 279, titel: "Pairings", prio: 3,
      gen(stufe) {
        /* e(g^a, h^b) = e(g, h)^(a·b) — bilinear (AUFTRAG 279); auf
           „schwer" zwei Pairings multipliziert: e(g,h)^(ab) · e(g,h)^(cd)
           = e(g,h)^(ab + cd). Gefragt ist der Exponent. Pools 4/4/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [[3, 5], [2, 4], [4, 6], [2, 7]]
          : sg === 2
            ? [[6, 7], [4, 8], [7, 5], [3, 9]]
            : [[2, 3, 4, 5], [1, 4, 3, 4], [2, 2, 5, 3], [3, 2, 2, 4]];
        const d = wahle(daten);
        let frage, schritte, weg, e;
        if (sg <= 2) {
          e = d[0] * d[1];
          frage = `Pairing: e(g^${d[0]}, h^${d[1]}) = e(g, h)^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Bilinear — die beiden Exponenten multiplizieren sich.` },
            { text: `${d[0]} · ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `e(g^${d[0]}, h^${d[1]}) = e(g, h)^${e}.`;
        } else {
          const ab = d[0] * d[1], cd = d[2] * d[3];
          e = ab + cd;
          frage = `Zwei Pairings multipliziert: e(g^${d[0]}, h^${d[1]}) · e(g^${d[2]}, h^${d[3]}) = e(g, h)^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Erstes Pairing: ${d[0]} · ${d[1]} = ${ab}.` },
            { text: `Zweites Pairing: ${d[2]} · ${d[3]} = ${cd}.` },
            { text: `Beide Exponenten addieren: ${ab} + ${cd} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `e(g, h)^${ab} · e(g, h)^${cd} = e(g, h)^${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Pairings sind bilinear: e(g^a, h^b) = e(g, h)^(a·b) —
            die Exponenten multiplizieren sich.</p>
            <p><b>Beispiel:</b> e(g^3, h^5) = e(g, h)^15.</p>
            <p><b>Sonderfall:</b> zwei Pairings multipliziert — die Exponenten
            ab + cd addieren sich.</p>`,
          schritte,
        };
      },
      html: `<p>Pairings: bilinear — Exponenten multiplizieren sich.</p>
        <p><b>Beispiel:</b> e(g^3, h^5) = e(g, h)^15.</p>
        <p><b>Sonderfall:</b> zwei Pairings — ab + cd.</p>`,
    },
    {
      nr: 280, titel: "Teleskopsummen", prio: 3,
      gen(stufe) {
        /* 1/(k·(k+1)) = 1/k − 1/(k+1) — die Mittelglieder fallen weg,
           Rest ist 1/a − 1/(b+1) (AUFTRAG 280). sg1 drei Glieder ab 1,
           sg2 vier Glieder ab 1, sg3 vier Glieder ab a > 1. Antwort
           als gekürzter Bruch [z, n] (vorgerechnet). Pools 4/4/6. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let glieder, frage, schritte, weg, e;
        if (sg === 1) {
          const n = wahle([3, 3, 3, 4]);
          glieder = [];
          for (let k = 1; k <= n; k++) glieder.push(k);
          e = [n, n + 1];
        } else if (sg === 2) {
          const n = wahle([4, 4, 5, 4]);
          glieder = [];
          for (let k = 1; k <= n; k++) glieder.push(k);
          e = [n, n + 1];
        } else {
          const d = wahle([
            { a: 3, b: 6, z: 4, n: 21 }, { a: 2, b: 5, z: 1, n: 3 },
            { a: 4, b: 7, z: 1, n: 8 }, { a: 5, b: 8, z: 4, n: 45 },
            { a: 1, b: 4, z: 4, n: 5 }, { a: 6, b: 9, z: 1, n: 15 },
          ]);
          glieder = [];
          for (let k = d.a; k <= d.b; k++) glieder.push(k);
          e = [d.z, d.n];
        }
        const terme = glieder.map((k) => `1/(${k}·${k + 1})`).join(" + ");
        const startWert = glieder[0] === 1 ? "1" : `1/${glieder[0]}`;
        const zielWert = `1/${glieder[glieder.length - 1] + 1}`;
        frage = `Teleskopsumme: ${terme} — gefragt ist der Wert (als Bruch).`;
        schritte = [
          { text: `Zerlegen: 1/(${glieder[0]}·${glieder[0] + 1}) = ${startWert} − 1/${glieder[0] + 1}.` },
          { text: `Zerlegen: 1/(${glieder[1]}·${glieder[1] + 1}) = 1/${glieder[1]} − 1/${glieder[1] + 1}.` },
          { text: `So weiter bis 1/(${glieder[glieder.length - 1]}·${glieder[glieder.length - 1] + 1}) — die Mittelglieder fallen weg.` },
          { text: `Rest: ${startWert} − ${zielWert}.` },
          { text: `${startWert} − ${zielWert} = ${e[0]}/${e[1]}.` },
          { text: `Ergebnis: ${e[0]}/${e[1]}` },
        ];
        weg = `Teleskop: ${terme} = ${startWert} − ${zielWert} = ${e[0]}/${e[1]}.`;
        return {
          frage,
          antwort: e,
          format: "frac",
          weg,
          html: `<p>Teleskopsumme: 1/(k·(k+1)) = 1/k − 1/(k+1) — beim Aufsummieren
            fällt die Mitte weg, Rest ist 1/a − 1/(b+1).</p>
            <p><b>Beispiel:</b> 1/(1·2) + 1/(2·3) + 1/(3·4) = 1 − 1/4 = 3/4.</p>
            <p><b>Sonderfall:</b> erstes Glied gibt 1/a, letztes zieht 1/(b+1) ab.</p>`,
          schritte,
        };
      },
      html: `<p>Teleskopsummen: jede Bruch zerfällt in Differenz — Mitte fällt weg.</p>
        <p><b>Beispiel:</b> 1/(1·2) + 1/(2·3) + 1/(3·4) = 3/4.</p>
        <p><b>Sonderfall:</b> Rest ist 1/a − 1/(b+1).</p>`,
    },
    {
      nr: 281, titel: "Dreiecksungleichung", prio: 3,
      gen(stufe) {
        /* Der direkte Weg ist höchstens der Umweg: größter Abstand =
           Summe der Wegstücke (AUFTRAG 281). sg1 zwei Seiten, sg2
           Umweg-Story mit kleinstem Kontrast, sg3 drei Wegstücke.
           Pools 6/6/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        let frage, schritte, weg, e;
        if (sg === 1) {
          const d = wahle([[3, 4], [2, 5], [4, 7], [3, 8], [5, 6], [2, 9]]);
          e = d[0] + d[1];
          frage = `Dreieck: zwei Seiten sind ${d[0]} und ${d[1]} lang — gefragt ist die größtmögliche dritte Seite.`;
          schritte = [
            { text: `Die dritte Seite ist höchstens so lang wie beide anderen zusammen.` },
            { text: `${d[0]} + ${d[1]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Größte dritte Seite: ${d[0]} + ${d[1]} = ${e}.`;
        } else if (sg === 2) {
          const d = wahle([[5, 9], [4, 7], [6, 8], [3, 6], [5, 12], [4, 11]]);
          e = d[0] + d[1];
          frage = `Von A nach B über C: A nach C sind ${d[0]}, C nach B sind ${d[1]} — gefragt ist der größtmögliche direkte Abstand A nach B.`;
          schritte = [
            { text: `Der direkte Weg ist höchstens der Umweg: ${d[0]} + ${d[1]} = ${e}.` },
            { text: `Der kleinste wäre ${d[1]} − ${d[0]} = ${d[1] - d[0]} — gefragt war der größte.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Direkt A nach B: zwischen ${d[1] - d[0]} und ${e} — größtmöglich ${e}.`;
        } else {
          const d = wahle([[5, 6, 7], [4, 3, 8], [2, 5, 9], [6, 4, 5]]);
          e = d[0] + d[1] + d[2];
          frage = `Von A nach B über C und D: A nach C sind ${d[0]}, C nach D sind ${d[1]}, D nach B sind ${d[2]} — gefragt ist der größtmögliche direkte Abstand A nach B.`;
          schritte = [
            { text: `Erst zwei Wegstücke: ${d[0]} + ${d[1]} = ${d[0] + d[1]}.` },
            { text: `Dazu das dritte: ${d[0] + d[1]} + ${d[2]} = ${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `Alle Wegstücke addieren: ${d[0]} + ${d[1]} + ${d[2]} = ${e}.`;
        }
        return {
          frage,
          antwort: e,
          format: "int",
          weg,
          html: `<p>Dreiecksungleichung: der direkte Weg ist höchstens der Umweg —
            größter Abstand ist die Summe der Wegstücke.</p>
            <p><b>Beispiel:</b> Umweg 5 + 9 — direkt höchstens 14, mindestens 4.</p>
            <p><b>Sonderfall:</b> alle Punkte auf einer Linie — direkter Weg
            erreicht genau die Summe.</p>`,
          schritte,
        };
      },
      html: `<p>Dreiecksungleichung: direkt ist höchstens so lang wie der Umweg.</p>
        <p><b>Beispiel:</b> Umweg 5 + 9 — direkt höchstens 14.</p>
        <p><b>Sonderfall:</b> mindestens die Differenz der Wegstücke.</p>`,
    },
    {
      nr: 282, titel: "Geschickt umordnen", prio: 3,
      gen(stufe) {
        /* Zahlen so ordnen, dass Paare runde Summen ergeben (AUFTRAG
           282): 17 + 58 + 83 + 42 = 200 — Paare zu 100. sg1 vier oder
           sechs Zahlen zu 100, sg2 zu 1000, sg3 sechs oder acht zu 100
           (gemischte Paarzahl, damit die Antwort nicht konstant ist).
           Die Paare liegen in der Frage NICHT nebeneinander. Pools 7/5/4. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [{ z: [17, 58, 83, 42], p: [[17, 83], [58, 42]] },
             { z: [25, 37, 75, 63], p: [[25, 75], [37, 63]] },
             { z: [19, 44, 81, 56], p: [[19, 81], [44, 56]] },
             { z: [36, 28, 64, 72], p: [[36, 64], [28, 72]] },
             { z: [13, 55, 87, 45], p: [[13, 87], [55, 45]] },
             { z: [21, 38, 79, 62], p: [[21, 79], [38, 62]] },
             { z: [18, 46, 35, 82, 65, 54], p: [[18, 82], [46, 54], [35, 65]] }]
          : sg === 2
            ? [{ z: [137, 214, 863, 786], p: [[137, 863], [214, 786]] },
               { z: [125, 362, 875, 638], p: [[125, 875], [362, 638]] },
               { z: [246, 133, 754, 867], p: [[246, 754], [133, 867]] },
               { z: [158, 273, 842, 727], p: [[158, 842], [273, 727]] },
               { z: [217, 348, 456, 783, 652, 544], p: [[217, 783], [348, 652], [456, 544]] }]
            : [{ z: [17, 58, 29, 83, 71, 42], p: [[17, 83], [58, 42], [29, 71]] },
               { z: [26, 34, 19, 74, 66, 81], p: [[26, 74], [34, 66], [19, 81]] },
               { z: [47, 23, 35, 77, 53, 65], p: [[47, 53], [23, 77], [35, 65]] },
               { z: [12, 45, 27, 36, 88, 73, 64, 55], p: [[12, 88], [45, 55], [27, 73], [36, 64]] }];
        const d = wahle(daten);
        const rund = sg === 2 ? 1000 : 100;
        const s = d.p.length * rund;
        const frage = `Geschickt umordnen: ${d.z.join(" + ")} = ? — gefragt ist die Summe.`;
        const schritte = d.p.map((paar, i) => ({
          text: i === 0
            ? `Paare zu ${rund} suchen: ${paar[0]} + ${paar[1]} = ${rund}.`
            : `${paar[0]} + ${paar[1]} = ${rund}.`,
        }));
        schritte.push({
          text: `${Array(d.p.length).fill(rund).join(" + ")} = ${s}.`,
        });
        schritte.push({ text: `Ergebnis: ${s}` });
        const weg = `${d.z.join(" + ")} — Paare zu ${rund}: Summe ${s}.`;
        return {
          frage,
          antwort: s,
          format: "int",
          weg,
          html: `<p>Geschickt umordnen: Zahlen so paaren, dass runde Summen
            entstehen — 17 + 83 = 100, 58 + 42 = 100.</p>
            <p><b>Beispiel:</b> 17 + 58 + 83 + 42 = 100 + 100 = 200.</p>
            <p><b>Sonderfall:</b> Ergänzen zu 10, 100 oder 1000 — die Endziffern
            geben das Komplement (7 ergänzt 3, 37 ergänzt 63).</p>`,
          schritte,
        };
      },
      html: `<p>Geschickt umordnen: Paare zu runden Summen suchen.</p>
        <p><b>Beispiel:</b> 17 + 58 + 83 + 42 = 200.</p>
        <p><b>Sonderfall:</b> Endziffern geben das Komplement.</p>`,
    },
  ],
});
