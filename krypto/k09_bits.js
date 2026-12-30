"use strict";

/* Kategorie 9: Binär, Hexadezimal und Bits (Techniken 164–187) */

/* Vierergruppen eines inBin-Strings, von links (letzte Gruppe darf kürzer sein) */
function viererGruppen(n, breite) {
  return inBin(n, breite).match(/.{1,4}/g) || [];
}

KRYPTO_KATS.push({
  id: "k09",
  titel: "9. Binär, Hexadezimal und Bits",
  techniken: [
    {
      nr: 164, titel: "Dezimal → Binär", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(2, 47) : stufe === 2 ? ri(16, 63) : ri(64, 255);
        const bin = n.toString(2);
        const gruppen = [];
        for (let i = bin.length; i > 0; i -= 4) gruppen.unshift(bin.slice(Math.max(0, i - 4), i));
        /* NACHT: größte Zweierpotenz abziehen, Rest nennen, weiter —
           je Vierergruppe ein Schritt (−-Ketten der gesetzten Bits). */
        const schritte = [
          { text: `Größte Zweierpotenz: 2^${bin.length - 1} = ${2 ** (bin.length - 1)} — abziehen.`, nr: 164 },
          { text: `Regel: die Zweierpotenz gehört zur Stelle ihres Exponenten — abziehen heißt Bit 1.` },
        ];
        let rest = n, restNull = false;
        gruppen.forEach((g, gi) => {
          /* N4: nur die Stellen nennen, die passen — Vierergruppen von
             rechts, Gruppe gi deckt kStart…kEnde ab. Ist der Rest 0,
             reicht ein Satz, die übrigen Gruppen bleiben ungenannt. */
          if (rest === 0) {
            if (!restNull) { schritte.push({ text: `Der Rest ist 0, alle weiteren Stellen sind 0.` }); restNull = true; }
            return;
          }
          const kStart = 4 * (gruppen.length - 1 - gi), kEnde = kStart + g.length - 1;
          const abzuege = [];
          for (let k = kEnde; k >= kStart; k--) {
            const p = 2 ** k;
            if (rest >= p) { abzuege.push(`${rest} − ${p} = ${rest - p}`); rest -= p; }
          }
          if (abzuege.length) schritte.push({ text: `${abzuege.join(", ")} — Gruppe ${g} (${kEnde === kStart ? `Stelle 2^${kEnde}` : `Stellen 2^${kEnde} bis 2^${kStart}`}).` });
        });
        schritte.push({ text: `Gruppen von links: ${gruppen.join(" ")} → ${bin}.` });
        schritte.push({ text: `Ergebnis: ${bin}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} in Binär`,
          antwort: bin,
          format: "bin",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Alternativ halbieren mit Rest notieren (Reste unten lesen).</p>`,
          schritte,
        };
      },
      html: `<p>Zweierpotenzen abziehen (64, 32, 16, 8, 4, 2, 1) und Bits setzen.</p>
        <p><b>Beispiel:</b> 13 = 8+4+1 = 1101₂.</p>
        <p><b>Sonderfall:</b> 2^k-Werte sind 1 gefolgt von k Nullen (Technik 126).</p>`,
    },
    {
      nr: 165, titel: "Binär → Dezimal", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(2, 47) : stufe === 2 ? ri(16, 63) : ri(64, 255);
        const bin = n.toString(2);
        /* NACHT: Stellenwerte von rechts, nur die Einsen zählen —
           je Vierergruppe ein Schritt, dann Summenschnitt (nur +). */
        const gruppen = [];
        for (let i = bin.length; i > 0; i -= 4) gruppen.unshift(bin.slice(Math.max(0, i - 4), i));
        const schritte = [{ text: `Stellenwerte von rechts: 1, 2, 4, 8, … — nur die Einsen zählen.`, nr: 165 }];
        const werte = [];
        const stellen = ["erster", "zweiter", "dritter", "vierter"];
        gruppen.forEach((g, gi) => {
          const kStart = 4 * (gruppen.length - 1 - gi), kEnde = kStart + g.length - 1;
          const gesetzt = [], ort = [];
          let w = 0;
          for (let k = kEnde; k >= kStart; k--) {
            if (g[kEnde - k] === "1") { gesetzt.push(2 ** k); ort.push(kEnde - k); w += 2 ** k; }
          }
          if (!gesetzt.length) return; /* leere Gruppe bleibt unerwähnt */
          werte.push(w);
          /* N4: Stellenwert benennen — „Die 1 an dritter Stelle steht für 2",
             auch wenn die Gruppe nur eine einzige 1 hat. */
          const nenne = gesetzt.map((p, i) => `${i === 0 ? "Die" : "die"} 1 an ${stellen[ort[i]]} Stelle steht für ${p}`);
          schritte.push({
            text: gesetzt.length > 1
              ? `Gruppe ${g}: ${nenne.join(", ")}. ${gesetzt.join(" + ")} = ${w}.`
              : `Gruppe ${g}: ${nenne[0]}.`,
          });
        });
        if (werte.length > 1) schritte.push({ text: `${werte.join(" + ")} = ${n}.` });
        schritte.push({ text: `Ergebnis: ${n}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${bin}₂ in Dezimal`,
          antwort: n,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Verdopplung von links: 1→2→4→5→10→11 (links kommt 0: doppeln, 1: doppeln +1).</p>`,
          schritte,
        };
      },
      html: `<p>Stellenwerte (1, 2, 4, 8, …) der Einsen addieren.</p>
        <p><b>Beispiel:</b> 10110₂ = 16+4+2 = 22.</p>
        <p><b>Sonderfall:</b> Verdopplung von links: 1→2→4→5→10→11 (links kommt 0: doppeln, 1: doppeln +1).</p>`,
    },
    {
      nr: 166, titel: "Hex → Dezimal", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(1, 31) : stufe === 2 ? ri(16, 255) : ri(256, 4095);
        const hex = n.toString(16).toUpperCase();
        /* NACHT schwer: von LINKS Horner — Komma-Kette mit einoperatorigen
           Gleichungen (erst × 16, dann + Ziffer). Buchstabenwerte nennen. */
        const ziffern = hex.split("");
        const schritte = [{ text: `Buchstabenwerte: A ist 10, B ist 11, C ist 12, D ist 13, E ist 14, F ist 15.`, nr: 166 }];
        if (ziffern.length === 1) {
          const z = parseInt(hex, 16);
          if (z > 9) schritte.push({ text: `${hex} ist ${z}.` });
          schritte.push({ text: `Ergebnis: ${n}` });
        } else {
          let acc = parseInt(ziffern[0], 16);
          const teile = [];
          for (let i = 1; i < ziffern.length; i++) {
            const z = parseInt(ziffern[i], 16);
            teile.push(`${acc} × 16 = ${acc * 16}`);
            acc *= 16;
            teile.push(`${acc} + ${z} = ${acc + z}`);
            acc += z;
          }
          schritte.push({ text: `${teile.join(", ")}.` });
          schritte.push({ text: `Ergebnis: ${n}` });
        }
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${hex} (hex) in Dezimal`,
          antwort: n,
          format: "int",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> FF ist 255, 10 hex ist 16 — die zwei häufigsten Verwechslungen.</p>`,
          schritte,
        };
      },
      html: `<p>Hex-Ziffern mit Stellenwerten 16, 256, 4096 … auswerten.</p>
        <p><b>Beispiel:</b> FF = 15×16 + 15 = 255.</p>
        <p><b>Sonderfall:</b> 2 Hex-Ziffern = 1 Byte — in der Krypto die Standarddarstellung.</p>`,
    },
    {
      nr: 167, titel: "Dezimal → Hex", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(1, 31) : stufe === 2 ? ri(32, 255) : ri(256, 4095);
        const hex = n.toString(16).toUpperCase();
        const hexZiffer = (r) => r < 10 ? `${r}` : "ABCDEF"[r - 10];
        /* NACHT: wiederholt durch 16 teilen und JEDEN Rest zeigen. */
        const schritte = [];
        if (n < 16) {
          schritte.push({ text: `Unter 16 — ${n} ist direkt die Hex-Ziffer ${hex}.`, nr: 167 });
        } else {
          schritte.push({ text: `Wiederholt durch 16 teilen, Reste notieren.`, nr: 167 });
          let q = n;
          const reste = [];
          while (q > 0) {
            const r = q % 16;
            reste.unshift(hexZiffer(r));
            schritte.push({ text: `${q} / 16 ist ${Math.floor(q / 16)} Rest ${r} — als Hex-Ziffer ${hexZiffer(r)}.` });
            q = Math.floor(q / 16);
          }
          schritte.push({ text: `Reste von rechts lesen: ${reste.join("")}.` });
        }
        schritte.push({ text: `Ergebnis: ${hex}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${n} in Hexadezimal`,
          antwort: hex,
          format: "hex",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Bytes: erst hohes Nibble (÷16), dann Rest — zwei Divisionen pro Byte.</p>`,
          schritte,
        };
      },
      html: `<p>Durch 16 dividieren, Reste rückwärts lesen; 10–15 als A–F.</p>
        <p><b>Beispiel:</b> 42 = 2×16 + 10 = 2A.</p>
        <p><b>Sonderfall:</b> Über Binär gehen, wenn 16er-Division hakt: 42 = 101010₂ = 0010 1010 = 2A.</p>`,
    },
    {
      nr: 168, titel: "Binär → Hex", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 8 : ri(8, 12);
        const n = ri(2 ** (bits - 1), 2 ** bits - 1);
        const bin = inBin(n, bits);
        /* Befund C.168: 4er-Blöcke von RECHTS bilden, linken Block mit
           Nullen auffüllen (10 Bits → 0010 1010 1010, nicht 1010 1010 10) */
        const nibbles = [];
        for (let i = bits; i > 0; i -= 4) {
          const block = bin.slice(Math.max(0, i - 4), i).padStart(4, "0");
          nibbles.unshift([block, parseInt(block, 2).toString(16).toUpperCase()]);
        }
        /* NACHT: je Vierergruppe ein Schritt, dann zusammensetzen. */
        const schritte = [{ text: `In Vierergruppen von rechts: ${nibbles.map(([b]) => b).join(" ")}.`, nr: 168 }];
        nibbles.forEach(([b, h]) => {
          schritte.push({ text: `${b} ist ${parseInt(b, 2)} — als Hex-Ziffer ${h}.` });
        });
        if (nibbles.length > 1) {
          schritte.push({ text: `Zusammengesetzt: ${nibbles.map(([, h]) => h).join(" ")} → ${n.toString(16).toUpperCase()}.` });
        }
        schritte.push({ text: `Ergebnis: ${n.toString(16).toUpperCase()}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${bin}₂ in Hexadezimal`,
          antwort: n.toString(16).toUpperCase(),
          format: "hex",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Die 16 Nibble-Muster auswendig: 1010 ist A, 1111 ist F —
            die Brücke zwischen Bit- und Hex-Welt.</p>`,
          schritte,
        };
      },
      html: `<p>Bits in 4er-Gruppen (Nibbles) teilen, jede Gruppe als Hex-Ziffer lesen.</p>
        <p><b>Beispiel:</b> 1010 1111 = A F = AF.</p>
        <p><b>Sonderfall:</b> Bei 8 Bit: vorne Nullen auf 4 auffüllen, falls nötig (0011 0101 = 35).</p>`,
    },
    {
      nr: 169, titel: "Hex → Binär", prio: 3,
      gen(stufe) {
        const ziffern = stufe <= 1 ? 1 : stufe === 2 ? 2 : ri(2, 3);
        const n = ri(16 ** (ziffern - 1), 16 ** ziffern - 1);
        const hex = n.toString(16).toUpperCase();
        const nibbles = hex.split("").map((z) => [z, inBin(parseInt(z, 16), 4)]);
        /* NACHT: je Ziffer ein Schritt (immer 4 Bits, führende Nullen dazu). */
        const schritte = [{ text: `Je Hex-Ziffer genau 4 Bits — führende Nullen gehören dazu.`, nr: 169 }];
        nibbles.forEach(([z, b]) => {
          schritte.push({ text: `${z} ist ${b}.` });
        });
        const bin = nibbles.map(([, b]) => b).join("");
        if (nibbles.length > 1) {
          schritte.push({ text: `Zusammengesetzt: ${nibbles.map(([, b]) => b).join(" ")} → ${bin}.` });
        }
        schritte.push({ text: `Ergebnis: ${bin}` });
        const weg = schritte.map((s) => s.text).join(" ");
        return {
          frage: `${hex} (hex) in Binär`,
          antwort: inBin(n, ziffern * 4),
          format: "bin",
          weg,
          html: `<p>${weg}</p>
            <p><b>Sonderfall:</b> Führende Nullen gehören zur Darstellung (0A ist 0000 1010) —
            1 Hex-Ziffer ist IMMER 4 Bits.</p>`,
          schritte,
        };
      },
      html: `<p>Jede Hex-Ziffer in genau 4 Bits übersetzen (Nibble-Tabelle).</p>
        <p><b>Beispiel:</b> C7 = 1100 0111.</p>
        <p><b>Sonderfall:</b> C = 1100 und F = 1111 sind die wichtigsten Anker (C=12, F=15).</p>`,
    },
    {
      nr: 170, titel: "Binäre Addition", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        const sa = inBin(a, bits), sb = inBin(b, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        /* N4: je Vierergruppe (dieselben wie in der ersten Zeile) ein
           eigener Schritt — was addiert wird als kleine Gleichung
           („0001 + 0011 = 0100", auch ohne Übertrag; mit ankommendem
           Übertrag „… + 1 = …"), der prägnante Übertragsfall als
           kurzer Satz mit ₂. */
        const gruppen = [];
        const rein = new Array(bits).fill(0);   /* Übertrag, der an Stringspalte j ankommt */
        let ueber = 0;
        for (let i = bits - 1; i >= 0; i -= 4) {
          const von = Math.max(0, i - 3);
          let fall = null;
          let teil = "";
          const reinGruppe = ueber;   /* Übertrag an der rechten Spalte der Gruppe */
          for (let j = i; j >= von; j--) {
            const x = +sa[j], y = +sb[j], t = x + y + ueber;
            rein[j] = ueber;
            if (t >= 2 && !fall) fall = { x, y, mit: ueber === 1, ziffer: t % 2, doppelt: t === 3 };
            ueber = t >= 2 ? 1 : 0;
            teil = (t % 2) + teil;   /* j läuft vom rechten Gruppenende nach links — vorne anfügen */
          }
          gruppen.push({ ga: sa.slice(von, i + 1), gb: sb.slice(von, i + 1), teil, fall, raus: ueber, rein: reinGruppe });
        }
        /* Übertragszeile als Zahl: Bit p gesetzt heißt, an Stelle p
           (von rechts ab 0) kommt ein Übertrag an. */
        let uebertrag = 0;
        for (let j = 0; j < bits; j++) if (rein[j]) uebertrag += 2 ** (bits - 1 - j);
        if (ueber) uebertrag += 2 ** bits;   /* Übertrag über das linkeste Ende hinaus */
        return {
          frage: `${a.toString(2)}₂ + ${b.toString(2)}₂ (binär antworten)`,
          antwort: (a + b).toString(2),
          format: "bin",
          weg: `Stelle für Stelle, Übertrag merken: ${grp(sa)} + ${grp(sb)} → ${(a + b).toString(2)}; dezimal: ${a} + ${b} = ${a + b}`,
          html: `<p>Stellenweise, Übertrag merken: ${grp(sa)} + ${grp(sb)} →
            ${(a + b).toString(2)} (dezimal ${a} + ${b} = ${a + b}).</p>
            ${uebertrag ? `<p><b>Sonderfall:</b> 1 plus 1 → 10 — 0 hinschreiben, Übertrag 1 — der einzige Übertragsfall, alles andere wie dezimal.</p>` : ""}`,
          schritte: [
            { text: `Beide Zahlen auf gleiche Länge: ${grp(sa)} + ${grp(sb)}.`, nr: 170,
              bild: { op: "+", a, b, erg: a + b, basis: 2, uebertrag } },
            ...gruppen.map((gr) => ({
              text: `${gr.fall
                ? `${gr.fall.x} plus ${gr.fall.y}${gr.fall.mit ? " plus 1" : ""} = ${gr.fall.doppelt ? "11" : "10"}₂: ${gr.fall.ziffer} hinschreiben, 1 merken. `
                : ""}${gr.ga} + ${gr.gb}${gr.rein ? " + 1" : ""} ${gr.raus ? `→ ${gr.teil}, Übertrag 1` : `= ${gr.teil}`}.`,
            })),
            { text: `dezimal: ${a} + ${b} = ${a + b}.` },
            { text: `Ergebnis: ${(a + b).toString(2)}` },
          ],
        };
      },
      html: `<p>Stellenweise addieren; 1 plus 1 → 10 — 0 hinschreiben, Übertrag 1.</p>
        <p><b>Beispiel:</b> 1011 + 0110 → 10001.</p>
        <p><b>Sonderfall:</b> Doppelte Überträge (1 plus 1 plus 1 → 11) kommen von rechts nach links seltener vor als gedacht.</p>`,
    },
    {
      nr: 171, titel: "Binäre Subtraktion", prio: 2,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        let a = ri(2 ** (bits - 1), 2 ** bits - 1), b = ri(1, 2 ** (bits - 1) - 1);
        const sa = inBin(a, bits), sb = inBin(b, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        /* N4: je Vierergruppe (dieselben wie in der ersten Zeile) ein
           eigener Schritt — was subtrahiert wird als kleine Gleichung
           (mit ankommendem Leih „… − 1 = …"), der prägnante Leih-Fall
           als kurzer Satz mit ₂. */
        const gruppen = [];
        const rein = new Array(bits).fill(0);   /* Leih, das an Stringspalte j ankommt */
        let leih = 0;
        for (let i = bits - 1; i >= 0; i -= 4) {
          const von = Math.max(0, i - 3);
          let fall = null;
          let teil = "";
          const reinGruppe = leih;   /* Leih an der rechten Spalte der Gruppe */
          for (let j = i; j >= von; j--) {
            const x = +sa[j], y = +sb[j], d = x - y - leih;
            rein[j] = leih;
            if (d < 0 && !fall) fall = { x, y, mit: leih === 1 };
            leih = d < 0 ? 1 : 0;
            teil = (d < 0 ? d + 2 : d) + teil;   /* j läuft vom rechten Gruppenende nach links — vorne anfügen */
          }
          gruppen.push({ ga: sa.slice(von, i + 1), gb: sb.slice(von, i + 1), teil, fall, raus: leih, rein: reinGruppe });
        }
        /* Leihzeile als Zahl, dasselbe Feld uebertrag: Bit p gesetzt
           heißt, an Stelle p (von rechts ab 0) wird geliehen. Bit über
           dem linken Ende bleibt 0, weil a > b. */
        let uebertrag = 0;
        for (let j = 0; j < bits; j++) if (rein[j]) uebertrag += 2 ** (bits - 1 - j);
        if (leih) uebertrag += 2 ** bits;
        return {
          frage: `${a.toString(2)}₂ − ${b.toString(2)}₂ (binär antworten)`,
          antwort: (a - b).toString(2),
          format: "bin",
          weg: `Stelle für Stelle, Leihen wie dezimal: ${grp(sa)} − ${grp(sb)} → ${(a - b).toString(2)}; dezimal: ${a} − ${b} = ${a - b}`,
          html: `<p>Stellenweise, Leihen wie dezimal: ${grp(sa)} − ${grp(sb)} →
            ${(a - b).toString(2)}₂ (dezimal ${a} − ${b} = ${a - b}).</p>
            <p><b>Sonderfall:</b> 0 minus 1 → leihen: 10 minus 1 → 1, nächste Stelle mindert um 1 — oder Zweierkomplement addieren (Technik 185).</p>`,
          schritte: [
            { text: `Beide Zahlen auf gleiche Länge: ${grp(sa)} − ${grp(sb)}.`, nr: 171,
              bild: { op: "−", a, b, erg: a - b, basis: 2, uebertrag } },
            ...gruppen.map((gr) => ({
              text: `${gr.fall
                ? `${gr.fall.x} minus ${gr.fall.y}${gr.fall.mit ? " minus Leih-1" : ""} → leihen: ` +
                  `${(gr.fall.x + 2).toString(2)}₂ − ${(gr.fall.mit ? [gr.fall.y, 1] : [gr.fall.y]).filter((v) => v > 0).join(" − ")}` +
                  ` = ${gr.fall.x + 2 - gr.fall.y - (gr.fall.mit ? 1 : 0)}, nächste Stelle mindert um 1. `
                : ""}${gr.ga} − ${gr.gb}${gr.rein ? " − 1" : ""} ${gr.raus ? `→ ${gr.teil}, Leih 1` : `= ${gr.teil}`}.`,
            })),
            { text: `dezimal: ${a} − ${b} = ${a - b}.` },
            { text: `Ergebnis: ${(a - b).toString(2)}` },
          ],
        };
      },
      html: `<p>Binär subtrahieren: leihen wie dezimal — oder plus Zweierkomplement.</p>
        <p><b>Beispiel:</b> 1101 − 0110 → 0111.</p>
        <p><b>Sonderfall:</b> Leihen über mehrere Stellen (1000 − 0001 → 0111) ist der Stolperfall.</p>`,
    },
    {
      nr: 172, titel: "XOR", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(2 ** (bits - 1), 2 ** bits - 1);   // MSB gesetzt
        const b = ri(1, 2 ** (bits - 1) - 1);            // MSB frei
        const erg = a ^ b;
        const sa = inBin(a, bits), sb = inBin(b, bits), se = inBin(erg, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        const gr = 4; /* N4: immer Vierergruppen von rechts — dieselben wie in der ersten Zeile */
        const teile = [];
        for (let i = bits - 1; i >= 0; i -= gr) {
          const von = Math.max(0, i - gr + 1);
          teile.push(`${sa.slice(von, i + 1)} ⊕ ${sb.slice(von, i + 1)} → ${se.slice(von, i + 1)}.`);
        }
        return {
          frage: `${a.toString(2)}₂ ⊕ ${b.toString(2)}₂`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `stelleweise: gleich → 0, verschieden → 1: ${grp(sa)} ⊕ ${grp(sb)} → ${grp(se)}`,
          html: `<p>XOR: gleich → 0, unterschiedlich → 1.
            ${grp(sa)} ⊕ ${grp(sb)} → ${grp(se)} (dezimal: ${a} ⊕ ${b} = ${erg}).</p>
            <p><b>Sonderfall:</b> XOR mit sich selbst löscht: a ⊕ a → 0 — Grundlage von One-Time-Pad und Parität.</p>`,
          schritte: [
            { text: `Beide auf gleiche Länge: ${grp(sa)} ⊕ ${grp(sb)}.`, nr: 172 },
            ...teile.map((text) => ({ text })),
            { text: `Ergebnis: ${erg.toString(2)}` },
          ],
        };
      },
      html: `<p>⊕: gleich 0, verschieden 1 — „entweder-oder“.</p>
        <p><b>Beispiel:</b> 1011 ⊕ 1100 → 0111.</p>
        <p><b>Sonderfall:</b> XOR ist Addition ohne Übertrag — genau das ist carryless multiplication (Technik 187).</p>`,
    },
    {
      nr: 173, titel: "AND", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        /* nicht trivial: ab Stufe 2 mindestens 2 gemeinsam gesetzte Bits (Stufe 1: mindestens 1) */
        let a, b;
        if (stufe <= 1) {
          do { a = ri(1, 2 ** bits - 1); b = ri(1, 2 ** bits - 1); } while (hammingGewicht(a & b) < 1);
        } else {
          do { a = ri(1, 2 ** bits - 1); b = ri(1, 2 ** bits - 1); } while (hammingGewicht(a & b) < 2);
        }
        const erg = a & b;
        const sa = inBin(a, bits), sb = inBin(b, bits), se = inBin(erg, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        const gr = 4; /* N4: immer Vierergruppen von rechts — dieselben wie in der ersten Zeile */
        const teile = [];
        for (let i = bits - 1; i >= 0; i -= gr) {
          const von = Math.max(0, i - gr + 1);
          teile.push(`${sa.slice(von, i + 1)} AND ${sb.slice(von, i + 1)} → ${se.slice(von, i + 1)}.`);
        }
        return {
          frage: `${a.toString(2)}₂ AND ${b.toString(2)}₂ (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `nur wo BEIDE 1 haben, bleibt 1: ${grp(sa)} AND ${grp(sb)} → ${grp(se)} (dezimal: ${a} AND ${b} = ${erg})`,
          html: `<p>AND: 1 nur bei 1 UND 1. ${grp(sa)} AND ${grp(sb)} →
            ${grp(se)} (dezimal: ${a} AND ${b} = ${erg}).</p>
            <p><b>Sonderfall:</b> Ergebnis 0 heißt: keine gemeinsame 1-Bit-Stelle — AND ist der „Filter“.</p>`,
          schritte: [
            { text: `Beide auf gleiche Länge: ${grp(sa)} AND ${grp(sb)}.`, nr: 173 },
            ...teile.map((text) => ({ text })),
            { text: `Ergebnis: ${erg.toString(2)}` },
          ],
        };
      },
      html: `<p>AND: nur gemeinsam gesetzte Bits überleben.</p>
        <p><b>Beispiel:</b> 1011 AND 1100 → 1000.</p>
        <p><b>Sonderfall:</b> Bitmasken (Technik 183) sind AND mit konstantem Muster.</p>`,
    },
    {
      nr: 174, titel: "OR", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        const erg = a | b;
        const sa = inBin(a, bits), sb = inBin(b, bits), se = inBin(erg, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        const gr = 4; /* N4: immer Vierergruppen von rechts — dieselben wie in der ersten Zeile */
        const teile = [];
        for (let i = bits - 1; i >= 0; i -= gr) {
          const von = Math.max(0, i - gr + 1);
          teile.push(`${sa.slice(von, i + 1)} OR ${sb.slice(von, i + 1)} → ${se.slice(von, i + 1)}.`);
        }
        return {
          frage: `${a.toString(2)}₂ OR ${b.toString(2)}₂ (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `wo MINDESTENS eine 1 steht, bleibt 1: ${grp(sa)} OR ${grp(sb)} → ${grp(se)} (dezimal: ${a} OR ${b} = ${erg})`,
          html: `<p>OR: 1, wenn irgendeine Seite 1 hat. ${grp(sa)} OR ${grp(sb)} →
            ${grp(se)} (dezimal: ${a} OR ${b} = ${erg}).</p>
            <p><b>Sonderfall:</b> OR „sammelt“ Bits — Bits setzen geht mit OR (a OR 2^k setzt Bit k).</p>`,
          schritte: [
            { text: `Beide auf gleiche Länge: ${grp(sa)} OR ${grp(sb)}.`, nr: 174 },
            ...teile.map((text) => ({ text })),
            { text: `Ergebnis: ${erg.toString(2)}` },
          ],
        };
      },
      html: `<p>OR: Bits vereinigen — mindestens eine 1 genügt.</p>
        <p><b>Beispiel:</b> 1011 OR 1100 → 1111.</p>
        <p><b>Sonderfall:</b> Flag-Register und Bit-Sets nutzen OR.</p>`,
    },
    {
      nr: 175, titel: "NOT", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** bits - 1);
        const erg = 2 ** bits - 1 - n;
        const sn = inBin(n, bits), se = inBin(erg, bits);
        const grp = (s) => s.replace(/\B(?=(\d{4})+$)/g, " ");
        const schritte = bits === 8 ? [
          { text: `Alle ${bits} Bits kippen, 0 wird 1 und 1 wird 0 — von rechts in Vierergruppen.`, nr: 175 },
          { text: `Rechte Vierergruppe: ${sn.slice(4)} → ${se.slice(4)}.` },
          { text: `Linke Vierergruppe: ${sn.slice(0, 4)} → ${se.slice(0, 4)}.` },
          { text: `Zusammensetzen: ${grp(se)} → ${se}.` },
          { text: `dezimal: ${2 ** bits - 1} − ${n} = ${erg}.` },
          { text: `Ergebnis: ${se}` },
        ] : [
          { text: `Alle ${bits} Bits kippen: ${grp(sn)} → ${grp(se)}.`, nr: 175 },
          { text: `dezimal: ${2 ** bits - 1} − ${n} = ${erg}.` },
          { text: `Ergebnis: ${se}` },
        ];
        return {
          frage: `NOT ${sn} (${bits} Bit, binär antworten)`,
          antwort: se,
          format: "bin",
          weg: `jedes Bit kippen: ${grp(sn)} → ${grp(se)} (dezimal ${2 ** bits - 1} − ${n} = ${erg})`,
          html: `<p>Alle ${bits} Bits umdrehen: ${grp(sn)} → ${grp(se)}
            (dezimal ${2 ** bits - 1} − ${n} = ${erg}).</p>
            <p><b>Sonderfall:</b> NOT braucht eine feste Bitbreite — ohne Breite ist „NOT“ mehrdeutig.</p>`,
          schritte,
        };
      },
      html: `<p>NOT: jedes Bit invertieren (bei fester Bitbreite).</p>
        <p><b>Beispiel:</b> NOT 1011 (4 Bit) → 0100.</p>
        <p><b>Sonderfall:</b> NOT x ist dasselbe wie alle Bits kippen — identisch zum Einerkomplement (Technik 184).</p>`,
    },
    {
      nr: 176, titel: "Linksverschiebung", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** (bits - 1) - 1);
        const shift = ri(1, Math.max(1, Math.min(4, 8 - bitlaenge(n))));
        const erg = n << shift;
        return {
          frage: `${n.toString(2)}₂ << ${shift}`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `${shift} Null${shift > 1 ? "en" : ""} anhängen: ${n.toString(2)} → ${erg.toString(2)} (= ${n} × ${2 ** shift})`,
          html: `<p>Links schieben = mit ${2 ** shift} multiplizieren: ${n.toString(2)} << ${shift} =
            ${erg.toString(2)} (dezimal ${n} × ${2 ** shift} = ${erg}).</p>
            <p><b>Sonderfall:</b> x << k = x · 2^k — Verschieben ist gratis Multiplizieren.</p>`,
          schritte: [
            { text: `${shift} Null${shift > 1 ? "en" : ""} rechts anhängen: ${n.toString(2)} → ${erg.toString(2)}.`, nr: 176 },
            { text: `dezimal: ${n} × ${2 ** shift} = ${erg}.` },
            { text: `Ergebnis: ${erg.toString(2)}` },
          ],
        };
      },
      html: `<p><< k: k Nullen rechts anhängen — Wert × 2^k.</p>
        <p><b>Beispiel:</b> 101 << 2 = 10100 (= 5 × 4 = 20).</p>
        <p><b>Sonderfall:</b> Bei fester Breite fallen die oberen Bits raus (Überlauf).</p>`,
    },
    {
      nr: 177, titel: "Rechtsverschiebung", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(2 ** (bits - 1), 2 ** bits - 1);
        const k = ri(1, bitlaenge(n) - 1);
        const erg = n >> k;
        return {
          frage: `${n.toString(2)}₂ >> ${k}`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `${k} Bit${k > 1 ? "s" : ""} rechts abschneiden: ${n.toString(2)} → ${erg.toString(2)} (= ⌊${n} / ${2 ** k}⌋)`,
          html: `<p>Rechts schieben = durch ${2 ** k} teilen (Rest weg): ${n.toString(2)} >> ${k} =
            ${erg.toString(2)} (dezimal ${n} / ${2 ** k} = ${erg}).</p>
            <p><b>Sonderfall:</b> Die abgeschnittenen Bits sind n mod 2^k — Verschieben und mod hängen zusammen (Technik 108).</p>`,
          schritte: [
            { text: `${k} Bit${k > 1 ? "s" : ""} rechts abschneiden: ${n.toString(2)} → ${erg.toString(2)}.`, nr: 177 },
            { text: `${2 ** k} × ${erg} = ${2 ** k * erg}, ${n} − ${2 ** k * erg} = ${n % 2 ** k}, Rest ${n % 2 ** k} — der Rest fällt weg.` },
            { text: `Ergebnis: ${erg.toString(2)}` },
          ],
        };
      },
      html: `<p>>> k: letzte k Bits fallen weg — ⌊x / 2^k⌋.</p>
        <p><b>Beispiel:</b> 11010 >> 2 = 110 (= ⌊26/4⌋).</p>
        <p><b>Sonderfall:</b> >> ist das Gegenstück zum wiederholten Halbieren (Technik 37).</p>`,
    },
    {
      nr: 178, titel: "Bitrotation", prio: 3,
      gen(stufe) {
        const bits = stufe <= 2 ? 4 : 8;
        const n = ri(2 ** (bits - 1), 2 ** bits - 1);
        const k = ri(1, bits - 1);
        const erg = ((n << k) | (n >> (bits - k))) & (2 ** bits - 1);
        const s = inBin(n, bits), se = inBin(erg, bits);
        /* N4: zeigen, welche Bits wandern — der Trennstrich markiert sie.
           Ist die Rechtsdrehung kürzer (um 7 links = um 1 rechts), so
           beschreiben wir diese; die Bitblöcke sind dieselben. */
        const r = bits - k, rechts = k > r;
        const wander = `${s.slice(0, k)} | ${s.slice(k)} → ${s.slice(k)} | ${s.slice(0, k)}`;
        return {
          frage: `${s} um ${k} nach LINKS rotieren (${bits} Bit, binär antworten)`,
          antwort: se,
          format: "bin",
          weg: rechts
            ? `um ${k} nach links ist dasselbe wie um ${r} nach rechts: ${wander}`
            : `${k === 1 ? "das vordere Bit wandert nach hinten" : `die vorderen ${k} Bits wandern nach hinten`}: ${wander}`,
          html: rechts
            ? `<p>Um ${k} nach links ist dasselbe wie um ${r} nach rechts: ${r === 1 ? "das hintere Bit wandert nach vorn" : `die hinteren ${r} Bits wandern nach vorn`}. ${wander}.</p>
            <p><b>Sonderfall:</b> Rotations-Schaltungen (AES, ChaCha) leben genau davon.</p>`
            : `<p>Rotation = Verschiebung ohne Verlust: ${k === 1 ? "das links rausfallende Bit kommt rechts wieder an" : `die links rausfallenden ${k} Bits kommen rechts wieder an`}. ${wander}.</p>
            <p><b>Sonderfall:</b> Rotations-Schaltungen (AES, ChaCha) leben genau davon.</p>`,
          schritte: [
            { text: rechts
              ? `Um ${k} nach links ist dasselbe wie um ${r} nach rechts — ${r === 1 ? "das hintere Bit wandert nach vorn" : `die hinteren ${r} Bits wandern nach vorn`}: ${wander}.`
              : `${k === 1 ? "Das vordere Bit wandert nach hinten" : `Die vorderen ${k} Bits wandern nach hinten`}: ${wander}.`, nr: 178 },
            { text: `Probe: ${se} um ${rechts ? r : k} nach ${rechts ? "links" : "rechts"} → wieder ${s}.` },
            { text: `Ergebnis: ${se}` },
          ],
        };
      },
      html: `<p>Bits kreisen lassen: links raus, rechts rein (und umgekehrt).</p>
        <p><b>Beispiel:</b> 1001 links rotieren (4 Bit) → 0011.</p>
        <p><b>Sonderfall:</b> Rotation um die Breite = Identität; ROTL(x, 1) nach b Runden = x.</p>`,
    },
    {
      nr: 179, titel: "Hamming-Gewicht", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? ri(4, 6) : stufe === 2 ? 8 : ri(8, 12);
        let n = ri(1, 2 ** bits - 1);
        while (hammingGewicht(n) < Math.ceil(bits / 2)) n = ri(1, 2 ** bits - 1);
        const gruppen = viererGruppen(n, bits);
        const zahlen = gruppen.map((g) => hammingGewicht(parseInt(g, 2)));
        const d = hammingGewicht(n);
        const schritte = [
          { text: `In Vierergruppen von links: ${gruppen.join(" ")}.`, nr: 179 },
          ...gruppen.map((g, i) => ({ text: `${g} hat ${zahlen[i] === 1 ? "1 Eins" : `${zahlen[i]} Einsen`}.` })),
        ];
        if (zahlen.length > 1) schritte.push({ text: `${zahlen[0]} + ${zahlen[1]} = ${zahlen[0] + zahlen[1]}.` });
        if (zahlen.length === 3) schritte.push({ text: `${zahlen[0] + zahlen[1]} + ${zahlen[2]} = ${d}.` });
        schritte.push({ text: `Ergebnis: ${d}` });
        return {
          frage: `Wie viele Einsen hat ${inBin(n, bits)}?`,
          antwort: hammingGewicht(n),
          format: "int",
          weg: `Einsen zählen: ${hammingGewicht(n)}`,
          html: `<p>Bits durchzählen: ${inBin(n, bits)} hat ${hammingGewicht(n)} Einsen
            (und ${bits - hammingGewicht(n)} Nullen).</p>
            <p><b>Sonderfall:</b> Paare 11 abgreifen (zählt doppelt) — schneller als einzeln.</p>`,
          schritte,
        };
      },
      html: `<p>Hamming-Gewicht: Anzahl der 1-Bits (popcount).</p>
        <p><b>Beispiel:</b> 11010110 → 5.</p>
        <p><b>Sonderfall:</b> In der Krypto: Gewicht von Schlüsseln/Nonces auffällig niedrig = schwache Stelle.</p>`,
    },
    {
      nr: 180, titel: "Hamming-Distanz", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 8 : ri(8, 12);
        const a = ri(1, 2 ** bits - 1);
        let b = ri(1, 2 ** bits - 1);
        while (hammingGewicht(a ^ b) < 2) b = ri(1, 2 ** bits - 1);
        const d = hammingGewicht(a ^ b);
        const gruppen = viererGruppen(a ^ b, bits);
        const zahlen = gruppen.map((g) => hammingGewicht(parseInt(g, 2)));
        const schritte = [
          { text: `XOR zeigt die Unterschiede: ${inBin(a, bits)} ⊕ ${inBin(b, bits)} → ${inBin(a ^ b, bits)}.`, nr: 180 },
          ...gruppen.map((g, i) => ({ text: `${g} hat ${zahlen[i] === 1 ? "1 Unterschied" : `${zahlen[i]} Unterschiede`}.` })),
        ];
        if (zahlen.length > 1) schritte.push({ text: `${zahlen[0]} + ${zahlen[1]} = ${zahlen[0] + zahlen[1]}.` });
        if (zahlen.length === 3) schritte.push({ text: `${zahlen[0] + zahlen[1]} + ${zahlen[2]} = ${d}.` });
        schritte.push({ text: `Ergebnis: ${d}` });
        return {
          frage: `Hamming-Distanz zwischen ${inBin(a, bits)} und ${inBin(b, bits)}?`,
          antwort: d,
          format: "int",
          weg: `unterschiedliche Stellen: ${inBin(a ^ b, bits)} → ${d}`,
          html: `<p>Stellen vergleichen, Differenzen zählen: ${inBin(a, bits)} vs ${inBin(b, bits)}
            unterscheidet ${d} Bit${d === 1 ? "" : "s"} (XOR-Muster ${inBin(a ^ b, bits)}).</p>
            <p><b>Sonderfall:</b> Distanz = Hamming-Gewicht von a ⊕ b (Technik 179 + 172 kombiniert).</p>`,
          schritte,
        };
      },
      html: `<p>Hamming-Distanz: Anzahl der Bitstellen, in denen sich zwei Werte unterscheiden.</p>
        <p><b>Beispiel:</b> 1011 vs 1101: Positionen 2 und 3 → Distanz 2.</p>
        <p><b>Sonderfall:</b> Minimaldistanz eines Codes = Fehlerkorrektur-Fähigkeit (⌊(d−1)/2⌋).</p>`,
    },
    {
      nr: 181, titel: "Parität bestimmen", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? ri(4, 6) : stufe === 2 ? 8 : ri(8, 12);
        let n = ri(0, 2 ** bits - 1);
        while (hammingGewicht(n) < 2) n = ri(0, 2 ** bits - 1);
        const gruppen = viererGruppen(n, bits);
        const zahlen = gruppen.map((g) => hammingGewicht(parseInt(g, 2)));
        const s = zahlen.reduce((x, y) => x + y, 0);
        const even = s % 2 === 0;
        const schritte = [
          { text: `Einsen zählen, je Vierergruppe: ${gruppen.join(" ")}.`, nr: 181 },
          ...gruppen.map((g, i) => ({ text: `${g} hat ${zahlen[i] === 1 ? "1 Eins" : `${zahlen[i]} Einsen`}.` })),
        ];
        if (zahlen.length > 1) schritte.push({ text: `${zahlen[0]} + ${zahlen[1]} = ${zahlen[0] + zahlen[1]}.` });
        if (zahlen.length === 3) schritte.push({ text: `${zahlen[0] + zahlen[1]} + ${zahlen[2]} = ${s}.` });
        schritte.push({ text: `${s % 2 === 0 ? "Ja" : "Nein"} — ${s} Einsen, ${s % 2 === 0 ? "gerade" : "ungerade"} Parität.` });
        return {
          frage: `Ist die Parität von ${inBin(n, bits)} gerade (even parity)?`,
          antwort: even,
          format: "bool",
          weg: `${hammingGewicht(n)} Einsen → ${even ? "gerade" : "ungerade"} Parität`,
          html: `<p>Einsen zählen: ${inBin(n, bits)} hat ${hammingGewicht(n)} —
            ${even ? `gerade Anzahl → even parity.` : `ungerade Anzahl → odd parity.`}</p>
            <p><b>Sonderfall:</b> Paritätsbit ergänzt auf gerade/ungerade Gesamtzahl — einfachste Fehlererkennung.</p>`,
          schritte,
        };
      },
      html: `<p>Parität: gerade/ungerade Anzahl der Einsen.</p>
        <p><b>Beispiel:</b> 110101 → 4 Einsen → gerade Parität.</p>
        <p><b>Sonderfall:</b> XOR aller Bits = Paritätsbit (a ⊕ b ⊕ c … zählt mod 2).</p>`,
    },
    {
      nr: 182, titel: "XOR-Terme kürzen", prio: 3,
      gen(stufe) {
        const bits = stufe <= 2 ? 4 : 8;
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        if (stufe >= 3) {
          const c = ri(1, 2 ** bits - 1);
          return {
            frage: `${a.toString(2)} ⊕ ${b.toString(2)} ⊕ ${c.toString(2)} ⊕ ${a.toString(2)} ⊕ ${c.toString(2)}`,
            antwort: b.toString(2),
            format: "bin",
            weg: `Paare kürzen: a⊕a = 0 und c⊕c = 0 → übrig bleibt ${b.toString(2)}`,
            html: `<p>XOR mit sich selbst hebt auf: a ⊕ a = 0.
              Beide Paare (${a.toString(2)}) und (${c.toString(2)}) kürzen sich —
              übrig bleibt ${b.toString(2)}.</p>
              <p><b>Sonderfall:</b> Reihenfolge egal (XOR ist kommutativ und assoziativ).</p>`,
            schritte: [
              { text: `Zwei Paare kürzen sich: ${inBin(a, bits)} ⊕ ${inBin(a, bits)} → 0, ${inBin(c, bits)} ⊕ ${inBin(c, bits)} → 0.`, nr: 182 },
              { text: `Übrig bleibt ${b.toString(2)}.` },
              { text: `Ergebnis: ${b.toString(2)}` },
            ],
          };
        }
        return {
          frage: `${a.toString(2)} ⊕ ${b.toString(2)} ⊕ ${a.toString(2)}`,
          antwort: b.toString(2),
          format: "bin",
          weg: `a ⊕ a = 0 → übrig bleibt ${b.toString(2)}`,
          html: `<p>Gleiche Terme fallen weg: ${a.toString(2)} ⊕ ${a.toString(2)} = 0.
            Es bleibt ${b.toString(2)} — ohne ein einziges Bit zu rechnen.</p>
            <p><b>Sonderfall:</b> Grundlage: x ⊕ x = 0 und x ⊕ 0 = x — XOR-Ketten sind „Buchhaltung ohne Übertrag“.</p>`,
          schritte: [
            { text: `Gleiche Terme kürzen sich: ${inBin(a, bits)} ⊕ ${inBin(a, bits)} → 0.`, nr: 182 },
            { text: `Übrig bleibt ${b.toString(2)}.` },
            { text: `Ergebnis: ${b.toString(2)}` },
          ],
        };
      },
      html: `<p>In XOR-Ketten gleiche Terme wegkürzen: a ⊕ b ⊕ a = b.</p>
        <p><b>Beispiel:</b> 1011 ⊕ 1100 ⊕ 1011 = 1100.</p>
        <p><b>Sonderfall:</b> Warum OTP perfekt ist: m ⊕ k ⊕ k = m — der Schlüssel löscht sich selbst.</p>`,
    },
    {
      nr: 183, titel: "Bitmasken anwenden", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** bits - 1);
        if (Math.random() < 0.5) {
          const k = ri(1, bits - 1);
          const maske = 2 ** k - 1;
          const erg = n & maske;
          const gN = viererGruppen(n, bits), gM = viererGruppen(maske, bits);
          return {
            frage: `${inBin(n, bits)} AND Maske ${inBin(maske, bits)} — was bleibt (binär)?`,
            antwort: erg.toString(2),
            format: "bin",
            weg: `untere ${k} Bit${k > 1 ? "s" : ""} durchlassen, Rest auf 0: ${erg.toString(2)}${erg === 0 ? " (= 0)" : ""}`,
            html: `<p>Die Maske lässt genau die unteren ${k} Bit${k > 1 ? "s" : ""} durch:
              ${inBin(n, bits)} & ${inBin(maske, bits)} = ${inBin(erg, bits)} (dezimal ${n} mod ${2 ** k} = ${erg}).</p>
              <p><b>Sonderfall:</b> n & (2^k − 1) = n mod 2^k — Maskieren ist mod-Rechnen (Technik 108).</p>`,
            schritte: [
              { text: `Maske Bit für Bit unter die Zahl: ${inBin(n, bits)} und ${inBin(maske, bits)}.`, nr: 183 },
              ...gN.map((ga, i) => ({ text: `${ga} und ${gM[i]} → ${inBin(parseInt(ga, 2) & parseInt(gM[i], 2), ga.length)}.` })),
              { text: `Untere ${k} Bit${k > 1 ? "s" : ""} durchgelassen: ${erg.toString(2)}.` },
              { text: `Ergebnis: ${erg.toString(2)}` },
            ],
          };
        }
        const k = ri(0, bits - 1);
        const gesetzt = ((n >> k) & 1) === 1;
        return {
          frage: `Ist Bit ${k} (von rechts, 0-zählend) in ${inBin(n, bits)} gesetzt?`,
          antwort: gesetzt,
          format: "bool",
          weg: `Bit ${k} von ${inBin(n, bits)} ist ${gesetzt ? "1" : "0"} (Maske ${inBin(2 ** k, bits)})`,
          html: `<p>Bit ${k} prüfen: n & 2^${k} — hier ${n} & ${2 ** k} = ${n & 2 ** k}${(n & 2 ** k) !== 0 ? " ≠ 0" : ""}.
            Bit ist ${gesetzt ? "gesetzt." : "nicht gesetzt."}</p>
            <p><b>Sonderfall:</b> Erst >> k, dann & 1 — der sichere Zweischritt zum Bit-Lesen.</p>`,
          schritte: [
            { text: `Bit ${k} prüfen: Maske 2^${k} = ${2 ** k} — nur diese Stelle zählt.`, nr: 183 },
            { text: `An Stelle ${k} von rechts steht in ${inBin(n, bits)} eine ${gesetzt ? "1" : "0"}.` },
            { text: `${gesetzt ? "Ja" : "Nein"} — Bit ${k} ist ${gesetzt ? "gesetzt" : "nicht gesetzt"}.` },
          ],
        };
      },
      html: `<p>Masken: AND extrahiert Bits (n & (2^k−1) = n mod 2^k), Bit-Test via n & 2^k.</p>
        <p><b>Beispiel:</b> 11010110 & 00001111 = 0110.</p>
        <p><b>Sonderfall:</b> Flags prüfen, Bits löschen (&amp; ~maske), setzen (| maske), umschalten (⊕ maske).</p>`,
    },
    {
      nr: 184, titel: "Einerkomplement", prio: 2,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** bits - 2);
        const erg = 2 ** bits - 1 - n;
        const gN = viererGruppen(n, bits);
        const gK = gN.map((ga) => inBin(15 - parseInt(ga, 2), ga.length));
        return {
          frage: `Einerkomplement von ${inBin(n, bits)} (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `alle Bits kippen (oder ${2 ** bits - 1} − ${n} = ${erg}): ${inBin(erg, bits)}`,
          html: `<p>Alle Bits invertieren: ${inBin(n, bits)} → ${inBin(erg, bits)}.
            Rechnerisch: ${2 ** bits - 1} − ${n} = ${erg} (alle Einsen minus Wert).</p>
            <p><b>Sonderfall:</b> Einerkomplement + 1 = Zweierkomplement (Technik 185).</p>`,
          schritte: bits === 8 ? [
            { text: `Alle ${bits} Bits kippen: ${inBin(n, bits)} → ${inBin(erg, bits)}.`, nr: 184 },
            { text: `Linke Vierergruppe kippen: ${gN[0]} → ${gK[0]}.` },
            { text: `Rechte Vierergruppe kippen: ${gN[1]} → ${gK[1]}.` },
            { text: `Zusammensetzen: ${gK[0]} ${gK[1]} → ${inBin(erg, bits)}.` },
            { text: `dezimal: ${2 ** bits - 1} − ${n} = ${erg}.` },
            { text: `Ergebnis: ${inBin(erg, bits)}` },
          ] : [
            { text: `Alle ${bits} Bits kippen: ${inBin(n, bits)} → ${inBin(erg, bits)}.`, nr: 184 },
            { text: `dezimal: ${2 ** bits - 1} − ${n} = ${erg}.` },
            { text: `Ergebnis: ${inBin(erg, bits)}` },
          ],
        };
      },
      html: `<p>Einerkomplement: alle Bits invertieren = (2^b − 1) − x.</p>
        <p><b>Beispiel:</b> Einerkomplement von 0101 (4 Bit) = 1010.</p>
        <p><b>Sonderfall:</b> Historische Darstellung negativer Zahlen (mit zwei Nullen) — heute nur Zwischenschritt.</p>`,
    },
    {
      nr: 185, titel: "Zweierkomplement", prio: 2,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** bits - 2);
        const erg = 2 ** bits - n;
        const kipp = 2 ** bits - 1 - n;
        const carry = kipp + 1 === 2 ** bits;
        return {
          frage: `Zweierkomplement von ${inBin(n, bits)} (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `invertieren: ${inBin(2 ** bits - 1 - n, bits)}, +1 → ${inBin(erg, bits)} (oder ${2 ** bits} − ${n} = ${erg})`,
          html: `<p>Weg 1: Einerkomplement ${inBin(2 ** bits - 1 - n, bits)}, dann +1 → ${inBin(erg, bits)}.
            Weg 2: ${2 ** bits} − ${n} = ${erg}. Beides gleich.</p>
            <p><b>Sonderfall:</b> Darzustellen ist −${n}: im ${bits}-Bit-Ring ist −${n} ≡ ${erg} (mod ${2 ** bits}).</p>`,
          schritte: [
            { text: `Erst kippen: ${inBin(n, bits)} → ${inBin(kipp, bits)}.`, nr: 185 },
            { text: `Dann binär 1 addieren: ${inBin(kipp, bits)} plus 1 → ${inBin(erg, bits)}${carry ? " (Übertrag wandert durch)" : ""}.` },
            { text: `dezimal: ${2 ** bits} − ${n} = ${erg}.` },
            { text: `Ergebnis: ${inBin(erg, bits)}` },
          ],
        };
      },
      html: `<p>Zweierkomplement: invertieren + 1, oder 2^b − x.</p>
        <p><b>Beispiel:</b> Zweierkomplement von 0110 (4 Bit) = 1010 (= −6).</p>
        <p><b>Sonderfall:</b> Genau so rechnen Prozessoren: a − b = a + Zweierkomplement(b) (Technik 171, 9).</p>`,
    },
    {
      nr: 186, titel: "Bitlänge bestimmen", prio: 3,
      gen(stufe) {
        /* N4: Stufen unterscheiden — leicht bis 255, normal bis 4095,
           schwer bis 65536 (schwer meidet die Nähe zu 2^k). */
        let n = stufe <= 1 ? ri(2, 255) : stufe === 2 ? ri(256, 4095) : ri(4096, 65536);
        let k = bitlaenge(n);
        if (stufe > 2) {
          while (n < 1.05 * 2 ** (k - 1) || n > 0.95 * 2 ** k) {
            n = ri(4096, 65536);
            k = bitlaenge(n);
          }
        }
        const basis = `2^${k - 1} = ${2 ** (k - 1)}, 2^${k} = ${2 ** k} — ${n} liegt dazwischen.`;
        const schritte = k >= 13
          ? [
              { text: `Anker: 2^10 = 1024, 2^12 = 4096 — größenordentlich einordnen.`, nr: 186 },
              { text: basis },
            ]
          : k >= 11
            ? [
                { text: `Anker: 2^10 = 1024 — größenordentlich einordnen.`, nr: 186 },
                { text: basis },
              ]
            : [
                { text: basis, nr: 186 },
              ];
        schritte.push(
          { text: `Die untere Potenz passt in ${n}, die obere nicht mehr — also ${k} Bits.` },
          { text: `Ergebnis: ${k}` },
        );
        return {
          frage: `Wie viele Bits braucht ${n} (ohne führende Nullen)?`,
          antwort: k,
          format: "int",
          weg: `2^${k - 1} = ${2 ** (k - 1)}, 2^${k} = ${2 ** k} — ${n} liegt dazwischen, also ${k} Bits`,
          html: `<p>2^${k - 1} = ${2 ** (k - 1)}, 2^${k} = ${2 ** k} — ${n} liegt dazwischen, also ${k} Bits.</p>
            <p><b>Sonderfall:</b> Zweierpotenz-Ablesen: ist n kleiner als 2 hoch k, passen höchstens k Bits (Technik 140 für die Umkehrung).</p>`,
          schritte,
        };
      },
      html: `<p>Bitlänge: kleinste k mit n < 2^k — zwischen welche Zweierpotenzen fällt n?</p>
        <p><b>Beispiel:</b> 100 → 7 Bits (64 ≤ 100 < 128).</p>
        <p><b>Sonderfall:</b> „128-Bit-Sicherheit“ heißt: Suchraum 2^128 — Bitlänge ist der Logarithmus (Technik 139).</p>`,
    },
    {
      nr: 187, titel: "Carryless Multiplication", prio: 3,
      gen(stufe) {
        const b1 = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(3, 4) : ri(4, 6);
        const b2 = stufe <= 1 ? ri(2, 3) : ri(3, 4);
        const a = ri(2 ** (b1 - 1), 2 ** b1 - 1);
        const b = ri(2 ** (b2 - 1), 2 ** b2 - 1);
        const erg = f2mul(a, b);
        /* Q4: jede 1 von b benennt eine versetzte Kopie von a; die Kopien
           werden laufend XOR-verknüpft — es gibt keine Überträge.
           R2.3: je XOR eine eigene bild-Zeile (a = laufendes Produkt,
           b = verschobene Kopie), Start bei der ersten echten Kopie —
           „0 ⊕ x = x" entfällt. */
        const kopien = [];
        for (let i = 0; i < b2; i++) if ((b >> i) & 1) kopien.push({ i, v: a << i });
        const schritte = [
          { text: `Keine Überträge: jede 1 in ${b.toString(2)} kopiert ${a.toString(2)} um ihre Stellenzahl nach links.`, nr: 187 },
        ];
        for (const k of kopien) schritte.push({ text: `Die 1 an Stelle ${k.i} liefert die Kopie ${k.v.toString(2)}.` });
        let acc = 0;
        for (const k of kopien) {
          if (acc === 0) { acc = k.v; continue; }
          const neu = acc ^ k.v;
          schritte.push({ text: `${acc.toString(2)} ⊕ ${k.v.toString(2)} = ${neu.toString(2)}.`,
            bild: { op: "⊕", a: acc, b: k.v, erg: neu, basis: 2 } });
          acc = neu;
        }
        schritte.push({ text: `Ergebnis: ${erg.toString(2)}` });
        return {
          frage: `${a.toString(2)} ⊗ ${b.toString(2)} (F₂, ohne Überträge, binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `${b.toString(2)} unter ${a.toString(2)} schreiben, versetzt XOR statt +: ${erg.toString(2)}`,
          schritte,
          html: `<p>Wie schriftliches Multiplizieren, aber OHNE Überträge:
            Jede 1 von ${b.toString(2)} kopiert ${a.toString(2)} versetzt; alle Zeilen XOR-en.
            Ergebnis: ${erg.toString(2)}.</p>
            <p><b>Sonderfall:</b> Genau die Multiplikation in GF(2^n) (Technik 202) —
            Übergänge werden dort modulo einem Polynom reduziert.</p>`,
        };
      },
      html: `<p>⊗: schriftliche Multiplikation mit XOR statt Addition — keine Überträge.</p>
        <p><b>Beispiel:</b> 101 ⊗ 11 = 101 ⊕ 1010 = 1111.</p>
        <p><b>Sonderfall:</b> In AES: GF(2⁸)-Multiplikation — erst carryless, dann mod Reduktionspolynom (Technik 202).</p>`,
    },
  ],
});
