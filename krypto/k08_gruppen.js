"use strict";

/* Kategorie 8: Modulare Exponentiation und Gruppen (Techniken 141–163) */

/* Eindeutige Primteiler einer Zahl */
function primTeilerVon(n) { return [...new Set(primfaktoren(n))]; }

KRYPTO_KATS.push({
  id: "k08",
  titel: "8. Modulare Exponentiation und Gruppen",
  techniken: [
    {
      nr: 141, titel: "Square-and-Multiply", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(13, 23);
        const a = ri(2, p - 2);
        const e = stufe <= 1 ? ri(5, 7) : stufe === 2 ? ri(9, 13) : ri(12, 20);
        const bin = e.toString(2);
        const quadrate = [modpow(a, 1, p)];
        for (let i = 1; i < bin.length; i++) quadrate.push(quadrate[i - 1] ** 2 % p);
        const treffer = [];
        for (let i = 0; i < bin.length; i++) {
          if (bin[i] === "1") treffer.push(`a^${2 ** (bin.length - 1 - i)}=${quadrate[bin.length - 1 - i]}`);
        }
        return {
          frage: `${a}^${e} mod ${p}`,
          antwort: modpow(a, e, p),
          format: "int",
          weg: `${e} = ${bin}₂; Quadrate: ${quadrate.map((q, i) => `a^${2 ** i}=${q}`).join(", ")}; ` +
            `multipliziere: ${treffer.join(" × ")} → ${modpow(a, e, p)}`,
          html: `<p>Exponent binär: ${e} = ${bin}₂. Quadriere durch: a¹=${a}, a²=${quadrate[1] ?? a}, …
            Multipliziere nur die Quadrate, deren Bit = 1: ${treffer.join(" × ")} =
            ${modpow(a, e, p)} mod ${p}.</p>
            <p><b>Sonderfall:</b> Die Binärstellen von ${e} wählen die Schritte —
            ~log₂(e) Quadrierungen statt ${e - 1} Multiplikationen.</p>`,
        };
      },
      html: `<p>Exponent binär zerlegen; quadrieren nach jedem Bit, multiplizieren bei Bit 1.</p>
        <p><b>Beispiel:</b> 3^13 mod 17: 13 = 1101; 3²≡9, 3⁴≡13, 3⁸≡16; 16×13×3 ≡ (−1)(−4)·3 = 12.</p>
        <p><b>Sonderfall:</b> Der Standard-Algorithmus für RSA- und DH-Operationen — negative Repräsentanten (Technik 99) sparen Schritte.</p>`,
    },
    {
      nr: 142, titel: "Wiederholtes modulares Quadrieren", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
        const a = ri(2, p - 2);
        const k = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(3, 4) : ri(3, 5);
        const kette = [modpow(a, 1, p)];
        for (let i = 1; i <= k; i++) kette.push(kette[i - 1] ** 2 % p);
        return {
          frage: `${a}^(2^${k}) mod ${p}`,
          antwort: kette[k],
          format: "int",
          weg: kette.map((v, i) => i === 0 ? `${a}^1=${v}` : `${a}^${2 ** i}=${v}`).join(", "),
          html: `<p>${k} Runden quadrieren: ${kette.map((v, i) => `${v}${i < k ? " → " : ""}`).join("")}
            — jeder Schritt: Quadrat, dann mod ${p}. Ergebnis ${kette[k]}.</p>
            <p><b>Sonderfall:</b> Zwischenwerte bleiben immer < ${p} — genau deshalb ist modulares Quadrieren kopfrechenbar.</p>`,
        };
      },
      html: `<p>a → a² → a⁴ → a⁸ … nach jedem Quadrieren mod reduzieren.</p>
        <p><b>Beispiel:</b> 3⁴ mod 17: 3²=9, 9²=81 ≡ 13.</p>
        <p><b>Sonderfall:</b> Exponenten als Zweierpotenz sind der schnelle Spezialfall von Square-and-Multiply (Technik 141).</p>`,
    },
    {
      nr: 143, titel: "Kleine Potenzzyklen erkennen", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(5, 11) : stufe === 2 ? primZufall(7, 13) : primZufall(11, 17);
        let a = ri(2, p - 2), L = ordnung(a, p);
        let tries = 0;
        while ((L > 10 || L < 3) && tries++ < 40) { a = ri(2, p - 2); L = ordnung(a, p); }
        if (L > 10 || L < 3) {
          for (let k = 2; k <= p - 2; k++) { const o = ordnung(k, p); if (o >= 3 && o <= 10) { a = k; L = o; break; } }
        }
        const zyklus = [];
        for (let i = 1; i <= L; i++) zyklus.push(modpow(a, i, p));
        const q = ri(2, 4), r = ri(1, L - 1), e = L * q + r;
        return {
          frage: `Potenzen von ${a} mod ${p}: ${zyklus.join(", ")}. Was ist ${a}^${e} mod ${p}?`,
          antwort: zyklus[r - 1],
          format: "int",
          weg: `${e} = ${L}·${q} + ${r} → nach ${q} vollen Zyklen steht man bei ${a}^${r} = ${zyklus[r - 1]}`,
          html: `<p>Der Zyklus hat Länge ${L} (${a}^${L} ≡ 1).${e} enthält ${q} volle Runden und ${r} Rest:
            ${a}^${e} ≡ ${a}^${r} = ${zyklus[r - 1]}.</p>
            <p><b>Sonderfall:</b> Zykluslängen teilen die Gruppenordnung (Lagrange, Technik 153) —
            bei Primzahlen also p−1.</p>`,
        };
      },
      html: `<p>Potenzen wiederholen sich zyklisch: hoher Exponent = volle Runden wegwerfen, Rest bleibt.</p>
        <p><b>Beispiel:</b> 3 mod 7: 3, 2, 6, 4, 5, 1 — 3^13 = 3^(12+1) ≡ 3.</p>
        <p><b>Sonderfall:</b> Zyklusende ist immer 1 — a^L ≡ 1 markiert den Rundenschluss.</p>`,
    },
    {
      nr: 144, titel: "Potenzen von −1 vereinfachen", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(5, 11) : stufe === 2 ? primZufall(11, 19) : primZufall(17, 31);
        const k = ri(3, stufe <= 1 ? 9 : stufe === 2 ? 15 : 25);
        const gerade = k % 2 === 0;
        return {
          frage: `${p - 1}^${k} mod ${p} (Tipp: ${p - 1} ≡ −1)`,
          antwort: gerade ? 1 : p - 1,
          format: "int",
          weg: `(−1)^${k} = ${gerade ? "1" : "−1"} → ${gerade ? 1 : `${p - 1} (≡ −${1})`}`,
          html: `<p>${p - 1} ≡ −1 (mod ${p}). Also ${p - 1}^${k} ≡ (−1)^${k} =
            ${gerade ? `+1 (gerader Exponent).` : `−1 ≡ ${p - 1} (ungerader Exponent).`}</p>
            <p><b>Sonderfall:</b> Dieselbe ±1-Logik für −2, −3 …: erst Betragspotenz, dann Vorzeichen.</p>`,
        };
      },
      html: `<p>Basis ≡ −1: Exponent gerade ⇒ 1, ungerade ⇒ −1.</p>
        <p><b>Beispiel:</b> 16^7 mod 17 = (−1)^7 = −1 ≡ 16.</p>
        <p><b>Sonderfall:</b> In Square-and-Multiply-Ketten (Technik 141) sind Faktoren ≡ −1 Gratis-Produkte.</p>`,
    },
    {
      nr: 145, titel: "Exponenten modulo Gruppenordnung reduzieren", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
        let a = ri(2, p - 2), L = ordnung(a, p);
        let tries = 0;
        while (L < 3 && tries++ < 40) { a = ri(2, p - 2); L = ordnung(a, p); }
        if (L < 3) {
          for (let k = 2; k <= p - 2; k++) { const o = ordnung(k, p); if (o >= 3) { a = k; L = o; break; } }
        }
        const q = ri(2, 5), r = ri(1, Math.min(5, L - 1)), e = L * q + r;
        return {
          frage: `ord(${a}) = ${L} in Z_${p}*. Was ist ${a}^${e} mod ${p}?`,
          antwort: modpow(a, r, p),
          format: "int",
          weg: `${e} mod ${L} = ${r} → ${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, p)}`,
          html: `<p>Da ${a}^${L} ≡ 1, zählen nur volle Runden: ${e} = ${L}·${q} + ${r}.
            Also ${a}^${e} ≡ (${a}^${L})^${q} · ${a}^${r} ≡ ${a}^${r} = ${modpow(a, r, p)}.</p>
            <p><b>Sonderfall:</b> Bei Generatoren ist L = p−1 — das ist Fermat (Technik 146) als Spezialfall.</p>`,
        };
      },
      html: `<p>a^e = a^(e mod ord(a)) — Exponenten auf den Zyklusrest schrumpfen.</p>
        <p><b>Beispiel:</b> ord 6: a^20 = a^(20 mod 6) = a².</p>
        <p><b>Sonderfall:</b> RSA-Entschlüsselung nutzt das: d wirkt mod φ(n) (Technik 147).</p>`,
    },
    {
      nr: 146, titel: "Kleiner Satz von Fermat", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(5, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(11, 23);
        const a = ri(2, p - 2);
        if (stufe === 3) {
          const r = ri(1, p - 2), e = ri(3, 6) * (p - 1) + r;
          return {
            frage: `${a}^${e} mod ${p}`,
            antwort: modpow(a, r, p),
            format: "int",
            weg: `Fermat: ${a}^${p - 1} ≡ 1; ${e} = ${Math.floor(e / (p - 1))}·${p - 1} + ${r} → ${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, p)}`,
            html: `<p>${e} = ${Math.floor(e / (p - 1))}·${p - 1} + ${r}. Da ${a}^${p - 1} ≡ 1 (Fermat),
              bleibt ${a}^${r} = ${modpow(a, r, p)}.</p>
              <p><b>Sonderfall:</b> Gilt nur, weil ${p} prim ist und ${p} ∤ ${a} — die zwei Voraussetzungen immer prüfen.</p>`,
          };
        }
        const m = ri(1, stufe <= 1 ? 2 : 4);
        /* E.146: Rest r zulassen — sonst ist die Antwort in Stufe 1–2 immer 1 */
        const r = ri(0, p - 2);
        const e = (p - 1) * m + r;
        return {
          frage: `${a}^${e} mod ${p}`,
          antwort: r === 0 ? 1 : modpow(a, r, p),
          format: "int",
          weg: `Fermat: ${a}^${p - 1} ≡ 1; ${e} = ${m}·${p - 1} + ${r} → ` +
            (r === 0 ? `Vielfaches von ${p - 1} → 1` : `${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, p)}`),
          html: `<p>Fermat: ${a}^${p - 1} ≡ 1 (mod ${p}), denn ${p} ist prim und teilt ${a} nicht.
            ${e} = ${m}·${p - 1} + ${r} — der Vielfache-Anteil fällt weg,` +
            (r === 0 ? ` übrig bleibt 1.` : ` übrig bleibt ${a}^${r} = ${modpow(a, r, p)}.`) + `</p>
            <p><b>Sonderfall:</b> Umkehrung gilt NICHT: Carmichael-Zahlen täuschen Primzeit vor (Fermat-Test ist nur ein Zeuge).</p>`,
        };
      },
      html: `<p>a^(p−1) ≡ 1 mod p für Primzahl p mit p ∤ a.</p>
        <p><b>Beispiel:</b> 6^10 mod 11 = 1.</p>
        <p><b>Sonderfall:</b> Ermöglicht Exponentenreduktion: a^e ≡ a^(e mod (p−1)). Basis des Fermat-Tests und RSA.</p>`,
    },
    {
      nr: 147, titel: "Satz von Euler", prio: 3,
      gen(stufe) {
        const menge = stufe <= 1 ? [9, 10, 15, 21, 25] : stufe === 2 ? [27, 28, 33, 35, 49] : [65, 77, 85, 91, 121];
        const n = wahle(menge);
        let a = ri(2, n - 1);
        let tries = 0;
        while (ggT(a, n) !== 1 && tries++ < 40) a = ri(2, n - 1);
        const ph = phi(n);
        /* E.147: Exponent Vielfaches von φ(n) plus Rest — sonst ist die
           Antwort immer 1. Rest r = φ(n) selbst ergibt dann wieder 1.
           Nacharbeit 4: in Stufe 3 den Rest nach der Reduktion auf 0–3
           begrenzen — bei 42^212 mod 85 (φ = 64) blieb sonst 42^20 übrig,
           kaum im Kopf lösbar. Die Antwort variiert über a, n und r. */
        const m = ri(1, stufe <= 1 ? 2 : 4);
        const r = stufe === 3 ? ri(0, 3) : ri(1, ph);
        const e = ph * m + r;
        return {
          frage: `φ(${n}) = ${ph}. Was ist ${a}^${e} mod ${n}?`,
          antwort: r === 0 ? 1 : modpow(a, r, n),
          format: "int",
          weg: `Euler: ggT(${a}, ${n}) = 1 → ${a}^${ph} ≡ 1; ${e} = ${m}·${ph} + ${r} → ` +
            (r === 0 ? `Vielfaches von ${ph} → 1` : `${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, n)}`),
          html: `<p>Euler: Ist ggT(${a}, ${n}) = 1, dann ${a}^φ(${n}) ≡ 1 (mod ${n}).
            Hier φ(${n}) = ${ph}; ${e} = ${m}·${ph} + ${r} — der Vielfache-Anteil fällt weg,` +
            (r === 0 ? ` übrig bleibt 1.` : ` übrig bleibt ${a}^${r} = ${modpow(a, r, n)}.`) + `</p>
            <p><b>Sonderfall:</b> Fermat ist der Primzahl-Spezialfall (φ(p) = p−1). Ohne Teilerfremdheit KANN es schiefgehen.</p>`,
        };
      },
      html: `<p>a^φ(n) ≡ 1 mod n bei ggT(a, n) = 1 — Verallgemeinerung von Fermat auf zusammengesetzte n.</p>
        <p><b>Beispiel:</b> 3^6 mod 7 = 1 (φ(7) = 6); 2^14 mod 21: φ(21) = 12, 14 = 12 + 2 → 2² = 4.</p>
        <p><b>Sonderfall:</b> RSA: e·d ≡ 1 mod φ(n) — deshalb „funktioniert“ die Entschlüsselung.</p>`,
    },
    {
      nr: 148, titel: "φ(p) = p − 1", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(5, 31) : stufe === 2 ? primZufall(37, 97) : primZufall(101, 199);
        return {
          frage: `φ(${p})`,
          antwort: p - 1,
          format: "int",
          weg: `${p} prim → alle ${p - 1} Werte 1…${p - 1} sind teilerfremd`,
          html: `<p>${p} ist prim: kein Wert 1…${p - 1} teilt ${p}.
            Also φ(${p}) = ${p} − 1 = ${p - 1}.</p>
            <p><b>Sonderfall:</b> Deshalb ist |Z_p*| = p−1 — die Standard-Gruppenordnung der Krypto.</p>`,
        };
      },
      html: `<p>Primzahl: φ(p) = p−1 — alle Nicht-Null-Reste sind invertierbar.</p>
        <p><b>Beispiel:</b> φ(13) = 12.</p>
        <p><b>Sonderfall:</b> φ(2) = 1 — die kleinste nicht-triviale Gruppe.</p>`,
    },
    {
      nr: 149, titel: "φ(p^k) = p^k − p^(k−1)", prio: 3,
      gen(stufe) {
        /* Befund B.149: p muss prim sein (bisher auch 4 und 6) */
        const p = stufe <= 1 ? primZufall(2, 5) : stufe === 2 ? primZufall(3, 7) : primZufall(2, 7);
        const k = stufe <= 2 ? ri(2, 3) : ri(3, 4);
        const n = p ** k;
        return {
          frage: `φ(${p}^${k}) = φ(${n})`,
          antwort: n - p ** (k - 1),
          format: "int",
          weg: `${n} − ${p}^${k - 1} = ${n} − ${p ** (k - 1)} = ${n - p ** (k - 1)} (nur die ${p}-Vielfachen fallen raus)`,
          html: `<p>Von den ${n} Werten sind die ${p ** (k - 1)} Vielfachen von ${p} NICHT teilerfremd.
            φ(${n}) = ${n} − ${p ** (k - 1)} = ${n - p ** (k - 1)}.</p>
            <p><b>Sonderfall:</b> p^k − p^(k−1) = p^(k−1)(p−1) — erst p−1, dann noch mal p^(k−1)-mal.</p>`,
        };
      },
      html: `<p>φ(p^k) = p^k − p^(k−1): alle Werte minus die p-Vielfachen.</p>
        <p><b>Beispiel:</b> φ(9) = 9 − 3 = 6.</p>
        <p><b>Sonderfall:</b> Bei 2^k: φ(2^k) = 2^(k−1) — genau die Hälfte.</p>`,
    },
    {
      nr: 150, titel: "φ(pq) = (p−1)(q−1)", prio: 3,
      gen(stufe) {
        const lo = stufe <= 1 ? 3 : stufe === 2 ? 5 : 11;
        const hi = stufe <= 1 ? 13 : stufe === 2 ? 19 : 29;
        const kandidaten = PRIM_BIS_100.filter((t) => t >= lo && t <= hi && t > 2);
        const p = wahle(kandidaten);
        let q = wahle(kandidaten);
        while (q === p) q = wahle(kandidaten);
        const n = p * q;
        return {
          frage: stufe <= 2 ? `φ(${n})? (${n} = ${p}·${q})` : `φ(${n})? (${n} faktorisieren)`,
          antwort: (p - 1) * (q - 1),
          format: "int",
          weg: `(${p}−1)(${q}−1) = ${p - 1}·${q - 1} = ${(p - 1) * (q - 1)}`,
          html: `<p>${n} = ${p}·${q} (verschiedene Primzahlen):
            φ = (${p}−1)(${q}−1) = ${p - 1}·${q - 1} = ${(p - 1) * (q - 1)}.</p>
            <p><b>Sonderfall:</b> NICHT n−1 (${n - 1}) und nicht n−2 — der klassische RSA-Anfängerfehler.</p>`,
        };
      },
      html: `<p>n = p·q (zwei Primzahlen) ⇒ φ(n) = (p−1)(q−1).</p>
        <p><b>Beispiel:</b> φ(35) = 4·6 = 24.</p>
        <p><b>Sonderfall:</b> Das RSA-φ(n); p = q wäre φ(p²) = p(p−1) — Regel gilt nur für VERSCHIEDENE Primzahlen.</p>`,
    },
    {
      nr: 151, titel: "Gruppenordnung bestimmen", prio: 3,
      gen(stufe) {
        const menge = stufe <= 1 ? [10, 12, 15, 21, 25] : stufe === 2 ? [26, 28, 33, 35] : [49, 65, 77, 91, 95];
        const n = wahle(menge);
        const ph = phi(n);
        return {
          frage: `Wie viele Elemente hat Z_${n}* (invertierbare Reste mod ${n})?`,
          antwort: ph,
          format: "int",
          weg: `|Z_${n}*| = φ(${n}) = ${n}·${primTeilerVon(n).map((t) => `(1−1/${t})`).join("")} = ${ph}`,
          html: `<p>Die multiplikative Gruppe mod ${n} enthält genau die teilerfremden Reste:
            φ(${n}) = ${ph} Elemente (${primTeilerVon(n).join(" und ")} rauschen raus).</p>
            <p><b>Sonderfall:</b> Bei Primzahl wäre es p−1 — hier zählt die φ-Formel (Technik 148–150).</p>`,
        };
      },
      html: `<p>|Z_n*| = φ(n) — Gruppenordnung = Anzahl invertierbarer Reste.</p>
        <p><b>Beispiel:</b> |Z_10*| = φ(10) = 4 (nämlich 1, 3, 7, 9).</p>
        <p><b>Sonderfall:</b> Die Gruppenordnung begrenzt alle Elementordnungen (Lagrange, Technik 153).</p>`,
    },
    {
      nr: 152, titel: "Elementordnung bestimmen", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(13, 19) : primZufall(19, 29);
        const a = ri(2, p - 2);
        const L = ordnung(a, p);
        const kette = [];
        for (let i = 1; i <= Math.min(L, 6); i++) kette.push(`${a}^${i}=${modpow(a, i, p)}`);
        return {
          frage: `Kleinste positive Zahl L mit ${a}^L ≡ 1 (mod ${p})?`,
          antwort: L,
          format: "int",
          weg: `Potenzen: ${kette.join(", ")}${L > 6 ? `, …, ${a}^${L}=1` : ` — bei L = ${L} kommt die 1`}`,
          html: `<p>Potenzen von ${a} aufschreiben: ${kette.join(", ")}${L > 6 ? `, …` : ``}.
            Die 1 fällt bei L = ${L} — das ist die Ordnung. Kontrolle: ${L} teilt ${p - 1} (Lagrange).</p>
            <p><b>Sonderfall:</b> Ordnung 1 nur für a ≡ 1; Ordnung p−1 heißt Generator (Technik 154).</p>`,
        };
      },
      html: `<p>Elementordnung: Potenzen durchzählen, bis 1 kommt.</p>
        <p><b>Beispiel:</b> 3 mod 7: 3, 2, 6, 4, 5, 1 → Ordnung 6.</p>
        <p><b>Sonderfall:</b> ord(a) teilt immer p−1 — Kandidaten sind nur Teiler von p−1.</p>`,
    },
    {
      nr: 153, titel: "Satz von Lagrange", prio: 3,
      gen(stufe) {
        const g = wahle(stufe <= 1 ? [6, 8, 10, 12] : stufe === 2 ? [14, 16, 18, 20] : [24, 28, 30, 36]);
        const teiler = [];
        for (let t = 2; t < g; t++) if (g % t === 0) teiler.push(t);
        const ja = Math.random() < 0.5;
        let L;
        if (ja) L = wahle(teiler);
        else { do { L = ri(3, g - 1); } while (g % L === 0); }
        return {
          frage: `Kann eine Gruppe mit ${g} Elementen ein Element der Ordnung ${L} haben?`,
          antwort: ja,
          format: "bool",
          weg: `${g} ${ja ? "" : "NICHT "}durch ${L} teilbar → Lagrange ${ja ? "erlaubt" : "verbietet"} Ordnung ${L}`,
          html: `<p>Lagrange: Die Ordnung jedes Elements teilt die Gruppenordnung.
            ${g} ${ja ? `ist durch ${L} teilbar (${g}/${L} = ${g / L}) — Ordnung ${L} ist möglich.` : `ist NICHT durch ${L} teilbar (Rest ${g % L}) — Ordnung ${L} ist unmöglich.`}</p>
            <p><b>Sonderfall:</b> Nur Teiler sind Kandidaten — beim Suchen von Elementordnungen erst Teilerliste aufstellen.</p>`,
        };
      },
      html: `<p>ord(a) teilt |G| — Elementordnungen sind immer Teiler der Gruppenordnung.</p>
        <p><b>Beispiel:</b> Gruppe der Ordnung 12: Ordnungen nur aus {1, 2, 3, 4, 6, 12}.</p>
        <p><b>Sonderfall:</b> Umkehrung gilt in zyklischen Gruppen (zu jedem Teiler existiert ein Element), nicht allgemein.</p>`,
    },
    {
      nr: 154, titel: "Generatoren mit Primteilern prüfen", prio: 3,
      gen(stufe) {
        const p = wahle(stufe <= 1 ? [7, 11] : stufe === 2 ? [13, 17, 19] : [19, 23, 29]);
        const a = ri(2, p - 2);
        const istGen = istPrimitiveWurzel(a, p);
        const teiler = primTeilerVon(p - 1);
        const pruef = teiler.map((t) => `${a}^${(p - 1) / t}=${modpow(a, (p - 1) / t, p)}`);
        return {
          frage: `Ist ${a} ein Generator von Z_${p}*?`,
          antwort: istGen,
          format: "bool",
          weg: `Primteiler von ${p - 1}: ${teiler.join(", ")} → ${pruef.join(", ")} — ` +
            `${istGen ? "alle ≠ 1 → Generator" : "ein Ergebnis ist 1 → kein Generator"}`,
          html: `<p>${p} − 1 = ${primfaktoren(p - 1).join("×")}, Primteiler ${teiler.join(", ")}.
            Prüfe ${a}^(${p}−1)/q für jeden: ${pruef.join(", ")}.
            ${istGen ? `Alle ≠ 1 → ${a} erzeugt die ganze Gruppe.` : `Ein Treffer = 1 → ${a} liegt in einer echten Untergruppe.`}</p>
            <p><b>Sonderfall:</b> Statt ${p - 2} Potenzen durchzuprobieren reichen hier ${teiler.length} Prüfungen.</p>`,
        };
      },
      html: `<p>g ist Generator gdw. g^((p−1)/q) ≠ 1 für alle Primteiler q von p−1.</p>
        <p><b>Beispiel:</b> p = 11, q ∈ {2, 5}: 2^5 = 32 ≡ 10 ≠ 1, 2^2 = 4 ≠ 1 → 2 ist Generator.</p>
        <p><b>Sonderfall:</b> Nur die PRIMTEiler prüfen — zusammengesetzte Teiler folgen automatisch.</p>`,
    },
    {
      nr: 155, titel: "Anzahl der Generatoren: φ(n)", prio: 2,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(13, 29);
        const erg = phi(p - 1);
        return {
          frage: `Wie viele Generatoren hat die zyklische Gruppe Z_${p}* (Ordnung ${p - 1})?`,
          antwort: erg,
          format: "int",
          weg: `φ(${p - 1}) = ${erg} (${primfaktoren(p - 1).join("×")} → ${primTeilerVon(p - 1).map((t) => `${t - 1}/${t}`).join(" · ")})`,
          html: `<p>Zyklische Gruppe der Ordnung ${p - 1}: die Generatoren sind g^k mit ggT(k, ${p - 1}) = 1 —
            das sind φ(${p - 1}) = ${erg} Stück.</p>
            <p><b>Sonderfall:</b> Ist p−1 prim, sind fast alle Elemente Generatoren; hat p−1 viele kleine Teiler, sind Generatoren selten.</p>`,
        };
      },
      html: `<p>Zyklische Gruppe der Ordnung n hat genau φ(n) Generatoren.</p>
        <p><b>Beispiel:</b> Z_13* (Ordnung 12): φ(12) = 4 Generatoren.</p>
        <p><b>Sonderfall:</b> Generatoren sind genau die g^k mit teilerfremdem k.</p>`,
    },
    {
      nr: 156, titel: "ord(g^k) = ord(g)/ggT(ord(g),k)", prio: 3,
      gen(stufe) {
        const L = wahle(stufe <= 1 ? [6, 8, 9, 10] : stufe === 2 ? [12, 14, 15, 18] : [20, 21, 24, 28]);
        const k = ri(2, L - 1);
        const g = ggT(L, k);
        return {
          frage: `In einer zyklischen Gruppe: ord(g) = ${L}. Was ist ord(g^${k})?`,
          antwort: L / g,
          format: "int",
          weg: `ggT(${L}, ${k}) = ${g} → ord(g^${k}) = ${L}/${g} = ${L / g}`,
          html: `<p>ord(g^${k}) = ord(g) / ggT(ord(g), ${k}) = ${L} / ${g} = ${L / g}.
            Der ggT „isst“ den gemeinsamen Anteil des Exponenten.</p>
            <p><b>Sonderfall:</b> ${g === 1 ? `Hier ist ggT = 1 — g^${k} hat dieselbe Ordnung wie g (bleibt Generator).` : `ggT > 1: die Potenz verliert Ordnung — nur noch ${L / g}.`}</p>`,
        };
      },
      html: `<p>ord(g^k) = ord(g) / ggT(ord(g), k).</p>
        <p><b>Beispiel:</b> ord(g) = 12, k = 8: ggT(12, 8) = 4 → ord(g⁸) = 3.</p>
        <p><b>Sonderfall:</b> k teilerfremd zu ord(g) ⇒ Potenz bleibt Generator.</p>`,
    },
    {
      nr: 157, titel: "Kleine diskrete Logarithmen durch Auflisten", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(11, 13) : stufe === 2 ? primZufall(13, 17) : primZufall(17, 23);
        let a = ri(2, p - 2), L = ordnung(a, p);
        let tries = 0;
        while (L < 3 && tries++ < 40) { a = ri(2, p - 2); L = ordnung(a, p); }
        const x = ri(1, L - 1);
        const b = modpow(a, x, p);
        const kette = [];
        for (let i = 1; i <= Math.min(x, 6); i++) kette.push(`${a}^${i}=${modpow(a, i, p)}`);
        return {
          frage: `${a}^x ≡ ${b} (mod ${p}) — kleinstes x?`,
          antwort: diskretLog(a, b, p),
          format: "int",
          weg: `Liste: ${kette.join(", ")}${x > 6 ? `, …, ${a}^${x}=${b}` : ``} → x = ${diskretLog(a, b, p)}`,
          html: `<p>Potenzen von ${a} auflisten: ${kette.join(", ")}${x > 6 ? `, …` : ``}.
            Bei x = ${diskretLog(a, b, p)} steht ${b} — das ist der diskrete Logarithmus.</p>
            <p><b>Sonderfall:</b> Existiert nur, wenn ${b} in der von ${a} erzeugten Untergruppe liegt —
            bei Generatoren also immer.</p>`,
        };
      },
      html: `<p>Diskreter Logarithmus: x suchen mit a^x ≡ b — kleines p: einfach durchlisten.</p>
        <p><b>Beispiel:</b> 2^x ≡ 8 (mod 11): 2, 4, 8 → x = 3.</p>
        <p><b>Sonderfall:</b> Für große p ist das praktisch unmöglich — genau das macht Diffie-Hellman sicher (Technik 158).</p>`,
    },
    {
      nr: 158, titel: "Baby-Step-Giant-Step", prio: 2,
      html: `<p>Diskrete Logarithmen in √p Schritten statt p: Tabelle der „Baby-Steps“ a^0…a^(m−1) aufschreiben (m = ⌈√p⌉),
            dann in „Giant-Steps“ der Größe a^m durch die Reste springen, bis ein Treffer fällt.</p>
        <p><b>Beispiel:</b> p = 23, a = 5, b = 8: m = 5; Babys 1, 5, 2, 10, 4; a^(−5) ≡ 15; 8·15 ≡ 5 = a^1, also x = 5 + 1 = 6.</p>
        <p><b>Sonderfall:</b> Speicher √p, Zeit √p — der Ausgangspunkt für Index-Calculus- und Pollard-Angriffe; nur theoretisch bedeutsam (keine Trainingsaufgabe, hier zählt Technik 157).</p>`,
    },
    {
      nr: 159, titel: "Quadratische Reste bestimmen", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 11) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
        const reste = quadratreste(p);
        const ja = Math.random() < 0.5;
        let a;
        if (ja) a = wahle([...reste]);
        else { do { a = ri(1, p - 1); } while (reste.has(a)); }
        return {
          frage: `Ist ${a} ein quadratischer Rest mod ${p}? (x² ≡ ${a} lösbar?)`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `x = ${wurzelMod(a, p)}: ${wurzelMod(a, p)}² = ${wurzelMod(a, p) ** 2} ≡ ${a} → ja`
            : `Euler: ${a}^${(p - 1) / 2} ≡ ${modpow(a, (p - 1) / 2, p)} = −1 → kein Rest`,
          html: ja
            ? `<p>${a} ist Rest: x = ${wurzelMod(a, p)} löst x² ≡ ${a} (Probe: ${wurzelMod(a, p)}² = ${wurzelMod(a, p) ** 2}).
              Die Hälfte von 1…${p - 1} sind Reste — ${a} gehört dazu.</p>`
            : `<p>Euler-Kriterium: ${a}^${(p - 1) / 2} ≡ ${modpow(a, (p - 1) / 2, p)} ≡ −1 (mod ${p})
              → ${a} ist NICHT quadratischer Rest.</p>
              <p><b>Sonderfall:</b> Die Quadrate 1², 2², … verteilen sich auf genau (p−1)/2 Reste.</p>`,
        };
      },
      html: `<p>Quadratischer Rest: a ist QR mod p, wenn x² ≡ a lösbar ist — Quadrate durchprobieren oder Euler-Kriterium.</p>
        <p><b>Beispiel:</b> mod 7: QR sind 1, 2, 4 (aus 1, 4, 2, 2, 4, 1).</p>
        <p><b>Sonderfall:</b> Genau (p−1)/2 der Werte sind QR — die andere Hälfte hat keine Wurzel.</p>`,
    },
    {
      nr: 160, titel: "Symmetrie: x² ≡ (−x)²", prio: 3,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(17, 29);
        const x = ri(1, p - 1);
        const c = x * x % p;
        return {
          frage: `x = ${x} löst x² ≡ ${c} (mod ${p}). Wie heißt die zweite Lösung y ≠ ${x}?`,
          antwort: mod(-x, p),
          format: "int",
          weg: `y ≡ −${x} ≡ ${p} − ${x} = ${p - x}; Probe: ${p - x}² ≡ ${c}`,
          html: `<p>Zu jeder Lösung gibt es die gespiegelte: y ≡ −x ≡ ${p} − ${x} (mod ${p}).
            Probe: (${p - x})² = ${(p - x) ** 2} ≡ ${(p - x) ** 2 % p} = ${c} ✓.</p>
            <p><b>Sonderfall:</b> x ≡ −x nur bei x ≡ 0 oder p = 2 — sonst sind es wirklich zwei verschiedene Lösungen.</p>`,
        };
      },
      html: `<p>x und −x haben dasselbe Quadrat: Lösungen von x² ≡ c kommen paarweise ±x.</p>
        <p><b>Beispiel:</b> mod 13: 5² ≡ (−5)² ≡ 12 — Lösungen 5 und 8.</p>
        <p><b>Sonderfall:</b> Deshalb hat jede QR genau zwei Wurzeln (außer c ≡ 0).</p>`,
    },
    {
      nr: 161, titel: "Legendre-Symbol", prio: 2,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
        const a = ri(1, p - 1);
        const e = modpow(a, (p - 1) / 2, p);
        const antw = e === 1 ? 1 : -1;
        return {
          frage: `Legendre-Symbol (${a}/${p}) — 1 oder −1?`,
          antwort: antw,
          format: "int",
          weg: `Euler-Kriterium: ${a}^${(p - 1) / 2} ≡ ${e} → (${a}/${p}) = ${antw === 1 ? "1 (Rest)" : "−1 (Nicht-Rest)"}`,
          html: `<p>Euler-Kriterium: ${a}^(${p}−1)/2 = ${a}^${(p - 1) / 2} ≡ ${e} (mod ${p}).
            ${e === 1 ? `≡ 1 → ${a} ist quadratischer Rest.` : `≡ ${e} ≡ −1 → ${a} ist Nicht-Rest.`}
            (${a}/${p}) = ${antw}.</p>
            <p><b>Sonderfall:</b> (a/p) = 0 hieße p | a — hier ausgeschlossen, da 0 < ${a} < ${p}.</p>`,
        };
      },
      html: `<p>(a/p) = 1 (Rest), −1 (Nicht-Rest), 0 (p teilt a); berechenbar via a^((p−1)/2) mod p.</p>
        <p><b>Beispiel:</b> (5/11): 5⁵ = 3125 ≡ 1 → 1.</p>
        <p><b>Sonderfall:</b> (a/2) ist separat definiert; für große a nutzt man Reziprozität (Technik 162).</p>`,
    },
    {
      nr: 162, titel: "Quadratisches Reziprozitätsgesetz", prio: 1,
      html: `<p>Für ungerade Primzahlen p, q: (p/q)·(q/p) = (−1)^((p−1)/2·(q−1)/2) —
            das Legendre-Symbol lässt sich „umkippen“, wenn p oder q ≡ 1 mod 4 ist.</p>
        <p><b>Beispiel:</b> (3/7)·(7/3) = −1, da beide ≡ 3 mod 4: (3/7) = −(7/3) = −(1/3) = −1.</p>
        <p><b>Sonderfall:</b> Ergänzungssätze: (−1/p) = (−1)^((p−1)/2), (2/p) = (−1)^((p²−1)/8) —
            (2/p) = 1 gdw. p ≡ ±1 mod 8. Nur Theorie: in Trainingssituationen reicht Euler-Kriterium (Technik 161).</p>`,
    },
    {
      nr: 163, titel: "Kleine modulare Quadratwurzeln", prio: 2,
      gen(stufe) {
        const p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(13, 23);
        const x = ri(1, p - 1);
        const c = x * x % p;
        return {
          frage: `x² ≡ ${c} (mod ${p}) — kleinste positive Lösung?`,
          antwort: Math.min(x, p - x),
          format: "int",
          weg: `Lösungen ${x} und ${p - x} (≈ ±${Math.min(x, p - x)}) → kleinste: ${Math.min(x, p - x)}`,
          html: `<p>Quadrate durchprobieren: ${Math.min(x, p - x)}² = ${Math.min(x, p - x) ** 2} ≡ ${c}.
            Die zweite Lösung ist ${p - x} (Symmetrie, Technik 160); gefragt war die kleinste: ${Math.min(x, p - x)}.</p>
            <p><b>Sonderfall:</b> Bei p ≡ 3 mod 4 geht auch die Formel x = c^((p+1)/4) mod p.</p>`,
        };
      },
      html: `<p>x² ≡ c mod p: Quadrate durchprobieren (oder Formel bei p ≡ 3 mod 4).</p>
        <p><b>Beispiel:</b> x² ≡ 9 mod 13 → x = 3 (und 10).</p>
        <p><b>Sonderfall:</b> Wurzelnziehen mod p ist NUR für quadratische Reste möglich — erst Rest prüfen (Technik 159).</p>`,
    },
  ],
});
