# DOKU – Kopfrechnen-Trainer

Was das Projekt ist, wie es funktioniert und wie du es erweiterst.

## Ziel

Offline nutzbare Web-App (PWA) fürs Handy (Google Pixel 10 Pro) mit zwei Modi:

- **Modus 1 – Curriculum** (`tricks.js`): Übungsaufgaben zum aktiven
  Kopfrechen-Trick (aktuell **Trick 1: Zahlen zerlegen**), mit Erklärung des
  schnellen Wegs nach jeder Antwort.
- **Modus 2 – Krypto** (`krypto/`): 205 Techniken in 10 Kategorien
  (k01 Addition … k10 Endliche Körper) zum mentalen Krypto-Kopfrechnen —
  Plus, Multiplikation, Reste, φ, Fermat, Bits, GF(2^m).

Dazu: Fortschritts-Tracking (EMA pro Technik), adaptive Schwierigkeit
(Stufe 1–3), Tages-Serie, Lexikon, Einstellungen, Import/Export.

Projektordner: `C:\Users\velebit\Projekte\kopfrechnen-trainer`
Live: `https://owly905.github.io/kopfrechnen-trainer/`

## Dateien

| Datei | Aufgabe |
|---|---|
| `index.html` | Gerüst: 4 Reiter (Üben, Krypto, Lexikon, Einstellungen/Statistik) |
| `styles.css` | Optik: dunkles Design, große Touch-Flächen, handy-optimiert |
| `tricks.js` | Curriculum: Trick-Erklärungen + Muster-Generatoren (Modus 1) |
| `krypto/helpers.js` | Geteilte Helfer (Zufall, Zahlentheorie, Bits, F₂-Polynome) + `KRYPTO_KATS`-Registry |
| `krypto/k01_addition.js` … `krypto/k10_koerper.js` | Krypto-Techniken 1–205 (Modus 2); jede Datei macht nur `KRYPTO_KATS.push({id, titel, techniken: [...]})` |
| `app.js` | Ablauf: Bildschirme, Runden, Tastenfeld, `bewerte()`, Feedback |
| `stats.js` | Einstellungen (localStorage) + Statistik: EMA, Klassifikation, Stufenwahl, Tages-Serie, Export/Import |
| `sw.js` | Service Worker: Offline-Cache (Version `kopfrechnen-v2`) |
| `manifest.webmanifest` | Macht die Seite zur „App" (Name, Icon, Vollbild-Modus) |
| `icons/` | App-Icons (192/512 px), erzeugt von `tools\make-icons.ps1` |
| `test.html` | Test im Browser (2.000 Aufgaben pro Generator und Stufe) |
| `tools/test.js` | Derselbe Test in Node (ohne Browser): `node tools/test.js` |
| `test-pruefungen.js` | Prüflogik: Abstürze, NaN/undefined, bewerte-Roundtrip, Tippbarkeit, Konstantheit |
| `test-nachrechner.js` | Unabhängige Nachrechnung (Mathe, Polynome, Regex-Formate) |
| `AUFGABE-V2-FIXES.md` | Übergabe: Review-Befunde der V2 und ihre Fixes |
| `TODO.md` | Offene Schritte |

## Bedienung

- Reiter **Üben** (Modus 1) oder **Krypto** (Modus 2) → Runde starten →
  8/10/12 Aufgaben → Antwort eintippen (Tastenfeld am Bildschirm, echte
  Tastatur am PC; Ja/Nein-Buttons bei Ja/Nein-Fragen) → **OK**.
- Nach jeder Antwort: richtig/falsch plus Rechenweg → „Weiter".
- Reiter **Lexikon**: alle Tricks und Techniken; Kategorie-Chips filtern.
- Reiter **Einstellungen**: Erklärstil, Aufgaben pro Runde, adaptiv/feste
  Stufe, nur ★★★, Statistik (Beherrschung, Serie), Export/Import, Reset.

## Der Generator-Vertrag

Jede Technik hat `gen(stufe)` mit `stufe` ∈ 1–3 und liefert:

