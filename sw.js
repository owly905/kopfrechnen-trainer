"use strict";

/* Service Worker: legt alle Dateien lokal ab → App läuft offline.
   WICHTIG bei jeder inhaltlichen Änderung: CACHE-Version erhöhen,
   z. B. "kopfrechnen-v1" → "kopfrechnen-v2" (sonst sehen Handys alte Dateien). */

/* Befund A.5: Cache-Version für V2; stats.js und alle vorhandenen
   krypto-Dateien vorab speichern (nur existierende Dateien — addAll
   scheitert sonst komplett). k11–k16 kommen später dazu.
   Lernpfad (V3): lernpfad.js dazugekommen, CACHE einmalig erhöht. */
const CACHE = "kopfrechnen-v11";
const DATEIEN = [
  "./",
  "index.html",
  "styles.css",
  "tricks.js",
  "schwierigkeit.js",
  "lernpfad.js",
  "stats.js",
  "karte.js",
  "erklaerungen.js",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "krypto/helpers.js",
  "krypto/k01_addition.js",
  "krypto/k02_multiplikation.js",
  "krypto/k03_division.js",
  "krypto/k04_prozent.js",
  "krypto/k05_teilbarkeit.js",
  "krypto/k06_modular.js",
  "krypto/k07_potenzen.js",
  "krypto/k08_gruppen.js",
  "krypto/k09_bits.js",
  "krypto/k10_koerper.js",
  "krypto/k11_kurven.js",
  "krypto/k12_kombinatorik.js",
  "krypto/k13_sicherheit.js",
  "krypto/k14_algebra.js",
  "formel.js",
  "runde.js",
  "vendor/katex/katex.min.js",
  "vendor/katex/katex.min.css",
  "vendor/katex/LICENSE",
  "vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2",
];

/* Installieren: alles vorab speichern. M3-Fix: jede Datei mit
   cache: "reload" holen — sonst liefert der HTTP-Zwischenspeicher bei
   einem Update die alte Kopie und der neue CACHE bleibt leer alt. */
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(DATEIEN.map((datei) =>
        c.add(new Request(datei, { cache: "reload" })))))
      .then(() => self.skipWaiting())
  );
});

/* Aktivieren: alte Cache-Versionen wegwerfen */
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Anfragen: erst aus dem lokalen Cache, sonst aus dem Netz */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))
  );
});
