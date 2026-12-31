/* P2: Browser-Test — startet einen lokalen Server und einen selbst
   gestarteten Edge (headless) und steuert ihn über CDP (WebSocket).
   Keine neuen Pakete: Node-Module http/fs/path/os/child_process und das
   eingebaute globale WebSocket (Node 22+).
   Prüft bei 360/412/768 px: keine Konsolenfehler, nichts über den Rand,
   eine Runde läuft durch, das Lexikon geht auf. Bildschirmfotos nur im
   temporären Ordner. Höchstens 60 s. Nicht Teil von node tools/test.js.
   Aufruf: node tools/ui-test.js */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { spawn, execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const TEMP = path.join(os.tmpdir(), "opencode");
const PROFIL = path.join(TEMP, "ui-test-profil");
const PORT = 8642 + (process.pid % 60);
const CDP_PORT = 9333 + (process.pid % 60);
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BREITEN = [[360, 740], [412, 850], [768, 1024]];
const BUDGET_MS = 150000; /* Q1: mehr Prüfungen (12 Karten × 3 Breiten × Pfeil-Kollisionen) */
let beginnGlobal = 0;

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

/* ---------- lokaler Server ---------- */
function serverStarten() {
  return new Promise((res, rej) => {
    const srv = http.createServer((req, res) => {
      const url = new URL(req.url, "http://x");
      let p = path.normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
      if (p === "" || p === "/") p = "index.html";
      const datei = path.join(ROOT, p);
      if (!datei.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(datei, (err, daten) => {
        if (err) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { "Content-Type": MIME[path.extname(datei).toLowerCase()] || "application/octet-stream" });
        res.end(daten);
      });
    });
    srv.on("error", rej);
    srv.listen(PORT, "127.0.0.1", () => res(srv));
  });
}

/* ---------- CDP über das eingebaute WebSocket ---------- */
class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.warten = new Map();
    this.ereignis = [];
    this.ws.addEventListener("message", (m) => {
      const msg = JSON.parse(m.data);
      if (msg.id && this.warten.has(msg.id)) {
        const w = this.warten.get(msg.id);
        this.warten.delete(msg.id);
        msg.error ? w.rej(new Error(`CDP ${msg.error.message}`)) : w.res(msg.result);
      } else if (msg.method) {
        this.ereignis.forEach((f) => f(msg.method, msg.params));
      }
    });
  }
  async offen() {
    if (this.ws.readyState === 1) return;
    await new Promise((res, rej) => {
      this.ws.addEventListener("open", res, { once: true });
      this.ws.addEventListener("error", () => rej(new Error("WebSocket geht nicht auf")), { once: true });
    });
  }
  send(methode, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method: methode, params }));
    return new Promise((res, rej) => this.warten.set(id, { res, rej }));
  }
  bei(methode, fn) { this.ereignis.push((m, p) => (m === methode ? fn(p) : null)); }
  ladung(methode, ms) { /* auf ein CDP-Ereignis warten */
    return new Promise((res) => {
      const t = setTimeout(() => res(null), ms || 10000);
      this.ereignis.push((m) => { if (m === methode) { clearTimeout(t); res(); } });
    });
  }
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

function zeitUebrig(beginn) {
  const rest = BUDGET_MS - (Date.now() - beginn);
  if (rest <= 0) throw new Error("Zeitbudget (60 s) überschritten");
  return rest;
}

/* Edge /json/list abfragen → webSocketDebuggerUrl einer Seite */
function zielHolen() {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: CDP_PORT, path: "/json/list" }, (r) => {
      let d = "";
      r.on("data", (c) => (d += c));
      r.on("end", () => {
        try {
          const ziele = JSON.parse(d).filter((z) => z.type === "page");
          ziele.length ? res(ziele[0]) : rej(new Error("keine Seite in /json/list"));
        } catch (e) { rej(e); }
      });
    }).on("error", rej);
  });
}

/* Im Seite laufender Zustand + Klicks */
const PRUEF_AUSDRUCK = `(() => {
  const sichtbar = (id) => { const el = document.getElementById(id); return !!el && !el.hidden; };
  const aktiv = (id) => { const el = document.getElementById(id); return !!el && el.classList.contains("active"); };
  return {
    home: aktiv("home"), summary: aktiv("summary"), lexikon: aktiv("lexikon"),
    karte: sichtbar("lernkarte"), feedback: sichtbar("feedback"),
    jaNein: sichtbar("jaNein"), keypad: sichtbar("keypad"),
    aufgabe: (document.getElementById("aufgabe") || {}).textContent || "",
  };
})()`;

/* nichts ragt über den Rand */
const RAND_AUSDRUCK = `(() => {
  const vw = document.documentElement.clientWidth;
  const fehler = [];
  for (const el of document.querySelectorAll("body *")) {
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    let va = el.parentElement, scrollbar = false;
    while (va && va !== document.body) {
      if (/(auto|scroll)/.test(getComputedStyle(va).overflowX)) { scrollbar = true; break; }
      va = va.parentElement;
    }
    if (scrollbar) continue;
    if (r.right > vw + 2 || r.left < -2) {
      fehler.push(el.tagName.toLowerCase() + "." + String(el.className).split(" ")[0] +
        " rechts=" + Math.round(r.right) + "/" + vw);
    }
  }
  fehler.length = Math.min(fehler.length, 4);
  return { vw, sw: document.documentElement.scrollWidth, fehler };
})()`;

async function klick(cdp, selector) {
  const r = await cdp.send("Runtime.evaluate", {
    expression: `(() => { const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return "fehlt"; el.click(); return "ok"; })()`,
    returnByValue: true,
  });
  return r.result.value;
}

async function foto(cdp, name) {
  const r = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(TEMP, name), Buffer.from(r.data, "base64"));
}

/* Q1.1: Pfeil-Kollisionstest — jedes Teilstück jedes Pfeils gegen jedes
   Kästchen der Karte (inkl. der Schrift darin). Sample-Punkte alle 2 px
   entlang des Pfads, die äußersten 4 px ausgespart (Anlauf-/Ziel-Spitze).
   Soll 0 Kollisionen. Läuft in der Seite. */