```js
{ frage, antwort, format, weg, html, toleranz? }
```

Formate: `int` (exakt), `dec` (Toleranz), `frac`, `paar` („x, y"),
`rest` („q R r"), `faktoren` („x×y"), `bin`, `hex`, `bool` (Ja/Nein).
Techniken ohne `gen` sind nur Theorie (nur im Lexikon, z. B. 158, 162, 200).
Antworten müssen eindeutig sein (bei mehreren Lösungen die kleinste verlangen).

## Erweitern

**Neue Technik in einer bestehenden Kategorie (Beispiel k11 später):**

1. Datei `krypto/kNN_thema.js` anlegen; am Anfang NUR `KRYPTO_KATS.push(...)`
   mit `{id, titel, techniken: [{nr, titel, prio, gen, html}]}`.
2. `<script>`-Tag in `index.html` EINFÜGEN (vor `stats.js`) und die Datei
   in `sw.js` bei `DATEIEN` aufnehmen (nur existierende Dateien — sonst
   scheitert `addAll` komplett!).
3. `CACHE`-Version in `sw.js` erhöhen (aktuell `kopfrechnen-v2` → `-v3`).
4. Test laufen lassen: `node tools/test.js` (Exit 0 = bestanden) — für
   neue Formate einen Zweig im `test-nachrechner.js` ergänzen.

**Neuer Trick (Modus 1):** in `tricks.js` `muster: [{key, name, gen}]`
füllen und `status: "aktiv"` setzen (alter Trick → `"spaeter"`).

## Lokal testen (am PC)

Der Service Worker braucht einen Webserver — ein Doppelklick auf `index.html`
reicht zum Anschauen, aber nicht für den Offline-Test:

```powershell
cd C:\Users\velebit\Projekte\kopfrechnen-trainer
python -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen. Beenden mit **Strg+C**.
Test der Generatoren: `node tools/test.js` (oder `test.html` im Browser);
Icons neu erzeugen: `powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1`.

## Deployment (GitHub Pages) — die Git-Befehle erklärt

| Befehl | Wirkung |
|---|---|
| `git add -A` | merkt sich alle Dateien für den nächsten Speicherpunkt |
| `git commit -m "..."` | legt einen Speicherpunkt („Version") mit Nachricht an |
| `git push` | lädt alle Commits zu GitHub hoch |

GitHub Pages liefert daraus `https://owly905.github.io/kopfrechnen-trainer/`.

## Wie kommen Updates aufs Handy?

Kein Play Store, kein manuelles Update — die App holt sich Änderungen selbst:

1. `git push` → GitHub Pages liefert die neue Version (nach ~1 Minute).
2. Das Handy zeigt zunächst noch die **lokal gespeicherte Version** (das ist die
   Offline-Funktion). Bei jedem App-Start prüft Chrome im Hintergrund, ob eine
   neue `sw.js` existiert (spätestens alle 24 Stunden).
3. Ist die `CACHE`-Version erhöht, installiert sich das Update und der alte
   Cache wird gelöscht. Danach: App aus der App-Übersicht komplett schließen
   und neu öffnen.

**Merke:** Ohne erhöhte `CACHE`-Version in `sw.js` glaubt das Handy, nichts habe
sich geändert, und zeigt dauerhaft die alte Version.

## Stand von V2

- Curriculum-Modus (Modus 1) mit Trick 1 aktiv; Tricks 2–6 folgen dem
  Curriculum aus `Kopfrechnen_Kryptographie.md` (Vault).
- Krypto-Modus (Modus 2) mit k01–k10 (Techniken 1–205), EMA-Tracking,
  adaptiver Schwierigkeit (schwach → Stufe 1, sicher → Stufe 3),
  Schwachstellen-Runde, „nur ★★★"-Filter.
- Automatisierter Test (F) deckt Abstürze, Anzeige, Bewertung, Tippbarkeit,
  Konstantheit und rechnet die Aufgaben unabhängig nach.
- **Offen (später):** Kategorien k11–k16 (Techniken 206–304) schreiben;
  bisher nur Planung in der alten Notiz.
