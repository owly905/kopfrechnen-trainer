"use strict";

/* Kategorie 8: Modulare Exponentiation und Gruppen (Techniken 141–163) */

/* Eindeutige Primteiler einer Zahl */
function primTeilerVon(n) { return [...new Set(primfaktoren(n))]; }

/* ---------- Q3-Helfer für schritte (Station 11) ----------
   Reste immer als „s = q × p + r" (nie „÷ … Rest"); „leicht" heißt q ≤ 10,
   damit q × p kopflecht bleibt. Die Leicht-Prüfer verwerfen Ziehungen,
   deren Kette sperrig würde — die schritte bleiben so durchweg klein. */
function redText(s, p) { return `${s} = ${Math.floor(s / p)} × ${p} + ${s % p}`; }
function quadKetteLeicht(a, p, k) {
  let v = a;
  for (let i = 0; i < k; i++) { const s = v * v; if (Math.floor(s / p) > 10) return false; v = s % p; }
  return true;
}
/* Square-and-Multiply-Daten: Werte a^(2^i), Treffer absteigend geordnet,
   Produkte beim Multiplizieren; null, wenn eine Reduktion q > qMax bräuchte. */
function smKette(a, p, e, qMax) {
  const bin = e.toString(2), n = bin.length;
  const werte = [a];
  for (let i = 1; i < n; i++) {
    const s = werte[i - 1] ** 2;
    if (Math.floor(s / p) > qMax) return null;
    werte.push(s % p);
  }
  const treffer = [];
  for (let i = 0; i < n; i++) if (bin[n - 1 - i] === "1") treffer.push(werte[i]);
  treffer.sort((x, y) => y - x);
  let prod = treffer[0];
  const prods = [];
  for (let i = 1; i < treffer.length; i++) {
    const s = prod * treffer[i];
    if (Math.floor(s / p) > qMax) return null;
    prod = s % p;
    prods.push(prod);
  }
  if (prod !== modpow(a, e, p)) return null;
  return { werte, treffer, prods };
}
/* ---------- R2: Potenzen wirklich rechnen (Sprung-Regel) ----------
   Jede Potenz kommt aus der VORIGEN: Produkt und Reduktion stehen im
   selben Schritt („9 × 5 = 45; 45 = 2 × 19 + 7; also 5^6 ≡ 7 (mod 19)“).
   Sperrige Übergänge werden nicht geschrieben, sondern beim Zahlenziehen
   verworfen (prodKette liefert null): Reduktion q > 10 gilt als sperrig.
   Auswege: der kleine negative Rest des vorigen Werts („17 ≡ −2 (mod 19)“)
   oder der Basis — je höchstens 2 mal +m zum Normalisieren. */

/* Ein Übergang v → v·b mod m als Text; null, wenn keiner leicht ist.
   v2 ist der POSITIVE Rest (Zielwert), text der Rechenweg dafür. */
function prodKette(v, b, m) {
  const w = v * b, r = mod(w, m);
  if (w < m) return { v2: r, text: `${v} × ${b} = ${w}` };
  const q = Math.floor(w / m);
  if (q <= 10) return { v2: r, text: `${v} × ${b} = ${w}; ${w} = ${q} × ${m} + ${r}` };
  if (m - v <= 4) {                    /* vorigen Wert negativ benutzen */
    const vn = v - m, wn = vn * b, k = Math.ceil(-wn / m);
    if (k <= 2) {
      const red = k === 1 ? `${wn} + ${m} = ${r}` : `${wn} + 2 × ${m} = ${r}`;
      return { v2: r, text: `${v} ≡ ${vn} (mod ${m}), ${vn} × ${b} = ${wn}; ${red}` };
    }
  }
  if (m - b <= 4) {                    /* Basis negativ benutzen */
    const bn = b - m, wn = v * bn, k = Math.ceil(-wn / m);
    if (k <= 2) {
      const red = k === 1 ? `${wn} + ${m} = ${r}` : `${wn} + 2 × ${m} = ${r}`;
      return { v2: r, text: `${b} ≡ ${bn} (mod ${m}), ${v} × ${bn} = ${wn}; ${red}` };
    }
  }
  return null;
}

/* Ganze Potenzliste a^2 … a^bis als Segmente (je mit Produkt und
   „also a^k ≡ r (mod m)“); null, wenn ein Übergang sperrig bliebe. */
function potenzSegmente(a, m, bis) {
  const segs = [];
  let v = a;
  for (let k = 2; k <= bis; k++) {
    const u = prodKette(v, a, m);
    if (!u) return null;
    segs.push(`${u.text}; also ${a}^${k} ≡ ${u.v2} (mod ${m})`);
    v = u.v2;
  }
  return segs;
}

/* Potenzliste als schritte-Zeilen (152/157): a^1 plus erste Potenz,
   dann je 2 weitere Potenzen mit vollem Rechenweg je Zeile. */
function potenzZeilen(a, p, bis, segs) {
  const zeilen = [`${a}^1 ≡ ${a} (mod ${p}); ${segs[0]}.`];
  for (let s = 1; s < segs.length; s += 2) {
    const teile = [segs[s]];
    if (s + 1 < segs.length) teile.push(segs[s + 1]);
    zeilen.push(teile.join("; ") + ".");
  }
  return zeilen;
}

/* Rest-Potenz a^r mod m als Segmente (145/146/147, r ≤ 5): bis a^3
   nacheinander malnehmen, ab a^4 quadrieren (wie 141); null, wenn
   ein Übergang sperrig bliebe. */
function restPotenzSegmente(a, m, r) {
  const segs = [];
  let v = a, k = 1;
  while (k < r) {
    const nxt = r >= 4 && k === 2 ? 4 : k + 1;
    const u = prodKette(v, nxt === 4 ? v : a, m);
    if (!u) return null;
    segs.push(`${u.text}; also ${a}^${nxt} ≡ ${u.v2} (mod ${m})`);
    v = u.v2;
    k = nxt;
  }
  return segs;
}