const PFEIL_KOLLISION_AUSDRUCK = (i) => `(() => {
  const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
  if (!g) return { fehlt: 1 };
  const karte = g.querySelector(".station-karte");
  if (!karte) return { fehlt: "karte" };
  const kaesten = [...karte.querySelectorAll(".k-kasten")].map((el) => {
    const r = el.getBoundingClientRect();
    return { l: r.left + 2, t: r.top + 2, r: r.right - 2, b: r.bottom - 2, tech: el.dataset.tech || "?" };
  });
  const treffer = [];
  for (const svg of karte.querySelectorAll(".k-pfeil-svg")) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const hatVb = vb && vb.width > 0 && vb.height > 0;
    const sx = hatVb ? rect.width / vb.width : 1;
    const sy = hatVb ? rect.height / vb.height : 1;
    for (const el of svg.querySelectorAll("path, polyline, polygon, line")) {
      let len = 0;
      try { len = el.getTotalLength(); } catch (e) { continue; }
      if (!len) continue;
      for (let d = 4; d <= len - 4; d += 2) {
        let p;
        try { p = el.getPointAtLength(d); } catch (e) { break; }
        const px = rect.left + (p.x - (hatVb ? vb.x : 0)) * sx;
        const py = rect.top + (p.y - (hatVb ? vb.y : 0)) * sy;
        for (const k of kaesten) {
          if (px >= k.l && px <= k.r && py >= k.t && py <= k.b) {
            treffer.push(el.tagName.toLowerCase() + "@" + Math.round(px) + "," + Math.round(py) +
              " -> " + k.tech);
            if (treffer.length > 9) return { treffer };
            break;
          }
        }
      }
    }
  }
  return { treffer };
})()`;

/* S0: Geometrie je Karte — (b) keine zwei verschiedenen Pfeile liegen
   aufeinander (übereinanderliegende parallele Strecken; Kreuzungen mit
   Lücke sind erlaubt und Wunsch), (c) jede Pfeilspitze berührt ihr
   Ziel-Kästchen, (d) nichts ragt seitlich über die Karte hinaus.
   Läuft in der Seite. „Verschiedene Pfeile" = verschiedene Strecken:
   Schatten-Zwillinge (dunkle Unterkante + farbige Linie, gleiches d,
   wie im Muster) zählen als ein Pfeil; Pfeilspitzen liegen außerhalb
   des Überlapp-Rasters. */
const S0_GEOMETRIE_AUSDRUCK = (i) => `(() => {
  const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
  if (!g) return { fehlt: 1 };
  const karte = g.querySelector(".station-karte");
  if (!karte) return { fehlt: "karte" };
  const kr = karte.getBoundingClientRect();
  const kaesten = [...karte.querySelectorAll(".k-kasten")].map((el) => el.getBoundingClientRect());
  const wege = [];
  for (const svg of karte.querySelectorAll(".k-pfeil-svg")) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const hatVb = vb && vb.width > 0 && vb.height > 0;
    const sx = hatVb ? rect.width / vb.width : 1, sy = hatVb ? rect.height / vb.height : 1;
    const ox = rect.left - (hatVb ? vb.x : 0) * sx, oy = rect.top - (hatVb ? vb.y : 0) * sy;
    const tp = (p) => ({ x: ox + p.x * sx, y: oy + p.y * sy });
    for (const el of svg.querySelectorAll("path")) {
      let len = 0; try { len = el.getTotalLength(); } catch (e) { continue; }
      if (len < 8) continue;
      const pts = [];
      for (let d = 0; d <= len + 0.01; d += 3) {
        try { pts.push(tp(el.getPointAtLength(Math.min(d, len)))); } catch (e) { break; }
      }
      if (pts.length) wege.push({ pts, poly: false, len, gefuellt: getComputedStyle(el).fill !== "none" });
    }
    for (const el of svg.querySelectorAll("polygon")) {
      const q = (el.getAttribute("points") || "").trim().split(/\\s+/)
        .map((s) => s.split(",").map(Number));
      if (q.length) wege.push({ pts: q.map((z) => ({ x: ox + z[0] * sx, y: oy + z[1] * sy })), poly: true, len: 0, gefuellt: getComputedStyle(el).fill !== "none" });
    }
  }
  /* Pfeilspitzen: Polygone und gefüllte kleine Pfade (Muster: Dreieck
     als <path ... fill>); gefüllte lange Pfade sind keine Spitze. */
  const istSpitze = (w) => w.gefuellt && (w.poly || w.len < 60);
  /* Schatten-Zwillinge (Muster: dunkle Unterkante + farbige Linie mit
     gleichem d) zählen als EIN Pfeil: gleicher Startpunkt + gleiche
     Länge → nur das erste bleibt im Überlapp-Raster. */
  const gesehen = new Set();
  const strecken = [];
  for (const w of wege) {
    if (istSpitze(w)) continue;
    const k = Math.round(w.pts[0].x * 2) + "_" + Math.round(w.pts[0].y * 2) + "_" + Math.round(w.len);
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    strecken.push(w);
  }
  const seitlich = [];
  for (const w of wege) {
    for (const pt of w.pts) {
      if (pt.x < kr.left - 2 || pt.x > kr.right + 2) {
        seitlich.push(Math.round(pt.x - kr.left) + "@" + Math.round(pt.y - kr.top));
        if (seitlich.length > 3) break;
      }
    }
    if (seitlich.length > 3) break;
  }
  const spitzen = [];
  for (const w of wege) {
    if (!istSpitze(w)) continue;
    let best = Infinity;
    for (const pt of w.pts) for (const k of kaesten) {
      const dx = Math.max(k.left - pt.x, 0, pt.x - k.right);
      const dy = Math.max(k.top - pt.y, 0, pt.y - k.bottom);
      best = Math.min(best, Math.hypot(dx, dy));
    }
    if (best > 2.5) { spitzen.push(Math.round(best) + "px"); if (spitzen.length > 3) break; }
  }
  /* (b): Stichproben im 3-px-Raster; Paar zählt, wenn Punkte in derselben
     Zelle (≈ ≤1,5 px Abstand) UND Richtungen parallel (|dot| > 0,995),
     je Paar mindestens 3 solcher Zellen (≥ ~9 px übereinander) */
  const raster = new Map();
  strecken.forEach((w, wi) => {
    w.pts.forEach((pt, pi) => {
      const prev = w.pts[Math.max(0, pi - 1)], nx = w.pts[Math.min(w.pts.length - 1, pi + 1)];
      const dx = nx.x - prev.x, dy = nx.y - prev.y, l = Math.hypot(dx, dy) || 1;
      const key = Math.round(pt.x / 3) + ":" + Math.round(pt.y / 3);
      if (!raster.has(key)) raster.set(key, []);
      raster.get(key).push({ wi, ux: dx / l, uy: dy / l });
    });
  });
  const paar = new Map();
  for (const liste of raster.values()) {
    for (let a = 0; a < liste.length; a++) for (let b = a + 1; b < liste.length; b++) {
      const A = liste[a], B = liste[b];
      if (A.wi === B.wi) continue;
      if (Math.abs(A.ux * B.ux + A.uy * B.uy) < 0.995) continue;
      const k = A.wi < B.wi ? A.wi + "-" + B.wi : B.wi + "-" + A.wi;
      paar.set(k, (paar.get(k) || 0) + 1);
    }
  }
  const aufeinander = [...paar.values()].filter((n) => n >= 3).length;
  return { pfade: strecken.length, seitlich, spitzen, aufeinander };
})()`;

