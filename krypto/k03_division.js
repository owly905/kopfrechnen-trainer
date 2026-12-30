"use strict";

/* Kategorie 3: Division, Brüche und Dezimalzahlen (Techniken 33–52) */

/* Hilfen für sauber kürzbare Dezimalbrüche: n = 2^a · 5^b */
function dezStellenVon(n) {
  let k2 = 0, k5 = 0, x = n;
  while (x % 2 === 0) { x /= 2; k2++; }
  while (x % 5 === 0) { x /= 5; k5++; }
  return Math.max(k2, k5);
}
const ABBRUCH_NENNER = [2, 4, 5, 8, 10, 16, 20, 25, 32, 50, 64, 100, 128, 256, 512];

KRYPTO_KATS.push({
  id: "k03",
  titel: "3. Division, Brüche und Dezimalzahlen",
  techniken: [
    {
      nr: 33, titel: "Umgekehrte Multiplikation", prio: 3,
      gen(stufe) {
        let t, m, weg, schritte;
        if (stufe <= 1) {
          /* leicht: kleines Einmaleins */
          t = ri(2, 9);
          m = ri(2, 9);
          weg = `${t} × ${m} = ${t * m} → Ergebnis ${m}`;
          schritte = [
            { text: `Umkehrfrage: ${t} × ? = ${t * m}?`, nr: 33 },
            { text: `${t} × ${m} = ${t * m}` },
            { text: `Ergebnis: ${m}` },
          ];
        } else if (stufe === 2) {
          /* normal: dasselbe mit Nullen (z. B. 240 / 6) */
          t = ri(2, 9);
          const k = ri(2, 9);
          m = 10 * k;
          weg = `${t} × ${k} = ${t * k} → ${t * k} × 10 = ${t * m} → Ergebnis ${m}`;
          schritte = [
            { text: `Umkehrfrage: ${t} × ? = ${t * m}?`, nr: 33 },
            { text: `${t} × ${k} = ${t * k}` },
            { text: `${t * k} × 10 = ${t * m}` },
            { text: `Ergebnis: ${m}` },
          ];
        } else {
          const sorte = ri(1, 6);
          /* T1.5 + Runde 2: sg3 bleibt in der S3-Nische — nur Zwölfer-Reihe
             (t = 11/12) oder Ergebnis 11/12, nie t = 10, nie t ≤ 9 mit
             glattem Zehner-Ergebnis (das wäre Stufe-2-Kost). Die Zehner-
             Kette (4 Schritte) liefert den schweren Anteil. */
          if (sorte <= 3) {
            /* Zehner-Kette in der Zwölfer-Reihe: 720 / 12 = 60 */
            t = wahle([11, 12]);
            const k = ri(2, 9);
            m = 10 * k;
            weg = `${t} × ${k} = ${t * k} → ${t * k} × 10 = ${t * m} → Ergebnis ${m}`;
            schritte = [
              { text: `Umkehrfrage: ${t} × ? = ${t * m}?`, nr: 33 },
              { text: `${t} × ${k} = ${t * k}` },
              { text: `${t * k} × 10 = ${t * m}` },
              { text: `Ergebnis: ${m}` },
            ];
          } else if (sorte <= 5) {
            /* kleine Zwölfer-Reihe: 132 / 12 = 11 */
            t = wahle([11, 12]);
            m = ri(2, 12);
            weg = `${t} × ${m} = ${t * m} → Ergebnis ${m}`;
            schritte = [
              { text: `Umkehrfrage: ${t} × ? = ${t * m}?`, nr: 33 },
              { text: `${t} × ${m} = ${t * m}` },
              { text: `Ergebnis: ${m}` },
            ];
          } else {
            /* Ergebnis 11/12 mit schwerem Teiler: 108 / 9 = 12 */
            m = wahle([11, 12]);
            t = wahle([9, 11, 12]);
            weg = `${t} × ${m} = ${t * m} → Ergebnis ${m}`;
            schritte = [
              { text: `Umkehrfrage: ${t} × ? = ${t * m}?`, nr: 33 },
              { text: `${t} × ${m} = ${t * m}` },
              { text: `Ergebnis: ${m}` },
            ];
          }
        }
        return {
          frage: `${t * m} / ${t}`,
          antwort: m,
          format: "int",
          weg,
          html: `<p>Frag nicht „wie teilt man ${t * m} durch ${t}?“, sondern:
            „${t} mal was ergibt ${t * m}?“ — ${t} × ${m} = ${t * m}, also ist das Ergebnis ${m}.</p>
            <p><b>Warum:</b> Division ist die Umkehrung der Multiplikation —
            die Multiplikationstabelle kennt die Antwort oft direkt.</p>`,
          schritte,
        };
      },
      html: `<p>Division als Multiplikation rückwärts lesen: a/b heißt „b mal was ist a?“.</p>
        <p><b>Beispiel:</b> 84/7 → 7 × ? = 84 → 12.</p>
        <p><b>Sonderfall:</b> Basis des Teilens mit Rest (Technik 38) und der modularen Arithmetik (Technik 96).</p>`,
    },
    {
      nr: 34, titel: "Division durch Zerlegung", prio: 3,
      gen(stufe) {
        const t = ri(3, stufe <= 1 ? 9 : 13);
        const k = stufe <= 1 ? ri(2, 4) : ri(5, 9);
        const e = ri(1, 9);
        const m = 10 * k + e;
        const n = t * m;
        return {
          frage: `${n} / ${t}`,
          antwort: m,
          format: "int",
          weg: `${n} / ${t} = ${t * 10 * k} / ${t} + ${t * e} / ${t} = ${10 * k} + ${e} = ${m}`,
          html: `<p>Spalte ${n} in ${t * 10 * k} + ${t * e} — beide Teile glatt durch ${t} teilbar:
            ${10 * k} + ${e} = ${m}.</p>
            <p><b>Warum:</b> (a + b)/c = a/c + b/c — dividieren gliedern statt auf einmal.</p>`,
          schritte: [
            { text: `${n} zerlegen in ${t * 10 * k} + ${t * e} — beide glatt durch ${t} teilbar.`, nr: 34 },
            { text: `${t * 10 * k} / ${t} = ${10 * k}` },
            { text: `${t * e} / ${t} = ${e}` },
            { text: `${10 * k} + ${e} = ${m}` },
            { text: `Ergebnis: ${m}` },
          ],
        };
      },
      html: `<p>Dividend in durch den Teiler glatt teilbare Stücke zerlegen.</p>
        <p><b>Beispiel:</b> 84/7 = 70/7 + 14/7 = 10 + 2 = 12.</p>
        <p><b>Sonderfall:</b> Zuerst das größte Vielfache abspalten (Zehner), der Rest ist dann klein.</p>`,
    },
    {
      nr: 35, titel: "Division durch 5", prio: 3,
      gen(stufe) {
        if (stufe <= 2) {
          const m = stufe <= 1 ? ri(3, 25) : ri(26, 99);
          const n = 5 * m;
          return {
            frage: `${n} / 5`,
            antwort: m,
            format: "int",
            weg: `${n} / 5 = ${2 * n} / 10 = ${m}`,
            html: `<p>Verdopple ${n} → ${2 * n}, dann Komma um eine Stelle: ${m}.
            Division durch 5 ist Verdoppeln plus Zehnerpotenz.</p>`,
            schritte: [
              { text: `÷5 = verdoppeln, dann durch 10.`, nr: 35 },
              { text: `${n} × 2 = ${2 * n}` },
              { text: `${2 * n} / 10 = ${m}` },
              { text: `Ergebnis: ${m}` },
            ],
          };
        }
        const n = ri(11, 499);
        return {
          frage: `${n} / 5`,
          antwort: +(n / 5).toFixed(1),
          format: "dec",
          weg: `${n} / 5 = ${2 * n} / 10 = ${deziFix(n / 5, 1)}`,
          html: `<p>Verdopple ${n} → ${2 * n}, dann eine Nachkommastelle: ${deziFix(n / 5, 1)}.
            Der Rest zeigt sich als ,5 — kein Restdenken nötig.</p>`,
          schritte: [
            { text: `÷5 = verdoppeln, dann durch 10.`, nr: 35 },
            { text: `${n} × 2 = ${2 * n}` },
            { text: `${2 * n} / 10 = ${dezi(n / 5)}` },
            { text: `Ergebnis: ${dezi(n / 5)}` },
          ],
        };
      },
      html: `<p>Durch 5 teilen = verdoppeln und durch 10 teilen.</p>
        <p><b>Beispiel:</b> 85/5 = 170/10 = 17.</p>
        <p><b>Sonderfall:</b> Umgekehrt zur ×5-Regel (Technik 19) — die Paarung rettet einen vor Teilungsfehlern.</p>`,
    },
    {
      nr: 36, titel: "Division durch 25", prio: 2,
      gen(stufe) {
        if (stufe <= 2) {
          const m = stufe <= 1 ? ri(3, 20) : ri(21, 99);
          const n = 25 * m;
          return {
            frage: `${n} / 25`,
            antwort: m,
            format: "int",
            weg: `${n} / 25 = ${4 * n} / 100 = ${m}`,
            html: `<p>Vervierfache ${n} → ${4 * n}, dann zwei Stellen Komma: ${m}.</p>`,
            schritte: [
              { text: `÷25 = vervierfachen, dann durch 100.`, nr: 36 },
              { text: `${n} × 2 = ${2 * n}` },
              { text: `${2 * n} × 2 = ${4 * n}` },
              { text: `${4 * n} / 100 = ${m}` },
              { text: `Ergebnis: ${m}` },
            ],
          };
        }
        /* Vielfache von 25 gehören zu Stufe 1/2 (ganzzahliges Ergebnis);
           Stufe 3 verlangt echte Nachkommastellen */
        let n;
        do { n = ri(25, 999); } while (n % 25 === 0);
        return {
          frage: `${n} / 25 (auf 2 Nachkommastellen)`,
          antwort: +(n / 25).toFixed(2),
          format: "dec",
          weg: `${n} / 25 = ${4 * n} / 100 = ${deziFix(n / 25, 2)}`,
          html: `<p>Vervierfache ${n} → ${4 * n}, dann zwei Stellen: ${deziFix(n / 25, 2)}.</p>`,
          schritte: [
            { text: `÷25 = vervierfachen, dann durch 100.`, nr: 36 },
            { text: `${n} × 2 = ${2 * n}` },
            { text: `${2 * n} × 2 = ${4 * n}` },
            { text: `${4 * n} / 100 = ${dezi(n / 25)}` },
            { text: `Ergebnis: ${dezi(n / 25)}` },
          ],
        };
      },
      html: `<p>Durch 25 teilen = mal 4 nehmen und durch 100 teilen.</p>
        <p><b>Beispiel:</b> 175/25 = 700/100 = 7.</p>
        <p><b>Sonderfall:</b> Analog: ÷125 = ×8/1000, ÷50 = ×2/100 — immer auf Zehnerpotenzen zielen.</p>`,
    },
    {
      nr: 37, titel: "Wiederholtes Halbieren", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? 3 : stufe === 2 ? 4 : 5;
        const m = ri(3, stufe <= 2 ? 15 : 31);
        const n = 2 ** k * m;
        let weg = `${n}`;
        for (let i = 0; i < k; i++) weg += ` → ${n / 2 ** (i + 1)}`;
        const schritte = [{ text: `Teiler ${2 ** k} heißt: ${k} Halbierrunden.`, nr: 37 }];
        let aktuell = n;
        for (let i = 0; i < k; i++) {
          schritte.push({ text: `${aktuell} / 2 = ${aktuell / 2}` });
          aktuell /= 2;
        }
        schritte.push({ text: `Ergebnis: ${m}` });
        return {
          frage: `${n} / ${2 ** k}`,
          antwort: m,
          format: "int",
          weg: `${n} / ${2 ** k}: Halbier-Kette ${weg} → Ergebnis ${m}`,
          html: `<p>Halbiere ${k}-mal: ${weg.replace(/→/g, "→")} — Ergebnis ${m}.
            Jede Zweierpotenz im Teiler ist eine Halbierrunde.</p>
            <p><b>Sonderfall:</b> Genau umgekehrt zur Verdopplungs-Kette bei ×2, ×4, ×8 (Technik 17).</p>`,
          schritte,
        };
      },
      html: `<p>Durch 2, 4, 8, 16 … teilen = wiederholt halbieren.</p>
        <p><b>Beispiel:</b> 96/8 = 48/4 = 24/2 = 12.</p>
        <p><b>Sonderfall:</b> In der Krypto überall: Bitverschiebung rechts (Technik 177) ist genau das.</p>`,
    },
    {
      nr: 38, titel: "Division mit Rest", prio: 3,
      gen(stufe) {
        /* Stufen disjunkt: Stufe 1 kleines Einmaleins, Teiler 10 erlaubt
           (liest man ab), Stufe 2 entweder Elfer-/Zwölfer-Reihe (t ≥ 11;
           Teiler 10 entfällt — 123 : 10 liest man direkt ab) oder
           Quotient genau 10 (t ≤ 9), Stufe 3 Zehnfache-Methode mit q
           über 10 */
        const t = stufe <= 1 ? ri(3, 10) : stufe === 2
          ? (Math.random() < 0.5 ? ri(11, 12) : ri(3, 9))
          : wahle([3, 4, 5, 6, 7, 8, 9, 11, 12]);   /* Teiler nie über 12, nie 10 */
        const q = stufe <= 1 ? ri(2, 9) : stufe === 2 ? (t <= 9 ? 10 : ri(2, 10)) : ri(11, 19);
        const r = ri(1, t - 1);
        const n = t * q + r;
        if (q <= 10) {
          /* Abruf aus dem Einmaleins */
          return {
            frage: `${n} : ${t} (Quotient und Rest)`,
            antwort: [q, r],
            format: "rest",
            weg: `${n} = ${t} × ${q} + ${r}`,
            html: `<p>Wie oft passt ${t} in ${n}? ${q}-mal, denn ${t} × ${q} = ${t * q};
              übrig bleiben ${n} − ${t * q} = ${r}.
              Antwort: ${q} R ${r} (eintippen als „${q} R ${r}“).</p>
              <p><b>Sonderfall:</b> Der Rest ist genau das, was mod berechnet (Technik 96) —
              hier schreibst du die Divisionsgleichung hin.</p>`,
            schritte: [
              { text: `Wie oft passt ${t} in ${n}? Erst prüfen: ${t} × ${q - 1} = ${t * (q - 1)} — noch zu wenig. ${t} × ${q} = ${t * q} passt.`, nr: 38 },
              schrittLehnSub({ text: `${n} − ${t * q} = ${r}` }, n, t * q),
              { text: `Ergebnis: ${q} R ${r}` },
            ],
          };
        }
        /* Quotient über 10: über das Zehnfache gehen */
        const restZehn = n - t * 10;
        return {
          frage: `${n} : ${t} (Quotient und Rest)`,
          antwort: [q, r],
          format: "rest",
          weg: `erst ${t} × 10, Rest weiterzählen: ${n} = ${t} × ${q} + ${r}`,
          html: `<p>Wie oft passt ${t} in ${n}? Erst das Zehnfache: ${t} × 10 = ${t * 10}.
            ${n} − ${t * 10} = ${restZehn}, daraus ${t} × ${q - 10} = ${t * (q - 10)}, Rest ${r}.
            Antwort: 10 + ${q - 10} = ${q}, also ${q} R ${r} (eintippen als „${q} R ${r}“).</p>
            <p><b>Sonderfall:</b> Der Rest ist genau das, was mod berechnet (Technik 96) —
            hier schreibst du die Divisionsgleichung hin.</p>`,
          schritte: [
            { text: `Wie oft passt ${t} in ${n}? Erst das Zehnfache: ${t} × 10 = ${t * 10}.`, nr: 38 },
            schrittLehnSub({ text: `${n} − ${t * 10} = ${restZehn}` }, n, t * 10),
            { text: `Wie oft passt ${t} in ${restZehn}? ${t} × ${q - 10} = ${t * (q - 10)} passt.` },
            schrittLehnSub({ text: `${restZehn} − ${t * (q - 10)} = ${r}` }, restZehn, t * (q - 10)),
            { text: `Quotient zusammensetzen: 10 + ${q - 10} = ${q}` },
            { text: `Ergebnis: ${q} R ${r}` },
          ],
        };
      },
      html: `<p>Divisionsgleichung n = t·q + r aufschreiben: Quotient und Rest getrennt bestimmen.</p>
        <p><b>Beispiel:</b> 83 = 7 × 11 + 6.</p>
        <p><b>Sonderfall:</b> Rest ist immer kleiner als der Teiler — grobe Kontrolle fürs Ergebnis.</p>`,
    },
    {
      nr: 39, titel: "Ausgangswert und Korrektur", prio: 3,
      gen(stufe) {
        /* b ist Vielfaches von 100, damit 1 % von b ganzzahlig ist.
           N2 (AUFTRAG 197): neu ziehen, bis (rest * 1000) % b === 0 — dann
           ist die Korrektur m = rest / (b / 100) eine Zahl mit höchstens
           einer Nachkommastelle (z. B. 7 / 2 = 3,5), m/100 passt exakt zur
           3-Stellen-Antwort, und der Weg kommt ohne Rundung aus. */
        let b, a, rest;
        do {
          b = (stufe <= 2 ? ri(2, 9) : ri(10, 14)) * 100;
          a = b / 10 + ri(2, 46);
          rest = a - b / 10;
        } while ((rest * 1000) % b !== 0 || rest < b / 100);
        const m = rest / (b / 100); /* exakt, nicht runden */
        const antw = +(a / b).toFixed(3); /* a/b hat genau 3 Nachkommastellen */
        /* R10 (L6): Nullen am Ende weg (14,5 statt 14,500) — deziFix
           rundet und padded, dann trailing zeros abschneiden. */
        const kz = (x) => deziFix(x, 3).replace(/,?0+$/, "");
        return {
          frage: `${a}/${b} (auf 3 Nachkommastellen)`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          schritte: [
            { text: `0,1 × ${b} = ${dezi(b / 10)}. — das ist ein Zehntel.`, nr: 39 },
            { text: `${a} − ${dezi(b / 10)} = ${rest} — der Rest fehlt.` },
            { text: `1 % von ${b} — ${b} / 100 = ${b / 100}.` },
            { text: `Der Rest passt genau ${dezi(m)}-mal hinein: ${rest} / ${b / 100} = ${dezi(m)}.` },
            { text: `${dezi(m)} % als Zahl — durch 100: ${dezi(m)} / 100 = ${kz(m / 100)}.` },
            { text: `0,1 + ${kz(m / 100)} = ${kz(antw)}.` },
            { text: `Ergebnis: ${kz(antw)}` },
          ],
          weg: `0,1 × ${b} = ${dezi(b / 10)} — das ist ein Zehntel. ${a} − ${dezi(b / 10)} = ${rest} — der Rest fehlt. 1 % von ${b} — ${b} / 100 = ${b / 100}. Der Rest passt genau ${dezi(m)}-mal hinein: ${rest} / ${b / 100} = ${dezi(m)}. ${dezi(m)} % als Zahl — durch 100: ${dezi(m)} / 100 = ${kz(m / 100)}. 0,1 + ${kz(m / 100)} = ${kz(antw)}`,
          html: `<p>Schritt 1 — Ausgangswert: 0,1 × ${b} = ${dezi(b / 10)} — ein Zehntel.
            Schritt 2 — Rest: ${a} − ${dezi(b / 10)} = ${rest}.
            Schritt 3 — Maßstab: 1 % von ${b} — ${b} / 100 = ${b / 100}.
            Schritt 4 — Der Rest passt genau ${dezi(m)}-mal hinein: ${rest} / ${b / 100} = ${dezi(m)}.
            Schritt 5 — ${dezi(m)} % als Zahl: ${dezi(m)} / 100 = ${kz(m / 100)}.
            Ergebnis: 0,1 + ${kz(m / 100)} = ${kz(antw)}</p>
            <p><b>Sonderfall:</b> Genau so rechnet man Anteile wie 95/692 ≈ 13,7 % in Bayes-Aufgaben (Technik 63).</p>`,
        };
      },
      html: `<p>Schätzung mit runden Ausgangswert starten (oft 0,1), Rest als Korrektur hinzufügen.</p>
        <p><b>Beispiel:</b> 95/692 ≈ 0,1 + 0,037 = 0,137.</p>
        <p><b>Sonderfall:</b> Ein Hundertstel des Teilers als „Maßstab“ im Kopf halten —
        damit wird die Korrektur eine kleine Multiplikation.</p>`,
    },
    {
      nr: 40, titel: "Ergänzung zu 1 (Brüche)", prio: 3,
      gen(stufe) {
        const n = ri(11, stufe <= 1 ? 49 : stufe === 2 ? 199 : 999);
        const e = ri(2, Math.min(45, n - 2));
        return {
          frage: `${n - e}/${n} = 1 − ?/${n}`,
          antwort: e,
          format: "int",
          schritte: [
            { text: `Der ganze Bruch: ${n}/${n} = 1.`, nr: 40 },
            { text: `${n} − ${n - e} = ${e} — so viel fehlt.` },
            { text: `Ergebnis: ${e}` },
          ],
          weg: `Der ganze Bruch: ${n}/${n} = 1. ${n} − ${n - e} = ${e} — so viel fehlt.`,
          html: `<p>Der ganze Bruch: ${n}/${n} = 1. Zähler und Ergänzung müssen zusammen
            den ganzen Nenner ${n} ergeben: ${n} − ${n - e} = ${e} — so viel fehlt.</p>
            <p><b>Sonderfall:</b> Standardmuster in Wahrscheinlichkeiten:
            „mindestens ein Erfolg“ = 1 − Gegenwahrscheinlichkeit (Technik 67).</p>`,
        };
      },
      html: `<p>Bruch nahe 1: Differenz zum Nenner gibt den fehlenden Teil.</p>
        <p><b>Beispiel:</b> 499/544 = 1 − 45/544.</p>
        <p><b>Sonderfall:</b> Verwandt mit Technik 10 (Ergänzung zu 1 bei Dezimalen).</p>`,
    },
    {
      nr: 41, titel: "Bekannte Brüche annähern", prio: 3,
      gen(stufe) {
        const k = ri(3, stufe <= 1 ? 12 : stufe === 2 ? 20 : 30);
        /* Befund B.41: c ≥ 3 und |delta| ≤ (c-1)/2, damit k wirklich die
           nächste ganze Zahl zu n/c ist (n/c weicht höchstens um 1/3 von k ab) */
        const c = ri(3, stufe <= 2 ? 9 : 15);
        const delta = ri(1, Math.floor((c - 1) / 2)) * (Math.random() < 0.5 ? 1 : -1);
        const n = c * k + delta;
        return {
          frage: `${c}/${n} ≈ 1/?`,
          antwort: k,
          format: "int",
          schritte: [
            { text: `${c} × ${k} = ${c * k}.`, nr: 41 },
            { text: `${n} ist ${Math.abs(delta)} ${delta < 0 ? "kleiner" : "größer"} als ${c * k} — der Nenner liegt nahe.` },
            { text: `Also ${c}/${n} ≈ 1/${k}.` },
            { text: `Ergebnis: ${k}` },
          ],
          weg: `${c} × ${k} = ${c * k}. ${n} ist ${Math.abs(delta)} ${delta < 0 ? "kleiner" : "größer"} als ${c * k} — der Nenner liegt nahe. Also ${c}/${n} ≈ 1/${k}.`,
          html: `<p>Suche, was mal ${c} ungefähr ${n} ergibt: ${c} × ${k} = ${c * k}.
            ${n} ist ${Math.abs(delta)} ${delta < 0 ? "kleiner" : "größer"} als ${c * k} — der Nenner liegt nahe.
            Also ${c}/${n} ≈ 1/${k}.</p>
            <p><b>Sonderfall:</b> Immer erst Nenner durch Zähler teilen —
            der nächstliegende glatte Wert ist die Schätzung.</p>`,
        };
      },
      html: `<p>Zähler rauskürzen gedacht: Nenner durch Zähler teilen → nächstgelegener glatter Wert.</p>
        <p><b>Beispiel:</b> 45/544 ≈ 45/540 = 1/12.</p>
        <p><b>Sonderfall:</b> Ungerade Nenner auf durch den Zähler teilbare Nachbarn runden (544 → 540 bei 45).</p>`,
    },
    {
      nr: 42, titel: "Zähler und Nenner runden", prio: 2,
      gen(stufe) {
        /* Neu ziehen, bis die gerundete Rechnung zur erwarteten Antwort passt
           (Abweichung höchstens 0,004). */
        let n, d, nRund, dRund;
        do {
          n = ri(15, stufe <= 1 ? 99 : 499);
          d = ri(n + 5, stufe <= 2 ? 999 : 1999);
          nRund = Math.round(n / 5) * 5;
          dRund = Math.round(d / 50) * 50;
        } while (Math.abs(nRund / dRund - n / d) > 0.004);
        /* Erwartete Antwort = Ergebnis des gezeigten Schätzwegs (sonst kann
           die doppelte 2-Stellen-Rundung den Weg-Folger eine falsche Antwort
           tippen lassen; die Garde hält den exakten Wert innerhalb der
           Toleranz 0,005). */
        const antw = +(nRund / dRund).toFixed(2);
        const kz2 = (x) => deziFix(x, 2).replace(/,?0+$/, "");
        /* N1.4: "≈" nur bei echter Rundung — teilt der gerundete Nenner
           glatt, steht "=" mit vollem Wert statt der 2-Stellen-Kurzfassung. */
        const qu42 = nRund / dRund;
        const qu42Exakt = Math.abs(qu42 * 100 - Math.round(qu42 * 100)) < 1e-9;
        const op42 = qu42Exakt ? "=" : "≈";
        const wert42 = qu42Exakt ? dezi(qu42) : kz2(qu42);
        /* Identische Rundungen nicht als „145 ≈ 145" schreiben. */
        const rundTeile = [nRund === n ? null : `${n} ≈ ${nRund}`, dRund === d ? null : `${d} ≈ ${dRund}`].filter(Boolean);
        const rundText = rundTeile.length === 0
          ? `${n} und ${d} sind schon runde Werte.`
          : rundTeile.length === 1
            ? `${rundTeile[0]} — der andere Wert ist schon rund.`
            : `${rundTeile[0]}, ${rundTeile[1]} — beide auf runde Werte.`;
        return {
          frage: `${n}/${d} — Zähler und Nenner sinnvoll runden, Wert auf 2 Nachkommastellen`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          schritte: [
            { text: `${rundText}`, nr: 42 },
            { text: `${nRund} / ${dRund} ${op42} ${wert42}.` },
            { text: `Ergebnis: ${kz2(antw)}` },
          ],
          weg: `${n} ≈ ${nRund}, ${d} ≈ ${dRund} — beide auf runde Werte. ${nRund} / ${dRund} ${op42} ${wert42}`,
          html: `<p>Runde beide auf „sprechende" Werte (Zehner/Hunderter, gern teilbar):
            ${n} ≈ ${nRund}, ${d} ≈ ${dRund}.
            Dann grob teilen: ${nRund} / ${dRund} ${op42} ${wert42}.</p>
            <p><b>Sonderfall:</b> Kontrolle: beide in dieselbe Richtung gerundet → Fehler hebt sich teils auf.</p>`,
        };
      },
      html: `<p>Beide Seiten auf günstige runde Werte legen, dann grob teilen.</p>
        <p><b>Beispiel:</b> 195/692 ≈ 196/700 = 0,28.</p>
        <p><b>Sonderfall:</b> Gerundete Brüche, die sich kürzen (196/700 = 7/25), sind doppelt gut.</p>`,
    },
    {
      nr: 43, titel: "Kürzen durch Primfaktoren", prio: 3,
      gen(stufe) {
        const g = ri(2, stufe <= 1 ? 6 : stufe === 2 ? 12 : 19);
        /* Befund B.43: z2/n2 neu ziehen, bis sie teilerfremd sind — sonst
           ist der angegebene Rechenweg („ggT = g") falsch */
        let z2 = ri(2, stufe <= 2 ? 9 : 24), n2 = ri(2, stufe <= 2 ? 9 : 24);
        while (ggT(z2, n2) !== 1) { z2 = ri(2, stufe <= 2 ? 9 : 24); n2 = ri(2, stufe <= 2 ? 9 : 24); }
        const z = g * z2, n = g * n2;
        const [az, an] = kuerze(z, n);
        return {
          frage: `${z}/${n} vollständig kürzen`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `${z} = ${g} × ${z2}, ${n} = ${g} × ${n2}.`, nr: 43 },
            { text: `Der gemeinsame Faktor ${g} kürzt sich weg: ${z}/${n} = ${az}/${an}.` },
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `${z} = ${g} × ${z2}, ${n} = ${g} × ${n2} — der gemeinsame Faktor ${g} kürzt sich weg: ${z}/${n} = ${az}/${an}`,
          html: `<p>Primfaktoren: ${z} = ${g} × ${z2}, ${n} = ${g} × ${n2}.
            Der gemeinsame Faktor ${g} kürzt sich weg: ${z}/${n} = ${az}/${an}.</p>
            <p><b>Sonderfall:</b> Systematischer als „Probierteiler“: erst kleinste Primfaktoren (2, 3, 5) abräumen.</p>`,
        };
      },
      html: `<p>Zähler und Nenner in Primfaktoren zerlegen, gemeinsame Faktoren streichen.</p>
        <p><b>Beispiel:</b> 84/126 = (2²·3·7)/(2·3²·7) = 2/3.</p>
        <p><b>Sonderfall:</b> Erst nach 2, dann 3, dann 5 fragen — schneller als der große Wurf.</p>`,
    },
    {
      nr: 44, titel: "Kürzen mittels ggT", prio: 3,
      gen(stufe) {
        /* Befund B.44: z2/n2 teilerfremd; Euklid-Kette an (z, n) vorab prüfen —
           neu ziehen, wenn sie über 5 Divisionen geht oder ein Quotient über 12
           liegt. z und n höchstens 400, damit die Subtraktionen kopfgerecht sind. */
        let g, z2, n2, z, n, zuege;
        const ziehe = () => {
          g = ri(6, stufe <= 1 ? 12 : stufe === 2 ? 30 : 60);
          const oben = Math.min(9, Math.floor(400 / g));
          z2 = ri(2, oben); n2 = ri(2, oben);
          if (ggT(z2, n2) !== 1) return false;
          z = g * z2; n = g * n2;
          let x = Math.max(z, n), y = Math.min(z, n);
          zuege = [];
          for (;;) {
            const q = Math.floor(x / y), r = x % y;
            zuege.push([x, y, q, r]);
            if (zuege.length > 5 || q > 12) return false;
            if (r === 0) return true;
            x = y; y = r;
          }
        };
        while (!ziehe());
        const [az, an] = kuerze(z, n);
        const ketteText = zuege.map(([x, y, q, r]) => r === 0
          ? `${x} : ${y} = ${q} — geht glatt auf.`
          : `${y} × ${q} = ${y * q}, ${x} − ${y * q} = ${r}, Rest ${r}.`).join(" ");
        return {
          frage: `ggT(${z}, ${n})?`,
          antwort: g,
          format: "int",
          schritte: [
            { text: `Größere Zahl zuerst: ${Math.max(z, n)} und ${Math.min(z, n)}.`, nr: 44 },
            ...zuege.map(([x, y, q, r]) => ({
              text: r === 0
                ? `${x} : ${y} = ${q} — geht glatt auf.`
                : `${y} × ${q} = ${y * q}, ${x} − ${y * q} = ${r}, Rest ${r}.`,
            })),
            { text: `Der letzte Rest ist 0 — der Rest davor (${g}) ist der ggT.` },
            { text: `Ergebnis: ${g}` },
          ],
          weg: `Euklid, größere Zahl zuerst: ${Math.max(z, n)} und ${Math.min(z, n)}. ${ketteText} Der letzte Rest ist 0 — der Rest davor (${g}) ist der ggT.`,
          html: `<p>Euklidischer Algorithmus, größere Zahl zuerst: ${Math.max(z, n)} und ${Math.min(z, n)}. ${ketteText}</p>
            <p>Der letzte Rest ist 0 — der Rest davor (${g}) ist der ggT. Damit kürzt ${z}/${n} zu ${az}/${an}.</p>
            <p><b>Sonderfall:</b> Kein „x : y = q Rest r" aufschreiben — der Rest gehört in die Subtraktion davor.</p>`,
        };
      },
      html: `<p>Statt Primfaktoren: ggT mit dem euklidischen Algorithmus bestimmen und einmal wegkürzen.</p>
        <p><b>Beispiel:</b> ggT(84, 126) = 42 → 84/126 = 2/3.</p>
        <p><b>Sonderfall:</b> Euklid: 692 = 7·95+27; 95 = 3·27+14; 27 = 14+13; 14 = 13+1 → ggT 1 (nicht kürzbar).</p>`,
    },
    {
      nr: 45, titel: "Über Kreuz kürzen", prio: 3,
      gen(stufe) {
        /* NACHT-Befund: x2/y2 teilerfremd ziehen, damit g der GANZE diagonale
           Faktor von (g·x, g·y) ist. Zweite Kürzung je zur Hälfte: ohne (alle
           Restpaare teilerfremd) oder mit genau einem Paar, das den ganzen
           Rest-ggT trägt — der Weg zeigt sie dann auch. */
        const g = ri(2, stufe <= 1 ? 3 : 6);
        const willZweit = ri(0, 1) === 1;
        let x, y, a, d, r2, u, v, aR, xR, yR, dR;
        for (;;) {
          do { x = ri(2, 9); y = ri(2, 9); } while (ggT(x, y) !== 1);
          a = ri(2, stufe <= 2 ? 9 : 14); d = ri(2, 9);
          const cAx = ggT(a, x), cAd = ggT(a, d), cYd = ggT(y, d);
          const aktiv = [cAx, cAd, cYd].filter((k) => k > 1);
          if (!willZweit && aktiv.length === 0) { aR = a; xR = x; yR = y; dR = d; break; }
          if (willZweit && aktiv.length === 1) {
            r2 = aktiv[0];
            if (r2 === cAx) { u = a; v = x; aR = a / r2; xR = x / r2; yR = y; dR = d; }
            else if (r2 === cAd) { u = a; v = d; aR = a / r2; dR = d / r2; xR = x; yR = y; }
            else { u = y; v = d; yR = y / r2; dR = d / r2; aR = a; xR = x; }
            break;
          }
        }
        const zEnd = aR * yR, nEnd = xR * dR;
        const [az, an] = kuerze(zEnd, nEnd);
        return {
          frage: `${a}/${g * x} × ${g * y}/${d}`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `Kürze über das Malzeichen: ${g * x} und ${g * y} teilen beide ${g} — übrig bleibt ${a}/${x} × ${y}/${d}.`, nr: 45 },
            ...(r2 > 1 ? [{ text: `Auch ${u} und ${v} teilen ${r2} — übrig bleibt ${aR}/${xR} × ${yR}/${dR}.` }] : []),
            { text: `Zähler ${aR} × ${yR} = ${zEnd}, Nenner ${xR} × ${dR} = ${nEnd}.` },
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `Über Kreuz: ${g * x} und ${g * y} teilen beide ${g} — übrig bleibt ${a}/${x} × ${y}/${d}.`
            + (r2 > 1 ? ` Auch ${u} und ${v} teilen ${r2} — übrig bleibt ${aR}/${xR} × ${yR}/${dR}.` : "")
            + ` Zähler ${aR} × ${yR} = ${zEnd}, Nenner ${xR} × ${dR} = ${nEnd}. Ergebnis ${az}/${an}.`,
          html: `<p>Kürze über das Malzeichen: ${g * x} und ${g * y} teilen beide ${g} —
            übrig bleibt ${a}/${x} × ${y}/${d}.${r2 > 1 ? ` Auch ${u} und ${v} teilen ${r2} —
            übrig bleibt ${aR}/${xR} × ${yR}/${dR}.` : ""}
            Zähler ${aR} × ${yR} = ${zEnd}, Nenner ${xR} × ${dR} = ${nEnd} — Ergebnis ${az}/${an}. Erst kürzen, dann multiplizieren!</p>
            <p><b>Sonderfall:</b> Diagonal kürzen geht nur über dem Malzeichen — bei Plus erst gemeinsamen Nenner suchen.</p>`,
        };
      },
      html: `<p>Bei Bruchmultiplikationen Zähler gegen Nenner diagonal kürzen, bevor man multipliziert.</p>
        <p><b>Beispiel:</b> 14/15 × 25/21 = 2/3 × 5/3 = 10/9.</p>
        <p><b>Sonderfall:</b> Kürzen über Kreuz spart große Zwischenprodukte — bei kleinen Zahlen trivial, bei krypto-typischen Flächen Gold wert.</p>`,
    },
    {
      nr: 46, titel: "Gemeinsamer Nenner", prio: 3,
      gen(stufe) {
        /* NACHT-Befund: mehr verschiedene Aufgaben, auch mit Zählern über 1.
           Stufe 3 schwerer: a bis 6, p/q bis 9. */
        const z1 = ri(1, 3), z2 = ri(1, 3);
        const a = ri(2, stufe <= 1 ? 3 : stufe === 2 ? 5 : 6);
        const oben = stufe === 3 ? 9 : 7;
        let p = ri(2, oben), q = ri(2, oben);
        while (p === q) q = ri(2, oben);
        const d1 = a * p, d2 = a * q;
        const kg = kgV(d1, d2);
        const e1 = kg / d1 * z1, e2 = kg / d2 * z2;
        const [az, an] = kuerze(e1 + e2, kg);
        const mehr = ggT(e1 + e2, kg) > 1;
        return {
          frage: `${z1}/${d1} + ${z2}/${d2}`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `Gemeinsamer Nenner: kgV von ${d1} und ${d2} ist ${kg}.`, nr: 46 },
            { text: `${z1}/${d1} erweitern: ${z1}/${d1} = ${e1}/${kg}.` },
            { text: `${z2}/${d2} erweitern: ${z2}/${d2} = ${e2}/${kg}.` },
            { text: `${e1} + ${e2} = ${e1 + e2}.` },
            ...(mehr ? [{ text: `${e1 + e2}/${kg} = ${az}/${an}.` }] : []),
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `Gemeinsamer Nenner: kgV von ${d1} und ${d2} ist ${kg}. ${z1}/${d1} = ${e1}/${kg}, ${z2}/${d2} = ${e2}/${kg}. ${e1} + ${e2} = ${e1 + e2}.`
            + (mehr ? ` ${e1 + e2}/${kg} = ${az}/${an}.` : ""),
          html: `<p>Gemeinsamer Nenner: kgV von ${d1} und ${d2} ist ${kg}.
            Erweitere: ${z1}/${d1} = ${e1}/${kg}, ${z2}/${d2} = ${e2}/${kg}.
            Addiere Zähler: ${e1} + ${e2} = ${e1 + e2}.${mehr ? ` Gekürzt: ${e1 + e2}/${kg} = ${az}/${an}.` : ""}</p>
            <p><b>Sonderfall:</b> kgV = Produkt/ggT — bei ${d1} und ${d2} ist der gemeinsame Anteil ${a}.</p>`,
        };
      },
      html: `<p>Brüche addieren: kleinstes gemeinsames Vielfaches der Nenner finden, Brüche erweitern, Zähler addieren.</p>
        <p><b>Beispiel:</b> 1/12 + 1/18 = 3/36 + 2/36 = 5/36.</p>
        <p><b>Sonderfall:</b> Teilt ein Nenner den anderen, ist der größere schon der gemeinsame (1/4 + 1/8 = 3/8).</p>`,
    },
    {
      nr: 47, titel: "Doppelbrüche", prio: 3,
      gen(stufe) {
        /* Kehrbruch-Weg: zweiter Bruch umdrehen, dann Zähler und Nenner
           getrennt multiplizieren, zuletzt kürzen. */
        /* N5: keine trivialen Brüche — Zähler nie gleich Nenner in einem
           der beteiligten Brüche (kein 2/2, kein 8/8) und Produktbruch nie
           1/1 (a·d = b·c); sonst neu ziehen. */
        let a, b, c, d;
        do {
          a = ri(2, stufe <= 2 ? 9 : 15); b = ri(2, 9); c = ri(2, 9); d = ri(2, stufe <= 2 ? 9 : 15);
        } while (a === b || c === d || a * d === b * c);
        const [az, an] = kuerze(a * d, b * c);
        const gek = az !== a * d || an !== b * c;
        return {
          frage: `(${a}/${b}) / (${c}/${d})`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `Teilen durch ${c}/${d} = malnehmen mit dem Kehrbruch ${d}/${c}.`, nr: 47 },
            { text: `Zähler: ${a} × ${d} = ${a * d}, Nenner: ${b} × ${c} = ${b * c}.` },
            ...(gek ? [{ text: `${a * d}/${b * c} = ${az}/${an}.` }] : []),
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `Teilen durch ${c}/${d} heißt malnehmen mit dem Kehrbruch ${d}/${c}. Zähler ${a} × ${d} = ${a * d}, Nenner ${b} × ${c} = ${b * c}.${gek ? ` ${a * d}/${b * c} = ${az}/${an}.` : ""} Ergebnis ${az}/${an}.`,
          html: `<p>Teilen durch ${c}/${d} heißt malnehmen mit dem Kehrbruch ${d}/${c}:
            Zähler ${a} × ${d} = ${a * d}, Nenner ${b} × ${c} = ${b * c}.${gek ? ` ${a * d}/${b * c} = ${az}/${an}.` : ""}
            Ergebnis ${az}/${an}.</p>
            <p><b>Sonderfall:</b> Der Kehrbruch entsteht, indem der zweite Bruch „umdreht“ wird — Punkt vor Strich gilt auch hier.</p>`,
        };
      },
      html: `<p>Bruch durch Bruch: zweiten Bruch umdrehen und multiplizieren.</p>
        <p><b>Beispiel:</b> (2/3)/(4/5) = 2/3 × 5/4 = 10/12 = 5/6.</p>
        <p><b>Sonderfall:</b> Auch bei Doppelbrüchen zuerst über Kreuz kürzen (Technik 45).</p>`,
    },
    {
      nr: 48, titel: "Kreuzmultiplikation", prio: 3,
      gen(stufe) {
        /* NACHT: beide Brüche nah beieinander und auf derselben Seite von 1
           (Kreuzprodukte unterscheiden sich genau um s·t) — Frage-Brüche in
           zufälliger Reihenfolge, damit Ja/Nein wechselt. */
        const grenze = stufe <= 1 ? 9 : stufe === 2 ? 19 : 29;
        const n1 = ri(3, grenze), t = ri(1, 3), s = ri(1, 3);
        const d = n1 + t;
        const ueber = Math.random() < 0.5; /* beide > 1 oder beide < 1 */
        const z1 = ueber ? n1 + s : Math.max(2, n1 - s);
        const c = ueber ? d + s : Math.max(2, d - s);
        const tausch = Math.random() < 0.5;
        const A = tausch ? c : z1, B = tausch ? d : n1;
        const C = tausch ? z1 : c, D = tausch ? n1 : d;
        const links = A * D, rechts = C * B;
        return {
          frage: `Ist ${A}/${B} > ${C}/${D}?`,
          antwort: links > rechts,
          format: "bool",
          schritte: [
            { text: `Kreuzprodukte: ${A} × ${D} = ${links}, ${C} × ${B} = ${rechts}.`, nr: 48 },
            { text: `${links} ist ${links > rechts ? "größer" : "kleiner"} als ${rechts}.` },
            { text: `${links > rechts ? "Ja" : "Nein"} — ${A}/${B} ist ${links > rechts ? "größer" : "nicht größer"} als ${C}/${D}.` },
          ],
          weg: `Kreuzprodukte: ${A} × ${D} = ${links}, ${C} × ${B} = ${rechts}. ${links} ist ${links > rechts ? "größer" : "kleiner"} als ${rechts} — also ist ${A}/${B} ${links > rechts ? "größer" : "nicht größer"} als ${C}/${D}.`,
          html: `<p>Kreuzprodukte: ${A} × ${D} = ${links} und ${C} × ${B} = ${rechts}.
            ${links} ist ${links > rechts ? "größer" : "kleiner"} als ${rechts} — also ${A}/${B} ${links > rechts ? ">" : "≤"} ${C}/${D}.</p>
            <p><b>Warum:</b> a/b > c/d ⇔ a·d > c·b (beide Seiten mit b·d, positiv, multipliziert).</p>`,
        };
      },
      html: `<p>Zwei Brüche vergleichen: Zähler des einen mal Nenner des anderen — beide Kreuzprodukte vergleichen.</p>
        <p><b>Beispiel:</b> 3/7 vs. 4/9 → 27 vs. 28 → 3/7 < 4/9.</p>
        <p><b>Sonderfall:</b> Nie auf gemeinsamen Nenner erweitern, wenn Kreuzprodukte reichen — ein Ergebnis, kein Bruch.</p>`,
    },
    {
      nr: 49, titel: "Bekannte Brüche abrufen", prio: 3,
      gen(stufe) {
        /* NACHT: 1/625 kennt niemand — Anker bis Fünfundzwanzigstel (schwer
           Sechzehntel), jeweils auch mit Zähler über 1 (3/8, 7/20). */
        const menge = stufe <= 1 ? [2, 4, 5, 8, 10, 20] : [2, 4, 5, 8, 10, 16, 20, 25];
        const n = wahle(menge);
        const z = stufe <= 1 ? ri(1, 8) : stufe === 2 ? ri(1, 7) : ri(3, 9);
        const stellen = dezStellenVon(n);
        const antw = +(z / n).toFixed(stellen);
        return {
          frage: `${z}/${n} als Dezimalzahl`,
          antwort: antw,
          format: "dec",
          schritte: [
            { text: `Anker: 1/${n} = ${deziFix(1 / n, stellen)}`, nr: 49 },
            { text: `${z} × ${deziFix(1 / n, stellen)} = ${dezi(antw)} — ${z}-facher Anker` },
            { text: `Ergebnis: ${dezi(antw)}` },
          ],
          weg: `1/${n} = ${deziFix(1 / n, stellen)} (Anker). ${z} × ${deziFix(1 / n, stellen)} = ${dezi(antw)} — ${z}-facher Anker`,
          html: `<p>Anker abrufen: 1/${n} = ${deziFix(1 / n, stellen)}.
             Dann ${z} × ${deziFix(1 / n, stellen)} = ${dezi(antw)}.</p>
            <p><b>Sonderfall:</b> Anker sind Sprungbrett für alles andere: 3/8 = 3 × 0,125 = 0,375.</p>`,
        };
      },
      html: `<p>Die Anker-Brüche (1/2, 1/4, 1/8, 1/16, 1/25, …) auswendig wissen statt neu rechnen.</p>
        <p><b>Beispiel:</b> 1/8 = 0,125.</p>
        <p><b>Sonderfall:</b> Kette der Zweierpotenzen: jede Stufe halbiert (0,5 → 0,25 → 0,125 → 0,0625 …).</p>`,
    },
    {
      nr: 50, titel: "Dezimalzahl in Bruch", prio: 3,
      gen(stufe) {
        /* NACHT: 0,02734375 geht nicht im Kopf — höchstens 3 Nachkommastellen,
           auf schwer auch 4 bei Sechzehnteln. Weg: Stellen → /10, /100, /1000,
           dann schrittweise kürzen. */
        const menge = stufe <= 1 ? [2, 4, 5, 10, 20, 25] : stufe === 2 ? [4, 5, 8, 10, 20, 25, 40, 50, 125, 250] : [8, 16, 20, 25, 40, 50, 125, 250];
        const n = wahle(menge);
        let c;
        do { c = ri(1, n - 1); } while (ggT(c, n) === 1 && Math.random() < 0.7);
        const stellen = dezStellenVon(n);
        const x = +(c / n).toFixed(stellen);
        const xStr = dezi(x); /* trimmt überflüssige Nullen (2/4 → „0,5") */
        const komma = xStr.indexOf(",");
        const st = komma < 0 ? 0 : xStr.length - komma - 1;
        let z3 = Number(xStr.replace(",", "")), N3 = 10 ** st;
        const [az, an] = kuerze(c, n);
        /* Kürzungskette vorab bauen: je Zug kleinster gemeinsamer Primteiler
           (nur 2 oder 5, da der Nenner eine Zehnerpotenz ist). */
        const kette = [];
        while (ggT(z3, N3) > 1) {
          const p = z3 % 2 === 0 && N3 % 2 === 0 ? 2 : 5;
          kette.push([z3, N3, p]);
          z3 /= p; N3 /= p;
        }
        return {
          frage: `${xStr} als Bruch`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `${xStr} hat ${st} Nachkommastelle${st > 1 ? "n" : ""} — Zähler ${Number(xStr.replace(",", ""))}, Nenner ${10 ** st}.`, nr: 50 },
            ...(kette.length ? kette.map(([zz, NN, p]) => ({ text: `${zz}/${NN} = ${zz / p}/${NN / p} (durch ${p} kürzen).` })) : [{ text: `${z3} und ${N3} sind teilerfremd — nichts zu kürzen.` }]),
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `${xStr} hat ${st} Nachkommastellen — Zähler ${Number(xStr.replace(",", ""))}, Nenner ${10 ** st}.${kette.map(([zz, NN, p]) => ` ${zz}/${NN} = ${zz / p}/${NN / p} (durch ${p} kürzen).`).join("")} Ergebnis ${az}/${an}.`,
          html: `<p>${xStr} hat ${st} Nachkommastellen → Zähler ${Number(xStr.replace(",", ""))},
            Nenner ${10 ** st}.${kette.map(([zz, NN, p]) => ` Durch ${p} kürzen: ${zz}/${NN} = ${zz / p}/${NN / p}.`).join("")} Ergebnis ${az}/${an}.</p>
            <p><b>Sonderfall:</b> Anker erkennen ist schneller: Verdopplungskette (0,0625 = 1/16) oder 0,04 = 1/25.</p>`,
        };
      },
      html: `<p>Nachkommastellen zählen → Zehnerpotenz-Nenner → kürzen.</p>
        <p><b>Beispiel:</b> 0,375 = 375/1000 = 3/8.</p>
        <p><b>Sonderfall:</b> Nach dem Kürzen steht fast immer ein Anker-Bruch da — umgekehrte Richtung von Technik 49.</p>`,
    },
    {
      nr: 51, titel: "Periodische Dezimalzahlen", prio: 2,
      gen(stufe) {
        /* N5: „leicht“ über 8 verschiedene Aufgaben — neben dem Nenner 9
           (einstellige Periode 1 bis 8) auch der Nenner 99 mit
           gleiche-Ziffern-Perioden 11, 22, … 88 (11/99 = 1/9 und so fort). */
        const len = stufe <= 1 ? (Math.random() < 0.6 ? 1 : 2) : 2;
        let ziffern = stufe <= 1
          ? (len === 1 ? String(ri(1, 8)) : String(ri(1, 8) * 11))
          : String(ri(11, 98)); /* nie 9 bzw. 99 */
        if (stufe === 3) {
          /* NACHT: zwei verschiedene Ziffern, Mehrheit kürzbar (3 von 4) */
          while (ziffern[0] === ziffern[1]) ziffern = String(ri(11, 98));
          if (ggT(Number(ziffern), 99) === 1 && Math.random() < 0.75) {
            do { ziffern = String(ri(11, 98)); }
            while (ziffern[0] === ziffern[1] || ggT(Number(ziffern), 99) === 1);
          }
        }
        const z = Number(ziffern), n = 10 ** len - 1;
        const [az, an] = kuerze(z, n);
        /* Kürzungsschritt nur anzeigen, wenn wirklich gekürzt wird —
           sonst stünde dort „2/9 = 2/9". */
        const kuerz = az !== z || an !== n;
        const kuerzZusatz = kuerz ? ` ${z}/${n} = ${az}/${an}.` : "";
        return {
          frage: `0,${ziffern}${ziffern}… als Bruch`,
          antwort: [az, an],
          format: "frac",
          schritte: [
            { text: `Die Periode sind ${len === 1 ? "die Ziffer" : "die zwei Ziffern"} „${ziffern}“ — in den Zähler, ${len === 1 ? "eine Neun" : "zwei Neunen"} in den Nenner: ${z}/${n}.`, nr: 51 },
            ...(kuerz ? [{ text: `${z}/${n} = ${az}/${an}.` }] : []),
            { text: `Ergebnis: ${az}/${an}` },
          ],
          weg: `Die Periode ${ziffern} in den Zähler, ${len === 1 ? "eine Neun" : "zwei Neunen"} in den Nenner: ${z}/${n}.${kuerzZusatz} Ergebnis ${az}/${an}.`,
          html: `<p>Die Periode „${ziffern}“ in den Zähler, ${len} Neunen (${n}) in den Nenner:
            ${z}/${n}.${kuerzZusatz}</p>
            <p><b>Warum:</b> 0,${ziffern}… × ${n} = ${z} — die Periode schiebt sich genau um sich selbst.</p>`,
        };
      },
      html: `<p>Reinperiodische Dezimalzahl: Periode über Neunen (9, 99, 999 …), dann kürzen.</p>
        <p><b>Beispiel:</b> 0,272727… = 27/99 = 3/11.</p>
        <p><b>Sonderfall:</b> Mit Vorperiode: erst mal Zehnerpotenz verschieben (0,1(6) = (16−1)/90 = 1/6).</p>`,
    },
    {
      nr: 52, titel: "Schätzfehler erkennen", prio: 3,
      gen(stufe) {
        const c = ri(3, stufe <= 2 ? 12 : 25);
        const delta = ri(1, stufe <= 2 ? 30 : 90);
        const n1 = ri(30, stufe <= 2 ? 300 : 900);
        /* E.52: zweiten Nenner auch kleiner ziehen — sonst ist die Antwort
           immer „Ja" */
        let n2 = Math.random() < 0.5 ? n1 + delta : n1 - delta;
        if (n2 < 30) n2 = n1 + delta;
        const ja = n1 < n2;
        return {
          frage: `Ist ${c}/${n1} > ${c}/${n2}?`,
          antwort: ja,
          format: "bool",
          schritte: [
            { text: `Gleicher Zähler ${c}: je größer der Nenner, desto kleiner der Bruch.`, nr: 52 },
            { text: `${n1} ist ${Math.abs(n1 - n2)} ${n1 < n2 ? "kleiner" : "größer"} als ${n2} — also ist ${c}/${Math.min(n1, n2)} der größere der beiden Brüche.` },
            { text: `${ja ? "Ja" : "Nein"} — ${ja ? `${n1} ist der kleinere Nenner, also ist ${c}/${n1} größer.` : `${n2} ist der kleinere Nenner: ${c}/${n2} ist größer, die Behauptung ist falsch.`}` },
          ],
          weg: `Gleicher Zähler ${c}: je größer der Nenner, desto kleiner der Bruch. ${n1} ist ${Math.abs(n1 - n2)} ${n1 < n2 ? "kleiner" : "größer"} als ${n2} — also ist ${c}/${Math.min(n1, n2)} der größere. ${ja ? `Ja — ${n1} ist der kleinere Nenner.` : `Nein — ${n2} ist der kleinere Nenner, die Behauptung ist falsch.`}`,
          html: `<p>Beide Brüche haben denselben Zähler ${c}: je größer der Nenner, desto kleiner der Bruch.
            ${n1} ist ${Math.abs(n1 - n2)} ${n1 < n2 ? "kleiner" : "größer"} als ${n2} — also ist ${c}/${Math.min(n1, n2)} der größere.
            ${ja ? `Ja — ${n1} ist der kleinere Nenner, also ist ${c}/${n1} größer.` : `Nein — ${n2} ist der kleinere Nenner: ${c}/${n2} ist größer, die Behauptung ist falsch.`}</p>
            <p><b>Sonderfall:</b> Bei Ersetzen durch „schönere“ Brüche (Technik 41) genau hinschauen:
            45/540 > 45/544 — die Schätzung ÜBERSCHÄTZT den Originalbruch.</p>`,
        };
      },
      html: `<p>Beim Approximieren die Richtung des Fehlers kennen: größerer Nenner → kleinerer Bruch (bei gleichem Zähler).</p>
        <p><b>Beispiel:</b> 45/540 > 45/544.</p>
        <p><b>Sonderfall:</b> Umgekehrt: gleicher Nenner, größerer Zähler → größerer Bruch. Vorzeichen des Fehlers immer mitdenken.</p>`,
    },
  ],
});
