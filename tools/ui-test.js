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
const BUDGET_MS = 60000;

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

/* ---------- Ablauf ---------- */
async function main() {
  const beginn = Date.now();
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

  edgeBeenden();
  srv.close();

  const duplikate = [...new Set(konsoleFehler)].slice(0, 5);
  console.log(`Konsole: ${konsoleFehler.length} Fehler${duplikate.length ? " — " + duplikate.join(" | ") : ""}`);
  const okRand = befunde.filter((b) => b.includes("ÜBER-RAND")).length === 0;
  const gesamt = konsoleFehler.length === 0 && okRand && befunde.some((b) => b.startsWith("Runde: läuft durch"))
    && befunde.some((b) => b.startsWith("Lexikon: geht auf"));
  console.log(gesamt ? "UI-TEST: BESTANDEN" : "UI-TEST: FEHLER");
  process.exitCode = gesamt ? 0 : 1;
}

main().catch((e) => {
  console.error("UI-TEST: GESCHEITERT —", e.message);
  process.exitCode = 1;
  process.exit(1);
});
