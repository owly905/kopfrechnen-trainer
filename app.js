"use strict";

/* Kopfrechnen-Trainer – Ablauflogik:
   zwei Modi (Curriculum / Krypto), Runden mit adaptiver Auswahl und
   Stufen, kontextabhängiges Tastenfeld, Feedback, Fortschritt, Lexikon,
   Einstellungen. Daten: tricks.js (Curriculum), krypto/*.js (Techniken). */

const byId = (id) => document.getElementById(id);

/* ---------- Paket L: Formel-Anzeige (KaTeX über formel.js) ----------
   Die Generatoren liefern weiter normalen Text; erst die Anzeige macht
   LaTeX daraus. Fehlt FORMEL oder KaTeX (alte Offline-Caches), erscheint
   der normale Text wie bisher — nie eine leere Anzeige, nie ein Fehler. */

function formelAktiv() {
  return typeof FORMEL !== "undefined" && !!FORMEL &&
    typeof FORMEL.html === "function";
}

/* Kleiner Cache für kurze Texte (Titel, Lösung …): das Lexikon baut über
   200 Summaries neu — ohne Cache würde jeder Tab-Besuch neu rechnen. */
const formelCache = new Map();

/* Reiner Text (Frage, Titel, Schritt, Weg, Lösung …) → HTML für
   innerHTML: Formelsegmente als KaTeX, Rest maskierter Text. */
function formelHtml(text, erzw) {
  const s = text == null ? "" : String(text);
  if (formelAktiv()) {
    try {
      /* erzw im Cache-Schlüssel: „R 3" ohne Erzwingung zerfällt (T[R ] F[3]),
         mit Erzwingung ist es eine Formel (\text{R}) — gleicher Text, anderes
         Ergebnis. */
      const schluessel = (erzw ? "1" : "") + s;
      let html = s.length <= 200 ? formelCache.get(schluessel) : null;
      if (html == null) html = FORMEL.html(s, erzw);
      if (typeof html === "string" && html) {
        const out = `<span class="formel">${html}</span>`;
        if (s.length <= 200) formelCache.set(schluessel, out);
        return out;
      }
    } catch (e) { /* Fallback unten */ }
  }
  return escapen(s);
}

/* Fertiges HTML (html-Felder: Erklärung, Lernkarte, Lexikon) in-place:
   geht nur durch Textknoten, lässt Tags wie <b> und Tabellen in Ruhe. */
function formelElement(el) {
  if (!el || typeof FORMEL === "undefined" || !FORMEL ||
      typeof FORMEL.element !== "function") return false;
  try {
    FORMEL.element(el);
    if (el.querySelector(".katex")) el.classList.add("hat-formeln");
    return true;
  } catch (e) { return false; }
}

