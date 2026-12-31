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
              `Ein Kasten hat ${f[0]} rote und ${f[1]} grüne Schalter — wie viele Stellungen, wenn beide unabhängig sind?`,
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
        const laengen = stufe === 2 ? wahle([[2, 3], [2, 4]])
          : a >= 10 ? wahle([[3, 4], [2, 4]]) : wahle([[3, 4], [2, 4], [4, 5]]);
        const werte = laengen.map((k) => Math.pow(a, k));
        const s = werte[0] + werte[1];
        const ketten = laengen.map((k, i) => {
          const eq = [`${a} × ${a} = ${Math.pow(a, 2)}`];
          let p = Math.pow(a, 2);
          for (let q = 3; q <= k; q++) { eq.push(`${p} × ${a} = ${p * a}`); p *= a; }
          return `Länge ${k}: ${eq.join(", ")} — ${werte[i]}`;
        });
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
            { text: `${ketten[0]}.` },
            { text: `${ketten[1]}.` },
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
        const schritte = [
          { text: `${story} — ${n}! = ${n} × … × ${k + 1} × ${k}!; ${k}! kürzt sich weg, übrig: ${ubrig.join(" × ")}.` },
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
        const n = stufe <= 1 ? wahle([4, 5]) : stufe === 2 ? wahle([6, 7]) : 7;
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
            ? [[7, 2], [8, 2], [9, 2], [8, 3], [9, 3], [10, 2], [10, 3], [7, 3]]
            : [[10, 3], [11, 3], [12, 3], [10, 2], [11, 2], [12, 2]];
        const [n, k] = wahle(pool);
        const faktoren = [];
        for (let i = n; i > n - k; i--) faktoren.push(i);
        const ku = cKuerzen(faktoren);
        const eq = facKette(ku.liste);
        const story = stufe <= 1
          ? wahle([
              `Wie viele ${k}-er Teams aus ${n} Personen (Reihenfolge egal, niemand doppelt)?`,
              `Aus ${n} Karten werden ${k} aufgedeckt — wie viele Blätter (Reihenfolge egal)?`,
              `Ein Protokoll wählt ${k} von ${n} Prüfwerten aus (Reihenfolge egal) — wie viele Auswahlen?`,
              `Von ${n} Schlüsseln werden ${k} nachgeschnitten — wie viele Schlüsselbünde (Reihenfolge egal)?`,
              `${k} von ${n} Materialproben gehen ins Labor — wie viele Probenbündel (Reihenfolge egal)?`,
            ])
          : wahle([
              `Wie viele ${k}-er Teams aus ${n} Personen (Reihenfolge egal, niemand doppelt)?`,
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
          `Wie viele ${k}-er Gruppen aus ${n} Teilnehmern (Reihenfolge egal)?`,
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
  ],
});
