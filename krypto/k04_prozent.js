"use strict";

/* Kategorie 4: Prozentrechnung und Wahrscheinlichkeiten (Techniken 53–74) */

KRYPTO_KATS.push({
  id: "k04",
  titel: "4. Prozentrechnung und Wahrscheinlichkeiten",
  techniken: [
    {
      nr: 53, titel: "10 %", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 99) : stufe === 2 ? ri(101, 999) : ri(1001, 99999);
        return {
          frage: `10 % von ${n}`,
          antwort: +(n / 10).toFixed(1),
          format: "dec",
          weg: `${n} / 10 = ${dezi(n / 10)}`,
          html: `<p>10 % heißt „Komma eine Stelle nach links“: ${n} → ${dezi(n / 10)}.</p>
            <p><b>Sonderfall:</b> Bei Zahlen < 10 eine Null voranstellen: 10 % von 8 = 0,8.</p>`,
          schritte: [
            { text: `10 % = Zehntel — Komma eine Stelle nach links.`, nr: 53 },
            { text: `${n} / 10 = ${dezi(n / 10)}` },
            { text: `Ergebnis: ${dezi(n / 10)}` },
          ],
        };
      },
      html: `<p>10 % = Zehntel — Komma um eine Stelle nach links.</p>
        <p><b>Beispiel:</b> 692 → 69,2.</p>
        <p><b>Sonderfall:</b> Baustein für alle anderen Prozentrechnungen (Technik 56).</p>`,
    },
    {
      nr: 54, titel: "1 %", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 99) : stufe === 2 ? ri(101, 999) : ri(1001, 99999);
        return {
          frage: `1 % von ${n}`,
          antwort: +(n / 100).toFixed(2),
          format: "dec",
          weg: `${n} / 100 = ${dezi(n / 100)}`,
          html: `<p>1 % = Hundertstel — Komma zwei Stellen nach links: ${n} → ${dezi(n / 100)}.</p>`,
          schritte: [
            { text: `1 % = Hundertstel — Komma zwei Stellen nach links.`, nr: 54 },
            { text: `${n} / 100 = ${dezi(n / 100)}` },
            { text: `Ergebnis: ${dezi(n / 100)}` },
          ],
        };
      },
      html: `<p>1 % = Hundertstel — Komma zwei Stellen nach links.</p>
        <p><b>Beispiel:</b> 692 → 6,92.</p>
        <p><b>Sonderfall:</b> 2 % = doppelt 1 %, 0,1 % = ein Zehntel davon (Technik 55).</p>`,
    },
    {
      nr: 55, titel: "0,1 %", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(11, 99) : stufe === 2 ? ri(101, 999) : ri(1001, 99999);
        return {
          frage: `0,1 % von ${n}`,
          antwort: +(n / 1000).toFixed(3),
          format: "dec",
          weg: `${n} / 1000 = ${dezi(n / 1000)}`,
          html: `<p>0,1 % = Tausendstel — Komma drei Stellen nach links: ${n} → ${dezi(n / 1000)}.</p>`,
          schritte: [
            { text: `0,1 % = Tausendstel — Komma drei Stellen nach links.`, nr: 55 },
            { text: `${n} / 1000 = ${dezi(n / 1000)}` },
            { text: `Ergebnis: ${dezi(n / 1000)}` },
          ],
        };
      },
      html: `<p>0,1 % = Tausendstel — Komma drei Stellen nach links.</p>
        <p><b>Beispiel:</b> 692 → 0,692.</p>
        <p><b>Sonderfall:</b> Typische Größe für Falsch-Positiv-Raten und Krypto-Fehlerraten.</p>`,
    },
    {
      nr: 56, titel: "Prozentwerte zerlegen", prio: 3,
      gen(stufe) {
        /* Befund B.56: Teilwerte einzeln, dann nacheinander addieren. Grundwert
           n = 10·m, damit jeder Teilwert höchstens eine Nachkommastelle hat.
           p ohne Rest 0/4/9 mod 10: die lassen sich nicht in je einmal
           10/5/2/1 zerlegen, es käme ein Teilwert doppelt in die Kette.
           Kette im Kopf: 10 %, daraus 20/30/40 % (vervielfachen), 5 %
           (halbieren), 1 %, 2 % (doppelt 1 %). */
        const maxP = stufe <= 2 ? 29 : 49;
        const n = 10 * (stufe <= 1 ? ri(2, 20) : stufe === 2 ? ri(21, 99) : ri(101, 999));
        let p = ri(11, maxP);
        while (p % 10 === 0 || p % 10 === 4 || p % 10 === 9) p = ri(11, maxP);
        const zehner = Math.floor(p / 10) * 10;
        let rest = p - zehner;
        const p5 = rest >= 5 ? 5 : 0; rest -= p5;
        const p2 = rest >= 2 ? 2 : 0; rest -= p2;
        const p1 = rest;
        const antw = +(p * n / 100).toFixed(2);
        const w10 = n / 10;
        const w1 = n / 100;
        const wTeil = { [zehner]: n * zehner / 100, 5: n * p5 / 100, 2: n * p2 / 100 };
        const anteile = [zehner, p5, p1, p2].filter((q) => q > 0);
        const schritte = [
          { text: `${p} % zerlegen: ${anteile.map((q) => q + " %").join(" + ")}.`, nr: 56 },
          { text: `10 % von ${n} — ${n} / 10 = ${dezi(w10)}` },
        ];
        if (zehner > 10) {
          schritte.push({ text: `${zehner} % von ${n} — ${dezi(w10)} × ${zehner / 10} = ${dezi(wTeil[zehner])}` });
        }
        if (p5 > 0) schritte.push({ text: `5 % von ${n} — ${dezi(w10)} / 2 = ${dezi(wTeil[5])}` });
        if (p1 > 0 || p2 > 0) schritte.push({ text: `1 % von ${n} — ${n} / 100 = ${dezi(w1)}` });
        if (p2 > 0) schritte.push({ text: `2 % von ${n} — ${dezi(w1)} × 2 = ${dezi(wTeil[2])}` });
        const summe = anteile.map((q) => dezi(q === 1 ? w1 : wTeil[q])).join(" + ");
        const kettenText = schritte.slice(1).map((s) => s.text).join("; ");
        schritte.push({ text: `${summe} = ${dezi(antw)}` });
        schritte.push({ text: `Ergebnis: ${dezi(antw)}` });
        return {
          frage: `${p} % von ${n}`,
          antwort: antw,
          format: "dec",
          weg: `${p} % zerlegen: ${anteile.map((q) => q + " %").join(" + ")}; ${kettenText}; ${summe} = ${dezi(antw)}`,
          html: `<p>${p} % zerlegen: ${anteile.map((q) => q + " %").join(" + ")}. ${kettenText}.
            Summe: ${summe} = ${dezi(antw)}.</p>
            <p><b>Warum:</b> 10 %, 5 % (halbe 10 %), 2 % (doppelt 1 %) und 1 % sind alles Zehntel-Bruchteile — leicht zu kombinieren.</p>`,
          schritte,
        };
      },
      html: `<p>Prozentwert in 10 %-, 5 %-, 2 %-, 1 %-Brocken zerlegen und addieren.</p>
        <p><b>Beispiel:</b> 17 % = 10 % + 5 % + 2 %.</p>
        <p><b>Sonderfall:</b> 5 % = Hälfte von 10 %, 2 % = 2 × 1 % — alles baut auf Technik 53/54 auf.</p>`,
    },
    {
      nr: 57, titel: "Prozente vertauschen", prio: 2,
      gen(stufe) {
        /* Befund B.57: Tauschen muss helfen — b aus dem Bruch-Basissatz
           (25 = Viertel, 50 = Hälfte, 75 = Dreiviertel, 12,5 = Achtel,
           250 = das Zweieinhalbfache), a so, dass a·b/100 genau aufgeht.
           Stufe 1: a bis 52, damit mindestens 30 verschiedene Aufgaben. */
        const b = wahle(stufe <= 1 ? [25, 50] : stufe === 2 ? [25, 50, 75, 12.5] : [25, 50, 75, 12.5, 250]);
        let a;
        if (b === 25 || b === 75) {
          a = 4 * ri(3, stufe <= 1 ? 13 : stufe === 2 ? 24 : 49);
        } else if (b === 12.5) {
          a = 8 * ri(2, 12);
        } else {
          a = 2 * ri(6, stufe <= 1 ? 26 : stufe === 2 ? 49 : 99);
          if (a === b) a -= 2; /* 50 % von 50 — da hilft das Tauschen nicht */
        }
        const antw = +(a * b / 100).toFixed(2);
        const bt = dezi(b);
        const bruch = b === 25 ? `${bt} % = Viertel: ${a} / 4 = ${antw}`
          : b === 50 ? `${bt} % = Hälfte: ${a} / 2 = ${antw}`
          : b === 75 ? `${bt} % = Dreiviertel: ${a} / 4 = ${a / 4}, ${a / 4} × 3 = ${antw}`
          : b === 12.5 ? `${bt} % = Achtel: ${a} / 8 = ${antw}`
          : `${bt} % = das Zweieinhalbfache: ${a} × 2 = ${2 * a}, ${2 * a} + ${a / 2} = ${antw}`;
        return {
          frage: `${a} % von ${bt}`,
          antwort: antw,
          format: "dec",
          weg: `Tausche: ${a} % von ${bt} = ${bt} % von ${a}; ${bruch}`,
          html: `<p>Vertausche: ${a} % von ${bt} = ${bt} % von ${a}; ${bruch}.</p>
            <p><b>Warum:</b> a % von b = b % von a — nimm die Seite mit der kleinen, runden Basis; dort ist ${bt} % ein fester Bruchteil.</p>`,
          schritte: [
            { text: `Tausche: ${a} % von ${bt} = ${bt} % von ${a}.`, nr: 57 },
            { text: bruch },
            { text: `Ergebnis: ${dezi(antw)}` },
          ],
        };
      },
      html: `<p>a % von b = b % von a — nimm die Seite, die leichter ist.</p>
        <p><b>Beispiel:</b> 8 % von 25 = 25 % von 8 = 2.</p>
        <p><b>Sonderfall:</b> Besonders hilfreich bei „krummen“ Prozentwerten gegen runde Basen.</p>`,
    },
    {
      nr: 58, titel: "Gegenwahrscheinlichkeit", prio: 3,
      gen(stufe) {
        /* Befund B.58: Stufe 3 statt Prozentwerten über 100 eine
           Nachkommastelle (z. B. 73,1 %) */
        const p = stufe <= 2 ? ri(2, 99) : +(ri(11, 998) / 10);
        const q = +(100 - p).toFixed(stufe <= 2 ? 0 : 1);
        const pTxt = stufe <= 2 ? String(p) : deziFix(p, 1);
        const qTxt = stufe <= 2 ? String(q) : deziFix(q, 1);
        return {
          frage: `Ereignis trifft in ${pTxt} % der Fälle ein — Gegenwahrscheinlichkeit in Prozent?`,
          antwort: q,
          format: "dec",
          ...(stufe === 3 ? { toleranz: 0.05 } : {}),
          weg: `100 % − ${pTxt} % = ${qTxt} %`,
          html: `<p>„Nicht eintreten“ = alles andere: 100 % − ${pTxt} % = ${qTxt} %.</p>
            <p><b>Sonderfall:</b> In der Krypto die Standardwende bei „mindestens ein Erfolg“
            (Technik 67) und Advantage-Rechnungen (Technik 73).</p>`,
        };
      },
      html: `<p>Gegenereignis: 100 % minus Wahrscheinlichkeit (bzw. 1 − p).</p>
        <p><b>Beispiel:</b> 100 % − 97 % = 3 %.</p>
        <p><b>Sonderfall:</b> Oft ist das Gegenereignis einfacher zu zählen — Kehre die Frage um.</p>`,
    },
    {
      nr: 59, titel: "Relative und absolute Änderungen", prio: 3,
      gen(stufe) {
        const alt = wahle([5, 8, 10, 12, 15, 20, 25, 40]);
        const plus = ri(2, Math.max(2, Math.floor(alt * 0.6)));
        const neu = alt + plus;
        /* Befund B.59: Stellenzahl in die Frage, toleranz so, dass exakter
           und korrekt gerundeter Wert gelten */
        return {
          frage: `von ${alt} % auf ${neu} % — relative Änderung in Prozent (auf 1 Nachkommastelle)?`,
          antwort: +(100 * (neu - alt) / alt).toFixed(1),
          format: "dec",
          toleranz: 0.05,
          weg: `+${plus} Prozentpunkte; relativ: ${neu}/${alt} = ${deziFix(neu / alt, 2)} → +${deziFix(100 * (neu - alt) / alt, 1)} %`,
          html: `<p>Unterscheide: absolut sind es +${plus} Prozentpunkte.
            Relativ: ${neu} % / ${alt} % = ${deziFix(neu / alt, 2)} — also +${deziFix(100 * (neu - alt) / alt, 1)} % relativ.</p>
            <p><b>Sonderfall:</b> „+50 % relativ“ und „+5 Prozentpunkte“ sind verschiedene Aussagen —
            in Sicherheitsargumenten fast immer Prozentpunkte gemeint.</p>`,
        };
      },
      html: `<p>Punkte subtrahieren (absolut), Prozente teilen (relativ).</p>
        <p><b>Beispiel:</b> 10 % → 15 %: +50 % relativ, aber nur +5 Prozentpunkte.</p>
        <p><b>Sonderfall:</b> Der häufigste Sprachfehler in Statistik-Argumenten — immer nachfragen, welche Einheit gemeint ist.</p>`,
    },
    {
      nr: 60, titel: "Wahrscheinlichkeiten multiplizieren", prio: 3,
      gen(stufe) {
        const z1 = ri(1, 3), n1 = ri(4, 9), z2 = ri(1, 3), n2 = ri(4, 9);
        const x1 = +(z1 / n1).toFixed(3), x2 = +(z2 / n2).toFixed(3);
        const antw = +(x1 * x2).toFixed(3);
        return {
          frage: `P(A) = ${dezi(x1)}, P(B) = ${dezi(x2)}, unabhängig — P(A ∩ B) (auf 3 Nachkommastellen)?`,
          antwort: antw,
          format: "dec",
          toleranz: 0.0005,
          weg: `${dezi(x1)} × ${dezi(x2)} = ${deziFix(antw, 3)}`,
          html: `<p>Bei Unabhängigkeit: P(A ∩ B) = P(A) · P(B) =
            ${dezi(x1)} × ${dezi(x2)} = ${deziFix(antw, 3)}.</p>
            <p><b>Sonderfall:</b> „UND“ multipliziert nur bei Unabhängigkeit —
            sonst Technik 62 (bedingte Wahrscheinlichkeit).</p>`,
        };
      },
      html: `<p>Unabhängige Ereignisse: „und“ heißt multiplizieren.</p>
        <p><b>Beispiel:</b> 0,2 × 0,3 = 0,06.</p>
        <p><b>Sonderfall:</b> Produkte werden schnell klein — für Abschätzungen reicht oft die Größenordnung.</p>`,
    },
    {
      nr: 61, titel: "Disjunkte Wahrscheinlichkeiten addieren", prio: 3,
      gen(stufe) {
        const a = +(ri(5, 45) / 100).toFixed(2);
        const b = +(ri(5, Math.round((95 - a * 100) * 10) / 10) / 100).toFixed(2);
        return {
          frage: `P(A) = ${dezi(a)}, P(B) = ${dezi(b)}, disjunkt — P(A ∪ B)?`,
          antwort: +(a + b).toFixed(2),
          format: "dec",
          weg: `${dezi(a)} + ${dezi(b)} = ${deziFix(a + b, 2)}`,
          html: `<p>Disjunkt („entweder-oder, ohne Überlappung“): einfach addieren —
            ${dezi(a)} + ${dezi(b)} = ${deziFix(a + b, 2)}.</p>
            <p><b>Sonderfall:</b> Nur bei disjunkten Ereignissen ohne Abzug —
            sonst − P(A ∩ B) (Inklusions-Exklusion, Technik 233).</p>`,
        };
      },
      html: `<p>Disjunkte Ereignisse: „oder“ heißt addieren.</p>
        <p><b>Beispiel:</b> 0,2 + 0,3 = 0,5.</p>
        <p><b>Sonderfall:</b> Disjunkt heißt P(A ∩ B) = 0 — bei Überlappung wäre Addition zu viel.</p>`,
    },
    {
      nr: 62, titel: "Bedingte Wahrscheinlichkeit", prio: 3,
      gen(stufe) {
        const pb = wahle([0.2, 0.25, 0.3, 0.4, 0.5]);
        const faktor = ri(2, 4);
        const pa = +(pb / faktor).toFixed(3);
        const antw = +(pa / pb).toFixed(2);
        return {
          frage: `P(A ∩ B) = ${dezi(pa)}, P(B) = ${dezi(pb)} — P(A | B) (auf 2 Nachkommastellen)?`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          weg: `P(A|B) = P(A∩B)/P(B) = ${dezi(pa)} / ${dezi(pb)} = ${deziFix(antw, 2)}`,
          html: `<p>Definition: P(A | B) = P(A ∩ B) / P(B) =
            ${dezi(pa)} / ${dezi(pb)} = ${deziFix(antw, 2)}.</p>
            <p><b>Sonderfall:</b> „Unter den B-Fällen“ — der Nenner schneidet die Welt auf B zurecht.</p>`,
        };
      },
      html: `<p>P(A|B) = P(A∩B) / P(B) — Anteil der A-und-B-Fälle unter allen B-Fällen.</p>
        <p><b>Beispiel:</b> 0,06 / 0,3 = 0,2.</p>
        <p><b>Sonderfall:</b> Basis des Satzes von Bayes (Technik 63).</p>`,
    },
    {
      nr: 63, titel: "Satz von Bayes", prio: 3,
      gen(stufe) {
        const N = 20000;
        const basis = wahle([0.005, 0.01, 0.02]);
        const tpr = wahle([0.9, 0.95, 0.99]);
        const fpr = wahle([0.01, 0.03, 0.05]);
        const krank = Math.round(N * basis);
        const gesund = N - krank;
        const tp = Math.round(krank * tpr);
        const fn = krank - tp;
        const fp = Math.round(gesund * fpr);
        const tn = gesund - fp;
        return {
          frage: `${N} Fälle, ${deziFix(basis * 100, 1)} % davon erkrankt. ` +
            `Test erkennt Kranke zu ${Math.round(tpr * 100)} %, Gesunde zu ${Math.round(fpr * 100)} % falsch-positiv. ` +
            `Wie viele richtig-positive Fälle?`,
          antwort: tp,
          format: "int",
          weg: `Krank: ${krank} → richtig positiv ${tp}, falsch negativ ${fn}.
            Gesund: ${gesund} → falsch positiv ${fp}, richtig negativ ${tn}.
            P(krank | positiv) = ${tp}/(${tp}+${fp})`,
          html: `<p>Natürliche Häufigkeiten statt Formel:
            ${krank} Kranke → davon ${tp} richtig positiv, ${fn} falsch negativ.
            ${gesund} Gesunde → davon ${fp} falsch positiv, ${tn} richtig negativ.
            Unter allen ${tp + fp} Positiven sind ${tp} wirklich krank — Anteil ${tp}/${tp + fp}.</p>
            <p><b>Sonderfall:</b> Basisraten-Verwirrung: bei seltener Krankheit überwiegen
            falsch Positive — deshalb immer die Häufigkeiten hinschreiben.</p>`,
        };
      },
      html: `<p>Mit natürlichen Häufigkeiten: Baum aus krank/gesund × Testergebnis aufschreiben, Anteil am Ende ablesen.</p>
        <p><b>Beispiel:</b> 20.000 Fälle, TPR 95 %, FPR 3 %: 95 richtig positiv vs. 597 falsch positiv → P = 95/692.</p>
        <p><b>Sonderfall:</b> Bayes ohne Baum: P(A|B) = P(B|A)·P(A) / P(B).</p>`,
    },
    {
      nr: 64, titel: "Natürliche Häufigkeiten", prio: 3,
      gen(stufe) {
        const proz = wahle([0.5, 1, 2, 5, 10]);
        const N = wahle([200, 2000, 20000, 100000]);
        const antw = Math.round(N * proz / 100);
        return {
          frage: `${deziFix(proz, proz < 1 ? 1 : 0)} % von ${N}`,
          antwort: antw,
          format: "int",
          weg: `${N} × ${dezi(proz / 100)} = ${antw}`,
          html: `<p>Prozent in „von N Fällen“ übersetzen: ${N} × ${dezi(proz / 100)} = ${antw} Fälle.
            Erst ${proz < 1 ? "1 % " + `= ${N / 100}` : `10 % = ${N / 10}`}, dann mal nehmen.</p>
            <p><b>Sonderfall:</b> Absolute Zahlen schlagen Prozentgefühle — Standardargument der Krypto (Fehlerraten, Kollisionen).</p>`,
        };
      },
      html: `<p>Prozente in absolute Fallzahlen übersetzen — Größenordnung statt Bruchteil sehen.</p>
        <p><b>Beispiel:</b> 0,5 % von 20.000 = 100.</p>
        <p><b>Sonderfall:</b> Erst 1 % oder 10 % bilden, dann vervielfachen.</p>`,
    },
    {
      nr: 65, titel: "Odds in Wahrscheinlichkeit", prio: 2,
      gen(stufe) {
        const a = ri(1, stufe <= 2 ? 4 : 9), b = ri(1, stufe <= 2 ? 9 : 20);
        return {
          frage: `Odds ${a}:${b} — Wahrscheinlichkeit als Bruch`,
          antwort: [a, a + b],
          format: "frac",
          weg: `${a}/(${a}+${b}) = ${a}/${a + b}`,
          html: `<p>Odds zählen Erfolge gegen Misserfolge: ${a} Erfolge auf ${b} Misserfolge,
            also ${a} von ${a + b} Fällen: ${a}/${a + b}.</p>
            <p><b>Sonderfall:</b> Umgekehrt: Wahrscheinlichkeit p = z/n → Odds z:(n−z).</p>`,
        };
      },
      html: `<p>Odds a : b ⇒ Wahrscheinlichkeit a/(a+b).</p>
        <p><b>Beispiel:</b> 1:4 entspricht 1/5.</p>
        <p><b>Sonderfall:</b> Odds verdoppeln ≠ Wahrscheinlichkeit verdoppeln —
        nur bei kleinen Wahrscheinlichkeiten fast gleich.</p>`,
    },
    {
      nr: 66, titel: "Unabhängige Wiederholungen", prio: 3,
      gen(stufe) {
        const z = ri(1, 3), n = ri(3, 6);
        const k = stufe <= 1 ? ri(2, 3) : ri(3, 4);
        const [az, an] = kuerze(z ** k, n ** k);
        return {
          frage: `(${z}/${n})^${k}`,
          antwort: [az, an],
          format: "frac",
          weg: `${z}^${k} = ${z ** k}, ${n}^${k} = ${n ** k} → ${az}/${an}`,
          html: `<p>Potenzieren heißt: Zähler und Nenner einzeln: ${z}^${k} = ${z ** k},
            ${n}^${k} = ${n ** k} — gekürzt ${az}/${an}.</p>
            <p><b>Sonderfall:</b> Kehrwert-Muster: (1/2)^k = 1/2^k — die Zweierpotenzen-Tabelle (Technik 126) liefert den Nenner.</p>`,
        };
      },
      html: `<p>(p)^k gilt für Zähler und Nenner einzeln — Unabhängigkeit über k Wiederholungen.</p>
        <p><b>Beispiel:</b> (1/2)^4 = 1/16.</p>
        <p><b>Sonderfall:</b> Zweierpotenz-Nenner direkt ablesen: 2, 4, 8, 16, 32 …</p>`,
    },
    {
      nr: 67, titel: "Mindestens ein Erfolg", prio: 3,
      gen(stufe) {
        const z = ri(1, 3), n = ri(z + 1, 6);
        const k = stufe <= 2 ? 2 : 3;
        const gz = n - z;
        const [az, an] = kuerze(n ** k - gz ** k, n ** k);
        return {
          frage: `Erfolgs-W'keit ${z}/${n}, ${k} unabhängige Versuche — P(mindestens ein Erfolg)?`,
          antwort: [az, an],
          format: "frac",
          weg: `1 − (${gz}/${n})^${k} = 1 − ${gz ** k}/${n ** k} = ${az}/${an}`,
          html: `<p>Umkehren: Gegenwahrscheinlichkeit „kein Erfolg“ = (${gz}/${n})^${k} = ${gz ** k}/${n ** k}.
            Also 1 − ${gz ** k}/${n ** k} = ${az}/${an}.</p>
            <p><b>Sonderfall:</b> „Mindestens eins“ ist fast immer einfacher über das Gegenteil —
            direktes Addieren aller Fälle wird schnell unübersichtlich.</p>`,
        };
      },
      html: `<p>P(mindestens ein Erfolg) = 1 − (1−p)^n — Kehre die Frage um.</p>
        <p><b>Beispiel:</b> p = 1/2, n = 4: 1 − (1/2)^4 = 15/16.</p>
        <p><b>Sonderfall:</b> Bei großem n: Näherung 1 − e^(−np) oder np (Technik 71).</p>`,
    },
    {
      nr: 68, titel: "Union Bound", prio: 3,
      gen(stufe) {
        const a = +(ri(1, 40) / 100).toFixed(2);
        const b = +(ri(1, 40) / 100).toFixed(2);
        return {
          frage: `P(A) = ${dezi(a)}, P(B) = ${dezi(b)} — Union-Bound-Schranke für P(A ∪ B)?`,
          antwort: +(a + b).toFixed(2),
          format: "dec",
          weg: `P(A ∪ B) ≤ P(A) + P(B) = ${deziFix(a + b, 2)}`,
          html: `<p>Union Bound: P(A ∪ B) ≤ P(A) + P(B) —
            die Überlappung wird großzügig doppelt gezählt: Schranke ${deziFix(a + b, 2)}.</p>
            <p><b>Sonderfall:</b> Standard in Sicherheitsbeweisen: viele Angriffswege abschätzen,
            ohne Überlappungen genau zu kennen (Technik 246).</p>`,
        };
      },
      html: `<p>P(A∪B) ≤ P(A) + P(B) — Summe ist immer eine Obergrenze.</p>
        <p><b>Beispiel:</b> P(A) = 0,2, P(B) = 0,3 → P(A∪B) ≤ 0,5.</p>
        <p><b>Sonderfall:</b> Für q Versuche: q·p als Schranke (Technik 246) —
        „Höchstens so schlimm wie die Summe.“</p>`,
    },
    {
      nr: 69, titel: "Erwartungswert", prio: 3,
      gen(stufe) {
        const n = stufe <= 2 ? ri(10, 200) : ri(201, 2000);
        const p = +(ri(1, 30) / 100).toFixed(2);
        const antw = +(n * p).toFixed(2);
        return {
          frage: `${n} Versuche, Erfolgsw'keit ${dezi(p)} — erwartete Anzahl Erfolge?`,
          antwort: antw,
          format: "dec",
          weg: `E = ${n} × ${dezi(p)} = ${deziFix(antw, 2)}`,
          html: `<p>Erwartungswert = Versuchszahl × Einzelwahrscheinlichkeit:
            ${n} × ${dezi(p)} = ${deziFix(antw, 2)}.</p>
            <p><b>Sonderfall:</b> Der Erwartungswert darf „gebrochene Fälle“ sein —
            2,5 Erfolge heißt: im Schnitt zwei- bis dreimal.</p>`,
        };
      },
      html: `<p>Erwartungswert = n · p.</p>
        <p><b>Beispiel:</b> 100 × 0,03 = 3.</p>
        <p><b>Sonderfall:</b> Für Angriffe: q Versuche × Erfolgswahrscheinlichkeit = erwartete Erfolge (Technik 246).</p>`,
    },
    {
      nr: 70, titel: "Geometrische Wartezeit", prio: 3,
      gen(stufe) {
        const p = wahle(stufe <= 2 ? [0.5, 0.25, 0.2, 0.1] : [0.05, 0.04, 0.02]);
        const antw = +(1 / p).toFixed(1);
        return {
          frage: `Erfolgs-W'keit ${dezi(p)} pro Versuch — erwartete Wartezeit bis zum ersten Erfolg?`,
          antwort: antw,
          format: "dec",
          weg: `1/p = 1/${dezi(p)} = ${dezi(1 / p)}`,
          html: `<p>Geometrische Verteilung: Erwartungswert = 1/p =
            1/${dezi(p)} = ${dezi(1 / p)} Versuche.</p>
            <p><b>Sonderfall:</b> 50 % Erfolg → 2 Versuche; 1 % → 100. Merksatz: „Eins durch p.“</p>`,
        };
      },
      html: `<p>Geometrische Verteilung: erwartete Versuche bis zum ersten Erfolg = 1/p.</p>
        <p><b>Beispiel:</b> p = 0,25 → 4 Versuche.</p>
        <p><b>Sonderfall:</b> In der Krypto: wie viele Hash-Versuche bis zur Kollision erster Art (i. d. R. Birthday, Technik 72).</p>`,
    },
    {
      nr: 71, titel: "Kleine Wahrscheinlichkeiten", prio: 3,
      gen(stufe) {
        const p = wahle([0.01, 0.02, 0.005, 0.001]);
        const n = ri(2, Math.floor(0.1 / p));
        const antw = +(n * p).toFixed(3);
        return {
          frage: `1 − (1 − ${dezi(p)})^${n} ≈ ? (Näherung für kleine p)`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          weg: `≈ n·p = ${n} × ${dezi(p)} = ${deziFix(antw, 3)}`,
          html: `<p>Für np ≪ 1 gilt 1 − (1−p)^n ≈ n·p:
            ${n} × ${dezi(p)} = ${deziFix(antw, 3)}.
            (Exakt: ${deziFix(1 - (1 - p) ** n, 4)} — der Unterschied ist vernachlässigbar.)</p>
            <p><b>Sonderfall:</b> Binomial-Approximation: nur gültig, solange np klein —
            sonst wird (1−p)^n deutlich kleiner als 1.</p>`,
        };
      },
      html: `<p>1 − (1−p)^n ≈ n·p für np ≪ 1 — „Seltene Ereignisse einfach zählen“.</p>
        <p><b>Beispiel:</b> 1 − 0,99^5 ≈ 5 × 0,01 = 0,05.</p>
        <p><b>Sonderfall:</b> Grenze der Näherung: bei np ≈ 0,1 wird der Fehler ~0,5 % — danach Birthday-Bound denken.</p>`,
    },
    {
      nr: 72, titel: "Birthday Bound", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? 16 : stufe === 2 ? 20 : 32;
        /* E.72 + Nacharbeit 4: das auf 4 Nachkommastellen gerundete Ergebnis
           muss mindestens 0,001 sein, sonst gilt die Eingabe „0“ als richtig
           (toleranz 0,0005). Stufe 2 braucht dafür q ≥ 46 (46·45/2²¹ ≈ 0,00099),
           Stufe 3 braucht q ≥ 2857 — gewählt mit Puffer: 50 bzw. 4000. */
        const q = stufe <= 1 ? ri(4, 50) : stufe === 2 ? ri(50, 150) : ri(4000, 20000);
        const antw = +(q * (q - 1) / (2 * 2 ** k)).toFixed(4);
        return {
          frage: `${q} Zufallswerte aus ${k} Bit (${"2^" + k}) — Kollisionswahrscheinlichkeit ≈ ? (Birthday-Bound, auf 4 Nachkommastellen)`,
          antwort: antw,
          format: "dec",
          toleranz: 0.0005,
          weg: `q(q−1)/(2N) = ${q}·${q - 1}/(2·${2 ** k}) = ${q * (q - 1)}/${2 * 2 ** k} ≈ ${deziFix(antw, 4)}`,
          html: `<p>Birthday-Näherung: P ≈ q(q−1)/(2N).
            Paare zählen statt Versuche: ${q} Werte → ${q * (q - 1) / 2} Paare,
            jedes trifft mit W'keit 1/${2 ** k}: ${deziFix(antw, 4)}.</p>
            <p><b>Sonderfall:</b> Faustregel: bei ≈ 2^(n/2) Ziehungen wird die Kollision wahrscheinlich (Technik 247).</p>`,
        };
      },
      html: `<p>Kollisionen: P ≈ q(q−1)/(2N) — Paare, nicht Versuche, zählen.</p>
        <p><b>Beispiel:</b> q = 50 aus 2^20: 50·49/2²¹ ≈ 0,0012.</p>
        <p><b>Sonderfall:</b> Bei q ≈ √(2N) liegt P bei ~50 % — deshalb Halbe-Bit-Regel für Hash-Kollisionen.</p>`,
    },
    {
      nr: 73, titel: "Sicherheitsvorteil", prio: 3,
      gen(stufe) {
        const plus = ri(1, stufe <= 2 ? 9 : 40);
        const antw = +(plus / 100).toFixed(2);
        return {
          frage: `Angreifer trifft mit ${50 + plus} %, Raten gäbe 50 % — Vorteil?`,
          antwort: antw,
          format: "dec",
          weg: `${50 + plus} % − 50 % = ${plus} Prozentpunkte = ${deziFix(antw, 2)}`,
          html: `<p>Vorteil (Advantage) = Erfolg − Raten: ${(50 + plus) / 100} − 0,5 = ${deziFix(antw, 2)}.</p>
            <p><b>Sonderfall:</b> Definitionssache: absolut (Punkte) oder relativ —
            hier Punkte. In Beweisen meist Adv = |2P − 1| oder P − 1/2.</p>`,
        };
      },
      html: `<p>Vorteil = Abstand vom Raten (bzw. von der Zufallsbasis).</p>
        <p><b>Beispiel:</b> 0,51 − 0,50 = 0,01.</p>
        <p><b>Sonderfall:</b> „Sicher“ heißt: Vorteil vernachlässigbar klein — was vernachlässigbar ist, definiert das Modell (Technik 257).</p>`,
    },
    {
      nr: 74, titel: "Satz der totalen Wahrscheinlichkeit", prio: 3,
      gen(stufe) {
        const pa = wahle([0.1, 0.2, 0.25, 0.4, 0.5]);
        const pba = +(ri(1, 8) / 10).toFixed(1);
        const pbna = +(ri(1, Math.max(1, Math.round((10 - pba * 10) / 2))) / 10).toFixed(1);
        const antw = +(pa * pba + (1 - pa) * pbna).toFixed(3);
        return {
          frage: `P(A) = ${dezi(pa)}, P(B|A) = ${dezi(pba)}, P(B|¬A) = ${dezi(pbna)} — P(B)?`,
          antwort: antw,
          format: "dec",
          weg: `${dezi(pa)}×${dezi(pba)} + ${dezi(1 - pa)}×${dezi(pbna)} = ${deziFix(antw, 3)}`,
          html: `<p>Zwei Wege, B zu erreichen: über A und über ¬A.
            P(B) = P(B|A)·P(A) + P(B|¬A)·P(¬A) =
            ${dezi(pa)}×${dezi(pba)} + ${dezi(1 - pa)}×${dezi(pbna)} = ${deziFix(antw, 3)}.</p>
            <p><b>Sonderfall:</b> Genau der Nenner im Bayes-Satz (Technik 63) —
            dort steht dieselbe Summe unter dem Bruch.</p>`,
        };
      },
      html: `<p>P(B) = P(B|A)·P(A) + P(B|¬A)·P(¬A) — alle Pfade nach B gewichtet summieren.</p>
        <p><b>Beispiel:</b> 0,3·0,9 + 0,7·0,1 = 0,34.</p>
        <p><b>Sonderfall:</b> Mit mehreren A_i: Summe über alle — wichtig für vollständige Fallunterscheidungen in Beweisen.</p>`,
    },
  ],
});