function escapen(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---------- Zustand ---------- */
const state = {
  modus: 1,
  kat: localStorage.getItem("kr.kat") || "lernpfad",
  aufgaben: [],
  idx: 0,
  richtig: 0,
  eingabe: "",
  zeitStart: 0,
  protokoll: [],          /* {key, nr, titel, ok} je Aufgabe (nur Hauptteil) */
  einstufung: null,       /* Station-Index, solange „Kann ich schon?" läuft */
  letzteAntwort: "",      /* M2: angezeigte richtige Antwort der letzten Aufgabe */
  /* M4: Wiederholungs-Teil — falsch gelöste Techniken mit neuen Zahlen */
  wied: { aktiv: false, aufgaben: [], idx: 0, richtig: 0 },
};

/* M4: die Aufgabe, die gerade dran ist (Hauptteil oder Wiederholung) */
function aktuelleAufgabe() {
  return materialisiere(state.wied.aktiv
    ? state.wied.aufgaben[state.wied.idx]
    : state.aufgaben[state.idx]);
}

/* ---------- Bildschirme ---------- */
const screens = {
  home: byId("home"),
  practice: byId("practice"),
  summary: byId("summary"),
  progress: byId("progress"),
  lexikon: byId("lexikon"),
  einstellungen: byId("einstellungen"),
};

function zeige(name) {
  /* Einstufungstest abgebrochen (Reiter gewechselt)? Bereits vollständig
     bestandene Techniken übernehmen, dann normal weiterüben. */
  if (name !== "practice" && name !== "summary") {
    if (state.einstufung != null) einstufungUebernehmen();
    state.einstufung = null;
  }
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  const tab = name === "practice" || name === "summary" ? "home" : name;
  document.querySelectorAll("header button").forEach((b) =>
    b.setAttribute("aria-current", b.dataset.nav === tab ? "true" : "false")
  );
  if (name === "progress") renderFortschritt();
  if (name === "einstellungen") renderMeldungen();   /* Meldungen-Liste sitzt in den Optionen (Prüfer-Fund 3) */
  /* P3 Punkt 6: von einer Karte kommend merkt sich technikOeffnen den
     Stand — verlässt der Nutzer das Lexikon, ist er hinfällig. */
  if (name !== "lexikon" && lexikonZurueckStand != null) {
    lexikonZurueckStand = null;
    byId("lexikonZurueck").hidden = true;
  }
  /* M3 (Prüfer-Fund 2): der Hinweis bleibt nie über die Runde hinaus —
     erst verstecken, dann ggf. wieder zeigen (nur home/einstellungen). */
  byId("updateHinweis").hidden = true;
  neueVersionZeigen();
  if (name === "lexikon") renderLexikon();
}

document.querySelectorAll("[data-nav]").forEach((b) =>
  b.addEventListener("click", () => zeige(b.dataset.nav))
);

/* ---------- Startbildschirm ---------- */
const KATEGORIE_KURZ = {
  k01: "Addition", k02: "Multiplikation", k03: "Division & Brüche",
  k04: "Prozent & W'keit", k05: "Teilbarkeit", k06: "Modular",
  k07: "Potenzen", k08: "Gruppen", k09: "Bits", k10: "Körper",
  k11: "Kurven", k12: "Kombinatorik", k13: "Sicherheit", k14: "Algebra",
  k15: "MPC", k16: "Merkwissen",
};

function aktivTrick() {
  return TRICKS.find((t) => t.status === "aktiv");
}

function renderHome() {
  const t = aktivTrick();
  byId("curriculumStatus").textContent = t ? "🔵" : "";
  byId("curriculumInfo").innerHTML = t
    ? `Trick ${t.id}: ${formelHtml(t.titel)} · Phase 1: Genauigkeit · kein Zeitdruck`
    : "Kein Trick aktiv.";
  byId("homeHinweis").textContent =
    `Erklärungen: ${EINST.erklaerung} · ${EINST.anzahl} Aufgaben · ` +
    `Schwierigkeit: ${EINST.adaptiv ? "adaptiv" : ["leicht", "normal", "schwer"][EINST.stufe - 1]}` +
    (EINST.nurDrei ? " · Krypto: nur ★★★" : "") +
    (EINST.freiesUeben ? " · Freies Üben" : "");

  /* Krypto-Chips */
  const chips = byId("kryptoChips");
  chips.innerHTML = "";
  /* Befund A.3: k16 nur als Chip zeigen, wenn die Kategorie geladen ist */
  const geladen = KRYPTO_KATS.map((k) => k.id);
  const werte = ["lernpfad", "alle", "schwach", ...(geladen.includes("k16") ? ["k16"] : []), ...geladen.filter((id) => id !== "k16")];
  werte.forEach((w) => {
    const b = document.createElement("button");
    b.textContent = w === "lernpfad" ? "Lernpfad" : w === "alle" ? "Alle gemischt" : w === "schwach" ? "Schwachstellen" : KATEGORIE_KURZ[w] || w;
    b.classList.toggle("gewaehlt", state.kat === w);
    b.addEventListener("click", () => {
      state.kat = w;
      localStorage.setItem("kr.kat", w);
      renderHome();
    });
    chips.appendChild(b);
  });

  /* Lernpfad-Status: aktuelle Station, Fortschritt, nächste neue Technik */
  const lpStationen = LERNPFAD.stationDaten();
  const lpIdx = LERNPFAD.aktuelleStation();
  const lpAktuell = lpStationen[lpIdx];
  const lpNaechste = LERNPFAD.naechsteNeue();
  byId("lernpfadInfo").innerHTML =
    `Station ${lpIdx + 1} von ${lpStationen.length} · ${lpAktuell.beherrscht}/${lpAktuell.gesamt} beherrscht` +
    (lpNaechste ? ` · als Nächstes: Technik ${lpNaechste.nr} (${formelHtml(lpNaechste.titel)})` : "");
  byId("einstufungBtn").textContent = `Kann ich schon? (Station ${lpIdx + 1} testen)`;
}

byId("startCurriculum").addEventListener("click", () => startRunde(1));
byId("startKrypto").addEventListener("click", () => startRunde(2));
byId("einstufungBtn").addEventListener("click", () => {
  state.einstufung = LERNPFAD.aktuelleStation();
  startRunde(2);
});
byId("nochmalBtn").addEventListener("click", () => startRunde(state.modus));

/* ---------- Pools & Runden-Zusammenstellung ---------- */

function curriculumPool() {
  const t = aktivTrick();
  if (!t || !t.muster) return [];
  return t.muster.map((m) => ({
    key: `t${t.id}:${m.key}`,
    gen: m.gen,
    titel: `Trick ${t.id} · ${m.name}`,
    prio: 3,
    katTitel: `Trick ${t.id}: ${t.titel}`,
  }));
}

function kryptoPool() {
  const list = [];
  KRYPTO_KATS.forEach((kat) => {
    kat.techniken.forEach((t) => {
      if (!t.gen) return;
      if (EINST.nurDrei && t.prio !== 3) return;
      /* Lernpfad: nur freie Techniken („Freies Üben" schaltet alles frei) */
      if (!LERNPFAD.istFrei(t.nr)) return;
      list.push({
        key: `${kat.id}:${t.nr}`,
        nr: t.nr,
        gen: t.gen,
        titel: `Technik ${t.nr} · ${t.titel}`,
        prio: t.prio,
        katTitel: KATEGORIE_KURZ[kat.id] || kat.titel,
      });
    });
  });
  if (state.kat === "alle" || state.kat === "schwach") return list;
  return list.filter((e) => e.key.startsWith(state.kat + ":"));
}

function schwachstellenListe() {
  const pool = kryptoPool();
  const schwach = pool
    .filter((e) => STATS.klassifikation(e.key) === "schwach")
    .sort((a, b) => STATS.beherrschung(a.key) - STATS.beherrschung(b.key));
  const mittel = pool
    .filter((e) => STATS.klassifikation(e.key) === "ok")
    .sort((a, b) => STATS.beherrschung(a.key) - STATS.beherrschung(b.key));
  return schwach.concat(mittel);
}

/* Gewichtete Auswahl: Limit pro Technik (mind. 2, bei kleinem Pool mehr), max. 3 neue pro Runde */
function stelleZusammen(pool, n) {
  const picks = [];
  const benutzt = new Map();
  let neu = 0;
  const maxNeu = 3;
  /* Befund A.2: bei kleinem Pool (z. B. Curriculum mit 3 Mustern) das Limit
     pro Technik anheben, damit die eingestellte Anzahl (8/10/12) erreicht wird */
  const limit = Math.max(2, Math.ceil(n / Math.max(1, new Set(pool.map((e) => e.key)).size)));
  while (picks.length < n) {
    let kandidaten = pool.filter((e) => (benutzt.get(e.key) || 0) < limit);
    if (kandidaten.length === 0) break;
    const neuGefiltert = kandidaten.filter(
      (e) => STATS.klassifikation(e.key) !== "neu" || neu < maxNeu || kandidaten.length <= picks.length + 1
    );
    if (neuGefiltert.length > 0) kandidaten = neuGefiltert;
    const gewichte = kandidaten.map((e) => STATS.gewicht(e.key, e.prio));
    const summe = gewichte.reduce((a, b) => a + b, 0);
    let r = Math.random() * summe;
    let wahl = kandidaten[0];
    for (let i = 0; i < kandidaten.length; i++) {
      r -= gewichte[i];
      if (r <= 0) { wahl = kandidaten[i]; break; }
    }
    benutzt.set(wahl.key, (benutzt.get(wahl.key) || 0) + 1);
    if (STATS.klassifikation(wahl.key) === "neu") neu++;
    picks.push(wahl);
  }
  return picks;
}

/* Stufe (Feinstufen 1–9, T1): Lernpfad-Picks bringen ihre (bereits
   gekappte, inkl. Pause-Abstieg) Stufe mit; sonst liest STATS die
   gespeicherte Stufe. Mehr als 14 Tage Pause → die nächste Aufgabe eine
   Stufe leichter (T2.4, die gespeicherte Stufe ändert sich nicht). Die
   Pause prüfen HIER nur für Einträge ohne eigene Stufe (Modus-1-Pools),
   damit Lernpfad-Picks nicht doppelt absteigen. Stufen-Sperren gelten
   in beiden Modi, denn Modus 1 nutzt dieselben k…-Keys (T2.1). */
function stufeFuerEintrag(e) {
  if (e.stufe != null) return e.stufe;
  let s = STATS.stufe(e.key);
  if ((STATS.tageSeit(e.key) || 0) > SCHWIERIGKEIT.WERTE.tageAbstieg) s = Math.max(1, s - 1);
  if (e.nr != null) s = LERNPFAD.stufeFuer(e.nr, s);
  return s;
}

/* T2.5: Platzhalter für die zweite Aufgabe derselben Technik in einer
   Runde — sie wird JETZT erzeugt (nach der ersten Antwort), mit der
   Stufe, die diese Antwort hinterlassen hat (Punkte/Stufe sind in STATS
   schon aktualisiert). Genügt das nicht, fällt gen(stufe) direkt durch. */
function materialisiere(a) {
  if (!a || !a._lazy) return a;
  const e = a._lazy.e;
  const stufe = stufeFuerEintrag(e);
  let task = null;
  for (let i = 0; i < 3 && !task; i++) {
    try { task = SCHWIERIGKEIT.ziehe(e.gen, stufe, e.nr, a._lazy.frageBekannt); } catch (err) { /* weiter */ }
  }
  if (!task || !task.frage) {
    try { task = e.gen(stufe); } catch (err) { /* darunter fällt nichts mehr */ }
  }
  if (!task || !task.frage) throw new Error("Generator ohne Aufgabe");
  const neu = Object.assign({}, task, {
    key: e.key, nr: e.nr, titel: e.titel, prio: e.prio, katTitel: e.katTitel, stufe,
    lerneKarte: e.lerneKarte, lernkarteHtml: e.lernkarteHtml,
  });
  Object.keys(a).forEach((f) => { delete a[f]; });
  Object.assign(a, neu);
  return a;
}

/* ---------- Einstufungstest auswerten ---------- */

/* Gruppen je Technik: Ja/Nein-Techniken haben drei Aufgaben im Test,
   alle anderen eine. Eine Technik zählt nur als bestanden, wenn ALLE
   ihre Aufgaben richtig sind (mischt eine Technik Formate, gilt die
   strengere Regel — das erzeugt LERNPFAD.einstufung bereits). */
function einstufungGruppen() {
  const gruppen = new Map();
  state.aufgaben.forEach((a) => {
    if (!gruppen.has(a.key)) {
      gruppen.set(a.key, { nr: a.nr, titel: a.titel, gesamt: 0, ok: 0, beantwortet: 0 });
    }
    gruppen.get(a.key).gesamt++;
  });
  state.protokoll.forEach((p) => {
    const g = gruppen.get(p.key);
    if (!g) return;
    g.beantwortet++;
    if (p.ok) g.ok++;
  });
  return [...gruppen.values()];
}

/* Bestandene Techniken eintragen (auch beim Abbruch, siehe zeige()).
   Nur vollständig beantwortete Techniken mit lauter richtigen Aufgaben
   gelten als bestanden — Rückgabe: die Gruppen (für die Anzeige). */
function einstufungUebernehmen() {
  if (state.einstufung == null || !state.aufgaben.length) return [];
  const gruppen = einstufungGruppen();
  LERNPFAD.einstufen(gruppen
    .filter((g) => g.beantwortet === g.gesamt && g.ok === g.gesamt)
    .map((g) => g.nr));
  return gruppen;
}

function startRunde(modus) {
  state.modus = modus;
  const n = EINST.anzahl;
  let eintraege = [];
  if (modus === 1) {
    eintraege = stelleZusammen(curriculumPool(), n);
  } else if (state.einstufung != null) {
    /* „Kann ich schon?": je nicht beherrschter Technik der Station eine Aufgabe */
    eintraege = LERNPFAD.einstufung(state.einstufung);
  } else if (state.kat === "lernpfad") {
    eintraege = LERNPFAD.runde(n);
  } else if (state.kat === "schwach") {
    eintraege = schwachstellenListe().slice(0, n);
  } else {
    eintraege = stelleZusammen(kryptoPool(), n);
  }
  if (eintraege.length === 0) {
    if (state.einstufung != null) {
      alert(`Station ${state.einstufung + 1} ist bereits komplett beherrscht — kein Einstufungstest nötig.`);
      state.einstufung = null;
      return;
    }
    alert("Keine trainierbaren Techniken in dieser Auswahl." +
      (modus === 2 && !EINST.freiesUeben
        ? " Diese Techniken sind im Lernpfad noch nicht freigeschaltet (Optionen → „Freies Üben“)."
        : ""));
    return;
  }
  state.aufgaben = [];
  const bekannte = new Map();   /* key → Fragen, die in dieser Runde schon dran waren */
  const fehl = [...eintraege];
  while (state.aufgaben.length < eintraege.length && fehl.length > 0) {
    const e = fehl.shift();
    const stufe = stufeFuerEintrag(e);
    try {
      /* Einstufungs-Aufgaben wurden beim Zusammenstellen schon erzeugt
         (Formaterkennung) — dann nicht noch einmal generieren. */
      let task;
      if (e.aufgabe) {
        task = e.aufgabe;
      } else if (bekannte.has(e.key)) {
        /* T2.5: die Technik ist schon in der Runde — die zweite Aufgabe
           wird erst NACH der ersten Antwort erzeugt (Platzhalter, die
           Stufe wirkt sofort). */
        state.aufgaben.push(Object.assign({}, e, {
          _lazy: { e, frageBekannt: (bekannte.get(e.key) || []).slice() },
          stufe: null, gen: undefined, aufgabe: undefined,
        }));
        continue;
      } else {
        /* T1: Drittel-Ziehung nach Schwere, keine Frage doppelt in der Runde */
        task = SCHWIERIGKEIT.ziehe(e.gen, stufe, e.nr, bekannte.get(e.key) || []);
      }
      if (!task || !task.frage) throw new Error("Generator ohne Aufgabe");
      const liste = bekannte.get(e.key) || [];
      liste.push(String(task.frage));
      bekannte.set(e.key, liste);
      state.aufgaben.push(Object.assign({}, task, {
        key: e.key, nr: e.nr, titel: e.titel, prio: e.prio, katTitel: e.katTitel, stufe,
        lerneKarte: e.lerneKarte, lernkarteHtml: e.lernkarteHtml,
      }));
    } catch (err) {
      console.error("Generator-Fehler:", e.key, err);
      const ersatz = fehl.splice(0, 1)[0];
      if (ersatz) {
        const st = stufeFuerEintrag(ersatz);
        try {
          const task = ersatz.aufgabe || SCHWIERIGKEIT.ziehe(ersatz.gen, st, ersatz.nr, bekannte.get(ersatz.key) || []);
          if (!task || !task.frage) throw new Error("Generator ohne Aufgabe");
          const liste = bekannte.get(ersatz.key) || [];
          liste.push(String(task.frage));
          bekannte.set(ersatz.key, liste);
          state.aufgaben.push(Object.assign({}, task, {
            key: ersatz.key, nr: ersatz.nr, titel: ersatz.titel, prio: ersatz.prio,
            katTitel: ersatz.katTitel, stufe: st,
            lerneKarte: ersatz.lerneKarte, lernkarteHtml: ersatz.lernkarteHtml,
          }));
        } catch (e2) { /* weiter ohne diese Aufgabe */ }
      }
    }
  }
  if (state.aufgaben.length === 0) {
    alert("Aufgaben-Generierung fehlgeschlagen.");
    return;
  }
  state.idx = 0;
  state.richtig = 0;
  state.protokoll = [];
  /* M4: Wiederholungs-Teil der Vorrunde vergessen */
  state.wied = { aktiv: false, aufgaben: [], idx: 0, richtig: 0 };
  zeige("practice");
  zeigeAufgabe();
}

/* ---------- Übung: Aufgabe anzeigen ---------- */

const STUFEN_NAME = ["", "leicht", "normal", "schwer"];

/* T3.1: die zwei Punktreihen bei der Aufgabe. Volle und leere Punkte
   unterscheiden sich durch die Form (●/○), nicht nur durch Farbe; der
   Strich steht nach dem 4. Punkt — der erste volle Punkt dahinter
   (Stufe 5) bedeutet „geschafft". Vorlese-Text zusätzlich als
   unsichtbarer Text (Klasse .unsichtbar-text). */
function stufenReihenHtml(stufe, punkte) {
  const W = SCHWIERIGKEIT.WERTE;
  const s = Math.min(W.stufeMax, Math.max(1, Math.round(stufe) || 1));
  const p = Math.min(W.punkteAuf, Math.max(0, Math.round(punkte) || 0));
  return `<span class="pu-gruppe"><span class="pu-wort">Stufe</span>` +
    `<span class="pu-reihe" aria-hidden="true">` +
    SCHWIERIGKEIT.reiheHtml(s, W.stufeMax, W.stufeGeschafft - 1) +
    `</span><span class="unsichtbar-text">Stufe ${s} von ${W.stufeMax}</span></span>` +
    `<span class="pu-gruppe"><span class="pu-wort">Punkte</span>` +
    `<span class="pu-reihe" aria-hidden="true">` +
    SCHWIERIGKEIT.reiheHtml(p, W.punkteAuf, 0) +
    `</span><span class="unsichtbar-text">${p} von ${W.punkteAuf} Punkten</span></span>`;
}

/* T3.3: dieselbe Stufen-Punktreihe einzeln — Feedback, Lexikon. */
function stufenReiheEinzelHtml(stufe, mitWort) {
  const W = SCHWIERIGKEIT.WERTE;
  const s = Math.min(W.stufeMax, Math.max(1, Math.round(stufe) || 1));
  return (mitWort ? `<span class="pu-wort">Stufe</span>` : "") +
    `<span class="pu-reihe" aria-hidden="true">` +
    SCHWIERIGKEIT.reiheHtml(s, W.stufeMax, W.stufeGeschafft - 1) +
    `</span><span class="unsichtbar-text">Stufe ${s} von ${W.stufeMax}</span>`;
}

/* T3.3: angezeigte Stufe einer Technik — gespeicherte Stufe, von den
   Stufen-Sperren gekappt (dieselbe, die die nächste Aufgabe hätte). */
function stufeVonNr(nr) {
  const t = LP_TECHNIKEN[nr];
  return t ? LERNPFAD.stufeFuer(nr, STATS.stufe(t.key)) : 1;
}

/* T3.1: die Punktreihen im Fortschritts-Kopf — nach der Antwort neu
   gesetzt (pruefen), damit Auf- und Abstieg direkt sichtbar sind.
   stueckweise: stufe überschreibt die Aufgaben-Stufe (nach der Antwort
   gilt die neue). */
function fortschrittStufenSetzen(a, stufe) {
  const box = byId("fortschrittStufen");
  if (!box) return;
  const e = STATS.daten.t[a.key];
  box.innerHTML = stufenReihenHtml(stufe != null ? stufe : a.stufe, e ? e.punkte : 0);
}

function zeigeAufgabe() {
  const a = aktuelleAufgabe();
  state.eingabe = "";
  byId("lernkarte").hidden = true;
  /* Aufräumen der Voraufgabe — VOR dem Lernkarten-Zweig (Prüfer-Fund 1):
     sonst bleiben im Lernkarten-Fenster altes Feedback und die Knöpfe
     „Weiter"/„Aufgabe melden" klickbar; Melden würde dann die unbeantwortete
     neue Aufgabe mit Antwortdaten der alten paaren. */
  const fb = byId("feedback");
  fb.hidden = true;
  fb.className = "feedback";
  byId("weiterBtn").hidden = true;
  byId("meldenBtn").hidden = true;
  byId("meldenBox").hidden = true;

  /* Lernkarte vor der ersten Aufgabe einer neuen Technik (nur Hauptteil):
     zuerst die Beispielaufgabe, dann Idee, Schritte, Ergebnis, Grafik,
     zum Schluss Aufpassen — „Verstanden" startet die Aufgabe.
     P4/S-SL: Mit ERKLAERUNGEN-Eintrag kommt Ebene 1 (ebene1Html) samt
     fester Beispielaufgabe; ohne Eintrag (html-Feld) ersetzt eine
     Beispielaufgabe aus gen(1) den „Beispiel:"-Absatz (einmal gezogen und
     gecacht, nie die erste echte Aufgabe); „Sonderfall" nur im Lexikon. */
  if (!state.wied.aktiv && a.lerneKarte && (erk(a.nr) || a.lernkarteHtml) &&
      !LERNPFAD.karteGesehen(a.nr)) {
    const karte = byId("lernkarte");
    karte.innerHTML = lernkarteAufbauen(a);
    /* Paket L/S-SL: nur die TEXT-Blöcke (.lernkarte-text) in-place
       umwandeln — das vorgerechnete Beispiel (Kasten, schritteBox,
       Ergebnis) ist fertiges KaTeX-HTML und darf nicht erneut laufen. */
    karte.querySelectorAll(".lernkarte-text").forEach((el) => formelElement(el));
    karte.hidden = false;
    byId("karteVerstanden").addEventListener("click", () => {
      LERNPFAD.karteGemerkt(a.nr);
      karte.hidden = true;
      zeigeAufgabe();   /* Zeitmessung startet erst jetzt */
    });
    return;
  }

  state.zeitStart = Date.now();

  const techAmStart = state.modus === 1 ? ` · <span class="technik">${formelHtml(a.titel)}</span>` : "";
  /* T3.1: statt der Stufen-Wörter zwei Punktreihen — der Block
     #fortschrittStufen wird nach der Antwort neu gesetzt (pruefen). */
  const kopf = state.wied.aktiv
    ? `Wiederholung ${state.wied.idx + 1} von ${state.wied.aufgaben.length} · ${a.katTitel}${techAmStart}`
    : `Aufgabe ${state.idx + 1} von ${state.aufgaben.length} · ${a.katTitel}${techAmStart}`;
  byId("fortschritt").innerHTML = kopf +
    `<span id="fortschrittStufen" class="fortschritt-stufen"></span>`;
  fortschrittStufenSetzen(a);

  const aufg = byId("aufgabe");
  /* Regel „lange Frage = kleinere Schrift" rechnet weiter mit dem
     normalen Text — die Länge wird VOR der Formel-Konvertierung gemessen. */
  const frageText = String(a.frage);
  aufg.className = frageText.length > 36 ? "aufgabe lang" : "aufgabe";
  aufg.style.fontSize = "";   /* M1.4: Stufe der Voraufgabe nicht erben */
  aufg.innerHTML = formelHtml(frageText);
  /* M1.4: erst NACH der Anzeige messen (KaTeX braucht den DOM-Knoten);
     rAF verschiebt die Messung hinter den ersten Layout-Durchlauf. */
  requestAnimationFrame(frageSchriftPassen);

  byId("antwortAnzeige").textContent = "–";

  const istBool = a.format === "bool";
  byId("jaNein").hidden = !istBool;
  byId("keypad").hidden = istBool;
  keypadBauen(a.format);
}

/* ---------- Tastenfeld (kontextabhängig) ---------- */

/* M1.4: Zu breite Fragen (lange Bitketten/Binstrings, z. B. Techniken
   127/139/173/174) stufenweise verkleinern. Gemessen wird über die
   SICHTBARE KaTeX-Ausgabe (.katex-html .base): Die MathML-Ausgabe liegt
   verdeckt im DOM und macht scrollWidth unzuverlässig. Mindestschrift
   16 px — darunter nichts verkleinern. */
const FRAGE_MIN_PX = 16;

function frageSchriftPassen() {
  const aufg = byId("aufgabe");
  if (!aufg.querySelector(".katex-html .base")) return;   /* Formeln aus? */
  const stil = getComputedStyle(aufg);
  const verfuegbar = aufg.clientWidth -
    (parseFloat(stil.paddingLeft) || 0) - (parseFloat(stil.paddingRight) || 0);
  if (!Number.isFinite(verfuegbar) || verfuegbar <= 0) return;
  for (let i = 0; i < 8; i++) {   /* Begrenzung statt Endlosschleife */
    let breiteste = 0;
    for (const b of aufg.querySelectorAll(".katex-html .base")) {
      const w = b.getBoundingClientRect().width;
      if (w > breiteste) breiteste = w;
    }
    if (breiteste <= verfuegbar) return;
    const jetzt = parseFloat(getComputedStyle(aufg).fontSize) || FRAGE_MIN_PX;
    const neu = Math.max(FRAGE_MIN_PX, Math.floor(jetzt * 0.8));
    if (neu >= jetzt) { aufg.style.fontSize = FRAGE_MIN_PX + "px"; return; }
    aufg.style.fontSize = neu + "px";
  }
}

const LAYOUTS = {
  int:      ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "−"],
  dec:      ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", ","],
  paar:     ["7", "8", "9", "4", "5", "6", "(", ")", ",", "1", "2", "3", "⌫", "0"],
  rest:     ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "R"],
  faktoren: ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "×"],
  frac:     ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "/"],
  hex:      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "A", "B", "C", "D", "E", "F", "⌫"],
  bin:      ["1", "0", "⌫"],
  bool:     [],
};

