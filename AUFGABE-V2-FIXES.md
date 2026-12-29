# Übergabe: V2-Fixes (Stand 29.12.2026)

Diese Datei ist der Einstiegspunkt für die nächste Session. Sie enthält: Kontext,
die vollständige Befundliste des Reviews, den Bearbeitungsstand und alle
Konventionen. Die Befundliste ist die verbindliche Aufgabe — nicht die alte
„k11–k16 schreiben"-Planung!

## 1. Kontext

- Projekt: Kopfrechnen-Trainer, Offline-PWA, reines HTML/CSS/JS, kein Framework,
  kein Build-Schritt. Oberfläche Deutsch. Läuft via GitHub Pages offline auf
  dem Pixel: https://owly905.github.io/kopfrechnen-trainer/
- V2 ist großteils gebaut: Curriculum-Modus (Modus 1) + Krypto-Modus (Modus 2)
  mit Kategorien k01–k10 (Techniken 1–205), Tracking (EMA), adaptiver
  Schwierigkeit, Lexikon, Einstellungen.
- Ein Review hat Fehler gefunden (Abschnitt 3). **Diese Fixes sind die aktuelle
  Aufgabe.** Noch wurde KEIN Befund behoben — Stand 0.
- Repo: Branch `main`, Remote GitHub (Pages). V1 lief unter HEAD `8d7b777`;
  **alle V2-Änderungen sind noch nicht committet.** Für die Fix-Aufgabe gilt:
  kein `git commit`, kein `git push`, nichts verwerfen.

## 2. Regeln der aktuellen Aufgabe

1. Jede Datei lesen, bevor sie geändert wird. Jeden Befund am Code prüfen.
   Stimmt ein Befund nicht: nichts ändern, sondern melden.
2. Nur ändern, was für die Befunde nötig ist. Stil, Dateistruktur und
   Techniknummern bleiben.
