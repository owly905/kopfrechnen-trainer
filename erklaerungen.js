"use strict";

/* ---------- Erklärungen in drei Ebenen (Paket P4) ----------
   Text nach Lexikon-Vorlage.md für genau die Techniken 1, 4, 34,
   113, 117 und 134 — mehr kommt hier nicht rein. app.js rendert
   daraus Lernkarte (e1) und Lexikon (e1, e2, zugeklappt e3); art
   ist das Ergebnisart-Schild. bildHtml ist fertiges HTML
   (Zahlenstrahl bzw. Kette; die Kette schaltet app.js selbst).
   Alle Zahlenbeispiele sind nachgerechnet. Notation: × − ÷, kein
   ^, kein %, ≈ nur bei Genähertem. */

const ERKLAERUNGEN = (() => {
  return {

    /* ---------- 1: Addition durch Ausgleich ---------- */
    1: {
      art: "exakt",
      e1: {
        aufgabe: "197 + 48 = ?",
        idee: "Eine Zahl wird zur nächsten runden Zahl aufgerundet. Mit runden Werten rechnet es sich leichter; der geliehene Betrag kommt am Ende zurück.",
        erkennen: "Ein Summand liegt nur wenige unter oder über einer runden Zahl (Zehner oder Hunderter).",
        beispiel: [
          { schritt: "197 + 3 = 200", gedanke: "Die 197 liegt 3 unter der runden 200 — ich leih mir kurz 3." },
          { schritt: "200 + 48 = 248", gedanke: "Jetzt rechnet es sich leicht: runde 200 plus 48." },
          { schritt: "248 − 3 = 245", gedanke: "Die geliehenen 3 am Ende zurückgeben." },
        ],
        aufpassen: {
          falsch: "Bei 197 + 48 die 3 leihen und das Zurückgeben vergessen: 248 als Ergebnis stehen lassen statt 245.",
          richtig: "Gleich mitdenken: 197 + 3 = 200 geliehen, dann 200 + 48 = 248 und am Ende 248 − 3 = 245.",
        },
        merksatz: "Leihen zum runden Wert, am Ende zurückzahlen.",
      },
      e2: {
        regel: "a + b mit a = r − d — a liegt knapp unter der runden Zahl r, d ist der Abstand — dann ist a + b = r + b − d. Liegt a knapp über der runden Zahl r, also a = r + d, gilt a + b = r + b + d. r ist eine runde Zahl (Zehner oder Hunderter), d ist klein (bis etwa 9), a und b sind ganze Zahlen.",
        warum: [
          "a und r − d sind dieselbe Zahl — nur anders hingeschrieben.",
          "Also ist a + b = (r − d) + b = r + b − d.",
          "r + b rechnet sich leicht, weil r rund ist; das − d ist ein kleiner Nachtrag am Ende.",
        ],
        bedingungen: "Die Umformung ist für alle Zahlen exakt; die Bedingung betrifft nur die Bequemlichkeit: a muss nah an einer runden Zahl liegen, und der Ausgleich muss etwas bringen. Bei 54 + 35 = 89 zum Beispiel genügt das Zerlegen, denn 4 + 5 = 9 geht ohne Übergang — ein Ausgleich wäre nur ein Extra-Schritt.",
        sonderfaelle: "a ist schon rund (d = 0): direkt addieren. Beide Zahlen nah an runden Zahlen: nacheinander ausgleichen — 98 + 97 = 100 + 95 = 195. Auch übers runde Ziel hinaus passt es: 203 + 48 = 200 + 48 + 3 = 251.",
        grenzen: "Kommt keine runde Zahl in der Nähe vor, ist die Technik unpraktisch, aber nie falsch — dann stellenweise zerlegen und addieren.",
        kontrolle: "Nur die Einerziffern prüfen: 7 + 8 = 15, das Ergebnis muss auf 5 enden — 245 endet auf 5.",
      },
      bildHtml: `<div class="bild bild-zahlenstrahl" data-bild="zahlenstrahl">
<svg viewBox="0 0 360 92" width="100%" role="img" aria-label="Zahlenstrahl: 197 leihen 3 bis zur runden 200, plus 48 macht 248, minus 3 ergibt 245">
  <line x1="14" y1="56" x2="346" y2="56" stroke="#222" stroke-width="2"/>
  <line x1="18" y1="52" x2="18" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="37.1" y1="52" x2="37.1" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="322.9" y1="52" x2="322.9" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="342" y1="52" x2="342" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="18" y1="30" x2="34" y2="30" stroke="#c0392b" stroke-width="2"/>
  <polygon points="37.1,30 30,27 30,33" fill="#c0392b"/>
  <line x1="342" y1="30" x2="326" y2="30" stroke="#c0392b" stroke-width="2"/>
  <polygon points="322.9,30 330,27 330,33" fill="#c0392b"/>
  <line x1="37.1" y1="82" x2="339" y2="82" stroke="#c0392b" stroke-width="2"/>
  <polygon points="342,82 335,79 335,85" fill="#c0392b"/>
  <text x="27.5" y="22" text-anchor="middle" font-size="15" fill="#c0392b">+3</text>
  <text x="332.5" y="22" text-anchor="middle" font-size="15" fill="#c0392b">−3</text>
  <text x="190" y="76" text-anchor="middle" font-size="15" fill="#c0392b">+48</text>
  <text x="18" y="46" text-anchor="middle" font-size="15" fill="#222">197</text>
  <text x="342" y="46" text-anchor="middle" font-size="15" fill="#222">248</text>
  <text x="37.1" y="72" text-anchor="middle" font-size="15" fill="#222">200</text>
  <text x="322.9" y="72" text-anchor="middle" font-size="16" font-weight="bold" fill="#222">245</text>
</svg>
</div>
<p class="bild-satz">So sieht 197 + 48 auf dem Zahlenstrahl aus: Die 197 leiht sich 3 bis zur runden 200, dann kommen 48 dazu, am Ende gehen die 3 zurück.</p>`,
    },

    /* ---------- 4: Stellenweise Subtraktion ---------- */
    4: {
      art: "exakt",
      e1: {
        aufgabe: "347 − 126 = ?",
        idee: "Die Zahl, die man abzieht, in Hunderter, Zehner und Einer zerlegen und stufenweise abziehen, vom größten Block zum kleinsten. Jeder Zug ist eine kleine Aufgabe.",
        erkennen: "Subtraktion, bei der sich die Zahl, die man abzieht, glatt in Zehner- und Hunderterblöcke zerlegen lässt.",
        beispiel: [
          { schritt: "347 − 126 = 347 − 100 − 20 − 6", gedanke: "Die 126 zerlegen: 100 + 20 + 6." },
          { schritt: "347 − 100 = 247", gedanke: "Erst die Hunderter weg." },
          { schritt: "247 − 20 = 227", gedanke: "Dann die Zehner." },
          { schritt: "227 − 6 = 221", gedanke: "Zuletzt die Einer." },
        ],
        aufpassen: {
          falsch: "Bei 347 − 126 die Einer zuerst nehmen und Ziffern rückwärts merken: 7 − 6, dann 4 − 2, dann 3 − 1 — alle drei Teilergebnisse müssen im Kopf bleiben.",
          richtig: "Groß nach klein: 347 − 126 wird zu 347 − 100 = 247, dann 247 − 20 = 227, zuletzt 227 − 6 = 221 — nach jedem Zug eine fertige Zwischenzahl.",
        },
        merksatz: "Großes zuerst, Einer zum Schluss.",
      },
      e2: {
        regel: "a − b mit a ≥ b ≥ 0 — Zerlege b = h + z + e in Hunderter h, Zehner z und Einer e (Blöcke dürfen 0 sein). Dann ist a − b = a − h − z − e, gerechnet in dieser Reihenfolge.",
        warum: [
          "b = h + z + e ist die Stellenwertzerlegung — dieselbe Zahl, nur in Teilen.",
          "Die Reihenfolge des Abziehens ändert nichts: (a − h) − z − e = a − (h + z + e) = a − b.",
          "Der echte Vorteil: Nach jedem Zug liegt eine fertige Zwischenzahl im Kopf (403 − 100 = 303, 303 − 20 = 283), und man muss sich keine gemerkte 1 und keine Ziffern rückwärts merken.",
        ],
        bedingungen: "Exakt für alle a ≥ b ≥ 0. Im Kopf kann der Einer-Zug ins Leihen geraten: 403 − 126 braucht beim Einer-Zug ein Leihen über den Zehner, egal ob man groß nach klein (283 − 6) oder Einer zuerst (403 − 6) rechnet. Der Unterschied ist der Weg dorthin: groß nach klein liefert nach jedem Zug eine fertige Zwischenzahl (303, 283) und spart die Leih-Kette mit der gemerkten 1. Krumme Blöcke wie 347 − 260 = 347 − 200 − 60 gehen genauso.",
        sonderfaelle: "Endet b auf 0, fällt der Einer-Zug weg: 347 − 120 = 347 − 100 − 20 = 227. Ist ein Block 0, wird er übersprungen: 407 − 105 = 407 − 100 − 5 = 302.",
        grenzen: "Ist die Zahl, die man abzieht, nah an einer runden Zahl, ist Ausgleichen oft schneller: bei 95 − 69 bringt 95 − 70 + 1 = 26 mehr, denn stellenweise müsste 35 − 9 leihen.",
        kontrolle: "Probe durch Addieren: Ergebnis plus die Zahl, die man abzieht, muss wieder a geben: 221 + 126 = 347.",
      },
      bildHtml: `<div class="bild bild-zahlenstrahl" data-bild="zahlenstrahl">
<svg viewBox="0 0 360 76" width="100%" role="img" aria-label="Zahlenstrahl: von 347 zuerst 100 abziehen, dann 20, dann 6, Ergebnis 221">
  <line x1="14" y1="56" x2="346" y2="56" stroke="#222" stroke-width="2"/>
  <line x1="18" y1="52" x2="18" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="33.4" y1="52" x2="33.4" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="84.9" y1="52" x2="84.9" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="342" y1="52" x2="342" y2="60" stroke="#222" stroke-width="2"/>
  <line x1="342" y1="30" x2="88" y2="30" stroke="#c0392b" stroke-width="2"/>
  <polygon points="84.9,30 91.9,27 91.9,33" fill="#c0392b"/>
  <line x1="84.9" y1="30" x2="36.4" y2="30" stroke="#c0392b" stroke-width="2"/>
  <polygon points="33.4,30 40.4,27 40.4,33" fill="#c0392b"/>
  <line x1="33.4" y1="30" x2="21" y2="30" stroke="#c0392b" stroke-width="2"/>
  <polygon points="18,29.5 25,27 25,33" fill="#c0392b"/>
  <text x="213" y="22" text-anchor="middle" font-size="15" fill="#c0392b">−100</text>
  <text x="59" y="22" text-anchor="middle" font-size="15" fill="#c0392b">−20</text>
  <text x="26" y="22" text-anchor="middle" font-size="15" fill="#c0392b">−6</text>
  <text x="342" y="46" text-anchor="middle" font-size="15" fill="#222">347</text>
  <text x="84.9" y="46" text-anchor="middle" font-size="15" fill="#222">247</text>
  <text x="33.4" y="46" text-anchor="middle" font-size="15" fill="#222">227</text>
  <text x="18" y="72" text-anchor="middle" font-size="16" font-weight="bold" fill="#222">221</text>
</svg>
</div>
<p class="bild-satz">So sieht 347 − 126 auf dem Zahlenstrahl aus: Von 347 wandern erst 100 weg, dann 20, dann 6 — drei leichte Züge bis 221.</p>`,
    },

    /* ---------- 34: Division durch Zerlegung ---------- */
    34: {
      art: "exakt",
      e1: {
        aufgabe: "84 ÷ 7 = ?",
        idee: "Den Dividend in Stücke zerlegen, die glatt durch den Teiler gehen. Die Stücke einzeln teilen und die Quotienten am Ende addieren.",
        erkennen: "Divisionsaufgabe, bei der sich ein großes glattes Vielfaches des Teilers abspalten lässt (Zehner- oder Hunderteranteil).",
        beispiel: [
          { schritt: "84 = 70 + 14", gedanke: "70 und 14 gehen beide glatt durch 7." },
          { schritt: "70 ÷ 7 = 10", gedanke: "Erst das große Stück." },
          { schritt: "14 ÷ 7 = 2", gedanke: "Dann der kleine Rest." },
          { schritt: "10 + 2 = 12", gedanke: "Die Quotienten zusammenzählen." },
        ],
        aufpassen: {
          falsch: "Stücke wählen, die nicht glatt durch den Teiler gehen — nicht falsch, nur unbequem: Nicht jedes Stück geht so glatt durch 7 wie 70 und 14 bei 84 ÷ 7.",
          richtig: "Stücke wählen, die glatt durch den Teiler gehen: 84 = 70 + 14.",
        },
        merksatz: "Glatt teilbare Stücke zuerst, das Reststück mit Rest dazu.",
      },
      e2: {
        regel: "n ÷ t mit t ≥ 2 und n durch t teilbar: Ist n = n1 + n2 und gehen n1, n2 beide glatt durch t, dann ist n ÷ t = n1 ÷ t + n2 ÷ t.",
        warum: [
          "Distributivgesetz: t × (n1 ÷ t + n2 ÷ t) = t × (n1 ÷ t) + t × (n2 ÷ t).",
          "Die beiden Produkte sind genau n1 und n2, also kommt t × (n1 ÷ t + n2 ÷ t) = n1 + n2 = n heraus.",
          "Die Zahl, die mit t multipliziert n ergibt, ist damit n1 ÷ t + n2 ÷ t — genau der Quotient n ÷ t.",
        ],
        bedingungen: "Exakt, solange alle Stücke glatt durch t teilbar sind. Zerlegt man ungeschickt (80 + 4 bei 84 ÷ 7), ist das nicht falsch, nur unbequem, weil 80 ÷ 7 nicht aufgeht. Hat n bei der Teilung durch t einen Rest, geht das Zerlegen trotzdem — siehe grenzen.",
        sonderfaelle: "0 ÷ t = 0 (das leere Stück). Im Kopf zuerst ein rundes, großes Vielfache von t abspalten (Zehnerfaches, wenn es geht), dann ist das zweite Stück klein — bei 96 ÷ 8 sind es 80 ÷ 8 + 16 ÷ 8 = 10 + 2 = 12.",
        grenzen: "Auch mit Rest funktioniert das Zerlegen: 86 = 70 + 16, 70 ÷ 7 = 10, 16 = 2 × 7 + 2 — zusammen 12 Rest 2. Unpraktisch, wenn das Ergebnis im kleinen Einmaleins liegt (bis t × 10): dann direkt hinsagen.",
        kontrolle: "Probe rückwärts: Quotient × Teiler (plus Rest) muss den Dividend ergeben — hier 12 × 7 = 84.",
      },
    },

    /* ---------- 113: Erweiterter euklidischer Algorithmus (Bézout) ---------- */
    113: {
      art: "exakt",
      e1: {
        aufgabe: "8⁻¹ mod 39 = ?",
        idee: "Statt zu raten: teilen mit Rest, bis der Rest 1 steht, dann die Zeilen rückwärts einsetzen. Heraus kommt das Inverse von a modulo n.",
        erkennen: "Gesucht ist a⁻¹ mod n — die Zahl x, die bei a × x den Rest 1 lässt; Probieren wird zu lang.",
        beispiel: [
          { schritt: "39 = 4 × 8 + 7", gedanke: "Erste Division mit Rest." },
          { schritt: "8 = 1 × 7 + 1", gedanke: "Der Rest 1 steht — aufhören." },
          { schritt: "1 = 8 − 1 × 7", gedanke: "Letzte Zeile nach dem Rest umstellen." },
          { schritt: "1 = 5 × 8 − 39", gedanke: "Die 7 durch 39 − 4 × 8 ersetzen und zusammenfassen." },
          { schritt: "5 × 8 = 40 ≡ 1 (mod 39)", gedanke: "8 × 5 = 40 = 39 + 1 — Rest 1, passt. Die 5 ist das Inverse." },
        ],
        aufpassen: {
          falsch: "Bei 39 = 4 × 8 + 7 schon aufhören — da sind a = 8 und n = 39 noch nicht allein.",
          richtig: "Weiter einsetzen, bis nur a und n übrig sind: 1 = 5 × 8 − 39.",
        },
        merksatz: "Teilen bis 1, Zeilen rückwärts einsetzen.",
      },
      e2: {
        regel: "Seien a und n ganze Zahlen mit n ≥ 2 und ggT(a, n) = 1 (ggT heißt größter gemeinsamer Teiler). Der erweiterte euklidische Algorithmus liefert ganze Zahlen x und y mit a × x + n × y = 1. Dann lässt a × x den Rest 1 bei Teilung durch n; das Inverse ist x, notfalls um n verschoben, bis es zwischen 0 und n − 1 liegt.",
        warum: [
          "Jede Division mit Rest macht den Rest kleiner — die Kette endet deshalb.",
          "Der letzte Rest ungleich 0 ist ggT(a, n) — hier also 1 (warum steht in Ebene 3).",
          "Jede Kettengleichung lässt sich nach ihrem Rest umstellen; der Rest ist dann a × etwas + n × etwas.",
          "Die Zeilen rückwärts einsetzen fasst das zusammen zu 1 = x × a + y × n.",
        ],
        bedingungen: "Nur bei teilerfremden a und n. Gegenbeispiel: 4⁻¹ mod 6 gibt es nicht, denn 4 × x ist immer gerade und kann bei Teilung durch 6 nie den Rest 1 lassen (ggT(4, 6) = 2). Die Kette endet dann mit Rest 2 statt 1.",
        sonderfaelle: "Bei a = 1 ist das Inverse 1. Bei a = n − 1 ist das Inverse auch n − 1, denn (n − 1) × (n − 1) = n × n − 2 × n + 1 ≡ 1 (mod n); zum Beispiel ist bei n = 26 die Probe 25 × 25 = 625 ≡ 1 (mod 26), also ist 25 das Inverse von 25.",
        grenzen: "Gültig für alle teilerfremden Paare. Bei kleinen Moduln ist Probieren (Vielfache von n plus 1 durchgehen) schneller; ab etwa zwei Ziffern gewinnt der erweiterte Euklid, weil er nach wenigen Divisionen garantiert fertig ist.",
        kontrolle: "Probe: a × x ausrechnen und die Reste prüfen — 8 × 5 = 40 = 39 + 1, also Rest 1 bei Teilung durch 39.",
        kryptografie: "Beim Erzeugen eines RSA-Schlüssels ist der private Exponent d das Inverse vom öffentlichen e modulo φ(n); φ(n) zählt die zu n teilerfremden Zahlen. Beispiel: e = 7, φ(n) = 40 → d = 23, denn 7 × 23 = 161 = 4 × 40 + 1. Direkter Bestandteil der Schlüsselerzeugung; bei echten Schlüsseln (φ mit über 300 Stellen) läuft derselbe Algorithmus mit mehr Divisionen.",
      },
      e3: {
        aussage: "Seien a und n ganze Zahlen mit n ≥ 2 und ggT(a, n) = 1. Dann gibt es ganze Zahlen x und y mit a × x + n × y = 1. Für jedes solche Paar lässt a × x den Rest 1 bei Teilung durch n.",
        idee: "Jeder Rest der Euklid-Kette lässt sich als a × etwas + n × etwas schreiben. Das läuft Zeile für Zeile nach unten durch, und der letzte Rest ist 1.",
        beweis: [
          { schritt: "Die Kette der Divisionen mit Rest aufschreiben: n = q1 × a + r1, a = q2 × r1 + r2, r1 = q3 × r2 + r3 und so weiter, mit immer kleineren Resten.", grund: "Division mit Rest liefert einen strikt kleineren Rest, daher endet die Kette." },
          { schritt: "Der letzte Rest ungleich 0 ist ggT(a, n), hier also 1 — die Kette erreicht den Rest 1.", grund: "Satz vom euklidischen Algorithmus: der letzte Rest ungleich 0 ist der ggT (hier benutzt, ohne Beweis)." },
          { schritt: "r1 = n − q1 × a ist eine Kombination a × etwas + n × etwas (Faktor −q1 an a, 1 an n).", grund: "Umstellen der ersten Kettengleichung." },
          { schritt: "r2 = a − q2 × r1 = a − q2 × (n − q1 × a) = (1 + q1 × q2) × a − q2 × n, wieder so eine Kombination.", grund: "Einsetzen der Zeile für r1 und Faktoren zusammenfassen." },
          { schritt: "Genau so wird aus jeder Zeile r(i) = r(i−2) − q(i) × r(i−1) eine Kombination: r3 = r1 − q3 × r2, dann r4 = r2 − q4 × r3 und so weiter — Differenz zweier Kombinationen ist wieder eine Kombination a × u + n × v mit ganzen Zahlen u, v.", grund: "Jede Kettengleichung stellt ihren Rest als Differenz der beiden vorherigen Reste dar." },
          { schritt: "Für den Rest 1 heißt das: 1 = x × a + y × n mit ganzen Zahlen x, y.", grund: "Schritt 5 auf die letzte Zeile der Kette angewendet." },
          { schritt: "a × x + n × y ≡ a × x (mod n), also a × x ≡ 1 (mod n). Verschiebt man x um Vielfache von n, bleibt der Rest — so liegt x zwischen 0 und n − 1, und dieses x ist das Inverse.", grund: "Vielfache von n verschwinden beim Restnehmen — auch a × (t × n) = (t × a) × n ist so ein Vielfaches." },
        ],
        bedingungen: [
          { bedingung: "ggT(a, n) = 1 (teilerfremd) — nur so endet die Kette mit Rest 1", schritt: 2 },
          { bedingung: "ganze Zahlen, n ≥ 2 — Grundgerüst der Kette", schritt: 1 },
        ],
        zahlenbeispiel: "a = 8 und n = 39 — Kette 39 = 4 × 8 + 7, dann 8 = 1 × 7 + 1. Schritt 3, umgestellt: 7 = 39 − 4 × 8. Schritt 4, eingesetzt: 1 = 8 − 1 × 7 = 8 − (39 − 4 × 8) = 5 × 8 − 39. Probe: 8 × 5 = 40 = 39 + 1.",
        folgerungen: "Daraus folgt: a hat genau dann ein Inverses modulo n, wenn ggT(a, n) = 1. Gibt es eines, gilt a × x = 1 + n × y, und jeder gemeinsame Teiler von a und n teilt dann die 1 — der ggT ist also 1. Die andere Richtung ist der Beweis oben.",
      },
      bildHtml: `<div class="bild bild-kette" data-bild="kette">
  <div class="bild-schritte">
    <div class="bild-schritt" data-bildschritt="1">Hin — teilen mit Rest:<br>39 = 4 × 8 + 7<br>↓</div>
    <div class="bild-schritt" data-bildschritt="2" hidden>Weiter teilen:<br>8 = 1 × 7 + 1 — der Rest 1 steht.<br>↓</div>
    <div class="bild-schritt" data-bildschritt="3" hidden>Zurück — letzte Zeile umstellen:<br>1 = 8 − 1 × 7<br>↓</div>
    <div class="bild-schritt" data-bildschritt="4" hidden>Einsetzen (7 = 39 − 4 × 8):<br>1 = 8 − (39 − 4 × 8) = 5 × 8 − 39<br>→ 8 × 5 ≡ 1 (mod 39), das Inverse ist 5.</div>
  </div>
  <div class="bild-steuerung">
    <button type="button" class="bild-btn" data-bild-richtung="zurueck">Zurück</button>
    <span class="bild-zaehler">Schritt 1 von 4</span>
    <button type="button" class="bild-btn" data-bild-richtung="weiter">Weiter</button>
  </div>
  <p class="bild-satz">So sieht der Weg zu 8⁻¹ mod 39 aus: Hin — teilen mit Rest, bis der Rest 1 steht. Zurück — jede Zeile umstellen und die vorherige einsetzen; am Ende steht das Inverse 5.</p>
</div>`,
    },

    /* ---------- 117: Chinesischer Restsatz (CRT) ---------- */
    117: {
      art: "exakt",
      e1: {
        aufgabe: "x ≡ 2 (mod 3), x ≡ 3 (mod 5): x = ?",
        idee: "Zwei Restbedingungen zugleich erfüllen: Start bei r1, dann Schritte der Größe m₁, bis auch der Rest modulo m₂ passt (modulo heißt Rest bei Teilung).",
        erkennen: "Zwei Bedingungen wie x ≡ 2 (mod 3), meist mit teilerfremden Moduln.",
        beispiel: [
          { schritt: "2 mod 5 ist 2 — nicht 3", gedanke: "Start bei r1 = 2." },
          { schritt: "5 mod 5 ist 0 — nicht 3", gedanke: "Nächster Kandidat: +3 (weil mod 3)." },
          { schritt: "8 mod 5 ist 3 — Treffer", gedanke: "Beide Bedingungen erfüllt." },
          { schritt: "x = 8", gedanke: "Kleinste positive Lösung." },
        ],
        aufpassen: {
          falsch: "r1 und r2 einfach addieren: 2 + 3 = 5 — aber 5 mod 5 ist 0, nicht 3.",
          richtig: "Kandidaten r1 + k × m₁ durchgehen: 2, 5, 8 — bei 8 passt beides.",
        },
        merksatz: "Erster Rest, Schritte um den ersten Modul, Probe am zweiten.",
      },
      e2: {
        regel: "x ≡ r1 (mod m₁), x ≡ r2 (mod m₂) mit teilerfremden m₁, m₂ ≥ 2 und 0 ≤ r1 < m₁, 0 ≤ r2 < m₂. Lösung: x = r1 + m₁ × k mit k ≡ (r2 − r1) × m₁⁻¹ (mod m₂), wobei m₁⁻¹ das Inverse von m₁ modulo m₂ ist. Es gibt genau eine Lösung mit 0 ≤ x < m₁ × m₂.",
        warum: [
          "Die erste Bedingung zwingt x in die Form r1 + k × m₁ mit ganzem k.",
          "Gesucht ist das k, bei dem r1 + k × m₁ modulo m₂ den Rest r2 lässt: k × m₁ ≡ r2 − r1 (mod m₂).",
          "Weil m₁ und m₂ teilerfremd sind, hat m₁ modulo m₂ ein Inverses; beidseitig damit multiplizieren ergibt k ≡ (r2 − r1) × m₁⁻¹ (mod m₂).",
          "Von den m₂ möglichen k-Werten unterhalb m₂ passt genau einer — deshalb genau eine Lösung unterhalb m₁ × m₂ (Beweis in Ebene 3).",
        ],
        bedingungen: "Die Moduln müssen teilerfremd sein, sonst kann die Lösung fehlen: x ≡ 1 (mod 4) und x ≡ 2 (mod 6) hat keine Lösung — die erste Bedingung verlangt eine ungerade Zahl, die zweite eine gerade. Merkregel: eine Lösung existiert genau dann, wenn ggT(m₁, m₂) den Unterschied r2 − r1 teilt.",
        sonderfaelle: "Ist r1 = r2, genügt x = r1 schon, denn r1 < m₂ garantiert auch den zweiten Rest. Für r1 = r2 = 0 ist die Lösung 0. Und: modulo m₁ × m₂ wiederholt sich alles — nach m₂ Schritten kommt nichts Neues mehr.",
        grenzen: "Bei großen Moduln ist das Durchgehen der Kandidaten zu lang — dann mit der Formel und dem Inversen rechnen. Drei und mehr Bedingungen: erst zwei verschmelzen, dann die dritte dazu — immer mit teilerfremden Moduln.",
        kontrolle: "Probe: x in beide Bedingungen einsetzen — 8 mod 3 ist 2 und 8 mod 5 ist 3. Passt beides, war die Suche richtig.",
        kryptografie: "RSA nutzt das beim Entschlüsseln: Die Rechnung modulo n = p × q wird in eine modulo p und eine modulo q geteilt, und der Chinesische Restsatz führt die beiden Ergebnisse zu einer Zahl zusammen. Bei echten Schlüsseln sind p und q je über 150 Stellen lang — zwei kleine Rechnungen sind schneller als eine große. Direkter Bestandteil der Entschlüsselung.",
      },
      e3: {
        aussage: "m₁ und m₂ seien teilerfremde ganze Zahlen größer als 1, r1 und r2 ganze Zahlen mit 0 ≤ r1 < m₁ und 0 ≤ r2 < m₂. Dann gibt es genau eine Zahl x mit 0 ≤ x < m₁ × m₂, die beide Bedingungen erfüllt.",
        idee: "Alle Kandidaten der Form r1 + k × m₁ unterhalb m₁ × m₂ anschauen: Es sind genau m₂, und ihre Reste modulo m₂ sind alle verschieden. Also kommt jeder Rest genau einmal vor.",
        beweis: [
          { schritt: "Jede Zahl mit Rest r1 modulo m₁ hat die Form x = r1 + k × m₁ mit ganzem k; zwischen 0 und m₁ × m₂ − 1 liegen genau die m₂ Kandidaten mit k = 0, 1, …, m₂ − 1.", grund: "Umstellen der ersten Bedingung; kleinere k geben negative x, größere k überschreiten m₁ × m₂." },
          { schritt: "Zwei verschiedene Kandidaten k ≠ k′ haben verschiedene Reste modulo m₂. Wäre ihre Differenz (k − k′) × m₁ durch m₂ teilbar, müsste m₂ (weil ggT(m₁, m₂) = 1) den Faktor k − k′ teilen — aber |k − k′| < m₂, also k − k′ = 0, Widerspruch.", grund: "Hilfssatz: Teilt m das Produkt u × v und ist ggT(m, u) = 1, dann teilt m auch v (hier benutzt, ohne Beweis)." },
          { schritt: "Die m₂ Kandidaten haben also m₂ verschiedene Reste modulo m₂ — jeder der m₂ möglichen Reste kommt genau einmal vor.", grund: "Es gibt genau m₂ Restwerte, und die Kandidaten liefern lauter verschiedene." },
          { schritt: "Auch der Rest r2 kommt genau einmal vor: genau ein Kandidat x erfüllt die zweite Bedingung. Er ist die einzige Lösung unterhalb m₁ × m₂.", grund: "Schritt 3; zwei Lösungen wären zwei Kandidaten mit demselben Rest r2, das verbot Schritt 3." },
        ],
        bedingungen: [
          { bedingung: "ggT(m₁, m₂) = 1 (teilerfremd)", schritt: 2 },
          { bedingung: "m₁, m₂ größer als 1 — sonst teilt m₂ m₁ und Schritt 2 bleibt leer", schritt: 2 },
          { bedingung: "0 ≤ r1 < m₁ und 0 ≤ r2 < m₂ — sonst laufen die Kandidaten von Schritt 1 ins Leere (negative x oder Rest außerhalb)", schritt: 1 },
        ],
        zahlenbeispiel: "m₁ = 3, m₂ = 5, r1 = 2, r2 = 3. Kandidaten: 2, 5, 8, 11, 14. Die Reste der fünf Kandidaten modulo 5 sind 2, 0, 3, 1, 4 — jeder Rest genau einmal. Der Rest 3 gehört zu x = 8, und 8 ist die einzige Lösung unter 3 × 5 = 15.",
        folgerungen: "Der Satz gilt für beliebig viele Moduln, wenn sie paarweise teilerfremd sind: dann gibt es genau eine Lösung modulo dem Produkt aller Moduln (ohne Beweis).",
      },
    },

    /* ---------- 134: Wurzelkorrektur ---------- */
    134: {
      art: "naeherung",
      e1: {
        aufgabe: "√403 ≈ ?",
        idee: "Du kennst eine Quadratzahl in der Nähe. Von ihrer Wurzel aus gehst du nur noch ein kleines Stück weiter.",
        erkennen: "Wurzel aus einer Zahl, die nah an einer bekannten Quadratzahl liegt.",
        beispiel: [
          { schritt: "20 × 20 = 400", gedanke: "400 ist nah an 403." },
          { schritt: "403 − 400 = 3", gedanke: "Es fehlen 3." },
          { schritt: "2 × 20 = 40", gedanke: "Die 3 verteilt sich auf zwei Seiten des Quadrats." },
          { schritt: "3 ÷ 40 = 0,075", gedanke: "Pro Seite kommt 0,075 dazu." },
          { schritt: "20 + 0,075 = 20,075 ≈ 20,08", gedanke: "20 plus die Korrektur; gerundet auf zwei Nachkommastellen." },
          { schritt: "√403 ≈ 20,08", gedanke: "Das Ergebnis zum Eintippen." },
        ],
        aufpassen: {
          falsch: "Bei 403 durch 20 teilen statt durch 40: 3 ÷ 20 = 0,15 — doppelt so viel Korrektur wie erlaubt.",
          richtig: "Durch die doppelte Wurzel teilen: 403 − 400 = 3, dann 3 ÷ 40 = 0,075.",
        },
        merksatz: "Abstand durch die doppelte Wurzel.",
      },
      e2: {
        regel: "√n ≈ a + d ÷ (2 × a), wenn n = a × a + d. a ist die Wurzel der bekannten Quadratzahl (a ≥ 1), d ist der Abstand n − a × a, klein gegenüber a × a; d darf auch negativ sein.",
        warum: [
          "Setze x = d ÷ (2 × a). Dann ist 2 × a × x = d.",
          "(a + x) × (a + x) = a × a + 2 × a × x + x × x = n + x × x.",
          "Das Quadrat der Näherung liegt nur x × x über n — bei kleinem x ist x × x sehr klein, also liegt die Näherung knapp über der gesuchten Wurzel.",
        ],
        bedingungen: "n muss als a × a + d mit kleinem d schreibbar sein (d klein gegenüber a × a). Bei großem d wird die Näherung grob: √8 von 2 × 2 aus ergibt 2 + (4 ÷ 4) = 3, die echte Wurzel ist etwa 2,83.",
        genau: "Genau sind die Bausteine: 20 × 20 = 400, 403 − 400 = 3, 2 × 20 = 40, 3 ÷ 40 = 0,075. Genähert ist erst √403 ≈ 20,075, auf zwei Nachkommastellen 20,08. Die Näherung ist nie zu klein und für d ≠ 0 immer etwas zu groß. Genauer Wert: 20,07486…, Fehler etwa 0,00014. Beispiel nebeneinander: 20,075 (Näherung) gegen 20,07486… (genau). Für Kopfrechnen auf zwei Nachkommastellen reicht das.",
        sonderfaelle: "d negativ: √396 = √(20 × 20 − 4) ≈ 20 − (4 ÷ 40) = 19,9 — die Korrektur kehrt ihr Vorzeichen um, die Näherung bleibt etwas zu groß.",
        grenzen: "Ungültig ist die Regel nie — sie wird nur ungenau. Was dann: bessere Quadratzahl wählen. √8 von 3 × 3 aus: 3 − (1 ÷ 6) ≈ 2,83 statt 3. Kein Anker in Sicht: erst grob eingrenzen (√5000 liegt zwischen 70 × 70 = 4900 und 71 × 71 = 5041), dann korrigieren.",
        kontrolle: "Probe: 20,075 × 20,075 = 403,005625 — knapp über 403, passt.",
      },
      e3: {
        aussage: "Für positives a und d, n = a × a + d und x = d ÷ (2 × a) gilt: (a + x) liegt über der Wurzel, und der Fehler (a + x) − √n ist kleiner als x × x ÷ (2 × a).",
        idee: "Die Quadrate vergleichen, denn deren Unterschied kennt man genau: Er ist x × x.",
        beweis: [
          { schritt: "(a + x) × (a + x) − n = x × x", grund: "Quadrieren und einsetzen: 2 × a × x = d, also bleibt nur x × x übrig." },
          { schritt: "(a + x) × (a + x) − n = ((a + x) − √n) × ((a + x) + √n)", grund: "Differenz zweier Quadrate: u × u − v × v = (u − v) × (u + v) mit u = a + x und v = √n." },
          { schritt: "(a + x) − √n = x × x ÷ ((a + x) + √n), und das ist größer als 0", grund: "Durch den zweiten Faktor teilen; beide Faktoren sind positiv, und x × x ist nicht 0." },
          { schritt: "Wegen d > 0 ist √n > a, und a + x > a; der Nenner ((a + x) + √n) ist also größer als 2 × a", grund: "Aus d > 0 folgt n > a × a, daraus die größere Wurzel; x ist positiv, also auch a + x > a." },
          { schritt: "Damit ist der Fehler (a + x) − √n kleiner als x × x ÷ (2 × a)", grund: "Fester Zähler, größerer Nenner — der Bruch wird kleiner." },
        ],
        bedingungen: [
          { bedingung: "d > 0 — x ist nicht 0", schritt: 3 },
          { bedingung: "a > 0 und d > 0 — macht x = d ÷ (2 × a) positiv, was Schritt 4 benutzt", schritt: 4 },
          { bedingung: "d > 0 — n ist größer als a × a, daher √n > a", schritt: 4 },
          { bedingung: "a > 0 — beim Teilen durch 2 × a (sonst zeigt die Schranke ins Negative)", schritt: 5 },
        ],
        zahlenbeispiel: "a = 20, d = 3, n = 403, x = 0,075. Die Probe (Schritt 1) liefert: 20,075 × 20,075 = 403,005625 = 403 + 0,075 × 0,075. Die Schranke (Schritt 5) liefert: 0,005625 ÷ 40 ≈ 0,00014; der echte Fehler 20,075 − 20,07486 = 0,00014 liegt knapp unter der Schranke.",
        folgerungen: "Der Fehler ist so klein, weil x × x von zweiter Ordnung ist: wächst d ungefähr doppelt, wächst der Fehler etwa vierfach.",
      },
      bildHtml: `<div class="bild bild-zahlenstrahl" data-bild="zahlenstrahl">
<svg viewBox="0 0 360 92" width="100%" role="img" aria-label="Zahlenstrahl von 20 bis 20,1 — die Näherung 20,075 und die echte Wurzel 20,07486 liegen fast auf demselben Punkt">
  <line x1="14" y1="48" x2="346" y2="48" stroke="#222" stroke-width="2"/>
  <line x1="18" y1="44" x2="18" y2="52" stroke="#222" stroke-width="2"/>
  <line x1="180" y1="44" x2="180" y2="52" stroke="#222" stroke-width="2"/>
  <line x1="342" y1="44" x2="342" y2="52" stroke="#222" stroke-width="2"/>
  <circle cx="261" cy="48" r="4.5" fill="#c0392b"/>
  <circle cx="259.9" cy="48" r="2" fill="#222"/>
  <line x1="259.9" y1="52" x2="259.9" y2="68" stroke="#222" stroke-width="1"/>
  <text x="261" y="28" text-anchor="middle" font-size="15" fill="#c0392b">20,075</text>
  <text x="259.9" y="82" text-anchor="middle" font-size="15" fill="#222">√403 ≈ 20,07486…</text>
  <text x="18" y="66" text-anchor="middle" font-size="15" fill="#222">20</text>
  <text x="180" y="66" text-anchor="middle" font-size="15" fill="#222">20,05</text>
  <text x="342" y="66" text-anchor="middle" font-size="15" fill="#222">20,1</text>
</svg>
</div>
<p class="bild-satz">So sieht √403 auf dem Zahlenstrahl aus: Der Punkt oben ist die Näherung 20,075, der Punkt unten die echte Wurzel — beide liegen fast auf demselben Ort, der Fehler ist nur etwa 0,0001.</p>`,
    },
  };
})();