function keypadBauen(format) {
  const keypad = byId("keypad");
  keypad.innerHTML = "";
  keypad.classList.toggle("schmal", format === "hex");
  (LAYOUTS[format] || LAYOUTS.int).forEach((t) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.addEventListener("click", () => taste(t));
    keypad.appendChild(b);
  });
  const ok = document.createElement("button");
  ok.textContent = "OK";
  ok.className = "ok-breit";
  ok.addEventListener("click", () => taste("OK"));
  keypad.appendChild(ok);
}

function taste(t) {
  if (t === "OK") { pruefen(); return; }
  if (t === "⌫") state.eingabe = state.eingabe.slice(0, -1);
  else if (state.eingabe.length < 14) state.eingabe += t;
  byId("antwortAnzeige").textContent = state.eingabe || "–";
}

byId("jaBtn").addEventListener("click", () => { state.eingabe = "Ja"; pruefen(); });
byId("neinBtn").addEventListener("click", () => { state.eingabe = "Nein"; pruefen(); });

/* ---------- Bewertung ---------- */

function parseBruch(s) {
  const teile = s.replace("−", "-").trim().split("/");
  if (teile.length === 1) return [Number(teile[0]), 1];
  return [Number(teile[0]), Number(teile[1])];
}

function ohneFuehrNullen(s) { return s.replace(/^0+(?=\d)/, ""); }

function dezimalStellen(toleranz) {
  if (toleranz >= 0.5) return 0;
  if (toleranz >= 0.05) return 1;
  if (toleranz >= 0.005) return 2;
  if (toleranz >= 0.0005) return 3;
  return 4;
}

function bewerte(a) {
  const roh = state.eingabe.trim();
  const soll = a.antwort;
  let ok = false;
  switch (a.format) {
    case "int": {
      const x = Number(roh.replace("−", "-"));
      ok = Number.isFinite(x) && x === soll;
      break;
    }
    case "dec": {
      const x = Number(roh.replace("−", "-").replace(",", "."));
      const tol = a.toleranz != null ? a.toleranz : 1e-9;
      ok = Number.isFinite(x) && Math.abs(x - soll) <= tol + 1e-12;
      break;
    }
    case "frac": {
      const [z1, n1] = parseBruch(roh);
      const [z2, n2] = Array.isArray(soll) ? soll : parseBruch(String(soll));
      if (Number.isFinite(z1) && Number.isFinite(n1) && n1 !== 0 && n2 !== 0) {
        const [rz1, rn1] = kuerze(z1, n1);
        const [rz2, rn2] = kuerze(z2, n2);
        ok = rz1 === rz2 && rn1 === rn2;
      }
      break;
    }
    case "bin": {
      ok = ohneFuehrNullen(roh) === ohneFuehrNullen(String(soll));
      break;
    }
    case "hex": {
      ok = ohneFuehrNullen(roh.toUpperCase()) === ohneFuehrNullen(String(soll).toUpperCase());
      break;
    }
    case "faktoren": {
      const teile = roh.split("×").map((x) => Number(x.trim()));
      const sollSort = [...soll].sort((x, y) => x - y);
      ok = teile.every(Number.isFinite) && teile.length === sollSort.length &&
        [...teile].sort((x, y) => x - y).every((v, i) => v === sollSort[i]);
      break;
    }
    case "paar": {
      const teile = roh.replace(/[()]/g, "").split(",").map((x) => Number(x.trim()));
      ok = teile.length === 2 && teile.every(Number.isFinite) &&
        teile[0] === soll[0] && teile[1] === soll[1];
      break;
    }
    case "rest": {
      /* TN5.2: die Anzeige heißt jetzt „8 Rest 1" — die Eingabe nimmt
         beides: „8R1" und „8 Rest 1" (R mit Wortgrenze). */
      const m = roh.match(/(\d+)\s*(?:Rest|R)\s*(\d+)/i);
      ok = !!m && Number(m[1]) === soll[0] && Number(m[2]) === soll[1];
      break;
    }
    case "bool": {
      ok = (roh === "Ja") === !!soll;
      break;
    }
    default:
      ok = false;
  }
  /* SN1: die angezeigte richtige Antwort aus EINER Quelle (auch Lernkarte) */
  return { ok, erwartet: antwortText(a) };
}

/* Die angezeigte richtige Antwort — dieselbe Formatierung für „Richtig
   wäre …" (bewerte) und die Ergebnis-Zeile der Lernkarte (SN1). */
function antwortText(a) {
  const soll = a.antwort;
  switch (a.format) {
    case "dec": return a.toleranz != null ? deziFix(soll, dezimalStellen(a.toleranz)) : dezi(soll);
    case "frac": {
      const [z, n] = Array.isArray(soll) ? soll : parseBruch(String(soll));
      return bruchStr(...kuerze(Math.abs(z), Math.abs(n)));
    }
    case "bin": return String(soll);
    case "hex": return String(soll).toUpperCase();
    case "faktoren": return [...soll].sort((x, y) => x - y).join("×");
    case "paar": return `(${soll[0]}, ${soll[1]})`;
    case "rest": return `${soll[0]} Rest ${soll[1]}`;   /* TN5.2: „8 Rest 1" statt „8 R 1" */
    case "bool": return soll ? "Ja" : "Nein";
    default: return String(soll);
  }
}

/* ---------- Prüfen & Feedback ---------- */

function pruefen() {
  /* Befund A.6: sofort abbrechen, wenn Feedback schon sichtbar (Doppelwertung) */
  if (!byId("feedback").hidden) return;
  if (!state.eingabe) return;
  const a = aktuelleAufgabe();
  const erg = bewerte(a);
  const dauerSek = (Date.now() - state.zeitStart) / 1000;
  /* Einstufungstest: Antworten zählen nicht für die normale Statistik.
     T3.2: Auf- und Abstieg benennen (die gespeicherte Stufe ist nach
     aktualisieren die neue); die Punktreihen im Kopf zeigen die Änderung
     sofort. */
  let stufesatz = "";
  if (state.einstufung == null) {
    const eVor = STATS.daten.t[a.key];
    const stufeVor = eVor ? eVor.stufe : null;
    STATS.aktualisieren(a.key, erg.ok, dauerSek);
    LERNPFAD.nachAntwort(a.nr, a.key);   /* einmal beherrscht = dauerhaft geschafft */
    const eNach = STATS.daten.t[a.key];
    if (stufeVor != null && eNach && eNach.stufe !== stufeVor) {
      stufesatz = eNach.stufe > stufeVor
        ? `Stufe ${eNach.stufe} – es wird etwas schwerer.`
        : "Eine Stufe leichter, damit es wieder sitzt.";
    }
    fortschrittStufenSetzen(a, stufeFuerEintrag({ key: a.key, nr: a.nr }));
  }
  /* M4: Wiederholungen zählen normal in Statistik und Lernpfad, aber
     getrennt in der Runden-Summe — das Protokoll bleibt der Hauptteil
     (Wiederholungen lösen keine weiteren Wiederholungen aus). */
  if (state.wied.aktiv) {
    if (erg.ok) state.wied.richtig++;
  } else {
    if (erg.ok) state.richtig++;
    state.protokoll.push({ key: a.key, nr: a.nr, titel: a.titel, ok: erg.ok,
      stufe: a.stufe, prio: a.prio, katTitel: a.katTitel });
  }
  /* M2: für die Meldung — die angezeigte richtige Antwort dieser Aufgabe */
  state.letzteAntwort = erg.erwartet;

  const beherrschung = STATS.beherrschung(a.key);
  const sterne = "★".repeat(a.prio);
  const kopf = erg.ok
    ? `<p><b>Richtig!</b></p>`
    : /* R2: Antwort immer Formel; „Ja"/„Nein" bleiben Text — Wörter sind
         nie Formel-Kandidaten, die Erzwingung erreicht sie gar nicht. */
      `<p><b>Falsch.</b> Richtig wäre: <b>${formelHtml(erg.erwartet, true)}</b>.</p>`;
  /* T3.1: im Feedback dieselbe Stufen-Reihe (mit dem Wort) — die Stufe,
     die die nächste Aufgabe dieser Technik hätte. */
  const stufeJetzt = state.einstufung == null
    ? stufeFuerEintrag({ key: a.key, nr: a.nr })
    : a.stufe;
  const techZeile =
    `<p class="technikzeile">${formelHtml(a.titel)} <span class="stern-prio">${sterne}</span>` +
    ` · <span class="pu-inline">${stufenReiheEinzelHtml(stufeJetzt, true)}</span>` +
    (beherrschung != null
      ? ` · Beherrschung jetzt: ${Math.round(beherrschung * 100)} %` : "") +
    `</p>`;
  const kurz = a.weg ? `<p class="weg">Schneller Weg: ${formelHtml(a.weg)}</p>` : "";
  /* Etappe 2: Schritt-für-Schritt-Weg — nur bei Erklärung „ausführlich"
     und nur wenn die Technik Schritte mitliefert. Bei falscher Antwort
     offen, bei richtiger zugeklappt („Schritte anzeigen").
     Paket S/SL: derselbe Renderer zeigt auch die Beispielaufgabe der
     Lernkarte (dort immer offen). */
  const schritte = EINST.erklaerung === "ausführlich"
    ? schritteBoxHtml(a.schritte, !erg.ok)
    : "";
  const lang = EINST.erklaerung === "ausführlich" && a.html
    ? `<div class="ausfuehrlich">${a.html}</div>` : "";

  const fb = byId("feedback");
  fb.className = "feedback " + (erg.ok ? "ok" : "falsch");
  const satz = stufesatz ? `<p class="stufesatz">${escapen(stufesatz)}</p>` : "";
  /* Reihenfolge: Befund mit Lösung, Stufen-Satz, Schritte, kurzer Weg, Erklärung. */
  fb.innerHTML = kopf + satz + techZeile + schritte + kurz + lang;
  /* Paket L: allgemeine Erklärung (html-Feld) in-place umwandeln */
  formelElement(fb.querySelector(".ausfuehrlich"));
  fb.hidden = false;
  byId("keypad").hidden = true;      /* Tastenfeld/Ja-Nein nach der Antwort weg */
  byId("jaNein").hidden = true;
  byId("weiterBtn").hidden = false;  /* „Weiter" bleibt gut erreichbar (auch Enter) */
  /* M2: „Aufgabe melden" unter „Weiter" — nach der Antwort, je Aufgabe einmal */
  const meldeBtn = byId("meldenBtn");
  meldeBtn.hidden = false;
  meldeBtn.disabled = false;
  meldeBtn.textContent = "Aufgabe melden";
  byId("meldenBox").hidden = true;
}

/* Etappe 2 (Paket S/SL): EIN Renderer für den Lösungsweg je Antwort und
   für die Beispielaufgabe der Lernkarte — dieselbe Darstellung an beiden
   Orten. offen: details offen (falsche Antwort bzw. Lernkarte). Ohne
   Schritte: leer. */
function schritteBoxHtml(schritte, offen) {
  if (!Array.isArray(schritte) || !schritte.length) return "";
  return `<details class="schritte-box"${offen ? " open" : ""}>` +
    `<summary>Schritte anzeigen</summary>` +
    `<ol class="schritte">` + schritte.map((s) => {
      const tech = s.nr != null && LP_TECHNIKEN[s.nr]
        ? ` <span class="schritt-tech">(${LP_TECHNIKEN[s.nr].titel})</span>` : "";
      const b = s.bild ? bildHtml(s.bild) : "";
      /* display:flex auf dem li selbst killt die <ol>-Nummer — die Zeile
         liegt deshalb in einem inneren div; ALLE Schritte sind nummeriert */
      return `<li>` + (b
        ? `<div class="schritt-zeile">${b}` +
          `<span class="schritt-text">${formelHtml(s.text)}${tech}</span></div>`
        : `${formelHtml(s.text)}${tech}`) + `</li>`;
    }).join("") + `</ol></details>`;
}

/* Etappe 3: bild — eine Schritt-Rechnung als Schriftrechnung anzeigen
   ({ op, a, b, erg }): Zahlen rechtsbündig in Festbreite, Strich über
   dem Ergebnis. aria-hidden, der Text nennt die Rechnung ja schon.
   N4: basis 2 — binäre Schriftrechnung, alle Zeilen auf die breiteste
   (meist das Ergebnis) links mit Nullen aufgefüllt. */
