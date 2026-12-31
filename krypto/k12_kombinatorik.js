"use strict";
/* Kombinatorik (Station 14): Zählen mit Produkt-, Summen-, Fakultäts- und
   Auswahlsregeln. Paket 10 (AUFTRAG 326-339): Zahlen klein (Fakultäten
   bis 7!, Kürzen mit höchstens 3 übrigen Faktoren, Binomialkoeffizienten
   bis n = 12 und k ≤ 3 — größere k nur über die Symmetrie), Fragen als
   kurze Alltags- oder Krypto-Aufgabe, eindeutig, ob die Reihenfolge
   zählt und ob Wiederholung erlaubt ist. Binomialkoeffizient: Zähler
   Faktor für Faktor, Nenner, vor dem Malnehmen kürzen.
   schritte von Anfang an nach den Stilregeln; Stufe 1 ganz leicht
   (≤ 4 Schritte, kleine Zahlen). 230-238 kommen im zweiten Block dazu. */

/* Hilfsbauer: absteigende Faktoren 2..n (die 1 ändert nichts) und die
   Kettenschritte mit laufendem Produkt dazu. */
function facFaktoren(n) {
  const f = [];
  for (let i = n; i >= 2; i--) f.push(i);
  return f;
}
function facKette(faktoren) {
  const eq = [];
  let u = faktoren[0];
  for (let i = 1; i < faktoren.length; i++) {
    eq.push(`${u} × ${faktoren[i]} = ${u * faktoren[i]}`);
    u *= faktoren[i];
  }
  return { eq, p: u };
}

/* Kürzt C(n,k) VOR dem Malnehmen: der Nenner k! = k × (k−1) × … × 2
   wird Faktor für Faktor in die Zähler-Faktoren hineingeteilt. Jede
   Teilung ist eine wahre Gleichung "x / rest = y"; wenn kein frischer
   Faktor mehr passt, wird ein schon gekürzter weitergeteilt
   (z. B. C(7,3): 6 / 3 = 2, dann 2 / 2 = 1). */
function cKuerzen(faktoren) {
  const liste = faktoren.slice();
  const teile = [];
  let last = -1;
  for (let rest = faktoren.length; rest >= 2; rest--) {
    let i = liste.findIndex((x) => x % rest === 0);
    const j = liste.findIndex((x, idx) => x % rest === 0 && idx !== last);
    if (j >= 0) i = j;
    teile.push(`${liste[i]} / ${rest} = ${liste[i] / rest}`);
    liste[i] = liste[i] / rest;
    last = i;
  }
  return { liste, text: teile.join(", ") };
}

