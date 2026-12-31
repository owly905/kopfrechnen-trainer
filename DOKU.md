# DOKU – Kopfrechnen-Trainer

Was das Projekt ist, wie es funktioniert und wie du es erweiterst.

## Ziel

Offline nutzbare Web-App (PWA) fürs Handy (Google Pixel 10 Pro) mit zwei Modi:

- **Modus 1 – Curriculum** (`tricks.js`): Übungsaufgaben zum aktiven
  Kopfrechen-Trick (aktuell **Trick 1: Zahlen zerlegen**), mit Erklärung des
  schnellen Wegs nach jeder Antwort.
- **Modus 2 – Krypto** (`krypto/`): 282 Techniken in 14 Kategorien
  (k01 Addition … k14 Algebraische Vereinfachung) zum mentalen
  Krypto-Kopfrechnen — Plus, Multiplikation, Reste, φ, Fermat, Bits,
  GF(2^m), elliptische Kurven, Kombinatorik, Sicherheitsparameter, Algebra.
  Mit **Lernpfad**: 16 Stationen, Voraussetzungen, Freischaltung,
  Lernkarten, Einstufungstests (siehe „Der Lernpfad").

Dazu: Fortschritts-Tracking (EMA pro Technik), adaptive Schwierigkeit
(Krypto: Stufe 1–9 über eine Punkteleiste), Tages-Serie, Lexikon,
Einstellungen, Import/Export.

Projektordner (Pfad in den Arbeitsnotizen, Repo ist öffentlich und nennt keine Benutzernamen)
Live: `https://owly905.github.io/kopfrechnen-trainer/`

## Dateien

| Datei | Aufgabe |
|---|---|
| `index.html` | Gerüst: 4 Reiter (Üben, Krypto, Lexikon, Einstellungen/Statistik) |
| `styles.css` | Optik: dunkles Design, große Touch-Flächen, handy-optimiert |
| `tricks.js` | Curriculum: Trick-Erklärungen + Muster-Generatoren (Modus 1) |
| `krypto/helpers.js` | Geteilte Helfer (Zufall, Zahlentheorie, Bits, F₂-Polynome) + `KRYPTO_KATS`-Registry |
| `krypto/k01_addition.js` … `krypto/k14_algebra.js` | Krypto-Techniken 1–282 (Modus 2); jede Datei macht nur `KRYPTO_KATS.push({id, titel, techniken: [...]})` — k11: elliptische Kurven (206–220), k12: Kombinatorik (221–238), k13: Sicherheitsparameter (239–258), k14: Algebraische Vereinfachung (259–282) |
| `app.js` | Ablauf: Bildschirme, Runden, Tastenfeld, `bewerte()`, Feedback |
| `formel.js` | Wandelt normalen Text (Fragen, Schritte, Lexikon) in HTML mit KaTeX-Formeln; ohne `katex` bleibt nur maskierter Text |
| `vendor/katex/` | KaTeX 0.19.5 lokal (`katex.min.js`, `katex.min.css`, `fonts/` mit 20 woff2, `LICENSE`) — kein CDN, damit alles offline läuft |
| `lernpfad.js` | Lernpfad (Modus 2): 16 Stationen (80 %-Regel), Voraussetzungen, Freischaltung, Stufen-Sperren, Rundenbau (Bremsen, Festigungs-Viertel), Lernkarten, Einstufungstest |
| `stats.js` | Einstellungen (localStorage) + Statistik: EMA, Klassifikation, Stufenwahl, Tages-Serie, Export/Import (inkl. `kr.lernpfad`) |
| `sw.js` | Service Worker: Offline-Cache (Version `kopfrechnen-v11`) |
| `manifest.webmanifest` | Macht die Seite zur „App" (Name, Icon, Vollbild-Modus) |
| `icons/` | App-Icons (192/512 px), erzeugt von `tools\make-icons.ps1` |
| `test.html` | Test im Browser (2.000 Aufgaben pro Generator und Stufe) |
| `tools/test.js` | Derselbe Test in Node (ohne Browser): `node tools/test.js` — inkl. Statistik- und Lernpfad-Tests |
| `tools/test-formel.js` | Formel-Tests: feste Text/LaTeX-Paare, alle Generatoren × Stufen (Segmentzahl, Bedeutung, KaTeX-Fehler, Zeichen-Reste), in `tools/test.js` integriert |
| `tools/test-k11.js` | k11-Stresstest (nur Node): jeder Generator je Stufe 5.000-mal, zählt Abstürze/leere Aufgaben |
| `tools/test-k12.js` | k12-Nachrechner (unabhängiger Zählkern: Aufzählen, Bitmasken, Pascal-Dreieck) — Hook in `tools/test.js` |
| `tools/test-k13.js` | k13-Nachrechner (Fenster-Prüfung der ≈-Näherungen, exakte Bitlängen/Identitäten) — Hook in `tools/test.js` |
| `tools/test-k14.js` | k14-Nachrechner (Terme aus dem Fragetext, numerische Auswertung) — Hook in `tools/test.js` |
| `test-pruefungen.js` | Prüflogik: Abstürze, NaN/undefined, bewerte-Roundtrip, Tippbarkeit, Konstantheit; Schritte-Gleichungen unabhängig nachgerechnet (alle fertigen Stationen) |
| `test-nachrechner.js` | Unabhängige Nachrechnung (Mathe, Polynome, Regex-Formate) |
| `AUFGABE-V2-FIXES.md` | Übergabe: Review-Befunde der V2 und ihre Fixes |
| `TODO.md` | Offene Schritte |

## Bedienung

- Reiter **Üben** (Modus 1) oder **Krypto** (Modus 2) → Runde starten →
  8/10/12 Aufgaben → Antwort eintippen (Tastenfeld am Bildschirm, echte
  Tastatur am PC; Ja/Nein-Buttons bei Ja/Nein-Fragen) → **OK**.
- Nach jeder Antwort: richtig/falsch mit Lösung → klappbare Schritte →
  Rechenweg → Erklärung → „Weiter" (oder Enter). Tastenfeld und
  Ja/Nein-Buttons sind dann ausgeblendet und erscheinen bei der
  nächsten Aufgabe wieder.
- Reiter **Lexikon**: alle Tricks und Techniken; Kategorie-Chips filtern;
  gesperrte Techniken zeigen 🔒 und welche Voraussetzungen fehlen.
- Reiter **Einstellungen**: Erklärstil, Aufgaben pro Runde, adaptiv/feste
  Stufe, nur ★★★, Freies Üben, Statistik (Beherrschung, Serie),
  Export/Import, Reset.

## Der Lernpfad (Modus 2)

Krypto-Chip **„Lernpfad"** (Standard für neue Nutzer; gespeicherte Auswahl
bleibt): die 282 übbaren Techniken liegen in 16 Stationen (leicht → schwer).
Die Startseite zeigt `Station 3 von 16 · 6/17 beherrscht`.