function bildHtml(b) {
  if (!b || typeof b !== "object") return "";
  if (![b.a, b.b, b.erg].every((x) => Number.isFinite(x))) return "";
  const bin = b.basis === 2 && b.a >= 0 && b.b >= 0 && b.erg >= 0;
  const bitsVon = (x) => x.toString(2).length;
  const breit = bin ? Math.max(bitsVon(b.a), bitsVon(b.b), bitsVon(b.erg)) : 0;
  const fmt = (x) => (bin ? x.toString(2).padStart(breit, "0") : String(x));
  /* P1: Übertrags-/Leih-Zeile — eine kleine 1 über jeder Stelle, an der
     ein Übertrag ankommt bzw. geliehen wird (uebertrag: Bit i = 1 an
     Stelle i); leere Stellen bleiben leer. */
  const uebZeile = (bin && Number.isInteger(b.uebertrag) && b.uebertrag > 0)
    ? b.uebertrag.toString(2).padStart(breit, "0").replace(/0/g, " ")
    : null;
  /* Paket L: Schriftrechnung als rechtsbündiges LaTeX-array, \hline
     über der Ergebniszeile; ohne FORMEL/KaTeX bleibt es bei der
     bisherigen Festbreiten-Darstellung (unten). */
  if (formelAktiv()) {
    try {
      const opTex = b.op === "−" || b.op === "-" ? "-" :
        (b.op === "×" || b.op === "*" ? "\\times " : (b.op === "⊕" ? "\\oplus " : "+"));
      const tx = (x) => (x < 0 ? "-" + (-x) : String(x));
      const zeile = (x) => (bin ? fmt(x) : tx(x));
      const bSpalte = bin ? fmt(b.b) : (b.b < 0 ? `(-${-b.b})` : String(b.b));
      const uebTex = uebZeile
        ? uebZeile.split("").map((c) => (c === "1" ? "1" : "\\phantom{0}")).join("") + " \\\\ "
        : "";
      /* P1: die Ergebniszeile ohne Auffüll-Nullen (Operanden behalten das Polster) */
      const ergZeile = bin ? b.erg.toString(2) : zeile(b.erg);
      const html = FORMEL.html(
        `\\( \\begin{array}{r}${uebTex}${zeile(b.a)} \\\\ ${opTex}${bSpalte} \\\\ \\hline ${ergZeile}\\end{array} \\)`
      );
      if (typeof html === "string" && html) {
        return `<span class="formel formel-bild" aria-hidden="true">${html}</span>`;
      }
    } catch (e) { /* Fallback unten */ }
  }
  const z = (x) => (bin ? fmt(x) : String(x).replace("-", "−"));
  const op = b.op === "−" || b.op === "-" ? "−" : (b.op === "×" || b.op === "*" ? "×" : (b.op === "⊕" ? "⊕" : "+"));
  const w = Math.max(z(b.a).length, z(b.b).length + 2, z(b.erg).length);
  const pad = (x) => z(x).padStart(w, " ");
  return `<pre class="schritt-bild" aria-hidden="true">` +
    `${uebZeile ? uebZeile.padStart(w, " ") + "\n" : ""}` +
    `${pad(b.a)}\n${op} ${z(b.b).padStart(w - 2, " ")}\n` +
    `${"─".repeat(w)}\n${(bin ? b.erg.toString(2) : z(b.erg)).padStart(w, " ")}</pre>`;
}

/* ---------- Wiederholungen (M4) ---------- */

/* Neue Aufgaben für die gewählten Techniken: dieselbe Stufe wie die
   falsch gelöste Aufgabe, andere Zahlen (RUNDE.wiedZahlen regelt die
   Versuche). Bei Formaten mit wenigen Zahlen bleibt notfalls die
   zuletzt erzeugte Aufgabe — die Runde läuft immer zu Ende. */
function wiederholungsAufgaben(sel) {
  const gebraucht = new Map();   /* nr → Fragen, die es in dieser Runde gab */
  state.aufgaben.forEach((a) => {
    if (a.frage == null) return;   /* T2.5-Platzhalter: noch nicht erzeugt */
    if (!gebraucht.has(a.nr)) gebraucht.set(a.nr, []);
    gebraucht.get(a.nr).push(String(a.frage));
  });
  const liste = [];
  for (const w of sel) {
    /* Curriculum-Tricks haben nr == null — der Muster-Generator hängt am
       Key, die Pools liefern ihn zusammen mit der Stufe-Auswahl. */
    const quelle = w.nr != null ? LP_TECHNIKEN[w.nr]
      : curriculumPool().find((e) => e.key === w.key);
    if (!quelle || typeof quelle.gen !== "function") continue;
    const stufe = w.stufe != null ? w.stufe : stufeFuerEintrag(quelle);
    const task = RUNDE.wiedZahlen(quelle.gen, stufe, gebraucht.get(w.nr) || []);
    if (!task || !task.frage) continue;   /* Generator geht nicht — entfällt */
    gebraucht.set(w.nr, [...(gebraucht.get(w.nr) || []), String(task.frage)]);
    liste.push(Object.assign({}, task, {
      key: w.key, nr: w.nr, titel: w.titel, prio: w.prio != null ? w.prio : quelle.prio,
      katTitel: w.katTitel != null ? w.katTitel : quelle.katTitel, stufe,
    }));
  }
  return liste;
}

function weiter() {
  if (state.wied.aktiv) {
    state.wied.idx++;
    if (state.wied.idx < state.wied.aufgaben.length) { zeigeAufgabe(); return; }
    renderSummary();
    zeige("summary");
    return;
  }
  state.idx++;
  if (state.idx < state.aufgaben.length) { zeigeAufgabe(); return; }
  /* Letzte Hauptaufgabe vorbei: Wiederholungen aufbauen (M4).
     Einstufungstest: keine Wiederholungen, direkt das Ergebnis. */
  if (state.einstufung == null) {
    const sel = RUNDE.wiederholungWaehlen(state.protokoll);
    state.wied.aufgaben = wiederholungsAufgaben(sel);
    if (state.wied.aufgaben.length) {
      state.wied.aktiv = true;
      state.wied.idx = 0;
      state.wied.richtig = 0;
      zeigeAufgabe();
      return;
    }
  }
  renderSummary();
  zeige("summary");
}

byId("weiterBtn").addEventListener("click", weiter);

/* ---------- Aufgabe melden (Paket M2) ---------- */

/* M3: Version der Anzeige — immer zusammen mit CACHE in sw.js erhöhen
   (siehe DOKU.md). Der Test prüft, dass beide dasselbe sagen. */
const APP_VERSION = "11";

function meldungenLaden() {
  try {
    return RUNDE.meldeLaden(JSON.parse(localStorage.getItem("kr.meldungen") || "[]"));
  } catch (e) {
    return [];   /* kaputter Speicher: leer weiterarbeiten (Befund-Artikel) */
  }
}

function meldungenSpeichern(liste) {
  try {
    localStorage.setItem("kr.meldungen", JSON.stringify(liste));
    return true;
  } catch (e) {
    return false;   /* voller Speicher: Aufrufer entscheidet (H2) */
  }
}

function meldenOeffnen() {
  const a = aktuelleAufgabe();
  if (!a) return;
  byId("meldenBox").hidden = false;
  byId("meldenFehler").textContent = "Bitte einen Grund wählen oder eine Notiz schreiben.";
  byId("meldenFehler").hidden = true;
  byId("meldenNotiz").value = "";
  byId("meldenGruende").querySelectorAll("button").forEach((b) => {
    b.classList.remove("gewaehlt");
    b.setAttribute("aria-pressed", "false");
  });
  byId("weiterBtn").hidden = true;     /* erst wieder nach Speichern/Abbrechen */
  byId("meldenBtn").hidden = true;
  byId("meldenNotiz").focus();
}

function meldenSchliessen() {
  byId("meldenBox").hidden = true;
  byId("weiterBtn").hidden = false;    /* Feedback ist ja noch offen */
  byId("meldenBtn").hidden = false;
  byId("meldenBtn").focus();           /* H6: Tastatur bleibt im Fluss */
}

function meldenAbbrechen() { meldenSchliessen(); }

function meldenSpeichernAktion() {
  const gruende = [...byId("meldenGruende").querySelectorAll("button.gewaehlt")]
    .map((b) => b.dataset.wert);
  const notiz = byId("meldenNotiz").value;
  if (!gruende.length && !notiz.trim()) {
    byId("meldenFehler").hidden = false;   /* ohne Inhalt ist die Meldung wertlos */
    return;
  }
  const a = aktuelleAufgabe();
  const m = {
    datum: new Date().toISOString(),
    version: APP_VERSION,
    technikNr: a.nr,
    technikTitel: a.titel,
    stufe: a.stufe,
    frage: String(a.frage),
    richtig: state.letzteAntwort != null ? String(state.letzteAntwort) : "",
    eingabe: state.eingabe,
    weg: a.weg != null ? String(a.weg) : "",
    auswahl: gruende,
    notiz,
  };
  if (!meldungenSpeichern(RUNDE.meldeSpeichern(meldungenLaden(), m))) {
    /* H2: voller Speicher — Dialog bleibt offen, Notiz geht nicht verloren */
    byId("meldenFehler").textContent = "Speichern fehlgeschlagen — Browser-Speicher voll?";
    byId("meldenFehler").hidden = false;
    return;
  }
  byId("meldenBtn").disabled = true;    /* je Aufgabe einmal melden */
  byId("meldenBtn").textContent = "Gemeldet ✓";
  meldenSchliessen();
}

function renderMeldungen() {
  const liste = meldungenLaden();
  const box = byId("meldungenListe");
  byId("meldungenKopieren").hidden = !liste.length;
  byId("meldungenLoeschen").hidden = !liste.length;
  if (!liste.length) {
    box.innerHTML = `<p class="leer">Keine Meldungen.</p>`;
    return;
  }
  box.innerHTML = liste.map((m, i) =>
    `<div class="meldung" data-i="${i}">
      <p class="meldung-kopf">${escapen(RUNDE.datumKurz(m.datum))} · Version ${escapen(String(m.version == null ? "?" : m.version))}</p>
      <p>${escapen((m.technikNr != null ? "Technik " + m.technikNr : "Technik") +
        (m.technikTitel ? " · " + m.technikTitel : ""))}${m.stufe != null ? " · Stufe " + escapen(String(m.stufe)) : ""}</p>
      <p class="meldung-alle">${escapen(m.frage || "")}</p>
      ${(Array.isArray(m.auswahl) && m.auswahl.length) ? `<p class="meldung-alle">Gründe: ${escapen(m.auswahl.filter(Boolean).join(", "))}</p>` : ""}
      ${m.notiz ? `<p class="meldung-alle">Notiz: ${escapen(m.notiz)}</p>` : ""}
      <button class="meldung-weg" data-i="${i}">Löschen</button>
    </div>`
  ).join("");
}

/* Meldungen löschen über Ereignis-Ausbreitung: die Liste wird neu gezeichnet,
   ohne einzelne Knöpfe wieder einzeln zu verdrahten. */
byId("meldungenListe").addEventListener("click", (e) => {
  const b = e.target.closest("button.meldung-weg");
  if (!b) return;
  const liste = meldungenLaden();
  liste.splice(Number(b.dataset.i), 1);
  meldungenSpeichern(liste);
  renderMeldungen();
});

byId("meldungenKopieren").addEventListener("click", async () => {
  const text = RUNDE.meldeGesamtText(meldungenLaden());
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    /* Fallback für Umgebungen ohne Clipboard-Zugriff */
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e2) { alert("Kopieren fehlgeschlagen."); }
    ta.remove();
  }
});

byId("meldungenLoeschen").addEventListener("click", () => {
  const liste = meldungenLaden();
  if (!liste.length) return;
  if (confirm(`Wirklich alle ${liste.length} Meldungen löschen?`)) {
    meldungenSpeichern([]);
    renderMeldungen();
  }
});

byId("meldenBtn").addEventListener("click", meldenOeffnen);
byId("meldenAbbrechen").addEventListener("click", meldenAbbrechen);
byId("meldenSpeichern").addEventListener("click", meldenSpeichernAktion);
byId("meldenGruende").innerHTML = RUNDE.MELDE_GRUENDE.map((g) =>
  `<button type="button" data-wert="${escapen(g)}" aria-pressed="false">${escapen(g)}</button>`).join("");
byId("meldenGruende").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  b.classList.toggle("gewaehlt");
  b.setAttribute("aria-pressed", b.classList.contains("gewaehlt") ? "true" : "false");
  byId("meldenFehler").hidden = true;
});

function renderSummary() {
  const n = state.aufgaben.length;
  const d = STATS.daten;

  /* Einstufungstest („Kann ich schon?"): vollständig richtige Techniken
     gelten als beherrscht und bleiben frei; nichts fließt in die normale
     Statistik. Ja/Nein-Techniken brauchen alle drei Aufgaben richtig. */
  if (state.einstufung != null) {
    const station = state.einstufung;
    const gruppen = einstufungUebernehmen();
    const bestanden = gruppen.filter((g) => g.beantwortet === g.gesamt && g.ok === g.gesamt);
    let html =
      `<p class="ergebnis"><b>Einstufung: ${bestanden.length} von ${gruppen.length} Techniken erkannt.</b></p>` +
      `<p>Richtig gelöste Techniken gelten jetzt als beherrscht — sie werden im Lernpfad
        übersprungen. Falsch gelöste kommen wie gewohnt im Übungsbetrieb.
        Ja/Nein-Techniken zählen nur, wenn alle drei Aufgaben richtig waren.</p>`;
    if (bestanden.length) {
      html += `<details><summary>Anerkannt (${bestanden.length})</summary><ul>` +
        bestanden.map((g) => `<li>${formelHtml(g.titel)}</li>`).join("") +
        `</ul></details>`;
    }
    const st = LERNPFAD.stationDaten()[station];
    html += `<p class="hinweis">Station ${station + 1} (${formelHtml(st.titel)}): ${st.beherrscht}/${st.gesamt} beherrscht.</p>`;
    byId("summaryText").innerHTML = html;
    state.einstufung = null;
    return;
  }

  const techListe = state.protokoll.reduce((acc, p) => {
    const e = acc.find((x) => x.key === p.key);
    if (e) { e.n++; e.ok += p.ok ? 1 : 0; }
    else acc.push({ key: p.key, titel: p.titel, n: 1, ok: p.ok ? 1 : 0 });
    return acc;
  }, []);

  let html = `<p class="ergebnis"><b>${state.richtig} von ${n} richtig.</b>` +
    (state.wied.aufgaben.length
      ? ` Wiederholt: ${state.wied.richtig} von ${state.wied.aufgaben.length} richtig.`
      : "") + `</p>`;

  if (state.modus === 1) {
    html += state.richtig === n
      ? `<p>Fehlerfrei! Laut Trainingsvertrag: noch eine fehlerfreie Runde in Folge → dann beginnt Phase 2 (Tempo).</p>`
      : `<p>Kein Problem — Runde wiederholen ist ausdrücklich erwünscht: Wiederholen festigt.</p>`;
  } else {
    html += EINST.adaptiv
      ? `<p>Nächste Runde passt sich an: Schwächen öfter und leichter, Sicherheit schwerer.</p>`
      : `<p>Feste Stufe: ${STUFEN_NAME[EINST.stufe]}.</p>`;
  }

  if (techListe.length > 1) {
    html += `<details><summary>Techniken dieser Runde</summary><ul>` +
      techListe.map((t) => `<li>${formelHtml(t.titel)} — ${t.ok}/${t.n} ${t.ok === t.n ? "✓" : ""}</li>`).join("") +
      `</ul></details>`;
  }

  html += `<p class="hinweis">🔥 Serie: ${d.serie.anzahl} ${d.serie.anzahl === 1 ? "Tag" : "Tage"} · ` +
    `heute ${d.heute} Aufgaben · gesamt ${d.gesamt}</p>`;
  byId("summaryText").innerHTML = html;
}

