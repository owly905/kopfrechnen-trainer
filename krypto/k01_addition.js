"use strict";

/* Kategorie 1: Addition und Subtraktion (Techniken 1–14 aus Kopfrechnen_Kryptographie.md) */

KRYPTO_KATS.push({
  id: "k01",
  titel: "1. Addition und Subtraktion",
  techniken: [
    {
      nr: 1, titel: "Addition durch Ausgleich", prio: 3,
      gen(stufe) {
        const d = stufe >= 3 ? ri(1, 9) : ri(1, 4);
        const runder = (stufe <= 2 ? ri(2, 9) : ri(11, 60)) * 10;
        const a = runder - d;
        const b = stufe === 1 ? ri(11, 89) : ri(11, 89) * (stufe === 2 ? 10 : 1) + (stufe === 2 ? ri(0, 9) : 0);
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
        const a = stufe <= 1 ? ri(21, 99) : ri(110, 999);
        if (stufe >= 3) {
          const z = ri(1, 9) * 10, d = ri(1, 9);
          const b = z + d / 10;                 // z. B. 70 + 0,3 = 70,3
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
          };
        }
        const d = ri(1, 4);
        const rund = ri(2, 9) * 10;
        const b = rund - d;                     // z. B. 68 = 70 − 2
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a} − ${rund} + ${d} = ${a - rund} + ${d} = ${a - b}`,
          html: `<p>Die ${b} liegt ${d} unter der runden ${rund}: Zieh stattdessen ${rund} ab
            (${a} − ${rund} = ${a - rund}) und gib die ${d} zurück: ${a - rund} + ${d} = ${a - b}.</p>
            <p><b>Warum:</b> Subtrahieren von runden Zahlen ist schnell — der Ausgleich ist einfache Addition.</p>`,
        };
      },
      html: `<p>Den Subtrahenden zur nächsten runden Zahl aufrunden, den Unterschied wieder dazugeben.</p>
        <p><b>Beispiel:</b> 95 − 69,2 = 95 − 70 + 0,8 = 25,8.</p>
        <p><b>Sonderfall:</b> Bei Kommazahlen wie 68,7 runde auf 70 und gib 1,3 zurück —
        Dezimalstellen verrutschen nicht, wenn du die Korrektur separat addierst.</p>`,
    },
    {
      nr: 3, titel: "Stellenweise Addition", prio: 3,
      gen(stufe) {
        const z = stufe === 1 ? 2 : 3;         // Stellen
        const a = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        const b = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        const h = Math.floor(b / 100) * 100, z0 = Math.floor(b / 10) % 10 * 10, e = b % 10;
        const teile = b === h + z0 + e ? [h, z0, e].filter((x) => x > 0) : [b];
        return {
          frage: `${a} + ${b}`,
          antwort: a + b,
          format: "int",
          weg: `${a} + ${b} = ${a} + ${teile.join(" + ")} = ${a + teile.reduce((x, y) => x + y, 0)}` +
            (teile.length > 1 ? ` — schrittweise: ${teile.map((t, i) => a + teile.slice(0, i + 1).reduce((x, y) => x + y, 0)).join(" → ")}` : ""),
          html: `<p>Zerlege ${b} in ${teile.join(" + ")} und addiere von links nach rechts:
            ${teile.map((t, i) => `${a + teile.slice(0, i + 1).reduce((x, y) => x + y, 0)}`).join(" → ")}</p>
            <p><b>Warum:</b> Stelle für Stelle bleibt der Zwischenwert klein —
            nichts muss gleichzeitig im Kopf gehalten werden.</p>`,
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
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a} − ${teile.join(" − ")} = ${a - b}`,
          html: `<p>Zerlege ${b} in ${teile.join(" − ")} und zieh stufenweise ab:
            ${teile.map((t, i) => `${a - teile.slice(0, i + 1).reduce((x, y) => x + y, 0)}`).join(" → ")}</p>
            <p><b>Sonderfall:</b> Wenn ein Schritt die Einer „durchbricht“ (z. B. 4 − 6),
            zuerst die Zehner abziehen und die Einer zuletzt.</p>`,
        };
      },
      html: `<p>Die zweite Zahl blockweise abziehen: erst Hunderter, dann Zehner, dann Einer.</p>
        <p><b>Beispiel:</b> 347 − 126 = 347 − 100 − 20 − 6 = 221.</p>
        <p><b>Sonderfall:</b> Bei „krummen“ Einerzügen hilft Technik 11 (konstante Differenz) zusätzlich.</p>`,
    },
    {
      nr: 5, titel: "Ergänzung zur nächsten Zehnerzahl", prio: 3,
      gen(stufe) {
        let a, ziel;
        if (stufe <= 1) { a = ri(11, 89); ziel = 100; }
        else if (stufe === 2) { a = ri(101, 899); ziel = 1000; }
        else { a = ri(101, 989); ziel = Math.floor(a / 100) * 100 + 100; }
        return {
          frage: `${a} + ? = ${ziel}`,
          antwort: ziel - a,
          format: "int",
          weg: `${a} → ${Math.ceil(a / 10) * 10} → … → ${ziel}: Ergänzung ist ${ziel - a}`,
          html: `<p>Gefragt ist die Differenz ${ziel} − ${a} = ${ziel - a}.
            Schneller Weg: erst auf den nächsten Zehner (${Math.ceil(a / 10) * 10}, also ${10 - (a % 10)} dazugeben),
            dann in Hunderter-Schritten bis ${ziel} — hier insgesamt ${ziel - a}.</p>
            <p><b>Warum:</b> Ergänzen („was fehlt?“) ist im Kopf oft schneller als Abziehen.</p>`,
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
        const b = stufe <= 2 ? ri(11, 89) : ri(101, 899);
        const f = 10 - (b % 10);                 // zum nächsten Zehner
        const zehner = stufe <= 2 ? ri(1, 9) * 10 : ri(1, 89);
        const rest = ri(1, 9);
        const a = b + f + zehner + rest;
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${b} + ${f} = ${b + f}, + ${zehner} = ${b + f + zehner}, + ${rest} = ${a} → Differenz ${f + zehner + rest}`,
          html: `<p>Zähl von ${b} hoch: +${f} bringt dich auf ${b + f} (glatter Zehner),
            +${zehner} auf ${b + f + zehner}, +${rest} auf ${a}.
            Die Differenz ist ${f} + ${zehner} + ${rest} = ${f + zehner + rest}.</p>
            <p><b>Warum:</b> Hochzählen in runden Schritten vermeidet das Abziehen mit Übertrag.</p>`,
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
        return {
          frage: `${n} − ${b}`,
          antwort: n - b,
          format: "int",
          weg: `Ziffern von ${b} von 9 abziehen: ${n} − ${b} = ${n - b}`,
          html: `<p>Bei ${n} − ${b} ziehst du jede Ziffer einzeln von 9 ab:
            ${String(b).split("").map((z) => `9−${z}=${9 - z}`).join(", ")} — Ergebnis ${n - b}, ganz ohne Übertrag.</p>
            <p><b>Warum:</b> 9 minus eine Ziffer erzeugt nie einen Übertrag — deshalb funktioniert das Ziffer für Ziffer.</p>`,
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
        const b = ri(10 ** (k - 1), n - 1);
        return {
          frage: `${n} − ${b}`,
          antwort: n - b,
          format: "int",
          weg: `Neunerkomplement + 1: ${n - 1} − ${b} = ${n - 1 - b}, plus 1 → ${n - b}`,
          html: `<p>Erst Neunerkomplement: ${n - 1} − ${b} = ${n - 1 - b}
            (jede Ziffer von 9 abziehen). Dann +1: ${n - 1 - b} + 1 = ${n - b}.</p>
            <p><b>Warum:</b> 10^k − b = (10^k − 1 − b) + 1 — die Eins wandert als letzter Schritt.</p>`,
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
        const k = stufe <= 1 ? 2 : stufe === 2 ? 3 : 4;
        const stellen = stufe <= 1 ? 2 : k;
        let ziffern = "";
        for (let i = 0; i < stellen; i++) ziffern += ri(0, 9);
        const b = Number("0." + ziffern);
        const antw = +(1 - b).toFixed(stellen);
        return {
          frage: `1 − ${dezi(b.toFixed(stellen))}`,
          antwort: antw,
          format: "dec",
          weg: `Ergänze ${dezi(b.toFixed(stellen))} auf 1 → ${deziFix(antw, stellen)}`,
          html: `<p>Was fehlt von ${dezi(b.toFixed(stellen))} zur 1?
            Alle Ziffern auf 9 ergänzen und am Ende +1 auf die letzte Stelle:
            Ergebnis ${deziFix(antw, stellen)}.</p>
            <p><b>Sonderfall:</b> Dieselbe Ergänzung brauchst du bei „1 − Wahrscheinlichkeit“
            (Technik 58) — dort heißt sie Gegenwahrscheinlichkeit.</p>`,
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
        let b = ri(10 ** (z - 1) + 1, 10 ** z - 11);
        const f = 10 - (b % 10);                 // b auf glatten Zehner schieben
        let a = ri(b + 11, 10 ** z + f - 1);
        return {
          frage: `${a} − ${b}`,
          antwort: a - b,
          format: "int",
          weg: `${a} − ${b} = ${a + f} − ${b + f} = ${a - b}`,
          html: `<p>Addiere ${f} zu beiden Zahlen: ${a} − ${b} wird zu ${a + f} − ${b + f}.
            Die Differenz bleibt gleich, aber ${b + f} ist ein glatter Zehner:
            ${a + f} − ${b + f} = ${a - b}.</p>
            <p><b>Warum:</b> (a + f) − (b + f) = a − b — Verschiebung ändert die Differenz nicht.</p>`,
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
          return {
            frage: `−${klein} + ${gross}`,
            antwort: gross - klein,
            format: "int",
            weg: `−${klein} + ${gross} = ${gross} − ${klein} = ${gross - klein}`,
            html: `<p>„Minus ${klein}“ und „plus ${gross}“: Es bleibt ${gross} − ${klein} = ${gross - klein} übrig.
              Vorzeichenregeln: gleiche Vorzeichen addieren, verschiedene subtrahieren,
              Vorzeichen des Betragsgrößeren behalten.</p>`,
          };
        }
        if (m === 2) {
          return {
            frage: `${Math.min(a, b)} − ${Math.max(a, b)}`,
            antwort: Math.min(a, b) - Math.max(a, b),
            format: "int",
            weg: `${Math.min(a, b)} − ${Math.max(a, b)} = −(${Math.max(a, b) - Math.min(a, b)}) = ${Math.min(a, b) - Math.max(a, b)}`,
            html: `<p>Kleinere minus größere Zahl: das Ergebnis ist negativ, Betrag ${Math.max(a, b) - Math.min(a, b)}.
              Minuszahl eintippen mit der Taste „−“.</p>`,
          };
        }
        return {
          frage: `−${a} − ${b}`,
          antwort: -(a + b),
          format: "int",
          weg: `−${a} − ${b} = −(${a} + ${b}) = ${-(a + b)}`,
          html: `<p>Beide Summanden negativ: Beträge addieren (${a} + ${b} = ${a + b}),
            Vorzeichen minus behalten: ${-(a + b)}.</p>`,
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
        const rundeAuf = stufe <= 1 ? 10 : 100;
        const z = stufe <= 1 ? 2 : 3;
        const a = ri(10 ** (z - 1) + 1, 10 ** z - 1);
        const b = ri(10 ** (z - 1) + 1, 10 ** z - 1);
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
        };
      },
      html: `<p>Vor jeder Rechnung die Größenordnung kennen: beide Zahlen runden, dann grob rechnen.</p>
        <p><b>Beispiel:</b> 397 + 604 ≈ 400 + 600 = 1000.</p>
        <p><b>Sonderfall:</b> Der Überschlag ist die Fehlerkontrolle für alles andere —
        weicht das feine Ergebnis im Stellenwert ab, ist irgendwo ein Fehler.</p>`,
    },
  ],
});
