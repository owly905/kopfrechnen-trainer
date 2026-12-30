"use strict";

/* Kategorie 9: Binär, Hexadezimal und Bits (Techniken 164–187) */

KRYPTO_KATS.push({
  id: "k09",
  titel: "9. Binär, Hexadezimal und Bits",
  techniken: [
    {
      nr: 164, titel: "Dezimal → Binär", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(3, 15) : stufe === 2 ? ri(16, 63) : ri(64, 255);
        const teile = [];
        let r = n;
        for (let k = Math.floor(Math.log2(n)); k >= 0; k--) {
          if (r >= 2 ** k) { teile.push(`2^${k}`); r -= 2 ** k; }
        }
        return {
          frage: `${n} in Binär`,
          antwort: n.toString(2),
          format: "bin",
          weg: `${n} = ${teile.join(" + ")} → ${n.toString(2)}`,
          html: `<p>Größte Zweierpotenz abräumen: ${n} = ${teile.join(" + ")}.
            Bits setzen: ${n.toString(2)}.</p>
            <p><b>Sonderfall:</b> Alternativ halbieren mit Rest notieren (Reste unten lesen).</p>`,
        };
      },
      html: `<p>Zweierpotenzen abziehen (64, 32, 16, 8, 4, 2, 1) und Bits setzen.</p>
        <p><b>Beispiel:</b> 13 = 8+4+1 = 1101₂.</p>
        <p><b>Sonderfall:</b> 2^k-Werte sind 1 gefolgt von k Nullen (Technik 126).</p>`,
    },
    {
      nr: 165, titel: "Binär → Dezimal", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(3, 15) : stufe === 2 ? ri(16, 63) : ri(64, 255);
        const bin = n.toString(2);
        return {
          frage: `${bin}₂ in Dezimal`,
          antwort: n,
          format: "int",
          weg: bin.split("").reverse().map((b, i) => b === "1" ? `2^${i}` : null).filter(Boolean)
            .reverse().join(" + ") + ` = ${n}`,
          html: `<p>Stellenwerte addieren: ${bin.split("").reverse().map((b, i) => b === "1" ? `2^${i}` : null)
            .filter(Boolean).join(" + ")} = ${n}.</p>
            <p><b>Sonderfall:</b> Von rechts: 1, 2, 4, 8 … — nur die Einsen zählen.</p>`,
        };
      },
      html: `<p>Stellenwerte (1, 2, 4, 8, …) der Einsen addieren.</p>
        <p><b>Beispiel:</b> 10110₂ = 16+4+2 = 22.</p>
        <p><b>Sonderfall:</b> Verdopplung von links: 1→2→4→5→10→11 (links kommt 0: doppeln, 1: doppeln +1).</p>`,
    },
    {
      nr: 166, titel: "Hex → Dezimal", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(1, 15) : stufe === 2 ? ri(16, 255) : ri(256, 4095);
        const hex = n.toString(16).toUpperCase();
        /* Befund C.166: Stellenwerte für ALLE Ziffern (dreistellige brauchen ×256) */
        const stellen = hex.split("")
          .map((z, i) => `${z}×${16 ** (hex.length - 1 - i)}`)
          .join(" + ");
        const stellenWerte = hex.split("")
          .map((z, i) => `${parseInt(z, 16) * 16 ** (hex.length - 1 - i)}`)
          .join(" + ");
        return {
          frage: `${hex} (hex) in Dezimal`,
          antwort: n,
          format: "int",
          weg: `${hex.length === 1 ? `${hex}₁₆ = ${n}` : `${stellen} = ${n}`}`,
          html: `<p>${hex.length === 1
            ? `Eine Hex-Ziffer: ${hex} = ${n}.`
            : `Stellenwerte: ${stellen} = ${stellenWerte} = ${n}.`}
            Hex-Ziffern: A=10 … F=15.</p>
            <p><b>Sonderfall:</b> FF = 255, 10 = 16 — die zwei häufigsten Verwechslungen.</p>`,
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
        return {
          frage: `${n} in Hexadezimal`,
          antwort: n.toString(16).toUpperCase(),
          format: "hex",
          weg: stufe === 1
            ? `${n} = ${Math.floor(n / 16)}×16 + ${n % 16} → ${n.toString(16).toUpperCase()}`
            : `${n} / 16 = ${Math.floor(n / 16)} Rest ${n % 16} → ${n.toString(16).toUpperCase()}`,
          html: `<p>Durch 16 teilen, Reste von rechts lesen: ${n} = ${Math.floor(n / 16)}·16 + ${n % 16}.
            Hex: ${n.toString(16).toUpperCase()} (10→A, … 15→F).</p>
            <p><b>Sonderfall:</b> Bytes: erst hohes Nibble (÷16), dann Rest — zwei Divisionen pro Byte.</p>`,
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
        return {
          frage: `${bin}₂ in Hexadezimal`,
          antwort: n.toString(16).toUpperCase(),
          format: "hex",
          weg: nibbles.map(([b, h]) => `${b}=${h}`).join(", "),
          html: `<p>In 4er-Blöcke (Nibbles) schneiden und je Block eine Hex-Ziffer:
            ${nibbles.map(([b, h]) => `${b}→${h}`).join(" | ")} → ${n.toString(16).toUpperCase()}.</p>
            <p><b>Sonderfall:</b> Die 16 Nibble-Muster auswendig: 1010=A, 1111=F —
            die Brücke zwischen Bit- und Hex-Welt.</p>`,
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
        return {
          frage: `${hex} (hex) in Binär`,
          antwort: inBin(n, ziffern * 4),
          format: "bin",
          weg: nibbles.map(([z, b]) => `${z}=${b}`).join(", "),
          html: `<p>Jede Hex-Ziffer als 4 Bits: ${nibbles.map(([z, b]) => `${z}→${b}`).join(" | ")}.
            Ergebnis: ${inBin(n, ziffern * 4)}.</p>
            <p><b>Sonderfall:</b> Führende Nullen gehören zur Darstellung (0A = 0000 1010) —
            1 Hex-Ziffer ist IMMER 4 Bits.</p>`,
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
        return {
          frage: `${a.toString(2)}₂ + ${b.toString(2)}₂ (binär antworten)`,
          antwort: (a + b).toString(2),
          format: "bin",
          weg: `0+0=0, 0+1=1, 1+1=10 (Übertrag); dezimal: ${a} + ${b} = ${a + b}`,
          html: `<p>Stellenweise, Übertrag merken: ${a.toString(2)} + ${b.toString(2)} =
            ${(a + b).toString(2)} (dezimal ${a} + ${b} = ${a + b}).</p>
            <p><b>Sonderfall:</b> 1+1 = 10 ist der einzige Übertragsfall — alles andere wie dezimal.</p>`,
        };
      },
      html: `<p>Stellenweise addieren; 1+1 = 0 mit Übertrag 1.</p>
        <p><b>Beispiel:</b> 1011 + 0110 = 10001.</p>
        <p><b>Sonderfall:</b> Doppelte Überträge (1+1 plus Übertrag) kommen von rechts nach links seltener vor als gedacht.</p>`,
    },
    {
      nr: 171, titel: "Binäre Subtraktion", prio: 2,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        let a = ri(2 ** (bits - 1), 2 ** bits - 1), b = ri(1, 2 ** (bits - 1) - 1);
        return {
          frage: `${a.toString(2)}₂ − ${b.toString(2)}₂ (binär antworten)`,
          antwort: (a - b).toString(2),
          format: "bin",
          weg: `dezimal: ${a} − ${b} = ${a - b} → ${(a - b).toString(2)}`,
          html: `<p>${a.toString(2)} − ${b.toString(2)}: dezimal ${a} − ${b} = ${a - b} =
            ${(a - b).toString(2)}₂. Im Kopf oft über Dezimal sicherer.</p>
            <p><b>Sonderfall:</b> Direkt in Binär: „Leihen“ wie dezimal, oder Zweierkomplement addieren (Technik 185).</p>`,
        };
      },
      html: `<p>Binär subtrahieren: leihen wie dezimal — oder plus Zweierkomplement.</p>
        <p><b>Beispiel:</b> 1101 − 0110 = 0111.</p>
        <p><b>Sonderfall:</b> „Leihen“ über mehrere Stellen (1000 − 0001 = 0111) ist der Stolperfall.</p>`,
    },
    {
      nr: 172, titel: "XOR", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(2 ** (bits - 1), 2 ** bits - 1);   // MSB gesetzt
        const b = ri(1, 2 ** (bits - 1) - 1);            // MSB frei
        const erg = a ^ b;
        return {
          frage: `${a.toString(2)}₂ ⊕ ${b.toString(2)}₂`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `stelleweise: 1⊕1=0, 0⊕0=0, bei unterschiedlichen Stellen 1 → ${erg.toString(2)}`,
          html: `<p>XOR: gleich → 0, unterschiedlich → 1.
            ${a.toString(2)} ⊕ ${b.toString(2)} = ${erg.toString(2)} (dezimal ${a} ^ ${b} = ${erg}).</p>
            <p><b>Sonderfall:</b> XOR mit sich selbst löscht: a ⊕ a = 0 — Grundlage von One-Time-Pad und Parität.</p>`,
        };
      },
      html: `<p>⊕: gleich 0, verschieden 1 — „entweder-oder“.</p>
        <p><b>Beispiel:</b> 1011 ⊕ 1100 = 0111.</p>
        <p><b>Sonderfall:</b> XOR ist Addition ohne Übertrag — genau das ist carryless multiplication (Technik 187).</p>`,
    },
    {
      nr: 173, titel: "AND", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        const erg = a & b;
        return {
          frage: `${a.toString(2)}₂ AND ${b.toString(2)}₂ (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `nur wo BEIDE 1 haben, bleibt 1: ${erg.toString(2)}${erg === 0 ? " (leer)" : ""}`,
          html: `<p>AND: 1 nur bei 1 UND 1. ${a.toString(2)} AND ${b.toString(2)} =
            ${erg.toString(2)} (dezimal ${erg}).</p>
            <p><b>Sonderfall:</b> Ergebnis 0 heißt: keine gemeinsame 1-Bit-Stelle — AND ist der „Filter“.</p>`,
        };
      },
      html: `<p>AND: nur gemeinsam gesetzte Bits überleben.</p>
        <p><b>Beispiel:</b> 1011 AND 1100 = 1000.</p>
        <p><b>Sonderfall:</b> Bitmasken (Technik 183) sind AND mit konstantem Muster.</p>`,
    },
    {
      nr: 174, titel: "OR", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        const erg = a | b;
        return {
          frage: `${a.toString(2)}₂ OR ${b.toString(2)}₂ (binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `wo MINDESTENS eine 1 steht, bleibt 1: ${erg.toString(2)}`,
          html: `<p>OR: 1, wenn irgendeine Seite 1 hat. ${a.toString(2)} OR ${b.toString(2)} =
            ${erg.toString(2)} (dezimal ${erg}).</p>
            <p><b>Sonderfall:</b> OR „sammelt“ Bits — Bits setzen geht mit OR (a OR 2^k setzt Bit k).</p>`,
        };
      },
      html: `<p>OR: Bits vereinigen — mindestens eine 1 genügt.</p>
        <p><b>Beispiel:</b> 1011 OR 1100 = 1111.</p>
        <p><b>Sonderfall:</b> Flag-Register und Bit-Sets nutzen OR.</p>`,
    },
    {
      nr: 175, titel: "NOT", prio: 3,
      gen(stufe) {
        const bits = stufe <= 1 ? 4 : stufe === 2 ? 6 : 8;
        const n = ri(1, 2 ** bits - 1);
        const erg = 2 ** bits - 1 - n;
        return {
          frage: `NOT ${inBin(n, bits)} (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `jedes Bit kippen: ${inBin(n, bits)} → ${inBin(erg, bits)}`,
          html: `<p>Alle ${bits} Bits umdrehen: ${inBin(n, bits)} → ${inBin(erg, bits)}
            (dezimal ${n} → ${erg}).</p>
            <p><b>Sonderfall:</b> NOT braucht eine feste Bitbreite — ohne Breite ist „NOT“ mehrdeutig.</p>`,
        };
      },
      html: `<p>NOT: jedes Bit invertieren (bei fester Bitbreite).</p>
        <p><b>Beispiel:</b> NOT 1011 (4 Bit) = 0100.</p>
        <p><b>Sonderfall:</b> NOT x = (2^b − 1) − x — identisch zum Einerkomplement (Technik 184).</p>`,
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
        return {
          frage: `${inBin(n, bits)} um ${k} nach LINKS rotieren (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `vorne ${k} Bit${k > 1 ? "s" : ""} abschneiden, hinten anhängen: ${inBin(n, bits)} → ${inBin(erg, bits)}`,
          html: `<p>Rotation = Verschiebung ohne Verlust: die links rausfallenden ${k} Bit${k > 1 ? "s" : ""}
            kommen rechts wieder an. ${inBin(n, bits)} → ${inBin(erg, bits)}.</p>
            <p><b>Sonderfall:</b> Rotations-Schaltungen (AES, ChaCha) leben genau davon.</p>`,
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
        const n = ri(1, 2 ** bits - 1);
        return {
          frage: `Wie viele Einsen hat ${inBin(n, bits)}?`,
          antwort: hammingGewicht(n),
          format: "int",
          weg: `Einsen zählen: ${hammingGewicht(n)}`,
          html: `<p>Bits durchzählen: ${inBin(n, bits)} hat ${hammingGewicht(n)} Einsen
            (und ${bits - hammingGewicht(n)} Nullen).</p>
            <p><b>Sonderfall:</b> Paare 11 abgreifen (zählt doppelt) — schneller als einzeln.</p>`,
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
        const a = ri(1, 2 ** bits - 1), b = ri(1, 2 ** bits - 1);
        const d = hammingGewicht(a ^ b);
        return {
          frage: `Hamming-Distanz zwischen ${inBin(a, bits)} und ${inBin(b, bits)}?`,
          antwort: d,
          format: "int",
          weg: `unterschiedliche Stellen: ${inBin(a ^ b, bits)} → ${d}`,
          html: `<p>Stellen vergleichen, Differenzen zählen: ${inBin(a, bits)} vs ${inBin(b, bits)}
            unterscheidet ${d} Bit${d === 1 ? "" : "s"} (XOR-Muster ${inBin(a ^ b, bits)}).</p>
            <p><b>Sonderfall:</b> Distanz = Hamming-Gewicht von a ⊕ b (Technik 179 + 172 kombiniert).</p>`,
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
        const n = ri(0, 2 ** bits - 1);
        const even = hammingGewicht(n) % 2 === 0;
        return {
          frage: `Ist die Parität von ${inBin(n, bits)} gerade (even parity)?`,
          antwort: even,
          format: "bool",
          weg: `${hammingGewicht(n)} Einsen → ${even ? "gerade" : "ungerade"} Parität`,
          html: `<p>Einsen zählen: ${inBin(n, bits)} hat ${hammingGewicht(n)} —
            ${even ? `gerade Anzahl → even parity.` : `ungerade Anzahl → odd parity.`}</p>
            <p><b>Sonderfall:</b> Paritätsbit ergänzt auf gerade/ungerade Gesamtzahl — einfachste Fehlererkennung.</p>`,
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
          return {
            frage: `${inBin(n, bits)} AND Maske ${inBin(maske, bits)} — was bleibt (binär)?`,
            antwort: erg.toString(2),
            format: "bin",
            weg: `untere ${k} Bit${k > 1 ? "s" : ""} durchlassen, Rest auf 0: ${erg.toString(2)}${erg === 0 ? " (= 0)" : ""}`,
            html: `<p>Die Maske lässt genau die unteren ${k} Bit${k > 1 ? "s" : ""} durch:
              ${inBin(n, bits)} & ${inBin(maske, bits)} = ${inBin(erg, bits)} (dezimal ${n} mod ${2 ** k} = ${erg}).</p>
              <p><b>Sonderfall:</b> n & (2^k − 1) = n mod 2^k — Maskieren ist mod-Rechnen (Technik 108).</p>`,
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
        return {
          frage: `Einerkomplement von ${inBin(n, bits)} (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `alle Bits kippen (oder ${2 ** bits - 1} − ${n} = ${erg}): ${inBin(erg, bits)}`,
          html: `<p>Alle Bits invertieren: ${inBin(n, bits)} → ${inBin(erg, bits)}.
            Rechnerisch: ${2 ** bits - 1} − ${n} = ${erg} (alle Einsen minus Wert).</p>
            <p><b>Sonderfall:</b> Einerkomplement + 1 = Zweierkomplement (Technik 185).</p>`,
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
        return {
          frage: `Zweierkomplement von ${inBin(n, bits)} (${bits} Bit, binär antworten)`,
          antwort: inBin(erg, bits),
          format: "bin",
          weg: `invertieren: ${inBin(2 ** bits - 1 - n, bits)}, +1 → ${inBin(erg, bits)} (oder ${2 ** bits} − ${n} = ${erg})`,
          html: `<p>Weg 1: Einerkomplement ${inBin(2 ** bits - 1 - n, bits)}, dann +1 → ${inBin(erg, bits)}.
            Weg 2: ${2 ** bits} − ${n} = ${erg}. Beides gleich.</p>
            <p><b>Sonderfall:</b> Darzustellen ist −${n}: im ${bits}-Bit-Ring ist −${n} ≡ ${erg} (mod ${2 ** bits}).</p>`,
        };
      },
      html: `<p>Zweierkomplement: invertieren + 1, oder 2^b − x.</p>
        <p><b>Beispiel:</b> Zweierkomplement von 0110 (4 Bit) = 1010 (= −6).</p>
        <p><b>Sonderfall:</b> Genau so rechnen Prozessoren: a − b = a + Zweierkomplement(b) (Technik 171, 9).</p>`,
    },
    {
      nr: 186, titel: "Bitlänge bestimmen", prio: 3,
      gen(stufe) {
        const n = stufe <= 1 ? ri(2, 255) : stufe === 2 ? ri(256, 65535) : ri(65536, 2 ** 20);
        return {
          frage: `Wie viele Bits braucht ${n} (ohne führende Nullen)?`,
          antwort: bitlaenge(n),
          format: "int",
          weg: `2^${bitlaenge(n) - 1} = ${2 ** (bitlaenge(n) - 1)} ≤ ${n} < 2^${bitlaenge(n)} = ${2 ** bitlaenge(n)} → ${bitlaenge(n)} Bits`,
          html: `<p>${n} liegt zwischen 2^${bitlaenge(n) - 1} = ${2 ** (bitlaenge(n) - 1)} und
            2^${bitlaenge(n)} = ${2 ** bitlaenge(n)} — also ${bitlaenge(n)} Bits.</p>
            <p><b>Sonderfall:</b> Zweierpotenz-Ablesen: n < 2^k ⇒ höchstens k Bits (Technik 140 für die Umkehrung).</p>`,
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
        return {
          frage: `${a.toString(2)} ⊗ ${b.toString(2)} (F₂, ohne Überträge, binär antworten)`,
          antwort: erg.toString(2),
          format: "bin",
          weg: `${b.toString(2)} unter ${a.toString(2)} schreiben, versetzt XOR statt +: ${erg.toString(2)}`,
          html: `<p>Wie schriftliches Multiplizieren, aber OHNE Überträge:
            Jede 1 von ${b.toString(2)} kopiert ${a.toString(2)} versetzt; alle Zeilen XOR-en.
            Ergebnis: ${erg.toString(2)}.</p>
            <p><b>Sonderfall:</b> Genau die Multiplikation in GF(2^n) (Technik 199) —
            Übergänge werden dort modulo einem Polynom reduziert.</p>`,
        };
      },
      html: `<p>⊗: schriftliche Multiplikation mit XOR statt Addition — keine Überträge.</p>
        <p><b>Beispiel:</b> 101 ⊗ 11 = 101 ⊕ 1010 = 1111.</p>
        <p><b>Sonderfall:</b> In AES: GF(2⁸)-Multiplikation — erst carryless, dann mod Reduktionspolynom (Technik 199).</p>`,
    },
  ],
});
