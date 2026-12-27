"use strict";

/* Service Worker: legt alle Dateien lokal ab → App läuft offline.
   WICHTIG bei jeder inhaltlichen Änderung: CACHE-Version erhöhen,
   z. B. "kopfrechnen-v1" → "kopfrechnen-v2" (sonst sehen Handys alte Dateien). */

const CACHE = "kopfrechnen-v1";
const DATEIEN = [
  "./",
  "index.html",
  "styles.css",
  "tricks.js",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

/* Installieren: alles vorab speichern */
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())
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