/* P3: alle 12 Stations-Karten öffnen, Pfeile gegen Soll zählen,
   nichts über den Rand, ein Kästchen antippen und zurück */
async function kartenPruefung(cdp, meld) {
  /* S0: Karten-Checks und Screenshots bei 360 px; am Ende zurück auf
     768 px (der Stand, den diese Funktion vor S0 vom Breiten-Loop geerbt hat) */
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await sleep(350);
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="station"]').catch(() => {});
  await sleep(400);
  const ansi = (await cdp.send("Runtime.evaluate", {
    expression: `(() => { const u = document.getElementById("lexikonUmschalter");
      return u ? u.querySelectorAll('button[data-ansicht="station"]').length : -1; })()`,
    returnByValue: true,
  })).result.value;
  if (ansi < 0) { meld("Karten: Umschalter nicht gefunden (E-Vertrag geändert?)"); return; }

  let fehler = 0;
  for (let i = 0; i < 14; i++) { /* seit Paket 10: 14 Stations-Karten */
    zeitUebrig(beginnGlobal);
    const r = (await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
        if (!g) return { fehlt: 1 };
        g.open = true;
        g.dispatchEvent(new Event("toggle"));
        return { ok: 1 };
      })()`,
      returnByValue: true,
    })).result.value;
    if (r.fehlt) { meld(`Karte Station ${i + 1}: fehlt`); fehler++; continue; }
    await sleep(280);
    const p = (await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
        const karte = g && g.querySelector(".station-karte");
        const svg = karte ? karte.querySelectorAll(".k-pfeil-svg").length : -1;
        const hinweise = karte ? karte.querySelectorAll(".k-braucht[data-braucht]").length : 0;
        let soll = 0;
        for (const t of (LERNPFAD_STATIONEN[${i}] || { tech: [] }).tech) {
          for (const v of (LERNPFAD_VORAUS[t] || [])) if (LERNPFAD.stationVonNr(v) === ${i}) soll++;
        }
        return { svg, hinweise, soll, kaesten: karte ? karte.querySelectorAll(".k-kasten").length : 0 };
      })()`,
      returnByValue: true,
    })).result.value;
    /* S0: Pfeile = Zahl der Voraussetzungen in der Station (aus LERNPFAD
       gezählt), 0 Ersatz-Hinweise — die alten „Pfeile + Hinweise = Kantenzahl"-
       und 10/9-Verankerungen sind damit ersetzt. */
    if (p.svg !== p.soll) {
      meld(`S0 Station ${i + 1}: ${p.svg} Pfeile, Soll ${p.soll} (Voraussetzungen innerhalb der Station, aus LERNPFAD gezählt)`);
      fehler++;
    }
    if (p.hinweise !== 0) {
      meld(`S0 Station ${i + 1}: ${p.hinweise} Ersatz-Hinweise (.k-braucht-dyn mit Inhalt), Soll 0`);
      fehler++;
    }
    const rand = (await cdp.send("Runtime.evaluate", { expression: RAND_AUSDRUCK, returnByValue: true })).result.value;
    if (rand.fehler.length) {
      meld(`Karte Station ${i + 1} über den Rand: ${rand.fehler.join(" | ")}`);
      fehler++;
    }
    if (i === 0) await foto(cdp, "ui-test-karte-1.png");
    /* S0: Screenshots Station 1, 6, 8, 11 nach dem Zeichnen, 360 px */
    if (i === 0 || i === 5 || i === 7 || i === 10) {
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { const k = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"] .station-karte');
          if (k) k.scrollIntoView({ block: "start" }); return "ok"; })()`,
        returnByValue: true,
      });
      await sleep(250);
      await foto(cdp, `s0-st${i + 1}-360.png`);
    }
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
        if (g) g.open = false; return "ok"; })()`,
      returnByValue: true,
    });
    await sleep(80);
  }

  /* zurück auf den Stand vor S0 (Breite 768), damit Antippen und die
     nachfolgenden Checks unter denselben Bedingungen laufen wie bisher */
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
  await sleep(250);

  /* Antippen: Kästchen öffnet die Technik im Lexikon, Zurück kehrt zurück */
  await cdp.send("Runtime.evaluate", {
    expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="0"]');
      if (g) { g.open = true; g.dispatchEvent(new Event("toggle")); } return "ok"; })()`,
    returnByValue: true,
  });
  await sleep(300);
  const kasten = (await cdp.send("Runtime.evaluate", {
    expression: `(() => { const k = document.querySelector('#lexikonInhalt .k-kasten');
      if (!k) return "fehlt"; k.click(); return k.dataset.tech; })()`,
    returnByValue: true,
  })).result.value;
  await sleep(400);
  const offen = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const aktiv = document.querySelector("#lexikon details.trick[open]");
      const zurueck = document.querySelector(".lex-zurueck");
      return { tech: aktiv ? (aktiv.dataset.tech || "?") : null, zurueck: !!zurueck && !zurueck.hidden };
    })()`,
    returnByValue: true,
  })).result.value;
  if (offen.tech !== String(kasten)) {
    meld(`Antippen: Kästchen ${kasten}, geöffnet ${offen.tech}`);
    fehler++;
  } else if (!offen.zurueck) {
    meld("Antippen: kein Zurück-Button");
    fehler++;
  }
  meld(fehler === 0 ? "Karten: alle 14 ok (S0: Pfeile = Kantenzahl, 0 Hinweise, kein Über-Rand, Antippen + Zurück)" : `Karten: ${fehler} Fehler`);
  return fehler;
}

