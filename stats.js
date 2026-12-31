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
    freiesUeben: false,          /* Lernpfad aus: alle Techniken frei */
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

  /* T2.9: die benannten Werte stehen an EINER Stelle — in
     schwierigkeit.js. Anzeige, Texte und Tests lesen sie von dort. */
  const W = SCHWIERIGKEIT.WERTE;

  /* Befund A.7: lokales Datum statt toISOString() (UTC) verwenden */
  function lokalDatum(d) {
    const x = d || new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  }

  function speichern() { localStorage.setItem(KEY, JSON.stringify(daten)); }

  function eintrag(k) {
    return daten.t[k] || (daten.t[k] = { n: 0, r: 0, ema: null, zeiten: [], letzte: null, stufe: 1, folge: 0, punkte: 0, maxStufe: 1, maxOkStufe: 0 });
  }

  /* T2.8 Migration: alte Einträge (Stufe 1–3, ohne maxStufe) übernehmen —
     alte Stufe 1 → 1, 2 → 4, 3 → 7. Einmal Beherrschtes (nach der alten
     Regel: 5 Aufgaben und EMA >= 75 %) bleibt beherrscht, deshalb
     maxOkStufe auf die nötige Stufe heben. Einmal Geschafftes bleibt
     geschafft (Lernpfad-Liste, unabhängig hiervon). */
  function normalisieren() {
    Object.keys(daten.t).forEach((k) => {
      const e = daten.t[k];
      if (e.maxStufe == null) {
        /* alter Stand (vor Paket T): Stufe 1–3 in die Feinstufen mappen */
        const alt = Number.isInteger(e.stufe) && e.stufe >= 1 && e.stufe <= 3 ? e.stufe : null;
        if (e.n === 0) e.stufe = 1;
        else if (alt != null) e.stufe = [1, 4, 7][alt - 1];
        else {
          const kl = klassifikation(k);
          e.stufe = kl === "sicher" ? 7 : kl === "schwach" ? 1 : 4;
        }
        const altBeherrscht = e.n >= W.aufgabenGeschafft && e.ema != null && e.ema >= W.erfolgGeschafft;
        e.maxStufe = e.stufe;
        e.maxOkStufe = altBeherrscht ? Math.max(e.stufe, W.stufeBeherrscht) : 0;
        e.punkte = 0;
      } else {
        e.stufe = Number.isInteger(e.stufe) && e.stufe >= 1 && e.stufe <= 9 ? e.stufe : 1;
        e.maxStufe = Number(e.maxStufe) || e.stufe;
        e.maxOkStufe = Number(e.maxOkStufe) || 0;
        e.punkte = Number(e.punkte) || 0;
      }
      /* T2.3: folge zählt jetzt nur noch Falsche in Folge */
      e.folge = Number.isInteger(e.folge) && e.folge >= 0 ? e.folge : 0;
    });
    /* TN4-Migration (einmal — Datenstand v4 in daten.v): Modus 1 zählt
       jetzt dieselben Punkte wie Modus 2 (samt Anzeige). Die Curriculum-
       Tricks (t…) hatten bisher keine geführte Stufe — erfasse
       aktualisierte nur k…-Keys, stufe() las live die Klassifikation.
       Die gespeicherte Stufe auf genau diesen Stand heben: schwach → 1,
       ok → 4, sicher → 7, nie geübt → 1; maxStufe/maxOkStufe wie bei der
       Umstellung in Modus 2 (T2.8) mitziehen. k…-Keys bleiben
       unangetastet — ihre Stufe wird seit T2 geführt. */
    if (daten.v !== 4) {
      Object.keys(daten.t).forEach((k) => {
        if (/^k\d\d:/.test(k)) return;
        const e = daten.t[k];
        const kl = klassifikation(k);
        e.stufe = e.n === 0 ? 1 : kl === "sicher" ? 7 : kl === "schwach" ? 1 : 4;
        e.maxStufe = Math.max(Number(e.maxStufe) || 1, e.stufe);
        const altBeherrscht = e.n >= W.aufgabenGeschafft && e.ema != null && e.ema >= W.erfolgGeschafft;
        if (altBeherrscht) {
          e.maxOkStufe = Math.max(Number(e.maxOkStufe) || 0, Math.max(e.stufe, W.stufeBeherrscht));
        }
      });
      daten.v = 4;
    }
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
    /* T2.2/T2.3: Richtige geben einen Punkt, Falsche nehmen einen (nie
       unter 0). Bei 8 Punkten eine Stufe höher, Punkte wieder bei 0;
       3 Falsche in Folge eine Stufe tiefer (nie unter 1), Punkte wieder
       bei 0. Keine Abkürzung für lange Serien. maxStufe/maxOkStufe
       merken sich, wie hoch die Technik je war (geschafft/beherrscht).
       TN4: dieselben Regeln in BEIDEN Modi — auch Curriculum-Tricks (t…). */
    if (EINST.adaptiv) {
      e.punkte = ok ? (e.punkte || 0) + 1 : Math.max(0, (e.punkte || 0) - 1);
      if (ok) e.maxOkStufe = Math.max(e.maxOkStufe || 0, e.stufe);
      e.folge = ok ? 0 : (e.folge || 0) + 1;
      if (e.punkte >= W.punkteAuf && e.stufe < 9) {
        e.stufe++;
        e.punkte = 0;
      } else if (e.folge >= W.falscheRunter && e.stufe > 1) {
        e.stufe--;
        e.punkte = 0;
        e.folge = 0;
      }
      e.maxStufe = Math.max(e.maxStufe || 1, e.stufe);
    }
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

  /* Feinstufen 1–9 (T1, TN4): alle Typen haben ihre Stufe gespeichert,
     neue starten auf 1 — in beiden Modi (TN4: auch Curriculum-Tricks
     t…, die bisher adaptiv nach Klassifikation zogen). Die
     Klassifikation steuert weiter Auswahlgewicht (gewicht) und
     Schwachstellen-Anzeige, nicht mehr die Stufe. Feste Stufe in den
     Einstellungen bleibt leicht/normal/schwer und heißt mittleres
     Drittel: 2/5/8 (T2.10). */
  function stufe(k) {
    if (!EINST.adaptiv) return [2, 5, 8][Math.min(3, Math.max(1, EINST.stufe)) - 1];
    const e = daten.t[k];
    return e && Number.isInteger(e.stufe) && e.stufe >= 1 && e.stufe <= 9 ? e.stufe : 1;
  }

  /* T2.4: Tage seit der letzten Aufgabe (null = nie geübt). Die
     Stufenwahl liest das, um nach langer Pause eine Stufe leichter zu
     ziehen — die Stufe selbst wird dadurch nicht geändert. */
  function tageSeit(k) {
    const e = daten.t[k];
    if (!e || typeof e.letzte !== "string" || !e.letzte) return null;
    const p = e.letzte.split("-").map(Number);
    if (p.length !== 3 || p.some((x) => !Number.isInteger(x))) return null;
    const dann = new Date(p[0], p[1] - 1, p[2]);
    return Math.floor((Date.now() - dann.getTime()) / 864e5);
  }

  /* T2.6 Beherrscht (grün): Erfolgswert ab 75 % UND eine Aufgabe auf
     Stufe 7 oder höher richtig. Wo eine Stufen-Sperre das verhindert
     (Technik mit niedrigerer Höchststufe), gilt die höchste erlaubte
     Stufe — die Aufgabe wurde ohnehin nur auf der gekappten Stufe
     gestellt, deshalb reicht die höchste erlaubte. */
  function beherrscht(k, nr) {
    const e = daten.t[k];
    if (!e || e.ema == null || e.ema < W.erfolgGeschafft) return false;
    let nötig = W.stufeBeherrscht;
    if (nr != null && typeof LERNPFAD !== "undefined" && LERNPFAD && LERNPFAD.stufeFuer) {
      nötig = Math.min(nötig, LERNPFAD.stufeFuer(nr, 9));
    }
    return (e.maxOkStufe || 0) >= nötig;
  }

  /* T2.6 Geschafft (schaltet frei): mindestens 5 Aufgaben, Erfolgswert
     ab 75 % UND Stufe 5 erreicht (bei Sperre: die höchste erlaubte). */
  function geschafft(k, nr) {
    const e = daten.t[k];
    if (!e || e.n < W.aufgabenGeschafft) return false;
    if (e.ema == null || e.ema < W.erfolgGeschafft) return false;
    let nötig = W.stufeGeschafft;
    if (nr != null && typeof LERNPFAD !== "undefined" && LERNPFAD && LERNPFAD.stufeFuer) {
      nötig = Math.min(nötig, LERNPFAD.stufeFuer(nr, 9));
    }
    return (e.maxStufe || 0) >= nötig;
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

  function exportieren() {
    /* Der Export enthält auch den Lernpfad-Zustand (kr.lernpfad). In
       vm-Kontexten ohne lernpfad.js (Statistik-Tests) entfällt das Feld. */
    const roh = Object.assign({}, daten);
    if (typeof LERNPFAD !== "undefined" && LERNPFAD && LERNPFAD.exportieren) {
      roh.lernpfad = LERNPFAD.exportieren();
    }
    return JSON.stringify(roh);
  }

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
      /* stufe/folge/punkte/maxStufe/maxOkStufe fehlen in alten Exporten —
         normalisieren() mappt alte Stufen 1–3 auf 1/4/7 (T2.8) und füllt
         die neuen Felder mit Standardwerten */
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
    const lp = neu.lernpfad;
    delete neu.lernpfad;
    daten = neu;
    normalisieren();
    speichern();
    /* Nacharbeit 1: Tageswechsel nachtragen — bei einem Export von gestern
       muss "heute" sofort 0 zeigen, nicht erst nach der ersten Aufgabe. */
    tagPruefen();
    /* Lernpfad mit übernehmen (neue Exporte). Alte Exporte ohne das Feld
       lassen den vorhandenen Lernpfad unangetastet. */
    if (lp && typeof LERNPFAD !== "undefined" && LERNPFAD && LERNPFAD.importieren) {
      LERNPFAD.importieren(lp);
    }
  }

  function zuruecksetzen() {
    /* TN4: frischer Datenstand gleich mit v4 — sonst würde die Migration
       beim nächsten Start die frisch geführten Stufen wieder aus der
       Klassifikation ableiten. */
    daten = { v: 4, t: {}, serie: { letzter: "", anzahl: 0 }, heute: 0, gesamt: 0 };
    speichern();
  }

  tagPruefen();   /* App-Start: Tageswechsel nachtragen (nur „heute" zurücksetzen) */
  normalisieren();   /* alte Einträge: stufe/folge ableiten */

  return {
    get daten() { return daten; },   /* Befund A.7: immer das aktuelle Objekt */
    aktualisieren, klassifikation, stufe, gewicht, beherrschung, beherrscht, geschafft, tageSeit,
    exportieren, importieren, zuruecksetzen,
  };
})();