KRYPTO_KATS.push({
  id: "k12",
  titel: "12. Kombinatorik",
  techniken: [
    {
      nr: 221, titel: "Produktregel", prio: 3,
      gen(stufe) {
        /* Sequenzielle Auswahl: jede Stelle unabhängig, Wiederholung
           erlaubt, Reihenfolge zählt — das Produkt zählt die Kombis.
           sg1 zwei kleine Faktoren, sg2 zwei größere, sg3 drei bis
           vier Stellen bzw. Zeichen-Alphabet (26 = A-Z). */
        const pool = stufe <= 1
          ? [[2, 3], [3, 4], [2, 4], [3, 5], [2, 5], [4, 5], [3, 3], [4, 4], [2, 6]]
          : stufe === 2
            ? [[6, 7], [8, 9], [10, 6], [10, 8], [12, 5], [10, 10], [7, 8], [9, 9]]
            : [[26, 26], [10, 10, 10, 10], [26, 10, 10], [12, 12, 12],
              [10, 10, 10], [24, 24], [16, 16, 16], [10, 24, 24]];
        const f = wahle(pool);
        const stellen = f.map((n, i) => `${i + 1}. Stelle: ${n} Möglichkeiten`).join(", ");
        const story = stufe <= 1
          ? wahle([
              `Ein Bildschirm hat ${f[0]} Hintergrundbilder und ${f[1]} Klingeltöne — wie viele Bildschirm-Kombinationen (jede Wahl frei)?`,
              `Eine Münze (${f[0]} Seiten) und ein Würfel (${f[1]} Seiten) fallen zusammen — wie viele Ausgänge?`,
              `Ein Kasten hat einen roten Schalter mit ${f[0]} Stellungen und einen grünen mit ${f[1]} — wie viele Stellungs-Kombinationen, wenn beide unabhängig sind?`,
            ])
          : stufe === 2
            ? wahle([
                `Ein Code hat zwei Stellen — ${stellen} (Wiederholung erlaubt, Reihenfolge zählt). Wie viele Codes?`,
                `Ein Weg führt erst durch ${f[0]} Tore und dann durch ${f[1]} Gassen — wie viele Wege?`,
                `Eine Speisekarte kombiniert ${f[0]} Vorspeisen mit ${f[1]} Hauptgerichten — wie viele Menüs?`,
              ])
            : `Ein Code hat ${f.length} Stellen — ${stellen} (Wiederholung erlaubt, Reihenfolge zählt). Wie viele Codes?`;
        let p = f[0] * f[1];
        const schritte = [
          { text: `${story} Alle Stellen unabhängig — Produkt: ${f.join(" × ")}.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${f[0]} × ${f[1]} = ${p}.` });
        } else {
          const kette = [`${f[0]} × ${f[1]} = ${p}`];
          for (let i = 2; i < f.length; i++) {
            kette.push(`${p} × ${f[i]} = ${p * f[i]}`);
            p *= f[i];
          }
          schritte.push({ text: `${kette.join(", ")}.` });
        }
        schritte.push({ text: `Ergebnis: ${p}` });
        return {
          frage: story,
          antwort: p,
          format: "int",
          weg: `${story} Alle Stellen unabhängig — Produktregel: ${f.join(" × ")} = ${p}.`,
          html: `<p>Nacheinander und unabhängig: die Möglichkeiten je Stelle multiplizieren.</p>
            <p><b>Beispiel:</b> 4-stellige PIN mit 10 Tasten: 10 × 10 × 10 × 10 = 10000.</p>
            <p><b>Sonderfall:</b> „Und“ = mal (Produktregel), „oder“ = plus (Summenregel, Technik 222) —
            erst entscheiden, welcher Fall vorliegt.</p>`,
          schritte,
        };
      },
      html: `<p>Nacheinander und unabhängig: die Möglichkeiten je Schritt multiplizieren.</p>
        <p><b>Beispiel:</b> 4-stellige PIN mit 10 Tasten: 10 × 10 × 10 × 10 = 10000.</p>
        <p><b>Sonderfall:</b> Nicht verwechseln mit der Summenregel — dort sind es Alternativen („oder“).</p>`,
    },
    {
      nr: 222, titel: "Summenregel", prio: 3,
      gen(stufe) {
        /* Disjunkte Fälle werden addiert. sg1: fertige Zähler je Fall,
           sg2/3: jeder Fall ist ein kleines Produkt — erst die Fälle
           erkennen („oder“), dann im Fall die Produktregel. */
        const pool = stufe <= 1
          ? [[3, 4], [5, 2], [4, 4], [6, 3], [7, 2], [5, 5], [8, 3], [2, 9]]
          : stufe === 2
            ? [[3, 3], [4, 4], [5, 5], [6, 6], [8, 8]]
            : [[10, 10], [8, 8], [12, 12], [16, 16], [6, 6, 6, 6]];
        const f = wahle(pool);
        if (stufe <= 1) {
          const s = f[0] + f[1];
          const story = wahle([
            `Ein Codebuch listet ${f[0]} Codes der Länge 2 und ${f[1]} Codes der Länge 3 — wie viele Codes insgesamt?`,
            `Ein Sicherungskasten hat ${f[0]} rote und ${f[1]} blaue Schlüssel — wie viele Schlüssel?`,
            `Ein Ordner enthält ${f[0]} PDFs und ${f[1]} Bilder — wie viele Dateien?`,
          ]);
          return {
            frage: story, antwort: s, format: "int",
            weg: `${story} Fälle disjunkt — Summenregel: ${f[0]} + ${f[1]} = ${s}.`,
            html: `<p>Entweder-oder: die Möglichkeiten der (disjunkten!) Fälle addieren.</p>
              <p><b>Beispiel:</b> 100 Codes der Länge 2 und 1000 der Länge 3: 100 + 1000 = 1100.</p>
              <p><b>Sonderfall:</b> Überlappten sich die Fälle, müsste der Schnitt abgezogen werden
              (Inklusion-Exklusion, Technik 233).</p>`,
            schritte: [
              { text: `${story} Zwei Fälle, die sich nicht überlappen (verschiedene Längen bzw. Farben) — addieren: ${f[0]} + ${f[1]} = ${s}.` },
              { text: `Ergebnis: ${s}` },
            ],
          };
        }
        const a = f[0];
        const laengen = stufe === 2 ? wahle([[2, 3], [2, 4], [3, 4]])
          : a >= 10 ? wahle([[3, 4], [2, 4]]) : wahle([[3, 4], [2, 4], [4, 5]]);
        const werte = laengen.map((k) => Math.pow(a, k));
        const s = werte[0] + werte[1];
        /* Eine aufsteigende Kette für beide Fälle: erst bis Länge 1
           (kleinerer Fall), dann weiter bis zum größeren — eine kleine
           Rechnung je Schritt, ohne Wiederholung derselben Gleichung. */
        const Lmax = Math.max(laengen[0], laengen[1]);
        const eqAlle = [];
        let pk = a;
        for (let q = 2; q <= Lmax; q++) { eqAlle.push(`${pk} × ${a} = ${pk * a}`); pk *= a; }
        const story = wahle([
          `Ein System erlaubt PINs mit ${laengen[0]} und mit ${laengen[1]} Stellen, je Stelle ${a} Tasten (Wiederholung erlaubt, Reihenfolge zählt) — wie viele PINs?`,
          `Ein Protokoll kennt Blöcke aus ${laengen[0]} und aus ${laengen[1]} Zeichen, je Stelle ${a} Werte (Wiederholung erlaubt, Reihenfolge zählt) — wie viele Blockwerte?`,
        ]);
        return {
          frage: story, antwort: s, format: "int",
          weg: `${story} Fälle disjunkt: ${werte[0]} + ${werte[1]} = ${s}; im Fall Produktregel (${a}^k).`,
          html: `<p>Entweder-oder: erst zerlegen, dann je Fall die Produktregel, dann addieren.</p>
            <p><b>Beispiel:</b> Codes der Länge 2 oder 3 bei 10 Zeichen: 100 + 1000 = 1100.</p>
            <p><b>Sonderfall:</b> „oder“ = plus, „und“ = mal — überlappende Fälle abziehen (Technik 233).</p>`,
          schritte: [
            { text: `${story} Zwei Fälle (Länge ${laengen[0]} und Länge ${laengen[1]}), keine Überlappung — im Fall zählt die Reihenfolge: Produktregel.` },
            ...eqAlle.slice(0, laengen[0] - 1).map((z) => ({ text: `${z}.` })),
            ...eqAlle.slice(laengen[0] - 1).map((z) => ({ text: `${z}.` })),
            { text: `${werte[0]} + ${werte[1]} = ${s}.` },
            { text: `Ergebnis: ${s}` },
          ],
        };
      },
      html: `<p>Entweder-oder: die Möglichkeiten der (disjunkten!) Fälle addieren.</p>
        <p><b>Beispiel:</b> Codes der Länge 2 oder 3 bei 10 Zeichen: 100 + 1000 = 1100.</p>
        <p><b>Sonderfall:</b> Überlappen die Fälle, zählt der Schnitt doppelt — dann Inklusion-Exklusion (Technik 233).</p>`,
    },
    {
      nr: 223, titel: "Fakultäten", prio: 3,
      gen(stufe) {
        /* n! direkt — sg1 bis 4!, sg2 5!/6!, sg3 6!/7! (AUFTRAG:
           Fakultäten bis 7!). Je Stufe ein eigener Story-Satz, damit
           die Fragen sich nicht doppeln. */
        const n = stufe <= 1 ? wahle([3, 4]) : stufe === 2 ? wahle([5, 6]) : wahle([6, 7]);
        const story = stufe <= 1
          ? wahle([
              `${n}! berechnen`,
              `Wie viele Reihenfolgen für ${n} Bücher im Regal (${n}!)?`,
              `${n} Schlüssel werden nacheinander getestet — wie viele Test-Reihenfolgen (${n}!)?`,
              `Ein Wort aus ${n} Zeichen, jedes genau einmal — wie viele Wörter (${n}!)?`,
              `Wie viele Sitzordnungen für ${n} Gäste an einem Tisch?`,
              `${n} Patienten werden nacheinander behandelt — wie viele Reihenfolgen?`,
              `Wie viele Reihenfolgen für ${n} Lieder in einer Playlist?`,
              `${n} Karten werden in einer Reihe gelegt — wie viele Legereihenfolgen?`,
              `Wie viele Ablauf-Reihenfolgen für ${n} Prüfungsaufgaben?`,
              `${n} Läufer starten einzeln — wie viele Startreihenfolgen?`,
              `Wie viele Reihenfolgen für ${n} Werkzeuge an einer Wand?`,
            ])
          : stufe === 2
            ? wahle([
                `${n}! berechnen`,
                `Wie viele Reihenfolgen für ${n} Diplomaten bei einer Unterzeichnung?`,
                `${n} Alarme werden nacheinander geprüft — wie viele Prüfpläne?`,
                `Wie viele Anordnungen für ${n} Fotos in einer Galerie-Reihe?`,
                `${n} Kandidaten halten nacheinander Vorträge — wie viele Ablaufpläne?`,
                `${n} Pakete werden nacheinander zugestellt — wie viele Touren?`,
                `Wie viele Reihenfolgen für ${n} Kapitel in einem Buch?`,
                `${n} verschiedene Münzen werden in einer Reihe gelegt — wie viele Reihenfolgen?`,
                `Wie viele Auslosungs-Reihenfolgen für ${n} Spieler?`,
                `${n} Zertifikate werden nacheinander validiert — wie viele Reihenfolgen?`,
                `Wie viele Reihenfolgen für ${n} Werkstücke am Fließband?`,
              ])
            : wahle([
                `${n}! berechnen`,
                `Wie viele Reihenfolgen für ${n} Prüfmodule in einer Zertifizierung?`,
                `${n} Firewalls werden nacheinander durchlaufen — wie viele Reihenfolgen?`,
                `Wie viele Auslöse-Reihenfolgen für ${n} Sensoren im Alarmplan?`,
                `${n} Schritte eines Protokolls werden gemischt — wie viele Ablaufvarianten?`,
                `Wie viele Reihenfolgen für ${n} Geräte beim Abklemmen im Notfall?`,
                `${n} Konten werden nacheinander gesperrt — wie viele Sperrpläne?`,
                `Wie viele Reihenfolgen für ${n} Bausteine in einer Schaltungsprüfung?`,
                `${n} Warnungen werden nacheinander quittiert — wie viele Quittungspläne?`,
                `Wie viele Reihenfolgen für ${n} Testfälle in einer Regression?`,
                `${n} Schlüssel werden nacheinander ausprobiert — wie viele Versuchspläne?`,
              ]);
        const faktoren = facFaktoren(n);
        const k = facKette(faktoren);
        const schritte = [
          { text: `${story} — ${n}! heißt ${n === 3 ? "3 × 2 × 1" : `${faktoren.join(" × ")} × 1`}.` },
        ];
        if (stufe >= 4) {
          /* ab sg2: eine kleine Rechnung je Schritt */
          k.eq.forEach((z) => schritte.push({ text: `${z}.` }));
        } else {
          schritte.push({ text: `${k.eq.join(", ")}.` });
        }
        schritte.push({ text: `Ergebnis: ${k.p}` });
        return {
          frage: story,
          antwort: k.p,
          format: "int",
          weg: `${story} ${n}! = ${faktoren.join(" × ")} × 1 = ${k.p}.`,
          html: `<p>n! = 1 × 2 × … × n — Anordnungen ALLER n Objekte.</p>
            <p><b>Beispiel:</b> 5! = 120 Reihenfolgen für 5 Bücher.</p>
            <p><b>Sonderfall:</b> 0! = 1 (die leere Anordnung). Fakultäten kürzen sich in Brüchen
            wunderbar (Technik 224).</p>`,
          schritte,
        };
      },
      html: `<p>n! = 1 × 2 × … × n — Anordnungen ALLER n Objekte.</p>
        <p><b>Beispiel:</b> 5! = 120 Reihenfolgen für 5 Bücher.</p>
        <p><b>Sonderfall:</b> 0! = 1; Fakultäten kürzen sich in Brüchen wunderbar (Technik 224).</p>`,
    },
    {
      nr: 224, titel: "Fakultäten kürzen", prio: 3,
      gen(stufe) {
        /* n!/k! — alles ≤ k kürzt sich weg, übrig bleiben höchstens
           3 Faktoren (AUFTRAG). sg1: 2 übrige (≤ 30), sg2: 3 übrige
           (≤ 120), sg3: 3 übrige an der Obergrenze 7!/4! = 210. */
        const pool = stufe <= 1
          ? [[4, 2], [4, 3], [5, 3], [5, 4], [6, 4], [6, 5]]
          : stufe === 2
            ? [[5, 2], [5, 3], [6, 3], [6, 4], [6, 5]]
            : [[7, 4], [7, 5], [7, 6]];
        const [n, k] = wahle(pool);
        const ubrig = [];
        for (let i = n; i > k; i--) ubrig.push(i);
        const kette = facKette(ubrig);
        const story = wahle([
          `Kürze ${n}!/${k}!.`,
          `${n} Objekte; die letzten ${k} Plätze stehen fest — wie viele Reihenfolgen für die vorderen ${ubrig.length} (${n}!/${k}!)?`,
          `Wie viele Reihenfolgen für die ersten ${ubrig.length} aus ${n} Objekten (${n}!/${k}!)?`,
        ]);
        /* Bei genau einem übrigen Faktor keine Ellipse mit Doppel-nennung
           (Prüfer-Fund): „5! = 5 × 4!" statt „5! = 5 × … × 5 × 4!". */
        const zerleg = ubrig.length === 1 ? `${n}! = ${n} × ${k}!` : `${n}! = ${n} × … × ${k + 1} × ${k}!`;
        const schritte = [
          { text: `${story} — ${zerleg}; ${k}! kürzt sich weg, übrig: ${ubrig.join(" × ")}.` },
        ];
        if (ubrig.length > 1) {
          schritte.push({ text: `${kette.eq.join(", ")}.` });
        }
        schritte.push({ text: `Ergebnis: ${kette.p}` });
        return {
          frage: story,
          antwort: kette.p,
          format: "int",
          weg: `${story} ${n}!/${k}! = ${ubrig.join(" × ")} = ${kette.p}.`,
          html: `<p>Fakultäten-Brüche kürzen: n!/k! = (k+1) × … × n.</p>
            <p><b>Beispiel:</b> 10!/8! = 10 × 9 = 90.</p>
            <p><b>Sonderfall:</b> Nie die ganze Fakultät ausrechnen — immer erst kürzen.
            Genau das steckt in C(n, k) (Technik 228).</p>`,
          schritte,
        };
      },
      html: `<p>Fakultäten-Brüche kürzen: n!/k! = (k+1) × … × n.</p>
        <p><b>Beispiel:</b> 10!/8! = 10 × 9 = 90.</p>
        <p><b>Sonderfall:</b> Nie die ganze Fakultät ausrechnen — immer erst kürzen.</p>`,
    },
    {
      nr: 225, titel: "Permutationen", prio: 3,
      gen(stufe) {
        /* Alle n Objekte in eine Reihenfolge — n!. Gegenüber Technik
           223 hier die Alltags-/Krypto-Story (223 übt die Notation n!).
           AUFTRAG: Fakultäten bis 7! — sg1 n = 4/5, sg2 n = 6/7,
           sg3 n = 7 mit granulareren Kettenschritten. */
        const n = stufe <= 1 ? wahle([4, 5]) : stufe === 2 ? wahle([6, 7]) : wahle([6, 7]);
        const story = stufe <= 1
          ? wahle([
              `Wie viele Aufstellungen für ein Foto mit ${n} verschiedenen Personen?`,
              `${n} Kinder bilden eine Reihe — wie viele Reihen?`,
              `Wie viele Reihenfolgen für ${n} Wagen eines Zuges (Lokomotive zuerst)?`,
              `${n} Bücher stehen in einem Regalbrett — wie viele Ordnungen?`,
              `Wie viele Zielfolgen bei ${n} Läufern eines Rennens?`,
              `${n} Gäste kommen nacheinander an — wie viele Ankunftsreihenfolgen?`,
              `Wie viele Reihenfolgen für ${n} Teller in einem Schrank?`,
              `${n} Stühle werden in einer Reihe gestellt — wie viele Stuhl-Reihenfolgen?`,
              `Wie viele Kugel-Folgen für ${n} verschiedenfarbige Kugeln an einer Kette?`,
              `${n} Karten werden in einem Fächer ausgelegt — wie viele Auslegungen?`,
            ])
          : stufe === 2
            ? wahle([
                `Wie viele Marschordnungen für ${n} Soldaten in einer Kolonne?`,
                `${n} Medaillen werden vergeben — wie viele Platzierungen von 1 bis ${n}?`,
                `Wie viele Reihenfolgen für ${n} redende Personen auf einer Konferenz?`,
                `${n} Aufträge liegen in einer Warteschlange — wie viele Abarbeitungen?`,
                `Wie viele Sitzpläne für ${n} Spieler in einer Reihe am Kartentisch?`,
                `${n} Blumen werden in einem Beet in Reihe gepflanzt — wie viele Beete?`,
                `Wie viele Reihenfolgen für ${n} Filme in einem Abendprogramm?`,
                `${n} Flaggen gehen nacheinander hoch — wie viele Hissfolgen?`,
                `Wie viele Reihenfolgen für ${n} Redner in einer Debatte?`,
                `${n} Fragen werden in einem Quiz nacheinander gestellt — wie viele Abläufe?`,
              ])
            : wahle([
                `Wie viele Reihenfolgen für ${n} Codeschlüssel beim Durchtestens?`,
                `${n} Knoten eines Netzwerks werden nacheinander abgeschaltet — wie viele Abschaltpläne?`,
                `Wie viele Reihenfolgen für ${n} Prüfschritte einer Sicherheitsanalyse?`,
                `${n} Passwörter werden nacheinander ausprobiert — wie viele Versuchsfolgen?`,
                `Wie viele Wachpläne für ${n} Wachposten in einer Nacht (je einer je Stunde)?`,
                `Wie viele Reihenfolgen für ${n} Alarmstufen beim Durchschalten?`,
                `${n} Server starten nacheinander hoch — wie viele Boot-Reihenfolgen?`,
                `Wie viele Reihenfolgen für ${n} Zertifikate in einer Prüfkette?`,
                `${n} Bausteine werden in einem Gehäuse in Reihe gesteckt — wie viele Bestückungen?`,
                `Wie viele Abarbeitungen für ${n} Mails in einem Filterlauf?`,
              ]);
        const faktoren = facFaktoren(n);
        const k = facKette(faktoren);
        const schritte = [
          { text: `${story} — alle ${n} nacheinander, keins doppelt: ${n}! = ${faktoren.join(" × ")} × 1.` },
        ];
        if (stufe <= 2) {
          schritte.push({ text: `${k.eq.join(", ")}.` });
        } else {
          schritte.push({ text: `${k.eq.slice(0, 2).join(", ")}.` });
          schritte.push({ text: `${k.eq.slice(2).join(", ")}.` });
        }
        schritte.push({ text: `Ergebnis: ${k.p}` });
        return {
          frage: story,
          antwort: k.p,
          format: "int",
          weg: `${story} ${n}! = ${faktoren.join(" × ")} × 1 = ${k.p}.`,
          html: `<p>Permutation: alle n Objekte in eine Reihenfolge — n!.</p>
            <p><b>Beispiel:</b> 6 Personen im Foto: 6! = 720 Aufstellungen.</p>
            <p><b>Sonderfall:</b> Kommen nur k von n in eine Reihenfolge, siehe Technik 227
            (Variationen ohne Wiederholung).</p>`,
          schritte,
        };
      },
      html: `<p>Permutation: alle n Objekte in eine Reihenfolge — n!.</p>
        <p><b>Beispiel:</b> 6 Personen im Foto: 6! = 720 Aufstellungen.</p>
        <p><b>Sonderfall:</b> Zwei Objekte tauschbar? /2 — siehe Technik 228 (Binomialkoeffizienten).</p>`,
    },
    {
      nr: 226, titel: "Variationen mit Wiederholung", prio: 3,
      gen(stufe) {
        /* n^k: k Stellen aus n Zeichen, Zurücklegen erlaubt, Reihenfolge
           zählt. sg1 klein (n^k ≤ 80), sg3 Alphabete — alle Ketten-
           Multiplikationen bleiben kopfgerecht. */
        const pool = stufe <= 1
          ? [[2, 2], [2, 3], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [2, 4]]
          : stufe === 2
            ? [[6, 2], [6, 3], [8, 2], [8, 3], [9, 2], [10, 2], [10, 3], [7, 3]]
            : [[26, 2], [16, 3], [12, 4], [10, 4], [16, 4], [8, 5], [12, 3]];
        const [n, k] = wahle(pool);
        const eq = [];
        let p = n;
        for (let i = 2; i <= k; i++) { eq.push(`${p} × ${n} = ${p * n}`); p *= n; }
        const story = wahle([
          `Ein Codeschloss hat ${n} Tasten und ${k} Stellen — Wiederholung erlaubt, Reihenfolge zählt. Wie viele Codes?`,
          `Ein Experiment läuft ${k} Runden mit je ${n} Ausgängen — wie viele Folgen (Reihenfolge zählt)?`,
          `Ein Tresor hat ${k} Drehringe mit je ${n} Rasten — wie viele Einstellungen?`,
        ]);
        const schritte = [
          { text: `${story} — je ${n} Möglichkeiten, ${k} Stellen: ${Array(k).fill(n).join(" × ")}.` },
        ];
        if (stufe >= 4) {
          /* ab sg2: eine kleine Rechnung je Schritt */
          eq.forEach((z) => schritte.push({ text: `${z}.` }));
        } else {
          schritte.push({ text: `${eq.join(", ")}.` });
        }
        schritte.push({ text: `Ergebnis: ${p}` });
        return {
          frage: story,
          antwort: p,
          format: "int",
          weg: `${story} ${n}^${k} = ${Array(k).fill(n).join(" × ")} = ${p}.`,
          html: `<p>Variation mit Wiederholung: n^k — k Stellen, je n Zeichen, Zurücklegen erlaubt.</p>
            <p><b>Beispiel:</b> 4-stellige PIN: 10^4 = 10000.</p>
            <p><b>Sonderfall:</b> Ohne Zurücklegen wäre es Technik 227 — nach dem Benutzen ist das
            Zeichen verbraucht.</p>`,
          schritte,
        };
      },
      html: `<p>Variation mit Wiederholung: n^k — k Stellen, je n Zeichen, Zurücklegen erlaubt.</p>
        <p><b>Beispiel:</b> 4-stellige PIN: 10^4 = 10000.</p>
        <p><b>Sonderfall:</b> Ohne Zurücklegen: n × (n−1) × … (Technik 227); ohne Reihenfolge: C(n, k) (Technik 228).</p>`,
    },
    {
      nr: 227, titel: "Variationen ohne Wiederholung", prio: 3,
      gen(stufe) {
        /* n!/(n−k)!: k Stellen aus n Zeichen, keins doppelt, Reihenfolge
           zählt — als schlichtes Produkt n × (n−1) × … dargestellt. */
        const pool = stufe <= 1
          ? [[4, 2], [5, 2], [6, 2], [7, 2]]
          : stufe === 2
            ? [[8, 2], [8, 3], [9, 2], [9, 3], [10, 2], [10, 3], [7, 3]]
            : [[10, 3], [11, 3], [12, 3], [12, 2], [11, 2], [10, 2]];
        const [n, k] = wahle(pool);
        const faktoren = [n];
        for (let i = 1; i < k; i++) faktoren.push(n - i);
        const kette = facKette(faktoren);
        const story = stufe <= 1
          ? wahle([
              `Ein Passwort hat ${k} Stellen aus ${n} Zeichen, jedes höchstens einmal — wie viele Passwörter (Reihenfolge zählt)?`,
              `Bei ${n} Läufern werden die ersten ${k} Plätze vergeben — wie viele Besetzungen (keiner doppelt)?`,
              `Aus ${n} verschiedenfarbigen Kugeln werden ${k} in eine Reihe gelegt — wie viele Reihen?`,
              `Ein Schloss nutzt ${k} von ${n} Bauteilen in fester Reihenfolge — wie viele Kombinationen?`,
              `${k} von ${n} Posten werden besetzt — wie viele Besetzungsfolgen?`,
            ])
          : wahle([
              `Ein Passwort hat ${k} Stellen aus ${n} Zeichen, jedes höchstens einmal — wie viele Passwörter (Reihenfolge zählt)?`,
              `Bei ${n} Läufern werden die ersten ${k} Plätze vergeben — wie viele Besetzungen (keiner doppelt)?`,
              `Aus ${n} Schlüsseln werden ${k} nacheinander getestet, keiner doppelt — wie viele Testfolgen?`,
              `${k} von ${n} Prüfwerten werden in eine Reihe sortiert — wie viele Sortierungen?`,
            ]);
        return {
          frage: story,
          antwort: kette.p,
          format: "int",
          weg: `${story} ${faktoren.join(" × ")} = ${kette.p} (= n!/(n−k)!).`,
          html: `<p>Variation ohne Wiederholung: n!/(n−k)! = n × (n−1) × … × (n−k+1).</p>
            <p><b>Beispiel:</b> Podest aus 10 Läufern: 10 × 9 × 8 = 720.</p>
            <p><b>Sonderfall:</b> Reihenfolge egal? Dann durch k! teilen — Technik 228.
            k = n wird zur Permutation (Technik 225).</p>`,
          schritte: [
            { text: `${story} — ohne Zurücklegen fällt je Stelle ein Zeichen weg: ${faktoren.join(" × ")}.` },
            { text: `${kette.eq.join(", ")}.` },
            { text: `Ergebnis: ${kette.p}` },
          ],
        };
      },
      html: `<p>Variation ohne Wiederholung: n!/(n−k)! = n × (n−1) × … × (n−k+1).</p>
        <p><b>Beispiel:</b> Podest aus 10 Läufern: 10 × 9 × 8 = 720.</p>
        <p><b>Sonderfall:</b> Reihenfolge egal? Dann durch k! teilen — Technik 228.</p>`,
    },
    {
      nr: 228, titel: "Binomialkoeffizienten", prio: 3,
      gen(stufe) {
        /* C(n, k): Reihenfolge EGAL, ohne Zurücklegen — Zähler k
           absteigende Faktoren, Nenner k!, Kürzung VOR dem Malnehmen
           (AUFTRAG-Beispiel: C(10,3) = 10 × 9 × 8 ÷ 6; 9 ÷ 3 = 3,
           8 ÷ 2 = 4; 10 × 3 × 4 = 120). k ≤ 3, n ≤ 12; größere k über
           die Symmetrie (Technik 229). */
        const pool = stufe <= 1
          ? [[5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [6, 3], [7, 3]]
          : stufe === 2
            ? [[7, 2], [8, 2], [8, 3], [9, 3], [10, 2], [10, 3], [11, 3], [12, 3]]
            : [[10, 3], [11, 3], [12, 3], [10, 2], [11, 2], [12, 2]];
        const [n, k] = wahle(pool);
        const faktoren = [];
        for (let i = n; i > n - k; i--) faktoren.push(i);
        const ku = cKuerzen(faktoren);
        const eq = facKette(ku.liste);
        const story = stufe <= 1
          ? wahle([
              `Wie viele ${k}er-Teams aus ${n} Personen (Reihenfolge egal, niemand doppelt)?`,
              `Aus ${n} Karten werden ${k} aufgedeckt — wie viele Blätter (Reihenfolge egal)?`,
              `Ein Protokoll wählt ${k} von ${n} Prüfwerten aus (Reihenfolge egal) — wie viele Auswahlen?`,
              `Von ${n} Schlüsseln werden ${k} nachgeschnitten — wie viele Schlüsselbünde (Reihenfolge egal)?`,
              `${k} von ${n} Materialproben gehen ins Labor — wie viele Probenbündel (Reihenfolge egal)?`,
            ])
          : wahle([
              `Wie viele ${k}er-Teams aus ${n} Personen (Reihenfolge egal, niemand doppelt)?`,
              `Aus ${n} Karten werden ${k} aufgedeckt — wie viele Blätter (Reihenfolge egal)?`,
              `Ein Protokoll wählt ${k} von ${n} Prüfwerten aus (Reihenfolge egal) — wie viele Auswahlen?`,
            ]);
        return {
          frage: story,
          antwort: eq.p,
          format: "int",
          weg: `${story} C(${n}, ${k}) = ${faktoren.join(" × ")} / ${k === 3 ? 6 : 2}, gekürzt: ${ku.text}, also ${ku.liste.join(" × ")} = ${eq.p}.`,
          html: `<p>C(n, k) = n!/(k!(n−k)!) — Auswahl ohne Reihenfolge und ohne Zurücklegen.</p>
            <p><b>Beispiel:</b> C(10, 3) = 10 × 9 × 8 ÷ 6; kürze 9 ÷ 3 = 3 und 8 ÷ 2 = 4,
            dann 10 × 3 × 4 = 120.</p>
            <p><b>Sonderfall:</b> Erst kürzen, dann malnehmen — nie die Fakultäten ausrechnen.
            k > n/2? Erst spiegeln (Technik 229).</p>`,
          schritte: [
            { text: `${story} — C(${n}, ${k}): Reihenfolge egal, also Nenner weg: Zähler ${faktoren.join(" × ")}, Nenner ${k === 3 ? "3 × 2 × 1 = 6" : "2 × 1 = 2"}.` },
            { text: `Kürzen vor dem Malnehmen: ${ku.text}.` },
            { text: `${eq.eq.join(", ")}.` },
            { text: `Ergebnis: ${eq.p}` },
          ],
        };
      },
      html: `<p>C(n, k) = n!/(k!(n−k)!) — Auswahl ohne Reihenfolge und ohne Zurücklegen.</p>
        <p><b>Beispiel:</b> C(10, 3) = 10 × 9 × 8 ÷ 6; kürze 9 ÷ 3 = 3 und 8 ÷ 2 = 4, dann 10 × 3 × 4 = 120.</p>
        <p><b>Sonderfall:</b> Erst kürzen, dann malnehmen — nie die Fakultäten ausrechnen.</p>`,
    },
    {
      nr: 229, titel: "Symmetrie der Binomialkoeffizienten", prio: 3,
      gen(stufe) {
        /* C(n, k) mit k > n/2 — erst auf C(n, n−k) spiegeln (k ≤ 3
           bleibt), dann wie Technik 228 kürzen und malnehmen. */
        const j = stufe === 2 ? wahle([2, 3]) : stufe === 1 ? 2 : wahle([2, 3]);
        const n = stufe <= 1 ? wahle([5, 6, 7, 8, 9]) : stufe === 2 ? wahle([9, 10]) : wahle([11, 12]);
        const k = n - j;
        const story = wahle([
          `C(${n}, ${k}) berechnen`,
          `Aus ${n} Karten werden ${k} abgegeben — wie viele Karten-Sets (Reihenfolge egal)?`,
          `Ein Prüfwahl nimmt ${k} von ${n} Werten auf (Reihenfolge egal) — wie viele Auswahlen?`,
          `Wie viele ${k}er-Gruppen aus ${n} Teilnehmern (Reihenfolge egal)?`,
        ]);
        const faktoren = [];
        for (let i = n; i > n - j; i--) faktoren.push(i);
        const ku = cKuerzen(faktoren);
        const eq = facKette(ku.liste);
        return {
          frage: story,
          antwort: eq.p,
          format: "int",
          weg: `${story} Symmetrie: C(${n}, ${k}) = C(${n}, ${j}) = ${ku.liste.join(" × ")} (nach Kürzen) = ${eq.p}.`,
          html: `<p>C(n, k) = C(n, n−k) — k nehmen oder n−k liegen lassen ist dieselbe Auswahl.</p>
            <p><b>Beispiel:</b> C(10, 8) = C(10, 2) = 45.</p>
            <p><b>Sonderfall:</b> C(n, n) = C(n, 0) = 1 — alles oder nichts. Deshalb reicht das
            Pascalsche Dreieck bis zur Mitte (Technik 230).</p>`,
          schritte: [
            { text: `${story} — Symmetrie: C(${n}, ${k}) = C(${n}, ${j}).` },
            { text: `C(${n}, ${j}): Zähler ${faktoren.join(" × ")}, Nenner ${j === 3 ? "3 × 2 × 1 = 6" : "2 × 1 = 2"} — kürzen: ${ku.text}.` },
            { text: `${eq.eq.join(", ")}.` },
            { text: `Ergebnis: ${eq.p}` },
          ],
        };
      },
      html: `<p>C(n, k) = C(n, n−k) — k nehmen oder n−k liegen lassen ist dieselbe Auswahl.</p>
        <p><b>Beispiel:</b> C(10, 8) = C(10, 2) = 45.</p>
        <p><b>Sonderfall:</b> Deshalb reicht es, C bis k = n/2 auswendig zu kennen (Technik 230).</p>`,
    },
    {
      nr: 230, titel: "Pascalsches Dreieck", prio: 3,
      gen(stufe) {
        /* Ein fehlender Wert bis Zeile 7 (AUFTRAG): die Zeile darüber
           steht komplett im Frage-Text, die Lücke ist die Summe der
           beiden Werte darüber. sg1 Zeilen 2-5, sg2 4-6, sg3 6-7. Je
           Stufe 3 Stories — der Frage-Gedächtnis-Abzug (letzte 8) darf
           die Varianten-Zahl nicht unter die Bandier-Schwelle drücken. */
        const r = stufe <= 1 ? wahle([2, 3, 4, 5]) : stufe === 2 ? wahle([4, 5, 6]) : wahle([6, 7]);
        const k = ri(1, r - 1);
        const zeile = pascalZeile(r);
        const drueber = pascalZeile(r - 1);
        const wert = zeile[k];
        const luecke = zeile.map((v, i) => (i === k ? "_" : v)).join(" ");
        const story = wahle([
          `Zeile ${r - 1} des Pascalschen Dreiecks lautet: ${drueber.join(" ")}. Zeile ${r} hat eine Lücke: ${luecke}. Welcher Wert fehlt?`,
          `Im Pascalschen Dreieck steht an Position ${k + 1} (von links, ab 1 gezählt) in Zeile ${r} eine Lücke: ${luecke}. Darüber steht die Zeile ${r - 1}: ${drueber.join(" ")}. Welcher Wert fehlt?`,
          `Zeile ${r} des Dreiecks enthält eine Lücke: ${luecke}. Darüber steht die Zeile ${r - 1}: ${drueber.join(" ")}. Welcher Wert fehlt an Position ${k + 1}?`,
        ]);
        return {
          frage: story,
          antwort: wert,
          format: "int",
          weg: `${story} Jeder Wert ist die Summe der beiden darüber: ${drueber[k - 1]} + ${drueber[k]} = ${wert}.`,
          html: `<p>Jeder Wert ist die Summe der beiden direkt darüber.</p>
            <p><b>Beispiel:</b> Zeile 4: 1 4 6 4 1; Zeile 5 beginnt 1 5 — der dritte Wert ist 4 + 6 = 10.</p>
            <p><b>Sonderfall:</b> Die Zeilen-Einträge sind C(Zeile, Position) — das Dreieck ist eine
            Binomialkoeffizienten-Tabelle (Technik 228).</p>`,
          schritte: [
            { text: `${story} Jeder Wert ist die Summe der beiden darüber: ${drueber[k - 1]} + ${drueber[k]}.` },
            { text: `${drueber[k - 1]} + ${drueber[k]} = ${wert}.` },
            { text: `Ergebnis: ${wert}` },
          ],
        };
      },
      html: `<p>Jeder Wert ist die Summe der beiden direkt darüber; außen steht immer 1.</p>
        <p><b>Beispiel:</b> die Zeilen sind 1, 1 1, 1 2 1, 1 3 3 1, 1 4 6 4 1 …</p>
        <p><b>Sonderfall:</b> Einträge sind C(Zeile, Position) — Verbindung zu Technik 228.</p>`,
    },
    {
      nr: 231, titel: "Paare zählen", prio: 3,
      gen(stufe) {
        /* n(n−1)/2 — Händeschütteln, Schlüsselpaare, Ligaspiele;
           n bis 25 (AUFTRAG). Erst die gerade Zahl halbieren, dann
           malnehmen. sg1 n 4-8, sg2 9-16, sg3 17-25. */
        const n = stufe <= 1 ? ri(4, 8) : stufe === 2 ? ri(9, 16) : ri(17, 25);
        const gerade = n % 2 === 0 ? n : n - 1;
        const h = gerade / 2;
        const other = n % 2 === 0 ? n - 1 : n;
        const summe = h * other;
        const story = wahle([
          `Wie viele Händeschütteln gibt es, wenn ${n} Personen je Paar einmal die Hand geben?`,
          `${n} Geräte tauschen je Paar einmal Schlüssel — wie viele Schlüsselpaare?`,
          `Wie viele Spiele hat eine Hinrunde mit ${n} Teams (je Paar einmal)?`,
          `${n} Knoten werden je Paar einmal verbunden — wie viele Verbindungen?`,
          `Wie viele Handschläge bei ${n} Unterhändlern (je Paar einmal)?`,
        ]);
        const schritte = [
          { text: `${story} Jeder mit jedem, aber jedes Paar nur einmal: n × (n − 1) / 2 = ${n} × ${n - 1} / 2.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${other} × ${h} = ${summe} (die gerade Zahl ${gerade} vorher halbiert).` });
        } else {
          schritte.push({ text: `${gerade} / 2 = ${h}.` });
          schritte.push({ text: `${other} × ${h} = ${summe}.` });
        }
        schritte.push({ text: `Ergebnis: ${summe}` });
        return {
          frage: story,
          antwort: summe,
          format: "int",
          weg: `${story} Paare: ${n} × ${n - 1} / 2 = ${h} × ${other} = ${summe}.`,
          html: `<p>Paare zählen: n × (n − 1) / 2 — jeder mit jedem, das Paar aber nur einmal.</p>
            <p><b>Beispiel:</b> 10 Personen: 10 × 9 / 2 = 45 Händeschütteln.</p>
            <p><b>Sonderfall:</b> Das ist C(n, 2) — die zweite Diagonale des Pascalschen Dreiecks
            (Technik 228).</p>`,
          schritte,
        };
      },
      html: `<p>Paare zählen: n × (n − 1) / 2 — jeder mit jedem, jedes Paar nur einmal.</p>
        <p><b>Beispiel:</b> 10 Personen: 10 × 9 / 2 = 45 Händeschütteln.</p>
        <p><b>Sonderfall:</b> Erst die gerade Zahl halbieren, dann multiplizieren.</p>`,
    },
    {
      nr: 232, titel: "Teilmengen zählen", prio: 3,
      gen(stufe) {
        /* 2^n — jede Entscheidung verdoppelt; n bis 10 (AUFTRAG).
           Verdopplungs-Kette: ab sg2 eine Multiplikation je Schritt. */
        const n = stufe <= 1 ? ri(2, 4) : stufe === 2 ? ri(4, 7) : ri(7, 10);
        const eq = [];
        let p = 2;
        for (let i = 2; i <= n; i++) { eq.push(`${p} × 2 = ${p * 2}`); p *= 2; }
        const story = wahle([
          `Wie viele Teilmengen hat eine Menge mit ${n} Elementen (inkl. leere Menge)?`,
          `Ein Formular hat ${n} Ja/Nein-Fragen — wie viele Antwortkombinationen?`,
          `Ein Schlüssel hat ${n} Schalter — wie viele Stellungen?`,
          `Ein Code nutzt ${n} Bits — wie viele verschiedene Werte?`,
        ]);
        const schritte = [
          { text: `${story} Je Element: nehmen oder weglassen — das verdoppelt. Also 2, dann immer × 2.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${eq.join(", ")}.` });
        } else {
          eq.forEach((z) => schritte.push({ text: `${z}.` }));
        }
        schritte.push({ text: `Ergebnis: ${p}` });
        return {
          frage: story,
          antwort: p,
          format: "int",
          weg: `${story} 2^${n} = ${p}.`,
          html: `<p>Teilmengen: 2^n — jedes Element wird genommen oder weggelassen.</p>
            <p><b>Beispiel:</b> 3 Elemente: 2^3 = 8 Teilmengen.</p>
            <p><b>Sonderfall:</b> Die leere Menge zählt mit; genau eine Teilmenge hat ${n} Elemente,
            C(${n}, ${n}) = 1 (Technik 229).</p>`,
          schritte,
        };
      },
      html: `<p>Teilmengen: 2^n — jedes Element wird genommen oder weggelassen.</p>
        <p><b>Beispiel:</b> 3 Elemente: 2^3 = 8 Teilmengen.</p>
        <p><b>Sonderfall:</b> Die leere Menge zählt mit. 2^10 = 1024.</p>`,
    },
    {
      nr: 233, titel: "Inklusions-Exklusions-Prinzip", prio: 3,
      gen(stufe) {
        /* Zwei Mengen: |A ∪ B| = |A| + |B| − |A ∩ B|; auf schwer
           (sg3) drei Mengen mit kleinen Zahlen (AUFTRAG). */
        const story2 = (a, b, s) => wahle([
          `${a} Personen lernen Deutsch, ${b} lernen Englisch, ${s} ${s === 1 ? "lernt" : "lernen"} beide — wie viele lernen mindestens eine der beiden?`,
          `${a} Protokolle bestehen Test A, ${b} Test B, ${s} ${s === 1 ? "besteht" : "bestehen"} beide — wie viele Protokolle wurden geprüft?`,
        ]);
        if (stufe <= 2) {
          const [a, b, s] = wahle(stufe <= 1
            ? [[5, 4, 2], [6, 3, 1], [7, 2, 2], [5, 5, 3], [6, 4, 2], [8, 3, 1], [7, 5, 3], [9, 2, 1]]
            : [[12, 9, 4], [15, 10, 6], [18, 7, 5], [14, 12, 5], [16, 9, 3], [20, 8, 6]]);
          const sum = a + b - s;
          const story = story2(a, b, s);   /* EINMAL auslosen — frage/schritte/weg müssen dieselbe Story tragen */
          const schritte = [
            { text: `${story} Doppelt gezählt ist der Schnitt — abziehen: ${a} + ${b} − ${s}.` },
          ];
          if (stufe <= 1) {
            schritte.push({ text: `${a} + ${b} = ${a + b}, ${a + b} − ${s} = ${sum}.` });
          } else {
            schritte.push({ text: `${a} + ${b} = ${a + b}.` });
            schritte.push({ text: `${a + b} − ${s} = ${sum}.` });
          }
          schritte.push({ text: `Ergebnis: ${sum}` });
          return {
            frage: story,
            antwort: sum,
            format: "int",
            weg: `${story} ${a} + ${b} − ${s} = ${sum}.`,
            html: `<p>Überlappung zählt doppelt — einmal abziehen: |A| + |B| − |A ∩ B|.</p>
              <p><b>Beispiel:</b> 12 Deutsch, 9 Englisch, 4 beide: 12 + 9 − 4 = 17.</p>
              <p><b>Sonderfall:</b> Drei Mengen: plus drei Schnitt-Korrekturen minus das Dreier-Schnitt
              — Technik-Kern dieser Karte.</p>`,
            schritte,
          };
        }
        /* sg3: drei Mengen, kleine Zahlen. */
        const [a, b, c, ab, ac, bc, t] = wahle([
          [8, 7, 6, 4, 3, 2, 1], [9, 8, 7, 4, 3, 2, 1], [10, 9, 8, 5, 3, 2, 1],
          [7, 6, 5, 3, 2, 2, 1], [8, 6, 6, 3, 2, 2, 1], [6, 5, 5, 2, 2, 1, 1],
          [9, 6, 5, 3, 2, 1, 1], [7, 5, 5, 2, 2, 1, 1], [10, 7, 6, 4, 2, 2, 1],
          [6, 6, 4, 2, 2, 1, 1],
        ]);
        const sum = a + b + c - ab - ac - bc + t;
        const v = (x) => (x === 1 ? "lernt" : "lernen");
        const story = wahle([
          `Ein Kurs zählt ${a} mit Deutsch, ${b} mit Englisch, ${c} mit Französisch; ${ab} ${v(ab)} Deutsch und Englisch, ${ac} ${v(ac)} Deutsch und Französisch, ${bc} ${v(bc)} Englisch und Französisch, ${t} ${v(t)} alle drei. Wie viele lernen mindestens eine Sprache?`,
          `${a} Anfragen gehen an Server A, ${b} an Server B, ${c} an Server C; ${ab} an A und B, ${ac} an A und C, ${bc} an B und C, ${t} an alle drei. Wie viele verschiedene Anfragen wurden gestellt?`,
        ]);
        return {
          frage: story,
          antwort: sum,
          format: "int",
          weg: `${story} ${a} + ${b} + ${c} − ${ab} − ${ac} − ${bc} + ${t} = ${sum}.`,
          html: `<p>Drei Mengen: Summe − drei Paar-Schnitte + der Dreier-Schnitt.</p>
            <p><b>Beispiel:</b> 8 + 7 + 6 − 4 − 3 − 2 + 1 = 13.</p>
            <p><b>Sonderfall:</b> Der Dreier-Schnitt wurde dreimal abgezogen und war einmal drin —
            also einmal zurück.</p>`,
          schritte: [
            { text: `${story} Dreifach gezähltes zurückdrängen: erst addieren, dann die drei Paar-Schnitte abziehen, den Dreier-Schnitt zurück.` },
            { text: `${a} + ${b} = ${a + b}.` },
            { text: `${a + b} + ${c} = ${a + b + c}.` },
            { text: `${a + b + c} − ${ab} = ${a + b + c - ab}.` },
            { text: `${a + b + c - ab} − ${ac} = ${a + b + c - ab - ac}.` },
            { text: `${a + b + c - ab - ac} − ${bc} = ${a + b + c - ab - ac - bc}.` },
            { text: `${a + b + c - ab - ac - bc} + ${t} = ${sum}.` },
            { text: `Ergebnis: ${sum}` },
          ],
        };
      },
      html: `<p>Überlappungen zählen doppelt — Schnittbereiche korrigieren.</p>
        <p><b>Beispiel:</b> 12 Deutsch, 9 Englisch, 4 beide: 12 + 9 − 4 = 17.</p>
        <p><b>Sonderfall:</b> Drei Mengen: Summe − 3 Paar-Schnitte + Dreier-Schnitt.</p>`,
    },
    {
      nr: 234, titel: "Schubfachprinzip", prio: 3,
      gen(stufe) {
        /* „Wie viele braucht man mindestens, damit sicher zwei gleich
           sind?“ — Antwort k + 1 bei k Sorten (AUFTRAG). */
        const k = stufe <= 1 ? wahle([2, 3, 4, 5, 6]) : stufe === 2 ? wahle([7, 8, 10, 12]) : wahle([15, 20, 24, 30, 365]);
        const story = stufe === 3 ? wahle([
          `${k} Sockenfarben liegen in der Schublade — wie viele Socken musst du herausholen, damit sicher zwei dieselbe Farbe haben?`,
          `Ein Zufallsgenerator hat ${k} mögliche Ausgaben — wie viele Ziehungen mindestens, damit sicher zwei gleich sind?`,
          `${k} Kalendertage im Jahr — wie viele Menschen müssen mindestens in einem Raum sein, damit sicher zwei am gleichen Tag Geburtstag haben?`,
        ]) : wahle([
          `${k} Sockenfarben liegen in der Schublade — wie viele Socken musst du herausholen, damit sicher zwei dieselbe Farbe haben?`,
          `Ein Zufallsgenerator hat ${k} mögliche Ausgaben — wie viele Ziehungen mindestens, damit sicher zwei gleich sind?`,
          `Ein Würfelspiel nutzt ${k} Aufkleber-Farben — wie viele Aufkleber mindestens für zwei gleiche?`,
        ]);
        return {
          frage: story,
          antwort: k + 1,
          format: "int",
          weg: `${story} ${k} Sorten: bei ${k} Stücken könnten alle verschieden sein — eines mehr zwingt das Doppel: ${k} + 1 = ${k + 1}.`,
          html: `<p>Schubfachprinzip: bei k Sorten garantieren k + 1 Stücke ein doppeltes.</p>
            <p><b>Beispiel:</b> 4 Farben: 5 Socken reichen sicher für ein Farbenpaar.</p>
            <p><b>Sonderfall:</b> Der schlimmste Fall (alle verschieden) entscheidet die Mindestzahl —
            nicht der Durchschnitt.</p>`,
          schritte: [
            { text: `${story} Schlimmster Fall: von jeder Sorte genau ein Stück — ${k} Stücke könnten alle verschieden sein.` },
            { text: `${k} + 1 = ${k + 1}.` },
            { text: `Ergebnis: ${k + 1}` },
          ],
        };
      },
      html: `<p>Schubfachprinzip: bei k Sorten garantieren k + 1 Stücke ein doppeltes.</p>
        <p><b>Beispiel:</b> 4 Farben: 5 Socken reichen sicher für ein Farbenpaar.</p>
        <p><b>Sonderfall:</b> 366 Menschen garantieren zwei mit gleichem Geburtstag (365 Tage).</p>`,
    },
    {
      nr: 235, titel: "Geometrische Summen", prio: 3,
      gen(stufe) {
        /* 1 + 2 + 4 + … + 2^m — Verdopplungs-Kette; bis 2^10
           (AUFTRAG). sg1 m ≤ 4, sg2 m ≤ 7, sg3 m ≤ 10. */
        const m = stufe <= 1 ? ri(2, 4) : stufe === 2 ? ri(5, 7) : ri(8, 10);
        const ende = Math.pow(2, m);
        const eq = [];
        let s = 1;
        for (let i = 1; i <= m; i++) { eq.push(`${s} + ${Math.pow(2, i)} = ${s + Math.pow(2, i)}`); s += Math.pow(2, i); }
        /* m = 2 hat nur die Terme 1, 2, 4 — dort explizite Liste statt
           Ellipse (Prüfer-Fund: „1 + 2 + 4 + … + 4" liest sich falsch). */
        const summeText = m === 2 ? "1 + 2 + 4" : `1 + 2 + 4 + … + ${ende}`;
        const story = m === 2
          ? wahle([
              `1 + 2 + 4 = ?`,
              `Ein Dienst leitet 1, dann 2, dann 4 Kopien weiter (je Stufe doppelt) — wie viele Kopien insgesamt?`,
              `Die Summe 1 + 2 + 4 direkt berechnen.`,
            ])
          : wahle([
              `${summeText} = ?`,
              `Ein Dienst leitet 1, 2, 4, 8, … Kopien weiter (je Stufe doppelt) — bis Stufe ${m} inklusive: wie viele Kopien insgesamt?`,
              `Die Summe ${summeText} direkt berechnen.`,
            ]);
        const schritte = [
          { text: `${story} Die Kette läuft mit: je Stufe kommt die doppelte Stufe dazu.` },
        ];
        if (stufe <= 1) {
          schritte.push({ text: `${eq.join(", ")}.` });
          schritte.push({ text: `Muster: die Summe bis 2^${m} ist 2^${m + 1} − 1.` });
        } else {
          eq.forEach((z) => schritte.push({ text: `${z}.` }));
        }
        schritte.push({ text: `Ergebnis: ${s}` });
        return {
          frage: story,
          antwort: s,
          format: "int",
          weg: `${story} Kette: ${s} (= 2^${m + 1} − 1).`,
          html: `<p>Geometrische Summen der Zweierpotenzen: 1 + 2 + 4 + … + 2^m = 2^(m+1) − 1.</p>
            <p><b>Beispiel:</b> 1 + 2 + 4 + 8 = 15 = 16 − 1.</p>
            <p><b>Sonderfall:</b> Die Summe ist immer um 1 unter der nächsten Zweierpotenz —
            deshalb zählen Bitmasken von 0 bis 2^n − 1.</p>`,
          schritte,
        };
      },
      html: `<p>1 + 2 + 4 + … + 2^m = 2^(m+1) − 1.</p>
        <p><b>Beispiel:</b> 1 + 2 + 4 + 8 = 15 = 16 − 1.</p>
        <p><b>Sonderfall:</b> Die Summe liegt immer 1 unter der nächsten Zweierpotenz.</p>`,
    },
    {
      nr: 236, titel: "Arithmetische Summen", prio: 3,
      gen(stufe) {
        /* 1 + … + n = n(n+1)/2 (Gauß-Paare); auch gerade Zahlen
           2 + 4 + … + 2m = m(m+1). Bis 1 + … + 100 (AUFTRAG). */
        const gerade = Math.random() < 0.5;
        const n = stufe <= 1 ? wahle([6, 8, 10]) : stufe === 2 ? wahle([15, 20, 25, 30]) : wahle([50, 60, 99, 100]);
        const m = stufe <= 1 ? wahle([3, 4, 5]) : stufe === 2 ? wahle([10, 15, 20]) : wahle([40, 50]);
        if (!gerade) {
          const even = n % 2 === 0 ? n : n + 1;
          const h = even / 2;
          const other = n % 2 === 0 ? n + 1 : n;
          const summe = h * other;
          const story = wahle([
            `1 + 2 + … + ${n} = ?`,
            `${n} Runden zahlen 1, 2, 3, …, ${n} Euro ins Sparschwein — wie viel liegt am Ende drin?`,
          ]);
          return {
            frage: story,
            antwort: summe,
            format: "int",
            weg: `${story} Gauß-Paare: ${other} × ${h} = ${summe}.`,
            html: `<p>Gauß-Trick: Paare bilden — 1 + ${n}, 2 + ${n - 1} … alle Paare ergeben ${n + 1},
              halb so viele Paare wie Zahlen: n × (n + 1) / 2.</p>
            <p><b>Beispiel:</b> 1 + … + 100: 100 / 2 = 50 Paare, 50 × 101 = 5050.</p>
            <p><b>Sonderfall:</b> Erst die gerade Zahl halbieren, dann multiplizieren.</p>`,
            schritte: [
              { text: `${story} Gauß-Paare: 1 + ${n} = ${n + 1}, 2 + ${n - 1} = ${n + 1} … — alle Paare gleich groß, halb so viele Paare wie Zahlen.` },
              { text: `${even} / 2 = ${h}.` },
              { text: `${other} × ${h} = ${summe}.` },
              { text: `Ergebnis: ${summe}` },
            ],
          };
        }
        const innerEven = m % 2 === 0 ? m : m + 1;
        const h = innerEven / 2;
        const other = m % 2 === 0 ? m + 1 : m;
        const innersum = h * other;
        const summe = 2 * innersum;
        const story = wahle([
          `2 + 4 + … + ${2 * m} = ?`,
          `Ein Tresor zahlt Runde 1 zwei Euro, Runde 2 vier Euro, …, Runde ${m} ${2 * m} Euro — wie viel insgesamt?`,
        ]);
        const schritte = [
          { text: `${story} Gerade Zahlen sind 2 × (1 + 2 + … + ${m}) — erst die Gauß-Summe innen.` },
        ];
        if (stufe <= 3) {
          schritte.push({ text: `${innerEven} / 2 = ${h}, ${other} × ${h} = ${innersum}, 2 × ${innersum} = ${summe}.` });
        } else {
          schritte.push({ text: `${innerEven} / 2 = ${h}.` });
          schritte.push({ text: `${other} × ${h} = ${innersum}.` });
          schritte.push({ text: `2 × ${innersum} = ${summe}.` });
        }
        schritte.push({ text: `Ergebnis: ${summe}` });
        return {
          frage: story,
          antwort: summe,
          format: "int",
          weg: `${story} Gerade Zahlen = 2 × (1 + … + ${m}) = 2 × ${innersum} = ${summe}.`,
          html: `<p>Gerade Zahlen: 2 + 4 + … + 2m = 2 × (1 + … + m) = m × (m + 1).</p>
            <p><b>Beispiel:</b> 2 + 4 + … + 40: 1 + … + 20 = 210, doppelt = 420.</p>
            <p><b>Sonderfall:</b> Zuerst die Gauß-Summe der kleinen Zahlen, dann verdoppeln.</p>`,
          schritte,
        };
      },
      html: `<p>Gauß-Trick: 1 + … + n = n × (n + 1) / 2 — Paare ergeben n + 1.</p>
        <p><b>Beispiel:</b> 1 + … + 100: 50 Paare × 101 = 5050.</p>
        <p><b>Sonderfall:</b> Gerade Zahlen: erst 1 + … + m, dann verdoppeln.</p>`,
    },
    {
      nr: 237, titel: "Binomialverteilung kleiner Beispiele", prio: 3,
      gen(stufe) {
        /* P(genau k Treffer) = C(n,k) · p^k · (1−p)^(n−k), als Bruch.
           AUFTRAG: n bis 4 mit p = 1/2, auf schwer n = 3 mit p = 1/3.
           sg1 n = 2/3 p = 1/2, sg2 n = 3/4 p = 1/2, sg3 n = 3 p = 1/3.
           schritte in Ganzzahl-Ketten (Zähler/Nenner), damit der
           Nachrechner ohne Dezimal-Restrisiko prüfen kann. */
        const n = stufe <= 1 ? wahle([2, 3]) : stufe === 2 ? wahle([3, 4]) : 3;
        const k = ri(0, n);
        const pDrittel = stufe === 3;
        const den = pDrittel ? Math.pow(3, n) : Math.pow(2, n);
        /* C(n,k) mit Kürzungskette */
        const faktoren = [];
        for (let i = n; i > n - k; i--) faktoren.push(i);
        const ku = cKuerzen(faktoren);
        const cWert = ku.liste.reduce((x, y) => x * y, 1);
        const jeZ = pDrittel ? Math.pow(2, n - k) : 1;
        const zaehler = cWert * jeZ;
        const ggt = ggT(zaehler, den);
        const [z, ne] = [zaehler / ggt, den / ggt];
        const story = pDrittel
          ? wahle([
              `Ein Würfel-Test trifft mit Wahrscheinlichkeit 1/3 (Treffer bei 1 oder 2). ${n} Versuche — wie groß ist die Wahrscheinlichkeit für genau ${k} Treffer? (als Bruch)`,
              `Ein Bauteil fällt mit Wahrscheinlichkeit 1/3 durch. ${n} Bauteile — Wahrscheinlichkeit für genau ${k} ${k === 1 ? "Ausfall" : "Ausfälle"}? (als Bruch)`,
              `Ein Kanal verliert Pakete mit Wahrscheinlichkeit 1/3. ${n} Pakete — Wahrscheinlichkeit für genau ${k} ${k === 1 ? "Verlust" : "Verluste"}? (als Bruch)`,
            ])
          : wahle([
              `Eine Münze wird ${n}-mal geworfen — wie groß ist die Wahrscheinlichkeit für genau ${k}-mal Kopf? (als Bruch)`,
              `Ein fairer Bit-Generator liefert ${n} Bits — wie groß ist die Wahrscheinlichkeit für genau ${k} ${k === 1 ? "Eins" : "Einsen"}? (als Bruch)`,
            ]);
        const cText = k === 0 || k === n
          ? `nur ${cWert} Folge`
          : ku.text ? `C(${n}, ${k}): ${faktoren.join(" × ")} geteilt durch ${k === 3 ? 6 : 2} — kürzen: ${ku.text}, also ${cWert}` : `${cWert} Wege`;
        const jeText = pDrittel
          ? `Je Weg: ${Array(k).fill(1).concat(Array(n - k).fill(2)).join(" × ")} / ${den} = ${jeZ} / ${den}.`
          : `Je Weg: ${Array(n).fill("1/2").join(" × ")} = 1/${den}.`;
        return {
          frage: story,
          antwort: [z, ne],
          format: "frac",
          weg: `${story} ${cWert} × ${jeZ}/${den} = ${z}/${ne}.`,
          html: `<p>Binomialverteilung: P(genau k) = C(n, k) × p^k × (1−p)^(n−k).</p>
            <p><b>Beispiel:</b> 2 Würfe, genau 1 Kopf: 2 × 1/4 = 1/2.</p>
            <p><b>Sonderfall:</b> p = 1/2: alle Folgen gleich wahrscheinlich — Bruch = C(n, k)/2^n.</p>`,
          schritte: [
            { text: `${story} Genau ${k} von ${n}: erst die Wege zählen, dann die Wahrscheinlichkeit je Weg.` },
            { text: `${cText}.` },
            ...(pDrittel
              ? [
                  { text: jeText },
                  { text: `${cWert} × ${jeZ} / ${den} = ${zaehler} / ${den}${ggt > 1 ? `, gekürzt ${z} / ${ne}` : ""}.` },
                ]
              : [
                  { text: `Je Weg: ${Array(n).fill("1/2").join(" × ")} = 1/${den} — alle Folgen gleich wahrscheinlich: ${cWert} / ${den}${ggt > 1 ? ` = ${z} / ${ne}` : ""}.` },
                ]),
            { text: `Ergebnis: ${z}/${ne}` },
          ],
        };
      },
      html: `<p>P(genau k Treffer) = C(n, k) × p^k × (1−p)^(n−k).</p>
        <p><b>Beispiel:</b> 2 Würfe, genau 1 Kopf: 2 × 1/4 = 1/2.</p>
        <p><b>Sonderfall:</b> p = 1/2: Bruch = C(n, k)/2^n.</p>`,
    },
    {
      nr: 238, titel: "Ziehen mit und ohne Zurücklegen unterscheiden", prio: 3,
      gen(stufe) {
        /* Gleiche Lage, einmal mit und einmal ohne Zurücklegen, als
           Bruch (AUFTRAG). Zählen über Folgen: mit m × m, ohne
           m × (m−1) — Ganzzahl-Ketten, Brüche mit ggT gekürzt. */
        const pool = stufe <= 1
          ? [[2, 1], [3, 1], [2, 2], [3, 2], [2, 3]]
          : stufe === 2
            ? [[4, 1], [3, 2], [4, 2], [3, 3], [5, 2]]
            : [[5, 2], [4, 3], [5, 3], [6, 3], [5, 4]];
        const [r, b] = wahle(pool);
        const m = r + b;
        const mit = Math.random() < 0.5;
        const folgen = mit ? m * m : m * (m - 1);
        /* Ziel und Farbe gekoppelt (Prüfer-Fund): erst die Story-Variante
           losen (Urne: schwarz/weiß, Stapel: rot/blau), dann das Ziel in
           DIESER Farbe — „beide rot" neben schwarzen/weißen Steinen war
           unmöglich. Ziel nur, wenn die Farbe Count ≥ 2 hat (ohne). */
        const urne = Math.random() < 0.5;
        const ziele = ["verschieden"];
        if (mit || r >= 2) ziele.push("erst");
        if (mit || b >= 2) ziele.push("zweit");
        const zieler = wahle(ziele);
        let ziel, guenst, x;
        if (zieler === "verschieden") {
          ziel = "verschiedene Farben";
          guenst = 2 * r * b;
        } else if (zieler === "erst") {
          x = r;
          ziel = urne ? "beide schwarz" : "beide rot";
          guenst = mit ? r * r : r * (r - 1);
        } else {
          x = b;
          ziel = urne ? "beide weiß" : "beide blau";
          guenst = mit ? b * b : b * (b - 1);
        }
        const ggt = ggT(guenst, folgen);
        const [z, ne] = [guenst / ggt, folgen / ggt];
        const story = urne
          ? `Eine Urne enthält ${r} schwarze und ${b} ${b === 1 ? "weißen Stein" : "weiße Steine"}. Zwei werden gezogen ${mit ? "mit Zurücklegen (der erste kommt zurück)" : "ohne Zurücklegen"}. Wie groß ist die Wahrscheinlichkeit für ${ziel}? (als Bruch)`
          : `Ein Stapel hat ${r} rote und ${b} ${b === 1 ? "blaue Karte" : "blaue Karten"}. Zwei Karten werden gezogen ${mit ? "mit Zurücklegen (die erste kommt zurück)" : "ohne Zurücklegen"}. Wie groß ist die Wahrscheinlichkeit für ${ziel}? (als Bruch)`;
        return {
          frage: story,
          antwort: [z, ne],
          format: "frac",
          weg: `${story} ${mit ? "Mit" : "Ohne"} Zurücklegen: ${guenst}/${folgen} = ${z}/${ne}.`,
          html: `<p>${mit ? "Mit" : "Ohne"} Zurücklegen: ${guenst} günstige von ${folgen} Folgen = ${z}/${ne}.</p>
            <p><b>Sonderfall:</b> Mit Zurücklegen bleibt der Anteil gleich (unabhängige Züge); ohne
            Zurücklegen ändern sich die Chancen (abhängige Züge) — Technik 60.</p>`,
          schritte: [
            { text: `${story} Alle Folgen zählen: ${mit ? `${m} × ${m} = ${folgen}` : `${m} × ${m - 1} = ${folgen}`}.` },
            { text: zieler === "verschieden"
              ? `Günstige: ${r} × ${b} = ${r * b}, auch umgekehrt: 2 × ${r * b} = ${guenst}.`
              : `Günstige: ${mit ? `${x} × ${x} = ${guenst}` : `${x} × ${x - 1} = ${guenst}`}.` },
            { text: `${guenst} / ${folgen}${ggt > 1 ? ` = ${z} / ${ne}` : ""}.` },
            { text: `Ergebnis: ${z}/${ne}` },
          ],
        };
      },
      html: `<p>Mit Zurücklegen: m × m Folgen; ohne: m × (m − 1). Günstige zählen, Bruch kürzen.</p>
        <p><b>Beispiel:</b> 3 rote, 2 blaue, beide rot: mit 9/25 — ohne 6/20 = 3/10.</p>
        <p><b>Sonderfall:</b> Ohne Zurücklegen sind die Züge abhängig — die zweite Chance verschiebt sich.</p>`,
    },
  ],
});

/* Pascal-Zeile r: Einträge C(r, 0) … C(r, r) über die Rekursion
   „Summe der beiden darüber“. */
function pascalZeile(r) {
  let zeile = [1];
  for (let i = 1; i <= r; i++) {
    const next = [1];
    for (let j = 1; j < i; j++) next.push(zeile[j - 1] + zeile[j]);
    next.push(1);
    zeile = next;
  }
  return zeile;
}