/* ---------- Fortschritt ---------- */

function balkenHtml(label, anteil, zusatz, klasse) {
  const p = Math.round(anteil * 100);
  return `<div class="balken-zeile">
    <div class="balken-label"><span>${label}</span><span>${zusatz != null ? zusatz : p + " %"}</span></div>
    <div class="balken"><div class="${klasse || ""}" style="width:${p}%"></div></div>
  </div>`;
}

const KLASSE = { schwach: "schwach", ok: "ok-balken", sicher: "sicher", neu: "" };

function renderFortschritt() {
  const d = STATS.daten;
  byId("progressKopf").innerHTML =
    `<div class="tag-zeile">
      <div class="tag">Serie <b>🔥 ${d.serie.anzahl}</b></div>
      <div class="tag">Heute <b>${d.heute}</b></div>
      <div class="tag">Gesamt <b>${d.gesamt}</b></div>
    </div>`;

  /* Curriculum: Muster des aktiven Tricks */
  const t = aktivTrick();
  let cur = "";
  if (t && t.muster) {
    t.muster.forEach((m) => {
      const key = `t${t.id}:${m.key}`;
      const kl = STATS.klassifikation(key);
      const ema = STATS.beherrschung(key);
      cur += ema != null
        ? balkenHtml(m.name, ema, `${Math.round(ema * 100)} % · ${kl}`, KLASSE[kl])
        : balkenHtml(m.name, 0, "neu", "");
    });
  } else {
    cur = `<p class="leer">Noch kein Curriculum-Trick aktiv.</p>`;
  }
  byId("progressCurriculum").innerHTML = `<h3>Curriculum · Trick ${t ? t.id : "-"}</h3>` + cur;

  /* Lernpfad: eine Balkenzeile je Station + Einstufungstest je Station */
  const lpStationen = LERNPFAD.stationDaten();
  let lpHtml = "";
  lpStationen.forEach((st) => {
    const fertig = st.beherrscht === st.gesamt;
    lpHtml += balkenHtml(
      `Station ${st.idx + 1}: ${formelHtml(st.titel)}`,
      st.beherrscht / st.gesamt,
      `${st.beherrscht}/${st.gesamt} beherrscht`,
      fertig ? "sicher" : ""
    );
    if (!fertig) {
      lpHtml += `<button class="secondary lp-einstufung" data-station="${st.idx}">` +
        `Kann ich schon? — Station ${st.idx + 1} testen</button>`;
    }
  });
  /* P3: Übersicht aller Stationen unter den Balken, darunter der
     Einschub, in den eine angetippte Station aufklappt (Punkt 5). */
  byId("progressLernpfad").innerHTML =
    `<h3>Lernpfad · Station ${LERNPFAD.aktuelleStation() + 1} von ${lpStationen.length}</h3>` + lpHtml +
    `<div id="stationUebersicht" class="station-uebersicht">` +
    KARTE.uebersichtHtml(LERNPFAD.aktuelleStation()) + `</div>` +
    `<div id="stationDetail" class="station-detail"></div>`;

  /* Krypto-Kategorien */
  let katHtml = "";
  KRYPTO_KATS.forEach((kat) => {
    let sumN = 0, sumEma = 0, geuebt = 0, gesamt = 0;
    kat.techniken.forEach((tech) => {
      if (!tech.gen) return;
      gesamt++;
      const key = `${kat.id}:${tech.nr}`;
      const e = d.t[key];
      if (e && e.n > 0) { geuebt++; sumN += e.n; sumEma += e.n * e.ema; }
    });
    const ema = sumN > 0 ? sumEma / sumN : null;
    const kl = ema == null ? "neu" : ema < 0.7 ? "schwach" : ema < 0.9 ? "ok" : "sicher";
    katHtml += ema != null
      ? balkenHtml(KATEGORIE_KURZ[kat.id] || kat.titel, ema, `${Math.round(ema * 100)} % · ${geuebt}/${gesamt} Techniken`, KLASSE[kl])
      : balkenHtml(KATEGORIE_KURZ[kat.id] || kat.titel, 0, `0/${gesamt} Techniken`, "");
  });
  byId("progressKategorien").innerHTML = katHtml;

  /* Schwächen / Stärken */
  const alle = [];
  KRYPTO_KATS.forEach((kat) => kat.techniken.forEach((tech) => {
    if (!tech.gen) return;
    alle.push({ key: `${kat.id}:${tech.nr}`, titel: `Technik ${tech.nr} · ${tech.titel}`, kat: kat.id, prio: tech.prio });
  }));
  const mitDaten = alle.filter((e) => { const x = d.t[e.key]; return x && x.n >= 5; });
  const schwach = mitDaten.filter((e) => STATS.klassifikation(e.key) === "schwach")
    .sort((a, b) => STATS.beherrschung(a.key) - STATS.beherrschung(b.key)).slice(0, 6);
  const stark = mitDaten.filter((e) => STATS.klassifikation(e.key) === "sicher")
    .sort((a, b) => STATS.beherrschung(b.key) - STATS.beherrschung(a.key)).slice(0, 6);

  const tagHtml = (e) => {
    const ema = STATS.beherrschung(e.key);
    const kl = STATS.klassifikation(e.key);
    return `<button class="tag ${kl === "schwach" ? "schwach" : "sicher"}" data-kat="${e.kat}">` +
      `${formelHtml(e.titel)} <b>${Math.round(ema * 100)} %</b></button>`;
  };
  byId("progressSchwaeche").innerHTML = schwach.length
    ? `<div class="tag-zeile">` + schwach.map(tagHtml).join("") + `</div>`
    : `<p class="leer">Noch nichts als „schwach" eingestuft (ab 5 Aufgaben).</p>`;
  byId("progressStaerken").innerHTML = stark.length
    ? `<div class="tag-zeile">` + stark.map(tagHtml).join("") + `</div>`
    : `<p class="leer">Noch nichts als „sicher" eingestuft (≥ 90 % ab 10 Aufgaben).</p>`;

  byId("progress").querySelectorAll("button[data-kat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.kat = b.dataset.kat;
      localStorage.setItem("kr.kat", state.kat);
      startRunde(2);
    })
  );
  /* Einstufungs-Buttons; die Übersichts-Kästchen (.u-kasten) tragen auch
     data-station und klappten hier fälschlich eine Runde auf — ausnehmen. */
  byId("progress").querySelectorAll("button[data-station]:not(.u-kasten)").forEach((b) =>
    b.addEventListener("click", () => {
      state.einstufung = Number(b.dataset.station);
      startRunde(2);
    })
  );
}

/* P3 Punkt 5: Station in der Übersicht antippen → dort klappt eine
   Sektion mit Karte + Technikliste auf (dieselbe Bau-Funktion wie im
   Lexikon „Nach Station"); erneut antippen klappt sie zu. */
byId("progressLernpfad").addEventListener("click", (e) => {
  const k = e.target.closest(".u-kasten");
  if (!k) return;
  const box = byId("stationDetail");
  if (!box) return;
  const idx = String(Number(k.dataset.station));
  if (box.dataset.station === idx) {   /* schon offen: zuklappen */
    box.innerHTML = "";
    delete box.dataset.station;
    return;
  }
  box.dataset.station = idx;
  box.innerHTML = "";
  const g = stationGruppeElement(Number(idx));
  box.appendChild(g);
  g.open = true;                       /* Toggle-Einschub: Karte + Pfeile */
  box.scrollIntoView({ block: "start" });
});

/* ---------- Lexikon ---------- */

let lexikonGerendert = false;
/* P3 Punkt 3: "alle"|"offen"|"beherrscht"|"gesperrt"|"stern3" */
let lexikonFilter = "alle";
/* P3 Punkt 1: Ansicht über dem Lexikon; die Auswahl bleibt gespeichert. */
let lexikonAnsicht =
  localStorage.getItem("kr.lexAnsicht") === "station" ? "station" : "thema";
/* P3 Punkt 6: Stand vor dem Öffnen aus einer Karte — „Zurück" stellt
   Ansicht, Suche, Filter und Scrollposition wieder her. */
let lexikonZurueckStand = null;
/* Q1.4: open-Zustände aller details vor der ersten aktiven Suche/Filter.
   „Alle" + leere Suche stellt sie wieder her; renderLexikon wirft sie
   weg (neue Elemente, frische Grundzustände). */
let lexikonOpenStand = null;

function techStatHtml(key) {
  const e = STATS.daten.t[key];
  if (!e || e.n === 0) return "";
  const ema = Math.round(e.ema * 100);
  return `<span class="stat-badge">${ema} % · ${e.n} Aufgaben</span>`;
}

/* Paket L: Lexikon-Inhalt erst beim Aufklappen umwandeln (Performance,
   das Handy soll nicht haken). Konvertiert nur einmal je Element
   (dataset-Flag), damit ein erneutes Aufklappen nichts doppelt macht.
   Die Suche läuft unverändert über den normalen Text (dataset.such). */
function lexikonInhaltKonvertieren(d) {
  const konvertiere = () => {
    const box = d.querySelector(".trick-inhalt");
    if (box && !box.dataset.formel) {
      box.dataset.formel = "1";
      formelElement(box);
    }
  };
  d.addEventListener("toggle", konvertiere);
  if (d.open) konvertiere();   /* z. B. der aktive Curriculum-Trick */
}

/* ---------- Lexikon-Bausteine (P3 Punkte 1/2, beide Ansichten) ---------- */

/* Zeile je Technik: Name groß, darunter „Nr. · Station", rechts an
   fester Stelle Sterne + Zustand (Zeichen sichtbar, Vorlese-Text
   unsichtbar). Theorie: 📖 statt Sterne/🔒-Logik. */
function lexZeileElement(tech) {
  const theorie = !tech.gen || LERNPFAD.stationVonNr(tech.nr) < 0;
  const station = LERNPFAD.stationVonNr(tech.nr) + 1;
  const z = theorie
    ? { klasse: "theorie", zeichen: "📖", text: "nur zum Lesen" }
    : KARTE.zustand(tech.nr);
  const d = document.createElement("details");
  d.className = "trick lex-zeile";
  d.dataset.tech = tech.nr;       /* Antippen/Ketten suchen genau das */
  d.dataset.prio = tech.prio;
  d.dataset.klasse = z.klasse;    /* für den Filter */
  d.dataset.theorie = theorie ? "1" : "";
  /* P4: Mit ERKLAERUNGEN-Eintrag stehen die drei Ebenen im Detail
     (das alte tech.html entfällt ganz) und das Ergebnisart-Schild steht
     in der Zeile wie im Kopf des Details; ohne Eintrag wie bisher. */
  const erkE = erk(tech.nr);
  const inhalte = erkE
    ? `<p class="ekl-kopf">${schildHtml(tech.nr)}</p>` +
      ebene1Html(tech.nr) + ebene2Html(tech.nr) + ebene3Html(tech.nr)
    : tech.html || "";
  d.innerHTML =
    `<summary>` +
      `<span class="lex-zeile-text">` +
        `<span class="lex-name">${formelHtml(tech.titel)}</span>` +
        `<span class="lex-meta">Nr. ${tech.nr} · ${theorie ? "Theorie" : "Station " + station}</span>` +
      `</span>` +
      `<span class="lex-rechts">` +
        (theorie ? "" : `<span class="lex-stufe">${stufenReiheEinzelHtml(stufeVonNr(tech.nr), false)}</span>`) +
        (theorie ? "" : `<span class="stern-prio">${"★".repeat(tech.prio)}</span>`) +
        `<span class="lex-zustand z-${z.klasse}" aria-hidden="true">${z.zeichen}</span>` +
        `<span class="unsichtbar-text">${escapen(z.text)}</span>` +
        schildHtml(tech.nr) +
      `</span>` +
    `</summary>` +
    /* P3 Punkt 4: Kette vor dem Erklärungstext, immer sichtbar */
    `<div class="trick-inhalt">${tech.gen ? KARTE.ketteHtml(tech.nr) : ""}${inhalte}</div>`;
  /* Suche: P4 — die ERKLAERUNGEN-Texte flach dazu, sonst das html-Feld */
  const erkTexte = [];
  if (erkE) erkSuchText(erkE, erkTexte);
  d.dataset.such = (tech.nr + " " + tech.titel + " " +
    (erkE ? erkTexte.join(" ") : tech.html)).toLowerCase();
  lexikonInhaltKonvertieren(d);
  return d;
}

/* Zugeklappte Gruppe: Name + „x/y beherrscht" im Kopf. */
function lexGruppeElement(name, zaehler, daten) {
  const g = document.createElement("details");
  g.className = "lex-gruppe";
  Object.keys(daten || {}).forEach((k) => {
    if (daten[k] !== "" && daten[k] != null) g.dataset[k] = String(daten[k]);
  });
  g.innerHTML =
    `<summary>` +
      `<span class="lex-gruppe-name">${escapen(name)}</span>` +
      `<span class="lex-gruppe-zaehler">${escapen(zaehler)}</span>` +
    `</summary>`;
  return g;
}

/* Stations-Karte als Einschub unter dem Gruppenkopf: beim ersten
   Aufklappen eingesetzt und vermessen (Punkte 1/5). Idempotent — auch
   ein zusätzliches (manuelles) toggle-Ereignis füllt nichts doppelt. */
