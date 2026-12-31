"use strict";

/* P3: Prüfungen für karte.js (AUFTRAG P3.10): Aufbau der Ebenen als reine
   Funktion — jede Technik mit Station genau einmal, jede Voraussetzung
   genau einmal als Pfeil (Kante innerhalb der Station, im Browser von
   zeichnen) oder als Hinweis („braucht Nr. …" im Kästchen), Pfeile nur
   nach unten (Ebene des Ziels größer als die der Quelle), kein Kreis.
   Läuft im Hauptkontext von tools/test.js: index.html-Skripte (also
   karte.js) sind geladen, KARTE/LERNPFAD_* sind global. Aufruf: start(). */

function start() {
  const fehler = [];
  let anzahl = 0;
  const meld = (key, detail) => fehler.push({ key, detail });

  /* ---------- Voraussetzungen global prüfen ---------- */

  const stationVon = (nr) => LERNPFAD.stationVonNr(nr);

  /* Kein Kreis im gesamten Voraussetzungs-Graph (topologische Sortierung) */
  const alle = Object.keys(LERNPFAD_VORAUS).map(Number);
  const grad = new Map();
  const nach = new Map();
  alle.forEach((t) => {
    grad.set(t, (LERNPFAD_VORAUS[t] || []).length);
    (LERNPFAD_VORAUS[t] || []).forEach((v) => {
      if (!nach.has(v)) nach.set(v, []);
      nach.get(v).push(t);
    });
  });
  const wartend = alle.filter((t) => grad.get(t) === 0);
  const sortiert = [];
  while (wartend.length) {
    const t = wartend.pop();
    sortiert.push(t);
    (nach.get(t) || []).forEach((z) => {
      grad.set(z, grad.get(z) - 1);
      if (grad.get(z) === 0) wartend.push(z);
    });
  }
  anzahl++;
  if (sortiert.length !== alle.length) {
    const kreis = alle.filter((t) => !sortiert.includes(t));
    meld("Voraussetzungen", `Kreis im Voraussetzungs-Graph: ${kreis.join(", ")}`);
  }

  /* Voraussetzungen existieren und liegen nicht in einer späteren Station */
  for (const t of alle) {
    for (const v of LERNPFAD_VORAUS[t] || []) {
      anzahl++;
      if (!LP_TECHNIKEN[v]) meld("Voraussetzungen", `Technik ${t} braucht ${v} — gibt es nicht`);
      const sv = stationVon(v), st = stationVon(t);
      if (sv >= 0 && st >= 0 && sv > st) {
        meld("Voraussetzungen", `Technik ${t} (Station ${st + 1}) braucht ${v} aus der späteren Station ${sv + 1}`);
      }
    }
  }

  /* ---------- S0: Pfeile je Station, aus den Daten gezählt ----------
     Pfeile einer Station = Zahl der Voraussetzungen mit beiden Enden in
     derselben Station (AUFTRAG S0.8). Nicht hart kodiert: aus LERNPFAD
     gezählt, gegen die AUFTRAG-Werte geprüft — Abweichung = Meldung. */
  const s0Soll = [9, 14, 13, 7, 19, 25, 25, 18, 7, 9, 24, 18]; /* AUFTRAG S0: Stationen 1-12 */
  const s0Pfeile = LERNPFAD_STATIONEN.map((st, i) =>
    st.tech.reduce((s, t) => s + (LERNPFAD_VORAUS[t] || []).filter((v) => stationVon(v) === i).length, 0));
  anzahl++;
  if (s0Pfeile.length !== s0Soll.length + 4 ||
      s0Pfeile.slice(0, s0Soll.length).join(",") !== s0Soll.join(",")) {
    meld("S0 Daten", `Pfeile je Station aus Daten: ${s0Pfeile.join(", ")} — AUFTRAG sagt (St. 1-12): ${s0Soll.join(", ")}`);
  }
  /* Station 13 (S2, kein AUFTRAG-Wert): zweite Zählung direkt über
     VORAUS 206-220 — prüft, dass die Stationsliste die richtigen
     Techniken enthält (stationVon-Konsistenz). */
  anzahl++;
  let s13Direkt = 0;
  for (let n = 206; n <= 220; n++) for (const v of LERNPFAD_VORAUS[n] || []) if (stationVon(v) === 12) s13Direkt++;
  if (s0Pfeile[12] !== s13Direkt) {
    meld("S0 Daten", `Station 13: Pfeile ${s0Pfeile[12]} über Stationsliste, ${s13Direkt} direkt über VORAUS 206-220 — widersprüchlich`);
  }
  /* Station 14 (k12): gleiche zweite Zählung direkt über VORAUS 221-238. */
  anzahl++;
  let s14Direkt = 0;
  for (let n = 221; n <= 238; n++) for (const v of LERNPFAD_VORAUS[n] || []) if (stationVon(v) === 13) s14Direkt++;
  if (s0Pfeile[13] !== s14Direkt) {
    meld("S0 Daten", `Station 14: Pfeile ${s0Pfeile[13]} über Stationsliste, ${s14Direkt} direkt über VORAUS 221-238 — widersprüchlich`);
  }
  /* Station 15 (k13): gleiche zweite Zählung direkt über VORAUS 239-258. */
  anzahl++;
  let s15Direkt = 0;
  for (let n = 239; n <= 258; n++) for (const v of LERNPFAD_VORAUS[n] || []) if (stationVon(v) === 14) s15Direkt++;
  if (s0Pfeile[14] !== s15Direkt) {
    meld("S0 Daten", `Station 15: Pfeile ${s0Pfeile[14]} über Stationsliste, ${s15Direkt} direkt über VORAUS 239-258 — widersprüchlich`);
  }
  /* Station 16 (k14): gleiche zweite Zählung direkt über VORAUS 259-282. */
  anzahl++;
  let s16Direkt = 0;
  for (let n = 259; n <= 282; n++) for (const v of LERNPFAD_VORAUS[n] || []) if (stationVon(v) === 15) s16Direkt++;
  if (s0Pfeile[15] !== s16Direkt) {
    meld("S0 Daten", `Station 16: Pfeile ${s0Pfeile[15]} über Stationsliste, ${s16Direkt} direkt über VORAUS 259-282 — widersprüchlich`);
  }

  /* ---------- KARTE vorhanden ---------- */

  anzahl++;
  const brauchtFunktionen = ["zustand", "ebenen", "stationHtml", "zeichnen", "ketteHtml", "uebersichtHtml"];
  const fehlend = typeof KARTE === "undefined" ? brauchtFunktionen
    : brauchtFunktionen.filter((f) => typeof KARTE[f] !== "function");
  if (fehlend.length) {
    meld("KARTE", `fehlende Funktionen: ${fehlend.join(", ")}`);
    return { anzahl, fehler };   /* ohne KARTE ist der Rest nicht prüfbar */
  }

  /* ---------- Ebenen je Station (reine Funktion) ---------- */

  let summeKanten = 0;
  let summeAussen = 0;
  LERNPFAD_STATIONEN.forEach((station, idx) => {
    const ebenen = KARTE.ebenen(idx);
    anzahl += 3;

    if (!Array.isArray(ebenen) || ebenen.some((e) => !Array.isArray(e))) {
      meld(`Station ${idx + 1}`, `ebenen() liefert kein Array von Arrays`);
      return;
    }
    const ebeneVon = new Map();
    ebenen.forEach((ebene, e) => ebene.forEach((nr) => ebeneVon.set(nr, e)));
    const flat = [...ebeneVon.keys()];
    const soll = station.tech;

    /* jede Station-Technik genau einmal */
    const doppelt = flat.filter((nr, i) => flat.indexOf(nr) !== i);
    const fehlt = soll.filter((nr) => !ebeneVon.has(nr));
    const zuviel = flat.filter((nr) => !soll.includes(nr));
    if (doppelt.length) meld(`Station ${idx + 1}`, `doppelt in den Ebenen: ${doppelt.join(", ")}`);
    if (fehlt.length) meld(`Station ${idx + 1}`, `fehlt in den Ebenen: ${fehlt.join(", ")}`);
    if (zuviel.length) meld(`Station ${idx + 1}`, `zu viel in den Ebenen: ${zuviel.join(", ")}`);

    /* Ebene = längster Weg von einer Technik ohne Voraussetzung hier */
    for (const [nr, e] of ebeneVon) {
      const innen = (LERNPFAD_VORAUS[nr] || []).filter((v) => stationVon(v) === idx);
      const sollEbene = innen.length ? 1 + Math.max(...innen.map((v) => ebeneVon.get(v))) : 0;
      if (ebeneVon.get(nr) !== sollEbene) {
        meld(`Station ${idx + 1}`, `Technik ${nr}: Ebene ${e}, längster Weg wäre ${sollEbene}`);
      }
    }

    /* Pfeile nur nach unten (damit kein Kreis) + Kanten/Hinweise zählen */
    const html = KARTE.stationHtml(idx);
    /* das Kästchen einer Technik: vom <button vor data-tech bis </button> */
    const boxVon = (nr) => {
      const at = html.indexOf(`data-tech="${nr}"`);
      if (at < 0) return "";
      const start = html.lastIndexOf("<button", at);
      const ende = html.indexOf("</button>", at);
      return start >= 0 && ende > at ? html.slice(start, ende + 9) : "";
    };
    for (const t of soll) {
      const box = boxVon(t);
      for (const v of LERNPFAD_VORAUS[t] || []) {
        if (stationVon(v) === idx) {
          summeKanten++;
          if (!(ebeneVon.get(t) > ebeneVon.get(v))) {
            meld(`Station ${idx + 1}`, `Kante ${v} → ${t} geht nicht nach unten (Ebene ${ebeneVon.get(v)} → ${ebeneVon.get(t)})`);
          }
          /* Q1: innere Kanten zeichnet zeichnen() als Pfeil oder dynamischen
             Hinweis — im STATISCHEN HTML dürfen sie nicht schon stehen */
          if (box.includes(`braucht Nr. ${v}`)) {
            meld(`Station ${idx + 1}`, `Kante ${v} → ${t} steht schon statisch im Kästchen (doppelt mit Pfeil/Hinweis)`);
          }
        } else {
          summeAussen++;
          /* S0-Wortlaut (AUFTRAG S0.2): erste Zeile „braucht Nr. v
             (Station s)", weitere „braucht auch Nr. v (Station s)" —
             genau eine Zeile je Queraussetzer. (?!\d) verhindert
             Doppelzählung bei Präfix-Nummern (8 in 86). */
          const wieOft = (box.match(
            new RegExp(`braucht (auch )?Nr\\. ${v}(?!\\d)`, "g")) || []).length;
          if (wieOft !== 1) {
            meld(`Station ${idx + 1}`, `Hinweis „braucht (auch) Nr. ${v}" im Kästchen von Technik ${t}: ${wieOft}-fach statt genau 1`);
          }
        }
      }
    }
    /* S0 (AUFTRAG S0.2/0.7, statisch): eine Spalte (keine Gassen), je
       Voraussetzung in derselben Station ein Pfeil, „braucht Nr. …" nur
       für Queraussetzer, mit Station in Klammern. */
    if (html.includes("k-gasse")) {
      meld(`Station ${idx + 1}`, "S0: Gassen-Code (k-gasse) noch da — eine Spalte mit Pfeil-Spuren links fehlt");
    }
    for (const t of soll) {
      const box = boxVon(t);
      const innen = (LERNPFAD_VORAUS[t] || []).filter((v) => stationVon(v) === idx);
      const quer = (LERNPFAD_VORAUS[t] || []).filter((v) => stationVon(v) !== idx);
      for (const v of innen) {
        anzahl++;
        if (box.includes(`braucht Nr. ${v}`)) {
          meld(`Station ${idx + 1}`, `S0: Voraussetzung ${v} aus derselben Station steht als Text im Kästchen von ${t} — soll Pfeil sein`);
        }
      }
      anzahl++;
      for (const v of quer) {
        anzahl++;
        const stq = stationVon(v);
        if (stq < 0) continue;
        if (!box.includes(`Nr. ${v} (Station ${stq + 1})`)) {
          meld(`Station ${idx + 1}`, `S0: Queraussetzer fehlt im Kästchen von ${t}: „Nr. ${v} (Station ${stq + 1})"`);
        }
      }
    }
    if (!html.includes(`data-station="${idx}"`)) meld(`Station ${idx + 1}`, `stationHtml ohne data-station="${idx}"`);
    for (const nr of soll) {
      if (!html.includes(`data-tech="${nr}"`)) meld(`Station ${idx + 1}`, `stationHtml ohne Kästchen für Technik ${nr}`);
    }
  });

  anzahl++;
  /* Jede Voraussetzung genau einmal: Summe der Kanten und Hinweise über
     alle Stationen muss die Gesamtzahl der Voraussetzungen sein. */
  const gesamtVoraus = alle.reduce((s, t) => s + (LERNPFAD_VORAUS[t] || []).length, 0);
  if (summeKanten + summeAussen !== gesamtVoraus) {
    meld("Kanten", `${summeKanten} Pfeile + ${summeAussen} Hinweise, aber ${gesamtVoraus} Voraussetzungen`);
  }

  /* ---------- Kette (Punkt 4: Voraussetzungen → Technik → danach) ---------- */

  /* eine Technik mit zwei Voraussetzungen, eine ohne, eine mit Nachfolgern */
  const probe = [6, 1, 2].filter((nr) => LP_TECHNIKEN[nr]);
  for (const nr of probe) {
    anzahl++;
    const html = KARTE.ketteHtml(nr);
    if (!html.includes("du bist hier")) meld(`Kette ${nr}`, `ohne „du bist hier"`);
    /* Q1.5: Kästchen sind buttons (Tastatur) */
    const kastenAnzahl = (html.match(/class="kette-kasten/g) || []).length;
    const buttonAnzahl = (html.match(/<button type="button" class="kette-kasten/g) || []).length;
    if (kastenAnzahl > 0 && buttonAnzahl !== kastenAnzahl) {
      meld(`Kette ${nr}`, `${buttonAnzahl}/${kastenAnzahl} Kästchen sind button`);
    }
    /* Q1.5: ohne Nachfolger entfallen Pfeil und „kommt später" */
    const nachfolger = alle.filter((t) => (LERNPFAD_VORAUS[t] || []).includes(nr));
    if (!nachfolger.length && html.includes("kommt später")) {
      meld(`Kette ${nr}`, `„kommt später" ohne Nachfolger (soll entfallen)`);
    }
    for (const v of LERNPFAD_VORAUS[nr] || []) {
      if (!html.includes(`data-tech="${v}"`)) meld(`Kette ${nr}`, `Voraussetzung ${v} fehlt im Diagramm`);
    }
    for (const t of nachfolger) {
      if (!html.includes(`data-tech="${t}"`)) meld(`Kette ${nr}`, `Nachfolger ${t} fehlt im Diagramm`);
    }
  }

  /* Zustand: Zeichen und Text gehören zusammen */
  for (const nr of [1, 6, 34, 113]) {
    if (!LP_TECHNIKEN[nr]) continue;
    anzahl++;
    const z = KARTE.zustand(nr);
    const paar = { beherrscht: "✓", offen: "○", gesperrt: "🔒" };
    if (!z || paar[z.klasse] !== z.zeichen || !z.text) {
      meld("zustand", `Technik ${nr}: ${JSON.stringify(z)} — Zeichen passt nicht zur Klasse`);
    }
  }

  /* ---------- Übersicht (Punkt 6) ---------- */

  anzahl += 2;
  const ueb = KARTE.uebersichtHtml(2);
  const kasten = (ueb.match(/u-kasten/g) || []).length;
  if (kasten !== LERNPFAD_STATIONEN.length) {
    meld("Übersicht", `${kasten} Stationen statt ${LERNPFAD_STATIONEN.length}`);
  }
  if (!ueb.includes("u-aktuell")) meld("Übersicht", `aktuelle Station (2) nicht markiert`);

  return { anzahl, fehler, s0Pfeile };
}

/* ---------- Lauf-Modus (S0): node tools/test-karte.js ----------
   Nur für den Tester-Teilauftrag: dieselben Shims wie tools/test.js,
   dann start() im Hauptkontext. Ersetzt tools/test.js NICHT. */
if (require.main === module) {
  const fs = require("fs");
  const path = require("path");
  const vm = require("vm");
  const ROOT = path.resolve(__dirname, "..");
  const phantome = { insertBefore(c) { return c; }, appendChild(c) { return c; }, contains() { return false; } };
  function elementStub() {
    return {
      hidden: false, textContent: "", innerHTML: "", value: "", className: "", dataset: {}, style: {},
      classList: {
        _s: new Set(),
        add(...x) { x.forEach((c) => this._s.add(c)); },
        remove(...x) { x.forEach((c) => this._s.delete(c)); },
        toggle(c, f) { if (f === undefined ? this._s.has(c) : !f) this._s.delete(c); else this._s.add(c); },
        contains(c) { return this._s.has(c); },
      },
      addEventListener() {}, removeEventListener() {}, appendChild(c) { return c; },
      removeChild() {}, insertBefore(c) { return c; }, after() {}, before() {},
      append() {}, prepend() {}, replaceWith() {}, insertAdjacentHTML() {},
      insertAdjacentElement(p, el) { return el; }, closest() { return null; }, contains() { return false; },
      get parentElement() { return phantome; }, children: [], setAttribute() {},
      getAttribute() { return null; }, removeAttribute() {}, querySelectorAll() { return []; },
      querySelector() { return null; }, focus() {}, click() {},
    };
  }
  const elCache = new Map();
  globalThis.document = {
    documentElement: elementStub(), body: elementStub(), head: elementStub(),
    getElementById(id) { if (!elCache.has(id)) elCache.set(id, elementStub()); return elCache.get(id); },
    querySelector() { return null; }, querySelectorAll() { return []; },
    createElement() { return elementStub(); }, createTextNode() { return { textContent: "" }; },
    addEventListener() {}, removeEventListener() {},
  };
  globalThis.localStorage = {
    _m: new Map(),
    getItem(k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; },
    setItem(k, v) { this._m.set(String(k), String(v)); },
    removeItem(k) { this._m.delete(String(k)); },
    clear() { this._m.clear(); },
    key(i) { return [...this._m.keys()][i] ?? null; }, get length() { return this._m.size; },
  };
  globalThis.alert = () => {}; globalThis.confirm = () => true;
  if (!globalThis.navigator) globalThis.navigator = { onLine: true, userAgent: "node-test", language: "de" };
  if (!globalThis.location) globalThis.location = { protocol: "http:", host: "localhost", hostname: "localhost", origin: "http://localhost", href: "http://localhost/", search: "", hash: "" };
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  for (const src of srcs) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, src), "utf8"), { filename: src });
  }
  const rep = start();
  rep.fehler.forEach((x) => console.log(`  [Karten] ${x.key}: ${x.detail}`));
  console.log(`Karten-Tests (karte.js): ${rep.anzahl} — FEHLER: ${rep.fehler.length}`);
  console.log(`S0 Pfeile je Station (aus Daten gezählt): ${(rep.s0Pfeile || []).join(", ")}`);
  process.exitCode = rep.fehler.length ? 1 : 0;
}

module.exports = { start };