/* Q1.1: Pfeil-Kollisionen über alle 12 Karten und alle Breiten — Soll 0 */
async function pfeilPruefung(cdp, meld) {
  let gesamt = 0;
  for (const [w, h] of BREITEN) {
    zeitUebrig(beginnGlobal);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    await sleep(450);
    let kollisionen = 0;
    const beispiele = [];
    for (let i = 0; i < 14; i++) { /* seit Paket 10: 14 Stations-Karten */
      zeitUebrig(beginnGlobal);
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]');
          if (g) { g.open = true; g.dispatchEvent(new Event("toggle")); } return "ok"; })()`,
        returnByValue: true,
      });
      await sleep(240);
      const r = (await cdp.send("Runtime.evaluate", {
        expression: PFEIL_KOLLISION_AUSDRUCK(i), returnByValue: true,
      })).result.value;
      if (r && r.fehlt) { beispiele.push(`St ${i + 1} fehlt`); continue; }
      const n = r.treffer.length;
      if (n) {
        kollisionen += n;
        for (const t of r.treffer.slice(0, 2)) beispiele.push(`St ${i + 1}: ${t}`);
      }
      /* S0-Geometrie: übereinander, Spitzen, seitlich raus */
      const s0 = (await cdp.send("Runtime.evaluate", {
        expression: S0_GEOMETRIE_AUSDRUCK(i), returnByValue: true,
      })).result.value;
      if (s0 && !s0.fehlt) {
        if (s0.aufeinander) {
          kollisionen += s0.aufeinander;
          beispiele.push(`St ${i + 1}: ${s0.aufeinander} Pfeil-Paare übereinander`);
        }
        if (s0.seitlich.length) {
          kollisionen += s0.seitlich.length;
          beispiele.push(`St ${i + 1}: seitlich über die Karte (${s0.seitlich.join(", ")})`);
        }
        if (s0.spitzen.length) {
          kollisionen += s0.spitzen.length;
          beispiele.push(`St ${i + 1}: Spitze löst vom Kästchen (${s0.spitzen.join(", ")})`);
        }
      }
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${i}"]'); if (g) g.open = false; return "ok"; })()`,
        returnByValue: true,
      });
      await sleep(60);
    }
    gesamt += kollisionen;
    meld(`Pfeil-Test ${w}px: ${kollisionen} Kollisionen (Soll 0)${beispiele.length ? " — " + beispiele.slice(0, 12).join(" | ") : ""}`);
  }
  return gesamt;
}

/* Q1.7: Zurück aus Fortschritt, Filter/Suche nur Gruppen, Kette-Buttons */
async function lexikonVerhalten(cdp, meld) {
  let fehler = 0;

  /* Q1.4: Suche klapp nur Gruppen auf, Techniken bleiben zu; „Alle" stellt wieder her */
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="thema"]').catch(() => {});
  await sleep(400);
  const vorher = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const gruppen = [...document.querySelectorAll("#lexikonInhalt details.lex-gruppe")];
      return { offen: gruppen.filter((d) => d.open).length, alle: gruppen.length,
        zeilenOffen: document.querySelectorAll("#lexikonInhalt details.lex-zeile[open]").length };
    })()`,
    returnByValue: true,
  })).result.value;
  await cdp.send("Runtime.evaluate", {
    expression: `(() => { const s = document.getElementById("lexikonSuche");
      if (s) { s.value = "Euklid"; s.dispatchEvent(new Event("input", { bubbles: true })); } return "ok"; })()`,
    returnByValue: true,
  });
  await sleep(450);
  const nachSuche = (await cdp.send("Runtime.evaluate", {
    expression: `(() => ({
      offen: [...document.querySelectorAll("#lexikonInhalt details.lex-gruppe[open]")].length,
      sichtbarZeilen: [...document.querySelectorAll("#lexikonInhalt details.lex-zeile[open]")].length,
    }))()`,
    returnByValue: true,
  })).result.value;
  if (nachSuche.sichtbarZeilen > 0) {
    meld(`Q1.4 Suche klappt Techniken auf (${nachSuche.sichtbarZeilen} offene Zeilen — soll 0)`);
    fehler++;
  }
  /* Suche und Filter wieder zurücksetzen, Zustand wie vorher */
  await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const s = document.getElementById("lexikonSuche");
      if (s) { s.value = ""; s.dispatchEvent(new Event("input", { bubbles: true })); }
      const alle = document.querySelector('#lexikonFilter button[data-wert="alle"]') ||
        document.querySelector("#lexikonFilter button");
      if (alle) alle.click();
      return "ok";
    })()`,
    returnByValue: true,
  });
  await sleep(450);
  const danach = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const gruppen = [...document.querySelectorAll("#lexikonInhalt details.lex-gruppe")];
      return { offen: gruppen.filter((d) => d.open).length, zeilenOffen: document.querySelectorAll("#lexikonInhalt details.lex-zeile[open]").length };
    })()`,
    returnByValue: true,
  })).result.value;
  if (danach.offen !== vorher.offen || danach.zeilenOffen !== vorher.zeilenOffen) {
    meld(`Q1.4 Nach „Alle“ nicht wie vorher: Gruppen ${danach.offen}/${vorher.offen}, Zeilen ${danach.zeilenOffen}/${vorher.zeilenOffen}`);
    fehler++;
  }

  /* Q1.5: Ketten-Kästchen als button (Tastatur) und ohne „kommt später" */
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="thema"]').catch(() => {});
  const kette = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const kasten = [...document.querySelectorAll("#lexikonInhalt .kette-kasten")];
      const buttons = kasten.filter((el) => el.tagName === "BUTTON");
      const spaeter = [...document.querySelectorAll("#lexikonInhalt .kette-leer")]
        .some((el) => el.textContent.includes("kommt später"));
      return { gesamt: kasten.length, buttons: buttons.length, spaeter };
    })()`,
    returnByValue: true,
  })).result.value;
  if (kette.gesamt && kette.buttons < kette.gesamt) {
    meld(`Q1.5 Kette: ${kette.buttons}/${kette.gesamt} Kästchen sind button (Tastatur)`);
    fehler++;
  }
  if (kette.spaeter) {
    meld("Q1.5 Kette: „kommt später“ steht noch (soll entfallen, wenn keine Nachfolger)");
    fehler++;
  }

  /* Q1.3: Von Fortschritt eine Station antippen, Technik öffnen, Zurück → Fortschritt */
  await klick(cdp, 'header button[data-nav="progress"]').catch(() => {});
  await sleep(400);
  await klick(cdp, "#stationUebersicht .u-kasten").catch(() => {});
  await sleep(450);
  await klick(cdp, "#stationDetail .k-kasten").catch(() => {});
  await sleep(500);
  const imLexikon = (await cdp.send("Runtime.evaluate", {
    expression: `(() => ({ lexikon: document.getElementById("lexikon").classList.contains("active"),
      tech: (document.querySelector("#lexikon details.trick[open]") || {}).dataset?.tech || null,
      zurueck: !!document.querySelector(".lex-zurueck") && !document.querySelector(".lex-zurueck").hidden }))()`,
    returnByValue: true,
  })).result.value;
  if (!imLexikon.lexikon || !imLexikon.tech || !imLexikon.zurueck) {
    meld(`Q1.3 Antippen aus Fortschritt: lexikon=${imLexikon.lexikon} tech=${imLexikon.tech} zurueck=${imLexikon.zurueck}`);
    fehler++;
  }
  await klick(cdp, ".lex-zurueck");
  await sleep(450);
  const zurueck = (await cdp.send("Runtime.evaluate", {
    expression: `(() => ({
      krypto: document.getElementById("progress") ? document.getElementById("progress").classList.contains("active") : false,
      home: document.getElementById("home") ? document.getElementById("home").classList.contains("active") : false,
      lexikon: document.getElementById("lexikon").classList.contains("active"),
      detail: document.getElementById("stationDetail") ? !document.getElementById("stationDetail").hidden : false,
    }))()`,
    returnByValue: true,
  })).result.value;
  if (!zurueck.krypto && !zurueck.home) {
    meld(`Q1.3 Zurück führt nicht zu Fortschritt/Krypto (lexikon=${zurueck.lexikon}, home=${zurueck.home})`);
    fehler++;
  } else if (zurueck.lexikon) {
    meld("Q1.3 Zurück bleibt im Lexikon");
    fehler++;
  }
  meld(fehler === 0 ? "Q1.3–Q1.5: Verhalten ok" : `Q1.3–Q1.5: ${fehler} Fehler`);
  return fehler;
}

