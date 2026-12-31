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
            { text: `10 % — ein Zehntel: Komma eine Stelle nach links.`, nr: 53 },
            { text: `${n} / 10 = ${dezi(n / 10)}` },
            { text: `Ergebnis: ${dezi(n / 10)}` },
          ],
        };
      },
      html: `<p>10 % — ein Zehntel: Komma um eine Stelle nach links.</p>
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
          html: `<p>1 % — ein Hundertstel: Komma zwei Stellen nach links, ${n} → ${dezi(n / 100)}.</p>`,
          schritte: [
            { text: `1 % — ein Hundertstel: Komma zwei Stellen nach links.`, nr: 54 },
            { text: `${n} / 100 = ${dezi(n / 100)}` },
            { text: `Ergebnis: ${dezi(n / 100)}` },
          ],
        };
      },
      html: `<p>1 % — ein Hundertstel: Komma zwei Stellen nach links.</p>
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
          html: `<p>0,1 % — ein Tausendstel: Komma drei Stellen nach links, ${n} → ${dezi(n / 1000)}.</p>`,
          schritte: [
            { text: `0,1 % — ein Tausendstel: Komma drei Stellen nach links.`, nr: 55 },
            { text: `${n} / 1000 = ${dezi(n / 1000)}` },
            { text: `Ergebnis: ${dezi(n / 1000)}` },
          ],
        };
      },
      html: `<p>0,1 % — ein Tausendstel: Komma drei Stellen nach links.</p>
        <p><b>Beispiel:</b> 692 → 0,692.</p>
        <p><b>Sonderfall:</b> Typische Größe für Falsch-Positiv-Raten und Krypto-Fehlerraten.</p>`,
    },
    {
      nr: 56, titel: "Prozentwerte zerlegen", prio: 3,
      gen(stufe) {
        /* Befund B.56 (T4.5): Stufe 1 bleibt leicht — kleine runde
           Prozentwerte (20/30/40 % = Vielfache von 10 %) an kleinen
           Grundwerten, 2 kleine Rechnungen, 4 Schritte. Erst auf den
           oberen Stufen kommen kombinierte Werte (22 % = 20 % + 2 × 1 %)
           und größere Grundwerte. p ohne Rest 0/4/9 mod 10: die lassen
           sich nicht in je einmal 10/5/2/1 zerlegen, es käme ein Teilwert
           doppelt in die Kette. Kette im Kopf: 10 %, daraus 20/30/40 %
           (vervielfachen), 5 % (halbieren), 1 %, 2 % (doppelt 1 %). */
        if (stufe === 1) {
          const n = 10 * ri(2, 20);
          const p = wahle([20, 30, 40]);
          const k = p / 10;
          const w10 = n / 10;
          const antw = k * w10;
          return {
            frage: `${p} % von ${n}`,
            antwort: antw,
            format: "dec",
            weg: `${p} % zerlegen: ${k} × 10 %; 10 % von ${n} — ${n} / 10 = ${dezi(w10)}; ${p} % von ${n} — ${dezi(w10)} × ${k} = ${dezi(antw)}`,
            html: `<p>${p} % zerlegen: ${k} × 10 %. 10 % von ${n} — ${n} / 10 = ${dezi(w10)}. Dann ${p} % von ${n} — ${dezi(w10)} × ${k} = ${dezi(antw)}.</p>
              <p><b>Warum:</b> 10 %, 5 % (halbe 10 %), 2 % (doppelt 1 %) und 1 % sind alles Zehntel-Bruchteile — leicht zu kombinieren.</p>`,
            schritte: [
              { text: `${p} % zerlegen: ${k} × 10 %.`, nr: 56 },
              { text: `10 % von ${n} — ${n} / 10 = ${dezi(w10)}` },
              { text: `${p} % von ${n} — ${dezi(w10)} × ${k} = ${dezi(antw)}` },
              { text: `Ergebnis: ${dezi(antw)}` },
            ],
          };
        }
        const maxP = stufe === 2 ? 29 : 49;
        const n = 10 * (stufe === 2 ? ri(21, 99) : ri(101, 999));
        let p = ri(11, maxP);
        /* Prüfer-Fund: 25 % ist als Viertel (Grundwert : 4) bequem —
           die Zerlegung 20 % + 5 % wäre ein Umweg. */
        while (p % 10 === 0 || p % 10 === 4 || p % 10 === 9 || p === 25) p = ri(11, maxP);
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
        const bruch = b === 25 ? `${bt} % — ein Viertel: ${a} / 4 = ${antw}`
          : b === 50 ? `${bt} % — die Hälfte: ${a} / 2 = ${antw}`
          : b === 75 ? `${bt} % — drei Viertel: ${a} / 4 = ${a / 4}, ${a / 4} × 3 = ${antw}`
          : b === 12.5 ? `${bt} % — ein Achtel: ${a} / 8 = ${antw}`
          : `${bt} % — das Zweieinhalbfache: ${a} × 2 = ${2 * a}, ${2 * a} + ${a / 2} = ${antw}`;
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
        const pTxt = stufe <= 2 ? String(p) : dezi(p);
        const qTxt = stufe <= 2 ? String(q) : dezi(q);
        const schritte = [
          { text: `100 % minus ${pTxt} % — was zum vollen Hundert fehlt.`, nr: 58 },
          { text: `100 − ${pTxt} = ${qTxt}.` },
          { text: `Ergebnis: ${qTxt}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Ereignis trifft in ${pTxt} % der Fälle ein — Gegenwahrscheinlichkeit in Prozent?`,
          antwort: q,
          format: "dec",
          ...(stufe === 3 ? { toleranz: 0.05 } : {}),
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> In der Krypto die Standardwende bei „mindestens ein Erfolg“
            (Technik 67) und Advantage-Rechnungen (Technik 73).</p>`,
          schritte,
        };
      },
      html: `<p>Gegenereignis: 100 % minus Wahrscheinlichkeit (bzw. 1 − p).</p>
        <p><b>Beispiel:</b> 100 % − 97 % = 3 %.</p>
        <p><b>Sonderfall:</b> Oft ist das Gegenereignis einfacher zu zählen — Kehre die Frage um.</p>`,
    },
    {
      nr: 59, titel: "Relative und absolute Änderungen", prio: 3,
      gen(stufe) {
        const alt = wahle(stufe <= 1 ? [5, 8, 10, 12, 15] : stufe === 2 ? [10, 12, 15, 20, 25, 40] : [15, 20, 25, 40, 50, 80]);
        const plus = ri(2, Math.max(2, Math.floor(alt * 0.6)));
        const neu = alt + plus;
        const rel = +(100 * (neu - alt) / alt).toFixed(1);
        /* N2 (AUFTRAG 207): die schwere Division zeigen, nicht nur das
           Ergebnis — Quotient über das Zehnfache zerlegen: alt × qA, Rest
           als (Anker-)Dezimal, zusammen 1900/80 = 23 + 0,75 = 23,75, dann
           auf 1 Nachkommastelle runden (echte Rundung → "≈" + Zusatz). */
        const qDiv = plus * 100 / alt; /* exakter Quotient */
        const exakt = Math.abs(qDiv - rel) < 1e-9; /* Quotient auf 1 Stelle exakt */
        const op = exakt ? "=" : "≈";
        const qA = Math.floor(plus * 100 / alt);
        const restA = plus * 100 - alt * qA;
        const [zr, nR] = kuerze(restA, alt);
        /* Terminiert der Rest-Dezimalwert? Nenner, von dem alle 2er/5er
           abgezogen sind, muss 1 sein. */
        let nrTest = nR;
        while (nrTest % 2 === 0) nrTest /= 2;
        while (nrTest % 5 === 0) nrTest /= 5;
        const restTerminiert = nrTest === 1;
        const restStellen = dezStellenVon(nR);
        /* deziFix rundet und padded — trailing zeros abschneiden (R10/L6). */
        const kzD = (x, st) => deziFix(x, st).replace(/,?0+$/, "");
        const restStr = restTerminiert ? kzD(zr / nR, restStellen) : deziFix(restA / alt, 2);
        const rundung = exakt ? "" : " (auf 1 Nachkommastelle)";
        const schritte = [
          { text: `Absolut: ${neu} − ${alt} = ${plus} Prozentpunkte.`, nr: 59 },
        ];
        if (stufe <= 1) {
          /* TN3: Stufe 1 in höchstens 4 Schritten — ×100 und die Division
             laufen als Kette in einem Schritt (jeweils mit vollem
             Operanden), der Rest als Kette im zweiten; der glatte Weg
             bleibt bei 3 Schritten. */
          if (restA === 0) {
            schritte.push({ text: `${plus} × 100 = ${plus * 100}, ${plus * 100} / ${alt} = ${dezi(rel)} — relativ: ${dezi(rel)} %${rundung}.` });
          } else {
            schritte.push({ text: `${plus} × 100 = ${plus * 100}, ${alt} × ${qA} = ${alt * qA}, Rest ${restA}.` });
            schritte.push(restTerminiert
              ? { text: `${restA} / ${alt} = ${restStr}, also ${qA} + ${restStr} = ${kzD(qDiv, restStellen)} — relativ: ${dezi(rel)} %${rundung}.` }
              : { text: `${restA} / ${alt} ≈ ${restStr}, also ${qA} + ${restStr} ≈ ${dezi(rel)} — relativ: ${dezi(rel)} %${rundung}.` });
          }
        } else {
          schritte.push({ text: `${plus} × 100 = ${plus * 100} — relativ als Anteil von ${alt}.` });
          if (restA === 0) {
            /* TN3/T4.1: glatter und Rest-Weg haben fast gleiche Länge
               (4 gegen 5 Schritte) — sonst fiel der Stufenwechsel unter
               der 25 %-Regel, weil die Mischung je Band streut. */
            schritte.push({ text: `${plus * 100} / ${alt} — ${alt} × ${qA} = ${plus * 100}, Rest 0 — geht glatt auf.` });
          } else {
            schritte.push({ text: `${plus * 100} / ${alt} — ${alt} × ${qA} = ${alt * qA}, Rest ${restA}.` });
            schritte.push(restTerminiert
              ? { text: `${restA} / ${alt} = ${restStr}, also ${qA} + ${restStr} = ${kzD(qDiv, restStellen)}.` }
              : { text: `${restA} / ${alt} ≈ ${restStr}, also ${qA} + ${restStr} = ${deziFix(qDiv, 2)}.` });
          }
          schritte.push({ text: `${plus * 100} / ${alt} ${op} ${dezi(rel)} — relativ: ${dezi(rel)} %${rundung}.` });
        }
        schritte.push({ text: `Ergebnis: ${dezi(rel)}` });
        const weg = schritte.map((s) => s.text).join(" ");
        /* Befund B.59: Stellenzahl in die Frage, toleranz so, dass exakter
           und korrekt gerundeter Wert gelten */
        return {
          frage: `von ${alt} % auf ${neu} % — relative Änderung in Prozent (auf 1 Nachkommastelle)?`,
          antwort: rel,
          format: "dec",
          toleranz: 0.05,
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> „+50 % relativ“ und „+5 Prozentpunkte“ sind verschiedene Aussagen —
            in Sicherheitsargumenten fast immer Prozentpunkte gemeint.</p>`,
          schritte,
        };
      },
      html: `<p>Punkte subtrahieren (absolut), Prozente teilen (relativ).</p>
        <p><b>Beispiel:</b> 10 % → 15 %: +50 % relativ, aber nur +5 Prozentpunkte.</p>
        <p><b>Sonderfall:</b> Der häufigste Sprachfehler in Statistik-Argumenten — immer nachfragen, welche Einheit gemeint ist.</p>`,
    },
    {
      nr: 60, titel: "Wahrscheinlichkeiten multiplizieren", prio: 3,
      gen(stufe) {
        /* N3 (AUFTRAG 210): keine gerundeten Angaben in der Frage — die
           Wahrscheinlichkeiten stehen als Brüche. N6-Prüfer: der Weg muss
           ohne Taschenrechner laufen — deshalb Nenner, deren Produkt die
           1000 teilt: die Enddivision ist ein Komma-Schub (auf
           Tausendstel erweitern), keine echte Division. */
        let n1 = wahle([2, 5, 10]), n2 = wahle([4, 5, 10, 20, 25, 50]);
        let z1 = ri(1, Math.min(3, n1 - 1)), z2 = ri(1, Math.min(3, n2 - 1));
        [z1, n1] = kuerze(z1, n1);
        [z2, n2] = kuerze(z2, n2);
        const Z = z1 * z2, N = n1 * n2;
        const [gz, gn] = kuerze(Z, N);
        const k = 1000 / gn; /* gn teilt 1000 — Komma-Schub statt Division */
        const antw = gz * k / 1000;
        const schritte = [
          { text: `Unabhängig — „UND“ heißt multiplizieren: P(A) ist ${z1}/${n1}, P(B) ist ${z2}/${n2}.`, nr: 60 },
          { text: `Zähler mal Zähler: ${z1} × ${z2} = ${Z}. Nenner mal Nenner: ${n1} × ${n2} = ${N} — Produktbruch ${Z}/${N}.` },
          ...(gz !== Z ? [{ text: `${Z}/${N} = ${gz}/${gn} — beide durch ${Z / gz} geteilt.` }] : []),
          { text: `Auf Tausendstel erweitern — Nenner ${gn} × ${k} = 1000, Zähler ${gz} × ${k} = ${gz * k}: das ergibt ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `P(A) = ${z1}/${n1}, P(B) = ${z2}/${n2}, unabhängig — P(A ∩ B) (auf 3 Nachkommastellen)?`,
          antwort: antw,
          format: "dec",
          toleranz: 0.0005,
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> „UND“ multipliziert nur bei Unabhängigkeit —
            sonst Technik 62 (bedingte Wahrscheinlichkeit).</p>`,
          schritte,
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
        const za = Math.round(a * 100), zb = Math.round(b * 100);
        const antw = +(a + b).toFixed(2);
        const schritte = [
          { text: `Disjunkt — „ODER“ heißt addieren: P(A) ist ${za}/100, P(B) ist ${zb}/100.`, nr: 61 },
          { text: `${za} + ${zb} = ${za + zb} — also ${za + zb}/100.` },
          { text: `${dezi(a)} + ${dezi(b)} = ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `P(A) = ${dezi(a)}, P(B) = ${dezi(b)}, disjunkt — P(A ∪ B)?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Nur bei disjunkten Ereignissen ohne Abzug —
            sonst − P(A ∩ B) (Inklusions-Exklusion, Technik 233).</p>`,
          schritte,
        };
      },
      html: `<p>Disjunkte Ereignisse: „oder“ heißt addieren.</p>
        <p><b>Beispiel:</b> 0,2 + 0,3 = 0,5.</p>
        <p><b>Sonderfall:</b> Disjunkt heißt P(A ∩ B) = 0 — bei Überlappung wäre Addition zu viel.</p>`,
    },
    {
      nr: 62, titel: "Bedingte Wahrscheinlichkeit", prio: 3,
      gen(stufe) {
        /* P1 (AUFTRAG P1.3): Kürzen nur in kleinen Schritten — je Kürzen
           ein eigener Schritt mit 2, 3, 5 oder 10. Der Wertraum entsteht
           rückwärts: gz/gn ist schon gekürzt; die Aufgabe entsteht, indem
           man Zähler und Nenner nacheinander mit Faktoren 2/3/5/10
           multipliziert (F = Produkt der Kette fk). Ein gemeinsamer
           Großfaktor wie 19 kann so nicht mehr entstehen. pa = zPa/1000
           und pb = zPb/1000 bleiben exakte Dezimalzahlen mit höchstens 3
           Nachkommastellen; gn ∈ {2,4,5,8,10,20,25} terminiert. */
        let gn, gz, fk;
        if (stufe <= 1) {
          gn = wahle([2, 5]);
          gz = gn === 2 ? 1 : ri(1, 4);
          fk = gn === 2
            ? wahle([[2, 5, 10], [3, 5, 10], [5, 5, 10]])
            : wahle([[3, 10], [2, 5, 10], [2, 5, 5]]);
        } else if (stufe === 2) {
          gn = wahle([4, 10, 20]);
          do { gz = ri(1, gn - 1); } while (kuerze(gz, gn)[0] !== gz);
          fk = gn === 4 ? wahle([[3, 10], [2, 5, 5], [2, 3, 10], [2, 5, 10]])
            : gn === 10 ? wahle([[3, 5], [5, 5], [2, 5, 5]])
            : wahle([[2, 2, 3], [2, 3, 3]]);
        } else {
          gn = wahle([8, 25]);
          do { gz = ri(1, gn - 1); } while (kuerze(gz, gn)[0] !== gz);
          fk = gn === 8 ? wahle([[3, 5], [3, 10], [2, 3, 10]])
            : wahle([[3, 3], [3, 5], [2, 3, 3]]);
        }
        const F = fk.reduce((a, b) => a * b, 1);
        const zPa = gz * F, zPb = gn * F;
        const pb = zPb / 1000, pa = zPa / 1000;
        const antw = gz / gn;
        /* Kürzen rückwärts durch dieselben kleinen Faktoren — je Kürzen ein Schritt. */
        let z = zPa, nn = zPb;
        const kuerzSchritte = [];
        for (let i = fk.length - 1; i >= 0; i--) {
          const vz = z, vn = nn;
          z = vz / fk[i]; nn = vn / fk[i];
          kuerzSchritte.push({ text: `${vz} / ${vn} — beide durch ${fk[i]} geteilt: ${z} / ${nn}.` });
        }
        const schritte = [
          { text: `Unter den B-Fällen: P(A ∩ B) ist ${dezi(pa)}, P(B) ist ${dezi(pb)} — Anteil bilden.`, nr: 62 },
          { text: `${dezi(pa)} / ${dezi(pb)} = ${zPa} / ${zPb} — beide × 1000.` },
          ...kuerzSchritte,
          { text: `${gz} / ${gn} = ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `P(A ∩ B) = ${dezi(pa)}, P(B) = ${dezi(pb)} — P(A | B) (als genaue Dezimalzahl)?`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> „Unter den B-Fällen“ — der Nenner schneidet die Welt auf B zurecht.</p>`,
          schritte,
        };
      },
      html: `<p>P(A|B) = P(A∩B) / P(B) — Anteil der A-und-B-Fälle unter allen B-Fällen.</p>
        <p><b>Beispiel:</b> 0,06 / 0,3 = 0,2.</p>
        <p><b>Sonderfall:</b> Basis des Satzes von Bayes (Technik 63).</p>`,
    },
    {
      nr: 63, titel: "Satz von Bayes", prio: 3,
      gen(stufe) {
        /* N3 (AUFTRAG 211): mit 1000 (schwer 10000) Personen rechnen und
           so wählen, dass die Zahl der Positiven leicht bleibt — krank
           ist Vielfaches von 20, dann sind krank·tpr und gesund·fpr
           ganze Zahlen für die %-Sätze (0,5–0,95 bzw. 0,05–0,25), die
           Positivenzahl bleibt klein und der gekürzte Nenner höchstens
           50 (sonst neu ziehen). „schwer" rechnet mit größeren Zahlen
           und anderem Werteraum als „normal". */
        const N = stufe <= 2 ? 1000 : 10000;
        let krank, tp, fp, az, an, tpr, fpr;
        do {
          krank = wahle(stufe <= 1 ? [20, 40, 60, 80, 100]
            : stufe === 2 ? [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]
            : [100, 200, 400, 500, 1000]);
          tpr = wahle([0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95]);
          fpr = stufe <= 1 ? wahle([0.1, 0.2, 0.25]) : wahle([0.05, 0.1, 0.2, 0.25]);
          tp = krank * tpr;
          fp = (N - krank) * fpr;
          [az, an] = kuerze(tp, tp + fp);
        } while (an > 50);
        const gesund = N - krank;
        const fn = krank - tp, tn = gesund - fp;
        const gek = az !== tp;
        const gg = gek ? tp / az : 0; /* gemeinsamer Faktor — N6-Prüfer: benennen, nicht nur anwenden */
        const proz = (x) => String(+(x * 100).toFixed(6));
        const schritte = [
          { text: `Von ${N} Fällen sind ${krank} krank, ${gesund} gesund.`, nr: 63 },
          { text: `Der Test trifft bei ${proz(tpr)} % der Kranken: ${tp} richtig positive, ${fn} falsch negative.` },
          { text: `Bei ${proz(fpr)} % der Gesunden falsch positiv: ${fp} falsch positive, ${tn} richtig negative.` },
          { text: `Unter den ${tp + fp} Positiven sind ${tp} wirklich krank — Anteil ${tp}/${tp + fp}${gek ? `, beide durch ${gg} geteilt: ${az}/${an}` : ""}.` },
          { text: `Ergebnis: ${az}/${an}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${N} Fälle, ${proz(krank / N)} % davon erkrankt. ` +
            `Test erkennt Kranke zu ${proz(tpr)} %, Gesunde zu ${proz(fpr)} % falsch-positiv. ` +
            `Wie viel der Positiven sind wirklich krank? (Anteil als Bruch)`,
          antwort: [az, an],
          format: "frac",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Basisraten-Verwirrung: bei seltener Krankheit überwiegen
            falsch Positive — deshalb immer die Häufigkeiten hinschreiben.</p>`,
          schritte,
        };
      },
      html: `<p>Mit natürlichen Häufigkeiten: Baum aus krank/gesund × Testergebnis aufschreiben, Anteil am Ende ablesen.</p>
        <p><b>Beispiel:</b> 1000 Fälle — 10 krank, 9 vom Test erkannt, 99 falsch positiv; 9 von 108 Positiven sind wirklich krank, gekürzt 1/12.</p>
        <p><b>Sonderfall:</b> Bayes ohne Baum: P(A|B) = P(B|A)·P(A) / P(B).</p>`,
    },
    {
      nr: 64, titel: "Natürliche Häufigkeiten", prio: 3,
      gen(stufe) {
        /* P1 (AUFTRAG P1.4): statt Wildwuchs nur noch 6 bis 8 Aufgaben-
           Muster je Stufe. Ein Muster ist ein Prozentsatz aus
           {3 %, 7 %, 0,5 %, 25 %} mit einer kleinen Liste glatter
           Grundzahlen (ganze Tausender wie 3000 oder 45000); so bleiben
           über die drei Stufen wieder mindestens 25 verschiedene Fragen.
           25 % wird als Viertel gerechnet (durch 4), 0,5 % als halbes
           1 %, 3 % und 7 % als Vielfache von 1 %. */
        const muster = stufe <= 1
          ? [[3, [3000, 6000]], [7, [3000, 9000]], [25, [3000, 6000]], [0.5, [3000, 6000]], [3, [9000]], [25, [9000]], [7, [6000]]]
          : stufe === 2
            ? [[3, [12000, 45000]], [7, [12000, 24000]], [25, [12000, 45000]], [0.5, [12000, 45000]], [3, [24000]], [25, [24000]], [7, [45000]]]
            : [[3, [15000, 30000]], [7, [15000, 30000]], [25, [15000, 30000]], [0.5, [15000, 30000]], [3, [60000]], [25, [60000]], [7, [60000]], [0.5, [60000]]];
        const [proz, Ns] = wahle(muster);
        const N = wahle(Ns);
        const antw = Math.round(N * proz / 100);
        const schritte = [];
        if (proz === 25) {
          schritte.push({ text: `25 % — ein Viertel: ${N} durch 4 teilen.`, nr: 64 });
          schritte.push({ text: `${N} / 4 = ${antw}.` });
        } else {
          schritte.push({ text: `Erst 1 % von ${N} bilden: ${N} / 100 = ${N / 100}.`, nr: 64 });
          if (proz === 0.5) {
            schritte.push({ text: `0,5 % ist die Hälfte von 1 %: ${N / 100} / 2 = ${antw}.` });
          } else {
            schritte.push({ text: `${deziFix(proz, 0)} % ist das ${proz}-Fache von 1 %: ${N / 100} × ${proz} = ${antw}.` });
          }
        }
        schritte.push({ text: `Ergebnis: ${antw}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${deziFix(proz, proz < 1 ? 1 : 0)} % von ${N}`,
          antwort: antw,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Absolute Zahlen schlagen Prozentgefühle — Standardargument der Krypto (Fehlerraten, Kollisionen).</p>`,
          schritte,
        };
      },
      html: `<p>Prozente in absolute Fallzahlen übersetzen — Größenordnung statt Bruchteil sehen.</p>
        <p><b>Beispiel:</b> 0,5 % von 45000 = 225.</p>
        <p><b>Sonderfall:</b> Erst 1 % bilden, dann vervielfachen; 25 % als Viertel (durch 4).</p>`,
    },
    {
      nr: 65, titel: "Odds in Wahrscheinlichkeit", prio: 2,
      gen(stufe) {
        const a = ri(1, stufe <= 2 ? 4 : 9), b = ri(1, stufe <= 2 ? 9 : 20);
        const [az, an] = kuerze(a, a + b);
        const suc = a === 1 ? "1 Erfolg steht" : `${a} Erfolge stehen`;
        const opp = b === 1 ? "einem Misserfolg" : `${b} Misserfolgen gegenüber`;
        const schritte = [
          { text: `Odds ${a}:${b} — ${suc} ${opp}.`, nr: 65 },
          { text: `Insgesamt ${a} + ${b} = ${a + b} Fälle — ${a} davon ${a === 1 ? "Erfolg" : "Erfolge"}.` },
        ];
        if (az !== a || an !== a + b) {
          schritte.push({ text: `Gekürzt: ${a}/${a + b} ist ${az}/${an}.` });
        }
        schritte.push({ text: `Ergebnis: ${az}/${an}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Odds ${a}:${b} — Wahrscheinlichkeit als Bruch`,
          antwort: [az, an],
          format: "frac",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Umgekehrt: Wahrscheinlichkeit p ist z/n → Odds z:(n−z).</p>`,
          schritte,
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
        let z = ri(1, 3), n = ri(3, 6);
        [z, n] = kuerze(z, n);
        while (z === n) { z = ri(1, 3); n = ri(3, 6); [z, n] = kuerze(z, n); }
        const k = stufe <= 1 ? ri(2, 3) : ri(3, 4);
        const schritte = [
          { text: `(${z}/${n})^${k} — Zähler und Nenner einzeln potenzieren.`, nr: 66 },
          { text: `${z}^${k} = ${z ** k}, ${n}^${k} = ${n ** k} — der Bruch ${z ** k}/${n ** k}, schon gekürzt.` },
          { text: `Ergebnis: ${z ** k}/${n ** k}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `(${z}/${n})^${k}`,
          antwort: [z ** k, n ** k],
          format: "frac",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Kehrwert-Muster: (1/2)^k ist 1/2^k — die Zweierpotenzen-Tabelle (Technik 126) liefert den Nenner.</p>`,
          schritte,
        };
      },
      html: `<p>(p)^k gilt für Zähler und Nenner einzeln — Unabhängigkeit über k Wiederholungen.</p>
        <p><b>Beispiel:</b> (1/2)^4 = 1/16.</p>
        <p><b>Sonderfall:</b> Zweierpotenz-Nenner direkt ablesen: 2, 4, 8, 16, 32 …</p>`,
    },
    {
      nr: 67, titel: "Mindestens ein Erfolg", prio: 3,
      gen(stufe) {
        let z = ri(1, 3), n = ri(z + 1, 6);
        [z, n] = kuerze(z, n);
        const k = stufe <= 2 ? 2 : 3;
        const gz = n - z;
        const [az, an] = kuerze(n ** k - gz ** k, n ** k);
        const schritte = [
          { text: `Umkehren: „mindestens ein Erfolg“ über das Gegenteil „kein Erfolg“.`, nr: 67 },
          { text: `Kein Erfolg ${(k > 1 ? `in allen ${k} Versuchen` : "")}: ${gz}^${k} = ${gz ** k}, ${n}^${k} = ${n ** k} — der Bruch ${gz ** k}/${n ** k}.` },
          { text: `Gegenwahrscheinlichkeit: ${n ** k} − ${gz ** k} = ${n ** k - gz ** k} — als Bruch ${az}/${an}${(az !== n ** k - gz ** k) ? ", gekürzt" : ""}.` },
          { text: `Ergebnis: ${az}/${an}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Erfolgs-W'keit ${z}/${n}, ${k} unabhängige Versuche — P(mindestens ein Erfolg)?`,
          antwort: [az, an],
          format: "frac",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> „Mindestens eins“ ist fast immer einfacher über das Gegenteil —
            direktes Addieren aller Fälle wird schnell unübersichtlich.</p>`,
          schritte,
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
        const za = Math.round(a * 100), zb = Math.round(b * 100);
        const antw = +(a + b).toFixed(2);
        const schritte = [
          { text: `Union Bound — die Schranke ist die Summe beider Wahrscheinlichkeiten.`, nr: 68 },
          { text: `${za} + ${zb} = ${za + zb} — als Dezimalzahl ${dezi(antw)}.` },
          { text: `Das ist eine OBERGRENZE — die Überlappung wird großzügig doppelt gezählt.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `P(A) = ${dezi(a)}, P(B) = ${dezi(b)} — Union-Bound-Schranke für P(A ∪ B)?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Standard in Sicherheitsbeweisen: viele Angriffswege abschätzen,
            ohne Überlappungen genau zu kennen (Technik 246).</p>`,
          schritte,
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
        /* P1 (AUFTRAG P1.5): auf „schwer" war 1853 × 26 zu groß. Jetzt
           entweder glatte Grundzahl (Hunderter wie 1200, 1500, 2400 —
           der Weg teilt erst durch 100 und multipliziert klein) oder
           einstellige Erfolgswahrscheinlichkeit (0,01 bis 0,09).
           N3 (AUFTRAG 212): das Produkt zerlegen, damit es im Kopf geht —
           Zehneranteil plus Einerrest des ungerundeten Faktors; ist der
           kleine Faktor ein Zehnfaches, erst darauf, dann ×10. */
        let n, p;
        if (stufe <= 2) {
          n = ri(10, 200);
          p = +(ri(1, 30) / 100).toFixed(2);
        } else if (Math.random() < 0.5) {
          n = 100 * wahle([12, 15, 18, 24, 30, 36, 45]);
          p = +(ri(1, 30) / 100).toFixed(2);
        } else {
          n = ri(201, 2000);
          p = +(ri(1, 9) / 100).toFixed(2);
        }
        const pz = Math.round(p * 100);
        const antw = +(n * p).toFixed(2);
        let zerlegt;
        if (n > 200 && n % 100 === 0) {
          zerlegt = `${n} / 100 = ${n / 100}, dann ${n / 100} × ${pz} = ${(n / 100) * pz}`;
        } else if (pz >= 10 && pz % 10 !== 0) {
          const a = Math.floor(pz / 10) * 10, b = pz - a;
          zerlegt = `${n} × ${pz} = ${n} × ${a} + ${n} × ${b} = ${n * a} + ${n * b} = ${n * pz}`;
        } else if (pz >= 10) {
          /* P1-Prüfer: bei pz = 10 ist „× 1 × 10" eine leere Umformung —
             dann direkt rechnen. */
          zerlegt = pz === 10
            ? `${n} × 10 = ${n * pz}`
            : `${n} × ${pz} = ${n} × ${pz / 10} × 10 = ${n * (pz / 10)} × 10 = ${n * pz}`;
        } else if (n % 10 !== 0 && pz !== 1) {
          const a = Math.floor(n / 10) * 10, b = n - a;
          zerlegt = `${n} × ${pz} = ${a} × ${pz} + ${b} × ${pz} = ${a * pz} + ${b * pz} = ${n * pz}`;
        } else {
          zerlegt = `${n} × ${pz} = ${n * pz}`;
        }
        const glatt = n > 200 && n % 100 === 0;
        const schritte = [
          { text: `Erfolgsw'keit ${pz}/100, ${n} Versuche — Erwartungswert: Versuche mal Wahrscheinlichkeit.`, nr: 69 },
          ...(glatt
            ? [{ text: `${zerlegt} — das sind ${dezi(antw)} Erfolge im Mittel.` }]
            : [{ text: `${zerlegt} — durch 100 ergibt das ${dezi(antw)} Erfolge im Mittel.` }]),
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} Versuche, Erfolgsw'keit ${dezi(p)} — erwartete Anzahl Erfolge?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Der Erwartungswert darf „gebrochene Fälle“ sein —
            2,5 Erfolge heißt: im Schnitt zwei- bis dreimal.</p>`,
          schritte,
        };
      },
      html: `<p>Erwartungswert = n · p.</p>
        <p><b>Beispiel:</b> 150 × 0,03 = 4,5.</p>
        <p><b>Sonderfall:</b> Für Angriffe: q Versuche × Erfolgswahrscheinlichkeit = erwartete Erfolge (Technik 246).</p>`,
    },
    {
      nr: 70, titel: "Geometrische Wartezeit", prio: 3,
      gen(stufe) {
        /* N5 (AUFTRAG 227): mehr als 4 Aufgaben — p steht abwechselnd
           als Bruch 1/n und als Dezimalzahl in der frage, auf „schwer"
           auch 3/20. */
        const [bruch, dez] = stufe <= 2
          ? wahle([["1/2", "0,5"], ["1/4", "0,25"], ["1/5", "0,2"], ["1/10", "0,1"]])
          : wahle([["1/20", "0,05"], ["1/25", "0,04"], ["1/50", "0,02"], ["3/20", "0,15"]]);
        const p = +dez.replace(",", ".");
        /* N5-Nachtrag: auf 2 Nachkommastellen runden — bei 3/20 (0,15) ergibt
           1 Nachkommastelle 6,7 und die unabhängige Nachrechnung (6,667)
           springt darüber hinaus. Alle anderen p geben ganze oder exakte
           Werte, die Rundung greift nur bei 0,15. */
        const antw = +(1 / p).toFixed(2);
        const alsBruch = Math.random() < 0.5;
        const schritte = [
          { text: `Merksatz: erwartete Wartezeit ist Eins durch p.`, nr: 70 },
          ...(alsBruch ? [{ text: `${bruch} = ${dez} — als Dezimalzahl.` }] : []),
          ...(antw !== 1 / p
            ? [{ text: `Eins durch ${dez} — beide × 100: 100 / ${Math.round(p * 100)} ≈ ${dezi(antw)} Versuche (auf 2 Nachkommastellen gerundet).` }]
            : [{ text: `Eins durch ${dez} — das sind im Mittel ${dezi(antw)} Versuche.` }]),
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: alsBruch
            ? `Erfolgs-W'keit ${bruch} pro Versuch — erwartete Wartezeit bis zum ersten Erfolg?`
            : `Erfolgs-W'keit ${dez} pro Versuch — erwartete Wartezeit bis zum ersten Erfolg?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> 50 % Erfolg → 2 Versuche; 1 % → 100. Merksatz: „Eins durch p.“</p>`,
          schritte,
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
        const pz = Math.round(p * 1000);
        const n = ri(2, Math.floor(0.1 / p));
        const antw = +(n * p).toFixed(3);
        const schritte = [
          { text: `Kleines p — Näherung: n mal p statt exakt zu potenzieren.`, nr: 71 },
          { text: `${dezi(p)} ist ${pz}/1000 — ${n} × ${pz} = ${n * pz}, also ${n * pz}/1000.` },
          { text: `${n * pz}/1000 = ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `1 − (1 − ${dezi(p)})^${n} ≈ ? (Näherung für kleine p)`,
          antwort: antw,
          format: "dec",
          toleranz: 0.005,
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Binomial-Approximation: nur gültig, solange np klein —
            sonst wird (1−p)^n deutlich kleiner als 1.</p>`,
          schritte,
        };
      },
      html: `<p>1 − (1−p)^n ≈ n·p für np ≪ 1 — „Seltene Ereignisse einfach zählen“.</p>
        <p><b>Beispiel:</b> 1 − 0,99^5 ≈ 5 × 0,01 = 0,05.</p>
        <p><b>Sonderfall:</b> Grenze der Näherung: bei np ≈ 0,1 wird der Fehler ~0,5 % — danach Birthday-Bound denken.</p>`,
    },
    {
      nr: 72, titel: "Birthday Bound", prio: 3,
      gen(stufe) {
        /* N3 (AUFTRAG 210): nur Zweierpotenzen — q = 2^m Zufallswerte aus
           2^b Werten, Paare ungefähr q²/2 = 2^(2m−1), Wahrscheinlichkeit
           ungefähr 2^(2m−1)/2^b = 1/2^d. P1 (AUFTRAG P1.6): nur ab 1/8
           fragen, also 3 ≤ d = b − 2m + 1 ≤ 10 (Bruch zwischen 1/8 und
           1/1024) — bei 1/2 oder 1/4 ist die Näherung schlecht. Gefragt
           wird d oder der Bruch 1/2^d. Alles bleibt im Kopf: m + m,
           halbieren zieht 1 ab, b − (2m − 1), 2^d bis 1024. „leicht" mit
           kleinen Bitzahlen, 23 Personen/365 Tage bleibt Beispiel in der
           Erklärung. */
        /* P1-Prüfer: m ≥ 4 (q ≥ 16) — bei q = 4 zählt q²/2 = 8 Paare, wo
           nur 6 existieren (+34 %); ab q = 16 liegt die Überschätzung
           bei höchstens +7 %, auf S1 deshalb Bitzahlen ab 10. */
        /* TN2: Bandierung je Stufe — vorher zog jede Stufe dieselben
           d-Werte (Bruch-Feinheit), die Texte waren gleich lang → flach.
           Jetzt: sg1 grobe Brüche (1/8..1/32) mit kleinem q (m 4–6),
           sg3 feine Brüche (1/128..1/1024) mit großem q (m 10–16);
           b = d + 2m − 1 passt sich an. P1.6 bleibt: d ≥ 3, m ≥ 4. */
        const m = stufe <= 1 ? ri(4, 6) : stufe === 2 ? ri(6, 10) : ri(10, 16);
        const d = stufe <= 1 ? ri(3, 5) : stufe === 2 ? ri(5, 7) : ri(7, 10);
        const b = d + 2 * m - 1;
        const alsBruch = Math.random() < 0.5;
        const schritte = [
          { text: `2^${m} Zufallswerte (q) — Paare statt Versuche zählen.`, nr: 72 },
          { text: `Exponent der Paare: ${m} + ${m} = ${2 * m} — halbieren zieht 1 ab: ${2 * m - 1}, also 2^${2 * m - 1} Paare.` },
          { text: `Bei ${b} Bit gibt es 2^${b} mögliche Werte — die Wahrscheinlichkeit liegt ungefähr bei 2^${2 * m - 1} von 2^${b}.` },
          { text: `Der Nenner-Exponent: ${b} − ${2 * m - 1} = ${d} — die Wahrscheinlichkeit liegt bei 1/2^${d}.` },
          ...(alsBruch ? [{ text: `1/2^${d} = 1/${2 ** d} — als Bruch.` }] : []),
          { text: `Ergebnis: ${alsBruch ? `1/${2 ** d}` : d}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: alsBruch
            ? `q = 2^${m} Zufallswerte aus ${b} Bit — Kollisionswahrscheinlichkeit ungefähr? (als Bruch 1/x)`
            : `q = 2^${m} Zufallswerte aus ${b} Bit — die Kollisionswahrscheinlichkeit liegt ungefähr bei 1/2^d. Wie groß ist d?`,
          antwort: alsBruch ? [1, 2 ** d] : d,
          format: alsBruch ? "frac" : "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Hinweis:</b> Die Paare-Näherung ist nur für kleine Wahrscheinlichkeiten gut — ab etwa 1/8 abwärts. Bei 1/2 oder 1/4 weicht sie deutlich ab.</p>
            <p><b>Sonderfall:</b> Faustregel: bei ≈ 2^(b/2) Ziehungen wird die Kollision wahrscheinlich (Technik 247).</p>`,
          schritte,
        };
      },
      html: `<p>Kollisionen: P ≈ q(q−1)/(2N) — Paare, nicht Versuche, zählen.</p>
        <p><b>Hinweis:</b> Die Näherung ist nur für kleine Wahrscheinlichkeiten gut — ab etwa 1/8 abwärts; bei 1/2 oder 1/4 weicht sie deutlich ab.</p>
        <p><b>Beispiel:</b> q = 2^4 Werte aus 8 Bit: 4 + 4 = 8, halbiert 7 — P ungefähr 1/2^7 = 1/128.</p>
        <p><b>Sonderfall:</b> 23 Personen in einem Raum — zwei mit gleichem Geburtstag liegen schon über 50 %.
        Bei q ≈ √(2N) liegt P bei ~50 % — deshalb Halbe-Bit-Regel für Hash-Kollisionen.</p>`,
    },
    {
      nr: 73, titel: "Sicherheitsvorteil", prio: 3,
      gen(stufe) {
        const plus = ri(1, stufe <= 2 ? 9 : 40);
        const antw = +(plus / 100).toFixed(2);
        const schritte = [
          { text: `Raten läge bei 50 % — der Angreifer trifft ${50 + plus} %.`, nr: 73 },
          { text: `${50 + plus} − 50 = ${plus} ${plus === 1 ? "Prozentpunkt" : "Prozentpunkte"} — als Anteil ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Angreifer trifft mit ${50 + plus} %, Raten gäbe 50 % — Vorteil?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Definitionssache: absolut (Punkte) oder relativ —
            hier Punkte. In Beweisen meist Adv ist |2P − 1| oder P − 1/2.</p>`,
          schritte,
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
        const pa100 = Math.round(pa * 100);
        const pba10 = Math.round(pba * 10);
        const pbna10 = Math.round(pbna * 10);
        const antw = +(pa * pba + (1 - pa) * pbna).toFixed(3);
        const schritte = [
          { text: `Zwei Wege zu B: über A und über das Gegenteil von A.`, nr: 74 },
          { text: `Weg über A: ${pa100} von 100, mal ${pba10} von 10 — ergibt ${pa100 * pba10} von 1000.` },
          { text: `Weg über das Gegenteil: ${100 - pa100} von 100, mal ${pbna10} von 10 — ergibt ${(100 - pa100) * pbna10} von 1000.` },
          { text: `Summe: ${pa100 * pba10} + ${(100 - pa100) * pbna10} = ${pa100 * pba10 + (100 - pa100) * pbna10} — ${pa100 * pba10 + (100 - pa100) * pbna10}/1000 = ${dezi(antw)}.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `P(A) = ${dezi(pa)}, P(B|A) = ${dezi(pba)}, P(B|¬A) = ${dezi(pbna)} — P(B)?`,
          antwort: antw,
          format: "dec",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Genau der Nenner im Bayes-Satz (Technik 63) —
            dort steht dieselbe Summe unter dem Bruch.</p>`,
          schritte,
        };
      },
      html: `<p>P(B) = P(B|A)·P(A) + P(B|¬A)·P(¬A) — alle Pfade nach B gewichtet summieren.</p>
        <p><b>Beispiel:</b> 0,3·0,9 + 0,7·0,1 = 0,34.</p>
        <p><b>Sonderfall:</b> Mit mehreren A_i: Summe über alle — wichtig für vollständige Fallunterscheidungen in Beweisen.</p>`,
    },
  ],
});
