"use strict";

/* Kopfrechnen-Trainer – Ablauflogik:
   Bildschirme wechseln, Runde spielen, Eingaben prüfen, Trick-Lexikon anzeigen. */

const byId = (id) => document.getElementById(id);

/* ---- Zustand der laufenden Runde ---- */
const state = { aufgaben: [], idx: 0, richtig: 0, eingabe: "" };

/* Aktiver Trick kommt aus tricks.js (dort steht auch der Aufgabengenerator) */
const TRICK = TRICKS.find((t) => t.status === "aktiv");

/* ---- Bildschirme ---- */
const screens = {
  home: byId("home"),
  practice: byId("practice"),
  summary: byId("summary"),
  tricks: byId("tricks"),
};

function zeige(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  // Reiter-Markierung: Übung/Ergebnis gehören zum Reiter "Üben"
  const tab = name === "practice" || name === "summary" ? "home" : name;
  document.querySelectorAll("header button").forEach((b) =>
    b.setAttribute("aria-current", b.dataset.nav === tab ? "true" : "false")
  );
}

document.querySelectorAll("[data-nav]").forEach((b) =>
  b.addEventListener("click", () => zeige(b.dataset.nav))
);

/* ---- Startbildschirm ---- */
byId("trickName").textContent = `Trick ${TRICK.id}: ${TRICK.titel}`;
byId("startBtn").addEventListener("click", startRunde);
byId("nochmalBtn").addEventListener("click", startRunde);

/* ---- Tastenfeld ---- */
const TASTEN = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "OK"];

function keypadBauen() {
  const keypad = byId("keypad");
  TASTEN.forEach((t) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.setAttribute("aria-label", t === "⌫" ? "Löschen" : t === "OK" ? "Antwort prüfen" : t);
    b.addEventListener("click", () => taste(t));
    keypad.appendChild(b);
  });
}

function taste(t) {
  if (t === "OK") { pruefen(); return; }
  if (t === "⌫") state.eingabe = state.eingabe.slice(0, -1);
  else if (state.eingabe.length < 5) state.eingabe += t;
  byId("antwortAnzeige").textContent = state.eingabe || "–";
}

/* ---- Runde ---- */
function startRunde() {
  state.aufgaben = TRICK.runde();
  state.idx = 0;
  state.richtig = 0;
  zeige("practice");
  zeigeAufgabe();
}

function zeigeAufgabe() {
  const a = state.aufgaben[state.idx];
  state.eingabe = "";
  byId("fortschritt").textContent =
    `Aufgabe ${state.idx + 1} von ${state.aufgaben.length} · Trick ${TRICK.id}: ${TRICK.titel}`;
  byId("aufgabe").textContent = a.frage;
  byId("antwortAnzeige").textContent = "–";
  byId("feedback").hidden = true;
  byId("feedback").className = "feedback";
  byId("weiterBtn").hidden = true;
  byId("keypad").classList.remove("aus");
}

function pruefen() {
  if (!state.eingabe) return;                     // leere Eingabe: nichts tun
  const a = state.aufgaben[state.idx];
  const ok = Number(state.eingabe) === a.antwort;
  if (ok) state.richtig++;

  const fb = byId("feedback");
  fb.className = "feedback " + (ok ? "ok" : "falsch");
  fb.innerHTML = ok
    ? `<p><b>Richtig!</b></p><p class="weg">Schneller Weg: ${a.weg}</p>`
    : `<p><b>Falsch.</b> Richtig ist <b>${a.antwort}</b>.</p><p class="weg">Schneller Weg: ${a.weg}</p>`;
  fb.hidden = false;
  byId("keypad").classList.add("aus");            // Tasten sperren
  byId("weiterBtn").hidden = false;
}

function weiter() {
  state.idx++;
  if (state.idx < state.aufgaben.length) { zeigeAufgabe(); return; }
  const n = state.aufgaben.length;
  byId("summaryText").innerHTML =
    `<p class="ergebnis"><b>${state.richtig} von ${n} richtig.</b></p>` +
    (state.richtig === n
      ? `<p>Fehlerfrei! Laut Trainingsvertrag: noch eine fehlerfreie Runde in Folge → dann beginnt Phase 2 (Tempo).</p>`
      : `<p>Kein Problem — Runde wiederholen ist ausdrücklich erwünscht: Wiederholen festigt.</p>`);
  zeige("summary");
}

byId("weiterBtn").addEventListener("click", weiter);

/* ---- Trick-Lexikon ---- */
const liste = byId("trickListe");
TRICKS.forEach((t) => {
  const d = document.createElement("details");
  d.className = "trick";
  if (t.status === "aktiv") d.open = true;
  d.innerHTML =
    `<summary>Trick ${t.id}: ${t.titel} ${t.status === "aktiv" ? "🔵" : ""}</summary>` +
    `<div class="trick-inhalt">${t.html}</div>`;
  liste.appendChild(d);
});

/* ---- Echte Tastatur (für Tests am PC) ---- */
document.addEventListener("keydown", (e) => {
  if (!screens.practice.classList.contains("active")) return;
  if (!byId("feedback").hidden) {        // Antwort ist schon geprüft
    if (e.key === "Enter") weiter();
    return;
  }
  if (/^[0-9]$/.test(e.key)) taste(e.key);
  else if (e.key === "Backspace") taste("⌫");
  else if (e.key === "Enter") taste("OK");
});

/* ---- Service Worker → Offline-Nutzung ----
   Läuft nur über http/https (also auf GitHub Pages oder beim lokalen Test),
   nicht beim direkten Doppelklick auf index.html. */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}

/* ---- Start ---- */
keypadBauen();
zeige("home");
