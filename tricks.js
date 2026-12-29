"use strict";

/* Trick-Datenbank des Curriculum (Kopfrechnen.md): Erklärungen + Muster-Generatoren.
   Einen neuen Trick aktivieren → siehe DOKU.md, Abschnitt "Erweitern".
   Helfer (ri, wahle, mischen) kommen aus krypto/helpers.js (bei Aufruf geladen).
   Jeder Generator nimmt eine Stufe: 1 leicht, 2 normal, 3 schwer. */

/* ---------- Muster-Generatoren Trick 1 (Zahlen zerlegen) ----------
   Rückgabe je Aufgabe: { frage, antwort, format, weg, html } */

/* a) Zum nächsten Zehner auffüllen, z. B. 48 + 37 = 48 + 2 + 35 = 85 */
function genAuffuellen(stufe) {
  let a;
  if (stufe <= 1) { a = ri(2, 8) * 10 + ri(5, 9); }
  else if (stufe === 2) { a = ri(10, 49) * 10 + ri(5, 9); }
  else { a = ri(10, 99) * 10 + ri(5, 9); }
  const f = 10 - (a % 10);                       // Füllbetrag zum nächsten Zehner
  const b = ri(1, 9) * 10 + ri(f, 9);            // Einer von b ≥ Füllbetrag
  const rest = b - f;
  return {
    frage: `${a} + ${b}`,
    antwort: a + b,
    format: "int",
    weg: `${a} + ${b} = ${a} + ${f} + ${rest} = ${a + f} + ${rest} = ${a + b}`,
    html: `<p><b>Schritt für Schritt:</b> Die ${a % 10} im Einer-Feld „will“ zum nächsten Zehner:
      Gib ihr die ${f} aus der ${b}. Übrig bleibt ${rest} — also ${a} + ${f} = ${a + f},
      dann ${a + f} + ${rest} = ${a + b}.</p>
      <p><b>Warum:</b> Zehner sind leichter zu addieren als krumme Einer.
      Du tauschst eine schwer zu merkende Rechnung gegen zwei leichte.</p>`,
  };
}

/* b) Faktoren zerlegen, z. B. 7 × 26 = 7 × 20 + 7 × 6 = 182 */
function genFaktoren(stufe) {
  let m, z;
  if (stufe <= 1) { m = ri(6, 9); z = ri(2, 4); }
  else if (stufe === 2) { m = ri(6, 9); z = ri(5, 9); }
  else { m = ri(11, 19); z = ri(2, 9); }
  const e = ri(1, 9);
  const t = z * 10 + e;
  const weg = stufe >= 3
    ? `${m} × ${t} = (${10} + ${m - 10}) × ${t} = ${10 * t} + ${(m - 10) * t} = ${m * t}`
    : `${m} × ${t} = ${m} × ${z * 10} + ${m} × ${e} = ${m * z * 10} + ${m * e} = ${m * t}`;
  return {
    frage: `${m} × ${t}`,
    antwort: m * t,
    format: "int",
    weg,
    html: `<p><b>Schritt für Schritt:</b> Zerlege ${stufe >= 3 ? `den ersten Faktor: ${m} = ${10} + ${m - 10},` : `den zweiten Faktor: ${t} = ${z * 10} + ${e},`}
      multipliziere beide Teile einzeln und addiere: ${weg}.</p>
      <p><b>Warum:</b> Distributivgesetz a · (b + c) = a·b + a·c — als Kopfrecher nutzt du es rückwärts:
      Statt einer schweren Rechnung zwei leichte.</p>`,
  };
}

/* c) Günstige Paare suchen, z. B. 125 + 47 + 75 = 200 + 47 = 247 */
function paar(summe) {
  const a = ri(1, summe / 10 - 1) * 10 + 5;      // endet auf 5, Partner endet auf 5
  return [a, summe - a];
}

function genPaare(stufe) {
  if (stufe >= 3) {
    /* zwei Paare, vier Summanden */
    const s1 = ri(1, 2) * 100, s2 = ri(1, 2) * 100;
    const [a1, b1] = paar(s1), [a2, b2] = paar(s2);
    return {
      frage: mischen([a1, b1, a2, b2]).join(" + "),
      antwort: s1 + s2,
      format: "int",
      weg: `${a1} + ${b1} = ${s1}, ${a2} + ${b2} = ${s2}, zusammen ${s1} + ${s2} = ${s1 + s2}`,
      html: `<p><b>Schritt für Schritt:</b> Such zuerst die Paare, die runde Werte ergeben:
        ${a1} + ${b1} = ${s1} und ${a2} + ${b2} = ${s2}. Dann ${s1} + ${s2} = ${s1 + s2}.</p>
        <p><b>Warum:</b> Die Reihenfolge ist dir frei (Kommutativgesetz) —
        greif dir zuerst die runden Werte, die die Zahlen dir anbieten.</p>`,
    };
  }
  const summe = ri(1, stufe === 1 ? 2 : 4) * 100;
  const [a, c] = paar(summe);
  const b = ri(16, 89);
  return {
    frage: mischen([a, b, c]).join(" + "),
    antwort: summe + b,
    format: "int",
    weg: `${a} + ${c} = ${summe}, dann ${summe} + ${b} = ${summe + b}`,
    html: `<p><b>Schritt für Schritt:</b> ${a} und ${c} ergeben zusammen ${summe}.
      Dann ${summe} + ${b} = ${summe + b}.</p>
      <p><b>Warum:</b> Erst Paare suchen, die zusammen einen runden Wert ergeben,
      dann den Rest dazugeben — Reihenfolge frei wählbar (Kommutativgesetz).</p>`,
  };
}

/* ---------- Die 6 Tricks des Curriculum (aus Kopfrechnen.md) ---------- */
const TRICKS = [
  {
    id: 1,
    titel: "Zahlen zerlegen",
    status: "aktiv",
    muster: [
      { key: "a", name: "Zehner auffüllen", gen: genAuffuellen },
      { key: "b", name: "Faktoren zerlegen", gen: genFaktoren },
      { key: "c", name: "Günstige Paare", gen: genPaare },
    ],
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
