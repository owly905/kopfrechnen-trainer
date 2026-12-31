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
      /* T4.5/TN3: immer ≤ 4 Ziffern — der Anstieg kommt über Fallklassen:
         Stufe 1 kleine klare Fälle, später knappe Fälle, bei denen eine
         andere Teilbarkeits-Regel lockt (Endziffer 5, Quersumme durch 3)
         und trotzdem nur die Endziffer entscheidet. */
      gen(sg) {
        const ja = Math.random() < 0.5;
        const st = sg === 1 ? ri(2, 3) : sg === 2 ? ri(3, 4) : 4;
        const min = 10 ** (st - 1);
        let n = ri(min, min * 10 - 1);
        if (ja) {
          n -= n % 2;                        /* Endziffer gerade */
          if (sg >= 2) {
            /* Andere Regel lockt: Quersumme durch 3 auf gerader Zahl. */
            let t = 0, ok = false;
            do { n = 2 * ri(Math.ceil(min / 2), (min * 10 - 2) / 2); ok = quersumme(n) % 3 === 0; }
            while (!ok && ++t < 99);
          }
        } else {
          if (n % 2 === 0) n += 1;           /* Endziffer ungerade */
          if (sg >= 2) {
            /* Eine andere Regel sagt „fast ja“ — die Endziffer widerspricht. */
            if (Math.random() < 0.5) {
              n = 10 * ri(min / 10, min - 1) + 5;
            } else {
              let t = 0, ok = false;
              do { n = 2 * ri(Math.ceil(min / 2), (min * 10 - 2) / 2) + 1; ok = quersumme(n) % 3 === 0; }
              while (!ok && ++t < 99);
            }
          }
        }
        const endz = n % 10;
        const mehr = sg === 1 ? ri(0, 1) : [0, 1, 1, 1, 2][ri(0, 4)];  /* Zusatz-Schritte: Ränder dünn */
        const schritte = [{ text: `Endziffer von ${n} ansehen: ${endz}.`, nr: 75 }];
        if (sg === 1) {
          if (mehr === 1) {
            schritte.push({ text: "Gerade Endziffern sind 0, 2, 4, 6, 8 — alle anderen nicht." });
          }
        } else {
          if (mehr >= 1) {
            schritte.push({ text: "Die anderen Ziffern zählen nicht — die Endziffer entscheidet allein." });
          }
          if (mehr === 2) {
            schritte.push({ text: endz === 5
              ? "Erster Blick trügt: 5 klingt nach durch 5, ist aber ungerade."
              : `Erster Blick trügt: Quersumme ${quersumme(n)} wäre durch 3 — hier egal.` });
          }
        }
        schritte.push(ja
          ? { text: `Ja — Endziffer ${endz} ist gerade, also durch 2 teilbar.` }
          : { text: `Nein — Endziffer ${endz} ist ungerade, also nicht durch 2 teilbar.` });
        return {
          frage: `Ist ${n} durch 2 teilbar?`,
          antwort: ja,
          format: "bool",
          weg: `Endziffer ${endz} ist ${ja ? "gerade" : "ungerade"} → ${ja ? "teilbar" : "nicht teilbar"}`,
          html: `<p>Nur die Endziffer ansehen: ${ja ? "gerade ⇒ teilbar" : "ungerade ⇒ nicht teilbar"}.</p>
            <p>Regel, Beispiel und Sonderfälle stehen im Lexikon unter dieser Technik.</p>`,
          schritte,
        };
      },
      html: `<p>Gerade Endziffer (0, 2, 4, 6, 8) ⇒ durch 2 teilbar.</p>
        <p><b>Beispiel:</b> 346 → ja; 347 → nein.</p>
        <p><b>Sonderfall:</b> In der Krypto: n gerade ⇔ n mod 2 = 0 — das unterste Bit sagt es (Technik 179).</p>`,
    },
    {
      nr: 76, titel: "Teilbarkeit durch 3 (Quersumme)", prio: 3,
      /* T4.5/TN3: immer ≤ 4 Ziffern; knappe Fälle statt mehr Stellen —
         Quersumme knapp am Vielfachen, auf den oberen Stufen der
         Regelkonflikt „gerade/ungerade sagt hier nichts“ (873 ist
         ungerade und trotzdem durch 3). */
      gen(sg) {
        const ja = Math.random() < 0.5;
        const st = sg === 1 ? ri(2, 3) : sg === 2 ? ri(3, 4) : 4;
        const min = 10 ** (st - 1);
        let n;
        if (ja) {
          /* sg 2/3 auch mal ungerade Vielfache — der Gerade/Ungerade-Blick täuscht */
          n = st === 4
            ? 3 * (2 * ri(168, 1666) + 1)
            : 3 * ri(Math.ceil((min + 2) / 3), Math.floor((min * 10 - 1) / 3));
        } else {
          let t = 0, ok = false;
          do {
            n = ri(min, min * 10 - 1);
            ok = quersumme(n) % 3 !== 0 && (sg === 1 || quersumme(n) >= 12);
          } while (!ok && ++t < 99);
        }
        const z = String(n).split("").map(Number);
        const q = quersumme(n), rest = q % 3;
        const mehr = sg === 1 ? ri(0, 1) : [0, 1, 1, 1, 2][ri(0, 4)];  /* Zusatz-Schritte: Ränder dünn */
        const schritte = [{ text: `Quersumme bilden: ${z.join(" + ")} = ${q}.`, nr: 76 }];
        if (sg === 1) {
          if (mehr === 1) {
            schritte.push({ text: "Für durch 3 zählt die Quersumme, nicht die Endziffer." });
          }
        } else {
          if (mehr >= 1) {
            schritte.push(rest === 0
              ? { text: `${q} ist durch 3 teilbar (${q} / 3 = ${q / 3}).` }
              : { text: `${q} lässt bei 3 den Rest ${rest} (3 × ${Math.floor(q / 3)} = ${q - rest}).` });
          }
          if (mehr === 2) {
            schritte.push({ text: `Erster Blick: ${n} ist ${n % 2 === 0 ? "gerade" : "ungerade"} — bei durch 3 egal.` });
          }
        }
        schritte.push(ja
          ? { text: `Ja — Quersumme ${q} ist durch 3 teilbar, also auch ${n}.` }
          : { text: `Nein — Quersumme ${q} lässt bei 3 den Rest ${rest}, also nicht teilbar.` });
        return {
          frage: `Ist ${n} durch 3 teilbar?`,
          antwort: ja,
          format: "bool",
          weg: `Quersumme von ${n} ist ${q} → ${rest === 0 ? "durch 3 teilbar" : `nicht durch 3 (Rest ${rest})`}`,
          html: `<p>Quersumme prüfen: ${q} → ${rest === 0 ? "durch 3 teilbar" : `Rest ${rest}`}. Gerade/ungerade sagt hier nichts.</p>
            <p>Regel, Beispiel und Sonderfälle stehen im Lexikon unter dieser Technik.</p>`,
          schritte,
        };
      },
      html: `<p>Quersumme durch 3 teilbar ⇒ Zahl durch 3 teilbar.</p>
        <p><b>Beispiel:</b> 3465 → 3+4+6+5 = 18 → teilbar.</p>
        <p><b>Sonderfall:</b> Die Quersumme darfst du weiter reduzieren: 18 → 9. Grund: 10 ≡ 1 mod 3.</p>`,
    },
    {
      nr: 77, titel: "Teilbarkeit durch 4 (letzte zwei Ziffern)", prio: 3,
      /* T4.5/TN3: immer ≤ 4 Ziffern; Anstieg über knappe Fälle und den
         Regelkonflikt „durch 2 ja, durch 4 nein“ (714: 14 ist gerade,
         lässt aber Rest) — nicht über mehr Stellen. */
      gen(sg) {
        const ja = Math.random() < 0.5;
        const st = sg === 1 ? ri(2, 3) : sg === 2 ? ri(3, 4) : 4;
        const kopf = st === 2 ? 0
          : sg === 1 ? (Math.random() < 0.5 ? 0 : 100 * ri(1, 9))
          : 10 ** (st - 1) * ri(1, 9);
        /* letzte zwei Ziffern: ja Vielfaches von 4, nein gerade ohne 4 (knapp) */
        const b = ja
          ? 4 * ri(sg === 3 ? 1 : 3, 24)
          : sg === 1 ? 2 * ri(6, 48) + 1
          : 4 * ri(sg === 2 ? 3 : 0, 24) + 2;
        const n = kopf + b;
        const gerade = n % 2 === 0;
        const schritte = [
          { text: `Letzte zwei Ziffern von ${n} ansehen: ${String(b).padStart(2, "0")}.`, nr: 77 },
        ];
        const mehr = sg === 1 ? ri(0, 1) : [0, 1, 1, 1, 2][ri(0, 4)];  /* Zusatz-Schritte: Ränder dünn */
        if (sg >= 2) {
          schritte.push({ text: `Erster Blick: ${n} ist ${gerade ? "gerade" : "ungerade"} — ${gerade ? "hilft nicht, durch 4 fragt die letzten zwei Ziffern" : "ungerade ⇒ nicht durch 4"}.` });
        }
        if (sg === 1 && mehr === 1) {
          schritte.push({ text: "Der Kopf ist immer durch 4 (100, 1000 …) — die letzten zwei Ziffern zählen." });
        }
        if (sg >= 2 && mehr >= 1) {
          schritte.push({ text: "Der Kopf ist durch 4 (100 ist durch 4) — nur die letzten zwei Ziffern zählen." });
        }
        if (sg >= 2 && mehr === 2) {
          schritte.push({ text: `Merke — nur ${b} entscheidet: ${b} ist ${b % 4 === 0 ? "" : "nicht "}durch 4, also ${n} ${b % 4 === 0 ? "auch" : "nicht"}.` });
        }
        if (ja) {
          schritte.push({ text: `${b} ist durch 4 teilbar (${b} / 4 = ${b / 4}).` });
          schritte.push({ text: `Ja — ${b} ist durch 4, ${kopf ? "100 auch, also " + n : "also " + n}.` });
        } else {
          const r = b % 4;
          schritte.push({ text: `${b} lässt bei 4 den Rest ${r} (4 × ${(b - r) / 4} = ${b - r}).` });
          schritte.push({ text: `Nein — ${b} lässt Rest ${r} stehen, also ${n} nicht durch 4 teilbar.` });
        }
        return {
          frage: `Ist ${n} durch 4 teilbar?`,
          antwort: ja,
          format: "bool",
          weg: `Letzte zwei Ziffern: ${String(b).padStart(2, "0")} → ${b % 4 === 0 ? "durch 4 teilbar" : `nicht durch 4 (Rest ${b % 4})`}`,
          html: `<p>Letzte zwei Ziffern: ${String(b).padStart(2, "0")} → ${b % 4 === 0 ? "durch 4 teilbar" : `Rest ${b % 4}`}. Gerade allein reicht nicht.</p>
            <p>Regel, Beispiel und Sonderfälle stehen im Lexikon unter dieser Technik.</p>`,
          schritte,
        };
      },
      html: `<p>Nur die letzten zwei Ziffern prüfen: 100 ist durch 4 teilbar.</p>
        <p><b>Beispiel:</b> 1312 → 12 → teilbar.</p>
        <p><b>Sonderfall:</b> Analog durch 8: letzte drei Ziffern (Technik 81), durch 2^k: letzte k Ziffern.</p>`,
    },
    {
      nr: 78, titel: "Teilbarkeit durch 5", prio: 3,
      /* T4.5/TN3: immer ≤ 4 Ziffern; knappe Endziffern (4/6, dann 1/9 —
         direkt an 0 und 5 dran) und auf Stufe 7+ der Konflikt „durch 3
         ja, durch 5 nein“ bzw. „durch 2 nein, durch 5 ja“ statt mehr
         Stellen. */
      gen(sg) {
        const ja = Math.random() < 0.5;
        const st = sg === 1 ? ri(2, 3) : sg === 2 ? ri(3, 4) : 4;
        let n = 10 * ri(10 ** (st - 2), 10 ** (st - 1) - 1), aside = "";
        if (ja) {
          n += [0, 5][ri(0, 1)];
          if (sg >= 2) {
            aside = n % 10 === 5
              ? "5 macht die Zahl ungerade (durch 2 nein) — für durch 5 genau richtig"
              : "0 passt auch zu durch 2 und durch 10";
          }
        } else {
          n += sg === 1 ? [2, 3, 7, 8][ri(0, 3)] : sg === 2 ? [4, 6][ri(0, 1)] : [1, 9][ri(0, 1)];
          if (sg >= 2) {
            if (sg === 3) {
              /* Andere Regel lockt: Quersumme durch 3, gefragt ist durch 5. */
              let t = 0, ok = false;
              do { n = 10 * ri(10 ** (st - 2), 10 ** (st - 1) - 1) + [1, 9][ri(0, 1)]; ok = quersumme(n) % 3 === 0; }
              while (!ok && ++t < 40);
              if (ok) aside = `Quersumme ${quersumme(n)} wäre durch 3 — gefragt ist durch 5`;
            }
            if (!aside) aside = `knapp an ${sg === 2 ? 5 : 0} dran: ${n % 10} zählt trotzdem nicht`;
          }
        }
        const e = n % 10;
        const mehr = sg === 1 ? ri(0, 1) : [0, 1, 1, 1, 2][ri(0, 4)];  /* Zusatz-Schritte: Ränder dünn */
        const schritte = [{ text: `Endziffer von ${n} ansehen: ${e}.`, nr: 78 }];
        if (sg === 1) {
          if (mehr === 1) {
            schritte.push({ text: "Nur 0 und 5 sind erlaubte Endziffern — alle anderen nicht." });
          }
        } else {
          if (mehr >= 1) {
            schritte.push({ text: "Knapp dran zählt nicht — nur genau 0 oder genau 5." });
          }
          if (mehr === 2) {
            schritte.push({ text: `Erster Blick: ${aside}.` });
          }
        }
        schritte.push(ja
          ? { text: `Ja — Endziffer ${e} passt zur Regel (0 oder 5), also durch 5 teilbar.` }
          : { text: `Nein — Endziffer ${e} ist weder 0 noch 5, also nicht durch 5 teilbar.` });
        return {
          frage: `Ist ${n} durch 5 teilbar?`,
          antwort: ja,
          format: "bool",
          weg: `Endziffer ${e}: ${ja ? "0 oder 5 → teilbar" : "weder 0 noch 5 → nicht teilbar"}`,
          html: `<p>Endziffer ${e} — ${ja ? "0 oder 5 ⇒ teilbar" : "weder 0 noch 5 ⇒ nicht teilbar"}.</p>
            <p>Regel, Beispiel und Sonderfälle stehen im Lexikon unter dieser Technik.</p>`,
          schritte,
        };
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
            /* TN3: Stufe 1 kompakt — die dreifache Halbierung läuft als
               Kette in einem Schritt (jeweils mit vollem Operanden). */
            schritte.push({ text: `${z} / 2 = ${z / 2}, ${z / 2} / 2 = ${z / 4}, ${z / 4} / 2 = ${z / 8}.` });
            schritte.push({ text: n < 1000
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
        const menge = stufe <= 1 ? [2, 3, 5, 7, 11] : [2, 3, 5, 7, 11, 13];
        const kMin = stufe <= 1 ? 2 : stufe === 2 ? 2 : 3;
        const kMax = stufe <= 1 ? 3 : stufe === 2 ? 3 : 4;
        const grenze = stufe <= 1 ? 200 : stufe === 2 ? 2000 : 20000;
        let faktoren, n;
        do {
          const k = ri(kMin, kMax);
          faktoren = [];
          n = 1;
          for (let i = 0; i < k; i++) {
            const p = wahle(menge);
            faktoren.push(p);
            n *= p;
          }
        } while (n > grenze);
        faktoren.sort((a, b) => a - b);
        /* Weg: von klein nach groß teilen; was übrig bleibt, ist prim. */
        const teilungen = [];
        let rest = n;
        for (const p of [2, 3, 5, 7, 11, 13]) {
          while (rest > p && rest % p === 0) { teilungen.push({ von: rest, p, nach: rest / p }); rest /= p; }
          if (rest === p) break;
        }
        const wegTeile = teilungen.map((d) => `${d.von} / ${d.p} = ${d.nach}`).join(", ");
        const schritte = [];
        for (let i = 0; i < teilungen.length; i += 2) {
          schritte.push({ text: teilungen.slice(i, i + 2).map((d) => `${d.von} / ${d.p} = ${d.nach}`).join(", ") });
        }
        schritte[0].nr = 86;
        schritte.push({ text: `${rest} ist prim.` });
        schritte.push({ text: `Also ${n} = ${faktoren.join("×")} (aufsteigend).` });
        return {
          frage: `${n} in Primfaktoren`,
          antwort: faktoren,
          format: "faktoren",
          weg: `${wegTeile} — ${rest} ist prim, also ${n} = ${faktoren.join("×")}`,
          html: `<p>Von klein nach groß teilen: ${wegTeile}. ${rest} ist prim, also ${n} = ${faktoren.join("×")}.</p>
            <p><b>Sonderfall:</b> Wiederholte Faktoren alle mitschreiben: 12 = 2×2×3 (nicht 2×6 — 6 ist nicht prim).</p>`,
          schritte,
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
        const kernMax = stufe <= 1 ? 30 : stufe === 2 ? 99 : 200;
        const odd = 2 * ri(1, Math.floor((kernMax - 1) / 2)) + 1;
        const n = 2 ** k * odd;
        /* Halbier-Kette bis zum ungeraden Kern. */
        const kette = [n];
        for (let i = 0; i < k; i++) kette.push(kette[i] / 2);
        const schritte = [];
        for (let i = 0; i < k; i++) schritte.push({ text: `${kette[i]} / 2 = ${kette[i + 1]}` });
        schritte[0].nr = 87;
        schritte.push({ text: k === 1
          ? "Einmal halbiert: die größte Zweierpotenz ist 2 (nur eine Zwei)."
          : `${k}-mal halbiert: ${Array(k).fill("2").join("×")} = ${2 ** k} (größte Zweierpotenz).` });
        return {
          frage: `Größte Zweierpotenz, die ${n} teilt`,
          antwort: 2 ** k,
          format: "int",
          weg: `${kette.join(" → ")} — ${k}-mal halbiert → 2^${k} = ${2 ** k}`,
          html: `<p>${n} wiederholt glatt halbieren: ${kette.join(" → ")} — ${odd} ist ungerade. ${k}-mal halbiert: also 2^${k} = ${2 ** k}.</p>
            <p><b>Sonderfall:</b> In der Krypto: der 2-Anteil (v₂(n)) steckt in φ(p^k) (Technik 149) und überall, wo mit Zweierpotenzen skaliert wird.</p>`,
          schritte,
        };
      },
      html: `<p>Den 2-Anteil einer Zahl abtrennen: wiederholt halbieren bis ungerade.</p>
        <p><b>Beispiel:</b> 96 = 2^5 × 3 → größte Zweierpotenz 32.</p>
        <p><b>Sonderfall:</b> Anzahl der Nullen am Ende = min(v₂, v₅) — z. B. 100: v₂ = 2, v₅ = 2.</p>`,
    },
    {
      nr: 88, titel: "Primzahltest bis zur Wurzel", prio: 3,
      gen(stufe) {
        /* AUFTRAG N5: Werträume verbreitern — leicht bis 60, normal bis
           170, schwer bis 400 (dort teilen auch 17 und 19). */
        const grenze = stufe <= 1 ? 60 : stufe === 2 ? 170 : 400;
        const reihe = [];
        for (let t = 2; t * t <= grenze; t++) if (istPrim(t)) reihe.push(t);
        let ja, n;
        do {
          ja = Math.random() < 0.5;
          if (ja) {
            n = primZufall(11, grenze);
          } else {
            /* Kleinster Primteiler p aus der Reihe (ohne 2 — gerade
               Zahlen verraten sich sofort), u ohne Primteiler < p, damit
               p wirklich der kleinste Teiler ist und die Probe bei p endet.
               u darf selbst zusammengesetzt sein (z. B. 3 × 15 = 45). */
            const p = wahle(reihe.filter((t) => t > 2));
            const us = [];
            for (let u = p; p * u <= grenze; u++) {
              let ok = true;
              for (let t = 2; t < p; t++) if (u % t === 0) { ok = false; break; }
              if (ok) us.push(u);
            }
            n = p * wahle(us);
          }
        } while (n < 11);
        /* N5: im ersten Schritt nur die nötigen Teiler — bis zur Wurzel:
           bei 33 sind das 2, 3, 5 (Wurzel ≈ 5,7), nicht 13. */
        const wN = Math.floor(Math.sqrt(n));
        const kandidaten = reihe.filter((t) => t <= wN);
        const schritte = [{ text: `Prüfung bis zur Wurzel: Wurzel aus ${n} liegt bei etwa ${wN} — teste ${kandidaten.join(", ")}.`, nr: 88 }];
        /* P1 (Prüfer): 2 und 5 mit Worten prüfen — ein Schritt statt
           zwei Divisionen, so bleiben es höchstens 9 Schritte. */
        schritte.push({ text: `${n} ist ${n % 2 ? "ungerade" : "gerade"}${n % 5 ? " und endet nicht auf 0 oder 5" : " und endet auf 0 oder 5"} — ${n % 5 ? "2 und 5 teilen nicht." : "2 teilt nicht, 5 teilt."}` });
        let teiler = null;
        for (const t of kandidaten) {
          /* 2 und 5 sind wörtlich geprüft — nur Division, wenn es wirklich zutrifft. */
          if (t === 2 && n % 2 !== 0) continue;
          if (t === 5 && n % 5 !== 0) continue;
          if (n % t === 0) { teiler = t; break; }
          const q = Math.floor(n / t);
          schritte.push({ text: `${t} passt ${q}-mal in ${n} — ${t} × ${q} = ${t * q}, ${n} − ${t * q} = ${n % t}, Rest ${n % t}.` });
        }
        /* N6-Prüfer: der entscheidende Teilertest selbst zeigen, nicht nur
           die Faktorisierung im Fazit. */
        if (teiler !== null) schritte.push({ text: `${teiler} × ${n / teiler} = ${n} — geht glatt auf.` });
        schritte.push(ja
          ? { text: `Ja — kein Teiler bis etwa ${wN} gefunden.` }
          : { text: `Nein — ${n} = ${teiler} × ${n / teiler}.` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `Ist ${n} prim?`,
          antwort: ja,
          format: "bool",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Warum nur bis zur Wurzel: wäre n = a·b mit a, b > Wurzel aus n, dann wäre a·b > n.</p>`,
          schritte,
        };
      },
      html: `<p>Teiler nur bis √n testen — ein gefundener Teiler beendet den Test.</p>
        <p><b>Beispiel:</b> 91: Teiler bis 9 — 7 teilt 91 ⇒ nicht prim.</p>
        <p><b>Sonderfall:</b> 91, 51, 57 sind die Klassiker, die prim aussehen, aber 7·13, 3·17, 3·19 sind.</p>`,
    },
    {
      nr: 89, titel: "Teiler systematisch auflisten", prio: 3,
      gen(stufe) {
        /* Erst zerlegen, dann Teiler als Paare (d, n/d) auflisten — die
           Formel „Exponent + 1 multiplizieren" gehört zu Technik 90.
           Zahlen so, dass die Paarliste kurz bleibt: höchstens 12 Teiler. */
        const grenze = stufe <= 1 ? 100 : stufe === 2 ? 400 : 900;
        const maxE = stufe <= 1 ? 2 : 3;
        const pool = stufe <= 1 ? [2, 3, 5, 7, 11] : [2, 3, 5, 7, 11, 13];
        let n, faktoren;
        do {
          const ps = mischen(pool).slice(0, stufe === 1 ? wahle([2, 3]) : wahle([2, 2, 3]));
          faktoren = [];
          ps.forEach((p) => {
            for (let i = 0, e = ri(1, maxE); i < e; i++) faktoren.push(p);
          });
          n = faktoren.reduce((a, b) => a * b, 1);
        } while (n > grenze || teilerAnzahl(n) > 12);
        faktoren.sort((a, b) => a - b);
        const w = Math.floor(Math.sqrt(n));
        /* Alle Teiler aus den Primfaktoren bilden, die kleinen behalten. */
        const alle = [1];
        faktoren.forEach((p) => alle.slice().forEach((d) => alle.push(d * p)));
        const klein = [...new Set(alle)].filter((d) => d <= w).sort((a, b) => a - b);
        const sortiert = [...new Set(alle)].sort((a, b) => a - b);
        const t = sortiert.length;
        const paare = klein.map((d) => `${d} × ${n / d} = ${n}`);
        const schritte = [
          { text: `Zerlegen: ${n} = ${faktoren.join("×")}.`, nr: 86 },
          { text: `Aus ${faktoren.join("×")} sind die Teiler bis zur Wurzel: ${klein.join(", ")}.` },
        ];
        for (let i = 0; i < paare.length; i += 3) {
          schritte.push({ text: paare.slice(i, i + 3).join(", ") });
        }
        schritte.push({ text: `Also ${t} Teiler: ${sortiert.join(", ")}.` });
        return {
          frage: `Wie viele Teiler hat ${n}?`,
          antwort: t,
          format: "int",
          weg: `Zerlegen: ${n} = ${faktoren.join("×")}. Teiler bis ${w}: ${klein.join(", ")}` +
            ` — ${paare.join(", ")} — also ${t} Teiler.`,
          html: `<p>Erst zerlegen (${n} = ${faktoren.join("×")}), dann Teiler als Paare auflisten:
            ${paare.join(", ")} — ${t} Teiler.
            Schneller geht es mit der Formel (Technik 90).</p>
            <p><b>Sonderfall:</b> Quadratzahlen haben eine ungerade Teileranzahl (√n paart mit sich selbst).</p>`,
          schritte,
        };
      },
      html: `<p>Teiler paarweise auflisten: zerlegen, kleine Teiler bis √n nehmen, jedes d mit n/d paaren.</p>
        <p><b>Beispiel:</b> 12: 1 und 12, 2 und 6, 3 und 4 — sechs Teiler.</p>
        <p><b>Sonderfall:</b> Quadratzahlen haben eine ungerade Teileranzahl (√n paart mit sich selbst).</p>`,
    },
    {
      nr: 90, titel: "Teileranzahl-Formel", prio: 2,
      gen(stufe) {
        const e1 = ri(1, stufe <= 1 ? 3 : 5), e2 = ri(1, 3);
        const p1 = wahle([2, 3]), p2 = wahle(stufe <= 1 ? [5, 7, 11, 13] : [5, 7, 11]);
        const t = (e1 + 1) * (e2 + 1);
        return {
          frage: `${p1}^${e1} × ${p2}^${e2} — wie viele Teiler?`,
          antwort: t,
          format: "int",
          weg: `(${e1}+1) × (${e2}+1) = ${e1 + 1} × ${e2 + 1} = ${t}`,
          schritte: [
            { text: `Exponenten erhöhen: ${e1}+1 = ${e1 + 1}, ${e2}+1 = ${e2 + 1}.`, nr: 90 },
            { text: `${e1 + 1} × ${e2 + 1} = ${t}.` },
            { text: `Also ${t} Teiler.` },
          ],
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
        const grenze = stufe <= 1 ? 99 : stufe === 2 ? 299 : 400;
        let a, b, kette;
        do {
          if (Math.random() < 0.5) {
            /* Konstruktiv: gemeinsamer Faktor g, a = g·u, b = g·v. */
            const g0 = wahle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
            const umax = Math.floor(grenze / g0);
            let u = ri(2, umax), v = ri(2, umax);
            while (u === v) v = ri(2, umax);
            a = g0 * Math.max(u, v); b = g0 * Math.min(u, v);
          } else {
            a = ri(12, grenze); b = ri(12, grenze);
          }
          if (b > a) [a, b] = [b, a];
          /* Euklid-Kette vorab rechnen; über 5 Divisionen neu ziehen. */
          kette = [];
          let x = a, y = b;
          while (y > 0) {
            const q = Math.floor(x / y), r = x - q * y;
            kette.push({ x, y, q, r });
            x = y; y = r;
          }
        } while (kette.length > (stufe <= 1 ? 2 : 5) || a === b || kette.some((d) => d.q > 12));
        const g = kette.length > 1 ? kette[kette.length - 2].r : b;
        /* Letzter Euklid-Zug: Rest 0 — als glatte Division schreiben
           statt „x − x = 0" (liest sich doppelt). */
        const teil = kette.map((d, i) => i === kette.length - 1
          ? `${d.x} : ${d.y} = ${d.q} — geht glatt auf`
          : `${d.y} × ${d.q} = ${d.y * d.q}, ${d.x} − ${d.y * d.q} = ${d.r}, Rest ${d.r}`);
        const schritte = [{ text: `Größere Zahl zuerst: ${a} und ${b}.`, nr: 91 }];
        teil.forEach((t) => schritte.push({ text: `${t}.` }));
        schritte.push({ text: `Der letzte Rest ist 0 — der Rest davor (${g}) ist der ggT.` });
        return {
          frage: `ggT(${a}, ${b})`,
          antwort: g,
          format: "int",
          weg: `Größere Zahl zuerst: ${a} und ${b}. ${teil.join(" ")} Der letzte Rest ist 0 — der Rest davor ist der ggT: ${g}.`,
          html: `<p>Größere Zahl zuerst, dann Euklid mit ×−: ${teil.join(", ")} — der letzte Rest ≠ 0 ist der ggT: ${g}.</p>
            <p><b>Sonderfall:</b> Schneller Start: erst gemeinsame 2er/5er wegkürzen, dann Euklid.</p>`,
          schritte,
        };
      },
      html: `<p>Euklid: (a, b) → (b, a mod b), bis Rest 0; der letzte Rest ≠ 0 ist der ggT.</p>
        <p><b>Beispiel:</b> ggT(84, 126): (126, 84) → (84, 42) → (42, 0) → 42.</p>
        <p><b>Sonderfall:</b> Herzstück der Krypto-Arithmetik: Inverse existieren genau bei ggT = 1 (Technik 116).</p>`,
    },
    {
      nr: 92, titel: "kgV bestimmen", prio: 3,
      gen(stufe) {
        /* Konstruktiv: a = g·u, b = g·v mit ggT(v, u) = 1 ⇒ ggT(a, b) = g
           genau und kgV = u·g·v = u·b. Neu ziehen, wenn kgV über 2000
           liegt oder die Euklid-Kette länger als 3 Divisionen braucht. */
        const vmax = stufe <= 1 ? 6 : stufe === 2 ? 12 : 20;
        const gpool = stufe <= 1 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
        let u, v, g, a, b, kette;
        do {
          u = ri(2, 12);
          g = wahle(gpool);
          do { v = ri(2, vmax); } while (ggT(v, u) !== 1);
          a = g * u; b = g * v;
          kette = [];
          let x = Math.max(a, b), y = Math.min(a, b);
          while (y > 0) {
            const q = Math.floor(x / y), r = x - q * y;
            kette.push({ x, y, q, r });
            x = y; y = r;
          }
        } while (u * g * v > 2000 || kette.length > (stufe <= 1 ? 2 : 3) || kette.some((d) => d.q > 12));
        const l = u * b;
        /* Letzter Euklid-Zug glatt (wie Technik 91); Einstiegszeile fürs
           Verständnis, welche beiden Zahlen gerechnet werden. */
        const teil = kette.map((d, i) => i === kette.length - 1
          ? `${d.x} : ${d.y} = ${d.q} — geht glatt auf`
          : `${d.y} × ${d.q} = ${d.y * d.q}, ${d.x} − ${d.y * d.q} = ${d.r}, Rest ${d.r}`);
        const rund = Math.round(b / 10) * 10;
        let prod;
        if (b < 10 || rund === b) {
          prod = `${u} × ${b} = ${l}`;
        } else {
          const d = b - rund, s = d > 0 ? "+" : "−", ad = Math.abs(d);
          prod = `${u} × ${b} aufteilen: ${u} × ${rund} = ${u * rund}, ${u} × ${ad} = ${u * ad}, ` +
            `${u * rund} ${s} ${u * ad} = ${l}`;
        }
        const schritte = [{ text: `Größere Zahl zuerst: ${Math.max(a, b)} und ${Math.min(a, b)}.`, nr: 92 }];
        teil.forEach((t) => schritte.push({ text: `${t}.` }));
        if (stufe <= 1) {
          /* TN3: Stufe 1 in höchstens 4 Schritten — die Euklid-Kette ist
             beim Ziehen schon auf 2 Divisionen begrenzt; a : g = u und
             das Produkt laufen als ein Kettenschritt (nur wenn a : g
             nicht schon der letzte Euklid-Zug war). */
          const uSchritt = a !== kette[kette.length - 1].x ? `${a} : ${g} = ${u}, ` : "";
          schritte.push({ text: `${uSchritt}${u} × ${b} = ${l} — also ist ${l} das kgV von ${a} und ${b}.` });
        } else {
          /* „a : g = u" nur anhängen, wenn der letzte Euklid-Zug nicht
             schon genau diese Division war (sonst steht sie doppelt). */
          if (a !== kette[kette.length - 1].x) {
            schritte.push({ text: `${a} : ${g} = ${u}.` });
          }
          schritte.push({ text: `${prod}.` });
          schritte.push({ text: `Also ist ${l} das kgV von ${a} und ${b}.` });
        }
        return {
          frage: `kgV(${Math.max(a, b)}, ${Math.min(a, b)})`,
          antwort: l,
          format: "int",
          weg: `${teil.join(" ")} ${a} : ${g} = ${u}. ${prod}. Also kgV(${a}, ${b}) = ${l}.`,
          html: `<p>Euklid mit ×−: ${teil.join(", ")} — der letzte Rest ≠ 0 ist der ggT: ${g}.
            Dann ${a} : ${g} = ${u} und kgV = ${u} × ${b} = ${l}.</p>
            <p><b>Sonderfall:</b> kgV ist der „gemeinsame Nenner“ von Bruchadditionen (Technik 46)
            und die Periodenlänge kombinierter Zyklen.</p>`,
          schritte,
        };
      },
      html: `<p>kgV(a, b) = a·b / ggT(a, b).</p>
        <p><b>Beispiel:</b> kgV(12, 18) = 216/6 = 36.</p>
        <p><b>Sonderfall:</b> Teilerfremde Zahlen: kgV = Produkt (ggT = 1).</p>`,
    },
    {
      nr: 93, titel: "Teilerfremdheit erkennen", prio: 3,
      gen(stufe) {
        const grenze = stufe <= 1 ? 99 : 299;
        const pool = stufe <= 1 ? [2, 3, 5, 7] : [2, 3, 5, 7, 11, 13];
        /* AUFTRAG N5: Antwort zuerst ziehen (~50 %) und das Paar passend
           dazu konstruieren — kein Nachziehen über die Gesamtbedingung,
           damit der teilerfremd-Anteil wirklich die Hälfte bleibt. */
        const ja = Math.random() < 0.5;
        let X, Y, g = null;
        if (ja) {
          /* Ja: kleinere Zahl aus Pool-Primen, Y > X und echt teilerfremd
             (ggT 1 — neu ziehen, bis Y passt). */
          const k = stufe <= 1 ? 2 : stufe === 2 ? ri(2, 3) : 3;
          do {
            X = 1;
            for (let i = 0; i < k; i++) X *= wahle(pool);
          } while (X >= grenze);
          do { Y = ri(X + 1, grenze); } while (ggT(X, Y) !== 1);
        } else {
          /* Nein: gemeinsamer Primfaktor g steckt in beiden Zahlen. */
          g = wahle([2, 3, 5, 7]);
          const umax = Math.floor(grenze / g);
          let u = ri(2, umax), w = ri(2, umax);
          while (w === u) w = ri(2, umax);
          X = g * u; Y = g * w;
          if (Y < X) [X, Y] = [Y, X];
        }
        /* Immer die kleinere Zahl X zerlegen (wie Technik 86). */
        const teilungen = [];
        let rest = X;
        for (const p of pool) {
          while (rest > p && rest % p === 0) { teilungen.push({ von: rest, p, nach: rest / p }); rest /= p; }
          if (rest === p) break;
        }
        const primes = [...new Set(teilungen.map((t) => t.p))];
        if (!primes.includes(rest)) primes.push(rest);
        const teilTexte = teilungen.map((t) => `${t.von} / ${t.p} = ${t.nach}`);
        /* N5: beim ersten gemeinsamen Teiler aufhören — weitere Proben
           sind für die Antwort wertlos. */
        const pruef = [];
        const pruefKurz = [];
        let treffer = null;
        for (const p of primes) {
          const q = Math.floor(Y / p), pq = p * q, r = Y % p;
          pruef.push(`${p} passt ${q}-mal in ${Y} — ${p} × ${q} = ${pq}, ${Y} − ${pq} = ${r}, Rest ${r} — ${r === 0 ? "geht auf" : "geht nicht auf"}`);
          /* TN3: Kurzform für den Stufe-1-Schritt (ohne „passt q-mal“-Vorspann). */
          pruefKurz.push(`${p} × ${q} = ${pq}, ${Y} − ${pq} = ${r} — ${r === 0 ? "geht auf" : "geht nicht auf"}`);
          if (r === 0) { treffer = p; break; }
        }
        const schluss = ja
          ? `Ja — keiner der Primteiler teilt ${Y}, also teilerfremd.`
          : `Nein — ${treffer} teilt beide, also nicht teilerfremd.`;
        const schritte = [{ text: `Kleinere Zahl zuerst: ${X} zerlegen.`, nr: 93 }];
        if (stufe <= 1) {
          /* TN3: Stufe 1 in höchstens 4 Schritten — Zerlegung samt
             „ist prim" in einem Kettenschritt, die Proben kurz und
             zusammen in einem weiteren Schritt. */
          schritte.push({ text: `${teilTexte.join(", dann ")}, ${rest} ist prim.` });
          schritte.push({ text: `${pruefKurz.join("; ")}.` });
        } else {
          for (let i = 0; i < teilTexte.length; i += 2) schritte.push({ text: teilTexte.slice(i, i + 2).join(", ") });
          schritte.push({ text: `${rest} ist prim.` });
          pruef.forEach((t) => schritte.push({ text: `${t}.` }));
        }
        schritte.push({ text: schluss });
        return {
          frage: `Sind ${X} und ${Y} teilerfremd?`,
          antwort: ja,
          format: "bool",
          weg: `Kleinere Zahl zuerst: ${X} zerlegen: ${teilTexte.join(", ")}, ${rest} ist prim — ` +
            `Primteiler ${primes.join(", ")} an ${Y} prüfen, bis der erste passt: ${pruef.join("; ")}. ${schluss}`,
          html: `<p>${X} zerlegen (${teilTexte.join(", ")}, ${rest} ist prim); Primteiler: ${primes.join(", ")}.
            Jeden an ${Y} prüfen, bis der erste passt — dann fertig: ${pruef.join("; ")}.
            ${ja ? "Keiner geht auf — teilerfremd." : `${treffer} geht auf — nicht teilerfremd, keine weiteren Proben nötig.`}
            (Euklid mit beiden Zahlen führt zum selben Ergebnis.)</p>
            <p><b>Sonderfall:</b> In der Krypto die Voraussetzung für Inverse mod n (Technik 114): teilerfremd ⇔ invertierbar.</p>`,
          schritte,
        };
      },
      html: `<p>Teilerfremd (koprim): kein gemeinsamer Primfaktor — per Euklid oder über die Zerlegung prüfbar.</p>
        <p><b>Beispiel:</b> 35 und 64: 35 = 5 × 7; 5 × 12 = 60, 64 − 60 = 4, Rest 4 — geht nicht auf;
        7 × 9 = 63, 64 − 63 = 1, Rest 1 — geht nicht auf → teilerfremd.</p>
        <p><b>Sonderfall:</b> Zwei verschiedene Primzahlen sind immer teilerfremd; n und n+1 auch.</p>`,
    },
    {
      nr: 94, titel: "Differenz zweier Quadrate (Faktorisieren)", prio: 3,
      gen(stufe) {
        /* Befund B.94: gefragt und berechnet wird das Paar am nächsten
           an √n (beide > 1, gleiche Parität) — nicht das Konstruktionspaar.
           Prüfer-Fund: bei geradem n ist das nächstliegende Paar oft NICHT
           darstellbar (72 = 8×9 hat gemischte Parität) — daher nur ungerade
           n ziehen, dann ist jedes Teilerpaar eine Quadratdifferenz.
           Startwert neu ziehen, bis die Kette höchstens 2 Fehlversuche hat. */
        let n, p;
        for (;;) {
          const m = stufe <= 1 ? ri(7, 15) : stufe === 2 ? ri(16, 40) : ri(41, 70);
          const d = ri(1, stufe <= 1 ? 4 : stufe === 2 ? 9 : 19);
          n = m * m - d * d;
          p = paarNaheWurzel(n);
          if (p && p.kette.length <= 2 && n % 2 === 1) break;
        }
        const schritte = [{ text: `Start bei ${p.a0} — die Wurzel aus ${n} liegt knapp darunter.`, nr: 94 }];
        p.kette.forEach((_, i) => {
          const a = p.a0 + i;
          schritte.push({ text: `${a}² = ${a * a}, ${a * a} − ${n} = ${a * a - n} — kein Quadrat.` });
        });
        schritte.push({ text: `${p.a}² = ${p.a * p.a}, ${p.a * p.a} − ${n} = ${p.a * p.a - n}.` });
        schritte.push({ text: `${p.a * p.a - n} ist ${p.b}².` });
        schritte.push({ text: `${p.a} − ${p.b} = ${p.x}, ${p.a} + ${p.b} = ${p.y}.` });
        schritte.push({ text: `Ergebnis: ${p.x}, ${p.y}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} = ? × ? (Faktorpaar am nächsten an √${n})`,
          antwort: [p.x, p.y],
          format: "faktoren",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Ungerade Zahlen: n = ((n+1)/2)² − ((n−1)/2)² — jede ungerade Zahl ≥ 9 klappt so auf.</p>`,
          schritte,
        };
      },
      html: `<p>n = a² − b² = (a+b)(a−b) — Faktorisieren über Quadrate in der Nähe.</p>
        <p><b>Beispiel:</b> 143 = 144 − 1 = 11 × 13.</p>
        <p><b>Sonderfall:</b> Zahlen ≡ 2 mod 4 (6, 10, 14, …) sind NICHT als Quadratdifferenz darstellbar.</p>`,
    },
    {
      nr: 95, titel: "Fermat-Faktorisierung", prio: 2,
      gen(stufe) {
        /* Befund B.95: nie n ≤ 0 → d < m (m−d ≥ 2); Fermat startet
           wirklich bei ⌈√n⌉ und zählt hoch. Prüfer-Fund: nur ungerade
           n (sonst ist das nächste Paar oft nicht darstellbar, 40 = 4×10
           statt 5×8). Startwert neu ziehen, bis die Kette höchstens
           2 Fehlversuche hat. */
        let n, p;
        for (;;) {
          const m = stufe <= 2 ? ri(7, 30) : ri(31, 60);
          const d = ri(1, Math.min(stufe <= 1 ? 3 : 8, m - 2));
          n = (m - d) * (m + d);
          p = paarNaheWurzel(n);
          if (p && p.kette.length <= 2 && n % 2 === 1) break;
        }
        const schritte = [{ text: `Fermat: Start bei ${p.a0}, dann hochzählen, bis a² − n ein Quadrat ist.`, nr: 95 }];
        p.kette.forEach((_, i) => {
          const a = p.a0 + i;
          schritte.push({ text: `${a}² = ${a * a}, ${a * a} − ${n} = ${a * a - n} — kein Quadrat.` });
        });
        schritte.push({ text: `${p.a}² = ${p.a * p.a}, ${p.a * p.a} − ${n} = ${p.a * p.a - n}.` });
        schritte.push({ text: `${p.a * p.a - n} ist ${p.b}².` });
        schritte.push({ text: `${p.a} − ${p.b} = ${p.x}, ${p.a} + ${p.b} = ${p.y}.` });
        schritte.push({ text: `Ergebnis: ${p.x}, ${p.y}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} = ? × ? (Faktorpaar per Fermat, am nächsten an √${n})`,
          antwort: [p.x, p.y],
          format: "faktoren",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Am schnellsten, wenn die Faktoren nahe beieinander liegen — RSA mit „schlechten“ Primzahlen fällt genau darauf rein.</p>`,
          schritte,
        };
      },
      html: `<p>a = ⌈√n⌉ hochzählen, bis a² − n ein Quadrat ist; Faktoren = a ± b.</p>
        <p><b>Beispiel:</b> 91: ⌈√91⌉ = 10, 100 − 91 = 9 = 3² → 7 × 13.</p>
        <p><b>Sonderfall:</b> Effizient für Faktoren nahe √n — das ist der historische RSA-Killer.</p>`,
    },
  ],
});