**Freischaltung:**

- **Beherrscht** = Beherrschungswert (EMA) ≥ 75 % **und** mindestens
  eine Aufgabe auf Stufe 7 oder höher richtig (bei einer Stufen-Sperre:
  der höchsten erlaubten Stufe) — oder im Einstufungstest vollständig
  richtig gelöst.
- **Geschafft** = einmal beherrscht gewesen **oder** die geschafft-Regel
  erfüllt (mindestens 5 Aufgaben, EMA ≥ 75 %, Stufe 5 erreicht; bei
  Sperre die höchste erlaubte) **oder** eingestuft — bleibt
  **dauerhaft**, auch wenn der Wert später sinkt. Der aktuelle Wert bleibt maßgeblich für Fortschritts-
  anzeige, Schwächen-Auswahl und Wiederholungs-Rotation; **geschafft**
  zählt für Stationen, Voraussetzungen, Stufen-Sperren, Lexikon-Hinweise
  und die Neue-Technik-Grenze. So blockt eine gerutschte Technik später
  nichts mehr.
- **Stationen:** Station 1 ist offen; Station n öffnet, wenn Station n−1
  offen ist und dort mindestens 80 % der Techniken geschafft sind.
  Einmal offen bleibt offen (gespeichert).
- Eine Technik ist **frei**, wenn ihre Station offen ist und alle ihre
  Voraussetzungen geschafft sind. Einmal frei bleibt frei (dauerhaft
  gespeichert), auch wenn der Wert später sinkt. Schon geübte Techniken
  zählen sofort als frei — alte Statistik bleibt also nutzbar.
