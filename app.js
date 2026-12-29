"use strict";

/* Kopfrechnen-Trainer – Ablauflogik:
   zwei Modi (Curriculum / Krypto), Runden mit adaptiver Auswahl und
   Stufen, kontextabhängiges Tastenfeld, Feedback, Fortschritt, Lexikon,
   Einstellungen. Daten: tricks.js (Curriculum), krypto/*.js (Techniken). */

const byId = (id) => document.getElementById(id);

/* ---------- Zustand ---------- */
const state = {
  modus: 1,
  kat: localStorage.getItem("kr.kat") || "alle",
  aufgaben: [],
  idx: 0,
  richtig: 0,
  eingabe: "",
  zeitStart: 0,
  protokoll: [],          /* {key, titel, ok} je Aufgabe */
};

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
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  const tab = name === "practice" || name === "summary" ? "home" : name;
  document.querySelectorAll("header button").forEach((b) =>
    b.setAttribute("aria-current", b.dataset.nav === tab ? "true" : "false")
  );
  if (name === "progress") renderFortschritt();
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
  byId("curriculumInfo").textContent = t
    ? `Trick ${t.id}: ${t.titel} · Phase 1: Genauigkeit · kein Zeitdruck`
    : "Kein Trick aktiv.";
  byId("homeHinweis").textContent =
    `Erklärungen: ${EINST.erklaerung} · ${EINST.anzahl} Aufgaben · ` +
    `Schwierigkeit: ${EINST.adaptiv ? "adaptiv" : ["leicht", "normal", "schwer"][EINST.stufe - 1]}` +
    (EINST.nurDrei ? " · Krypto: nur ★★★" : "");

  /* Krypto-Chips */
  const chips = byId("kryptoChips");
  chips.innerHTML = "";
  /* Befund A.3: k16 nur als Chip zeigen, wenn die Kategorie geladen ist */
  const geladen = KRYPTO_KATS.map((k) => k.id);
  const werte = ["alle", "schwach", ...(geladen.includes("k16") ? ["k16"] : []), ...geladen.filter((id) => id !== "k16")];
  werte.forEach((w) => {
    const b = document.createElement("button");
    b.textContent = w === "alle" ? "Alle gemischt" : w === "schwach" ? "Schwachstellen" : KATEGORIE_KURZ[w] || w;
    b.classList.toggle("gewaehlt", state.kat === w);
    b.addEventListener("click", () => {
      state.kat = w;
      localStorage.setItem("kr.kat", w);
      renderHome();
    });
    chips.appendChild(b);
  });
}

