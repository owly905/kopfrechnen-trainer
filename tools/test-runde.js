"use strict";

/* Runden-Tests fuer runde.js (Paket M2/M4).
   Nur Node: tools/test.js bindet diese Datei ein; test.html laedt sie
   bewusst NICHT (runde.js selbst ist vom localStorage unabhaengig, die
   Tests hier sind reine Funktionspruefungen).

   Vertrag: start(ROOT) -> { fehler: [], anzahl: n } wie test-stats.js.

   Paket M2 geprueft (AUFTRAG-Szenarien):
   - Meldung mit <b> und Zeilenumbruch bleibt im Kopier-Text wortgetreu
     (Maskieren ist Sache der HTML-Anzeige in app.js).
   - 201 Meldungen: hoechstens 200 bleiben, die aeltesten fallen weg.
   - kaputter Speicher: meldeLaden ergibt immer ein brauchbares Array. */

const path = require("path");
const fs = require("fs");

function start(ROOT) {
  const RUNDE = require(path.join(ROOT, "runde.js"));
  const fehler = [];
  let anzahl = 0;

  function gleich(soll, got, was) {
    anzahl++;
    if (soll !== got) fehler.push(`[Meldung] ${was} — erwartet ${JSON.stringify(soll)}, gefunden ${JSON.stringify(got)}`);
  }

  function wahr(ok, was) {
    anzahl++;
    if (!ok) fehler.push(`[Meldung] ${was}`);
  }

  /* Auswahl-Möglichkeiten: genau die fünf Gründe, nie leer */
  anzahl++;
  if (!Array.isArray(RUNDE.MELDE_GRUENDE) || RUNDE.MELDE_GRUENDE.length !== 5) {
    fehler.push(`[Meldung] MELDE_GRUENDE — erwartet 5 Gründe, gefunden ${RUNDE.MELDE_GRUENDE && RUNDE.MELDE_GRUENDE.length}`);
  }
  wahr(RUNDE.MELDE_GRUENDE.every((g) => typeof g === "string" && g), "MELDE_GRUENDE — jeder Grund ein nichtleerer Text");

  /* Kaputter Speicher */
  gleich(0, RUNDE.meldeLaden(null).length, "meldeLaden(null)");
  gleich(0, RUNDE.meldeLaden(undefined).length, "meldeLaden(undefined)");
  gleich(0, RUNDE.meldeLaden("kein json").length, "meldeLaden(String)");
  gleich(0, RUNDE.meldeLaden({ frage: "x" }).length, "meldeLaden(Objekt)");
  gleich(0, RUNDE.meldeLaden([42, null, [], { }]).length, "meldeLaden(unbrauchbare Eintraege)");
  gleich(1, RUNDE.meldeLaden([{ frage: "2+2?" }, 42]).length, "meldeLaden(nimmt brauchbare Eintraege)");

  /* 201 Meldungen: die neueste bleibt vorne, die älteste fällt weg */
  const alte = [];
  for (let i = 0; i < 200; i++) alte.push({ frage: "alt " + i });
  const neu = { frage: "neu" };
  const gespeichert = RUNDE.meldeSpeichern(alte, neu);
  gleich(200, gespeichert.length, "meldeSpeichern — max 200");
  gleich("neu", gespeichert[0] && gespeichert[0].frage, "meldeSpeichern — neue Meldung vorne");
  gleich("alt 0", gespeichert[1] && gespeichert[1].frage, "meldeSpeichern — ältere bleiben");
  gleich("alt 198", gespeichert[199] && gespeichert[199].frage, "meldeSpeichern — vorletzte bleibt am Ende");
  wahr(!gespeichert.some((x) => x.frage === "alt 199"), "meldeSpeichern — älteste (alt 199) fällt weg");
  gleich(1, RUNDE.meldeSpeichern(null, neu).length, "meldeSpeichern — ohne bestehende Liste");

  /* Vollständige Meldung: alle zehn Felder im Absatz */
  const m = {
    datum: "2026-12-30T14:31:00",
    version: "6",
    technikNr: 183,
    technikTitel: "Bitmasken anwenden",
    stufe: 2,
    frage: "1100 AND 1011 — was bleibt?",
    richtig: "1000",
    eingabe: "1010",
    weg: "untere 3 Bits durchlassen",
    auswahl: ["Rechnung falsch", "Darstellung"],
    notiz: "Bit 1 fehlt im Ergebnis",
  };
  const absatz = RUNDE.meldeAbsatz(m);
  wahr(absatz.includes("Gemeldet: 30.12.2026, 14:31"), "meldeAbsatz — Datum deutsch kurz");
  wahr(absatz.includes("Version 6"), "meldeAbsatz — App-Version");
  wahr(absatz.includes("Technik 183 · Bitmasken anwenden · Stufe 2"), "meldeAbsatz — Technik, Titel, Stufe");
  wahr(absatz.includes("Frage: 1100 AND 1011 — was bleibt?"), "meldeAbsatz — Frage");
  wahr(absatz.includes("Richtig wäre: 1000"), "meldeAbsatz — richtige Antwort");
  wahr(absatz.includes("Eingabe: 1010"), "meldeAbsatz — eigene Eingabe");
  wahr(absatz.includes("Weg: untere 3 Bits durchlassen"), "meldeAbsatz — kurzer Weg");
  wahr(absatz.includes("Gründe: Rechnung falsch, Darstellung"), "meldeAbsatz — Auswahl");
  wahr(absatz.includes("Notiz: Bit 1 fehlt im Ergebnis"), "meldeAbsatz — Notiz");
  wahr(!absatz.includes("undefined"), "meldeAbsatz — kein 'undefined' im Text");

  /* Notiz mit <b> und Zeilenumbruch: der Kopier-Text bleibt wortgetreu */
  const mHtml = { datum: "2026-12-30T14:31:00", version: "6", frage: "x < y?", notiz: "erste Zeile\n<b>fett</b> & so" };
  const absatzHtml = RUNDE.meldeAbsatz(mHtml);
  wahr(absatzHtml.includes("Notiz: erste Zeile\n<b>fett</b> & so"), "meldeAbsatz — Notiz wortgetreu (<b>, &, Umbruch)");

  /* Fehlende Felder: keine Abstürze, keine Zeilen-Reste */
  const leer = RUNDE.meldeAbsatz({ frage: "" });
  wahr(!leer.includes("Weg:"), "meldeAbsatz — ohne Weg keine Weg-Zeile");
  wahr(!leer.includes("Gründe:"), "meldeAbsatz — ohne Auswahl keine Gründe-Zeile");
  wahr(!leer.includes("Notiz:"), "meldeAbsatz — ohne Notiz keine Notiz-Zeile");
  gleich("", RUNDE.meldeAbsatz(null), "meldeAbsatz(null) — leer statt Absturz");
  gleich("", RUNDE.meldeAbsatz(42), "meldeAbsatz(Zahl) — leer statt Absturz");

  /* Gesamttext: eine Meldung je Absatz (Leerzeile dazwischen). Eine
     Meldung hat immer Kopf-Zeilen (Gemeldet, Technik) — unbrauchbare
     Einträge (null) fallen als leerer Absatz raus. */
  const gesamt = RUNDE.meldeGesamtText([{ frage: "eins" }, { frage: "zwei" }]);
  gleich(2, gesamt.split("\n\n").length, "meldeGesamtText — eine Meldung je Absatz");
  wahr(gesamt.includes("Frage: eins") && gesamt.includes("Frage: zwei"), "meldeGesamtText — beide Meldungen im Text");
  wahr(!gesamt.includes("undefined"), "meldeGesamtText — kein 'undefined' im Text");
  gleich(1, RUNDE.meldeGesamtText([null, { frage: "eins" }]).split("\n\n").length, "meldeGesamtText — unbrauchbare Einträge raus");
  gleich("", RUNDE.meldeGesamtText(null), "meldeGesamtText(null) — leer statt Absturz");
  gleich(1, RUNDE.meldeGesamtText([{}]).split("\n\n").length, "meldeGesamtText — Kopf bleibt immer");
  wahr(!RUNDE.meldeAbsatz({ frage: "" }).includes("Frage:"), "meldeAbsatz — leere Frage ohne Frage-Zeile");
  wahr(!RUNDE.meldeAbsatz({ frage: "x" }).includes("Richtig wäre:"), "meldeAbsatz — ohne richtig keine Richtig-Zeile");

  /* datumKurz: gültige ISO lokal (ohne Z → in jeder Zone 14:31), kaputt bleibt roh */
  wahr(/^\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}$/.test(RUNDE.datumKurz("2026-12-30T14:31:00")),
    "datumKurz — Format TT.MM.JJJJ, hh:mm");
  gleich("kaputt", RUNDE.datumKurz("kaputt"), "datumKurz — unlesbar bleibt roh");
  gleich("?", RUNDE.datumKurz(null), "datumKurz(null) — ?");

  /* M3: Version in app.js und CACHE in sw.js müssen dieselbe Nummer haben —
     beide immer ZUSAMMEN erhöhen (siehe DOKU.md), sonst meldet die Anzeige
     eine Version, die der Offline-Cache gar nicht hält. */
  const appQuelle = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  const swQuelle = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const verMatch = /const APP_VERSION = "(\d+)"/.exec(appQuelle);
  const cacheMatch = /const CACHE = "kopfrechnen-v(\d+)"/.exec(swQuelle);
  wahr(!!verMatch, "app.js — APP_VERSION vorhanden");
  wahr(!!cacheMatch, "sw.js — CACHE vorhanden");
  if (verMatch && cacheMatch) {
    gleich(verMatch[1], cacheMatch[1], "APP_VERSION == CACHE-Version");
  }
  wahr(/version:\s*APP_VERSION/.test(appQuelle), "Meldungen tragen APP_VERSION");
  wahr(/"Version " \+ APP_VERSION/.test(appQuelle), "Versionsanzeige nutzt APP_VERSION");

  return { fehler, anzahl };
}

module.exports = { start };
