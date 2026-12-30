"use strict";

/* Kategorie 5: Teilbarkeit und Primfaktoren (Techniken 75–95) */

function quersumme(n) { return String(n).split("").reduce((a, c) => a + Number(c), 0); }

function altQuersumme(n) {
  const z = String(n).split("").reverse().map(Number);
  return z.reduce((a, c, i) => a + (i % 2 === 0 ? c : -c), 0);
}

/* Regel-Kette für Teilbarkeit durch 7 (a − 2b) und 13 (a + 4b):
   letzte Ziffer abtrennen, bearbeiten, wiederholen, bis der Wert klein
   genug ist, um die Entscheidung direkt zu sehen. Die Divisibilität
   bleibt erhalten (3 bzw. 10 sind mod 7 bzw. 13 invertierbar). */
function stellenKette(n, faktor) {
  const texte = [];
  /* Zweistellige Werte sind direkt entscheidbar (bekannte Vielfache
     7·1 … 7·14 bzw. 13·1 … 13·7 und ihre Nachbarn) — dort stoppen, statt
     sinnlose Endstufen wie „4 − 6 = −2“ zu erzeugen. Endet x auf 0,
     streichen wir die Null (10 teilt weder 7 noch 13) statt „13 + 0 = 13“
     zu rechnen. */
  const grenze = 99;
  let x = n;
  while (Math.abs(x) > grenze) {
    while (x % 10 === 0 && Math.abs(x) > grenze) {
      texte.push(`Null streichen: ${MINUS(x)} → ${MINUS(x / 10)}`);
      x /= 10;
    }
    if (Math.abs(x) <= grenze) break;
    const b = ((x % 10) + 10) % 10;
    const a = (x - b) / 10;
    const neu = a + faktor * b;
    texte.push(`${MINUS(a)} ${faktor < 0 ? "−" : "+"} ${Math.abs(faktor) * b} = ${MINUS(neu)}`);
    x = neu;
  }
  return { texte, ende: x };
}

/* Minus als typografisches Zeichen anzeigen (wie überall in der App) */
function MINUS(x) { return String(x).replace("-", "−"); }

/* L5.5 (T80/84): den Endwert nicht einfach für „nicht teilbar“ erklären —
   die Rest-Rechnung zeigen: „13 × 5 = 65, 75 − 65 = 10, Rest 10“.
   Faktor über einstellig (nur T80, 7 × 11 … 7 × 14): erst 7 × 10 abziehen,
   dann mit einstelligem Faktor fertigrechnen (Muster wie bei Technik 38). */
function restBegruendung(v, d) {
  const r = ((v % d) + d) % d;
  if (v < 0) {
    /* Negative Endwerte gibt es nur bei T80 (−8 … −1): so oft d dazu,
       bis der Rest zwischen 0 und d − 1 liegt. */
    const plus = Array(Math.ceil(-v / d)).fill(`+ ${d}`).join(" ");
    return `${MINUS(v)} ${plus} = ${r}, Rest ${r}`;
  }
  const m = (v - r) / d;
  if (m === 0) return `${v} ist kleiner als ${d}, Rest ${v}`;
  if (d === 7 && m > 10) {
    const s = v - 70, m2 = (s - r) / 7;
    return `7 × 10 = 70, ${v} − 70 = ${s}, 7 × ${m2} = ${7 * m2}, ${s} − ${7 * m2} = ${r}, Rest ${r}`;
  }
  const p = d * m;
  return `${d} × ${m} = ${p}, ${v} − ${p} = ${r}, Rest ${r}`;
}

/* Befund B.94/95: Faktorpaar (x, y) mit x·y = n, gleiche Parität, am
   nächsten an √n — Fermat-Suche ab ⌈√n⌉ (erstes a mit a²−n = Quadrat,
   x = a−b, y = a+b). Beide Faktoren > 1, sonst null. kette sammelt die
   Fehlversuche für den Rechenweg. */
function paarNaheWurzel(n) {
  const a0 = Math.ceil(Math.sqrt(n));
  const kette = [];
  for (let a = a0; a <= (n + 1) / 2; a++) {
    const b2 = a * a - n;
    const b = Math.round(Math.sqrt(b2));
    if (b * b === b2) {
      if (a - b > 1) return { x: a - b, y: a + b, a, b, a0, kette };
      return null;              /* einziges Paar wäre (1, n) */
    }
    kette.push(`${a}²−${n} = ${b2}`);
  }
  return null;
}

/* Generische Teilbarkeits-Aufgabe: ~50 % ja, Regeltext erklärt die Entscheidung.
   schrittFn(n, ja) liefert optional die Schritte (letzter Schritt: Ja/Nein mit Grund). */