function gruppeKarteEinschub(g, idx) {
  const box = document.createElement("div");
  box.className = "k-ebenen-box";
  g.querySelector("summary").after(box);
  g.addEventListener("toggle", () => {
    if (!g.open) return;
    if (!box.dataset.karte) {
      box.dataset.karte = "1";
      box.innerHTML = KARTE.stationHtml(idx);
    }
    KARTE.zeichnen(box);   /* idempotent: bei jedem Aufklappen neu messen */
  });
  return box;
}

/* Stations-Gruppe mit Karte-Einschub + Technik-Zeilen — dieselbe Bau-
   Funktion für Lexikon „Nach Station" und die Fortschritts-Übersicht. */
function stationGruppeElement(idx) {
  const st = LERNPFAD.stationDaten()[idx];
  const g = lexGruppeElement(`Station ${idx + 1}: ${st.titel}`,
    `${st.beherrscht}/${st.gesamt} beherrscht`, { station: idx });
  gruppeKarteEinschub(g, idx);
  st.tech.forEach((nr) => {
    if (LP_TECHNIKEN[nr]) g.appendChild(lexZeileElement(LP_TECHNIKEN[nr]));
  });
  return g;
}

function renderLexikon() {
  const inhalt = byId("lexikonInhalt");
  lexikonOpenStand = null;             /* Q1.4: neue Elemente, alte Merker weg */
  inhalt.innerHTML = "";

  if (lexikonAnsicht === "station") {
    /* P3 Punkt 1: 12 zugeklappte Stations-Gruppen; die Karte kommt beim
       ersten Aufklappen in den Einschub. Reine Theorie (kein Generator
       oder keine Station) als eigene Gruppe ganz unten. */
    LERNPFAD.stationDaten().forEach((st) =>
      inhalt.appendChild(stationGruppeElement(st.idx)));
    const theorie = [];
    KRYPTO_KATS.forEach((kat) => kat.techniken.forEach((t) => {
      if (t.gen && LERNPFAD.stationVonNr(t.nr) >= 0) return;
      theorie.push(t);
    }));
    if (theorie.length) {
      const g = lexGruppeElement("Theorie", "nur zum Lesen", { theorie: "1" });
      theorie.forEach((t) => g.appendChild(lexZeileElement(t)));
      inhalt.appendChild(g);
    }
    byId("lexikonZurueck").hidden = !lexikonZurueckStand;
    lexikonGerendert = true;
    filterLexikon();
    return;
  }

  /* Curriculum-Abschnitt */
  const curDiv = document.createElement("div");
  curDiv.className = "lexikon-kat";
  curDiv.innerHTML = "<h3>Die 6 Grundtricks</h3>";
  TRICKS.forEach((t) => {
    const d = document.createElement("details");
    d.className = "trick";
    d.dataset.bereich = "curriculum";
    /* Q1.6: alle Grundtricks starten zugeklappt (auch der aktive Trick 1) */
    const musterStat = t.muster
      ? t.muster.map((m) => techStatHtml(`t${t.id}:${m.key}`)).filter(Boolean).join(" · ")
      : "";
    d.innerHTML =
      `<summary>Trick ${t.id}: ${formelHtml(t.titel)} ${t.status === "aktiv" ? "🔵" : ""}` +
      (musterStat ? ` <span class="stat-badge">${musterStat}</span>` : "") + `</summary>` +
      `<div class="trick-inhalt">${t.html}</div>`;
    d.dataset.such = (t.titel + " " + t.html).toLowerCase();
    lexikonInhaltKonvertieren(d);
    curDiv.appendChild(d);
  });
  inhalt.appendChild(curDiv);

  /* P3 Punkt 1: Kategorien als zugeklappte Gruppen, Zähler über den
     Zustand (nur Generator-Techniken zählen). */
  KRYPTO_KATS.forEach((kat) => {
    let gesamt = 0, beherrscht = 0;
    kat.techniken.forEach((t) => {
      if (!t.gen) return;
      gesamt++;
      if (KARTE.zustand(t.nr).klasse === "beherrscht") beherrscht++;
    });
    const g = lexGruppeElement(kat.titel, `${beherrscht}/${gesamt} beherrscht`, { kat: kat.id });
    kat.techniken.forEach((t) => g.appendChild(lexZeileElement(t)));
    inhalt.appendChild(g);
  });

  byId("lexikonZurueck").hidden = !lexikonZurueckStand;
  lexikonGerendert = true;
  filterLexikon();
}

/* P3 Punkt 3: Suche und Filter wirken zusammen über beide Ansichten.
   Bei aktivem Suchen/Filtern klappen nur die GRUPPEN auf (Q1.4), die
   Technik-Zeilen (.lex-zeile) bleiben zu; Curriculum-Tricks öffnen wie
   bisher bei Treffern. Gruppen ohne sichtbare Technik verschwinden,
   passt gar nichts, erscheint der Hinweis darunter. Curriculum-Tricks
   sind beherrscht-neutral: nur Suche und „Alle"/„Nur ★★★" erreichen sie.
   Bei „Alle" + leerer Suche kommen die open-Zustände von vor der Suche
   zurück (lexikonOpenStand). */
function filterLexikon() {
  const suche = byId("lexikonSuche").value.trim().toLowerCase();
  const aktiv = !!suche || lexikonFilter !== "alle";
  let treffer = 0;
  if (aktiv && !lexikonOpenStand) {
    lexikonOpenStand = new Map();
    document.querySelectorAll("#lexikonInhalt details").forEach((d) =>
      lexikonOpenStand.set(d, d.open));
  }
  if (!aktiv && lexikonOpenStand) {
    lexikonOpenStand.forEach((open, d) => { if (d.isConnected) d.open = open; });
    lexikonOpenStand = null;
  }
  document.querySelectorAll("#lexikonInhalt details.trick").forEach((d) => {
    const passtSuche = !suche || (d.dataset.such || "").includes(suche);
    let passtFilter;
    if (lexikonFilter === "alle") passtFilter = true;
    else if (d.dataset.bereich === "curriculum") passtFilter = lexikonFilter === "stern3";
    else if (d.dataset.theorie === "1") passtFilter = lexikonFilter === "stern3" && d.dataset.prio === "3";
    else if (lexikonFilter === "stern3") passtFilter = d.dataset.prio === "3";
    else passtFilter = d.dataset.klasse === lexikonFilter;
    const passt = passtSuche && passtFilter;
    d.style.display = passt ? "" : "none";
    if (d.classList.contains("lex-zeile")) {
      if (aktiv) d.open = false;       /* Q1.4: Zeilen bleiben zu, die Gruppe zeigt den Treffer */
    } else if (aktiv) {
      d.open = passt;                  /* Curriculum-Tricks wie bisher */
    }
    if (passt) treffer++;
  });
  document.querySelectorAll("#lexikonInhalt details.lex-gruppe, #lexikonInhalt .lexikon-kat").forEach((g) => {
    const sichtbar = [...g.querySelectorAll("details.trick")].some((d) => d.style.display !== "none");
    g.style.display = sichtbar ? "" : "none";
    if (aktiv && sichtbar) g.open = true;
  });
  byId("lexikonLeer").hidden = treffer > 0;
}

byId("lexikonSuche").addEventListener("input", filterLexikon);

/* P3 Punkte 1/3/6: Kopf des Lexikons per JS aufbauen (index.html bleibt,
   Suche bleibt wie sie ist): „Zurück"-Knopf (nur sichtbar, wenn von
   einer Karte kommend), Umschalter Nach Thema/Nach Station, Hinweis,
   wenn gar nichts passt. */
(function initLexikonKopf() {
  const suche = byId("lexikonSuche");

  const leer = document.createElement("p");
  leer.id = "lexikonLeer";
  leer.className = "lex-leer";
  leer.hidden = true;
  leer.textContent = "Keine Treffer — Suche oder Filter ändern.";
  byId("lexikonInhalt").after(leer);

  const umschalter = document.createElement("div");
  umschalter.id = "lexikonUmschalter";
  umschalter.className = "chips lex-umschalter";
  [["thema", "Nach Thema"], ["station", "Nach Station"]].forEach(([wert, label]) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.dataset.ansicht = wert;
    b.classList.toggle("gewaehlt", wert === lexikonAnsicht);
    b.addEventListener("click", () => {
      if (lexikonAnsicht === wert) return;
      lexikonAnsicht = wert;
      localStorage.setItem("kr.lexAnsicht", wert);
      umschalterMarkieren();
      renderLexikon();
    });
    umschalter.appendChild(b);
  });
  suche.parentElement.insertBefore(umschalter, suche);

  const zurueck = document.createElement("button");
  zurueck.id = "lexikonZurueck";
  zurueck.className = "lex-zurueck secondary";
  zurueck.hidden = true;
  zurueck.textContent = "← Zurück";
  suche.parentElement.insertBefore(zurueck, umschalter);
})();

function umschalterMarkieren() {
  byId("lexikonUmschalter").querySelectorAll("button").forEach((b) =>
    b.classList.toggle("gewaehlt", b.dataset.ansicht === lexikonAnsicht));
}

function filterChipsMarkieren() {
  byId("lexikonFilter").querySelectorAll("button").forEach((b) =>
    b.classList.toggle("gewaehlt", b.dataset.wert === lexikonFilter));
}

(function initLexikonFilter() {
  const chips = byId("lexikonFilter");
  [["alle", "Alle"], ["offen", "Offen"], ["beherrscht", "Beherrscht"],
   ["gesperrt", "Gesperrt"], ["stern3", "Nur ★★★"]].forEach(([wert, label]) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.dataset.wert = wert;
    b.classList.toggle("gewaehlt", wert === "alle");
    b.addEventListener("click", () => {
      lexikonFilter = wert;
      filterChipsMarkieren();
      filterLexikon();
    });
    chips.appendChild(b);
  });
})();

/* P3 Punkt 6: Technik aus einer Karte oder Kette öffnen — Lexikon auf,
   Suche/Filter zur Seite (Stand gemerkt), Zeile aufklappen, hinscrollen.
   „Zurück" stellt Ansicht, Suche, Filter und Scrollposition wieder her. */
function technikOeffnen(nr) {
  const vonFortschritt = !screens.lexikon.classList.contains("active");
  const detail = byId("stationDetail");
  lexikonZurueckStand = {
    /* Q1.3: woher? „fortschritt" → Zurück führt in den Fortschritt-Screen
       zurück (mit derselben offenen Station), sonst ins Lexikon. */
    herkunft: vonFortschritt ? "fortschritt" : "lexikon",
    station: vonFortschritt ? (detail && detail.dataset.station) || null : null,
    ansicht: lexikonAnsicht,
    suche: byId("lexikonSuche").value,
    filter: lexikonFilter,
    scrollY: window.scrollY,
  };
  byId("lexikonZurueck").hidden = false;
  if (vonFortschritt) {
    lexikonAnsicht = "station";          /* Stations-Kontext aufschlagen */
    localStorage.setItem("kr.lexAnsicht", "station");
    umschalterMarkieren();
  }
  byId("lexikonSuche").value = "";
  lexikonFilter = "alle";
  filterChipsMarkieren();
  zeige("lexikon");                      /* baut neu und filtert */
  const d = document.querySelector(`#lexikonInhalt details.lex-zeile[data-tech="${nr}"]`);
  if (d) {
    const g = d.closest("details.lex-gruppe");
    if (g && !g.open) g.open = true;     /* Toggle-Einschub: Karte + Pfeile */
    d.open = true;
    requestAnimationFrame(() => d.scrollIntoView({ block: "start" }));
  }
  /* R1.2: sichtbare Karte sicherheitshalber neu anstoßen — der
     verzoegerte Anlauf in karte.js übernimmt das Timing. */
  sichtbareKarteAnstossen();
}

/* R1.2: die sichtbare Stations-Karte neu anstoßen, ohne synchron ins
   Layout hineinzumessen — zeichnen() wartet selbst (verzoegerter
   Anlauf), bis die Karte sichtbar ist und ihre Größe feststeht. */
function sichtbareKarteAnstossen() {
  const box = screens.lexikon.classList.contains("active")
    ? document.querySelector("#lexikonInhalt details.lex-gruppe[open] .k-ebenen-box")
    : document.querySelector("#stationDetail .k-ebenen-box");
  if (box) KARTE.zeichnen(box);
}

byId("lexikonZurueck").addEventListener("click", () => {
  const s = lexikonZurueckStand;
  lexikonZurueckStand = null;
  byId("lexikonZurueck").hidden = true;
  if (!s) return;
  byId("lexikonSuche").value = s.suche || "";
  lexikonFilter = s.filter || "alle";
  filterChipsMarkieren();
  if (s.ansicht !== lexikonAnsicht) {
    lexikonAnsicht = s.ansicht;
    localStorage.setItem("kr.lexAnsicht", lexikonAnsicht);
    umschalterMarkieren();
    renderLexikon();                     /* versteckt den Knopf wieder */
  } else {
    filterLexikon();
  }
  if (s.herkunft === "fortschritt") {
    /* Q1.3: zurück zum Fortschritt-Screen, dieselbe Station wieder offen.
       zeige() baut #stationDetail frisch; der Einschub wird synchron
       gefüllt (wie im toggle-Handler, idempotent gegen das spätere
       toggle-Ereignis), damit Karte und Höhe sofort stimmen. */
    zeige("progress");
    const box = byId("stationDetail");
    if (box && s.station != null) {
      box.dataset.station = s.station;
      box.innerHTML = "";
      const g = stationGruppeElement(Number(s.station));
      box.appendChild(g);
      g.open = true;
      const einschub = g.querySelector(".k-ebenen-box");
      if (einschub) {
        if (!einschub.dataset.karte) {
          einschub.dataset.karte = "1";
          einschub.innerHTML = KARTE.stationHtml(Number(s.station));
        }
        KARTE.zeichnen(einschub);
      }
    }
    window.scrollTo(0, Number(s.scrollY) || 0);
    /* R1.2: Karte im Fortschritt-Screen neu anstoßen (verzoegerter
       Anlauf übernimmt das Timing, falls die Größe noch nicht feststeht) */
    sichtbareKarteAnstossen();
    return;
  }
  window.scrollTo(0, Number(s.scrollY) || 0);
  /* R1.2: Karte der offenen Lexikon-Gruppe neu anstoßen — „Zurück" darf
     die Pfeile nicht verschwinden lassen (verzoegerter Anlauf übernimmt
     das Timing, falls die Karte gerade erst sichtbar wird). */
  sichtbareKarteAnstossen();
});

