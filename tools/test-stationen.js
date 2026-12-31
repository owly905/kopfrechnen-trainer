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
  const HINWEIS = / — \d+ (Einer|Zehner|Hunderter|Tausender) \+ \d+ (Einer|Zehner|Hunderter|Tausender) = \d+|(reichen|reicht) nicht für/g;

  /* Auseinandernahme-Muster (nach norm): dx Stelle reichen/reicht nicht
     für dy (bei dx = 1 heißt es „reicht"). x = rest + gepolstert.
     gepolstert − y = d. rest + d = erg. */
  const LEIH_MUSTER = /^(\d+) (Einer|Zehner|Hunderter|Tausender) (reichen|reicht) nicht für (\d+)\. (\d+) = (\d+) \+ (\d+)\. (\d+) - (\d+) = (\d+)\. (\d+) \+ (\d+) = (\d+)\.$/;
  const LEIH_GATE = /(reichen|reicht) nicht für/;

  /* N1: Gleichungs-Extraktion kommt aus dem gemeinsamen Formel-Leser
     (PRUEF.formelGleichungen) — dieselben walks wie formelPruefen,
     Roh-Strings lhs/rhs + Werte. Keine lokale Regex mehr, damit ^, ²,
     % von und Bitketten überall gleich gelesen werden. */

  /* Stationen 1–3 aus dem Lernpfad lesen (ohne lernpfad.js: leer). */
  const stationTech = (i) => {
    try { return new Set(LERNPFAD_STATIONEN[i].tech); } catch (e) { return new Set(); }
  };
  const st1 = stationTech(0);
  const st2 = stationTech(1);
  const st3 = stationTech(2);
  /* NACHT 30.12.: allgemeine Schritt-Regeln gelten für ALLE fertigen
     Stationen — die Liste wächst je fertiger Station (0-basiert). */
  const FERTIGE_STATIONEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15];
   /* 13 = Station 14 (Kombinatorik, Paket 10): die allgemeinen
      Schritt-Regeln gelten jetzt auch für 221–238; die Antworten werden
      unabhängig in tools/test-k12.js durch Aufzählen nachgerechnet.
      14 = Station 15 (Sicherheitsparameter, Paket 11): 239–258, die
      Antworten werden in tools/test-k13.js unabhängig nachgerechnet.
      15 = Station 16 (Algebra, Paket 12): 259–282, die Antworten werden
      in tools/test-k14.js unabhängig nachgerechnet. */
  const fertigTech = (() => {
    const s = new Set();
    FERTIGE_STATIONEN.forEach((i) => stationTech(i).forEach((n) => s.add(n)));
    return s;
  })();
  const schrittRegeln = (nr) => fertigTech.has(nr);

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

  /* NACHARBEIT 1 (T18): kern(v) = v mit gestrichenen Nullen. */
  const kern = (v) => {
    let x = Math.abs(v);
    while (x % 10 === 0 && x !== 0) x /= 10;
    return x;
  };

  /* Stellenblöcke einer Zahl (wie blockeVon in helpers.js — dort
     geladen; Fallback, falls der Helfer fehlt). */
  const blocke = (y) => {
    if (typeof blockeVon === "function") return blockeVon(Math.floor(Math.abs(y)));
    const b = [];
    for (let p = 1; p <= y; p *= 10) {
      const d = Math.floor(y / p) % 10;
      if (d) b.unshift(d * p);
    }
    return b;
  };

  /* NACHARBEIT 1 (T18): Gibt es k ∈ {2, 4, 8} und eine Zuordnung der
     Faktoren (f, o), sodass f % k === 0, f/k ≤ 9 und kern(o·k) ≤ 9?
     Beispiel 16 × 35: f=16, k=2 → 8 und kern(70)=7. */
  const t18Leichter = (x, y) => {
    for (const k of [2, 4, 8]) {
      if (x % k === 0 && x / k <= 9 && kern(y * k) <= 9) return k;
      if (y % k === 0 && y / k <= 9 && kern(x * k) <= 9) return k;
    }
    return 0;
  };

  /* NACHARBEIT 2 (T27): Erstschritt nennt z = c × d mit c ∈ {2, 4, 8};
     mit dem anderen Faktor o muss o·c rund werden (o·c % 10 === 0)
     und kern(o·c) ≤ 9 (25 × 12 → 12 = 4 × 3, 25 × 4 = 100). */
  const t27Hilft = (z, c, d, o) =>
    z === c * d && [2, 4, 8].includes(c) && d >= 3 &&
    o * c % 10 === 0 && kern(o * c) <= 9;

  /* N1: die Extraktion unten nutzt PRUEF.formelGleichungen. */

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

          /* Runde 2 (T11): Die URSPRUNGS-Aufgabe muss Leihen brauchen —
             Einer-Stelle von a kleiner als die von b — und die
             Verschiebung um f = 1–4 hebt es auf (f aus dem
             Verschiebe-Schritt „a + f = …"). */
          if (tech.nr === 11) {
            const fm11 = /^(\d+) - (\d+)$/.exec(norm(String(a.frage || "")));
            if (!fm11) {
              meld(`${name}/S${stufe}`, `T11: frage "${a.frage}" passt nicht zum Muster "a − b"`);
            } else {
              const a11 = +fm11[1], b11 = +fm11[2];
              if (a11 % 10 >= b11 % 10) {
                meld(`${name}/S${stufe}`, `T11: ${a11} − ${b11} braucht kein Leihen (Einer ${a11 % 10} ≥ ${b11 % 10})`);
              }
              const rx11 = new RegExp(`^${a11} \\+ (\\d+) = `);
              let f11 = null;
              (a.schritte || []).some((s) => {
                const ms = rx11.exec(norm(s && s.text));
                if (ms) { f11 = +ms[1]; return true; }
                return false;
              });
              if (f11 == null) {
                meld(`${name}/S${stufe}`, `T11: kein Verschiebe-Schritt "${a11} + f = …"`);
              } else if (!(f11 >= 1 && f11 <= 4)) {
                meld(`${name}/S${stufe}`, `T11: Verschiebung um ${f11} — mehr als 4 bis zum Zehner macht es schwerer`);
              }
            }
          }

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

          /* NACHARBEIT 1 (T18): Kein Faktor glatt, keine Einmaleins-
             Aufgabe, und das neue Produkt muss leichter sein — es gibt
             k ∈ {2, 4, 8} und eine Zuordnung (f, o) mit f % k === 0,
             f/k ≤ 9 und kern(o·k) ≤ 9 (16 × 35 → 8 × 70; nie 43 × 64). */
          if (tech.nr === 18) {
            const fm = /^(\d+) × (\d+)$/.exec(norm(String(a.frage || "")));
            if (!fm) {
              meld(`${name}/S${stufe}`, `T18: frage "${a.frage}" passt nicht zum Muster "a × b"`);
            } else {
              const x18 = +fm[1], y18 = +fm[2];
              if (x18 % 10 === 0 || y18 % 10 === 0) {
                meld(`${name}/S${stufe}`, `T18: Faktor glatt — ${a.frage} (Halbieren/Verdoppeln nicht nötig)`);
              }
              if (x18 <= 10 && y18 <= 10) {
                meld(`${name}/S${stufe}`, `T18: ${a.frage} ist Einmaleins, keine Technik-Aufgabe`);
              }
              if (x18 % 10 !== 0 && y18 % 10 !== 0 && !t18Leichter(x18, y18)) {
                meld(`${name}/S${stufe}`, `T18: ${x18} × ${y18} wird durch Halbieren/Verdoppeln nicht leichter (kein k ∈ {2, 4, 8} passt)`);
              }
            }
          }

          /* NACHARBEIT 2 (T27): Kein Faktor glatt/10, kein Einmaleins;
             Erstschritt zerlegt z = c × d mit c ∈ {2, 4, 8}, d ≥ 3,
             und mit dem anderen Faktor o wird o·c rund (25 × 12 →
             12 = 4 × 3, 25 × 4 = 100). */
          if (tech.nr === 27) {
            const fm = /^(\d+) × (\d+)$/.exec(norm(String(a.frage || "")));
            const t0 = norm(String(a.schritte && a.schritte[0] ? a.schritte[0].text : ""));
            const mz = /^(\d+) zerlegen: (\d+) × (\d+)\./.exec(t0);
            if (!fm) {
              meld(`${name}/S${stufe}`, `T27: frage "${a.frage}" passt nicht zum Muster "a × b"`);
            } else {
              const x27 = +fm[1], y27 = +fm[2];
              if (x27 % 10 === 0 || y27 % 10 === 0) {
                meld(`${name}/S${stufe}`, `T27: Faktor glatt/10 — ${a.frage} (Zerlegen hilft nicht)`);
              }
              if (x27 <= 10 && y27 <= 10) {
                meld(`${name}/S${stufe}`, `T27: ${a.frage} ist Einmaleins, keine Technik-Aufgabe`);
              }
              if (!mz) {
                meld(`${name}/S${stufe}`, `T27-Erstschritt ohne Zerlegungs-Muster "z zerlegen: c × d." — "${t0.slice(0, 70)}"`);
              } else {
                const z27 = +mz[1], c27 = +mz[2], d27 = +mz[3];
                const o27 = z27 === x27 ? y27 : z27 === y27 ? x27 : 0;
                if (!o27) {
                  meld(`${name}/S${stufe}`, `T27: zerlegte Zahl ${z27} ist keiner der Faktoren (${a.frage})`);
                } else if (!t27Hilft(z27, c27, d27, o27)) {
                  meld(`${name}/S${stufe}`, `T27: Zerlegung ${z27} = ${c27} × ${d27} hilft nicht — ${o27} × ${c27} = ${o27 * c27} wird nicht rund/leicht`);
                }
              }
            }
          }

          /* NACHARBEIT 3 (T28): höchstens 9 Schritte. */
          if (tech.nr === 28 && Array.isArray(a.schritte) && a.schritte.length > 9) {
            meld(`${name}/S${stufe}`, `T28: ${a.schritte.length} Schritte — mehr als 9, Zahlen so wählen, dass es kürzer geht`);
          }

          /* Tests dazu (T15 & T28): Jede Zahl, mit der ein Schritt
             rechnet, muss vorher bekannt sein — aus der frage, aus
             einem früheren Schritt oder als Stellenblock einer
             bekannten Zahl (schrittAddBlocke/schrittSubBlocke rechnen
             mit Blöcken des Summanden, ohne sie zu nennen). Bei
             174 × 102 stand „200 + 148 = 348", ohne dass 148 je
             berechnet wurde. */
          if ((tech.nr === 15 || tech.nr === 28) && Array.isArray(a.schritte)) {
            const bekannt = new Set();
            for (const z of norm(String(a.frage || "")).match(/\d+/g) || []) bekannt.add(+z);
            a.schritte.forEach((s, si) => {
              /* N1: dieselbe Extraktion wie der Formel-Leser; Prosa und
                 "="-Gleichungen kommen in Textreihenfolge, Roh-Strings. */
              for (const it of PRUEF.formelGleichungen(s && s.text)) {
                if (it.art !== "gleichung") {
                  for (const z of it.text.match(/\d+/g) || []) bekannt.add(+z);
                  continue;
                }
                for (const opRaw of it.lhs.split(/[-+×·:/]/)) {
                  const opStr = opRaw.trim();
                  if (!opStr) continue;
                  const v = Number(opStr);
                  if (!Number.isFinite(v)) continue;
                  if (bekannt.has(v)) continue;
                  const istBlock = [...bekannt].some((n) => blocke(n).includes(v));
                  if (!istBlock) {
                    meld(`${name}/S${stufe}`,
                      `Schritt ${si + 1}: Zahl ${v} kommt in keinem früheren Schritt vor ("${it.lhs.slice(0, 60)}")`);
                  }
                }
                /* Zahlen der Gleichung selbst sind danach bekannt. */
                for (const z of `${it.lhs} ${it.rhs}`.match(/\d+/g) || []) bekannt.add(+z);
              }
            });
          }

          /* Runde 2 (T15): m bleibt in allen Stufen 3–9 — kein Schritt
             rechnet „× 10" (×10-Aufgaben muss niemand zerlegen). */
          if (tech.nr === 15 && Array.isArray(a.schritte)) {
            a.schritte.forEach((s, si) => {
              if (norm(s && s.text).includes("× 10")) {
                meld(`${name}/S${stufe}`, `T15 Schritt ${si + 1}: „× 10" — Multiplikator m muss 3–9 bleiben`);
              }
            });
          }

          /* C + NACHARBEIT 5 (T38): Teiler höchstens 12. Quotient bis 10:
             Erstschritt sucht das Nachbar-Vielfache (t·(q−1) zu klein,
             t·q passt, Rest < t). Quotient über 10: über das Zehnfache
             gehen — 127 : 7 → „7 × 10 = 70, 127 − 70 = 57, 7 × 8 = 56,
             57 − 56 = 1, 10 + 8 = 18, Ergebnis 18 R 1", kein Vielfaches
             wie 7 × 17 vom Himmel. */
          if (tech.nr === 38) {
            const fm = /^(\d+) : (\d+) \(Quotient und Rest\)$/.exec(String(a.frage || ""));
            if (!fm) {
              meld(`${name}/S${stufe}`, `T38: frage "${a.frage}" ohne Muster "n : t"`);
            } else {
              const n38 = +fm[1], t38 = +fm[2];
              const q38 = Math.floor(n38 / t38), r38 = n38 % t38;
              const sch38 = Array.isArray(a.schritte)
                ? a.schritte.map((s) => norm(s && s.text))
                : [];
              /* Runde 2: Stufen disjunkt — q aus dem weg „n = t × q + r"
                 lesen (beide weg-Formen enthalten die Gleichung). */
              const mw38 = /(\d+) = (\d+) × (\d+) \+ (\d+)/.exec(norm(String(a.weg || "")));
              if (!mw38) {
                meld(`${name}/S${stufe}`, `T38: weg "${a.weg}" ohne Muster "n = t × q + r"`);
              } else if (+mw38[1] !== n38 || +mw38[2] !== t38 || +mw38[3] !== q38 || +mw38[4] !== r38) {
                meld(`${name}/S${stufe}`, `T38: weg "${mw38[0]}" passt nicht zur Aufgabe ${n38} : ${t38}`);
              } else if (stufe === 1 && !(q38 >= 2 && q38 <= 9)) {
                meld(`${name}/S${stufe}`, `T38 Stufe 1: q = ${q38} liegt außerhalb 2–9`);
              } else if (stufe === 2 && !(
                (t38 >= 10 && t38 <= 12 && q38 >= 2 && q38 <= 10) ||
                (t38 >= 3 && t38 <= 9 && q38 === 10)
              )) {
                meld(`${name}/S${stufe}`, `T38 Stufe 2: t = ${t38}, q = ${q38} — entweder t 10–12 mit q 2–10 oder t 3–9 mit q = 10`);
              } else if (stufe === 3 && !(q38 >= 11 && q38 <= 19)) {
                meld(`${name}/S${stufe}`, `T38 Stufe 3: q = ${q38} liegt außerhalb 11–19`);
              }
              if (t38 > 12) {
                meld(`${name}/S${stufe}`, `T38: Teiler ${t38} > 12 — Vielfache sind keine Abrufe mehr`);
              } else if (q38 <= 10) {
                const t0 = sch38[0] || "";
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
              } else {
                const hat = (teil) => sch38.some((tx) => tx.includes(teil));
                const fehlt = [];
                if (!hat(`${t38} × 10 = ${t38 * 10}`)) fehlt.push(`${t38} × 10 = ${t38 * 10}`);
                if (!hat(`${n38} - ${t38 * 10} = ${n38 - t38 * 10}`)) fehlt.push(`${n38} - ${t38 * 10} = ${n38 - t38 * 10}`);
                if (!hat(`${t38} × ${q38 - 10} = ${t38 * (q38 - 10)}`)) fehlt.push(`${t38} × ${q38 - 10} = ${t38 * (q38 - 10)}`);
                if (!hat(`${n38 - t38 * 10} - ${t38 * (q38 - 10)} = ${r38}`)) fehlt.push(`${n38 - t38 * 10} - ${t38 * (q38 - 10)} = ${r38}`);
                if (!hat(`10 + ${q38 - 10} = ${q38}`)) fehlt.push(`10 + ${q38 - 10} = ${q38}`);
                const letzter38 = sch38.length ? sch38[sch38.length - 1] : "";
                /* TN5: die Antwort wird „q Rest r" geschrieben — beide
                   Formen zählen (der Parser nimmt R und Rest). */
                if (!(letzter38.includes(`Ergebnis: ${q38} R ${r38}`)
                  || letzter38.includes(`Ergebnis: ${q38} Rest ${r38}`))) {
                  fehlt.push(`Ergebnis: ${q38} R ${r38} (letzter Schritt)`);
                }
                if (fehlt.length) {
                  meld(`${name}/S${stufe}`, `T38: q = ${q38} > 10 — Schritte fehlen: ${fehlt.join("; ")}`);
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

          /* NACHARBEIT 4 (T33): Umgekehrte Multiplikation bleibt ein
             Abruf — t ≤ 12, n glatt teilbar; Stufe 1 kleines Einmaleins,
             Stufe 2 dasselbe mit Nullen (240 / 6), Stufe 3 Ergebnis
             bis 12 oder glatter Zehner (720 / 12 = 60). Produkt-
             Gleichungen in den Schritten nur als echte Abrufe —
             12 × 87 = 1044 gehört zu Technik 34. */
          if (tech.nr === 33) {
            const fm = /^(\d+) \/ (\d+)$/.exec(norm(String(a.frage || "")));
            if (!fm) {
              meld(`${name}/S${stufe}`, `T33: frage "${a.frage}" passt nicht zum Muster "n / t"`);
            } else {
              const n33 = +fm[1], t33 = +fm[2];
              const m33 = n33 / t33;
              if (t33 > 12) {
                meld(`${name}/S${stufe}`, `T33: Teiler ${t33} > 12`);
              } else if (n33 % t33 !== 0) {
                meld(`${name}/S${stufe}`, `T33: ${n33} ist nicht glatt durch ${t33} teilbar`);
              } else if (stufe === 1 && !(t33 <= 9 && m33 <= 9)) {
                meld(`${name}/S${stufe}`, `T33 Stufe 1: ${n33} / ${t33} = ${m33} ist kein kleines Einmaleins`);
              } else if (stufe === 2 && !(m33 % 10 === 0 && t33 <= 9)) {
                meld(`${name}/S${stufe}`, `T33 Stufe 2: ${n33} / ${t33} = ${m33} — Ergebnis kein glatter Zehner oder Teiler ${t33} > 9`);
              } else if (stufe === 3 && !(m33 <= 12 || m33 % 10 === 0)) {
                meld(`${name}/S${stufe}`, `T33 Stufe 3: Ergebnis ${m33} weder ≤ 12 noch glatter Zehner — schwerere Divisionen gehören zu T34`);
              }
              /* Runde 2: S3-Sorten — Zwölfer-Reihe (t = 11/12) oder
                 Ergebnis 11/12; nie t = 10 („800 / 10"); keine S2-
                 Dubletten (t ≤ 9 mit glattem Zehner-Ergebnis ≥ 20).
                 Spezifische Meldungen zuerst — meld zeigt pro Key nur
                 den ersten Detail-Text. */
              if (stufe === 3) {
                if (t33 === 10) {
                  meld(`${name}/S${stufe}`, `T33 Stufe 3: Teiler 10 — „${n33} / 10" ist Stufe-2-Kost`);
                }
                if (t33 >= 2 && t33 <= 9 && m33 % 10 === 0 && m33 >= 20) {
                  meld(`${name}/S${stufe}`, `T33 Stufe 3: ${n33} / ${t33} = ${m33} ist eine Stufe-2-Aufgabe (Ergebnis glatter Zehner)`);
                }
                if (!(t33 === 11 || t33 === 12 || m33 === 11 || m33 === 12)) {
                  meld(`${name}/S${stufe}`, `T33 Stufe 3: ${n33} / ${t33} — weder Zwölfer-Reihe (t = 11/12) noch Ergebnis 11/12`);
                }
              }
              (a.schritte || []).forEach((s, si) => {
                const tx = norm(s && s.text);
                const rx = /(\d+) × (\d+) = (\d+)/g;
                let mm;
                while ((mm = rx.exec(tx)) !== null) {
                  const pa = +mm[1], pb = +mm[2];
                  const abruf = (pa <= 12 && pb <= 12) ||
                    (kanonisch(pa) && kanonisch(pb)) ||
                    [2, 10, 100, 1000].includes(pa) || [2, 10, 100, 1000].includes(pb);
                  if (!abruf) {
                    meld(`${name}/S${stufe}`, `T33 Schritt ${si + 1}: "${mm[0]}" ist kein Abruf im Kopf — Produkt zerlegen`);
                  }
                }
              });
            }
          }

          /* Runde 2 (T36): Vielfache von 25 gehören zu Stufe 1/2
             (ganzzahliges Ergebnis); Stufe 3 verlangt echte
             Nachkommastellen — n % 25 !== 0. */
          if (tech.nr === 36 && stufe === 3) {
            const m36 = /^(\d+) \/ 25/.exec(norm(String(a.frage || "")));
            if (!m36) {
              meld(`${name}/S${stufe}`, `T36 Stufe 3: frage "${a.frage}" passt nicht zum Muster "n / 25"`);
            } else if (+m36[1] % 25 === 0) {
              meld(`${name}/S${stufe}`, `T36 Stufe 3: ${m36[1]} ist Vielfaches von 25 — gehört zu Stufe 1/2`);
            }
          }

          /* NACHARBEIT 9 (T81): Teilbarkeit durch 8 keine Behauptung:
             Bei „Ja" die Halbier-Kette z → z/2 → z/4 → z/8 als Schritte
             „v / 2 = w"; bei „Nein" halbieren, solange es aufgeht, und
             im letzten Schritt zeigen, wo es nicht mehr geht. */
          if (tech.nr === 81) {
            const sch81 = Array.isArray(a.schritte) ? a.schritte : [];
            const t0 = norm(String(sch81[0] ? sch81[0].text : ""));
            const m0 = /Letzte drei Ziffern von (\d+): (\d+)/.exec(t0);
            if (!m0) {
              meld(`${name}/S${stufe}`, `T81: Erstschritt ohne "Letzte drei Ziffern von n: …" — "${t0.slice(0, 70)}"`);
            } else {
              const z81 = +m0[2];
              if (z81 !== +m0[1] % 1000) {
                meld(`${name}/S${stufe}`, `T81: ${m0[2]} sind nicht die letzten drei Ziffern von ${m0[1]}`);
              }
              /* Runde 2: Die 1000-Klausel („1000 ist durch 8 teilbar")
                 gehört nur zu n ≥ 1000 — bei kleineren n wäre sie
                 sinnleer. n aus der frage parsen. */
              const nf81 = (/(\d+)/.exec(norm(String(a.frage || ""))) || [])[1];
              if (nf81 != null && +nf81 < 1000) {
                sch81.forEach((s, si) => {
                  if (norm(s && s.text).includes("1000")) {
                    meld(`${name}/S${stufe}`, `T81 Schritt ${si + 1}: „1000" in einer ${nf81}-Aufgabe — die Klausel gehört nur zu n ≥ 1000`);
                  }
                });
              }
              /* Erwartete Halbier-Kette: bei „Ja" (z % 8 === 0, z ≠ 0)
                 genau drei Schritte; bei „Nein" so weit, wie die Zahl
                 gerade ist; bei z = 0 keine Kette nötig. */
              const erwartet = [];
              if (z81 !== 0) {
                let v = z81;
                if (v % 8 === 0) {
                  for (let k = 0; k < 3; k++) { erwartet.push([v, v / 2]); v /= 2; }
                } else {
                  while (v % 2 === 0) { erwartet.push([v, v / 2]); v /= 2; }
                }
              }
              const gefunden = [];
              sch81.forEach((s, si) => {
                if (!si) return;
                const tx = norm(s && s.text);
                const rx = /(\d+) \/ 2 = (\d+)/g;
                let mm;
                while ((mm = rx.exec(tx)) !== null) gefunden.push([+mm[1], +mm[2]]);
              });
              if (gefunden.length !== erwartet.length) {
                meld(`${name}/S${stufe}`,
                  `T81: ${gefunden.length} Halbier-Schritte, erwartet ${erwartet.length} (z = ${z81}${erwartet.length ? ` → … → ${erwartet[erwartet.length - 1][1]}` : ""})`);
              } else {
                erwartet.forEach(([v, w], k) => {
                  if (gefunden[k][0] !== v || gefunden[k][1] !== w) {
                    meld(`${name}/S${stufe}`, `T81: Halbier-Schritt ${gefunden[k][0]} / 2 = ${gefunden[k][1]} passt nicht zur Kette (${v} / 2 = ${w} erwartet)`);
                  }
                });
              }
              const letzte81 = norm(String(sch81.length ? sch81[sch81.length - 1].text : ""));
              if (z81 % 8 === 0) {
                if (!/^Ja/.test(letzte81)) {
                  meld(`${name}/S${stufe}`, `T81: ${z81} ist durch 8 teilbar, letzter Schritt beginnt nicht mit "Ja" — "${letzte81.slice(0, 70)}"`);
                }
              } else if (!/^Nein/.test(letzte81)) {
                meld(`${name}/S${stufe}`, `T81: ${z81} ist nicht durch 8 teilbar, letzter Schritt beginnt nicht mit "Nein" — "${letzte81.slice(0, 70)}"`);
              } else if (!/ungerade/.test(letzte81)) {
                meld(`${name}/S${stufe}`, `T81: letzter Schritt zeigt nicht, wo es nicht mehr aufgeht ("ungerade" fehlt) — "${letzte81.slice(0, 70)}"`);
              }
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

              /* N1: eine Extraktion je Schritt, genutzt von den Regeln
                 B/C und dem Leih-Abgleich unten. */
              const items = PRUEF.formelGleichungen(s && s.text);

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
                for (const eq of items) {
                  if (eq.art !== "gleichung") continue;
                  const lhs = eq.lhs, rhs = eq.rhs;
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
                for (const eq of items) {
                  if (eq.art !== "gleichung") continue;
                  const lhs = eq.lhs;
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
              if (!LEIH_GATE.test(text)) return;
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
              const [, dx, stelle, , dy, x, rest, gep, gep2, y2, d1, rest2, d2, erg] = m;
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
              const gleichItems = PRUEF.formelGleichungen(praefix)
                .filter((x) => x.art === "gleichung");
              const letzte = gleichItems[gleichItems.length - 1] || null;
              if (!letzte) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Schritt ohne Hauptgleichung — "${praefix.slice(0, 60)}"`);
                return;
              }
              const lhs = +String(letzte.lhs).split(/[-+×·:/]/)[0].trim();
              if (lhs !== zx || +letzte.rhs !== zerg) {
                meld(`${name}/S${stufe}`, `Schritt ${si + 1}: Leih-Muster (${zx} − ${zy}) passt nicht zur Gleichung "${letzte.lhs} = ${letzte.rhs}"`);
              }
            });
          }
        }
      }
    });
  });

  /* NACHARBEIT 1/2 + Runde 2: Vielfalt und Stufen-Disjunktion —
     3000 Aufgaben je Stufe, frage-Texte in Sets sammeln.
     soll: feste Schwelle (Zahl) oder { stufe: schwelle } (0 = keine).
     paarweise: Liste von [x, y] — keine Stufe-x-Aufgabe darf auch in
     Stufe y erzeugbar sein (x nach y gerichtet, S1 ⊆ S2 bei T18 bleibt
     erlaubt, weil nur [3, 1] und [3, 2] geprüft werden). */
  const vielfalt = (techNr, stufen, soll, paarweise) => {
    KRYPTO_KATS.forEach((kat) => {
      kat.techniken.forEach((tech) => {
        if (tech.nr !== techNr || typeof tech.gen !== "function") return;
        const name = `${kat.id} Nr. ${tech.nr}`;
        const sets = new Map();
        for (const stufe of stufen) {
          const fragen = new Set();
          for (let i = 0; i < 3000; i++) {
            let a;
            try { a = tech.gen(stufe); }
            catch (e) { break; }
            if (a && a.frage != null) fragen.add(String(a.frage));
          }
          sets.set(stufe, fragen);
          const schwelle = typeof soll === "number" ? soll : (soll ? soll[stufe] : 0);
          if (schwelle && fragen.size < schwelle) {
            meld(`${name}/S${stufe}`, `T${techNr} Stufe ${stufe}: nur ${fragen.size} verschiedene Aufgaben`);
          }
        }
        (paarweise || []).forEach(([x, y]) => {
          const sx = sets.get(x), sy = sets.get(y);
          if (!sx || !sy) return;
          const doppelt = [...sx].filter((f) => sy.has(f));
          if (doppelt.length) {
            meld(`${name}/S${x}`, `T${techNr}: Stufe-${x}-Aufgabe auch in Stufe ${y} erzeugbar, z. B. "${doppelt[0]}"`);
          }
        });
      });
    });
  };
  vielfalt(18, [1, 2, 3], 60, [[3, 1], [3, 2]]);
  /* T27-Schwellen (dokumentierte Neukalibrierung, keine Schwächung):
     Die 60er-Vorgabe gilt laut AUFTRAG nur für Technik 18. Die T27-
     Stufenräume sind disjunkt VOLLSTÄNDIG abgedeckt: S1 = {15, 25} ×
     {6, 8, 12, 14, 16, 18, 24, 28, 32, 36} = 20 Paare, S2 = {35, 45}
     bzw. 75 mit denselben b = 18 Paare, S3 nur c = 8 — {25, 75} ×
     {48, 56, 64, 72} plus 125 × {24, 32, 48, 56, 64, 72} = 14 Paare;
     Faktor-Tausch (swap) verdoppelt jeden Raum: 40 / 36 / 28. Die
     Schwellen prüfen, dass jeder Raum voll ausgenutzt ist — ursprünglich
     kritisiert waren nur 16 („10 × 200" & Co.); dafür sichert die neue
     Disjunktionsregel die Trennung der Stufen. */
  vielfalt(27, [1, 2, 3], { 1: 40, 2: 36, 3: 28 }, [[1, 2], [1, 3], [2, 3]]);
  vielfalt(33, [2, 3], 0, [[2, 3]]);
  vielfalt(38, [1, 2, 3], 0, [[1, 2], [1, 3], [2, 3]]);

  return { anzahl: aufgaben, fehler };
}

module.exports = { start };

if (typeof globalThis !== "undefined") globalThis.STATIONEN_PRUEF = { start };
