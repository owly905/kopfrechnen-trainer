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
            { text: `Ränder um 100: (${100 + a}) × (${100 - a}) = (100 + ${a}) × (100 − ${a}).` },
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
              { text: `Ränder um 100: (${100 + a}) × (${100 - a}) = (100 + ${a}) × (100 − ${a}).` },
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
          html: `<p>Binomische Formeln: (x + a)^2 = x^2 + 2ax + a^2 und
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
           sg3 größer gemischt. Der Formel-Leser liest ≡ mit (mod m).
           Pools 4/8/8. */
        const sg = stufe <= 1 ? 1 : stufe === 2 ? 2 : 3;
        const daten = sg === 1
          ? [{ k: 3, n: 7, r: 12 }, { k: 5, n: 11, r: 10 }, { k: 3, n: 11, r: 9 }, { k: 5, n: 7, r: 20 }]
          : sg === 2
            ? [{ k: 4, n: 6, r: 2 }, { k: 6, n: 9, r: 3 }, { k: 4, n: 10, r: 6 }, { k: 6, n: 8, r: 4 },
               { k: 3, n: 7, r: 5 }, { k: 5, n: 11, r: 7 }, { k: 2, n: 9, r: 8 }, { k: 3, n: 8, r: 6 }]
            : [{ form: "int", k: 4, n: 13, r: 24 }, { form: "int", k: 6, n: 13, r: 30 }, { form: "int", k: 9, n: 14, r: 27 },
               { form: "int", k: 8, n: 15, r: 16 }, { form: "bool", k: 5, n: 13, r: 20, ja: true }, { form: "bool", k: 3, n: 14, r: 27, ja: true },
               { form: "bool", k: 7, n: 15, r: 21, ja: true }, { form: "bool", k: 4, n: 11, r: 9, ja: true }];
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
          const sollJa = sg === 2 ? ggT(z.k, z.n) === 1 : z.ja;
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
            { text: `Die Ordnung ${q} — der Exponent zählt modulo ${q}: ${roh} − ${q} = ${e}.` },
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
          frage = `g^${d[0]} / g^${d[1]} / g^${d[2]} = g^? — gefragt ist der Exponent.`;
          schritte = [
            { text: `Ersten zwei: ${d[0]} − ${d[1]} = ${d[0] - d[1]}.` },
            { text: `Dann: ${d[0] - d[1]} − ${d[2]} = ${e}.` },
            { text: `g^${d[0]} / g^${d[1]} / g^${d[2]} = g^${e}.` },
            { text: `Ergebnis: ${e}` },
          ];
          weg = `g^${d[0]} / g^${d[1]} / g^${d[2]} = g^${e}.`;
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
          weg = `g^${d[0]} / g^${d[1]} = g^${roh} = g^${e} (modulo ${q}).`;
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
  ],
});
