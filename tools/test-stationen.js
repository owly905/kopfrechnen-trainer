"use strict";

/* Stations-Prüfungen zu den Etappen A–C: Regeln für die fertige
   Station, über die Generator-Ausgabe aller Stufen. Läuft nur in Node
   (tools/test.js lädt sie nach den App-Skripten).

   Stand A (Station 1):
   - altes Leih-Muster verboten — nirgends „geliehen", „auspacken" oder
     „X Zehner = Y Zehner + 10 Zehner" (auch Station 2 und 3)
   - pro Schritt höchstens EIN Übertrag oder EIN Leihen
   - Leih-Schritte folgen dem Auseinandernahme-Muster
     („4 Zehner reichen nicht für 9. 441 = 300 + 141. 141 − 90 = 51.
      300 + 51 = 351.") und zerlegen dieselben Zahlen wie der Schritt

   Aufruf: start(anzahl) -> { anzahl, fehler } */

function start(anzahl) {
  const N = Math.max(1, Math.floor(anzahl || 400));
  const fehler = [];
  const gesehen = new Map();
  const meld = (key, detail) => {
    const alt = gesehen.get(key);
    if (alt) { alt.mal++; return; }
    const e = { key, detail: String(detail).slice(0, 300), mal: 1 };
    gesehen.set(key, e);
    fehler.push(e);
  };

  const norm = (s) => String(s).replace(/−/g, "-").replace(/,/g, ".");

  /* Alte Leih-Formulierungen — dürfen nirgends mehr auftauchen. */
  const ALT_LEIH = /geliehen|auspacken|(\d+) (Einer|Zehner|Hunderter|Tausender) = (\d+) \2 \+ 10 \2/;

  /* Hinweis-Segmente: Übertrags-Kette oder Leih-Marker. Pro Schritt
     höchstens ein Treffer. */
  const HINWEIS = / — \d+ (Einer|Zehner|Hunderter|Tausender) \+ \d+ (Einer|Zehner|Hunderter|Tausender) = \d+|reichen nicht für/g;

  /* Auseinandernahme-Muster (nach norm): dx Stelle reichen nicht für dy.
     x = rest + gepolstert. gepolstert − y = d. rest + d = erg. */
  const LEIH_MUSTER = /^(\d+) (Einer|Zehner|Hunderter|Tausender) reichen nicht für (\d+)\. (\d+) = (\d+) \+ (\d+)\. (\d+) - (\d+) = (\d+)\. (\d+) \+ (\d+) = (\d+)\.$/;

  /* Hauptgleichung des Schritt-Präfix (letzte Gleichung vor dem Hinweis). */
  const GLEICHUNG = /(-?[\d.]+(?:\s*[-+×·:/]\s*-?[\d.]+)*)\s*=\s*(-?[\d.]+(?:\s*[-+×·:/]\s*-?[\d.]+)*)/g;

  /* Stationen 1–3 aus dem Lernpfad lesen (ohne lernpfad.js: leer). */
  const stationTech = (i) => {
    try { return new Set(LERNPFAD_STATIONEN[i].tech); } catch (e) { return new Set(); }
  };
  const st1 = stationTech(0);
  const st2 = stationTech(1);
  const st3 = stationTech(2);
  const schrittRegeln = (nr) => st1.has(nr) || st2.has(nr) || st3.has(nr);

  /* B: erlaubte Produkt-Faktoren — kleines Einmaleins/Nullen (Faktor =
     Ziffer × Zehnerpotenz) oder mal 10/100/1000. */
  const POTENZ = new Set([10, 100, 1000]);
  const kanonisch = (x) => {
    while (x % 10 === 0) x /= 10;
    return x <= 10;
  };
  const produktOk = (a, b) =>
    a === 2 || b === 2 ||   /* verdoppeln (× 2) ist als Schritt immer erlaubt */
    (kanonisch(a) && kanonisch(b)) || POTENZ.has(a) || POTENZ.has(b);

  /* Halbieren/verdoppeln: Verschiebung um Zweier- oder Zehnerpotenz. */
  const potZweierZehner = (r) => {
    while (r > 1 && r % 10 === 0) r /= 10;
    while (r > 1 && r % 2 === 0) r /= 2;
    return r === 1;
  };

  /* Gleichungen in einem Schritttext (nach norm). */
  const GLEICH = /(-?[\d.]+(?:\s*[-+×·:/]\s*-?[\d.]+)*)\s*=\s*(-?[\d.]+(?:\s*[-+×·:/]\s*-?[\d.]+)*)/g;

  let aufgaben = 0;

  KRYPTO_KATS.forEach((kat) => {
    kat.techniken.forEach((tech) => {
      if (typeof tech.gen !== "function") return;
      const name = `${kat.id} Nr. ${tech.nr}`;
      for (let stufe = 1; stufe <= 3; stufe++) {
        for (let i = 0; i < N; i++) {
          let a;
          try { a = tech.gen(stufe); }
          catch (e) { meld(`${name}/S${stufe}`, `Absturz: ${e.message}`); break; }
          aufgaben++;

          /* B: T16/T28 — Abstand zur runden Zahl höchstens 4, und die
             Zahl in frage passt zum Rundungs-Muster des Erstschritts. */
          if (tech.nr === 16 || tech.nr === 28) {
            const fm = /^(\d+) × (\d+)$/.exec(String(a.frage || ""));
            const t0 = String(a.schritte && a.schritte[0] ? a.schritte[0].text : "");
            if (!fm) {
              meld(`${name}/S${stufe}`, `frage "${a.frage}" passt nicht zum Muster "a × b"`);
            } else if (tech.nr === 16) {
              const m0 = /^(\d+) ist nah an (\d+): /.exec(t0);
              const md = /das ist (\d+) zu viel/.exec(t0);
              if (!m0 || !md) {
                meld(`${name}/S${stufe}`, `T16-Erstschritt ohne Nah-Muster: "${t0.slice(0, 70)}"`);
              } else if (+md[1] > 4) {
                meld(`${name}/S${stufe}`, `T16: Abstand ${md[1]} > 4`);
              } else if (+fm[1] !== +m0[2] - +md[1]) {
                meld(`${name}/S${stufe}`, `T16: ${fm[1]} ≠ ${m0[2]} − ${md[1]}`);
              }
            } else {
              const m0 = /^(\d+) ist (\d+) (unter|über) der runden (\d+): /.exec(t0);
              if (!m0) {
                meld(`${name}/S${stufe}`, `T28-Erstschritt ohne Rundungs-Muster: "${t0.slice(0, 70)}"`);
              } else if (+m0[2] > 4) {
                meld(`${name}/S${stufe}`, `T28: Abstand ${m0[2]} > 4`);
              } else {
                const bSoll = m0[3] === "unter" ? +m0[4] - +m0[2] : +m0[4] + +m0[2];
                if (+fm[2] !== bSoll) {
                  meld(`${name}/S${stufe}`, `T28: ${fm[2]} ≠ ${m0[4]} ${m0[3] === "unter" ? "−" : "+"} ${m0[2]}`);
                }
              }
            }
          }

          /* C: T38 — der Erstschritt zeigt das Suchen des passenden
             Vielfachen: t·(q−1) zu klein, t·q passt, Rest < t. */
          if (tech.nr === 38) {
            const fm = /^(\d+) : (\d+) \(Quotient und Rest\)$/.exec(String(a.frage || ""));
            if (!fm) {
              meld(`${name}/S${stufe}`, `T38: frage "${a.frage}" ohne Muster "n : t"`);
            } else {
              const n38 = +fm[1], t38 = +fm[2];
              const t0 = String(a.schritte && a.schritte[0] ? a.schritte[0].text : "");
              const produkte = [];
              const rx = /(\d+) × (\d+) = (\d+)/g;
              let mm;
              while ((mm = rx.exec(t0)) !== null) produkte.push([+mm[1], +mm[2], +mm[3]]);
              if (produkte.length < 2) {
                meld(`${name}/S${stufe}`, `T38: Erstschritt zeigt kein Suchen des Vielfachen — "${t0.slice(0, 70)}"`);
              } else {
                const [f1, z1, v1] = produkte[0], [f2, z2, v2] = produkte[1];
                if (f1 !== t38 || f2 !== t38) {
                  meld(`${name}/S${stufe}`, `T38: Vielfache mit falschem Teiler (${f1}, ${f2} statt ${t38})`);
                } else if (v1 + t38 !== v2 || z1 + 1 !== z2) {
                  meld(`${name}/S${stufe}`, `T38: ${t38}·${z1} und ${t38}·${z2} sind keine Nachbarn`);
                } else if (!(v2 <= n38 && n38 < v2 + t38)) {
                  meld(`${name}/S${stufe}`, `T38: ${v2} ist nicht das passende Vielfache für ${n38} : ${t38}`);
                }
              }
            }
          }

          /* C: T80/T84 — die Kette stoppt, sobald die Entscheidung direkt
             sichtbar ist: Endwert zweistellig (oder 0), keine „± 0“-Runden. */
          if (tech.nr === 80 || tech.nr === 84) {
            (a.schritte || []).forEach((s, si) => {
              const tx = norm(s && s.text);
              if (/ [+−-] 0 = /.test(tx)) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: sinnlose „± 0“-Runde — "${tx.slice(0, 70)}"`);
              }
            });
            const letzte = String(a.schritte && a.schritte.length ? a.schritte[a.schritte.length - 1].text : "");
            const mv = /— (-?\d+) ist (?:nicht )?durch (?:7|13) teilbar/.exec(norm(letzte));
            if (!mv) {
              meld(`${name}/S${stufe}`, `T80/84: Antwortschritt ohne Endwert — "${letzte.slice(0, 70)}"`);
            } else if (Math.abs(+mv[1]) > 99) {
              meld(`${name}/S${stufe}`, `T80/84: Endwert ${mv[1]} nicht direkt sichtbar (mehr als zweistellig)`);
            }
          }

          /* Altes Leih-Muster: verboten in weg, html und allen Schritten. */
          [a.weg, a.html].forEach((feld) => {
            if (typeof feld === "string" && ALT_LEIH.test(feld)) {
              meld(`${name}/S${stufe}`, `altes Leih-Muster in ${feld.slice(0, 80)}`);
            }
          });
          if (Array.isArray(a.schritte)) {
            a.schritte.forEach((s, si) => {
              const text = norm(s && s.text);
              if (ALT_LEIH.test(text)) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: altes Leih-Muster — "${text.slice(0, 90)}"`);
                return;
              }
              if (!schrittRegeln(tech.nr)) return;

              /* Höchstens ein Hinweis-Segment pro Schritt. */
              HINWEIS.lastIndex = 0;
              const treffer = text.match(HINWEIS) || [];
              if (treffer.length > 1) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: ${treffer.length} Übertrags-/Leih-Hinweise — "${text.slice(0, 90)}"`);
              }

              /* B: Station 2 — nur erlaubte Produkt-/Divisionsschritte:
                 kleines Einmaleins inkl. Nullen, ×10/100/1000, halbieren/
                 verdoppeln (Faktoren um Zweier-/Zehnerpotenz verschieben). */
              if (st2.has(tech.nr)) {
                GLEICH.lastIndex = 0;
                let eq;
                while ((eq = GLEICH.exec(text)) !== null) {
                  const lhs = eq[1].trim(), rhs = eq[2].trim();
                  if (!lhs.includes("×") && !lhs.includes("/") && !lhs.includes(":")) continue;
                  if (lhs.includes("×")) {
                    if (/[+\-]/.test(lhs)) {
                      /* Distributiv-Kette: jedes Teilprodukt einzeln prüfen. */
                      (lhs.match(/\d+(?:\.\d+)?\s*×\s*\d+(?:\.\d+)?/g) || []).forEach((p) => {
                        const [u, v] = p.split("×").map((x) => x.trim());
                        if (!produktOk(+u, +v)) {
                          meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Teilprodukt "${p}" nicht erlaubt (Faktoren zu groß/krumm)`);
                        }
                      });
                      continue;
                    }
                    const f = lhs.split("×").map((x) => x.trim());
                    if (!f.every((x) => /^\d+(?:\.\d+)?$/.test(x))) {
                      meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Produkt-Schritt "${lhs}" unlesbar`);
                      continue;
                    }
                    const rf = rhs.includes("×") ? rhs.split("×").map((x) => x.trim()) : null;
                    if (rf && f.length === 2 && rf.length === 2 && rf.every((x) => /^\d+(?:\.\d+)?$/.test(x))) {
                      /* Umformung: Produkt bleibt, Faktoren um pot2/10 verschoben. */
                      const links = +f[0] * +f[1], rechts = +rf[0] * +rf[1];
                      const r = +f[0] / +rf[0];
                      if (links !== rechts || !potZweierZehner(r)) {
                        meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Umformung "${lhs} = ${rhs}" — nur halbieren/verdoppeln erlaubt`);
                      }
                    } else if (!produktOk(+f[0], +f[1])) {
                      meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Produkt-Schritt "${lhs} = ..." — Faktoren zu groß/krumm, zerlegen`);
                    }
                  }
                  if (lhs.includes("/") || lhs.includes(":")) {
                    const ops = lhs.split(/[:/]/).map((x) => x.trim());
                    if (!ops.every((x) => /^\d+(?:\.\d+)?$/.test(x))) {
                      meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Divisions-Schritt "${lhs}" unlesbar`);
                    } else if (ops.slice(1).some((x) => +x !== 2)) {
                      meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Division "${lhs}" — in Station 2 ist nur Halbieren (: 2) erlaubt`);
                    }
                  }
                }
              }

              /* C: Station 3 — Divisionsschritte nur mit kleinem Teiler
                 (≤ 13, Einmaleins-/anker-Bereich) oder Zehnerpotenz
                 (Ziel-Shift nach ×2, ×4 bzw. Komma). */
              if (st3.has(tech.nr)) {
                GLEICH.lastIndex = 0;
                let eq;
                while ((eq = GLEICH.exec(text)) !== null) {
                  const lhs = eq[1].trim();
                  if (!lhs.includes("/") && !lhs.includes(":")) continue;
                  const ops = lhs.split(/[:/]/).map((x) => x.trim());
                  if (!ops.every((x) => /^\d+(?:\.\d+)?$/.test(x))) {
                    meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Divisions-Schritt "${lhs}" unlesbar`);
                    continue;
                  }
                  const teiler = +ops[ops.length - 1];
                  if (teiler > 13 && ![10, 100, 1000].includes(teiler)) {
                    meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Division "${lhs}" — Teiler ${teiler} zu groß, zerlegen`);
                  }
                }
              }

              /* Leih-Schritte: volles Auseinandernahme-Muster prüfen. */
              if (!text.includes("reichen nicht für")) return;
              if (s.bild == null) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Hinweis ohne bild`);
              }
              const trenn = text.indexOf(" — ");
              const praefix = trenn >= 0 ? text.slice(0, trenn) : "";
              const hinweis = trenn >= 0 ? text.slice(trenn + 3) : text;
              const m = LEIH_MUSTER.exec(hinweis);
              if (!m) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Hinweis ohne gültiges Muster — "${hinweis.slice(0, 90)}"`);
                return;
              }
              const [, dx, stelle, dy, x, rest, gep, gep2, y2, d1, rest2, d2, erg] = m;
              const zx = +x, zy = +y2, zrest = +rest, zgep = +gep, zd1 = +d1, zerg = +erg;
              const ok =
                zrest + zgep === zx &&          /* x = rest + gepolstert */
                +gep2 === zgep &&               /* gepolstert zieht y ab */
                zd1 === zgep - zy &&            /* gepolstert − y = d */
                +rest2 === zrest && +d2 === zd1 &&
                zrest + zd1 === zerg &&         /* rest + d = erg */
                zerg === zx - zy &&             /* erg = x − y */
                +dx < +dy;                      /* echtes Leihen */
              if (!ok) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Muster rechnet nicht auf — "${hinweis.slice(0, 90)}"`);
                return;
              }
              /* Derselbe Weg: die Hauptgleichung im Präfix nutzt x, y, erg. */
              GLEICHUNG.lastIndex = 0;
              let letzte = null, mm;
              while ((mm = GLEICHUNG.exec(praefix)) !== null) letzte = mm;
              if (!letzte) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Schritt ohne Hauptgleichung — "${praefix.slice(0, 60)}"`);
                return;
              }
              const lhs = +String(letzte[1]).split(/[-+×·:/]/)[0].trim();
              if (lhs !== zx || +letzte[2] !== zerg) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Muster (${zx} − ${zy}) passt nicht zur Gleichung "${letzte[0].trim()}"`);
              }
            });
          }
        }
      }
    });
  });

  return { anzahl: aufgaben, fehler };
}

module.exports = { start };

if (typeof globalThis !== "undefined") globalThis.STATIONEN_PRUEF = { start };
