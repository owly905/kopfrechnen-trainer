"use strict";

/* Einstellungen (localStorage) + Fortschritts-Statistik:
   gleitender Erfolgsanteil (EMA) pro Aufgabentyp, Klassifikation
   neu/schwach/ok/sicher, Stufenwahl, Tages-Serie, Export/Import. */

const EINST = Object.assign(
  {
    erklaerung: "ausführlich",   /* "kurz" | "ausführlich" */
    anzahl: 8,                   /* Aufgaben pro Runde: 8 | 10 | 12 */
    adaptiv: true,               /* Schwierigkeit automatisch */
    stufe: 2,                    /* feste Stufe, wenn adaptiv aus: 1|2|3 */
    nurDrei: false,              /* Krypto-Runde: nur ★★★-Techniken */
  },
  JSON.parse(localStorage.getItem("kr.settings") || "{}")
);

function einstellungenSpeichern() {
  localStorage.setItem("kr.settings", JSON.stringify(EINST));
}

const STATS = (() => {
  const KEY = "kr.stats";
  let daten = { t: {}, serie: { letzter: "", anzahl: 0 }, heute: 0, gesamt: 0 };
  try { Object.assign(daten, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* neu anfangen */ }

  /* Befund A.7: lokales Datum statt toISOString() (UTC) verwenden */
  function lokalDatum(d) {
    const x = d || new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  }

  function speichern() { localStorage.setItem(KEY, JSON.stringify(daten)); }

  function eintrag(k) {
    return daten.t[k] || (daten.t[k] = { n: 0, r: 0, ema: null, zeiten: [], letzte: null });
  }

  /* Tageswechsel nachtragen: „heute" auf 0 setzen, wenn seit der letzten
     Aufgabe der Tag gewechselt hat. Die Serie darf hier NICHT steigen —
     erst mit der ersten gelösten Aufgabe des Tages (Befund A.7). */
  function tagPruefen() {
    if (daten.serie.letzter !== lokalDatum()) daten.heute = 0;
  }

  function aktualisieren(k, ok, zeitSek) {
    /* Befund A.7: Tageswechsel VOR dem Hochzählen prüfen, sonst geht die
       erste Aufgabe des Tages verloren. Mit ihr steigt die Serie. */
    const heute = lokalDatum();
    if (daten.serie.letzter !== heute) {
      const gestern = lokalDatum(new Date(Date.now() - 864e5));
      daten.serie.anzahl = daten.serie.letzter === gestern ? daten.serie.anzahl + 1 : 1;
      daten.serie.letzter = heute;
      daten.heute = 0;
    }
    const e = eintrag(k);
    e.n++;
    if (ok) e.r++;
    /* EMA: letzte Antworten zählen stärker (α = 0,25) */
    e.ema = e.ema === null ? (ok ? 1 : 0) : e.ema + 0.25 * ((ok ? 1 : 0) - e.ema);
    if (zeitSek != null) {
      e.zeiten.push(Math.round(zeitSek * 10) / 10);
      if (e.zeiten.length > 10) e.zeiten.shift();
    }
    e.letzte = heute;
    daten.gesamt = (daten.gesamt || 0) + 1;
    daten.heute = (daten.heute || 0) + 1;
    speichern();
  }

  function klassifikation(k) {
    const e = daten.t[k];
    if (!e || e.n === 0) return "neu";
    if (e.ema < 0.7) return "schwach";
    if (e.ema < 0.9 || e.n < 10) return "ok";
    return "sicher";
  }

  /* Stufe 1 leicht / 2 normal / 3 schwer – adaptiv nach Beherrschung */
  function stufe(k) {
    if (!EINST.adaptiv) return EINST.stufe;
    switch (klassifikation(k)) {
      case "schwach": return 1;
      case "sicher": return 3;
      default: return 2;
    }
  }

  /* Auswahlgewicht: Schwächen öfter (× Faktor), mal Prioritäts-Basis */
  function gewicht(k, basis) {
    switch (klassifikation(k)) {
      case "schwach": return (basis || 1) * 3;
      case "ok": return (basis || 1) * 1.5;
      case "sicher": return (basis || 1) * 0.5;
      default: return basis || 1;    /* neu */
    }
  }

  function beherrschung(k) {
    const e = daten.t[k];
    return e && e.n > 0 ? e.ema : null;
  }

  function exportieren() { return JSON.stringify(daten); }

  function importieren(json) {
    const neu = JSON.parse(json);
    if (!neu || typeof neu !== "object" || !neu.t) throw new Error("kein gültiger Export");
    /* Befund A.7: fehlende Felder mit Standardwerten auffüllen */
    Object.keys(neu.t).forEach((k) => {
      const e = neu.t[k];
      e.n = Number(e.n) || 0;
      e.r = Number(e.r) || 0;
      e.ema = typeof e.ema === "number" ? e.ema : null;
      e.zeiten = Array.isArray(e.zeiten) ? e.zeiten : [];
      e.letzte = typeof e.letzte === "string" ? e.letzte : null;
    });
    /* Nacharbeit 1: Quelle ist neu.serie.letzter — die zwei Zugriffe auf
       "letzte" lasen undefined, wodurch nach jedem Import das Serien-Datum
       leer war und die nächste Aufgabe die Serie auf 1 zurücksetzte. */
    neu.serie = {
      letzter: neu.serie && typeof neu.serie.letzter === "string" ? neu.serie.letzter : "",
      anzahl: (neu.serie && Number(neu.serie.anzahl)) || 0,
    };
    neu.heute = Number(neu.heute) || 0;
    neu.gesamt = Number(neu.gesamt) || 0;
    daten = neu;
    speichern();
    /* Nacharbeit 1: Tageswechsel nachtragen — bei einem Export von gestern
       muss "heute" sofort 0 zeigen, nicht erst nach der ersten Aufgabe. */
    tagPruefen();
  }

  function zuruecksetzen() {
    daten = { t: {}, serie: { letzter: "", anzahl: 0 }, heute: 0, gesamt: 0 };
    speichern();
  }

  tagPruefen();   /* App-Start: Tageswechsel nachtragen (nur „heute" zurücksetzen) */

  return {
    get daten() { return daten; },   /* Befund A.7: immer das aktuelle Objekt */
    aktualisieren, klassifikation, stufe, gewicht, beherrschung,
    exportieren, importieren, zuruecksetzen,
  };
})();