/* Prüf-Kette a^e mod p (154): Quadrier-Kette plus Produkte der Treffer,
   jeder Übergang mit prodKette; null, wenn ein Übergang sperrig bliebe. */
function pruefKette(a, p, e) {
  const bin = e.toString(2), n = bin.length;
  const werte = [a];
  const schritte = [];
  for (let i = 1; i < n; i++) {
    const u = prodKette(werte[i - 1], werte[i - 1], p);
    if (!u) return null;
    werte.push(u.v2);
    schritte.push(`${u.text}; also ${a}^${2 ** i} ≡ ${u.v2} (mod ${p})`);
  }
  const treffer = [];
  for (let i = 0; i < n; i++) if (bin[n - 1 - i] === "1") treffer.push({ e: 2 ** i, v: werte[i] });
  treffer.sort((x, y) => y.e - x.e);
  let prod = treffer[0].v, eAkku = treffer[0].e;
  for (let i = 1; i < treffer.length; i++) {
    const u = prodKette(prod, treffer[i].v, p);
    if (!u) return null;
    eAkku += treffer[i].e;
    schritte.push(`${u.text}; also ${a}^${eAkku} ≡ ${u.v2} (mod ${p})`);
    prod = u.v2;
  }
  if (prod !== modpow(a, e, p)) return null;
  return { schritte, wert: prod };
}
/* Primzahl-Potenz-Zerlegung (151/155): [[p, e], …] mit p^e ∥ n. */
function potenzZerlegung(n) {
  const out = [];
  for (const p of primTeilerVon(n)) { let e = 0, t = n; while (t % p === 0) { t /= p; e++; } out.push([p, e]); }
  return out;
}
/* φ-Schritte-Bausteine (151/155): Faktor-Text, Einzeln-φ-Gleichungen,
   φ-Werte je Primpotenz; φ(n) = Produkt über p^e − p^(e−1). */
