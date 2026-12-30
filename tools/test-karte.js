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
          const nennung = `braucht Nr. ${v}`;
          const wieOft = box.split(nennung).length - 1;
          if (wieOft !== 1) {
            meld(`Station ${idx + 1}`, `Hinweis „${nennung}" im Kästchen von Technik ${t}: ${wieOft}-fach statt genau 1`);
          }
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

  return { anzahl, fehler };
}

module.exports = { start };