- **„Kann ich schon?"** (Startseite und Fortschritt): Einstufungstest je
  Station — eine Aufgabe pro noch nicht beherrschter Technik (auch
  gesperrte); **Ja/Nein-Techniken bekommen drei Aufgaben, alle drei
  müssen richtig sein** (Formaterkennung an der erzeugten Aufgabe,
  mischt eine Technik Formate, gilt die strengere Regel). Bestandene
  Techniken gelten dauerhaft als beherrscht; die Antworten fließen
  nicht in die normale Statistik. **Abbruch** (Reiterwechsel) übernimmt
  bereits vollständig bestandene Techniken.
- **Freies Üben** (Optionen, Standard aus): schaltet alle Techniken frei
  und umgeht die Sperren — auch „Alle gemischt", Kategorien und
  „Schwachstellen" nutzen sonst nur freie Techniken.

**Runden im Lernpfad:** höchstens **2 neue Techniken** pro Runde (je 2
Aufgaben, davor einmalig eine **Lernkarte** mit Idee und vorgerechnetem
Beispiel — „Verstanden" startet die Aufgabe) — aber nur, solange
**weniger als 6 geübte Techniken noch nie geschafft** sind; sonst
kommen erst Wiederholungen dran (Ausnahme: die Runde wird sonst nicht
voll, z. B. am Anfang). Etwa ein **Viertel jeder Runde** (2 von 8, 3 von
10 und 12) wiederholt **beherrschte** Techniken — am längsten nicht
dran zuerst, Rotation über einen gespeicherten Runden-Zähler (das
Tagesdatum allein würde Gleichstände nicht trennen); nur eingestufte,
nie geübte Techniken rücken gelegentlich in diese Wiederholung. Der
Rest ist Wiederholung aus freien, geübten Techniken — Schwächen und
lange nicht Geübte zuerst. **Reicht die Wiederholung nicht** (z. B.
nach kompletter Einstufung einer Station), wird **zuerst mit
eingestuften, nie geübten Techniken aufgefüllt** (jede höchstens 2×
pro Runde, Kennzeichnung „auffuellen") und **erst danach mit weiteren
neuen**. Ganz am Anfang (Pool leer) wird mit weiteren neuen Techniken
aufgefüllt.

**Schwierigkeit (adaptiv, Stufe 1–9):** neue Techniken starten auf
**Stufe 1** (leicht). Jede richtige Antwort füllt eine **Punkteleiste**
(0–8 Punkte); sind 8 Punkte voll, steigt die Stufe und die Leiste leert
sich. **3 Falsche in Folge** senken die Stufe um 1. Nach **14 Tagen
Pause** wird die nächste Aufgabe eine Stufe leichter gestellt — die
gespeicherte Stufe bleibt dabei erhalten. Die Anzeige zeigt bei der
Aufgabe zwei Punktreihen: **„Stufe"**
(9 Punkte, Strich nach dem 4. — der erste volle Punkt hinter dem Strich,
Stufe 5, heißt „geschafft") und **„Punkte"** (was bis zur nächsten
Stufe fehlt); volle und leere Punkte unterscheiden sich auch ohne Farbe
(●/○), Screenreader lesen „Stufe 3 von 9, 3 von 8 Punkten". Die Reihen
sind rund anderthalbmal so groß wie bisher (TN5.1) — wird der Kopf zu
breit (kleines Handy), brechen die zwei Reihen in zwei Zeilen um; der
Strich sitzt genau in der Mitte zwischen Punkt 4 und 5. Dieselbe
Stufen-Reihe steht im Feedback, Lexikon und auf den Stations-Karten;
nach einem Auf- oder Abstieg benennt der Feedback-Satz die Änderung.
Manche Stufen brauchen späteres Material (Technik 2, 35, 36 ab Stufe 7
brauchen Dezimalzahlen = Technik 10): die effektive Stufe bleibt so
lange gekappt, bis das freigeschaltet ist. **Auch Modus 1
(Curriculum-Tricks) nutzt dieselben Stufen und Punkte** (TN4): neue
Tricks starten auf Stufe 1 und steigen mit denselben Punkten auf und
ab; die Klassifikation (neu/schwach/ok/sicher) steuert nur noch, wie
oft ein Trick drankommt, nicht mehr die Stufe. Bei der Umstellung
behalten alte Bestände ihre bisher klassifikationsbasierte Stufe
(sicher → 7, ok → 4, schwach → 1, nie geübt → 1).

**Ziehen und Wiederholungen (TN2, TN1, TN3):** je Stufe zieht die App aus dem
Drittel des Generator-Pools, das zur Stufe passt (Stufe 1/4/7 das
leichteste, 2/5/8 das mittlere, 3/6/9 das schwerste). Bei kleinen
Vorräten übernimmt ein gleitendes Fenster (die leichtesten bzw.
schwersten Aufgaben, mittlere Stufe alles), solange es mindestens 8
verschiedene Aufgaben hergibt — darunter der ganze Pool. **Stufe 1
bleibt wirklich leicht** (TN3): höchstens 2 kleine Rechnungen, kleine
Zahlen, bei Plus/Minus höchstens ein Zehnerübergang — messbar als
höchstens 4 Lösungsschritte; Techniken, die das mit `gen(1)` nicht
schaffen, bekommen einen eigenen `einstieg`-Generator (oben). **Die letzten
8 Fragen je Technik bleiben im Kopf** (auch über Runden hinweg) und
werden nicht wieder gestellt, solange es andere gibt; „Statistik
zurücksetzen" leert das Gedächtnis mit. **Ja/Nein-Fragen losen die
Antwort zuerst aus** (Münzwurf) und ziehen dann aus dieser Hälfte —
sonst ist auf einer Stufe fast immer dieselbe Antwort richtig. Die
Schwere-Heuristik zählt Schritte, die Stellen-Summe der Zahlen,
**Überträge und Leihen** und die Antwortlänge; gleich schwere Aufgaben
werden zufällig gemischt. Technik 1 hat **keine feste Leiter** mehr:
jede Feinstufe 1–9 zieht aus einem eigenen Zahlenbereich nach dem
Vorbild der alten Vorbild-Aufgaben (9 + 6 bis 689 + 578).

**Daten:** Lernpfad-Fortschritt liegt in `kr.lernpfad` (frei, eingestuft,
gesehene Lernkarten, offene Stationen, Wiederholungs-Zähler, geschafft)
— getrennt von `kr.stats`. Der **Export enthält `kr.lernpfad` mit**; der
Import stellt es auf einem leeren Gerät wieder her. **Ältere Exporte
ohne das Feld** importieren unverändert und lassen den vorhandenen
Lernpfad unangetastet; fehlende Stufen werden aus der bisherigen
Klassifikation abgeleitet (sicher → 3, ok → 2, schwach → 1). **Fehlt
`geschafft`** (Bestände von vor Etappe 2), wird es einmalig aus dem
aktuellen Stand abgeleitet (beherrscht oder eingestuft) — beim Import
sofort, sonst beim App-Start. **„Statistik zurücksetzen" löscht
Statistik UND Lernpfad.**

## Der Generator-Vertrag

Jede Technik hat `gen(stufe)` mit `stufe` ∈ 1–3 und liefert:

```js
{ frage, antwort, format, weg, html, toleranz?, schritte? }
```

Techniken mit Feinstufen (bisher Technik 1) nehmen zusätzlich
`gen(stufe, fein)` mit `fein` ∈ 1–9 an — ohne zweiten Parameter ziehen
sie selbst passend zur Stufe.

**`einstieg(sg)` (TN3):** Techniken, deren `gen(1)` zu schwer für
Stufe 1 bleibt (die Methode braucht mehr als 4 Schritte), tragen
zusätzlich einen Einstiegs-Generator. Auf Stufe 1 zieht die App daraus
(ganzer Pool — alle einstieg-Aufgaben sind schon leicht), auf den
Stufen 2–9 wie gewohnt aus `gen`. `einstieg` braucht ≥ 8 verschiedene
Fragen und liefert dasselbe Objekt-Format wie `gen`.

Formate: `int` (exakt), `dec` (Toleranz), `frac`, `paar` („x, y"),
`rest` (Anzeige „q Rest r", eintippen „qRr" oder „q Rest r"), `faktoren`
(„x×y"), `bin`, `hex`, `bool` (Ja/Nein).
Techniken ohne `gen` sind nur Theorie (nur im Lexikon, z. B. 158, 162, 200).
Antworten müssen eindeutig sein (bei mehreren Lösungen die kleinste verlangen).

**`schritte` (Etappe 2, Stationen 1–3):** optionale Liste
`[{ text, nr? }]` mit dem Schritt-für-Schritt-Rechenweg in den echten
Zahlen der Aufgabe — alle Station-1–3-Techniken (1–9, 11–14, 15–28,
30, 31, 33–38, 75–85) liefern sie, alle anderen dürfen keine haben.
Die Anzeige erscheint nur bei Erklärung **„ausführlich"** als klappbare
Box „Schritte anzeigen": nach einer **falschen** Antwort offen, nach
einer **richtigen** zugeklappt; darunter Schneller Weg und allgemeine
Erklärung. Nach der Antwort sind Tastenfeld bzw. Ja/Nein ausgeblendet
(„Weiter" oder Enter führt zur nächsten Aufgabe).
Regeln für die Schritte: genau eine kleine Rechnung pro Schritt mit
Zwischenergebnis, nichts überspringen, so viele Schritte wie die
Aufgabe braucht (keine Füllschritte). Überträge werden mit
Stellennamen ausgeschrieben („7 Zehner + 7 Zehner = 14 Zehner, also
1 Hunderter“), Leihen nach dem Auseinandernahme-Muster („4 Zehner
reichen nicht für 9. 441 = 300 + 141. 141 − 90 = 51. 300 + 51 = 351.“)
— das alte Umpacken („44 Zehner = 34 Zehner + 10 Zehner“, „geliehen“)
kommt nirgends mehr vor. Helfer in `helpers.js`:
`schrittUebertragAdd` (Übertrag), `schrittLehnSub` (Leihen), dazu
`schrittAddBlocke`/`schrittSubBlocke`, die große Summanden und
Subtrahenden in Stellenblöcke zerlegen (größter zuerst) — jeder
Einzelschritt hat so höchstens einen Übertrag bzw. ein Leihen. Der
Hinweis entfällt, wenn eine glatte Zahl direkt sichtbar ist
(40 + 60 = 100). Pro Schritt gilt: höchstens EIN Übertrag oder EIN
Leihen. In Station 2 dürfen Produkt-Schritte nur kleines Einmaleins
(auch Nullen wie 40 × 30), ×10/100/1000 oder halbieren/verdoppeln
sein; in Station 3 Divisionen nur mit kleinem Teiler (≤ 13) oder
Zehnerpotenz — sonst zerlegen. Der letzte Schritt nennt das Ergebnis
so, wie man es eintippt (Komma, „−“, „q R r“, bei Ja/Nein das Wort mit
Grund). `nr` verweist nur auf die eigene Technik oder eine frühere aus
dem Lernpfad (z. B. Technik 9 nutzt das Neunerkomplement, Technik 8).
Der Test (test-pruefungen.js) rechnet jede Gleichung unabhängig nach
(linke und rechte Seite je als Kette — die Zerlegung „441 = 300 + 141“
muss stimmen), liest Stellennamen als Stellenwerte („7 Zehner“ → 7)
und prüft den letzten Schritt gegen die getippte Antwort; dazu
Passungs-Checks für die Techniken 1, 2 und 11. `tools/test-stationen.js`
prüft zusätzlich die Stations-Regeln: altes Leih-Muster verboten,
höchstens ein Übertrag/Leihen pro Schritt, nur erlaubte Produkt- und
Divisionsschritte in Station 2/3, Abstand höchstens 4 bei Technik
16/28, Technik 38 zeigt das Suchen des passenden Vielfachen, Technik
80/84 stoppen, sobald die Teilbarkeits-Entscheidung zweistellig direkt
sichtbar ist.

**`bild` (Etappe 3, Schrittobjekte):** jeder Schritt darf zusätzlich
`bild: { op, a, b, erg }` tragen — die Rechnung des Schritts als
Schriftrechnung untereinander (z. B. `{ op: "+", a: 1357, b: 90,
erg: 1447 }`). Die App zeigt sie zweispaltig: links Festbreite,
Zahlen rechtsbündig, Strich über dem Ergebnis; rechts der Text. Auf
schmalen Bildschirmen steht der Text unter dem Bild. Pflicht für
Schritte mit Übertrags-/Leih-Hinweis (Helfer setzen es automatisch),
verboten bei glatten direkt sichtbaren Zahlen — genau wie der
Hinweis selbst. Der Test rechnet `bild` unabhängig nach (`a op b =
erg`) und verlangt bild bei Hinweis-Schritten. `op` ist `"+"` oder
`"−"` (U+2212, wie im Text).

## Erweitern

**Neue Technik in einer bestehenden Kategorie (Beispiel k11 später):**

1. Datei `krypto/kNN_thema.js` anlegen; am Anfang NUR `KRYPTO_KATS.push(...)`
   mit `{id, titel, techniken: [{nr, titel, prio, gen, html}]}`.
2. **Lernpfad pflegen (Pflicht!):** in `lernpfad.js` die neue Technik in
   genau **eine Station** von `LERNPFAD_STATIONEN` einordnen (leicht nach
   schwer) und in `LERNPFAD_VORAUS` ihre **direkten Voraussetzungen**
   eintragen (0–3, immer aus derselben oder einer früheren Position des
   Lernpfads; reine Theorie nie als Voraussetzung). Ohne Eintrag ist die
   Technik nie gesperrt, gehört aber auch zu keinem Station-Fortschritt.
   Feld `schritte` (Schritt-für-Schritt-Rechnung mit den Zahlen der
   Aufgabe) liefern zurzeit alle Station-1–3-Techniken (1–9, 11–14,
   15–28, 30, 31, 33–38, 75–85) — für neue Stationen später genauso
   ergänzen; Schritte mit Übertrag/Leihe bekommen `bild` (siehe oben).
3. `<script>`-Tag in `index.html` EINFÜGEN (vor `stats.js`) und die Datei
   in `sw.js` bei `DATEIEN` aufnehmen (nur existierende Dateien — sonst
   scheitert `addAll` komplett!).
4. `CACHE`-Version in `sw.js` erhöhen (aktuell `kopfrechnen-v11`).
5. Test laufen lassen: `node tools/test.js` (Exit 0 = bestanden) — prüft
   auch Stationen und Voraussetzungen; für neue Formate einen Zweig im
   `test-nachrechner.js` ergänzen.

**Formeln in Texten:** Generatoren liefern weiter normalen Text (Unicode
wie `^`, `²`, `₂`, `√`, `·`, `mod`); erst die Anzeige ruft `FORMEL.html()`
(bzw. `FORMEL.element()` beim Lexikon-Aufklappen), das Formel-Kandidaten
erkennt und mit KaTeX rendert. Regeln:

- Ein ganzer Text `\( … \)` wird 1:1 als eine LaTeX-Formel gerendert
  (Pass-Through); bei KaTeX-Fehler erscheint der maskierte Originaltext —
  nie leer, nie ein roter Fehlertext.
- Automatisch erkannt werden u. a. Hochzahlen (`2^10`, `x²`), Tiefstellen
  (`1011₂`), Wurzeln, `mod`/`ggT`/`ord`/`min`, Brüche (`15/35`,
  `(a − b)/2`), Dezimalzahlen (`6,84`) und Prozent. Zwei-buchstabige
  Variablen in Klammern (`np`) bleiben erhalten; ` ^ ` (mit Leerzeichen)
  ist XOR (`⊕`).
- Ohne `katex` (global aus `vendor/katex/katex.min.js`) bleibt der Text
  normal (nur HTML-maskiert).
- Neue Technik-Texte einfach wie bisher schreiben; der Formel-Test
  (`tools/test-formel.js`) meldet, wenn Bedeutung oder Zeichen verloren
  gehen oder Marker (`^`, `√`, `≡`, `²`, `₂`, …) außerhalb von Formeln
  stehen bleiben.

**Neuer Trick (Modus 1):** in `tricks.js` `muster: [{key, name, gen}]`
füllen und `status: "aktiv"` setzen (alter Trick → `"spaeter"`).

## Lokal testen (am PC)

Der Service Worker braucht einen Webserver — ein Doppelklick auf `index.html`
reicht zum Anschauen, aber nicht für den Offline-Test:

```powershell
cd <Projektordner>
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

## Version und CACHE koppeln (Paket M3)

Zwei Nummern gehören zusammen und werden **immer zusammen** erhöht:

| Datei | Konstante | Stand |
|---|---|---|
| `app.js` | `APP_VERSION = "11"` | Anzeige in Optionen, Meldungen, Update-Hinweis |
| `sw.js` | `CACHE = "kopfrechnen-v11"` | Offline-Zwischenspeicher (neue Dateien gelten) |

Der automatisierte Test (`tools/test-runde.js`) prüft, dass beide dieselbe
Nummer tragen. Ablauf bei jeder Veröffentlichung:

1. Änderungen einbauen und testen.
2. In `sw.js` `CACHE` auf die nächste Nummer erhöhen und in `app.js`
   `APP_VERSION` dieselbe Nummer geben.
3. Erst dann committen. Ein Commit, der nur eine der beiden Nummern ändert,
   ist ein Fehler.

Verhalten beim Nutzer: Beim Start und beim Zurückkehren zur App prüft die
Seite höchstens einmal je 10 Minuten nach einer neuen Version. Steht eine
bereit, erscheint **„Neue Version bereit"** mit **„Neu laden"** — erst nach
dem Klick lädt die App neu (nie von selbst, nie während einer Runde, kein
Hinweis beim allerersten Besuch).

## Stand von V2

- Curriculum-Modus (Modus 1) mit Trick 1 aktiv; Tricks 2–6 folgen dem
  Curriculum aus `Kopfrechnen_Kryptographie.md` (Vault).
- Krypto-Modus (Modus 2) mit k01–k10 (Techniken 1–205), EMA-Tracking,
  adaptiver Schwierigkeit (schwach → Stufe 1, sicher → Stufe 3),
  Schwachstellen-Runde, „nur ★★★"-Filter.
- **Lernpfad (V3):** 12 Stationen mit Voraussetzungen und 80 %-Regel
  (Station n öffnet, wenn n−1 ≥ 80 % beherrscht; einmal offen bleibt
  offen), Freischaltung (5 Aufgaben, EMA ≥ 75 %), Lernkarten für neue
  Techniken, Einstufungstest („Kann ich schon?") mit 3-Aufgaben-Regel
  für Ja/Nein-Techniken und Abbruch-Übernahme, Runden mit max. 2 neuen
  (Bremsen: nur unter 6 offenen Techniken) und beherrschtem
  Wiederholungs-Viertel, adaptive Stufen pro Krypto-Technik (3 Richtige
  hoch / 2 Falsche runter, Start leicht), Stufen-Sperren für
  Kommazahlen-Techniken, „Freies Üben"-Option, 🔒 im Lexikon.
- Automatisierter Test (F) deckt Abstürze, Anzeige, Bewertung, Tippbarkeit,
  Konstantheit und rechnet die Aufgaben unabhängig nach.
- **Offen:** k15 Secret Sharing, MPC, HE (Techniken 283–304) und k16
  Merkwissen — Spec in `AUFTRAG.md` (Pakete 13/14).
