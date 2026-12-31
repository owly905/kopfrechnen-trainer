"use strict";

/* Kategorie 1: Addition und Subtraktion (Techniken 1–14 aus Kopfrechnen_Kryptographie.md) */

/* ---------- Schritte für Station 1 (Etappe 2) ----------
   Jeder Schritt nennt genau eine kleine Rechnung mit Zwischenergebnis.
   Die Helfer schrittUebertragAdd / schrittLehnSub (helpers.js) schreiben
   Überträge und geliehene Zehner mit Stellennamen aus. Gleichungen
   verketten nur EINEN Operatortyp, damit der Test sie unabhängig
   nachrechnen kann. nr nennt die Technik, die der Schritt benutzt —
   nur frühere Lernpfad-Techniken oder die eigene. */

KRYPTO_KATS.push({
  id: "k01",
  titel: "1. Addition und Subtraktion",
  techniken: [
    {
      nr: 1, titel: "Addition durch Ausgleich", prio: 3,
      gen(stufe, fein) {
        /* TN2.1: keine feste Leiter mehr — je Feinstufe 1..9 ein
           Zahlenbereich nach dem Vorbild (9+6 · 19+5 · 29+34 · 58+57 ·
           99+64 · 59+542 · 398+75 · 297+468 · 689+578). Ohne fein kommt
           fein zufällig aus dem Stufen-Drittel, damit die Drittel-
           Sortierung der Ziehung die Feinstufen trennt. */
        const f = fein >= 1 && fein <= 9 ? fein
          : stufe <= 1 ? ri(1, 3) : stufe <= 2 ? ri(4, 6) : ri(7, 9);
        let a;
        if (f === 1) a = ri(6, 9);
        else if (f === 2) a = ri(1, 2) * 10 + ri(6, 9);
        else if (f === 3) a = ri(2, 3) * 10 + ri(6, 9);
        else if (f === 4) a = ri(4, 5) * 10 + ri(6, 9);
        else if (f === 5) a = ri(6, 9) * 10 + ri(6, 9);
        else if (f === 6) a = ri(3, 7) * 10 + ri(6, 9);
        else if (f === 7) a = ri(1, 3) * 100 + ri(0, 9) * 10 + ri(6, 9);
        else if (f === 8) a = ri(2, 3) * 100 + ri(0, 9) * 10 + ri(6, 9);
        else a = ri(4, 6) * 100 + ri(0, 9) * 10 + ri(6, 9);
        /* Passung: es fehlen nur d = 10 − a%10 ∈ 1..4, und a liegt näher
           an der runden Zahl als b — sonst wäre b die zu füllende Zahl
           (b glatt ausgeschlossen, Abstand 0). */
        const d = 10 - a % 10;
        const bMin = f <= 2 ? 3 : f === 7 ? 21 : f === 9 ? 411 : 11;
        const bMax = f <= 2 ? 9 : f === 3 ? 49 : f === 4 ? 69 : f === 5 ? 89
          : f === 7 ? 89 : f === 9 ? 689 : 889;
        let b;
        /* Prüfer-Fund: ohne Zehnerübergang in der direkten Summe ist
           direktes Rechnen leichter als der Ausgleich — 16+3 oder
           46+811 braucht die Technik nicht. Also nur Aufgaben, deren
           direkte Addition einen Übergang hat. */
        do { b = ri(bMin, bMax); } while ((10 - b % 10) % 10 < d || a % 10 + b % 10 < 10);
        const runder = a + d;
        const gross = runder + b;
        return {
          frage: `${a} + ${b}`,
          antwort: a + b,
          format: "int",
          weg: `${a} + ${b} = ${runder} + ${b} − ${d} = ${gross} − ${d} = ${a + b}`,
          html: `<p>Die ${a} liegt ${d} unter der runden ${runder}: Gib ihr kurz ${d} dazu
            (${a} → ${runder}), rechne ${runder} + ${b} = ${gross} und nimm die ${d} am Ende wieder weg.</p>
            <p><b>Warum:</b> Runde Zwischenwerte sind im Kopf viel leichter zu halten —
            der Ausgleich ist nur Buchhaltung mit ±${d}.</p>`,
          schritte: [
            { text: `${a} ist nah an ${runder}. Es fehlen ${d}.`, nr: 1 },
            schrittUebertragAdd({ text: `${runder} + ${b} = ${gross}` }, runder, b),
            schrittLehnSub({ text: `${d} waren zu viel: ${gross} − ${d} = ${a + b}` }, gross, d),
            { text: `Ergebnis: ${a + b}` },
          ],
        };
      },
      html: `<p>Einen Summanden zur nächsten runden Zahl auffüllen, den Betrag am Ende abziehen.</p>
        <p><b>Beispiel:</b> 197 + 48 = 200 + 48 − 3 = 245.</p>
        <p><b>Sonderfall:</b> Funktioniert in beide Richtungen — bei 203 + 48 rechnest du
        200 + 48 + 3. Immer dorthin ausgleichen, wo die nächste runde Zahl näher ist.</p>`,
    },
    {
      nr: 2, titel: "Subtraktion durch Ausgleich", prio: 3,
      gen(stufe) {
        if (stufe >= 3) {
          const a = ri(110, 999);
          const z = ri(1, 9) * 10, d = ri(1, 9);
          const b = z - d / 10;                 // z. B. 70 − 0,3 = 69,7
          return {
            frage: `${a} − ${dezi(b)}`,
            antwort: +(a - b).toFixed(1),
            format: "dec",
            weg: `${a} − ${dezi(b)} = ${a} − ${z} + ${dezi(d / 10)} = ${a - z} + ${dezi(d / 10)} = ${deziFix(a - b, 1)}`,
            html: `<p>Zieh zuerst die runde ${z} ab (das ist leicht: ${a} − ${z} = ${a - z}),
              dann gib die zu viel abgezogene ${dezi(d / 10)} zurück:
              ${a - z} + ${dezi(d / 10)} = ${deziFix(a - b, 1)}.</p>
              <p><b>Warum:</b> Statt „krummer“ Subtrahender lieber eine runde Zahl abziehen
              und den Unterschied korrigieren.</p>`,
            schritte: [
              { text: `${dezi(b)} ist nah an ${z}. Rechne mit ${z}.`, nr: 2 },
              schrittLehnSub({ text: `${a} − ${z} = ${a - z}` }, a, z),
              { text: `${dezi(d / 10)} zurückgeben: ${a - z} + ${dezi(d / 10)} = ${deziFix(a - b, 1)}` },
              { text: `Ergebnis: ${deziFix(a - b, 1)}` },
            ],
          };
        }
        /* Passung: Subtrahend b liegt d ≤ 4 unter der runden Zahl; a über
           der runden Zahl, damit a − rund (Zwischenschritt) und a − b
           (Ergebnis) nie negativ sind — negative Zahlen kommen erst mit
           Technik 12. */
        const d = ri(1, 4);
        const rund = ri(2, 9) * 10;
        const b = rund - d;                     // z. B. 68 = 70 − 2
        const a = stufe <= 1 ? ri(rund + 1, 99) : ri(rund + 1, 999);
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a} − ${rund} + ${d} = ${a - rund} + ${d} = ${a - b}`,
          html: `<p>Die ${b} liegt ${d} unter der runden ${rund}: Zieh stattdessen ${rund} ab
            (${a} − ${rund} = ${a - rund}) und gib die ${d} zurück: ${a - rund} + ${d} = ${a - b}.</p>
            <p><b>Warum:</b> Subtrahieren von runden Zahlen ist schnell — der Ausgleich ist einfache Addition.</p>`,
          schritte: [
            { text: `${b} ist nah an ${rund}. Rechne mit ${rund} — das ist ${d} zu viel.`, nr: 2 },
            schrittLehnSub({ text: `${a} − ${rund} = ${a - rund}` }, a, rund),
            schrittUebertragAdd({ text: `${d} zurückgeben: ${a - rund} + ${d} = ${a - b}` }, a - rund, d),
            { text: `Ergebnis: ${a - b}` },
          ],
        };
      },
      html: `<p>Den Subtrahenden zur nächsten runden Zahl aufrunden, den Unterschied wieder dazugeben.</p>
        <p><b>Beispiel:</b> 95 − 69 = 95 − 70 + 1 = 26.</p>
        <p><b>Sonderfall:</b> Bei Kommazahlen wie 68,7 runde auf 70 und gib 1,3 zurück —
        Dezimalstellen verrutschen nicht, wenn du die Korrektur separat addierst.</p>`,
    },
    {
      nr: 3, titel: "Stellenweise Addition", prio: 3,
      gen(stufe) {
        const z = stufe === 1 ? 2 : 3;         // Stellen
        const a = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        /* b zerlegen — ist b ein einzelner runder Block (z. B. 70), zerlege
           stattdessen a: 79 + 70 wäre sonst EIN Schritt mit großem Übertrag,
           so wird es 70 + 70 = 140, dann 140 + 9 = 149. */
        const bloecke = (x) => [Math.floor(x / 100) * 100, Math.floor(x / 10) % 10 * 10, x % 10]
          .filter((v) => v > 0);
        let b;
        do { b = ri(10 ** (z - 1) + 1, 10 ** z - 1); }
        while (bloecke(b).length === 1 && bloecke(a).length === 1);   /* 40 + 50 vermeiden */
        const teileB = bloecke(b), teileA = bloecke(a);
        const nutzeA = teileB.length === 1 && teileA.length > 1;
        const teile = nutzeA ? teileA : teileB;
        const basis = nutzeA ? b : a;
        const schritte = [];
        if (teile.length > 1) schritte.push({ text: `${nutzeA ? a : b} zerlegen: ${teile.join(" + ")}.`, nr: 3 });
        let aktuell = basis;
        teile.forEach((teil) => {
          schritte.push(schrittUebertragAdd({ text: `${aktuell} + ${teil} = ${aktuell + teil}` }, aktuell, teil));
          aktuell += teil;
        });
        schritte.push({ text: `Ergebnis: ${a + b}` });
        const kette = `${basis} + ${teile[0]} = ${basis + teile[0]}` +
          teile.slice(1).map((t, i) => `, + ${t} = ${basis + teile.slice(0, i + 2).reduce((x, y) => x + y, 0)}`).join("");
        return {
          frage: `${a} + ${b}`,
          antwort: a + b,
          format: "int",
          weg: `${a} + ${b} = ${basis} + ${teile.join(" + ")} = ${a + b}` +
            (teile.length > 1 ? ` — schrittweise: ${kette}` : ""),
          html: nutzeA
            ? `<p>${a} zerlegen in ${teile.join(" + ")} und stufenweise zu ${b} addieren: ${kette}.</p>
            <p><b>Warum:</b> Stelle für Stelle bleibt der Zwischenwert klein —
            nichts muss gleichzeitig im Kopf gehalten werden.</p>`
            : `<p>Zerlege ${b} in ${teile.join(" + ")} und addiere von links nach rechts: ${kette}.</p>
            <p><b>Warum:</b> Stelle für Stelle bleibt der Zwischenwert klein —
            nichts muss gleichzeitig im Kopf gehalten werden.</p>`,
          schritte,
        };
      },
      html: `<p>Die zweite Zahl in Hunderter, Zehner und Einer zerlegen und stufenweise addieren.</p>
        <p><b>Beispiel:</b> 347 + 126 = 347 + 100 + 20 + 6 = 473.</p>
        <p><b>Sonderfall:</b> Bei Überträgen erst den größten Block addieren — der Rest passt dann fast immer ohne Übertrag.</p>`,
    },
    {
      nr: 4, titel: "Stellenweise Subtraktion", prio: 3,
      gen(stufe) {
        const z = stufe === 1 ? 2 : 3;
        let a = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        let b = ri(10 ** (z - 1), a - 1);
        const h = Math.floor(b / 100) * 100, z0 = Math.floor(b / 10) % 10 * 10, e = b % 10;
        const teile = [h, z0, e].filter((x) => x > 0);
        const schritte = [];
        if (teile.length > 1) schritte.push({ text: `${b} zerlegen: ${teile.join(" + ")}.`, nr: 4 });
        let aktuell = a;
        teile.forEach((teil) => {
          schritte.push(schrittLehnSub({ text: `${aktuell} − ${teil} = ${aktuell - teil}` }, aktuell, teil));
          aktuell -= teil;
        });
        schritte.push({ text: `Ergebnis: ${a - b}` });
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a} − ${teile.join(" − ")} = ${a - b}`,
          html: `<p>Zerlege ${b} in ${teile.join(" − ")} und zieh stufenweise ab:
            ${teile.map((t, i) => `${a - teile.slice(0, i + 1).reduce((x, y) => x + y, 0)}`).join(" → ")}</p>
            <p><b>Sonderfall:</b> Wenn ein Schritt die Einer „durchbricht“ (z. B. 4 − 6),
            zuerst die Zehner abziehen und die Einer zuletzt.</p>`,
          schritte,
        };
      },
      html: `<p>Die zweite Zahl blockweise abziehen: erst Hunderter, dann Zehner, dann Einer.</p>
        <p><b>Beispiel:</b> 347 − 126 = 347 − 100 − 20 − 6 = 221.</p>
        <p><b>Sonderfall:</b> Bei „krummen“ Einerzügen hilft Technik 11 (konstante Differenz) zusätzlich.</p>`,
    },
    {
      nr: 5, titel: "Ergänzung zur nächsten Zehnerzahl", prio: 3,
      gen(stufe) {
        /* Passung: a nicht glatt — bei 40 + ? = 100 wäre der erste
           Ergänzungs-Sprung 0 und der Weg degeneriert (40 + 60 = 100 sieht
           man direkt, braucht die Technik nicht). */
        let a;
        do {
          /* T1.5: Stufe 7–9 wirklich schwerer — Ziel ist die nächste 1000
             (bis zu 3 Ergänzungs-Sprünge, Zahlen vierstellig). */
          a = stufe <= 1 ? ri(11, 89) : stufe === 2 ? ri(101, 899) : ri(1011, 9989);
        } while (a % 10 === 0);
        const ziel = stufe <= 1 ? 100
          : stufe === 2 ? 1000
            : Math.ceil(a / 1000) * 1000;
        const schritte = [{ text: `Gesucht: was fehlt von ${a} bis ${ziel}?`, nr: 5 }];
        const f = (10 - (a % 10)) % 10;         /* Sprung zum nächsten Zehner */
        let aktuell = a;
        schritte.push(schrittUebertragAdd({ text: `${a} + ${f} = ${a + f}` }, a, f));
        aktuell += f;
        const sprung = (100 - (aktuell % 100)) % 100;   /* Sprung zum nächsten Hunderter */
        if (sprung) {
          schritte.push(schrittUebertragAdd({ text: `${aktuell} + ${sprung} = ${aktuell + sprung}` }, aktuell, sprung));
          aktuell += sprung;
        }
        const rest = ziel - aktuell;            /* Rest ist ein Vielfaches von 100 */
        if (rest > 0) {
          schritte.push(schrittUebertragAdd({ text: `${aktuell} + ${rest} = ${ziel}` }, aktuell, rest));
        }
        schritte.push({ text: `Ergebnis: ${ziel - a}` });
        return {
          frage: `${a} + ? = ${ziel}`,
          antwort: ziel - a,
          format: "int",
          weg: `${a} → ${Math.ceil(a / 10) * 10} → … → ${ziel}: Ergänzung ist ${ziel - a}`,
          html: `<p>Gefragt ist die Differenz ${ziel} − ${a} = ${ziel - a}.
            Schneller Weg: erst auf den nächsten Zehner (${Math.ceil(a / 10) * 10}, also ${10 - (a % 10)} dazugeben),
            dann in Hunderter-Schritten bis ${ziel} — hier insgesamt ${ziel - a}.</p>
            <p><b>Warum:</b> Ergänzen („was fehlt?“) ist im Kopf oft schneller als Abziehen.</p>`,
          schritte,
        };
      },
      html: `<p>Was fehlt bis zur nächsten runden Zahl? Ergänzen statt abziehen.</p>
        <p><b>Beispiel:</b> 87 + 13 = 100.</p>
        <p><b>Sonderfall:</b> Die Ergänzung zur Zehner-/Hunderterpotenz brauchst du überall:
        Zehnerkomplement (Technik 9), Bruch-Ergänzung zu 1 (Technik 10), Überschlags-Kontrollen.</p>`,
    },
    {
      nr: 6, titel: "Ergänzung durch Hochzählen", prio: 3,
      gen(stufe) {
        /* Erst zum Zehner, dann zum Hunderter, dann der Rest — kein
           krummer Sprung wie „850 + 24 = 874“ (früher Stufe 3).
           TN3: Stufe 1 zweistellig — von b nur zum nächsten Zehner
           hochzählen und ein Rest bis 9 (höchstens ein Zehnerüber-
           gang, 4 Schritte); der Hunderter-Sprung kommt erst ab 2. */
        if (stufe <= 1) {
          let b1;
          do { b1 = ri(11, 79); } while (b1 % 10 < 5);
          const f1 = 10 - (b1 % 10);              // zum nächsten Zehner
          const start1 = b1 + f1;
          const rest1 = ri(1, 9);
          const a1 = start1 + rest1;
          const diff1 = a1 - b1;
          return {
            frage: `${a1} − ${b1}`,
            antwort: diff1,
            format: "int",
            weg: `${b1} + ${f1} = ${start1}, + ${rest1} = ${a1} → Differenz ${diff1}`,
            html: `<p>Zähl von ${b1} hoch: +${f1} bringt dich auf ${start1} (glatter Zehner),
              +${rest1} auf ${a1}. Die Differenz ist ${f1} + ${rest1} = ${diff1}.</p>
              <p><b>Warum:</b> Hochzählen in runden Schritten vermeidet das Abziehen mit Übertrag.</p>`,
            schritte: [
              { text: `${b1} + ${f1} = ${start1} (nächster Zehner, von ${b1} hochgezählt)`, nr: 6 },
              schrittUebertragAdd({ text: `${start1} + ${rest1} = ${a1}` }, start1, rest1),
              { text: `Zusammen: ${f1} + ${rest1} = ${diff1}` },
              { text: `Ergebnis: ${diff1}` },
            ],
          };
        }
        let b;
        do { b = stufe <= 2 ? ri(11, 89) : ri(101, 899); } while (b % 10 === 0);
        const f = 10 - (b % 10);                 // zum nächsten Zehner
        const start = b + f;
        const hundert = (100 - (start % 100)) % 100;   // zum nächsten Hunderter
        const rest = stufe === 3 ? ri(1, 9) * 10 : ri(1, 9);
        const a = start + hundert + rest;
        const summe = [f, hundert, rest].filter((v) => v > 0);
        const schritte = [
          { text: `${b} + ${f} = ${start} (nächster Zehner, von ${b} hochgezählt)`, nr: 6 },
        ];
        let aktuell = start;
        const hops = [`${b} + ${f} = ${start}`];
        if (hundert) {
          schritte.push(schrittUebertragAdd({ text: `${aktuell} + ${hundert} = ${aktuell + hundert}` }, aktuell, hundert));
          hops.push(`+ ${hundert} = ${aktuell + hundert}`);
          aktuell += hundert;
        }
        schritte.push(schrittUebertragAdd({ text: `${aktuell} + ${rest} = ${aktuell + rest}` }, aktuell, rest));
        hops.push(`+ ${rest} = ${aktuell + rest}`);
        schritte.push({ text: `Zusammen: ${summe.join(" + ")} = ${f + hundert + rest}` });
        schritte.push({ text: `Ergebnis: ${a - b}` });
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${hops.join(", ")} → Differenz ${f + hundert + rest}`,
          html: `<p>Zähl von ${b} hoch: +${f} bringt dich auf ${start} (glatter Zehner)` +
            (hundert ? `, +${hundert} auf ${start + hundert} (glatter Hunderter)` : "") +
            `, +${rest} auf ${a}.
            Die Differenz ist ${summe.join(" + ")} = ${f + hundert + rest}.</p>
            <p><b>Warum:</b> Hochzählen in runden Schritten vermeidet das Abziehen mit Übertrag.</p>`,
          schritte,
        };
      },
      html: `<p>Vom Subtrahenden in bequemen Schritten zum Minuenden hochzählen — die Schritte ergeben die Differenz.</p>
        <p><b>Beispiel:</b> 103 − 87 = 3 + 10 + 3 = 16 (87 → 90 → 100 → 103).</p>
        <p><b>Sonderfall:</b> Gleiche Idee wie „Wechselgeld“ — immer auf glatte Zwischenwerte springen.</p>`,
    },
    {
      nr: 7, titel: "Geschicktes Gruppieren", prio: 3,
      gen(stufe) {
        const s = stufe <= 1 ? 100 : stufe === 2 ? ri(1, 2) * 100 : ri(3, 10) * 100;
        const a = ri(2, s / 10 - 1) * 10 + ri(1, 9);
        const c = s - a;
        const b = ri(11, 89);
        return {
          frage: mischen([a, b, c]).join(" + "),
          antwort: s + b,
          format: "int",
          weg: `${a} + ${c} = ${s}, dazu ${b} → ${s} + ${b} = ${s + b}`,
          html: `<p>Such das Paar, das zusammen ${s} ergibt: ${a} + ${c} = ${s}.
            Dann nur noch ${s} + ${b} = ${s + b}.</p>
            <p><b>Warum:</b> Die Reihenfolge der Addition ist frei (Kommutativ- und Assoziativgesetz) —
            nutze sie, um zuerst runde Werte zu bilden.</p>`,
          schritte: [
            { text: `Paar suchen: ${a} + ${c} = ${s}.`, nr: 7 },
            schrittUebertragAdd({ text: `${s} + ${b} = ${s + b}` }, s, b),
            { text: `Ergebnis: ${s + b}` },
          ],
        };
      },
      html: `<p>Bei Summen zuerst Paare suchen, die zusammen einen runden Wert ergeben.</p>
        <p><b>Beispiel:</b> 37 + 68 + 63 = 100 + 68 = 168.</p>
        <p><b>Sonderfall:</b> Enden zwei Zahlen auf dieselbe Ziffer-Kombination (37/63, 45/55),
        ergänzen sie sich oft zu 100 oder 1000.</p>`,
    },
    {
      nr: 8, titel: "Neunerkomplement", prio: 2,
      gen(stufe) {
        const k = stufe <= 1 ? 2 : stufe === 2 ? 3 : 4;
        const n = 10 ** k - 1;
        const b = ri(10 ** (k - 1), n - 1);
        const ziffern = String(b).split("").map(Number);
        const stellenNamen = ["Einer", "Zehner", "Hunderter", "Tausender"];
        const schritte = [{ text: `Jede Ziffer von 9 abziehen:`, nr: 8 }];
        ziffern.forEach((z, i) => {
          schritte.push({ text: `${stellenNamen[k - 1 - i]}: 9 − ${z} = ${9 - z}` });
        });
        schritte.push({ text: `Ergebnis: ${n - b}` });
        return {
          frage: `${n} − ${b}`,
          antwort: n - b,
          format: "int",
          weg: `Ziffern von ${b} von 9 abziehen: ${n} − ${b} = ${n - b}`,
          html: `<p>Bei ${n} − ${b} ziehst du jede Ziffer einzeln von 9 ab:
            ${String(b).split("").map((z) => `9−${z}=${9 - z}`).join(", ")} — Ergebnis ${n - b}, ganz ohne Übertrag.</p>
            <p><b>Warum:</b> 9 minus eine Ziffer erzeugt nie einen Übertrag — deshalb funktioniert das Ziffer für Ziffer.</p>`,
          schritte,
        };
      },
      html: `<p>Zahl aus lauter Neunen minus eine kleinere Zahl: jede Ziffer einzeln von 9 abziehen.</p>
        <p><b>Beispiel:</b> 999 − 372 = 627 (9−3=6, 9−7=2, 9−2=7).</p>
        <p><b>Sonderfall:</b> Führende Nullen im Ergebnis möglich (999 − 998 = 001 = 1).</p>`,
    },
    {
      nr: 9, titel: "Zehnerkomplement", prio: 3,
      gen(stufe) {
        const k = stufe <= 1 ? 2 : stufe === 2 ? 3 : 4;
        const n = 10 ** k;
        let b;
        do { b = ri(10 ** (k - 1), n - 1); } while (b % 10 === 0);
        const stellenNamen = ["Einer", "Zehner", "Hunderter", "Tausender"];
        const ziffern = String(b).split("").map(Number);
        const nk = n - 1 - b;
        /* b endet nicht auf 0 — glatte Subtrahenden wie bei 1000 − 900
           brauchen die Technik nicht. Bekannte Technik (8) ausschreiben,
           der Name bleibt am ersten Schritt; die Ziffern kommen einzeln
           — 100 − 77 → 99 − 77, Zehner 2, Einer 2, zusammen 22, dann +1.
           TN3: Stufe 1 (zwei Ziffern) packt beide Ziffern in EINEN
           Schritt — 100 − 51 → 9 − 5 = 4, 9 − 1 = 8 → 48, dann +1:
           3 Schritte statt 6, die Methode bleibt dieselbe. */
        const schritte = [
          stufe <= 1
            ? { text: `Erst das Neunerkomplement: ${n - 1} − ${b}, beide Ziffern von 9 abziehen — ` +
                `Zehner: 9 − ${ziffern[0]} = ${9 - ziffern[0]}, Einer: 9 − ${ziffern[1]} = ${9 - ziffern[1]} → ${nk}.`, nr: 8 }
            : { text: `Erst das Neunerkomplement: ${n - 1} − ${b}, jede Ziffer von 9 abziehen.`, nr: 8 },
        ];
        if (stufe > 1) {
          ziffern.forEach((z, i) => {
            schritte.push({ text: `${stellenNamen[k - 1 - i]}: 9 − ${z} = ${9 - z}` });
          });
          schritte.push({ text: `Zusammen: ${nk}` });
        }
        schritte.push({ text: `Dann 1 dazu: ${nk} + 1 = ${n - b}` });
        schritte.push({ text: `Ergebnis: ${n - b}` });
        return {
          frage: `${n} − ${b}`,
          antwort: n - b,
          format: "int",
          weg: `Neunerkomplement + 1: ${n - 1} − ${b} = ${n - 1 - b}, plus 1 → ${n - b}`,
          html: `<p>Erst Neunerkomplement: ${n - 1} − ${b} = ${n - 1 - b}
            (jede Ziffer von 9 abziehen). Dann +1: ${n - 1 - b} + 1 = ${n - b}.</p>
            <p><b>Warum:</b> 10^k − b = (10^k − 1 − b) + 1 — die Eins wandert als letzter Schritt.</p>`,
          schritte,
        };
      },
      html: `<p>Zehnerpotenz minus Zahl = Neunerkomplement plus 1.</p>
        <p><b>Beispiel:</b> 1000 − 372 = (999 − 372) + 1 = 627 + 1 = 628.</p>
        <p><b>Sonderfall:</b> Genau das passiert im Zweierkomplement von Rechnern (Technik 185)
        — nur mit Basis 2 statt 10.</p>`,
    },
    {
      nr: 10, titel: "Ergänzung zu 1 (Dezimal)", prio: 3,
      gen(stufe) {
        /* P1-Prüfer: die Schritte zeigen die Ziffern so, wie die Frage die
           Zahl zeigt — End-Nullen weggetrimmt, nie aufgefüllt; endet die
           Ergänzung selbst auf 0, wird das ausdrücklich gesagt.
           TN3: Stufe 1 zieht glatte Ergänzungen — Zehntel (0,1 bis 0,9)
           und ihre Hundertstel-Zwillinge 0,02/0,05/0,08 (Vorrat 12);
           mehrstellige Dezimale kommen ab Stufe 2. */
        let ziffern = "";
        if (stufe <= 1) {
          ziffern = ri(1, 4) === 1 ? `0${[2, 5, 8][ri(0, 2)]}` : String(ri(1, 9));
        } else {
          const stellen2 = stufe === 2 ? 3 : 4;
          do {
            ziffern = "";
            for (let i = 0; i < stellen2; i++) ziffern += ri(0, 9);
          } while (+ziffern === 0);
        }
        /* Anzeige-Genauigkeit folgt den gezogenen Ziffern — 0,02 bleibt
           0,02 (toFixed trimmt nicht, rundet sonst auf 0,0). */
        const stellen = ziffern.length;
        const z = ziffern.replace(/0+$/, "");
        const komp = [...z].map((d) => String(9 - Number(d))).join("");
        const kompWert = +("0." + komp);
        const b = Number("0." + ziffern);
        const antw = +(1 - b).toFixed(stellen);
        /* TN3: Stufe 1 — Regel und Rechnung im ersten Schritt: 1 − 0,2 →
           9 − 2 = 7 → 0,7, dann + 0,1 → 0,8 (4 Schritte); mehrstellige
           Ergänzungen listen die Ziffern einzeln (Stil wie ab Stufe 2). */
        const erganzung = z.length === 1
          ? `9 − ${z} = ${komp}`
          : `9 minus jede Ziffer (${[...z].join(", ")}) — Ergänzungen: ${[...komp].join(", ")}`;
        const nullNote = komp.endsWith("0") ? " (die Null am Ende schreibt man nicht)" : "";
        const schritte = stufe <= 1 ? [
          { text: `Regel: jede Ziffer auf 9 ergänzen, dann die letzte Stelle 1 dazu — die Ergänzung ist genau 1. ` +
            `${erganzung} → ${dezi(kompWert)}${nullNote}.`, nr: 10 },
          { text: `Zur letzten Stelle 1 dazu: ${dezi(kompWert)} + ${dezi(1 / 10 ** z.length)} = ${dezi(antw)}.` },
          { text: `Probe: ${dezi(+(b.toFixed(stellen)))} + ${dezi(antw)} = 1.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ] : [
          { text: `Regel: jede Ziffer auf 9 ergänzen, dann die letzte Stelle 1 dazu — die Ergänzung ist genau 1.`, nr: 10 },
          { text: `9 minus jede Ziffer (${[...z].join(", ")}) — Ergänzungen: ${[...komp].join(", ")} — das ergibt ${dezi(kompWert)}${komp.endsWith("0") ? " (die Null am Ende schreibt man nicht)" : ""}.` },
          { text: `Zur letzten Stelle 1 dazu: ${dezi(kompWert)} + ${dezi(1 / 10 ** z.length)} = ${dezi(antw)}.` },
          { text: `Probe: ${dezi(+(b.toFixed(stellen)))} + ${dezi(antw)} = 1.` },
          { text: `Ergebnis: ${dezi(antw)}` },
        ];
        return {
          frage: `1 − ${dezi(+(b.toFixed(stellen)))}`,
          antwort: antw,
          format: "dec",
          weg: `Ergänze ${dezi(+(b.toFixed(stellen)))} auf 1 → ${dezi(antw)}`,
          html: `<p>Was fehlt von ${dezi(+(b.toFixed(stellen)))} zur 1?
            Alle Ziffern auf 9 ergänzen und am Ende +1 auf die letzte Stelle:
            Ergebnis ${dezi(antw)}.</p>
            <p><b>Sonderfall:</b> Dieselbe Ergänzung brauchst du bei „1 − Wahrscheinlichkeit“
            (Technik 58) — dort heißt sie Gegenwahrscheinlichkeit.</p>`,
          schritte,
        };
      },
      html: `<p>Kommazahl zur 1 ergänzen — Ziffer für Ziffer auf 9, letzte Stelle +1.</p>
        <p><b>Beispiel:</b> 1 − 0,0909 = 0,9091.</p>
        <p><b>Sonderfall:</b> Kurzform: von rechts nach links alle Ziffern auf 9 ergänzen,
        dann die letzte Ziffer +1 (wie Zehnerkomplement, Technik 9).</p>`,
    },
    {
      nr: 11, titel: "Konstante Differenz", prio: 3,
      gen(stufe) {
        const z = stufe <= 1 ? 2 : 3;
        /* Passung: b nicht schon glatt und höchstens 4 bis zum Zehner —
           79 − 50 braucht die Technik nicht, 799 − 761 um 9 zu schieben
           macht es schwerer. b endet also auf 6–9, f = 10 − (b % 10) ist 1–4.
           Die URSPRUNGS-Aufgabe muss die Technik brauchen: Einer-Stelle von a
           kleiner als die von b (99 − 87 wäre ohne Leihen ablesbar), und die
           verschobene Subtraktion darf selbst nicht leihen — sonst hebt die
           Verschiebung nichts auf. */
        const keinLeihen = (x, y) => {
          for (let p = 1; p <= y; p *= 10) {
            if (Math.floor(x / p) % 10 < Math.floor(y / p) % 10) return false;
          }
          return true;
        };
        let b, f, a;
        do {
          b = stufe <= 1 ? ri(16, 78) : ri(10 ** (z - 1) + 1, 10 ** z - 11);
          f = 10 - (b % 10);                     // b auf glatten Zehner schieben
          /* TN3: Stufe 1 bleibt zweistellig — a hoch genug für die
             Lehn-Stelle, aber a + f ≤ 99. */
          a = stufe <= 1 ? ri(b + 11, 99 - f) : ri(b + 11, 10 ** z + f - 1);
        } while (b % 10 < 6 || a % 10 >= b % 10 || !keinLeihen(a + f, b + f));
        /* TN3: Stufe 1 — beide Verschiebungen in einem Schritt, die
           verschobene Subtraktion als letzter Rechen-Schritt: 3 Schritte
           statt 5. Ab Stufe 2 jede Verschiebung einzeln (mit Übertrag-
           Hinweis, sobald einer auftritt). */
        const schritte = stufe <= 1 ? [
          { text: `${a} + ${f} = ${a + f}, ${b} + ${f} = ${b + f} — beide Zahlen um ${f} erhöhen, die Differenz bleibt gleich.`, nr: 11 },
          ...schrittSubBlocke(a + f, b + f),
          { text: `Ergebnis: ${a - b}` },
        ] : [
          { text: `Beide Zahlen um ${f} erhöhen — die Differenz bleibt gleich.`, nr: 11 },
          schrittUebertragAdd({ text: `${a} + ${f} = ${a + f}` }, a, f),
          schrittUebertragAdd({ text: `${b} + ${f} = ${b + f}` }, b, f),
          ...schrittSubBlocke(a + f, b + f),
          { text: `Ergebnis: ${a - b}` },
        ];
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a + f} − ${b + f} = ${a - b}`,
          html: `<p>Addiere ${f} zu beiden Zahlen: ${a} − ${b} wird zu ${a + f} − ${b + f}.
            Die Differenz bleibt gleich, aber ${b + f} ist ein glatter Zehner:
            ${a + f} − ${b + f} = ${a - b}.</p>
            <p><b>Warum:</b> (a + f) − (b + f) = a − b — Verschiebung ändert die Differenz nicht.</p>`,
          schritte,
        };
      },
      html: `<p>Auf beiden Seiten dieselbe Zahl addieren, bis der Subtrahend glatt ist.</p>
        <p><b>Beispiel:</b> 83 − 47 = 86 − 50 = 36.</p>
        <p><b>Sonderfall:</b> Gleicher Trick für Vergleiche: 5/12 vs. 5/13 → 5/12 = 65/156, 5/13 = 60/156.</p>`,
    },
    {
      nr: 12, titel: "Negative Zahlen", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? 1 : ri(1, 3);
        const a = ri(2, stufe <= 2 ? 30 : 90);
        const b = ri(2, stufe <= 2 ? 30 : 90);
        if (m === 1) {
          const gross = Math.max(a, b), klein = Math.min(a, b);
          const gleich = gross === klein;
          return {
            frage: `−${klein} + ${gross}`,
            antwort: gross - klein,
            format: "int",
            weg: `−${klein} + ${gross} = ${gross} − ${klein} = ${gross - klein}`,
            html: `<p>„Minus ${klein}“ und „plus ${gross}“: Es bleibt ${gross} − ${klein} = ${gross - klein} übrig.
              Vorzeichenregeln: gleiche Vorzeichen addieren, verschiedene subtrahieren,
              Vorzeichen des Betragsgrößeren behalten.</p>`,
            schritte: [
              { text: gleich
                ? `−${klein} + ${gross}: die Beträge sind gleich — es bleibt 0.`
                : `−${klein} + ${gross}: verschiedene Beträge — ${gross} ist der größere, das Ergebnis ist positiv.`, nr: 12 },
              ...schrittSubBlocke(gross, klein),
              { text: `Ergebnis: ${gross - klein}` },
            ],
          };
        }
        if (m === 2) {
          const klein = Math.min(a, b), gross = klein === Math.max(a, b) ? klein + 1 : Math.max(a, b);
          return {
            frage: `${klein} − ${gross}`,
            antwort: klein - gross,
            format: "int",
            weg: `${klein} − ${gross} = −(${gross} − ${klein}) = ${klein - gross}`,
            html: `<p>Kleinere minus größere Zahl: das Ergebnis ist negativ, Betrag ${gross - klein}.
              Minuszahl eintippen mit der Taste „−“.</p>`,
            schritte: [
              { text: `${klein} − ${gross}: die größere Zahl wird abgezogen — das Ergebnis ist negativ.`, nr: 12 },
              ...schrittSubBlocke(gross, klein),
              { text: `Ergebnis: −${gross - klein}` },
            ],
          };
        }
        return {
          frage: `−${a} − ${b}`,
          antwort: -(a + b),
          format: "int",
          weg: `−${a} − ${b} = −(${a} + ${b}) = ${-(a + b)}`,
          html: `<p>Beide Summanden negativ: Beträge addieren (${a} + ${b} = ${a + b}),
            Vorzeichen minus behalten: ${-(a + b)}.</p>`,
          schritte: [
            { text: `−${a} − ${b}: beides minus — Beträge addieren, das minus bleibt.`, nr: 12 },
            schrittUebertragAdd({ text: `${a} + ${b} = ${a + b}` }, a, b),
            { text: `Ergebnis: −${a + b}` },
          ],
        };
      },
      html: `<p>Gleiche Vorzeichen: Beträge addieren. Verschiedene: Beträge subtrahieren, Vorzeichen des größeren Betrags.</p>
        <p><b>Beispiel:</b> −17 + 25 = 8; 17 − 25 = −8; −17 − 25 = −42.</p>
        <p><b>Sonderfall:</b> In der Kryptographie brauchst du das für negative Repräsentanten
        (Technik 99) und Reste (Technik 98).</p>`,
    },
    {
      nr: 13, titel: "Symmetrische Zahlenpaare", prio: 2,
      gen(stufe) {
        /* E.13: Basis in Stufe 1 variieren — sonst ist die Antwort immer 200 */
        const base = stufe <= 1 ? ri(2, 10) * 10 : stufe === 2 ? ri(11, 49) * 10 : ri(51, 99) * 10;
        const d = stufe <= 2 ? ri(1, 9) : ri(1, 49);
        return {
          frage: mischen([base - d, base + d]).join(" + "),
          antwort: 2 * base,
          format: "int",
          weg: `(${base} − ${d}) + (${base} + ${d}) = 2 × ${base} = ${2 * base}`,
          html: `<p>Die beiden Zahlen liegen symmetrisch um ${base} (${base - d} und ${base + d}).
            Differenzen heben sich auf: 2 × ${base} = ${2 * base}.</p>
            <p><b>Warum:</b> (m − d) + (m + d) = 2m — Abweichungen nach oben und unten kompensieren sich.</p>`,
          schritte: [
            { text: `${base - d} und ${base + d} liegen symmetrisch um ${base} — beide ${d} daneben, einmal minus, einmal plus.`, nr: 13 },
            schrittUebertragAdd({ text: `Die Abweichungen heben sich auf: ${base} + ${base} = ${2 * base}` }, base, base),
            { text: `Ergebnis: ${2 * base}` },
          ],
        };
      },
      html: `<p>Zwei Zahlen symmetrisch um eine runde Zahl: doppelter Mittelwert.</p>
        <p><b>Beispiel:</b> 98 + 102 = 2 × 100 = 200.</p>
        <p><b>Sonderfall:</b> Verwandt mit „Differenz zweier Quadrate“ (Technik 29/124):
        beide nutzen (a + d)(a − d) = a² − d².</p>`,
    },
    {
      nr: 14, titel: "Überschlag", prio: 3,
      gen(stufe) {
        /* T4.5-Befund „5→9 flach": die obere Strecke muss spürbar werden.
           1–3: zweistellig, auf Zehner — bleibt leicht. 4–6: dreistellig,
           auf Hunderter. 7–9: erst hier die schweren Formen — vierstellige
           Summanden oder drei Summanden auf einmal. */
        if (stufe === 3) {
          if (ri(1, 5) <= 2) {
            /* Drei Summanden: erst alle runden, dann in zwei Etappen addieren. */
            let a, b, c;
            do {
              a = ri(101, 999); b = ri(101, 999); c = ri(101, 999);
            } while (a % 100 === 0 || b % 100 === 0 || c % 100 === 0);
            const ra = Math.round(a / 100) * 100;
            const rb = Math.round(b / 100) * 100;
            const rc = Math.round(c / 100) * 100;
            const summe = ra + rb + rc;
            return {
              frage: `${a} + ${b} + ${c} (auf Hunderter gerundet)`,
              antwort: summe,
              format: "int",
              weg: `${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc} → ${ra} + ${rb} = ${ra + rb}, ${ra + rb} + ${rc} = ${summe}`,
              html: `<p>Erst runden: ${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc}. Dann ${ra} + ${rb} = ${ra + rb}, ${ra + rb} + ${rc} = ${summe} — drei Summanden, zwei Addier-Etappen.</p>
                <p><b>Sonderfall:</b> Je mehr Summanden, desto mehr kleine Rundungsfehler liegen im Überschlag — für die Größenordnung ist das trotzdem nah genug.</p>`,
              schritte: [
                { text: `Erst runden (auf Hunderter): ${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc}.`, nr: 14 },
                schrittUebertragAdd({ text: `${ra} + ${rb} = ${ra + rb}` }, ra, rb),
                schrittUebertragAdd({ text: `${ra + rb} + ${rc} = ${summe}` }, ra + rb, rc),
                { text: `Ergebnis: ${summe}` },
              ],
            };
          }
          /* Vierstellig: dieselbe Rundung, mehr Stellen im Kopf zu halten. */
          let a, b;
          do {
            a = ri(1001, 9999); b = ri(1001, 9999);
          } while (a % 100 === 0 || b % 100 === 0);
          const ra = Math.round(a / 100) * 100;
          const rb = Math.round(b / 100) * 100;
          return {
            frage: `${a} + ${b} (auf Hunderter gerundet)`,
            antwort: ra + rb,
            format: "int",
            weg: `${a} ≈ ${ra}, ${b} ≈ ${rb} → ${ra} + ${rb} = ${ra + rb}`,
            html: `<p>Erst runden: ${a} ≈ ${ra} und ${b} ≈ ${rb}. Dann ${ra} + ${rb} = ${ra + rb} — vierstellig, aber dasselbe Muster.</p>
              <p><b>Sonderfall:</b> Rundest du beide nach oben, liegt der Überschlag über dem wahren Wert
              (${a + b} exakt) — für Abschätzungen in der Krypto (Technik 255) genau das richtige Werkzeug.</p>`,
            schritte: [
              { text: `Erst runden (auf Hunderter): ${a} ≈ ${ra}, ${b} ≈ ${rb}.`, nr: 14 },
              schrittUebertragAdd({ text: `${ra} + ${rb} = ${ra + rb}` }, ra, rb),
              { text: `Ergebnis: ${ra + rb}` },
            ],
          };
        }
        const rundeAuf = stufe <= 1 ? 10 : 100;
        const z = stufe <= 1 ? 2 : 3;
        /* Neu ziehen, bis beide Zahlen wirklich runden (N1.4: keine
           "20 ≈ 20"-Aufgaben — ein Überschlag ohne Rundung übt nichts). */
        let a, b;
        do {
          a = ri(10 ** (z - 1) + 1, 10 ** z - 1);
          b = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        } while (a % rundeAuf === 0 || b % rundeAuf === 0);
        const ra = Math.round(a / rundeAuf) * rundeAuf;
        const rb = Math.round(b / rundeAuf) * rundeAuf;
        return {
          frage: `${a} + ${b} (auf ${rundeAuf === 10 ? "Zehner" : "Hunderter"} gerundet)`,
          antwort: ra + rb,
          format: "int",
          weg: `${a} ≈ ${ra}, ${b} ≈ ${rb} → ${ra} + ${rb} = ${ra + rb}`,
          html: `<p>Erst runden: ${a} ≈ ${ra} und ${b} ≈ ${rb}. Dann ${ra} + ${rb} = ${ra + rb}.
            Das ist die unscharfe Antwort — für die Größenordnung, nicht fürs Ergebnis.</p>
            <p><b>Sonderfall:</b> Rundest du beide nach oben, liegt der Überschlag über dem wahren Wert
            (${a + b} exakt) — für Abschätzungen in der Krypto (Technik 255) genau das richtige Werkzeug.</p>`,
          schritte: [
            { text: `Erst runden (auf ${rundeAuf === 10 ? "Zehner" : "Hunderter"}): ${a} ≈ ${ra}, ${b} ≈ ${rb}.`, nr: 14 },
            schrittUebertragAdd({ text: `${ra} + ${rb} = ${ra + rb}` }, ra, rb),
            { text: `Ergebnis: ${ra + rb}` },
          ],
        };
      },
      html: `<p>Vor jeder Rechnung die Größenordnung kennen: beide Zahlen runden, dann grob rechnen.</p>
        <p><b>Beispiel:</b> 397 + 604 ≈ 400 + 600 = 1000.</p>
        <p><b>Sonderfall:</b> Der Überschlag ist die Fehlerkontrolle für alles andere —
        weicht das feine Ergebnis im Stellenwert ab, ist irgendwo ein Fehler.</p>`,
    },
  ],
});