/* P3 Punkt 6: Klicks auf Kästchen der Stations-Karte und Kasten in
   Ketten öffnen die Technik — Ereignis-Ausbreitung, beide Bildschirme. */
function kartenKlick(e) {
  const b = e.target.closest(".k-kasten, .kette-kasten, .kette-hier");
  if (!b) return;
  const nr = Number(b.dataset.tech);
  if (Number.isInteger(nr) && LP_TECHNIKEN[nr]) technikOeffnen(nr);
}
byId("lexikon").addEventListener("click", kartenKlick);
byId("progress").addEventListener("click", kartenKlick);

/* ---------- P4: Drei Ebenen (ERKLAERUNGEN, erklaerungen.js) ---------- */

/* Eintrag holen. erklaerungen.js fehlt (alter Cache) → null; alle
   Renderer fällen dann auf das alte Verhalten zurück. */
function erk(nr) {
  return (typeof ERKLAERUNGEN !== "undefined" && ERKLAERUNGEN && ERKLAERUNGEN[nr]) || null;
}

/* Ergebnisart als kleines Schild; nur bei den Techniken mit Eintrag
   (kein Eintrag → kein Schild). */
const SCHILD_TEXT = {
  exakt: "Exakt", naeherung: "Näherung", schranke: "Schranke",
  "ja-nein": "Ja/Nein", merkswert: "Merkwert",
};

function schildHtml(nr) {
  const e = erk(nr);
  if (!e) return "";
  return `<span class="schild">${escapen(SCHILD_TEXT[e.art] || e.art)}</span>`;
}

/* ---------- Paket S/SL: Lernkarte zeigt zuerst die Aufgabe ---------- */

/* Beispielaufgabe aus gen(1): je Technik EINMAL gezogen und gecacht —
   Neuzeichnen (Drehen, Zurückkehren) zeigt dasselbe Beispiel. Ist die
   gezogene frage zufällig genau die erste echte Aufgabe (a.frage steht
   beim Karten-Zeichnen schon fest), wird neu gezogen — höchstens
   10 Versuche; bleibt sie erhalten, zeigt die Karte das Cached-Beispiel. */
const lernkarteBeispiele = new Map();

function lernkarteBeispiel(nr, ersteFrage) {
  const quelle = LP_TECHNIKEN[nr];
  if (!quelle || typeof quelle.gen !== "function") return null;
  const gleich = (f) => ersteFrage != null && String(f) === String(ersteFrage);
  let bsp = lernkarteBeispiele.get(nr) || null;
  if (!bsp || gleich(bsp.frage)) {
    for (let versuch = 0; versuch < 10; versuch++) {
      let task = null;
      try { task = quelle.gen(1); } catch (err) { task = null; }
      if (!task || !task.frage || !Array.isArray(task.schritte) ||
          !task.schritte.length || task.antwort == null || task.antwort === "") continue;
      if (gleich(task.frage)) continue;   /* nie die erste echte Aufgabe */
      bsp = task;
      lernkarteBeispiele.set(nr, bsp);
      break;
    }
  }
  return bsp;
}

/* Reine Rechnung: nur Zahlen, Rechenzeichen, Klammern, „?“ — ohne Wörter.
   Erst dann zeigt die Ergebnis-Zeile die Aufgabe selbst (SN1). */
function aufgabeOhneWoerter(frage) {
  return /^[0-9\s+\-−×÷·/()=.,^√%?²³¹⁰⁴⁵⁶⁷⁸⁹⁻:]+$/.test(String(frage));
}

/* SN1.4: „=?“ → „= ?“ — vor das Fragezeichen gehört ein Abstand. */
function aufgabeText(frage) {
  return String(frage).replace(/=\s*\?/g, "= ?").trim();
}

/* Ergebnis-Zeile der Lernkarte (SN1): Reine Rechnung → Aufgabe mit
   gefülltem „?“ („76 + ? = 100“ → „76 + 24 = 100“), sonst nur
   „Ergebnis: …“ ohne die lange Frage. Die Antwort kommt aus derselben
   Formatierung wie „Richtig wäre …“ (antwortText). */
function lernkarteErgebnisHtml(task) {
  const wert = antwortText(task);
  const frage = aufgabeText(task.frage);
  let text;
  if (aufgabeOhneWoerter(frage)) {
    const gefuellt = frage.replace(/\?/g, wert);
    text = /\?/.test(frage) || /=/.test(frage)
      ? `Also: ${gefuellt}`
      : `Also: ${gefuellt} = ${wert}`;
  } else {
    text = `Ergebnis: ${wert}`;
  }
  return `<p class="ekl-block lernkarte-ergebnis"><b>${formelHtml(text)}</b></p>`;
}

/* „Beispielaufgabe:"-Kasten — fertig konvertiert (formelHtml), darf
   NICHT durch formelElement laufen (doppelte KaTeX-Ausgabe). Label und
   Kasten in einer Gruppe, damit der Flex-Abstand der Karte nicht
   dazwischen greift. */
function lernkarteAufgabeKasten(frage) {
  const text = aufgabeText(frage);
  const klasse = text.length > 36 ? "lernkarte-aufgabe lang" : "lernkarte-aufgabe";
  return `<div class="lernkarte-aufgabe-gruppe">` +
    `<p class="ekl-stich lernkarte-aufgabe-stich">Beispielaufgabe:</p>` +
    `<div class="${klasse}">${formelHtml(text)}</div></div>`;
}

/* html-Feld teilen: „Idee“ ist alles VOR dem ersten „Beispiel:“-Absatz,
   der Rest alles DANACH — ohne die „Sonderfall"-Absätze (die bleiben
   allein im Lexikon). Ohne „Beispiel:": alles Idee, kein Rest. */
function htmlIdeeUndRest(html) {
  const s = String(html || "");
  const strip = (x) => x.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const re = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(s))) {
    if (!/^Beispiel\s*:/.test(strip(m[1]))) continue;
    const idee = s.slice(0, m.index);
    const danach = s.slice(m.index + m[0].length);
    const rest = danach.replace(/<p[^>]*>\s*(?:<b>)?\s*Sonderf[aä]lle?\s*:[\s\S]*?<\/p>/g, "");
    return { idee, rest };
  }
  return { idee: s, rest: "" };
}

/* Aufbau der Lernkarte — die Aufgabe zuerst. e1-Karte: feste
   Beispielaufgabe aus e1.aufgabe (alles aus ebene1Html). Übrige Karten
   (html-Feld): Idee vor „Beispiel:", vorgerechnetes Beispiel aus gen(1),
   Ergebnis, danach der Rest ohne „Sonderfall". Fehlt in e1 das
   aufgabe-Feld, zieht ebenfalls gen(1) (Punkt 3: Cache, nie doppelt). */
function lernkarteAufbauen(a) {
  const e = erk(a.nr);
  const mitAufgabeFeld = !!(e && e.e1 && typeof e.e1.aufgabe === "string" &&
    e.e1.aufgabe.trim() !== "");
  let kopf = "", inhalt = "", loesung = "", rest = "";
  if (mitAufgabeFeld) {
    inhalt = `<div class="lernkarte-inhalt lernkarte-text">${ebene1Html(a.nr)}</div>`;
  } else {
    const bsp = lernkarteBeispiel(a.nr, a.frage);
    if (e && e.e1) {
      /* e1 ohne aufgabe-Feld: Text aus e1, Beispiel aus gen(1) */
      inhalt = `<div class="lernkarte-inhalt lernkarte-text">${ebene1Html(a.nr, true)}</div>`;
    } else {
      const teile = htmlIdeeUndRest(a.lernkarteHtml || "");
      if (teile.idee.trim()) inhalt = `<div class="lernkarte-inhalt lernkarte-text">${teile.idee}</div>`;
      /* Prüfer-Fund SL: der Rest ist oft nur Weißraum zwischen den
         „Sonderfall"-Absätzen — dann gar keinen gerahmten Kasten
         erzeugen (nicht einmal ein leeres Element). Gezählt wird
         echter Text, nicht die Tags. */
      rest = teile.rest.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim()
        ? teile.rest : "";
    }
    if (bsp) {
      kopf = lernkarteAufgabeKasten(bsp.frage);
      loesung = `<div class="lernkarte-loesung">` +
        schritteBoxHtml(bsp.schritte, true) + lernkarteErgebnisHtml(bsp) + `</div>`;
    }
    if (rest) rest = `<div class="lernkarte-inhalt lernkarte-text">${rest}</div>`;
  }
  return `<h3>Neu: ${formelHtml(a.titel)}</h3>` + kopf + inhalt + loesung + rest +
    `<button id="karteVerstanden" class="primary">Verstanden – jetzt selbst rechnen</button>`;
}

/* Ebene 1 — kompakt (Lernkarte, etwa 1 Minute). Textbausteine escapen
   und als Text einsetzen; formelElement wandelt hinterher in-place
   (Textnotation → KaTeX), gleich wie beim .trick-inhalt. bildHtml ist
   fertiges HTML (erklaerungen.js) und kommt direkt unter dem Ergebnis.
   Paket S/SL: Reihenfolge Beispielaufgabe → Idee → Schritte → Ergebnis
   → Grafik → Rest (Aufpassen). ohneSchritte (Karten-Fallback, wenn e1
   kein aufgabe-Feld hat): die e1-Schritte entfallen, gen(1) zeigt sie. */
function ebene1Html(nr, ohneSchritte) {
  const e = erk(nr);
  if (!e || !e.e1) return "";
  const t = e.e1;
  const aufgabe = typeof t.aufgabe === "string" ? t.aufgabe.trim() : "";
  const beispiel = (!ohneSchritte && Array.isArray(t.beispiel)) ? t.beispiel : [];
  let h = `<div class="ekl">`;
  if (aufgabe) {
    h += `<p class="ekl-stich lernkarte-aufgabe-stich">Beispielaufgabe:</p>` +
      `<div class="lernkarte-aufgabe${aufgabe.length > 36 ? " lang" : ""}">${escapen(aufgabe)}</div>`;
  }
  if (t.idee) h += `<p class="ekl-block ekl-idee"><span class="ekl-stich">Idee:</span> ${escapen(t.idee)}</p>`;
  if (beispiel.length) {
    h += `<div class="ekl-block ekl-beispiel"><span class="ekl-stich">Schritte:</span><ol class="ekl-beispiel-schritte">`;
    beispiel.forEach((b) => {
      h += `<li class="ekl-beispiel-schritt">` +
        `<span class="ekl-formel">${escapen(String((b && b.schritt) || ""))}</span>` +
        (b && b.gedanke ? ` <span class="ekl-gedanke">${escapen(b.gedanke)}</span>` : "") +
        `</li>`;
    });
    h += `</ol></div>`;
  }
  if (aufgabe) {
    const antwort = e1Antwort(nr, aufgabe);
    /* Das „?" der Aufgabe wird durch die Antwort ersetzt — „= ?" liefert
       „= 245", „≈ ?" liefert „≈ 20,08" (bei Genähertem bleibt ≈). */
    const vorder = aufgabe.includes("?")
      ? aufgabe.replace(/\?\s*$/, "").trim()
      : `${aufgabe} =`;
    const kern = antwort != null
      ? `${vorder} ${String(antwort).replace(".", ",")}`
      : (beispiel.length ? String(beispiel[beispiel.length - 1].schritt || "") : "");
    if (kern) h += `<p class="ekl-block lernkarte-ergebnis">Also: ${escapen(kern)}</p>`;
  }
  if (e.bildHtml) h += e.bildHtml;
  if (t.erkennen) h += `<p class="ekl-block ekl-erkennen"><span class="ekl-stich">Erkennen:</span> ${escapen(t.erkennen)}</p>`;
  if (t.aufpassen) {
    h += `<div class="ekl-block ekl-aufpassen"><span class="ekl-stich">Aufpassen:</span>` +
      `<p class="ekl-falsch"><span class="ekl-zeichen" aria-hidden="true">✗</span> ${escapen(t.aufpassen.falsch || "")}</p>` +
      `<p class="ekl-richtig"><span class="ekl-zeichen" aria-hidden="true">✓</span> ${escapen(t.aufpassen.richtig || "")}</p></div>`;
  }
  if (t.merksatz) h += `<p class="ekl-block ekl-merksatz"><span class="ekl-stich">Merksatz:</span> ${escapen(t.merksatz)}</p>`;
  return h + `</div>`;
}

/* Ergebnis der festen Beispielaufgaben der 6 e1-Karten (1, 4, 34, 113,
   117, 134) — dieselbe Auswertung wie tools/test-lernkarten.js
   (erwarteteAntwort, Regel 1f). null, wenn die Aufgabe nicht lesbar ist;
   die Ergebnis-Zeile fällt dann auf die letzte schritte-Zeile zurück. */
function e1Antwort(nr, aufgabe) {
  const s = String(aufgabe);
  const zahl = (x) => parseFloat(String(x).replace(",", "."));
  if (nr === 1) {
    const m = s.match(/(\d+(?:,\d+)?)\s*\+\s*(\d+(?:,\d+)?)/);
    return m ? zahl(m[1]) + zahl(m[2]) : null;
  }
  if (nr === 4) {
    const m = s.match(/(\d+(?:,\d+)?)\s*−\s*(\d+(?:,\d+)?)/);
    return m ? zahl(m[1]) - zahl(m[2]) : null;
  }
  if (nr === 34) {
    const m = s.match(/(\d+)\s*÷\s*(\d+)/);
    if (!m || +m[2] === 0 || +m[1] % +m[2] !== 0) return null;
    return +m[1] / +m[2];
  }
  if (nr === 113) {
    const m = s.match(/(\d+)\s*⁻¹\s*mod\s*(\d+)/);
    if (!m) return null;
    const basis = +m[1], mod = +m[2];
    for (let x = 1; x < mod; x++) if ((basis * x) % mod === 1) return x;
    return null;
  }
  if (nr === 117) {
    const paar = [];
    let m;
    const re = /≡\s*(\d+)\s*\(mod\s*(\d+)\)/g;
    while ((m = re.exec(s))) paar.push([+m[1], +m[2]]);
    if (paar.length < 2) return null;
    const r1 = paar[0][0], m1 = paar[0][1], r2 = paar[1][0], m2 = paar[1][1];
    for (let k = 0; k < m2; k++) {
      const x = r1 + k * m1;
      if ((x - r2) % m2 === 0) return x;
    }
    return null;
  }
  if (nr === 134) {
    const m = s.match(/√\s*(\d+(?:,\d+)?)/);
    if (!m) return null;
    const n = zahl(m[1]);
    let anker = Math.round(Math.sqrt(n));
    for (const k of [anker - 1, anker, anker + 1]) {
      if (Math.abs(n - k * k) < Math.abs(n - anker * anker)) anker = k;
    }
    if (anker < 1) return null;
    return Math.round((anker + (n - anker * anker) / (2 * anker)) * 100) / 100;
  }
  return null;
}

