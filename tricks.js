"use strict";

/* Trick-Datenbank: Erklärungen + Aufgabengeneratoren.
   Einen neuen Trick hinzufügen → siehe DOKU.md, Abschnitt "Erweitern". */

/* ---------- Helfer ---------- */
const ri = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function mischen(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ---------- Generatoren für Trick 1 (Zahlen zerlegen) ----------
   Jeder Generator liefert: { frage, antwort, weg } */

/* a) Zum nächsten Zehner auffüllen, z. B. 48 + 37 = 48 + 2 + 35 = 85 */
function genAuffuellen() {
  const a  = ri(2, 8) * 10 + ri(5, 9);   // Einer 5–9, "will" zum Zehner
  const f  = 10 - (a % 10);              // Füllbetrag zum nächsten Zehner
  const b  = ri(1, 9) * 10 + f + ri(0, 9 - f); // Einer von b ≥ f
  const rest = b - f;
  return {
    frage: `${a} + ${b}`,
    antwort: a + b,
    weg: `${a} + ${b} = ${a} + ${f} + ${rest} = ${a + f} + ${rest} = ${a + b}`,
  };
}

/* b) Faktoren zerlegen, z. B. 7 × 26 = 7 × 20 + 7 × 6 = 182 */
function genFaktoren() {
  const m = ri(6, 9);            // einstelliger Faktor
  const z = ri(2, 4);             // Zehner
  const e = ri(1, 9);             // Einer
  const t = z * 10 + e;           // zweistelliger Faktor (20–49)
  return {
    frage: `${m} × ${t}`,
    antwort: m * t,
    weg: `${m} × ${t} = ${m} × ${z * 10} + ${m} × ${e} = ${m * z * 10} + ${m * e} = ${m * t}`,
  };
}

/* c) Günstige Paare suchen, z. B. 125 + 47 + 75 = 200 + 47 = 247 */
function genPaare() {
  const summe = ri(0, 1) === 0 ? 100 : 200;
  const nice =
    summe === 100
      ? [15, 25, 35, 45, 55, 65, 75, 85]
      : [105, 115, 125, 135, 145, 155, 175];
  const a = nice[ri(0, nice.length - 1)];
  const c = summe - a;            // ergänzt a zur runden Summe
  const b = ri(16, 89);           // Mittelteil
  return {
    frage: mischen([a, b, c]).join(" + "),
    antwort: summe + b,
    weg: `${a} + ${c} = ${summe}, dann ${summe} + ${b} = ${summe + b}`,
  };
}

/* Eine Runde = 8 Aufgaben: 3 × auffüllen, 3 × Faktoren, 2 × Paare, gemischt */
function rundeTrick1() {
  return mischen([
    genAuffuellen(), genAuffuellen(), genAuffuellen(),
    genFaktoren(), genFaktoren(), genFaktoren(),
    genPaare(), genPaare(),
  ]);
}

/* ---------- Die 6 Tricks des Curriculum (aus Kopfrechnen.md) ---------- */
const TRICKS = [
  {
    id: 1,
    titel: "Zahlen zerlegen",
    status: "aktiv",
    runde: rundeTrick1,
    html: `
      <p><b>Idee:</b> Du zerlegst eine Zahl in bequemere Stücke — am besten so,
      dass Zehner, Hunderter oder günstige Faktoren entstehen. Drei Richtungen:</p>
      <p><b>a) Zum nächsten Zehner auffüllen (Addition):</b><br>
      48 + 37 = 48 + 2 + 35 = 50 + 35 = 85<br>
      <i>Die 8 im Einer-Feld „will“ zur 50 — gib ihr die 2 aus der 37.</i></p>
      <p><b>b) Faktoren zerlegen (Multiplikation):</b><br>
      7 × 26 = 7 × 20 + 7 × 6 = 140 + 42 = 182<br>
      <i>Das Distributivgesetz a · (b + c) = a·b + a·c — als Kopfrecher nutzt du es rückwärts.</i></p>
      <p><b>c) Günstige Paare suchen (Summen):</b><br>
      125 + 47 + 75 = 125 + 75 + 47 = 200 + 47 = 247<br>
      <i>Erst Paare suchen, die zusammen einen runden Wert ergeben, dann den Rest dazugeben.
      Die Reihenfolge ist dir frei (Kommutativgesetz).</i></p>
      <p><b>Merksatz:</b> Zerlegen heißt: die Rechnung in lauter leichte Teilrechnungen
      verwandeln und die runden Werte abgreifen, die die Zahlen dir anbieten.</p>`,
  },
  {
    id: 2,
    titel: "Runden + Korrigieren",
    status: "spaeter",
    html: `
      <p><b>Wozu:</b> Unbequeme Zahlen glätten — 297 wird zu 300 − 3.
      Damit werden Summanden leicht, die „krumm“ sind.</p>
      <p class="kommt">Kommt im Curriculum nach Trick 1. Die volle Erklärung mit
      Beispielen erscheint hier, sobald Trick 1 sitzt.</p>`,
  },
  {
    id: 3,
    titel: "Schätzen & Überschlagen",
    status: "spaeter",
    html: `
      <p><b>Wozu:</b> Vor jeder Rechnung die Größenordnung bestimmen — und am Ende
      prüfen: „Muss das überhaupt passen?“ Deine Fehlerkontrolle im Kopf.</p>
      <p class="kommt">Kommt im Curriculum. Erklärung folgt, sobald du dort ankommst.</p>`,
  },
  {
    id: 4,
    titel: "Geschickt multiplizieren",
    status: "spaeter",
    html: `
      <p><b>Wozu:</b> ×5 (Hälfte von ×10), ×9 (×10 minus die Zahl selbst), ×11, ×25
      (×100 geteilt durch 4) — und Faktoren weiter zerlegen.</p>
      <p class="kommt">Kommt im Curriculum. Erklärung folgt, sobald du dort ankommst.</p>`,
  },
  {
    id: 5,
    titel: "Geschickt dividieren",
    status: "spaeter",
    html: `
      <p><b>Wozu:</b> ÷5 (erst ×2, dann ÷10), Teiler zerlegen (96 ÷ 6 = 96 ÷ 2 ÷ 3),
      und bei Brüchen: erst kürzen, dann rechnen.</p>
      <p class="kommt">Kommt im Curriculum. Erklärung folgt, sobald du dort ankommst.</p>`,
  },
  {
    id: 6,
    titel: "Bruch → Dezimal → Prozent",
    status: "spaeter",
    html: `
      <p><b>Wozu:</b> Dein Schwerpunkt — verbindet alle Tricks davor.
      Bis dahin: die Anker-Tabelle zum Nachschlagen und Auswendiglernen:</p>
      <table>
        <tr><th>Bruch</th><th>Dezimal</th><th>Prozent</th><th>Kopfpfad</th></tr>
        <tr><td>1/2</td><td>0,5</td><td>50 %</td><td>Hälfte von 100</td></tr>
        <tr><td>1/4</td><td>0,25</td><td>25 %</td><td>Hälfte von 1/2</td></tr>
        <tr><td>1/5</td><td>0,2</td><td>20 %</td><td>100 / 5 — oder 2/10</td></tr>
        <tr><td>1/10</td><td>0,1</td><td>10 %</td><td>Zehntel</td></tr>
        <tr><td>1/3</td><td>≈ 0,333</td><td>≈ 33,3 %</td><td>100 / 3 ≈ 33,3</td></tr>
        <tr><td>1/6</td><td>≈ 0,167</td><td>≈ 16,7 %</td><td>Hälfte von 1/3</td></tr>
        <tr><td>1/8</td><td>0,125</td><td>12,5 %</td><td>Hälfte von 1/4</td></tr>
      </table>
      <p class="kommt">Baustein-Prinzip: 3/4 = 1/2 + 1/4 = 75 % ·
      2/5 = 2 × 1/5 = 40 % · 5/8 = 1/2 + 1/8 = 62,5 %.</p>`,
  },
];
