/* runde.js (Paket M2/M4): reine Regeln einer Runde — ohne DOM und ohne
   localStorage-Zugriff. app.js reicht die Daten durch; hier liegen die
   Regeln, die der Tester (tools/test-runde.js) ohne Browser prüfen kann.
   Paket M2: Meldungs-Verwaltung (Aufgabe melden).
   Paket M4 kommt hier dazu: Auswahl der Wiederholungen. */

(function () {
  "use strict";

  /* ---------- Aufgabe melden (M2) ---------- */

  const MELDE_GRUENDE = [
    "Rechnung falsch", "Erklärung unklar", "zu leicht", "zu schwer", "Darstellung",
  ];

  /* Höchstzahl; ältere Meldungen fallen weg. */
  const MELDE_MAX = 200;

  /* Kaputter oder fehlender Speicher ergibt immer ein Array. Eine Meldung
     muss mindestens frage als Text haben — alles andere bleibt im Objekt,
     meldeAbsatz hat für fehlende Felder eigene Ausweichwerte. */
  function meldeLaden(roh) {
    if (!Array.isArray(roh)) return [];
    return roh.filter((m) => m && typeof m === "object" && typeof m.frage === "string");
  }

  /* Rein: neue Liste, die Meldung vorne, höchstens MELDE_MAX Einträge
     (die ältesten — am Ende der Liste — fallen weg). */
  function meldeSpeichern(liste, meldung) {
    const neu = [meldung, ...(Array.isArray(liste) ? liste : [])];
    neu.length = Math.min(neu.length, MELDE_MAX);
    return neu;
  }

  /* ISO-Zeitstempel kurz und deutsch: „30.12.2026, 14:31". Ohne Intl, damit
     dieselbe Form in jedem Browser entsteht. Ungültige Eingabe bleibt roh. */
  function datumKurz(iso) {
    if (iso == null || iso === "") return "?";   /* kein Datum — nicht 1970 zeigen */
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    const z = (x) => String(x).padStart(2, "0");
    return z(d.getDate()) + "." + z(d.getMonth() + 1) + "." + d.getFullYear() +
      ", " + z(d.getHours()) + ":" + z(d.getMinutes());
  }

  /* Ein Absatz je Meldung — der Kopier-Text (Optionen). Rein: enthält die
     Texte UNVERÄNDERT (maskieren ist Sache der HTML-Anzeige). Kopf-Zeilen
     (Gemeldet, Technik) stehen immer; Wert-Zeilen ohne Inhalt bleiben weg. */
  function meldeAbsatz(m) {
    if (!m || typeof m !== "object") return "";
    const zeilen = [
      "Gemeldet: " + datumKurz(m.datum) + " · Version " + (m.version == null ? "?" : m.version),
      (m.technikNr != null ? "Technik " + m.technikNr : "Technik") +
        (m.technikTitel ? " · " + m.technikTitel : "") +
        (m.stufe != null ? " · Stufe " + m.stufe : ""),
    ];
    if (m.frage) zeilen.push("Frage: " + m.frage);
    if (m.richtig) zeilen.push("Richtig wäre: " + m.richtig);
    if (m.eingabe) zeilen.push("Eingabe: " + m.eingabe);
    if (m.weg) zeilen.push("Weg: " + m.weg);
    const gruende = Array.isArray(m.auswahl) ? m.auswahl.filter(Boolean).join(", ") : "";
    if (gruende) zeilen.push("Gründe: " + gruende);
    const notiz = typeof m.notiz === "string" ? m.notiz : "";
    if (notiz) zeilen.push("Notiz: " + notiz);
    return zeilen.join("\n");
  }

  /* Alle Meldungen als Text, eine Meldung je Absatz (Leerzeile dazwischen). */
  function meldeGesamtText(liste) {
    return (Array.isArray(liste) ? liste : [])
      .map((m) => meldeAbsatz(m))
      .filter((t) => t !== "")
      .join("\n\n");
  }

  const RUNDE = {
    MELDE_GRUENDE, MELDE_MAX,
    meldeLaden, meldeSpeichern, meldeAbsatz, meldeGesamtText, datumKurz,
  };

  globalThis.RUNDE = RUNDE;
  if (typeof module !== "undefined" && module.exports) module.exports = RUNDE;
})();