3. **k11–k16 noch NICHT schreiben.** (Später: Techniken 206–304; nur-Theorie-
   Techniken geplant: 158, 162, 200, 213, 276, 277, 282, 296, 304 — 200 ist
   bereits „nur Theorie" umgesetzt.)
4. Im Code ASCII `-`; das typografische `−` (U+2212) nur in Texten und als Taste.
   **Niemals `−` in `${…}`-Ausdrücken** — das erzeugt Syntaxfehler und hat
   schon 4 davon verursacht.
5. `node --check` ist NICHT ausreichend als Nachweis (findet nur Syntaxfehler).
   Der Test aus Abschnitt F ist der Nachweis.

## 3. Befundliste des Reviews (verbindlich)

Aufbau: `tricks.js` = Curriculum (Modus 1); `krypto/helpers.js` +
`krypto/k01…k10_*.js` = Techniken 1–205 (Modus 2); `stats.js` = Einstellungen +
Statistik; `app.js` = Ablauf + Bewertung; `sw.js` = Offline-Cache.
Generator-Vertrag: `gen(stufe)` mit stufe 1–3 → `{ frage, antwort, format, weg,
html, toleranz? }`. Formate: `int, dec, frac, paar, rest, faktoren, bin, hex, bool`.

### A. App und Oberfläche (zuerst nach F)

1. **tricks.js, `genAuffuellen`:** `let a;` fehlt → ReferenceError bei jedem
   Aufruf.
2. **app.js, `stelleZusammen`:** max. 2 Aufgaben pro Technik; das Curriculum
   hat nur 3 Muster → höchstens 6 Aufgaben. Bei kleinen Pools das Limit
   anheben, damit die eingestellte Anzahl (8/10/12) erreicht wird. Gilt auch
   für kleine Krypto-Pools.
3. **index.html:** lädt `k10_polynome.js`, die Datei heißt `k10_koerper.js`
   (→ 404). Script-Tags für fehlende k11–k16 entfernen. Chip „k16" in
   `renderHome` nur zeigen, wenn die Kategorie geladen ist.
4. **styles.css:** `display: grid/flex` hebelt das `hidden`-Attribut aus
   (`#jaNein`, `#keypad`, `#einstStufe`). Ergänzen:
   `[hidden] { display: none !important; }`
5. **sw.js:** Cache auf `kopfrechnen-v2`; `stats.js` und alle vorhandenen
   `krypto/*.js` aufnehmen. Nur existierende Dateien eintragen — `addAll`
   scheitert sonst komplett.
6. **app.js, `pruefen`:** sofort abbrechen, wenn Feedback schon sichtbar
   (sonst Doppelwertung). Im keydown-Handler bei Enter `preventDefault()`,
   damit kein fokussierter Button zusätzlich auslöst.
7. **stats.js:**
   - `STATS.daten` zeigt nach Reset/Import auf das alte Objekt → als Getter
     bereitstellen.
   - `tagPruefen` läuft beim App-Start und erhöht die Serie ohne gelöste
     Aufgabe. Serie darf erst mit der ersten Aufgabe des Tages steigen;
     „heute" muss beim Tageswechsel trotzdem 0 zeigen.
   - In `aktualisieren` den Tageswechsel VOR dem Hochzählen prüfen, sonst geht
     die erste Aufgabe des Tages verloren.
   - Lokales Datum statt `toISOString()` (UTC) verwenden.
   - Import: fehlende Felder mit Standardwerten auffüllen.

### B. Falsche Aufgaben

- **k10 `polyStr`:** nutzt `f2bei(i, a)` — ACHTUNG: `f2bei(x, f)` wertet das
  Polynom an der Stelle x aus (x=0 → `f & 1`, x=1 → Parität des Hamming-Gewichts),
  es ist KEIN Bit-Zugriff! Richtig: `(a >> i) & 1`. Gleicher Fehler im `html`
  von 194. Betrifft 188–190, 194, 196–199 + weitere Erklärtexte.
  Soll: `polyStr(0b1011)` = `x^3+x+1`. *(Am helpers.js-Code verifiziert: die
  Beschreibung von f2bei stimmt.)*
- **190:** Frage verlangt Bitfolgen, `antwort` enthält Dezimalwerte.
  Lösung: `antwort: [Number(q.toString(2)), Number(r.toString(2))]`.
- **198:** `f2irreduzibel` gilt nur für Grad 2–3 (prüft nur Nullstellen in F₂),
  wird aber für Grad 4–5 benutzt (z. B. 10101 gilt fälschlich als irreduzibel).
  Allgemein prüfen: alle Teiler bis zum halben Grad. Außerdem `f & 1 === 0`
  zu `(f & 1) === 0`. *(helpers.js verifiziert: f2irreduzibel prüft nur
  f2bei(0/1) — Befund korrekt.)*
- **149:** `p` muss prim sein (derzeit auch 4 und 6).
- **44:** Nach der Korrektur sind `z2`, `n2` nicht immer teilerfremd → neu
  ziehen, bis ggT = 1. Soll: ggT(60, 120) = 60.
- **43:** gleiches Problem; dort ist nur der Rechenweg falsch.
- **41:** `delta` so begrenzen, dass `k` wirklich die nächste ganze Zahl zu
  n/c ist.
- **58, Stufe 3:** Prozentwerte über 100. Stattdessen z. B. eine
  Nachkommastelle (73,1 %).
- **94, 95:** mehrere gültige Zerlegungen, nur eine zählt. Nach dem Faktorpaar
  fragen, das am nächsten an √n liegt, und genau dieses als Antwort berechnen
  (beide Faktoren > 1, gleiche Parität). Bei 95 zusätzlich: nie n ≤ 0 oder n
  prim, und im Rechenweg wirklich bei ⌈√n⌉ starten und hochzählen.
- **127, Stufe 3:** bis zu 19 Stellen, Eingabelimit 14. Ab 10^14 nur die
  Umkehrfrage stellen.
- **117:** Bei r1 = r2 = 0 kommt 0 heraus, gefragt ist das kleinste positive
  x → Fall ausschließen.
- **59, 60, 62:** Ergebnis wird ungenannt gerundet. Stellenzahl in die Frage
  schreiben und `toleranz` so setzen, dass exakter und korrekt gerundeter Wert
  gelten.
- **134, Stufe 2:** Näherung weicht teils mehr als die Toleranz von der echten
  Wurzel ab → `d` kleiner wählen.

### C. Falsche Rechenwege

- **89:** `p1` und `p2` können gleich sein → verschieden wählen.
- **121:** im `html` bei „minus" ist das letzte Vorzeichen falsch:
  (a − d)² = a² − 2ad **+** d². Auch Sonderfall-Text („BOTH Vorzeichen
  umdrehen") korrigieren.
- **166:** Rechenweg gilt nur für zwei Hex-Ziffern; dreistellige brauchen ×256.
- **168:** 4er-Blöcke von rechts bilden, links mit Nullen auffüllen.
- **31:** Klammersatz „in Zweierpotenzen zerlegt" listet die ungeraden linken
  Werte statt der Zweierpotenzen.

### D. Falsche Lexikon-Beispiele

- **2:** 95 − 69,2 = 95 − 70 + 0,8 = 25,8
- **147:** 3^20 mod 21 ungeeignet (ggT(3, 21) = 3). Ersatz: 2^14 mod 21,
  φ(21) = 12, also 2² = 4.
- **158:** p = 23, a = 5, b = 8, m = 5; Babys 1, 5, 2, 10, 4; a^(−5) ≡ 15;
  8·15 ≡ 5 = a^1, also x = 5 + 1 = 6.
- **190:** (x³+x) ÷ (x+1): Q = x²+x, R = 0.
- **197:** (x²+x+1)²: 111 → 10101 (nicht 1011).
- **200:** Beispiel ersetzen: In GF(2³) mod 1011 ist 110 · 011 = 1, also
  110⁻¹ = 011.
- **202:** 110 · 11 = 1010, mod 1011 = 1.
- **205:** In F_(p^m) ergibt die m-fache (nicht p-fache) Iteration die Identität.

### E. Qualität

- Aufgaben mit immer gleicher Antwort abwechslungsreicher machen: 52 (immer
  „Ja"), 147 (immer 1), 146 Stufe 1–2 (immer 1), 72 Stufe 3 (immer 0),
  13 Stufe 1 (immer 200).
- Textreste korrigieren: „BOTH", „somewhere", „red$Polynom", „Bruchancestor",
  „ROT-komma-Schaltungen", „bekanannten", „zahlenen".
- `DOKU.md` auf den tatsächlichen Stand von V2 bringen.

### F. Test (ZUERST anlegen, Ausgangszustand messen!)

`test.html` (im Browser) UND `tools/test.js` (Node, ohne Abhängigkeiten) mit
gemeinsamer Prüflogik. Pro Generator und Stufe mindestens 2.000 Aufgaben:

- kein Absturz; kein `NaN`, `undefined`, `null` in frage/weg/html
- die angezeigte Lösung wird von der echten Funktion `bewerte` akzeptiert
- die Lösung ist mit dem Tastenfeld des Formats tippbar und hält das
  Eingabelimit ein
- die Antwort ist nicht über alle Aufgaben konstant
- unabhängige Nachrechnung, wo möglich: Grundrechenarten, mod, ggT, φ,
  Irreduzibilität und die k10-Polynomaufgaben. Den Polynomtext dabei aus der
  FRAGE zurücklesen und NICHT `polyStr` verwenden.

Kontrollnachweis: kurz einen alten Fehler wieder einbauen (z. B. `polyStr`),
zeigen, dass der Test anschlägt, dann wieder herausnehmen.

### Reihenfolge und Abschluss

1. F anlegen und Ausgangszustand messen (echte Testausgabe „vorher" sichern!).
2. A, B, C, D, E abarbeiten.
3. Test erneut ausführen; App im Browser prüfen: Curriculum-Runde mit 8
   Aufgaben, Ja/Nein nur bei Ja/Nein-Fragen, Kategorie 10 sichtbar, keine 404,
   Offline-Start.
4. Endbericht: je Befund „behoben / nicht behoben / Befund falsch" mit Datei;
   echte Testausgabe vorher UND nachher; was nicht geprüft werden konnte
   (nichts behaupten, was nicht ausgeführt wurde).

## 4. Bearbeitungsstand (Stand 29.12.2026)

**Erledigt (V2-Bau):**
- helpers.js (Helfer + `KRYPTO_KATS`-Registry), stats.js, app.js (~719 Zeilen),
  index.html (4 Reiter), styles.css, tricks.js (Curriculum mit `muster` +
  Stufengeneratoren).
- k01_addition (1–14), k02_multiplikation (15–32), k03_division (33–52),
  k04_prozent (53–74), k05_teilbarkeit (75–95), k06_modular (96–118),
  k07_potenzen (119–140), k08_gruppen (141–163; 158, 162 nur Theorie),
  k09_bits (164–187), k10_koerper (188–205; 200 nur Theorie).
- Syntaxfehler behoben (app.js Klammer, U+2212 in k01/k03/k05) — alle Dateien
  laufen durch `node --check`. `this.gen()`-Rückfälle in k08 entfernt.

**Fix-Aufgabe: Stand 0** — app.js, stats.js, index.html wurden zu Beginn
angelesen (Anzeige teils abgeschnitten), aber **kein Befund systematisch
verifiziert, nichts behoben**. Kleinere Eigenverifizierungen dieser Sitzung:
- `f2bei(x, f)` in helpers.js wertet das Polynom an x aus (nicht Bit-Zugriff)
  → Befund B/k10-polyStr ist real.
- `f2irreduzibel` prüft nur Nullstellen in F₂ → Befund B/198 ist real.
- `k10_koerper.js` existiert (nicht `k10_polynome.js`) → Befund A.3 plausibel.
- k11–k16 existieren nicht.

**Noch offen danach (alte Planung, NICHT in dieser Aufgabe):** k11–k16,
Vault-Notizen verdrahten, Protokoll, commit + push.

## 5. Technischer Kontext (kurz, aber vollständig)

- **Script-Ladeordnung in index.html:** tricks.js → krypto/helpers.js →
  k01…k10 → stats.js → app.js. Kategorien-Dateien machen nur
  `KRYPTO_KATS.push({id, titel, techniken:[…]})`; Helfer nur zur Laufzeit in
  gen-Funktionen nutzen, nicht beim Datei-Load; keine `const`-Doppeldeklarationen
  (ri, wahle, mischen … sind global).
- **bewerte() in app.js:** Toleranz nur bei `dec` (`tol + 1e-12`); `int` exakt;
  `paar` Eingabe „x, y" (Reihenfolge relevant); `rest` Eingabe „q R r";
  `bool` Buttons Ja/Nein; `faktoren` „×"-getrennt, sortiert; bin/hex
  führende Nullen normalisiert. Antworten müssen eindeutig sein (bei mehreren
  richtigen Lösungen z. B. die kleinste verlangen).
- **stats.js:** EINST-Defaults: `erklaerung:"ausführlich", anzahl:8,
  adaptiv:true, stufe:2, nurDrei:false`; STATS-Init: `{t:{}, serie:{letzter:"",
  anzahl:0}, heute:0, gesamt:0}`; localStorage-Keys `kr.stats`, `kr.settings`,
  `kr.kat`; Stat-Keys `${katId}:${nr}` (z. B. `k06:98`) bzw.
  `t${trickId}:${musterKey}`. EMA α=0,25; Klassifikation neu → schwach (<70 %)
  → ok (70–89 %) → sicher (≥90 % ab 10); Stufenwahl schwach→1, ok/neu→2,
  sicher→3; Gewichte schwach ×3 / ok ×1,5 / sicher ×0,5 × Priorität (★★★=3);
  max 2 Aufgaben pro Technik (→ Befund A.2!), max 3 neue Techniken pro Runde.
- **helpers.js-API:** ri/wahle/mischen/primZufall(min,max), mod/ggT/kgV/modpow/
  istPrim/PRIM_BIS_100/primfaktoren/teilerAnzahl/extEuklid/inversMod/ordnung/
  istPrimitiveWurzel/quadratreste (Set ohne 0)/wurzelMod (erste Wurzel oder
  null)/diskretLog (kleinstes k oder null)/phi/kuerze, inBin/inHex/
  hammingGewicht/bitlaenge, f2grad/f2mul/f2mod/f2gcd/f2bei (s.o.!)/
  f2irreduzibel (nur Grad 2–3!), ECC: kurveErstellen/punktNeg/punktDopp/
  punktAdd/punktMal/punktOrdnung (O = null) — ECC wird erst für k11 gebraucht.
- **Umgebung:** Windows, PowerShell; Node v26.15.1; Syntax-Sweep:
  `Get-ChildItem -Recurse -Filter *.js -Path . | ForEach-Object { node --check $_.FullName }`;
  lokal testen: `python -m http.server 8000` im Projektordner.
- **Quelle der 304 Techniken:** Notiz „Kopfrechnen_Kryptographie.md" im Vault (Projektordner-Nachbarn siehe AUFTRAG.md)
  (k08 ab Z. 178, k09 ab Z. 206, k10 ab Z. 233, k11 ab Z. 256, k12 ab Z. 276,
  k13 ab Z. 297, k14 ab Z. 320, k15 ab Z. 349, Merkwissen ab Z. 374).
- **Vault-Regeln (CLAUDE.md):** Deutsch, Befehle erklären (Nutzer hat nur
  Git/Python-Grundkenntnisse), vor Löschen/Überschreiben fragen, keine
  Passwörter/Keys in Dateien, Protokoll-Eintrag am Sitzungsende in
  `Gedächtnis/Protokoll.md` (3–5 Zeilen, Datum, erledigt/entschieden/offen).