byId("startCurriculum").addEventListener("click", () => startRunde(1));
byId("startKrypto").addEventListener("click", () => startRunde(2));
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
      list.push({
        key: `${kat.id}:${t.nr}`,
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

function startRunde(modus) {
  state.modus = modus;
  const n = EINST.anzahl;
  let eintraege = [];
  if (modus === 1) {
    eintraege = stelleZusammen(curriculumPool(), n);
  } else if (state.kat === "schwach") {
    eintraege = schwachstellenListe().slice(0, n);
  } else {
    eintraege = stelleZusammen(kryptoPool(), n);
  }
  if (eintraege.length === 0) {
    alert("Keine trainierbaren Techniken in dieser Auswahl.");
    return;
  }
  state.aufgaben = [];
  const fehl = [...eintraege];
  while (state.aufgaben.length < eintraege.length && fehl.length > 0) {
    const e = fehl.shift();
    const stufe = STATS.stufe(e.key);
    try {
      const task = e.gen(stufe);
      state.aufgaben.push(Object.assign({}, task, {
        key: e.key, titel: e.titel, prio: e.prio, katTitel: e.katTitel, stufe,
      }));
    } catch (err) {
      console.error("Generator-Fehler:", e.key, err);
      const ersatz = fehl.splice(0, 1)[0];
      if (ersatz) {
        const st = STATS.stufe(ersatz.key);
        try {
          const task = ersatz.gen(st);
          state.aufgaben.push(Object.assign({}, task, {
            key: ersatz.key, titel: ersatz.titel, prio: ersatz.prio,
            katTitel: ersatz.katTitel, stufe: st,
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
  zeige("practice");
  zeigeAufgabe();
}

/* ---------- Übung: Aufgabe anzeigen ---------- */

const STUFEN_NAME = ["", "leicht", "normal", "schwer"];

function zeigeAufgabe() {
  const a = state.aufgaben[state.idx];
  state.eingabe = "";
  state.zeitStart = Date.now();

  const techAmStart = state.modus === 1 ? ` · <span class="technik">${a.titel}</span>` : "";
  byId("fortschritt").innerHTML =
    `Aufgabe ${state.idx + 1} von ${state.aufgaben.length} · ${a.katTitel}${techAmStart}` +
    ` · Stufe ${STUFEN_NAME[a.stufe] || a.stufe}`;

  const aufg = byId("aufgabe");
  aufg.textContent = a.frage;
  aufg.className = String(a.frage).length > 36 ? "aufgabe lang" : "aufgabe";

  byId("antwortAnzeige").textContent = "–";
  const fb = byId("feedback");
  fb.hidden = true;
  fb.className = "feedback";
  byId("weiterBtn").hidden = true;

  const istBool = a.format === "bool";
  byId("jaNein").hidden = !istBool;
  byId("jaNein").classList.remove("aus");
  byId("keypad").hidden = istBool;
  byId("keypad").classList.remove("aus");
  keypadBauen(a.format);
}

/* ---------- Tastenfeld (kontextabhängig) ---------- */

const LAYOUTS = {
  int:      ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", "−"],
  dec:      ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", ","],
  paar:     ["7", "8", "9", "4", "5", "6", "1", "2", "3", "⌫", "0", ","],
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
  let erwartet = "";
  switch (a.format) {
    case "int": {
      const x = Number(roh.replace("−", "-"));
      ok = Number.isFinite(x) && x === soll;
      erwartet = String(soll);
      break;
    }
    case "dec": {
      const x = Number(roh.replace("−", "-").replace(",", "."));
      const tol = a.toleranz != null ? a.toleranz : 1e-9;
      ok = Number.isFinite(x) && Math.abs(x - soll) <= tol + 1e-12;
      erwartet = a.toleranz != null ? deziFix(soll, dezimalStellen(a.toleranz)) : dezi(soll);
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
      erwartet = bruchStr(...kuerze(Math.abs(z2), Math.abs(n2)));
      break;
    }
    case "bin": {
      ok = ohneFuehrNullen(roh) === ohneFuehrNullen(String(soll));
      erwartet = String(soll);
      break;
    }
    case "hex": {
      ok = ohneFuehrNullen(roh.toUpperCase()) === ohneFuehrNullen(String(soll).toUpperCase());
      erwartet = String(soll).toUpperCase();
      break;
    }
    case "faktoren": {
      const teile = roh.split("×").map((x) => Number(x.trim()));
      const sollSort = [...soll].sort((x, y) => x - y);
      ok = teile.every(Number.isFinite) && teile.length === sollSort.length &&
        [...teile].sort((x, y) => x - y).every((v, i) => v === sollSort[i]);
      erwartet = sollSort.join("×");
      break;
    }
    case "paar": {
      const teile = roh.split(",").map((x) => Number(x.trim()));
      ok = teile.length === 2 && teile.every(Number.isFinite) &&
        teile[0] === soll[0] && teile[1] === soll[1];
      erwartet = `${soll[0]}, ${soll[1]}`;
      break;
    }
    case "rest": {
      const m = roh.match(/(\d+)\s*R\s*(\d+)/i);
      ok = !!m && Number(m[1]) === soll[0] && Number(m[2]) === soll[1];
      erwartet = `${soll[0]} R ${soll[1]}`;
      break;
    }
    case "bool": {
      ok = (roh === "Ja") === !!soll;
      erwartet = soll ? "Ja" : "Nein";
      break;
    }
    default:
      ok = false;
      erwartet = String(soll);
  }
  return { ok, erwartet };
}

/* ---------- Prüfen & Feedback ---------- */

function pruefen() {
  /* Befund A.6: sofort abbrechen, wenn Feedback schon sichtbar (Doppelwertung) */
  if (!byId("feedback").hidden) return;
  if (!state.eingabe) return;
  const a = state.aufgaben[state.idx];
  const erg = bewerte(a);
  const dauerSek = (Date.now() - state.zeitStart) / 1000;
  STATS.aktualisieren(a.key, erg.ok, dauerSek);
  if (erg.ok) state.richtig++;
  state.protokoll.push({ key: a.key, titel: a.titel, ok: erg.ok });

  const beherrschung = STATS.beherrschung(a.key);
  const sterne = "★".repeat(a.prio);
  const kopf = erg.ok
    ? `<p><b>Richtig!</b></p>`
    : `<p><b>Falsch.</b> Richtig wäre: <b>${erg.erwartet}</b>.</p>`;
  const techZeile =
    `<p class="technikzeile">${a.titel} <span class="stern-prio">${sterne}</span>` +
    ` · Stufe ${STUFEN_NAME[a.stufe] || a.stufe}` +
    (beherrschung != null
      ? ` · Beherrschung jetzt: ${Math.round(beherrschung * 100)} %` : "") +
    `</p>`;
  const kurz = a.weg ? `<p class="weg">Schneller Weg: ${a.weg}</p>` : "";
  const lang = EINST.erklaerung === "ausführlich" && a.html
    ? `<div class="ausfuehrlich">${a.html}</div>` : "";

  const fb = byId("feedback");
  fb.className = "feedback " + (erg.ok ? "ok" : "falsch");
  fb.innerHTML = kopf + techZeile + kurz + lang;
  fb.hidden = false;
  byId("keypad").classList.add("aus");
  byId("jaNein").classList.add("aus");
  byId("weiterBtn").hidden = false;
}

function weiter() {
  state.idx++;
  if (state.idx < state.aufgaben.length) { zeigeAufgabe(); return; }
  renderSummary();
  zeige("summary");
}

byId("weiterBtn").addEventListener("click", weiter);

function renderSummary() {
  const n = state.aufgaben.length;
  const d = STATS.daten;
  const techListe = state.protokoll.reduce((acc, p) => {
    const e = acc.find((x) => x.key === p.key);
    if (e) { e.n++; e.ok += p.ok ? 1 : 0; }
    else acc.push({ key: p.key, titel: p.titel, n: 1, ok: p.ok ? 1 : 0 });
    return acc;
  }, []);

  let html = `<p class="ergebnis"><b>${state.richtig} von ${n} richtig.</b></p>`;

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
      techListe.map((t) => `<li>${t.titel} — ${t.ok}/${t.n} ${t.ok === t.n ? "✓" : ""}</li>`).join("") +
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
      `${e.titel} <b>${Math.round(ema * 100)} %</b></button>`;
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
}

/* ---------- Lexikon ---------- */

let lexikonGerendert = false;
let lexikonFilter = "0";

function techStatHtml(key) {
  const e = STATS.daten.t[key];
  if (!e || e.n === 0) return "";
  const ema = Math.round(e.ema * 100);
  return `<span class="stat-badge">${ema} % · ${e.n} Aufgaben</span>`;
}

function renderLexikon() {
  const inhalt = byId("lexikonInhalt");
  inhalt.innerHTML = "";

  /* Curriculum-Abschnitt */
  const curDiv = document.createElement("div");
  curDiv.className = "lexikon-kat";
  curDiv.innerHTML = "<h3>Curriculum (Kopfrechnen.md)</h3>";
  TRICKS.forEach((t) => {
    const d = document.createElement("details");
    d.className = "trick";
    d.dataset.bereich = "curriculum";
    if (t.status === "aktiv") d.open = true;
    const musterStat = t.muster
      ? t.muster.map((m) => techStatHtml(`t${t.id}:${m.key}`)).filter(Boolean).join(" · ")
      : "";
    d.innerHTML =
      `<summary>Trick ${t.id}: ${t.titel} ${t.status === "aktiv" ? "🔵" : ""}` +
      (musterStat ? ` <span class="stat-badge">${musterStat}</span>` : "") + `</summary>` +
      `<div class="trick-inhalt">${t.html}</div>`;
    d.dataset.such = (t.titel + " " + t.html).toLowerCase();
    curDiv.appendChild(d);
  });
  inhalt.appendChild(curDiv);

  /* Krypto-Kategorien */
  KRYPTO_KATS.forEach((kat) => {
    const katDiv = document.createElement("div");
    katDiv.className = "lexikon-kat";
    katDiv.dataset.katId = kat.id;
    katDiv.innerHTML = `<h3>${kat.titel}</h3>`;
    kat.techniken.forEach((tech) => {
      const d = document.createElement("details");
      d.className = "trick";
      d.dataset.prio = tech.prio;
      d.dataset.bereich = "krypto";
      const sterne = `<span class="stern-prio">${"★".repeat(tech.prio)}</span>`;
      const stat = tech.gen ? techStatHtml(`${kat.id}:${tech.nr}`) : `<span class="kein-gen">nur Theorie</span>`;
      d.innerHTML =
        `<summary>${tech.nr}. ${tech.titel} ${sterne} ${stat}</summary>` +
        `<div class="trick-inhalt">${tech.html}</div>`;
      d.dataset.such = (tech.nr + " " + tech.titel + " " + tech.html).toLowerCase();
      katDiv.appendChild(d);
    });
    inhalt.appendChild(katDiv);
  });

  lexikonGerendert = true;
  filterLexikon();
}

function filterLexikon() {
  const suche = byId("lexikonSuche").value.trim().toLowerCase();
  document.querySelectorAll("#lexikonInhalt .trick").forEach((d) => {
    const passtSuche = !suche || (d.dataset.such || "").includes(suche);
    const passtPrio = lexikonFilter === "0" || d.dataset.bereich === "curriculum" ||
      d.dataset.prio === lexikonFilter;
    d.style.display = passtSuche && passtPrio ? "" : "none";
  });
  document.querySelectorAll("#lexikonInhalt .lexikon-kat").forEach((kat) => {
    const sichtbar = [...kat.querySelectorAll(".trick")].some((d) => d.style.display !== "none");
    kat.style.display = sichtbar ? "" : "none";
  });
}

byId("lexikonSuche").addEventListener("input", filterLexikon);

(function initLexikonFilter() {
  const chips = byId("lexikonFilter");
  [["0", "Alle"], ["3", "★★★"], ["2", "★★"], ["1", "★"]].forEach(([wert, label]) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.classList.toggle("gewaehlt", wert === "0");
    b.addEventListener("click", () => {
      lexikonFilter = wert;
      chips.querySelectorAll("button").forEach((x) => x.classList.remove("gewaehlt"));
      b.classList.add("gewaehlt");
      filterLexikon();
    });
    chips.appendChild(b);
  });
})();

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
  byId("einstStufe").hidden = EINST.adaptiv;
  chipsMarkieren("einstStufe", EINST.stufe);
}

initChips("einstErklaerung", (w) => { EINST.erklaerung = w; einstellungenSpeichern(); });
initChips("einstAnzahl", (w) => { EINST.anzahl = Number(w); einstellungenSpeichern(); });
initChips("einstAdaptiv", (w) => { EINST.adaptiv = w === "an"; einstellungenSpeichern(); });
initChips("einstStufe", (w) => { EINST.stufe = Number(w); einstellungenSpeichern(); });
initChips("einstNurDrei", (w) => { EINST.nurDrei = w === "drei"; einstellungenSpeichern(); });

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
  if (confirm("Wirklich die komplette Statistik zurücksetzen?")) {
    STATS.zuruecksetzen();
    alert("Statistik zurückgesetzt.");
  }
});

/* ---------- Echte Tastatur (für Tests am PC) ---------- */

document.addEventListener("keydown", (e) => {
  if (!screens.practice.classList.contains("active")) return;
  if (!byId("feedback").hidden) {
    if (e.key === "Enter") { e.preventDefault(); weiter(); }
    return;
  }
  const a = state.aufgaben[state.idx];
  if (!a) return;
  const erlaubt = new Set(LAYOUTS[a.format] || LAYOUTS.int);
  if (/^[0-9]$/.test(e.key)) taste(e.key);
  else if (e.key === "Backspace") taste("⌫");
  else if (e.key === "Enter") { e.preventDefault(); taste("OK"); }
  else if ((e.key === "," || e.key === ".") && erlaubt.has(",")) taste(",");
  else if (e.key === "-" && erlaubt.has("−")) taste("−");
  else if (e.key === "/" && erlaubt.has("/")) taste("/");
  else if ((e.key === "*" || e.key.toLowerCase() === "x") && erlaubt.has("×")) taste("×");
  else if (e.key.toLowerCase() === "r" && erlaubt.has("R")) taste("R");
  else if (/^[a-fA-F]$/.test(e.key) && erlaubt.has(e.key.toUpperCase())) taste(e.key.toUpperCase());
});

/* ---------- Service Worker → Offline-Nutzung ---------- */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}

/* ---------- Start ---------- */
renderHome();
renderEinstellungen();
zeige("home");
