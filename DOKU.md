# DOKU – Kopfrechnen-Trainer

Was das Projekt ist, wie es funktioniert und wie du es erweiterst.

## Ziel

Offline nutzbare Web-App (PWA) fürs Handy (Google Pixel 10 Pro): Sie generiert
Übungsaufgaben zum aktiven Kopfrechen-Trick (aktuell **Trick 1: Zahlen zerlegen**)
und erklärt alle 6 Tricks des Curriculum aus deiner Notiz `Kopfrechnen.md`.
Nach jeder Antwort zeigt sie den **schnellen Weg** als Musterlösung — so lernst
du die Tricks beim Üben selbst.

Projektordner: `C:\Users\velebit\Projekte\kopfrechnen-trainer`

## Dateien

| Datei | Aufgabe |
|---|---|
| `index.html` | Gerüst: Startbildschirm, Übung, Runden-Ergebnis, Trick-Lexikon |
| `styles.css` | Optik: dunkles Design, große Touch-Flächen, handy-optimiert |
| `tricks.js` | **Inhalt**: Trick-Erklärungen + Aufgabengeneratoren — **hier wird erweitert** |
| `app.js` | Ablauf: Bildschirme, Tastenfeld, Bewertung, Feedback |
| `manifest.webmanifest` | Macht die Seite zur „App" (Name, Icon, Vollbild-Modus) |
| `sw.js` | Service Worker: speichert alle Dateien lokal → Offline-Nutzung |
| `icons/` | App-Icons (192/512 px), erzeugt von `tools\make-icons.ps1` |
| `tools/make-icons.ps1` | Skript, das die Icons als PNG zeichnet |
| `TODO.md` | Deine offenen Schritte (Repo anlegen, GitHub Pages, Handy-Installation) |

## Bedienung

- Reiter **Üben** → „Runde starten" → 8 Aufgaben → Antwort eintippen
  (Tastenfeld am Bildschirm oder echte Tastatur am PC) → **OK**
- Nach jeder Antwort: richtig/falsch **plus** der schnelle Weg → „Weiter"
- Reiter **Tricks**: Lexikon aller 6 Tricks; der aktive ist aufgeklappt (🔵)

## Wie die Aufgaben entstehen (`tricks.js`)

Trick 1 hat drei Muster, je ein Generator. Jeder Generator liefert ein Objekt
`{ frage, antwort, weg }`:

1. **Zehner auffüllen** (z. B. `48 + 37`): Zufallszahl mit Einer 5–9; der zweite
   Summand enthält mindestens den Füllbetrag zum nächsten Zehner.
2. **Faktoren zerlegen** (z. B. `7 × 26`): einstelliger Faktor 6–9 ×
   zweistelliger Faktor 20–49.
3. **Günstige Paare** (z. B. `125 + 47 + 75`): zwei Zahlen, die zusammen
   100 oder 200 ergeben, plus ein Mittelteil — Reihenfolge gemischt.

Eine Runde = 8 Aufgaben: je 3× / 3× / 2× aus den Mustern, gemischt.

## Erweitern: neuen Trick aktivieren (Beispiel Trick 2)

1. In `tricks.js` eine Funktion `rundeTrick2()` schreiben, die 8 Aufgaben-Objekte
   zurückgibt (Muster wie oben).
2. Im Trick-2-Objekt: `status: "spaeter"` → `"aktiv"` setzen und
   `runde: rundeTrick2` ergänzen. Bei Trick 1: `status: "spaeter"`.
3. Die Erklärung (`html`) von „kommt später" auf den vollen Inhalt umschreiben
   (Vorlage: Trick-1-Eintrag bzw. deine Notiz).
4. **Cache-Version erhöhen**: in `sw.js` oben `CACHE = "kopfrechnen-v1"` →
   `"kopfrechnen-v2"` — sonst zeigt dein Handy weiter die alte Version.
5. Speichern, committen, pushen (siehe unten). Nach ~1 Minute ist die App aktuell.

## Lokal testen (am PC)

Der Service Worker braucht einen Webserver — ein Doppelklick auf `index.html`
reicht zum Anschauen, aber nicht für den Offline-Test:

```powershell
cd C:\Users\velebit\Projekte\kopfrechnen-trainer
python -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen. Beenden mit **Strg+C**.
Icons neu erzeugen: `powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1`

## Deployment (GitHub Pages) — die Git-Befehle erklärt

| Befehl | Wirkung |
|---|---|
| `git init` | macht den Ordner (einmalig) zu einem Git-Repo |
| `git add -A` | merkt sich alle Dateien für den nächsten Speicherpunkt |
| `git commit -m "..."` | legt einen Speicherpunkt („Version") mit Nachricht an |
| `git remote add origin URL` | verknüpft den Ordner (einmalig) mit deinem GitHub-Repo |
| `git push -u origin main` | lädt alle Commits zu GitHub hoch (`-u` merkt sich den Weg) |

Danach im Repo auf GitHub: **Settings → Pages** → Branch `main`, Ordner `/ (root)`,
**Save** — GitHub baut daraus die Seite `https://owly905.github.io/kopfrechnen-trainer/`.

## Wie kommen Updates aufs Handy?

Kein Play Store, kein manuelles Update — die App holt sich Änderungen selbst:

1. `git push` → GitHub Pages liefert die neue Version (nach ~1 Minute).
2. Das Handy zeigt zunächst noch die **lokal gespeicherte Version** (das ist die
   Offline-Funktion). Bei jedem App-Start prüft Chrome im Hintergrund, ob eine
   neue `sw.js` existiert (spätestens alle 24 Stunden).
3. Ist die `CACHE`-Version erhöht, installiert sich das Update und der alte
   Cache wird gelöscht. Danach: App aus der App-Übersicht komplett schließen
   und neu öffnen — fertig. Für sofortiges Update: zweimal öffnen/schließen.

**Merke:** Ohne erhöhte `CACHE`-Version in `sw.js` glaubt das Handy, nichts habe
sich geändert, und zeigt dauerhaft die alte Version. Deshalb ist das Erhöhen
Pflichtschritt in „Erweitern".

## Grenzen von V1 (bewusst so)

- Kein Fortschrittsspeichern, keine Streaks, keine Phasen-/Zeitdruck-Logik.
- Die Struktur ist darauf vorbereitet (Zustand liegt zentral in `app.js`,
  Trick-Daten zentral in `tricks.js`).

**Roadmap:** Fortschritt speichern (localStorage) → Phasen-Logik (2× fehlerfrei =
Tempo) → Tricks 2–6 nach Curriculum freischalten → Zeitdruck-Modus.