/* Q2 Punkt 1/2: Kette kumulativ mit Zähler „Schritt k von n" (Technik
   113) und Zahlenstrahl-Foto von Technik 1 im dunklen Design bei 360 px
   (die Sichtbarkeit sehe ich anhand des Fotos selbst an). */
async function q2Pruefungen(cdp, meld) {
  let fehler = 0;
  await klick(cdp, 'header button[data-nav="lexikon"]').catch(() => {});
  await sleep(500);
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="station"]').catch(() => {});
  await sleep(400);

  /* Technik 113: Kette — Zähler „Schritt k von n", frühere Zeilen bleiben.
     Weg wie technikOeffnen: Gruppe der Station 7 (Index 6) + Zeile öffnen. */
  const kette = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="6"]');
      const tr = document.querySelector('#lexikonInhalt details.lex-zeile[data-tech="113"]');
      if (!g || !tr) return { fehlt: "Station 7/Zeile 113" };
      g.open = true;
      tr.open = true;
      tr.scrollIntoView({ block: "start" });
      const bild = tr.querySelector(".bild");
      if (!bild) return { fehlt: ".bild" };
      const schritte = [...bild.querySelectorAll(".bild-schritt[data-bildschritt]")];
      const z = bild.querySelector(".bild-zaehler");
      return { anzahl: schritte.length, zaehler: z ? z.textContent : null,
        sichtbar: schritte.map((s) => !s.hidden) };
    })()`,
    returnByValue: true,
  })).result.value;
  if (kette.fehlt) {
    meld(`Q2 Kette 113: ${kette.fehlt} fehlt`);
    fehler++;
  } else if (kette.anzahl === 4 && kette.zaehler === "Schritt 1 von 4"
    && JSON.stringify(kette.sichtbar) === JSON.stringify([true, false, false, false])) {
    meld("Q2 Kette: Zähler Schritt 1 von 4, Anfangsstand ok");
  } else {
    meld(`Q2 Kette: ${kette.anzahl} Schritte, Zähler "${kette.zaehler}", sichtbar ${kette.sichtbar}`);
    fehler++;
  }

  await klick(cdp, '#lexikonInhalt details.lex-zeile[data-tech="113"] .bild-btn[data-bild-richtung="weiter"]').catch(() => {});
  await sleep(300);
  const weiter = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const bild = document.querySelector('#lexikonInhalt details.lex-zeile[data-tech="113"] .bild');
      const schritte = [...bild.querySelectorAll(".bild-schritt[data-bildschritt]")];
      return { zaehler: bild.querySelector(".bild-zaehler").textContent,
        sichtbar: schritte.map((s) => !s.hidden) };
    })()`,
    returnByValue: true,
  })).result.value;
  if (weiter.zaehler === "Schritt 2 von 4"
    && JSON.stringify(weiter.sichtbar) === JSON.stringify([true, true, false, false])) {
    meld("Q2 Kette: nach Weiter kumulativ (Schritte 1 und 2 stehen, Zähler Schritt 2 von 4)");
  } else {
    meld(`Q2 Kette nach Weiter: Zähler "${weiter.zaehler}", sichtbar ${weiter.sichtbar} (soll kumulativ [true,true,false,false])`);
    fehler++;
  }

  /* Technik 1: Zahlenstrahl-Foto bei 360 px (dunkles Design) */
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await sleep(400);
  const fotoOk = (await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="0"]');
      const tr = document.querySelector('#lexikonInhalt details.lex-zeile[data-tech="1"]');
      if (!g || !tr) return "Station 1/Zeile 1 fehlt";
      g.open = true;
      tr.open = true;
      const svg = tr.querySelector(".bild-zahlenstrahl");
      if (!svg) return "Zahlenstrahl fehlt";
      svg.scrollIntoView({ block: "center" });
      return "ok";
    })()`,
    returnByValue: true,
  })).result.value;
  await sleep(400);
  if (fotoOk === "ok") {
    await foto(cdp, "q2-zahlenstrahl-360.png");
    meld("Q2 Zahlenstrahl: Foto tools-temp q2-zahlenstrahl-360.png gespeichert (Sichtbarkeitsprüfung manuell)");
  } else {
    meld(`Q2 Zahlenstrahl: ${fotoOk}`);
    fehler++;
  }
  return fehler;
}

/* R1.1: jeder <text> in jedem .bild svg der Techniken 1, 4, 134 braucht
   Breite über 0 (getBoundingClientRect, Rückfall getBBox), sein Box
   liegt im SVG-Box, keine zwei <text> desselben SVG überlappen sich.
   Rot, solange der Formel-Umwandler HTML in <text> setzt (Breite 0). */
const SVG_TEXT_AUSDRUCK = (nr) => `(() => {
  const tr = document.querySelector('#lexikonInhalt details.lex-zeile[data-tech="${nr}"]');
  if (!tr) return { fehlt: "Zeile ${nr}" };
  const svgs = [...tr.querySelectorAll(".bild svg")];
  if (!svgs.length) return { fehlt: ".bild svg" };
  let texte = 0, breite0 = 0, draussen = 0, ueberlapp = 0;
  const beispiele = [];
  for (const svg of svgs) {
    const sRect = svg.getBoundingClientRect();
    const mess = [...svg.querySelectorAll("text")].map((t) => {
      const r = t.getBoundingClientRect();
      let w = r.width;
      if (!w && t.getBBox) { try { w = t.getBBox().width; } catch (e) { /* nicht gerendert */ } }
      return { r, w, txt: (t.textContent || "").trim().slice(0, 12) };
    });
    texte += mess.length;
    for (const m of mess) {
      if (m.w <= 0.5) {
        breite0++;
        if (beispiele.length < 4) beispiele.push("0px:«" + (m.txt || "leer") + "»");
      } else if (sRect.width > 0 && sRect.height > 0 &&
          (m.r.left < sRect.left - 2 || m.r.right > sRect.right + 2 ||
           m.r.top < sRect.top - 2 || m.r.bottom > sRect.bottom + 2)) {
        draussen++;
        if (beispiele.length < 4) beispiele.push("draussen:«" + m.txt + "»");
      }
    }
    for (let i = 0; i < mess.length; i++) for (let j = i + 1; j < mess.length; j++) {
      const a = mess[i].r, b = mess[j].r;
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
        ueberlapp++;
        if (beispiele.length < 4) beispiele.push("ueberlapp:«" + mess[i].txt + "»/«" + mess[j].txt + "»");
      }
    }
  }
  return { texte, breite0, draussen, ueberlapp, beispiele };
})()`;

/* R1.2: Pfeile + Hinweise der Station-5-Karte (data-station 4). Gemessen
   wird vor dem Antippen, direkt nach dem Antippen und nach „Zurück" —
   je einmal vom Lexikon „Nach Station" und von „Fortschritt" aus
   (Q1.3-Weg); nach dem Antippen zählt die Karte, die gerade sichtbar
   ist (aus Fortschritt landet man im Lexikon). Regeln (S0: alte
   10/9-Verankerung ersetzt): striktes Soll = Kantenzahl aus LERNPFAD
   und 0 Ersatz-Hinweise (Fortschritt-Karte und Wiederhol-Messungen
   ohne Paar-Erfahrung); die Paare nach Antippen/Zurück/zu-auf müssen
   wie vor dem Antippen aussehen (Pfeile dürfen nicht verschwinden).
   Plus der AUFTRAG-Workaround zu-/aufklappen als Kontrolle. Beide
   Wege bei 360 px. */
async function r1Pruefungen(cdp, meld) {
  let fehler = 0;
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 360, height: 740, deviceScaleFactor: 1, mobile: true });
  await sleep(350);

  /* R1.1 */
  for (const nr of [1, 4, 134]) {
    zeitUebrig(beginnGlobal);
    const offnen = (await cdp.send("Runtime.evaluate", {
      expression: `(() => { const d = document.querySelector('#lexikonInhalt details.lex-zeile[data-tech="${nr}"]');
        if (!d) return "fehlt"; const g = d.closest("details.lex-gruppe");
        if (g && !g.open) { g.open = true; g.dispatchEvent(new Event("toggle")); }
        d.open = true; return "ok"; })()`,
      returnByValue: true,
    })).result.value;
    if (offnen !== "ok") { meld(`R1.1 SVG-Texte Technik ${nr}: Zeile fehlt`); fehler++; continue; }
    await sleep(350);
    const m = (await cdp.send("Runtime.evaluate", { expression: SVG_TEXT_AUSDRUCK(nr), returnByValue: true })).result.value;
    if (m.fehlt) { meld(`R1.1 SVG-Texte Technik ${nr}: ${m.fehlt} fehlt`); fehler++; continue; }
    if (m.texte === 0) { meld(`R1.1 SVG-Texte Technik ${nr}: kein <text> im SVG`); fehler++; continue; }
    const betroffen = m.breite0 + m.draussen + m.ueberlapp;
    if (betroffen) {
      meld(`R1.1 SVG-Texte Technik ${nr}: ${betroffen} von ${m.texte} Texten betroffen ` +
        `(${m.breite0} ohne Breite, ${m.draussen} außerhalb, ${m.ueberlapp} Überlappungen${m.beispiele.length ? " — " + m.beispiele.join(", ") : ""})`);
      fehler++;
    } else {
      meld(`R1.1 SVG-Texte Technik ${nr}: ${m.texte} Texte ok`);
    }
  }

  /* R1.2 */
  const ST = 4;
  /* S0: die alte 10/9-Verankerung ist ersetzt — Soll jetzt: Pfeile =
     Kantenzahl der Station (aus LERNPFAD gezählt), 0 Ersatz-Hinweise. */
  const messAusdruck = (wo) => `(() => {
    const g = document.querySelector('${wo} details.lex-gruppe[data-station="${ST}"]');
    if (!g) return { fehlt: 1 };
    const karte = g.querySelector(".station-karte");
    let soll = 0;
    for (const t of (LERNPFAD_STATIONEN[${ST}] || { tech: [] }).tech)
      for (const v of (LERNPFAD_VORAUS[t] || [])) if (LERNPFAD.stationVonNr(v) === ${ST}) soll++;
    return { pfeile: karte ? karte.querySelectorAll(".k-pfeil-svg").length : -1,
      hinweise: karte ? karte.querySelectorAll(".k-braucht[data-braucht]").length : -1, soll };
  })()`;
  /* je Zustand: 1 Messung; weicht sie vom erwarteten Paar ab, darf das
     Layout sich setzen (1 Wiederholung nach 400 ms) — der bleibende
     Zustand zählt. Ohne Erwartung gilt nur die Strukturregel
     (mindestens 1 Pfeil, Kantensoll aus LERNPFAD erreicht). */
  const einmal = async (wo) => (await cdp.send("Runtime.evaluate", {
    expression: messAusdruck(wo), returnByValue: true,
  })).result.value;
  const messen = async (label, wo, opt = {}) => {
    let r = await einmal(wo);
    if ((opt.paare || opt.strikt) &&
        (r.fehlt || r.pfeile !== (opt.paare ? opt.paare.pfeile : r.soll) ||
         r.hinweise !== (opt.paare ? opt.paare.hinweise : 0))) {
      await sleep(400);
      r = await einmal(wo);
    }
    if (r.fehlt) { meld(`R1.2 ${label}: Karte Station 5 fehlt`); fehler++; return null; }
    const strukturOk = r.pfeile >= 1 && r.pfeile + r.hinweise === r.soll;
    const paarOk = !opt.paare || (r.pfeile === opt.paare.pfeile && r.hinweise === opt.paare.hinweise);
    const striktOk = !opt.strikt || (r.pfeile === r.soll && r.hinweise === 0);
    if (strukturOk && paarOk && striktOk) {
      meld(`R1.2 ${label}: ${r.pfeile} Pfeile + ${r.hinweise} Hinweise ok`);
      return { pfeile: r.pfeile, hinweise: r.hinweise };
    }
    const sollText = opt.strikt
      ? `Soll ${r.soll} Pfeile / 0 Hinweise (S0)`
      : opt.paare ? `wie vor Antippen: ${opt.paare.pfeile}/${opt.paare.hinweise}`
      : `Kantensoll ${r.soll}, mindestens 1 Pfeil`;
    meld(`R1.2 ${label}: ${r.pfeile} Pfeile + ${r.hinweise} Hinweise (${sollText})`);
    fehler++;
    return strukturOk ? { pfeile: r.pfeile, hinweise: r.hinweise } : null;
  };
  const kastenAntippen = async (selector, label) => {
    const tech = (await cdp.send("Runtime.evaluate", {
      expression: `(() => { const k = document.querySelector(${JSON.stringify(selector)});
        if (!k) return null; k.click(); return k.dataset.tech || "?"; })()`,
      returnByValue: true,
    })).result.value;
    await sleep(450);
    const offen = (await cdp.send("Runtime.evaluate", {
      expression: `(() => ({ tech: (document.querySelector("#lexikon details.trick[open]") || {}).dataset?.tech || null,
        zurueck: !!document.querySelector(".lex-zurueck") && !document.querySelector(".lex-zurueck").hidden }))()`,
      returnByValue: true,
    })).result.value;
    if (!offen.tech || !offen.zurueck) {
      meld(`R1.2 ${label}: Kästchen ${tech} öffnet die Technik nicht (${offen.tech}, Zurück ${offen.zurueck})`);
      fehler++;
    }
  };

  /* Weg A: Lexikon „Nach Station" (frisch gerendert: thema → station) */
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="thema"]').catch(() => {});
  await sleep(350);
  await klick(cdp, '#lexikonUmschalter button[data-ansicht="station"]').catch(() => {});
  await sleep(400);
  await cdp.send("Runtime.evaluate", {
    expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${ST}"]');
      if (!g) return "fehlt"; g.open = true; g.dispatchEvent(new Event("toggle")); return "ok"; })()`,
    returnByValue: true,
  });
  await sleep(400);
  const lexVor = await messen("Lexikon vor Antippen", "#lexikonInhalt");
  if (lexVor) {
    await kastenAntippen(`#lexikonInhalt details.lex-gruppe[data-station="${ST}"] .k-kasten`, "Lexikon nach Antippen");
    await messen("Lexikon nach Antippen", "#lexikonInhalt", { paare: lexVor });
    await klick(cdp, ".lex-zurueck");
    await sleep(450);
    await messen("Lexikon nach Zurück", "#lexikonInhalt", { paare: lexVor });
    /* Workaround aus AUFTRAG R1.2: Station zu- und aufklappen heilt heute */
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const g = document.querySelector('#lexikonInhalt details.lex-gruppe[data-station="${ST}"]');
        g.open = false; g.dispatchEvent(new Event("toggle")); g.open = true; g.dispatchEvent(new Event("toggle")); return "ok"; })()`,
      returnByValue: true,
    });
    await sleep(450);
    await messen("Lexikon nach zu/auf", "#lexikonInhalt", { paare: lexVor });
  } else {
    meld("R1.2 Lexikon: Baseline der Station-5-Karte unbrauchbar — weitere Lexikon-Messungen übersprungen");
  }

  /* Weg B: Fortschritt (wie Q1.3: Übersicht → Stations-Kasten) */
  await klick(cdp, 'header button[data-nav="progress"]').catch(() => {});
  await sleep(400);
  await klick(cdp, `#stationUebersicht .u-kasten[data-station="${ST}"]`).catch(() => {});
  await sleep(500);
  const fortVor = await messen("Fortschritt vor Antippen", "#stationDetail", { strikt: true });
  const anker = lexVor || fortVor;
  if (fortVor) {
    await kastenAntippen("#stationDetail .k-kasten", "Fortschritt nach Antippen");
    await messen("Fortschritt nach Antippen (Lexikon-Karte)", "#lexikonInhalt", anker ? { paare: anker } : {});
    await klick(cdp, ".lex-zurueck");
    await sleep(500);
    await messen("Fortschritt nach Zurück", "#stationDetail", { strikt: true });
  }

  return fehler;
}