function phiBausteine(n) {
  const zerl = potenzZerlegung(n);
  const teile = zerl.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`));
  const einzeln = zerl.map(([p, e]) => `${p ** e} − ${p ** (e - 1)} = ${p ** e - p ** (e - 1)}`);
  const phis = zerl.map(([p, e]) => p ** e - p ** (e - 1));
  return { zerl, faktorText: teile.join(" × "), einzeln, phis, produkt: phis.join(" × ") };
}
/* Quadratliste als Zeilen (159/161/163): 1×1 … bis×bis, 3 je Zeile,
   Reduktion ausgeschrieben (q ≤ 10); der „Hälfte reicht“-Satz kommt
   je Technik dazu. */
function quadratZeilen(p, bis) {
  const zeilen = [];
  for (let s = 1; s <= bis; s += 3) {
    const teile = [];
    for (let x = s; x <= Math.min(s + 2, bis); x++) {
      const q = x * x;
      teile.push(q >= p ? `${x} × ${x} = ${q}; ${redText(q, p)}` : `${x} × ${x} = ${q}`);
    }
    zeilen.push(teile.join("; ") + ".");
  }
  return zeilen;
}

KRYPTO_KATS.push({
  id: "k08",
  titel: "8. Modulare Exponentiation und Gruppen",
  techniken: [
    {
      nr: 141, titel: "Square-and-Multiply", prio: 3,
      gen(stufe) {
        /* Q3: e höchstens 15 (4 Bits); (p, e, a) gemeinsam so ziehen, dass
           jede Quadrierungs- und Produktreduktion q ≤ 10 bleibt. Notfall:
           qMax 13/16/19/22 — immer erfolgreich, nur seltener kopflecht. */
        let p, e, a, kette = null;
        for (let qMax = 10; qMax <= 22 && !kette; qMax += 3) {
          for (let t = 0; t < 400 && !kette; t++) {
            p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 19) : primZufall(13, 23);
            e = stufe <= 1 ? ri(5, 7) : stufe === 2 ? ri(9, 13) : ri(12, 15);
            a = ri(2, Math.min(p - 2, Math.floor(Math.sqrt(11 * p - 1))));
            kette = smKette(a, p, e, qMax);
          }
        }
        const bin = e.toString(2);
        const quadrate = kette.werte;
        const treffer = [];
        for (let i = 0; i < bin.length; i++) {
          if (bin[i] === "1") treffer.push(`a^${2 ** (bin.length - 1 - i)}=${quadrate[bin.length - 1 - i]}`);
        }
        const teile = [];
        for (let i = bin.length - 1; i >= 0; i--) if (bin[i] === "1") teile.push(2 ** (bin.length - 1 - i));
        const schritte = [
          { text: `${e} = ${teile.join(" + ")}, also ${a}^${e} = ${teile.map((t) => `${a}^${t}`).join(" × ")}.`, nr: 141 },
        ];
        for (let i = 1; i < quadrate.length; i++) {
          const v = quadrate[i - 1], s = v * v;
          schritte.push({ text: `${v}² = ${s}${s >= p ? `, ${redText(s, p)}` : ``}; das ist ${a}^${2 ** i}.` });
        }
        let prod = kette.treffer[0];
        for (let j = 1; j < kette.treffer.length; j++) {
          const s = prod * kette.treffer[j], red = s >= p ? `, ${redText(s, p)}` : ``;
          schritte.push({ text: j === 1
            ? `Multiplizieren: ${prod} × ${kette.treffer[j]} = ${s}${red}.`
            : `Weiter × ${kette.treffer[j]}, ${prod} × ${kette.treffer[j]} = ${s}${red}.` });
          prod = s % p;
        }
        schritte.push({ text: `Ergebnis: ${modpow(a, e, p)}` });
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
          schritte,
        };
      },
      html: `<p>Exponent binär zerlegen; quadrieren nach jedem Bit, multiplizieren bei Bit 1.</p>
        <p><b>Beispiel:</b> 3^13 mod 17: 13 = 1101; 3²≡9, 3⁴≡13, 3⁸≡16; 16×13×3 ≡ (−1)(−4)·3 = 12.</p>
        <p><b>Sonderfall:</b> Der Standard-Algorithmus für RSA- und DH-Operationen — negative Repräsentanten (Technik 99) sparen Schritte.</p>`,
    },
    {
      nr: 142, titel: "Wiederholtes modulares Quadrieren", prio: 3,
      gen(stufe) {
        /* Q3: k höchstens 4; (p, k, a) gemeinsam ziehen, sodass jede
           Quadrierungsreduktion q ≤ 10 bleibt und keine 1 zu früh steht. */
        let p, k, a, kette = null;
        for (let t = 0; t < 400 && !kette; t++) {
          p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
          k = stufe <= 1 ? ri(2, 3) : stufe === 2 ? ri(2, 4) : ri(2, 4);
          a = ri(2, Math.min(p - 2, Math.floor(Math.sqrt(11 * p - 1))));
          const probe = [a];
          for (let i = 1; i <= k; i++) probe.push(probe[i - 1] ** 2 % p);
          if (quadKetteLeicht(a, p, k) && !probe.slice(1, k).includes(1)) kette = probe;
        }
        if (!kette) {   /* Notfall: k = 2, erste Quadrierung kopflecht */
          p = stufe <= 1 ? primZufall(7, 13) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 23);
          k = 2;
          a = ri(2, Math.min(p - 2, Math.floor(Math.sqrt(11 * p - 1))));
          kette = [a];
          for (let i = 1; i <= k; i++) kette.push(kette[i - 1] ** 2 % p);
        }
        const schritte = [{ text: `${a}^1 = ${a}, dann immer quadrieren und mod ${p} nehmen.`, nr: 142 }];
        for (let i = 1; i <= k; i++) {
          const v = kette[i - 1], s = v * v;
          schritte.push({ text: `${v}² = ${s}${s >= p ? `, ${redText(s, p)}` : ``}.` });
        }
        schritte.push({ text: `Ergebnis: ${kette[k]}` });
        return {
          frage: `${a}^(2^${k}) mod ${p}`,
          antwort: kette[k],
          format: "int",
          weg: kette.map((v, i) => i === 0 ? `${a}^1=${v}` : `${a}^${2 ** i}=${v}`).join(", "),
          html: `<p>${k} Runden quadrieren: ${kette.map((v, i) => `${v}${i < k ? " → " : ""}`).join("")}
            — jeder Schritt: Quadrat, dann mod ${p}. Ergebnis ${kette[k]}.</p>
            <p><b>Sonderfall:</b> Zwischenwerte bleiben immer < ${p} — genau deshalb ist modulares Quadrieren kopfrechenbar.</p>`,
          schritte,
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
        /* Q3: die Liste steht in der Frage; die Schritte werfen volle
           Runden ab und zählen den Rest-Exponenten ab. */
        const schritte = [
          { text: `${e} = ${L} × ${q} + ${r}, also ${q} volle Runden und ${r} übrig.`, nr: 143 },
          { text: `${L} × ${q} = ${L * q}; ${L * q} Schritte sind ${q} volle Runden, danach wieder bei ${a}.` },
          { text: r === 1
            ? `Der 1 verbleibende Schritt ab ${a} liefert den 1. Wert der Liste, ${zyklus[0]}.`
            : `Die ${r} verbleibenden Schritte ab ${a} liefern den ${r}. Wert der Liste, ${zyklus[r - 1]}.` },
        ];
        schritte.push({ text: `Ergebnis: ${zyklus[r - 1]}` });
        return {
          frage: `Potenzen von ${a} mod ${p}: ${zyklus.join(", ")}. Was ist ${a}^${e} mod ${p}?`,
          antwort: zyklus[r - 1],
          format: "int",
          weg: `${e} = ${L}·${q} + ${r} → nach ${q} vollen Zyklen steht man bei ${a}^${r} = ${zyklus[r - 1]}`,
          schritte,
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
        /* Q3: erst auf (−1)^k kürzen, dann über die Parität entscheiden. */
        const schritte = [
          { text: `${p - 1} ≡ −1 (mod ${p}), also ${p - 1}^${k} ≡ (−1)^${k} (mod ${p}).`, nr: 144 },
          { text: gerade
            ? `${k} ist gerade, also (−1)^${k} = 1.`
            : `${k} ist ungerade, also (−1)^${k} = −1; −1 ≡ ${p - 1} (mod ${p}).` },
        ];
        schritte.push({ text: `Ergebnis: ${gerade ? 1 : p - 1}` });
        return {
          frage: `${p - 1}^${k} mod ${p} (Tipp: ${p - 1} ≡ −1)`,
          antwort: gerade ? 1 : p - 1,
          format: "int",
          weg: `(−1)^${k} = ${gerade ? "1" : "−1"} → ${gerade ? 1 : `${p - 1} (≡ −${1})`}`,
          schritte,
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
        /* R2: a und r gemeinsam ziehen, bis a^r kopflecht ausrechenbar ist
           (Rest-Potenz aus der Ordnung, kein Sprung mehr). */
        let a = 0, L = 0, q = 0, r = 0, e = 0, segs = null, tries = 0;
        while (tries++ < 400 && !segs) {
          a = ri(2, p - 2);
          L = ordnung(a, p);
          if (L < 3) continue;
          r = ri(1, Math.min(5, L - 1));
          q = ri(2, 5);
          e = L * q + r;
          segs = restPotenzSegmente(a, p, r);
        }
        if (!segs) {   /* Notfall: a = 2, Rest 2 */
          a = 2; L = ordnung(2, p); r = 2; q = 2; e = L * q + r;
          segs = restPotenzSegmente(a, p, r);
        }
        /* R2: Exponentenzerlegung; volle Runden liefern 1 und fallen weg,
           der Rest wird Schritt für Schritt ausmultipliziert. */
        const schritte = [
          { text: `Die Ordnung von ${a} ist ${L}; ${a}^${L} ≡ 1 (mod ${p}).`, nr: 145 },
          { text: `${e} = ${L} × ${q} + ${r}, also ${a}^${e} ≡ ${a}^${r} (mod ${p}).` },
        ];
        if (segs.length === 0) schritte.push({ text: `${a}^1 ≡ ${a} (mod ${p}).` });
        else for (const z of segs) schritte.push({ text: z });
        schritte.push({ text: `Ergebnis: ${modpow(a, r, p)}` });
        return {
          frage: `ord(${a}) = ${L} in Z_${p}*. Was ist ${a}^${e} mod ${p}?`,
          antwort: modpow(a, r, p),
          format: "int",
          weg: `${e} mod ${L} = ${r} → ${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, p)}`,
          schritte,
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
        /* R2: a und r gemeinsam ziehen, bis a^r kopflecht ausrechenbar ist. */
        let a = 0, m = 0, r = 0, e = 0, segs = null, tries = 0;
        while (tries++ < 400 && !segs) {
          a = ri(2, p - 2);
          m = stufe === 3 ? ri(3, 6) : ri(1, stufe <= 1 ? 2 : 4);
          r = stufe === 3 ? ri(1, 3) : ri(0, 3);
          e = (p - 1) * m + r;
          segs = restPotenzSegmente(a, p, r);
        }
        if (!segs) {   /* Notfall: a = 2, Rest 2 */
          a = 2; m = 1; r = 2; e = (p - 1) + 2;
          segs = restPotenzSegmente(a, p, r);
        }
        /* R2: Fermat — Vielfache von p−1 liefern 1, der Rest wird
           Schritt für Schritt ausmultipliziert. */
        const schritte = [
          { text: `${p} ist prim; Fermat liefert ${a}^${p - 1} ≡ 1 (mod ${p}).`, nr: 146 },
          { text: `${e} = ${p - 1} × ${m} + ${r}, also ${a}^${e} ≡ ${a}^${r} (mod ${p}).` },
        ];
        if (r === 0) schritte.push({ text: `${a}^0 = 1; der Vielfache-Anteil verschwindet ganz.` });
        else if (segs.length === 0) schritte.push({ text: `${a}^1 ≡ ${a} (mod ${p}).` });
        else for (const z of segs) schritte.push({ text: z });
        schritte.push({ text: `Ergebnis: ${r === 0 ? 1 : modpow(a, r, p)}` });
        return {
          frage: `${a}^${e} mod ${p}`,
          antwort: r === 0 ? 1 : modpow(a, r, p),
          format: "int",
          weg: `Fermat: ${a}^${p - 1} ≡ 1; ${e} = ${m}·${p - 1} + ${r} → ` +
            (r === 0 ? `Vielfaches von ${p - 1} → 1` : `${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, p)}`),
          schritte,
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
        const ph = phi(n);
        /* R2 (R2.2): Rest-Exponent r nach dem Kürzen höchstens 5 —
           früher war r bis φ(n) groß und blieb als 42^20 stehen.
           a und r gemeinsam ziehen, bis a^r kopflecht ausrechenbar ist;
           die Antwort variiert über a, n und r. */
        let a = 0, m = 0, r = 0, e = 0, segs = null, tries = 0;
        while (tries++ < 400 && !segs) {
          a = ri(2, n - 1);
          if (ggT(a, n) !== 1) continue;
          m = ri(1, stufe <= 1 ? 2 : 4);
          /* Nachtrag R2: kanonische Reduktion — Rest echt kleiner als φ
             (bei n = 10 ist φ = 4, r darf also nur 0–3 sein); r = 0 läuft
             über den Vielfachen-Weg. */
          r = ri(0, Math.min(5, ph - 1));
          e = ph * m + r;
          segs = restPotenzSegmente(a, n, r);
        }
        if (!segs) {   /* Notfall: kleinstes teilerfremdes a, Rest 2 */
          a = 2; while (ggT(a, n) !== 1) a++;
          m = 1; r = 2; e = ph + 2;
          segs = restPotenzSegmente(a, n, r);
        }
        /* R2: Euler-Reduktion; Vielfache von φ liefern 1, der Rest wird
           Schritt für Schritt ausmultipliziert. */
        const schritte = [
          { text: `${a} und ${n} sind teilerfremd; Euler liefert ${a}^${ph} ≡ 1 (mod ${n}).`, nr: 147 },
          { text: `${e} = ${ph} × ${m} + ${r}, also ${a}^${e} ≡ ${a}^${r} (mod ${n}).` },
        ];
        if (r === 0) schritte.push({ text: `${a}^0 = 1; der Vielfache-Anteil verschwindet ganz.` });
        else if (segs.length === 0) schritte.push({ text: `${a}^1 ≡ ${a} (mod ${n}).` });
        else for (const z of segs) schritte.push({ text: z });
        schritte.push({ text: `Ergebnis: ${r === 0 ? 1 : modpow(a, r, n)}` });
        return {
          frage: `φ(${n}) = ${ph}. Was ist ${a}^${e} mod ${n}?`,
          antwort: r === 0 ? 1 : modpow(a, r, n),
          format: "int",
          weg: `Euler: ggT(${a}, ${n}) = 1 → ${a}^${ph} ≡ 1; ${e} = ${m}·${ph} + ${r} → ` +
            (r === 0 ? `Vielfaches von ${ph} → 1` : `${a}^${e} ≡ ${a}^${r} = ${modpow(a, r, n)}`),
          schritte,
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
        /* Q3: Primzahl → alle Reste außer 0 bleiben; Abzählen genügt. */
        const schritte = [
          { text: `${p} ist prim; keine der Zahlen 1 bis ${p - 1} teilt ${p}.`, nr: 148 },
          { text: `${p} − 1 = ${p - 1}; genau so viele Reste sind zu ${p} teilerfremd.` },
        ];
        schritte.push({ text: `Ergebnis: ${p - 1}` });
        return {
          frage: `φ(${p})`,
          antwort: p - 1,
          format: "int",
          weg: `${p} prim → alle ${p - 1} Werte 1…${p - 1} sind teilerfremd`,
          schritte,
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
        /* Q3-Aufbesserung: 10 Kombinationen je Stufe (vorher 6/6/8
           frage-Varianten). TN2: Bandierung je Stufe — vorher zog JEDE
           Stufe dieselbe Liste (Pool < 15 → ganzer Pool → flach); jetzt
           kleine Basen vorne, große hinten, Vorrat je Band ≥ 8. */
        const p = wahle(stufe <= 1 ? [2, 3, 5, 7] : stufe === 2 ? [5, 7, 11, 13] : [11, 13, 17, 19]);
        const k = stufe <= 2 ? ri(2, 3) : ri(2, 4);
        const n = p ** k;
        const pk1 = p ** (k - 1);
        /* Q3: die p-Vielfachen zeigen, dann abziehen. */
        const liste = pk1 <= 3
          ? [...Array(pk1)].map((_, i) => (i + 1) * p).join(", ")
          : `${p}, ${2 * p}, …, ${n}`;
        const schritte = [
          { text: `${n} = ${p}^${k}; teilerfremd zu ${n} heißt: auch teilerfremd zu ${p}.`, nr: 149 },
          { text: `Die ${pk1} Vielfachen von ${p} bis ${n} fallen raus (${liste}).` },
          { text: `${n} − ${pk1} = ${n - pk1}.` },
        ];
        schritte.push({ text: `Ergebnis: ${n - pk1}` });
        return {
          frage: `φ(${p}^${k}) = φ(${n})`,
          antwort: n - p ** (k - 1),
          format: "int",
          weg: `${n} − ${p}^${k - 1} = ${n} − ${p ** (k - 1)} = ${n - p ** (k - 1)} (nur die ${p}-Vielfachen fallen raus)`,
          schritte,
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
        /* Q3: Faktorisierung, Ausschluss der p/q-Vielfachen, Produkt. */
        const schritte = [
          { text: `${n} = ${p} × ${q}; teilerfremd zu ${n} heißt: teilerfremd zu ${p} und zu ${q}.`, nr: 150 },
          { text: `Vielfache von ${p} oder ${q} fallen raus: ${q} Vielfache von ${p} und ${p} Vielfache von ${q}, ${n} doppelt gezählt; ${q} + ${p} − 1 = ${p + q - 1} Zahlen.` },
          { text: `${p - 1} × ${q - 1} = ${(p - 1) * (q - 1)}; die übrigen ${n - (p + q - 1)} Werte bleiben.` },
        ];
        schritte.push({ text: `Ergebnis: ${(p - 1) * (q - 1)}` });
        return {
          frage: stufe <= 2 ? `φ(${n})? (${n} = ${p}·${q})` : `φ(${n})? (${n} faktorisieren)`,
          antwort: (p - 1) * (q - 1),
          format: "int",
          weg: `(${p}−1)(${q}−1) = ${p - 1}·${q - 1} = ${(p - 1) * (q - 1)}`,
          schritte,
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
        const menge = stufe <= 1
          ? [10, 12, 15, 21, 25, 26, 28, 33, 35, 49, 60, 65, 72, 77, 91]
          : stufe === 2
            ? [26, 28, 33, 35, 49, 60, 65, 72, 77, 85, 91, 95, 115, 119, 121]
            : [60, 72, 84, 90, 68, 85, 95, 115, 119, 121, 133, 136, 143, 155, 187];
        const n = wahle(menge);
        const ph = phi(n);
        /* Q3-Aufbesserung: 15 n-Werte je Stufe (vorher 5/4/5), neue Werte
           60/72/84/90 und p·q-Produkte bis 8·17 = 136; Faktoren teilerfremd,
           also φ = Produkt der Einzel-φ (Primpotenzregel aus 149). */
        const b = phiBausteine(n);
        /* S1: nur EINE Primzahlpotenz (z. B. 121 = 11^2) hat keine
           teilerfremden Faktoren — direkt die Primpotenzregel aus 149
           (φ(p^k) = p^k − p^(k−1), siehe Titel/html der 149). */
        const einz = b.zerl.length === 1 ? b.zerl[0] : null;
        const schritte = [{ text: einz
          ? `${n} = ${b.faktorText}; nur eine Primzahlpotenz — die Regel aus 149 zählt die Vielfachen von ${einz[0]}; also ${n} − ${einz[0]} = ${ph}.`
          : `${n} = ${b.faktorText}; für teilerfremde Faktoren multiplizieren sich die Einzel-φ.`, nr: 151 }];
        schritte.push({ text: `Einzeln: ${b.einzeln.join(", ")}.` });
        if (b.zerl.length > 1) schritte.push({ text: `${b.produkt} = ${ph}.` });
        schritte.push({ text: `Ergebnis: ${ph}` });
        return {
          frage: `Wie viele Elemente hat Z_${n}* (invertierbare Reste mod ${n})?`,
          antwort: ph,
          format: "int",
          weg: `|Z_${n}*| = φ(${n}) = ${n}·${primTeilerVon(n).map((t) => `(1−1/${t})`).join("")} = ${ph}`,
          schritte,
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
        /* R2: in Stufe 3 die Ordnung auf 12 begrenzt; zusätzlich nur
           Ziehungen, deren GANZE Liste kopflecht bleibt (Sprung-Regel). */
        let a = 0, L = 0, segs = null, tries = 0;
        while (tries++ < 400 && !segs) {
          a = ri(2, p - 2);
          L = ordnung(a, p);
          if (stufe === 3 && L > 12) continue;
          segs = potenzSegmente(a, p, L);
        }
        if (!segs) {   /* Notfall: a = 2, Orbit bleibt klein */
          a = 2; L = ordnung(2, p);
          segs = potenzSegmente(a, p, L);
        }
        const kette = [];
        for (let i = 1; i <= Math.min(L, 6); i++) kette.push(`${a}^${i}=${modpow(a, i, p)}`);
        /* R2: Liste Potenz für Potenz (2 je Schritt, Produkt aus der
           Vorigen), Kontrolle über Lagrange. */
        const d = (p - 1) / L;
        const schritte = [{ text: `Potenzen von ${a} mod ${p} auflisten, bis die 1 kommt.`, nr: 152 }];
        for (const z of potenzZeilen(a, p, L, segs)) schritte.push({ text: z });
        schritte.push({ text: d === 1
          ? `Kontrolle: ${p - 1} = ${L}; die Ordnung ${L} ist maximal (Generator).`
          : `Kontrolle: ${p - 1} = ${L} × ${d}; die Ordnung ${L} teilt ${p - 1}.` });
        schritte.push({ text: `Ergebnis: ${L}` });
        return {
          frage: `Kleinste positive Zahl L mit ${a}^L ≡ 1 (mod ${p})?`,
          antwort: L,
          format: "int",
          weg: `Potenzen: ${kette.join(", ")}${L > 6 ? `, …, ${a}^${L}=1` : ` — bei L = ${L} kommt die 1`}`,
          schritte,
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
        /* Q3: Lagrange als Teilbarkeitsprobe mit Gleichung. */
        const schritte = [{ text: `Die Ordnung jedes Elements teilt die Gruppenordnung ${g}.`, nr: 153 }];
        if (ja) {
          schritte.push({ text: `${g} = ${L} × ${g / L}; Ordnung ${L} ist möglich.` });
          schritte.push({ text: `Antwort: Ja — weil ${g} durch ${L} teilbar ist.` });
        } else {
          schritte.push({ text: `${g} = ${L} × ${Math.floor(g / L)} + ${g % L}; der Rest ${g % L} ist nicht 0.` });
          schritte.push({ text: `Antwort: Nein — ${g} ist nicht durch ${L} teilbar.` });
        }
        return {
          frage: `Kann eine Gruppe mit ${g} Elementen ein Element der Ordnung ${L} haben?`,
          antwort: ja,
          format: "bool",
          weg: `${g} ${ja ? "" : "NICHT "}durch ${L} teilbar → Lagrange ${ja ? "erlaubt" : "verbietet"} Ordnung ${L}`,
          schritte,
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
        /* R2: (p, a) gemeinsam ziehen, bis alle gezeigten Prüf-Ketten
           kopflecht bleiben; nach dem ersten Treffer 1 wird nicht weiter
           geprüft. In Stufe 3 a bis 12 (kleinere a scheitern an p = 29). */
        const pool = stufe <= 1 ? [7, 11] : stufe === 2 ? [13, 17, 19] : [19, 23, 29];
        let p = 0, a = 0, teiler = null, ketten = null, istGen = false, tries = 0;
        while (tries++ < 400 && !ketten) {
          const pv = wahle(pool);
          const tv = primTeilerVon(pv - 1);
          const av = stufe === 3 ? ri(2, 12) : ri(2, pv - 2);
          const ks = [];
          let ok = true, stop = false;
          for (const t of tv) {
            const kette = pruefKette(av, pv, (pv - 1) / t);
            if (!kette) { ok = false; break; }
            ks.push(kette);
            if (kette.wert === 1) { stop = true; break; }
          }
          if (ok) { p = pv; a = av; teiler = tv; ketten = ks; istGen = !stop; }
        }
        if (!ketten) {   /* Notfall: a = 3, p neu wählen bis leicht */
          for (const pv of pool) {
            const tv = primTeilerVon(pv - 1);
            const ks = [];
            let ok = true, stop = false;
            for (const t of tv) {
              const kette = pruefKette(3, pv, (pv - 1) / t);
              if (!kette) { ok = false; break; }
              ks.push(kette);
              if (kette.wert === 1) { stop = true; break; }
            }
            if (ok) { p = pv; a = 3; teiler = tv; ketten = ks; istGen = !stop; break; }
          }
        }
        const pruef = teiler.map((t) => `${a}^${(p - 1) / t}=${modpow(a, (p - 1) / t, p)}`);
        /* R2: zuerst der Grund für die Exponentenwahl (Gruppenordnung wird
           von jedem Primteiler geteilt), dann jede Prüfung ausgerechnet. */
        const ordW = ["Erste", "Zweite", "Dritte"];
        const expText = ketten.map((k, i) => `${a}^${(p - 1) / teiler[i]}`).join(" und ");
        const divText = teiler.slice(0, ketten.length)
          .map((t) => `${p - 1} / ${t} = ${(p - 1) / t}`).join(" und ");
        const einte = ketten.length === 1 ? "ist der Prüf-Exponent" : "sind die Prüf-Exponenten";
        const schritte = [
          { text: `${p} − 1 = ${primfaktoren(p - 1).join(" × ")}, Primteiler ${teiler.join(" und ")}.`, nr: 154 },
          { text: `Die Gruppenordnung ${p - 1} wird von jedem Primteiler geteilt; ${divText} ${einte} für ${expText}. Kommt dabei 1 heraus, liegt ${a} in einer echten Untergruppe.` },
        ];
        /* S1: Potenzen, die eine frühere Prüfung schon gezeigt hat,
           rechnet keine spätere noch einmal — „steht oben schon" und
           von dort weiterrechnen. */
        const gezeigt = new Set();
        ketten.forEach((k, i) => {
          k.schritte.forEach((z, j) => {
            let zeile = z;
            const m = z.match(new RegExp(`also ${a}\\^(\\d+) ≡ (\\d+) \\(mod ${p}\\)$`));
            if (m) {
              const kv = `${m[1]}=${m[2]}`;
              if (gezeigt.has(kv)) zeile = `${a}^${m[1]} ≡ ${m[2]} steht oben schon`;
              else gezeigt.add(kv);
            }
            const urheber = j === 0 ? `${ordW[i]} Prüfung: ${zeile}` : zeile;
            const schluss = j === k.schritte.length - 1
              ? (k.wert === 1 ? `; ein Treffer, ${a} liegt in einer echten Untergruppe.` : `; nicht 1.`)
              : `.`;
            schritte.push({ text: `${urheber}${schluss}` });
          });
        });
        /* S1: Wortlaut nach Zahl der Prüfungen (vorher „alle 1 Prüfungen"). */
        const nichtEins = ketten.length === 1 ? "Die Prüfung lieferte nicht 1"
          : ketten.length === 2 ? "Beide Prüfungen lieferten nicht 1"
          : `Alle ${ketten.length} Prüfungen lieferten nicht 1`;
        schritte.push({ text: istGen
          ? `Antwort: Ja — ${nichtEins}; ${a} erzeugt die ganze Gruppe.`
          : `Antwort: Nein — eine Prüfung lieferte 1; ${a} gehört zu einer echten Untergruppe.` });
        return {
          frage: `Ist ${a} ein Generator von Z_${p}*?`,
          antwort: istGen,
          format: "bool",
          weg: `Primteiler von ${p - 1}: ${teiler.join(", ")} → ${pruef.join(", ")} — ` +
            `${istGen ? "alle ≠ 1 → Generator" : "ein Ergebnis ist 1 → kein Generator"}`,
          schritte,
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
        /* TN2: Bandierung je Stufe (vorher dieselbe 10er-Liste überall,
           Vorrat 10 < 15 → ganzer Pool → flach). Je Band 8 Primzahlen,
           Vorbild-Leiter weiter steigend. */
        const p = wahle(stufe <= 1 ? [3, 5, 7, 11, 13, 17, 19, 23]
          : stufe === 2 ? [17, 19, 23, 29, 31, 37, 41, 43]
          : [31, 37, 41, 43, 47, 53, 59, 61]);
        const erg = phi(p - 1);
        /* Q3: Ordnung faktorisieren, Einzel-φ multiplizieren. */
        const b = phiBausteine(p - 1);
        const schritte = [
          { text: `Z_${p}* hat ${p - 1} Elemente; Generatoren sind die Potenzen g^k mit k teilerfremd zu ${p - 1}.`, nr: 155 },
        ];
        if (b.zerl.length === 1 && b.zerl[0][1] === 1) {
          schritte.push({ text: `${p - 1} − 1 = ${erg}; nur k = 1 ist zu ${p - 1} teilerfremd, also ${erg} Generator.` });
        } else {
          schritte.push({ text: `${p - 1} = ${b.faktorText}.` });
          schritte.push({ text: `Einzeln: ${b.einzeln.join(", ")}.` });
          if (b.zerl.length > 1) schritte.push({ text: `${b.produkt} = ${erg}.` });
        }
        schritte.push({ text: `Ergebnis: ${erg}` });
        return {
          frage: `Wie viele Generatoren hat die zyklische Gruppe Z_${p}* (Ordnung ${p - 1})?`,
          antwort: erg,
          format: "int",
          weg: `φ(${p - 1}) = ${erg} (${primfaktoren(p - 1).join("×")} → ${primTeilerVon(p - 1).map((t) => `${t - 1}/${t}`).join(" · ")})`,
          schritte,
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
        /* Q3: gemeinsamen Faktor zeigen, dann dividieren. */
        const schritte = [
          { text: `Kandidaten für Ordnungen sind Teiler von ${L}.`, nr: 156 },
          { text: `${L} = ${g} × ${L / g}; ${k} = ${g} × ${k / g}; der gemeinsame Faktor ist ${g}.` },
          { text: `${L} / ${g} = ${L / g}; die Potenz verliert genau diesen Faktor.` },
        ];
        schritte.push({ text: `Ergebnis: ${L / g}` });
        return {
          frage: `In einer zyklischen Gruppe: ord(g) = ${L}. Was ist ord(g^${k})?`,
          antwort: L / g,
          format: "int",
          weg: `ggT(${L}, ${k}) = ${g} → ord(g^${k}) = ${L}/${g} = ${L / g}`,
          schritte,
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
        /* R2: L ≥ 3; in Stufe 3 zusätzlich Ordnung ≤ 12; außerdem nur
           Ziehungen, deren Liste bis zum Treffer kopflecht bleibt. */
        let a = 0, L = 0, x = 0, b = 0, segs = null, tries = 0;
        while (tries++ < 400 && !segs) {
          a = ri(2, p - 2);
          L = ordnung(a, p);
          if (L < 3 || (stufe === 3 && L > 12)) continue;
          x = ri(1, L - 1);
          b = modpow(a, x, p);
          segs = potenzSegmente(a, p, x);
        }
        if (!segs) {   /* Notfall: a = 2, kurze Liste */
          a = 2; L = ordnung(2, p);
          x = ri(1, Math.min(L - 1, 4)); b = modpow(a, x, p);
          segs = potenzSegmente(a, p, x);
        }
        const kette = [];
        for (let i = 1; i <= Math.min(x, 6); i++) kette.push(`${a}^${i}=${modpow(a, i, p)}`);
        /* R2: Liste bis zum Treffer (2 Potenzen je Schritt, jedes aus der
           Vorigen gerechnet); der Treffer-Satz nennt den Exponenten. */
        const schritte = [{ text: `Potenzen von ${a} auflisten, bis ${b} auftaucht.`, nr: 157 }];
        if (x > 1) for (const z of potenzZeilen(a, p, x, segs)) schritte.push({ text: z });
        schritte.push({ text: x === 1
          ? `${a}^1 ≡ ${b} (mod ${p}); der erste Listenwert ist schon der Treffer.`
          : `Kein früherer Listenwert ist ${b}; der erste Treffer steht bei Exponent ${x}.` });
        schritte.push({ text: `Ergebnis: ${diskretLog(a, b, p)}` });
        return {
          frage: `${a}^x ≡ ${b} (mod ${p}) — kleinstes x?`,
          antwort: diskretLog(a, b, p),
          format: "int",
          weg: `Liste: ${kette.join(", ")}${x > 6 ? `, …, ${a}^${x}=${b}` : ``} → x = ${diskretLog(a, b, p)}`,
          schritte,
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
        const p = stufe <= 1 ? primZufall(7, 11) : stufe === 2 ? primZufall(11, 17) : primZufall(13, 17);
        const reste = quadratreste(p);
        const ja = Math.random() < 0.5;
        let a;
        if (ja) a = wahle([...reste]);
        else { do { a = ri(1, p - 1); } while (reste.has(a)); }
        /* Q3: ja → Probe mit Wurzel; nein → Listenbeweis über alle
           Quadrate 1 bis (p−1)/2. */
        const halb = (p - 1) / 2;
        const intro = `Gefragt ist, ob ein Quadrat mod ${p} gleich ${a} sein kann; Quadrate 1 bis ${halb} genügen.`;
        let schritte;
        if (ja) {
          const w0 = wurzelMod(a, p), x = Math.min(w0, p - w0);
          schritte = [
            { text: intro, nr: 159 },
            { text: `Probe: ${x} × ${x} = ${x * x}${x * x >= p ? `; ${redText(x * x, p)}` : ``}.` },
            { text: `Antwort: Ja — ${x} × ${x} ≡ ${a} (mod ${p}).` },
          ];
        } else {
          schritte = [{ text: intro, nr: 159 }];
          for (const z of quadratZeilen(p, halb)) schritte.push({ text: z });
          schritte.push({ text: `Die Quadrate mod ${p} sind ${[...reste].sort((x, y) => x - y).join(", ")}; ${a} fehlt.` });
          schritte.push({ text: `Antwort: Nein — kein Quadrat ergibt ${a} (mod ${p}).` });
        }
        return {
          frage: `Ist ${a} ein quadratischer Rest mod ${p}? (x² ≡ ${a} lösbar?)`,
          antwort: ja,
          format: "bool",
          weg: ja
            ? `x = ${wurzelMod(a, p)}: ${wurzelMod(a, p)}² = ${wurzelMod(a, p) ** 2} ≡ ${a} → ja`
            : `Euler: ${a}^${(p - 1) / 2} ≡ ${modpow(a, (p - 1) / 2, p)} = −1 → kein Rest`,
          schritte,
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
        const x = ri(1, (p - 1) / 2);
        const c = x * x % p;
        /* Q3: x als kleiner Wurzel ziehen; Differenz y²−x² ist p-vielfach. */
        const y = p - x;
        const schritte = [
          { text: `${x} × ${x} = ${x * x}${x * x >= p ? `; ${redText(x * x, p)}` : ``}; beide Lösungen haben dasselbe Quadrat.`, nr: 160 },
          { text: `${p} − ${x} = ${y}; das ist die zweite Lösung.` },
          { text: `${y} × ${y} − ${x} × ${x} = ${y * y - x * x}; das ist ${p} × ${p - 2 * x}, also gleicher Rest ${c}.` },
        ];
        schritte.push({ text: `Ergebnis: ${y}` });
        return {
          frage: `x = ${x} löst x² ≡ ${c} (mod ${p}). Wie heißt die zweite Lösung y ≠ ${x}?`,
          antwort: mod(-x, p),
          format: "int",
          weg: `y ≡ −${x} ≡ ${p} − ${x} = ${p - x}; Probe: ${p - x}² ≡ ${c}`,
          schritte,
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
        /* Q3: Quadrate-Liste statt Euler-Kette; a ist Rest ⟺ in Liste. */
        const rs = quadratreste(p), halb = (p - 1) / 2;
        const schritte = [
          { text: `Quadrate 1 bis ${halb} genügen; jede Lösung x zieht ${p} − x als zweite Lösung nach.`, nr: 161 },
        ];
        for (const z of quadratZeilen(p, halb)) schritte.push({ text: z });
        schritte.push({ text: `Die Quadrate mod ${p} sind ${[...rs].sort((x, y) => x - y).join(", ")}; ${a} ${rs.has(a) ? "ist dabei" : "fehlt"}.` });
        schritte.push({ text: antw === 1 ? `Ergebnis: 1` : `Ergebnis: −1` });
        return {
          frage: `Legendre-Symbol (${a}/${p}) — 1 oder −1?`,
          antwort: antw,
          format: "int",
          weg: `Euler-Kriterium: ${a}^${(p - 1) / 2} ≡ ${e} → (${a}/${p}) = ${antw === 1 ? "1 (Rest)" : "−1 (Nicht-Rest)"}`,
          schritte,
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
        /* Q3: Liste bis zum Treffer; nur Quadrate bis (p−1)/2 nötig. */
        const m = Math.min(x, p - x), halb = (p - 1) / 2;
        const schritte = [
          { text: `Quadrate 1 bis ${halb} genügen; die zweite Lösung ist jeweils ${p} − x.`, nr: 163 },
        ];
        for (const z of quadratZeilen(p, m)) schritte.push({ text: z });
        schritte.push({ text: `Treffer bei ${m}; ${m} × ${m} ≡ ${c} (mod ${p}).` });
        schritte.push({ text: `Ergebnis: ${m}` });
        return {
          frage: `x² ≡ ${c} (mod ${p}) — kleinste positive Lösung?`,
          antwort: Math.min(x, p - x),
          format: "int",
          weg: `Lösungen ${x} und ${p - x} (≈ ±${Math.min(x, p - x)}) → kleinste: ${Math.min(x, p - x)}`,
          schritte,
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