/* Ebene 2 — Begründen. Fehlende optionale Felder bleiben weg. */
function eklListe(items) {
  if (!Array.isArray(items) || !items.length) return "";
  return `<ul class="ekl-liste">` +
    items.map((s) => `<li>${escapen(String(s))}</li>`).join("") + `</ul>`;
}

function ebene2Html(nr) {
  const e = erk(nr);
  if (!e || !e.e2) return "";
  const t = e.e2;
  let h = `<div class="ekl ekl-e2">`;
  if (t.regel) h += `<p class="ekl-block ekl-regel"><span class="ekl-stich">Regel:</span> ${escapen(t.regel)}</p>`;
  const warum = eklListe(t.warum);
  if (warum) h += `<div class="ekl-block ekl-warum"><span class="ekl-stich">Warum gilt sie?</span>${warum}</div>`;
  if (t.bedingungen) h += `<p class="ekl-block ekl-bedingungen"><span class="ekl-stich">Bedingungen:</span> ${escapen(t.bedingungen)}</p>`;
  if ((e.art === "naeherung" || e.art === "schranke") && t.genau) {
    h += `<div class="ekl-block ekl-genau"><span class="ekl-stich">Genau oder genähert?</span> ${escapen(t.genau)}</div>`;
  }
  if (t.sonderfaelle) h += `<p class="ekl-block ekl-sonderfaelle"><span class="ekl-stich">Sonderfälle:</span> ${escapen(t.sonderfaelle)}</p>`;
  if (t.grenzen) h += `<p class="ekl-block ekl-grenzen"><span class="ekl-stich">Grenzen:</span> ${escapen(t.grenzen)}</p>`;
  if (t.kontrolle) h += `<p class="ekl-block ekl-kontrolle"><span class="ekl-stich">Kontrolle:</span> ${escapen(t.kontrolle)}</p>`;
  if (t.kryptografie) h += `<p class="ekl-block ekl-krypto"><span class="ekl-stich">Kryptografie:</span> ${escapen(t.kryptografie)}</p>`;
  return h + `</div>`;
}

/* tex-Felder (fertiges LaTeX) NUR per KaTeX — nie durch formelElement,
   das würde das LaTeX selbst als Textnotation anfassen. Fehlschlag →
   roher Text in <code>, nie eine leere Anzeige. */
function eklTexHtml(tex) {
  let innen = "";
  try {
    if (typeof katex !== "undefined" && katex && typeof katex.renderToString === "function") {
      innen = katex.renderToString(tex, { throwOnError: true, strict: false, displayMode: true });
    }
  } catch (e) { /* fällt auf den rohen Text zurück */ }
  return `<span class="ekl-tex">${innen || `<code>${escapen(tex)}</code>`}</span>`;
}

/* Ebene 3 — Beweisen, als details ZUGEKLAPPT (nur 113, 117, 134). */
function ebene3Html(nr) {
  const e = erk(nr);
  if (!e || !e.e3) return "";
  const t = e.e3;
  let h = `<details class="ekl-beweis">` +
    `<summary>Warum das gilt — Beweis (aufklappen)</summary>` +
    `<div class="ekl-beweis-inhalt">`;
  if (t.aussage) h += `<p class="ekl-block ekl-aussage"><span class="ekl-stich">Aussage:</span> ${escapen(t.aussage)}</p>`;
  if (t.idee) h += `<p class="ekl-block ekl-beweis-idee"><span class="ekl-stich">Beweisidee:</span> ${escapen(t.idee)}</p>`;
  if (Array.isArray(t.beweis) && t.beweis.length) {
    h += `<ol class="ekl-beweis-liste">`;
    t.beweis.forEach((s) => {
      if (!s) return;
      const kern = s.tex != null && s.tex !== ""
        ? eklTexHtml(s.tex)
        : escapen(String(s.schritt || ""));
      h += `<li>${kern}` +
        (s.grund ? ` <span class="ekl-grund">— ${escapen(String(s.grund))}</span>` : "") +
        `</li>`;
    });
    h += `</ol>`;
  }
  if (Array.isArray(t.bedingungen) && t.bedingungen.length) {
    h += `<div class="ekl-block ekl-bedingungen-wo">` +
      `<span class="ekl-stich">Wo wird welche Bedingung benutzt?</span><ul class="ekl-liste">` +
      t.bedingungen.map((b) =>
        `<li><span class="ekl-bedingung">${escapen(String((b && b.bedingung) || ""))}</span>` +
        (b && b.schritt != null && b.schritt !== "" ? ` → Schritt ${escapen(String(b.schritt))}` : "") +
        `</li>`).join("") +
      `</ul></div>`;
  }
  if (t.zahlenbeispiel) h += `<p class="ekl-block ekl-zahlenbeispiel"><span class="ekl-stich">Am Zahlenbeispiel:</span> ${escapen(t.zahlenbeispiel)}</p>`;
  if (t.folgerungen) h += `<p class="ekl-block ekl-folgerungen"><span class="ekl-stich">Folgerungen:</span> ${escapen(t.folgerungen)}</p>`;
  return h + `</div></details>`;
}

/* Suche: ERKLAERUNGEN-Texte flach als String (bildHtml ausgenommen). */
function erkSuchText(wert, out) {
  if (wert == null) return;
  if (typeof wert === "string") { out.push(wert); return; }
  if (Array.isArray(wert)) { wert.forEach((w) => erkSuchText(w, out)); return; }
  if (typeof wert === "object") {
    for (const k in wert) {
      if (k === "bildHtml") continue;
      erkSuchText(wert[k], out);
    }
    return;
  }
  out.push(String(wert));
}

/* P4 Punkt 5 + Q2 Punkt 2: Bild-Bausteine — die Kette (bei 113) wechselt
   Schritte mit „Weiter"/„Zurück"; frühere Schritte bleiben stehen
   (kumulativ — nur das Ende wandert weiter), der Zähler zeigt
   „Schritt k von n".
   Ereignis-Ausbreitung, gilt in Lernkarte und Lexikon. Keine
   Animation, also funktioniert es auch bei „Bewegung reduzieren";
   der Zahlenstrahl ist statisch und braucht keinen Code. */
document.addEventListener("click", (e) => {
  const b = e.target.closest(".bild-btn[data-bild-richtung]");
  if (!b) return;
  const bild = b.closest(".bild");
  if (!bild) return;
  const schritte = bild.querySelectorAll(".bild-schritt[data-bildschritt]");
  if (!schritte.length) return;
  let sichtbar = 0;
  schritte.forEach((s, i) => { if (!s.hidden) sichtbar = i; });
  sichtbar = b.dataset.bildRichtung === "zurueck"
    ? Math.max(0, sichtbar - 1)
    : Math.min(schritte.length - 1, sichtbar + 1);
  schritte.forEach((s, i) => { s.hidden = i > sichtbar; });
  const z = bild.querySelector(".bild-zaehler");
  if (z) z.textContent = "Schritt " + (sichtbar + 1) + " von " + schritte.length;
});

/* ---------- Einstellungen ---------- */

function chipsMarkieren(id, wert) {
  byId(id).querySelectorAll("button").forEach((b) =>
    b.classList.toggle("gewaehlt", b.dataset.wert === String(wert))
  );
}

function initChips(id, apply) {
  byId(id).querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => { apply(b.dataset.wert); renderEinstellungen(); renderHome(); })
  );
}

function renderEinstellungen() {
  chipsMarkieren("einstErklaerung", EINST.erklaerung);
  chipsMarkieren("einstAnzahl", EINST.anzahl);
  chipsMarkieren("einstAdaptiv", EINST.adaptiv ? "an" : "aus");
  chipsMarkieren("einstNurDrei", EINST.nurDrei ? "drei" : "alle");
  chipsMarkieren("einstFrei", EINST.freiesUeben ? "frei" : "aus");
  byId("einstStufe").hidden = EINST.adaptiv;
  chipsMarkieren("einstStufe", EINST.stufe);
}

initChips("einstErklaerung", (w) => { EINST.erklaerung = w; einstellungenSpeichern(); });
initChips("einstAnzahl", (w) => { EINST.anzahl = Number(w); einstellungenSpeichern(); });
initChips("einstAdaptiv", (w) => { EINST.adaptiv = w === "an"; einstellungenSpeichern(); });
initChips("einstStufe", (w) => { EINST.stufe = Number(w); einstellungenSpeichern(); });
initChips("einstNurDrei", (w) => { EINST.nurDrei = w === "drei"; einstellungenSpeichern(); });
initChips("einstFrei", (w) => { EINST.freiesUeben = w === "frei"; einstellungenSpeichern(); });

byId("exportBtn").addEventListener("click", () => {
  byId("statistikText").value = STATS.exportieren();
});
byId("importBtn").addEventListener("click", () => {
  try {
    STATS.importieren(byId("statistikText").value);
    alert("Statistik importiert.");
  } catch (e) {
    alert("Import fehlgeschlagen: " + e.message);
  }
});
byId("resetBtn").addEventListener("click", () => {
  if (confirm("Wirklich die komplette Statistik UND den Lernpfad zurücksetzen? (Fortschritt, Freischaltungen und Einstufungen gehen verloren)")) {
    STATS.zuruecksetzen();
    LERNPFAD.zuruecksetzen();
    SCHWIERIGKEIT.speicherLeeren();   /* TN2.2: Frage-Gedächtnis mit leeren */
    alert("Statistik und Lernpfad zurückgesetzt.");
  }
});

/* ---------- Echte Tastatur (für Tests am PC) ---------- */

document.addEventListener("keydown", (e) => {
  if (!screens.practice.classList.contains("active")) return;
  /* M2: In einem Eingabefeld (Notiz im Melden-Dialog, Statistik-Import) darf
     Enter/Ziffern nichts auslösen — die normale Feldbedienung bleibt. */
  if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
  if (!byId("meldenBox").hidden) return;   /* Meldungs-Dialog: keine Spiel-Tasten */
  if (!byId("lernkarte").hidden) return;   /* Lernkarte: erst „Verstanden" */
  if (!byId("feedback").hidden) {
    if (e.key === "Enter") { e.preventDefault(); weiter(); }
    return;
  }
  const a = aktuelleAufgabe();
  if (!a) return;
  const erlaubt = new Set(LAYOUTS[a.format] || LAYOUTS.int);
  if (/^[0-9]$/.test(e.key) && erlaubt.has(e.key)) taste(e.key);   /* Prüfer-Fund 4: Ja/Nein hat keine Tasten */
  else if (e.key === "Backspace") taste("⌫");
  else if (e.key === "Enter") { e.preventDefault(); taste("OK"); }
  else if ((e.key === "," || e.key === ".") && erlaubt.has(",")) taste(",");
  else if (e.key === "-" && erlaubt.has("−")) taste("−");
  else if (e.key === "/" && erlaubt.has("/")) taste("/");
  else if ((e.key === "*" || e.key.toLowerCase() === "x") && erlaubt.has("×")) taste("×");
  else if (e.key.toLowerCase() === "r" && erlaubt.has("R")) taste("R");
  else if (/^[a-fA-F]$/.test(e.key) && erlaubt.has(e.key.toUpperCase())) taste(e.key.toUpperCase());
  else if ((e.key === "(" || e.key === ")") && erlaubt.has(e.key)) taste(e.key);
});

/* ---------- Service Worker → Offline-Nutzung + Versions-Hinweis (M3) ---------- */

let letztesSWUpdate = 0;         /* Drossel: höchstens 1 Prüfung je 10 Minuten */
let neueVersionBereit = false;   /* neuer Service Worker wartet */
let ersterBesuch = "serviceWorker" in navigator && location.protocol.startsWith("http") &&
  navigator.serviceWorker.controller == null;

function neueVersionZeigen() {
  if (!neueVersionBereit) return;
  /* Nie während einer Runde; Spec M3: nur Startseite und Optionen */
  if (screens.practice.classList.contains("active")) return;
  if (!screens.home.classList.contains("active") &&
      !screens.einstellungen.classList.contains("active")) return;
  byId("updateHinweis").hidden = false;
}

function swUpdatePruefen() {
  const jetzt = Date.now();
  if (jetzt - letztesSWUpdate < 10 * 60 * 1000) return;   /* ≤ 1 je 10 min */
  letztesSWUpdate = jetzt;
  if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
  navigator.serviceWorker.getRegistration().then((reg) => {
    /* N7 (AUFTRAG 234): das Promise von update() zurückgeben, damit der
       Catch darunter auch offline-Schläge von update() selbst bekommt —
       sonst steht der Fehler unhandled in der Konsole. */
    if (reg) return reg.update();
  }).catch(() => { /* offline: nichts tun */ });
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
  swUpdatePruefen();   /* beim Start */
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (ersterBesuch) { ersterBesuch = false; return; }   /* kein Hinweis beim ersten Besuch */
    neueVersionBereit = true;
    neueVersionZeigen();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) swUpdatePruefen();   /* zurückgekehrt */
  });
}
/* „Neu laden" lädt NUR der Knopf — nie von selbst. */
byId("updateLaden").addEventListener("click", () => location.reload());
byId("versionZeile").textContent = "Version " + APP_VERSION;

/* ---------- Start ---------- */
LERNPFAD.bereit();   /* alte Bestände ohne geschafft-Feld ableiten */
renderHome();
renderEinstellungen();
zeige("home");