/* ---------- Ablauf ---------- */
async function main() {
  const beginn = Date.now();
  beginnGlobal = beginn;
  if (typeof WebSocket === "undefined") throw new Error("Node hat kein eingebautes WebSocket (ab Node 22)");
  if (!fs.existsSync(EDGE)) throw new Error("Edge nicht gefunden: " + EDGE);

  const srv = await serverStarten();
  fs.rmSync(PROFIL, { recursive: true, force: true });

  const edge = spawn(EDGE, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--disable-extensions", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${PROFIL}`,
    `--window-size=1200,1000`, "about:blank",
  ], { stdio: "ignore" });
  const edgeBeenden = () => {
    try { execSync(`taskkill /PID ${edge.pid} /T /F`, { stdio: "ignore" }); } catch (e) { /* schon zu */ }
  };
  process.on("exit", edgeBeenden);

  let ziel = null;
  for (let i = 0; i < 40 && !ziel; i++) {
    zeitUebrig(beginn);
    await sleep(300);
    try { ziel = await zielHolen(); } catch (e) { /* Edge startet noch */ }
  }
  if (!ziel) throw new Error("Edge meldet keine Debugging-Ziele");

  const cdp = new Cdp(ziel.webSocketDebuggerUrl);
  await cdp.offen();
  await cdp.send("Runtime.enable");
  await cdp.send("Page.enable");
  await cdp.send("Log.enable");

  const konsoleFehler = [];
  cdp.bei("Runtime.consoleAPICalled", (p) => {
    if (p.type === "error") konsoleFehler.push(p.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 240));
  });
  cdp.bei("Runtime.exceptionThrown", (p) => {
    konsoleFehler.push(String((p.exceptionDetails && (p.exceptionDetails.exception?.description || p.exceptionDetails.text)) || "Ausnahme").slice(0, 240));
  });
  cdp.bei("Log.entryAdded", (p) => {
    if (p.entry.level === "error") konsoleFehler.push(String(p.entry.text || "").slice(0, 240));
  });

  await cdp.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html` });
  await cdp.ladung("Page.loadEventFired", 15000);
  await sleep(900); /* App-Init und KaTeX */

  const befunde = [];
  const meld = (text) => { befunde.push(text); console.log(text); };

  /* die drei Breiten */
  for (const [w, h] of BREITEN) {
    zeitUebrig(beginn);
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 700 });
    await sleep(400);

    let rand = (await cdp.send("Runtime.evaluate", { expression: RAND_AUSDRUCK, returnByValue: true })).result.value;
    meld(`Rand ${w}px: sw=${rand.sw}/${rand.vw} ${rand.fehler.length ? "ÜBER-RAND: " + rand.fehler.join(" | ") : "ok"}`);
    await foto(cdp, `ui-test-${w}-home.png`);

    /* einmalig (360 px): eine Runde durchlaufen */
    if (w === 360) {
      zeitUebrig(beginn);
      await klick(cdp, "#startCurriculum");
      await sleep(400);
      const zustand = { rundeFertig: false, aufgaben: 0, letzter: "" };
      for (let i = 0; i < 90; i++) {
        zeitUebrig(beginn);
        const z = (await cdp.send("Runtime.evaluate", { expression: PRUEF_AUSDRUCK, returnByValue: true })).result.value;
        zustand.letzter = JSON.stringify(z).slice(0, 120);
        if (z.summary) { zustand.rundeFertig = true; break; }
        if (z.karte) await klick(cdp, "#karteVerstanden");
        else if (z.feedback) { await klick(cdp, "#weiterBtn"); zustand.aufgaben++; }
        else if (z.jaNein) await klick(cdp, "#jaBtn");
        else if (z.keypad) {
          await klick(cdp, '#keypad button:not(.ok-breit)');
          await klick(cdp, "#keypad .ok-breit");
        } else await sleep(250);
        await sleep(200);
      }
      meld(zustand.rundeFertig
        ? `Runde: läuft durch (${zustand.aufgaben} Aufgaben beantwortet)`
        : `Runde: NICHT durchgelaufen — letzter Zustand ${zustand.letzter}`);
      await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await sleep(300);
      /* zurück zum Startbildschirm */
      const navs = await cdp.send("Runtime.evaluate", {
        expression: `(() => { const b = document.querySelector('button[data-nav="home"]'); if (b) b.click(); return "ok"; })()`,
        returnByValue: true,
      });
      await sleep(350);
    }
  }

  /* Lexikon */
  zeitUebrig(beginn);
  await klick(cdp, 'header button[data-nav="lexikon"]');
  await sleep(500);
  const lex = (await cdp.send("Runtime.evaluate", {
    expression: `(() => ({ aktiv: document.getElementById("lexikon").classList.contains("active"),
      eintraege: document.getElementById("lexikonInhalt").children.length }))()`,
    returnByValue: true,
  })).result.value;
  meld(`Lexikon: ${lex.aktiv ? "geht auf" : "GEHT NICHT AUF"}, ${lex.eintraege} Einträge`);
  let randLex = (await cdp.send("Runtime.evaluate", { expression: RAND_AUSDRUCK, returnByValue: true })).result.value;
  meld(`Rand Lexikon: ${randLex.fehler.length ? "ÜBER-RAND: " + randLex.fehler.join(" | ") : "ok"}`);
  await foto(cdp, "ui-test-lexikon.png");

  /* P3: die 14 Stations-Karten (seit Paket 10) */
  const kartenFehler = await kartenPruefung(cdp, meld);

  /* Q1.1: Pfeil-Kollisionen (Soll 0) */
  const pfeilGesamt = await pfeilPruefung(cdp, meld);

  /* Q1.3–Q1.5: Verhalten */
  const verhaltenFehler = await lexikonVerhalten(cdp, meld);

  /* Q2: Kette kumulativ + Zahlenstrahl-Foto */
  const q2Fehler = await q2Pruefungen(cdp, meld);

  /* R1: SVG-Texte (Techniken 1/4/134) + Pfeile nach Antippen —
     beide Checks müssen am heutigen Stand rot sein */
  const r1Fehler = await r1Pruefungen(cdp, meld);

  edgeBeenden();
  srv.close();

  const duplikate = [...new Set(konsoleFehler)].slice(0, 5);
  console.log(`Konsole: ${konsoleFehler.length} Fehler${duplikate.length ? " — " + duplikate.join(" | ") : ""}`);
  const okRand = befunde.filter((b) => b.includes("ÜBER-RAND")).length === 0 && kartenFehler === 0;
  const gesamt = konsoleFehler.length === 0 && okRand && pfeilGesamt === 0 && verhaltenFehler === 0 && q2Fehler === 0
    && r1Fehler === 0
    && befunde.some((b) => b.startsWith("Runde: läuft durch"))
    && befunde.some((b) => b.startsWith("Lexikon: geht auf"));
  console.log(gesamt ? "UI-TEST: BESTANDEN" : "UI-TEST: FEHLER");
  process.exitCode = gesamt ? 0 : 1;
}

main().catch((e) => {
  console.error("UI-TEST: GESCHEITERT —", e.message);
  process.exitCode = 1;
  process.exit(1);
});