function teilbarAufgabe(d, stufe, regel, schrittFn) {
  const ja = Math.random() < 0.5;
  const max = stufe <= 1 ? 999 : stufe === 2 ? 9999 : 99999;
  let n;
  if (ja) n = d * ri(Math.ceil(60 / d), Math.floor(max / d));
  else { do { n = ri(20, max); } while (n % d === 0); }
  const aufgabe = {
    frage: `Ist ${n} durch ${d} teilbar?`,
    antwort: ja,
    format: "bool",
    weg: regel(n, ja),
    html: `<p>${regel(n, ja)}</p>
      <p>Regel, Beispiel und Sonderfälle stehen im Lexikon unter dieser Technik.</p>`,
  };
  if (schrittFn) aufgabe.schritte = schrittFn(n, ja);
  return aufgabe;
}

KRYPTO_KATS.push({
  id: "k05",
  titel: "5. Teilbarkeit und Primfaktoren",
  techniken: [
    {
      nr: 75, titel: "Teilbarkeit durch 2", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(2, stufe, (n, ja) =>
          `Endziffer ${n % 10} ist ${ja ? "gerade" : "ungerade"} → ${ja ? "teilbar" : "nicht teilbar"}`,
          (n, ja) => [
            { text: `Endziffer von ${n} ansehen: ${n % 10}.`, nr: 75 },
            ja
              ? { text: `Ja — Endziffer ${n % 10} ist gerade, also durch 2 teilbar.` }
              : { text: `Nein — Endziffer ${n % 10} ist ungerade, also nicht durch 2 teilbar.` },
          ]);
      },
      html: `<p>Gerade Endziffer (0, 2, 4, 6, 8) ⇒ durch 2 teilbar.</p>
        <p><b>Beispiel:</b> 346 → ja; 347 → nein.</p>
        <p><b>Sonderfall:</b> In der Krypto: n gerade ⇔ n mod 2 = 0 — das unterste Bit sagt es (Technik 179).</p>`,
    },
    {
      nr: 76, titel: "Teilbarkeit durch 3 (Quersumme)", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(3, stufe, (n, ja) => {
          const q = quersumme(n);
          return `Quersumme von ${n} ist ${q} → ${q % 3 === 0 ? "durch 3 teilbar" : `nicht durch 3 (Rest ${q % 3})`}`;
        }, (n, ja) => {
          const z = String(n).split("").map(Number);
          const q = quersumme(n);
          return [
            { text: `Quersumme bilden: ${z.join(" + ")} = ${q}.`, nr: 76 },
            ja
              ? { text: `Ja — Quersumme ${q} ist durch 3 teilbar (${q} / 3 = ${q / 3}), also auch ${n}.` }
              : { text: `Nein — Quersumme ${q} lässt bei 3 den Rest ${q % 3}, also nicht teilbar.` },
          ];
        });
      },
      html: `<p>Quersumme durch 3 teilbar ⇒ Zahl durch 3 teilbar.</p>
        <p><b>Beispiel:</b> 3465 → 3+4+6+5 = 18 → teilbar.</p>
        <p><b>Sonderfall:</b> Die Quersumme darfst du weiter reduzieren: 18 → 9. Grund: 10 ≡ 1 mod 3.</p>`,
    },
    {
      nr: 77, titel: "Teilbarkeit durch 4 (letzte zwei Ziffern)", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(4, stufe, (n, ja) => {
          const z = n % 100;
          return `Letzte zwei Ziffern: ${String(z).padStart(2, "0")} → ${z % 4 === 0 ? "durch 4 teilbar" : `nicht durch 4 (Rest ${z % 4})`}`;
        }, (n, ja) => {
          const z = n % 100;
          return [
            { text: `Letzte zwei Ziffern von ${n}: ${String(z).padStart(2, "0")}.`, nr: 77 },
            ja
              ? { text: `Ja — ${z} ist durch 4 teilbar (${z} / 4 = ${z / 4}), 100 auch, also ${n}.` }
              : { text: `Nein — ${z} lässt bei 4 den Rest ${z % 4}, also nicht teilbar.` },
          ];
        });
      },
      html: `<p>Nur die letzten zwei Ziffern prüfen: 100 ist durch 4 teilbar.</p>
        <p><b>Beispiel:</b> 1312 → 12 → teilbar.</p>
        <p><b>Sonderfall:</b> Analog durch 8: letzte drei Ziffern (Technik 81), durch 2^k: letzte k Ziffern.</p>`,
    },
    {
      nr: 78, titel: "Teilbarkeit durch 5", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(5, stufe, (n, ja) =>
          `Endziffer ${n % 10}: ${ja ? "0 oder 5 → teilbar" : "weder 0 noch 5 → nicht teilbar"}`,
          (n, ja) => [
            { text: `Endziffer von ${n} ansehen: ${n % 10}.`, nr: 78 },
            ja
              ? { text: `Ja — Endziffer ${n % 10} passt zur Regel (0 oder 5), also durch 5 teilbar.` }
              : { text: `Nein — Endziffer ${n % 10} ist weder 0 noch 5, also nicht durch 5 teilbar.` },
          ]);
      },
      html: `<p>Endziffer 0 oder 5 ⇒ durch 5 teilbar.</p>
        <p><b>Beispiel:</b> 375 → ja.</p>
        <p><b>Sonderfall:</b> Zusammen mit 2: Endziffer 0 ⇒ durch 10 teilbar.</p>`,
    },
    {
      nr: 79, titel: "Teilbarkeit durch 6", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(6, stufe, (n, ja) => {
          const q = quersumme(n);
          return `Durch 2: ${n % 2 === 0 ? "ja" : "nein"}; durch 3: Quersumme ${q} → ${q % 3 === 0 ? "ja" : "nein"} → ${ja ? "beides ⇒ durch 6 teilbar" : "nicht beides ⇒ nicht durch 6"}`;
        }, (n, ja) => {
          const z = String(n).split("").map(Number);
          const q = quersumme(n);
          const g2 = n % 2 === 0, g3 = q % 3 === 0;
          const fehlt = [];
          if (!g2) fehlt.push(`Endziffer ${n % 10} ist ungerade`);
          if (!g3) fehlt.push(`Quersumme ${q} ist nicht durch 3`);
          return [
            { text: `Erste Probe — durch 2: Endziffer ${n % 10} ist ${g2 ? "gerade" : "ungerade"}.`, nr: 79 },
            { text: `Zweite Probe — durch 3: Quersumme ${z.join(" + ")} = ${q}, ${g3 ? "durch 3 teilbar" : `nicht durch 3 (Rest ${q % 3})`}.` },
            ja
              ? { text: `Ja — beide Proben erfüllt, also durch 6 teilbar.` }
              : { text: `Nein — ${fehlt.join(" und ")}, also nicht durch 6 teilbar.` },
          ];
        });
      },
      html: `<p>6 = 2·3: beide Teilbarkeitsregeln müssen erfüllt sein.</p>
        <p><b>Beispiel:</b> 342: gerade, Quersumme 9 → durch 6 teilbar.</p>
        <p><b>Sonderfall:</b> Allgemeines Muster für n = p·q mit teilerfremden p, q (auch 12 = 3·4, 14 = 2·7).</p>`,
    },
    {
      nr: 80, titel: "Teilbarkeit durch 7", prio: 2,
      gen(stufe) {
        return teilbarAufgabe(7, stufe, (n, ja) => {
          const k = stellenKette(n, -2);
          const spur = k.texte.length ? `${k.texte.join(" → ")} → ` : "";
          /* R11 (L6): die Kette endet mit dem Endwert — ihn nicht noch
             einmal voranstellen („= 21 → 21“ → „= 21 →“). */
          const kopf = k.texte.length ? "" : `${MINUS(k.ende)} → `;
          let rest = restBegruendung(k.ende, 7);
          if (k.texte.length) {
            rest = rest.replace(`${k.ende} ist kleiner als`, "ist kleiner als");
          }
          const ziel = ja
            ? `${kopf}durch 7 teilbar`
            : `${kopf}${rest} → nicht durch 7`;
          return `Letzte Ziffer verdoppeln und abziehen, bis erkennbar: ${spur}${ziel}`;
        }, (n, ja) => {
          const k = stellenKette(n, -2);
          const schritte = [{ text: `Regel: letzte Ziffer abtrennen, verdoppeln, vom Rest abziehen.`, nr: 80 }];
          k.texte.forEach((t) => schritte.push({ text: t }));
          schritte.push(ja
            ? { text: `Ja — ${MINUS(k.ende)} ist durch 7 teilbar, also auch ${n}.` }
            : { text: `Nein — ${restBegruendung(k.ende, 7)} — ${MINUS(k.ende)} ist nicht durch 7 teilbar, also auch ${n} nicht.` });
          return schritte;
        });
      },
      html: `<p>Letzte Ziffer abtrennen, doppelt abziehen, wiederholen bis erkennbar.</p>
        <p><b>Beispiel:</b> 343 → 34 − 6 = 28 = 4·7 → teilbar.</p>
        <p><b>Sonderfall:</b> Grund: 10·a + b ≡ 0 mod 7 ⇔ a − 2b ≡ 0 (denn 10 ≡ 3, und 3·(a−2b) passt).</p>`,
    },
    {
      nr: 81, titel: "Teilbarkeit durch 8 (letzte drei Ziffern)", prio: 2,
      gen(stufe) {
        return teilbarAufgabe(8, stufe, (n, ja) => {
          const z = n % 1000;
          return `Letzte drei Ziffern: ${String(z).padStart(3, "0")} → ${z % 8 === 0 ? "durch 8 teilbar" : `nicht durch 8 (Rest ${z % 8})`}`;
        }, (n, ja) => {
          const z = n % 1000;
          const schritte = [{ text: `Letzte drei Ziffern von ${n}: ${String(z).padStart(3, "0")}.`, nr: 81 }];
          if (ja && z === 0) {
            schritte.push({ text: `Ja — die letzten drei Ziffern sind 000, also ohne Rest durch 8 teilbar, und 1000 sowieso: ${n} ist teilbar.` });
          } else if (ja) {
            schritte.push(
              { text: `${z} / 2 = ${z / 2}` },
              { text: `${z / 2} / 2 = ${z / 4}` },
              { text: `${z / 4} / 2 = ${z / 8}` },
              { text: n < 1000
                ? `Ja — ${z} lässt sich dreimal glatt halbieren (bis ${z / 8}), also ist ${n} durch 8 teilbar.`
                : `Ja — ${z} lässt sich dreimal glatt halbieren (bis ${z / 8}), und 1000 ist durch 8 teilbar — also ist ${n} durch 8 teilbar.` },
            );
          } else if (z % 2 !== 0) {
            schritte.push({ text: `Nein — ${z} ist ungerade, nicht einmal halbierbar, also ist ${n} nicht durch 8 teilbar.` });
          } else {
            let aktuell = z;
            while (aktuell % 2 === 0) {
              schritte.push({ text: `${aktuell} / 2 = ${aktuell / 2}` });
              aktuell = aktuell / 2;
            }
            schritte.push({ text: n < 1000
              ? `Nein — bei ${aktuell} geht das Halbieren nicht mehr auf (${aktuell} ist ungerade), also ist ${n} nicht durch 8 teilbar.`
              : `Nein — bei ${aktuell} geht das Halbieren nicht mehr auf (${aktuell} ist ungerade), also ist ${z} und damit ${n} nicht durch 8 teilbar.` });
          }
          return schritte;
        });
      },
      html: `<p>1000 ist durch 8 teilbar ⇒ nur die letzten drei Ziffern zählen.</p>
        <p><b>Beispiel:</b> 5104 → 104 = 8·13 → teilbar.</p>
        <p><b>Sonderfall:</b> Halbieren dreimal: 104 → 52 → 26 → 13 klappt ohne Rest.</p>`,
    },
    {
      nr: 82, titel: "Teilbarkeit durch 9 (Quersumme)", prio: 3,
      gen(stufe) {
        return teilbarAufgabe(9, stufe, (n, ja) => {
          const q = quersumme(n);
          return `Quersumme ${q} → ${q % 9 === 0 ? "durch 9 teilbar" : `nicht durch 9 (Rest ${q % 9})`}`;
        }, (n, ja) => {
          const z = String(n).split("").map(Number);
          const q = quersumme(n);
          return [
            { text: `Quersumme bilden: ${z.join(" + ")} = ${q}.`, nr: 82 },
            ja
              ? { text: `Ja — Quersumme ${q} ist durch 9 teilbar (${q} / 9 = ${q / 9}), also auch ${n}.` }
              : { text: `Nein — Quersumme ${q} lässt bei 9 den Rest ${q % 9}, also nicht teilbar.` },
          ];
        });
      },
      html: `<p>Quersumme durch 9 teilbar ⇒ Zahl durch 9 teilbar.</p>
        <p><b>Beispiel:</b> 8127 → 18 → teilbar.</p>
        <p><b>Sonderfall:</b> 10 ≡ 1 mod 9 — deshalb ist n mod 9 = Quersumme mod 9 (Casten von Ziffernresten).</p>`,
    },
    {
      nr: 83, titel: "Teilbarkeit durch 11 (alternierende Quersumme)", prio: 2,
      gen(stufe) {
        return teilbarAufgabe(11, stufe, (n, ja) => {
          const a = altQuersumme(n);
          return `Alternierende Quersumme: ${MINUS(a)} → ${mod(a, 11) === 0 ? "durch 11 teilbar" : `nicht durch 11`}`;
        }, (n, ja) => {
          const z = String(n).split("").reverse().map(Number);
          const schritte = [{ text: `Ziffern von rechts abwechselnd plus/minus:`, nr: 83 }];
          let aktuell = z[0];
          for (let i = 1; i < z.length; i++) {
            const minus = i % 2 === 1;
            const neu = minus ? aktuell - z[i] : aktuell + z[i];
            schritte.push({ text: `${MINUS(aktuell)} ${minus ? "−" : "+"} ${z[i]} = ${MINUS(neu)}` });
            aktuell = neu;
          }
          schritte.push(ja
            ? { text: `Ja — ${MINUS(aktuell)} ist durch 11 teilbar, also auch ${n}.` }
            : { text: `Nein — ${MINUS(aktuell)} ist nicht durch 11 teilbar, also auch ${n} nicht.` });
          return schritte;
        });
      },
      html: `<p>Quersumme abwechselnd plus/minus; 0 oder Vielfaches von 11 ⇒ teilbar.</p>
        <p><b>Beispiel:</b> 9183: 9−1+8−3 = 13 → nein. 1089: 1−0+8−9 = 0 → ja.</p>
        <p><b>Sonderfall:</b> Grund: 10 ≡ −1 mod 11 — Nachbarziffern zählen entgegengesetzt.</p>`,
    },
    {
      nr: 84, titel: "Teilbarkeit durch 13", prio: 2,
      gen(stufe) {
        return teilbarAufgabe(13, stufe, (n, ja) => {
          const k = stellenKette(n, 4);
          const spur = k.texte.length ? `${k.texte.join(" → ")} → ` : "";
          /* R11 (L6): die Kette endet mit dem Endwert — ihn nicht noch
             einmal voranstellen („= 26 → 26“ → „= 26 →“). */
          const kopf = k.texte.length ? "" : `${MINUS(k.ende)} → `;
          let rest = restBegruendung(k.ende, 13);
          if (k.texte.length) {
            rest = rest.replace(`${k.ende} ist kleiner als`, "ist kleiner als");
          }
          const ziel = ja
            ? `${kopf}durch 13 teilbar`
            : `${kopf}${rest} → nicht durch 13`;
          return `Letzte Ziffer mal 4 dazu, bis erkennbar: ${spur}${ziel}`;
        }, (n, ja) => {
          const k = stellenKette(n, 4);
          const schritte = [{ text: `Regel: letzte Ziffer abtrennen, mit 4 multiplizieren, zum Rest addieren.`, nr: 84 }];
          k.texte.forEach((t) => schritte.push({ text: t }));
          schritte.push(ja
            ? { text: `Ja — ${MINUS(k.ende)} ist durch 13 teilbar, also auch ${n}.` }
            : { text: `Nein — ${restBegruendung(k.ende, 13)} — ${MINUS(k.ende)} ist nicht durch 13 teilbar, also auch ${n} nicht.` });
          return schritte;
        });
      },
      html: `<p>Letzte Ziffer abtrennen, vervierfachen, zum Rest addieren, wiederholen.</p>
        <p><b>Beispiel:</b> 195 → 19 + 20 = 39 = 3·13 → teilbar.</p>
        <p><b>Sonderfall:</b> Grund: 10a + b ≡ 0 mod 13 ⇔ a + 4b ≡ 0 (denn 10·4 ≡ 1 mod 13).</p>`,
    },
    {
      nr: 85, titel: "Teilbarkeit durch 25", prio: 2,
      gen(stufe) {
        return teilbarAufgabe(25, stufe, (n, ja) => {
          const z = n % 100;
          return `Endung ${String(z).padStart(2, "0")}: ${[0, 25, 50, 75].includes(z) ? "00/25/50/75 → teilbar" : "nicht 00/25/50/75"}`;
        }, (n, ja) => {
          const z = n % 100;
          return [
            { text: `Letzte zwei Ziffern von ${n}: ${String(z).padStart(2, "0")}.`, nr: 85 },
            ja
              ? { text: `Ja — Endung ${String(z).padStart(2, "0")} ist durch 25 teilbar, also auch ${n}.` }
              : { text: `Nein — Endung ${String(z).padStart(2, "0")} ist nicht durch 25 teilbar, also ${n} nicht.` },
          ];
        });
      },
      html: `<p>Endung 00, 25, 50 oder 75 ⇒ durch 25 teilbar (Viertel von 100).</p>
        <p><b>Beispiel:</b> 2375 → ja.</p>
        <p><b>Sonderfall:</b> Auch für 2^k·5^m-Teiler: die letzten m Stellen entscheiden (50, 125 umgekehrt).</p>`,
    },
    {
      nr: 86, titel: "Primfaktorzerlegung", prio: 3,
      gen(stufe) {
        const menge = stufe <= 1 ? [2, 3, 5, 7, 11, 13] : [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
        const k = stufe <= 1 ? 2 : stufe === 2 ? ri(2, 3) : 3;
        let n = 1;
        const faktoren = [];
        for (let i = 0; i < k; i++) {
          const p = wahle(menge);
          faktoren.push(p);
          n *= p;
        }
        faktoren.sort((a, b) => a - b);
        return {
          frage: `${n} in Primfaktoren`,
          antwort: faktoren,
          format: "faktoren",
          weg: `${n} = ${faktoren.join("×")}`,
          html: `<p>Teile durch die kleinsten Primfaktoren: ${n} →
            ${faktoren.map((p) => p).join(" × ")}.
            Erst 2er abräumen, dann 3er, dann 5er …</p>
            <p><b>Sonderfall:</b> Wiederholte Faktoren mitschreiben: 12 = 2×2×3 (nicht 2×6 — 6 ist nicht prim).</p>`,
        };
      },
      html: `<p>Zahl schrittweise durch die kleinsten Primzahlen teilen.</p>
        <p><b>Beispiel:</b> 195 = 3 × 5 × 13.</p>
        <p><b>Sonderfall:</b> Basis fürs Kürzen (Technik 43), für ggT, kgV und φ(n) (Technik 148).</p>`,
    },
    {
      nr: 87, titel: "Zweierpotenzen ausklammern", prio: 3,
      gen(stufe) {
        const k = ri(1, stufe <= 1 ? 3 : stufe === 2 ? 5 : 7);
        const odd = ri(1, 31) * 2 + 1;
        const n = 2 ** k * odd;
        return {
          frage: `Größte Zweierpotenz, die ${n} teilt`,
          antwort: 2 ** k,
          format: "int",
          weg: `${n} = 2^${k} × ${odd} → ${2 ** k}`,
          html: `<p>Halbiere ${n}, solange es glatt geht: ${k}-mal —
            übrig bleibt der ungerade Kern ${odd}. Größte Zweierpotenz: 2^${k} = ${2 ** k}.</p>
            <p><b>Sonderfall:</b> In der Krypto: der 2-Anteil (v₂(n)) steckt in φ(p^k) (Technik 149) und überall, wo mit Zweierpotenzen skaliert wird.</p>`,
        };
      },
      html: `<p>Den 2-Anteil einer Zahl abtrennen: wiederholt halbieren bis ungerade.</p>
        <p><b>Beispiel:</b> 96 = 2^5 × 3 → größte Zweierpotenz 32.</p>
        <p><b>Sonderfall:</b> Anzahl der Nullen am Ende = min(v₂, v₅) — z. B. 100: v₂ = 2, v₅ = 2.</p>`,
    },
    {
      nr: 88, titel: "Primzahltest bis zur Wurzel", prio: 3,
      gen(stufe) {
        const ja = Math.random() < 0.5;
        let n;
        if (ja) {
          n = wahle(stufe <= 2 ? PRIM_BIS_100 : [101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199]);
        } else {
          const a = ri(2, 9), b = ri(11, stufe <= 2 ? 20 : 31);
          n = a * b;
        }
        let teiler = null;
        for (let i = 2; i * i <= n; i++) if (n % i === 0) { teiler = i; break; }
        return {
          frage: `Ist ${n} prim?`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `Kein Teiler bis √${n} ≈ ${Math.floor(Math.sqrt(n))} → prim`
            : `${n} = ${teiler} × ${n / teiler} → nicht prim`,
          html: ja
            ? `<p>Probiere 2, 3, 5, 7 … bis √${n} ≈ ${Math.floor(Math.sqrt(n))}: kein Teiler — ${n} ist prim.</p>`
            : `<p>Ein Teiler genügt: ${n} = ${teiler} × ${n / teiler}. Nicht prim.</p>
               <p><b>Sonderfall:</b> Warum nur bis √n: wäre n = a·b mit a, b > √n, dann wäre a·b > n.</p>`,
        };
      },
      html: `<p>Teiler nur bis √n testen — ein gefundener Teiler beendet den Test.</p>
        <p><b>Beispiel:</b> 91: Teiler bis 9 — 7 teilt 91 ⇒ nicht prim.</p>
        <p><b>Sonderfall:</b> 91, 51, 57 sind die Klassiker, die prim aussehen, aber 7·13, 3·17, 3·19 sind.</p>`,
    },
    {
      nr: 89, titel: "Teiler systematisch auflisten", prio: 3,
      gen(stufe) {
        const p1 = wahle([2, 3, 5, 7]);
        /* Befund C.89: p1 und p2 können gleich sein → verschieden wählen,
           sonst stimmt die Teilerformel (e1+1)·(e2+1) nicht */
        let p2 = wahle([3, 5, 7, 11, 13]);
        while (p2 === p1) p2 = wahle([3, 5, 7, 11, 13]);
        const e1 = ri(1, stufe <= 1 ? 2 : 3), e2 = ri(1, stufe <= 1 ? 1 : 2);
        const n = p1 ** e1 * p2 ** e2;
        const t = teilerAnzahl(n);
        return {
          frage: `Wie viele Teiler hat ${n}?`,
          antwort: t,
          format: "int",
          weg: `${n} = ${p1}^${e1} × ${p2}^${e2} → (${e1}+1)·(${e2}+1) = ${e1 + 1}·${e2 + 1} = ${t}`,
          html: `<p>${n} = ${p1}^${e1} × ${p2}^${e2}. Jeder Teiler wählt pro Primzahl einen Exponenten 0…e.
            Also (${e1}+1)·(${e2}+1) = ${t} Teiler.</p>
            <p><b>Sonderfall:</b> Aufzählen in Paaren (d, n/d) bis √n — für kleine Zahlen schneller als die Formel.</p>`,
        };
      },
      html: `<p>Teiler aus der Primfaktorzerlegung ableiten oder bis √n paarweise auflisten.</p>
        <p><b>Beispiel:</b> 12: 1, 2, 3, 4, 6, 12 — sechs Teiler.</p>
        <p><b>Sonderfall:</b> Quadratzahlen haben eine ungerade Teileranzahl (√n paart mit sich selbst).</p>`,
    },
    {
      nr: 90, titel: "Teileranzahl-Formel", prio: 2,
      gen(stufe) {
        const e1 = ri(1, stufe <= 1 ? 3 : 5), e2 = ri(1, stufe <= 1 ? 2 : 3);
        const p1 = wahle([2, 3]), p2 = wahle([5, 7, 11]);
        const t = (e1 + 1) * (e2 + 1);
        return {
          frage: `${p1}^${e1} × ${p2}^${e2} — wie viele Teiler?`,
          antwort: t,
          format: "int",
          weg: `(${e1}+1) × (${e2}+1) = ${e1 + 1} × ${e2 + 1} = ${t}`,
          html: `<p>Exponenten plus 1 multiplizieren: (${e1}+1)·(${e2}+1) = ${t}.
            Jeder Primfaktor kann mit Exponent 0 bis ${e1} bzw. ${e2} vertreten sein.</p>
            <p><b>Sonderfall:</b> Für n = p^k: k+1 Teiler (1, p, p², …). Beispiel: 2^3 × 3^2 → 4 × 3 = 12.</p>`,
        };
      },
      html: `<p>n = p^a · q^b ⇒ (a+1)(b+1) Teiler — Exponenten plus eins, multiplizieren.</p>
        <p><b>Beispiel:</b> 2^3 × 3^2 besitzt 4 × 3 = 12 Teiler.</p>
        <p><b>Sonderfall:</b> Formel gilt für beliebige Produkte — jeder Exponent spendiert seinen Faktor.</p>`,
    },
    {
      nr: 91, titel: "ggT bestimmen", prio: 3,
      gen(stufe) {
        const a = ri(12, stufe <= 1 ? 99 : stufe === 2 ? 299 : 999);
        const b = ri(12, stufe <= 1 ? 99 : stufe === 2 ? 299 : 999);
        const g = ggT(a, b);
        return {
          frage: `ggT(${a}, ${b})`,
          antwort: g,
          format: "int",
          weg: `Euklid: ggT(${a}, ${b}) = ggT(${b}, ${a % b}) = … = ${g}`,
          html: `<p>Euklidischer Algorithmus: das Größere modulo das Kleinere, weiter mit dem Rest —
            der letzte Rest ≠ 0 ist der ggT: ${g}.</p>
            <p><b>Sonderfall:</b> Schneller Start: erst gemeinsame 2er/5er wegkürzen, dann Euklid.</p>`,
        };
      },
      html: `<p>Euklid: (a, b) → (b, a mod b), bis Rest 0; der letzte Rest ≠ 0 ist der ggT.</p>
        <p><b>Beispiel:</b> ggT(84, 126): (126, 84) → (84, 42) → (42, 0) → 42.</p>
        <p><b>Sonderfall:</b> Herzstück der Krypto-Arithmetik: Inverse existieren genau bei ggT = 1 (Technik 116).</p>`,
    },
    {
      nr: 92, titel: "kgV bestimmen", prio: 3,
      gen(stufe) {
        const a = ri(6, stufe <= 1 ? 40 : stufe === 2 ? 90 : 199);
        const b = ri(6, stufe <= 1 ? 40 : stufe === 2 ? 90 : 199);
        const l = kgV(a, b);
        return {
          frage: `kgV(${a}, ${b})`,
          antwort: l,
          format: "int",
          weg: `${a}·${b}/ggT(${a}, ${b}) = ${a * b}/${ggT(a, b)} = ${l}`,
          html: `<p>kgV = Produkt / ggT: ${a}·${b} = ${a * b}, geteilt durch ggT ${ggT(a, b)} → ${l}.</p>
            <p><b>Sonderfall:</b> kgV ist der „gemeinsame Nenner“ von Bruchadditionen (Technik 46)
            und die Periodenlänge kombinierter Zyklen.</p>`,
        };
      },
      html: `<p>kgV(a, b) = a·b / ggT(a, b).</p>
        <p><b>Beispiel:</b> kgV(12, 18) = 216/6 = 36.</p>
        <p><b>Sonderfall:</b> Teilerfremde Zahlen: kgV = Produkt (ggT = 1).</p>`,
    },
    {
      nr: 93, titel: "Teilerfremdheit erkennen", prio: 3,
      gen(stufe) {
        const ja = Math.random() < 0.5;
        let a = ri(6, stufe <= 2 ? 99 : 999), b = ri(6, stufe <= 2 ? 99 : 999);
        if (ja) { while (ggT(a, b) !== 1) b = ri(6, stufe <= 2 ? 99 : 999); }
        else { const g = wahle([2, 3, 5, 7]); a = g * ri(2, 15); b = g * ri(2, 15); }
        const g = ggT(a, b);
        return {
          frage: `Sind ${a} und ${b} teilerfremd?`,
          antwort: g === 1,
          format: "bool",
          weg: `ggT(${a}, ${b}) = ${g} → ${g === 1 ? "teilerfremd" : `gemeinsamer Teiler ${g}`}`,
          html: `<p>Teilerfremd heißt ggT = 1. Euklid auf ${a} und ${b} gibt ggT = ${g}
            — ${g === 1 ? "die Zahlen teilen keinen Primfaktor." : `gemeinsamer Faktor ${g}.`}</p>
            <p><b>Sonderfall:</b> In der Krypto die Voraussetzung für Inverse mod n (Technik 114): teilerfremd ⇔ invertierbar.</p>`,
        };
      },
      html: `<p>Teilerfremd (koprim): ggT = 1 — per Euklid in Sekunden prüfbar.</p>
        <p><b>Beispiel:</b> ggT(35, 64) = 1 → teilerfremd.</p>
        <p><b>Sonderfall:</b> Zwei verschiedene Primzahlen sind immer teilerfremd; n und n+1 auch.</p>`,
    },
    {
      nr: 94, titel: "Differenz zweier Quadrate (Faktorisieren)", prio: 3,
      gen(stufe) {
        const m = stufe <= 1 ? ri(7, 15) : stufe === 2 ? ri(16, 40) : ri(41, 99);
        const d = ri(1, stufe <= 1 ? 4 : stufe === 2 ? 9 : 19);
        const n = m * m - d * d;
        /* Befund B.94: gefragt und berechnet wird das Paar am nächsten
           an √n (beide > 1, gleiche Parität) — nicht das Konstruktionspaar */
        const p = paarNaheWurzel(n);
        return {
          frage: `${n} = ? × ? (Faktorpaar am nächsten an √${n})`,
          antwort: [p.x, p.y],
          format: "faktoren",
          weg: `ab ⌈√${n}⌉ = ${p.a0}${p.kette.length ? `: ${p.kette.join(", ")} — ` : `: `}` +
            `${p.a}² − ${n} = ${p.a * p.a - n} = ${p.b}² → (${p.x})(${p.y})`,
          html: `<p>Suche ab ⌈√${n}⌉ = ${p.a0} das erste Quadrat: ${p.a}² − ${n} = ${p.a * p.a - n} = ${p.b}².
            Also ${n} = (${p.a}−${p.b})(${p.a}+${p.b}) = ${p.x} × ${p.y} — das Paar am nächsten an √${n}.</p>
            <p><b>Sonderfall:</b> Ungerade Zahlen: n = ((n+1)/2)² − ((n−1)/2)² — jede ungerade Zahl ≥ 9 klappt so auf.</p>`,
        };
      },
      html: `<p>n = a² − b² = (a+b)(a−b) — Faktorisieren über Quadrate in der Nähe.</p>
        <p><b>Beispiel:</b> 143 = 144 − 1 = 11 × 13.</p>
        <p><b>Sonderfall:</b> Zahlen ≡ 2 mod 4 (6, 10, 14, …) sind NICHT als Quadratdifferenz darstellbar.</p>`,
    },
    {
      nr: 95, titel: "Fermat-Faktorisierung", prio: 2,
      gen(stufe) {
        const m = stufe <= 2 ? ri(7, 30) : ri(31, 60);
        /* Befund B.95: nie n ≤ 0 → d < m sicherstellen (m−d ≥ 2) */
        const d = ri(1, Math.min(stufe <= 1 ? 3 : 8, m - 2));
        const n = (m - d) * (m + d);
        /* Befund B.95: das Paar am nächsten an √n berechnen — Fermat
           startet wirklich bei ⌈√n⌉ und zählt hoch */
        const p = paarNaheWurzel(n);
        return {
          frage: `${n} = ? × ? (Faktorpaar per Fermat, am nächsten an √${n})`,
          antwort: [p.x, p.y],
          format: "faktoren",
          weg: `Start bei ⌈√${n}⌉ = ${p.a0}${p.kette.length ? `: ${p.kette.join(", ")} — ` : `: `}` +
            `${p.a}² − ${n} = ${p.a * p.a - n} = ${p.b}² → (${p.a} − ${p.b})(${p.a} + ${p.b}) = ${p.x} × ${p.y}`,
          html: `<p>Fermat: suche a mit a² − n = Quadrat, ab ⌈√${n}⌉ = ${p.a0} hochzählen.
            ${p.kette.length ? `${p.kette.join(", ")} — ` : ``}bei a = ${p.a}: ${p.a}² − ${n} = ${p.a * p.a - n} = ${p.b}².
            Faktoren: ${p.a} − ${p.b} = ${p.x} und ${p.a} + ${p.b} = ${p.y}.</p>
            <p><b>Sonderfall:</b> Am schnellsten, wenn die Faktoren nahe beieinander liegen — RSA mit „schlechten“ Primzahlen fällt genau darauf rein.</p>`,
        };
      },
      html: `<p>a = ⌈√n⌉ hochzählen, bis a² − n ein Quadrat ist; Faktoren = a ± b.</p>
        <p><b>Beispiel:</b> 91: ⌈√91⌉ = 10, 100 − 91 = 9 = 3² → 7 × 13.</p>
        <p><b>Sonderfall:</b> Effizient für Faktoren nahe √n — das ist der historische RSA-Killer.</p>`,
    },
  ],
});
