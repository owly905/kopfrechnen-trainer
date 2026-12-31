"use strict";

/* Lernpfad für Modus 2 (Krypto): 13 Stationen, direkte Voraussetzungen,
   Freischaltung, adaptive Stufen, Lernkarten, Einstufungstests.

   Regeln:
   - "Beherrscht": mindestens 5 Aufgaben und Beherrschungswert >= 75 %.
   - "Geschafft": einmal beherrscht (nach jeder Antwort geprüft) oder
     eingestuft — bleibt dauerhaft. Geschafft zählt für Stationen,
     Voraussetzungen, Stufen-Sperren, Lexikon-Hinweise und die
     Neue-Technik-Grenze; der aktuelle Wert bleibt maßgeblich für
     Fortschrittsanzeige und Wiederholungs-Auswahl.
   - Stationen: Station 1 ist offen; Station n öffnet, wenn Station n-1
     offen ist und dort mindestens 80 % der Techniken geschafft sind.
     Einmal offen bleibt offen (gespeichert).
   - Eine Technik ist frei, wenn ihre Station offen ist und alle
     Voraussetzungen geschafft sind. Einmal frei bleibt frei (dauerhaft
     gespeichert), auch wenn der Wert später sinkt. Schon geübte
     Techniken und im Einstufungstest erkannte bleiben frei. "Freies
     Üben" schaltet alles frei; unbekannte Nummern (spätere Etappen,
     z. B. 221+) werden nie gesperrt.
   - Runden: höchstens 2 neue Techniken, aber nur solange weniger als 6
     geübte Techniken noch nie geschafft sind (Ausnahme: die Runde wird
     sonst nicht voll, z. B. am Anfang). Reicht die Wiederholung nicht,
     wird zuerst mit eingestuften, nie geübten Techniken aufgefüllt (je
     höchstens 2×), erst danach mit neuen. Etwa ein Viertel jeder Runde
     wiederholt beherrschte Techniken, am längsten nicht dran
     zuerst; Rotation über einen gespeicherten Runden-Zähler (letzte
     kennt nur den Tag).
   - Stufen mancher Techniken brauchen späteres Material (z. B. braucht
     Technik 2 auf "schwer" Kommazahlen aus Station 5) — solche Stufen
     bleiben gesperrt, bis die nötige Technik beherrscht ist.
   - Reine Theorie (158, 162, 200) sperrt nichts und steht in keiner Station;
     sie bleibt im Lexikon lesbar. Unbekannte Nummern (spätere Etappen,
     z. B. 221+) sind nie gesperrt. */

/* ---------- Stationen (Reihenfolge innerhalb: leicht nach schwer) ----------
   Abweichungen von der Nummern-Reihenfolge, jeweils damit Voraussetzungen
   zuerst kommen:
   - Station 6: Quadrieren (119–123) und Wurzeln eingrenzen (133) vor 29/124
     (Differenz zweier Quadrate) und vor 88/94/95 (Wurzel-/Faktor-Aufgaben);
     132 (gebrochene Exponenten = Wurzeln) hinter 133.
   - Station 7: 137 (Exponent binär) hinter 164–167 (Binär/Hex-Umwandlungen).
   - Station 10: 64 (natürliche Häufigkeiten) vor 63 (Bayes).
   - Station 11: Ordnungen (151–153) vor 145 (Exponent mod Ordnung);
     148 (phi(p)) vor 146 (Fermat); 147 (Euler) hinter 149/150.
   - Station 12: Bitstring-Übersetzung (194/195) vor 192/193 (F₂-Arithmetik);
     187 (carryless) hinter 193; 190 (Division) hinter 187/192.
   - Station 13: natürliche Reihenfolge 206–220 (Auswertung, Zugehörigkeit,
     Diskriminante, Negation, Addition, Verdopplung, Steigung, P+(−P),
     Vielfache, Zerlegung, Ordnung, Skalar, Punktzahl, Hasse, NAF);
     Queraussetzer 98 (mod), 112 (modulares Inverses), 159 (quadratische
     Reste), 164 (Binärzerlegung). */

const LERNPFAD_STATIONEN = [
  { titel: "Plus und Minus", tech: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14] },
  { titel: "Malnehmen", tech: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 31] },
  { titel: "Teilen, Rest, Teilbarkeit", tech: [33, 34, 35, 36, 37, 38, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85] },
  { titel: "Primfaktoren, ggT, kgV", tech: [86, 87, 89, 90, 91, 92, 93] },
  { titel: "Brüche, Dezimal, Prozent", tech: [10, 32, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57] },
  { titel: "Quadrate, Potenzen, Wurzeln", tech: [119, 120, 121, 122, 123, 133, 29, 124, 88, 94, 95, 125, 126, 127, 128, 129, 130, 131, 132, 134, 135, 136, 138, 139, 140] },
  { titel: "Binär und Hex", tech: [164, 165, 166, 167, 137, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186] },
  { titel: "Modulo", tech: [96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 191] },
  { titel: "Inverse und Kongruenzen", tech: [111, 112, 113, 114, 115, 116, 117, 118] },
  { titel: "Wahrscheinlichkeit", tech: [58, 59, 60, 61, 62, 64, 63, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74] },
  { titel: "Potenzen modulo, Gruppen", tech: [141, 142, 143, 144, 151, 152, 153, 145, 148, 146, 149, 150, 147, 154, 155, 156, 157, 159, 160, 161, 163] },
  { titel: "Polynome und Körper", tech: [188, 189, 194, 195, 192, 193, 187, 190, 196, 197, 198, 199, 201, 202, 203, 204, 205] },
  { titel: "Elliptische Kurven", tech: [206, 207, 208, 209, 212, 210, 211, 213, 214, 215, 216, 217, 218, 219, 220] },
  { titel: "Kombinatorik", tech: [221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238] },
  { titel: "Sicherheitsparameter", tech: [239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258] },
  { titel: "Algebraische Vereinfachung", tech: [259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282] },
];

/* Direkte Voraussetzungen pro Technik (meist 0–3), immer aus derselben
   oder einer früheren Position des Lernpfads. Theorie-Nummern (158, 162,
   200) tauchen nie auf. */
const LERNPFAD_VORAUS = {
  /* Station 1 */
  1: [], 2: [1], 3: [], 4: [], 5: [], 6: [5], 7: [5], 8: [4], 9: [8],
  11: [2], 12: [], 13: [1], 14: [3, 4],
  /* Station 2 */
  15: [], 16: [15], 17: [], 18: [17], 19: [18], 20: [16], 21: [15], 22: [19],
  23: [18], 24: [18], 25: [20], 26: [23], 27: [], 28: [15, 16], 30: [28], 31: [18],
  /* Station 3 */
  33: [], 34: [27, 33], 35: [19], 36: [23, 35], 37: [18], 38: [33],
  75: [], 76: [], 77: [75], 78: [75], 79: [75, 76], 80: [76], 81: [77],
  82: [76], 83: [76], 84: [80], 85: [78],
  /* Station 4 */
  86: [75, 76, 78], 87: [37, 86], 89: [86], 90: [86, 89], 91: [86],
  92: [91], 93: [91],
  /* Station 5 */
  10: [5], 32: [10, 15], 39: [34, 10], 40: [10], 41: [40], 42: [41],
  43: [86], 44: [91], 45: [43], 46: [92], 47: [45], 48: [45], 49: [41],
  50: [43, 49], 51: [49], 52: [42], 53: [10], 54: [53], 55: [54],
  56: [53, 54], 57: [54],
  /* Station 6 */
  29: [119, 121], 88: [86, 133], 94: [88, 124], 95: [94], 119: [], 120: [119],
  121: [120], 122: [121], 123: [121], 124: [29, 123], 125: [], 126: [],
  127: [], 128: [119], 129: [128], 130: [128], 131: [129, 40], 132: [131, 133],
  133: [119], 134: [133, 10], 135: [86, 133], 136: [121], 138: [130],
  139: [126], 140: [139, 10],
  /* Station 7 */
  137: [126, 164], 164: [38], 165: [126], 166: [165], 167: [38, 166],
  168: [165, 166], 169: [168], 170: [164, 165], 171: [170], 172: [165],
  173: [172], 174: [173], 175: [172], 176: [126, 165], 177: [176], 178: [176],
  179: [165], 180: [172, 179], 181: [179], 182: [172], 183: [173],
  184: [175], 185: [184], 186: [165], 187: [193],
  /* Station 8 */
  96: [38], 97: [96], 98: [12, 96], 99: [98], 100: [96], 101: [98, 100],
  102: [100], 103: [102], 104: [103], 105: [100], 106: [101, 105],
  107: [96, 127], 108: [107, 164], 109: [105, 107], 110: [99], 191: [104],
  /* Station 9 */
  111: [102], 112: [111], 113: [91, 112], 114: [111], 115: [114],
  116: [91, 115], 117: [116], 118: [117],
  /* Station 10 */
  58: [53], 59: [54], 60: [32], 61: [10], 62: [60], 63: [62, 64], 64: [54],
  65: [43], 66: [45], 67: [66], 68: [61], 69: [32], 70: [69], 71: [67, 10],
  72: [71, 126], 73: [54], 74: [62],
  /* Station 11 */
  141: [104, 136, 137], 142: [141], 143: [141], 144: [98], 145: [152],
  146: [145, 148], 147: [145, 150], 148: [151], 149: [148], 150: [148],
  151: [93, 143], 152: [151], 153: [151, 152], 154: [86, 152], 155: [154, 147],
  156: [91, 152], 157: [152], 159: [142], 160: [99, 159], 161: [146, 159],
  163: [159],
  /* Station 12 */
  188: [15], 189: [188], 190: [187, 192], 192: [172, 194], 193: [172, 189],
  194: [164], 195: [194], 196: [190, 193], 197: [193], 198: [88, 196],
  199: [91, 190], 201: [102], 202: [193, 201], 203: [176, 196],
  204: [202, 128], 205: [146, 197, 202],
  /* Station 13 — SN2: 212 (modulare Steigung) vor 210/211; 210/211
     nutzen die Steigung, deshalb hängen sie an 212. */
  206: [98], 207: [206], 208: [206], 209: [207],
  212: [112, 207], 210: [209, 212], 211: [212], 213: [209, 210],
  214: [164, 210, 211], 215: [214], 216: [214], 217: [216],
  218: [159, 206], 219: [218], 220: [215],
  /* Station 14 — 237/238 holen die Wahrscheinlichkeits-Seite auch aus
     Station 10: 60 (multiplizieren), 62 (Gegenwahrscheinlichkeit), 58. */
  221: [], 222: [], 223: [221], 224: [223], 225: [223],
  226: [221], 227: [225, 224], 228: [227], 229: [228], 230: [228],
  231: [228], 232: [226], 233: [222], 234: [],
  235: [232], 236: [34, 15],
  237: [60, 62, 228], 238: [58, 60, 227],
  /* Station 15 — Größenordnungen hängen an den Zweier-/Zehnerpotenzen
     (126/127, Station 6), die Ketten bauen aufeinander auf. */
  239: [126], 240: [239], 241: [126, 240], 242: [126],
  243: [242], 244: [243], 245: [244], 246: [244],
  247: [126], 248: [126], 249: [244], 250: [249],
  251: [126], 252: [251], 253: [251, 252], 254: [127],
  /* 255-258: Wachstums-Vergleiche an 239 (2^10 ≈ 10^3) und den
     Union-Bound/Wurzel/log₂-Techniken der Station selbst. */
  255: [239], 256: [255, 126], 257: [246, 248, 249], 258: [246, 245],
  /* Station 16 — Algebra: Ausklammern am Distributivgesetz (15), binomische
     Formeln an den Quadratzahlen (119/120), Exponenten-Regeln an den
     Potenz-Techniken (128/129/130) und der Gruppenordnung (145/151),
     modulares Kürzen am Divisionsrest und ggT (96/91), modulare Systeme
     an Lineare Kongruenzen (115), Teleskop an Brüche und Kürzen (40/44). */
  259: [15], 260: [259], 261: [119, 120], 262: [2, 33],
  263: [96, 91], 264: [128, 151], 265: [129, 145], 266: [130, 145],
  267: [111, 145], 268: [128, 264], 269: [15, 126], 270: [262, 15],
  271: [115, 270], 272: [34, 236], 273: [272, 236], 274: [15],
  275: [274], 276: [275, 112], 277: [270], 278: [15],
  279: [128, 266], 280: [40, 44], 281: [1, 2], 282: [1, 16],
};

/* Stufen-Sperren: Technik -> Stufe -> nötige Techniken (beherrscht).
   2/35/36 fragen auf "schwer" Kommazahlen ab, die erst mit Technik 10
   (Station 5) dran sind; bis dahin bleiben sie in den mittleren Stufen
   (Feinstufe 6 = normaler Bereich, T2). */
const LERNPFAD_STUFE_BRAUCHT = {
  2: { 7: [10], 8: [10], 9: [10] },
  35: { 7: [10], 8: [10], 9: [10] },
  36: { 7: [10], 8: [10], 9: [10] },
};

/* ---------- Technik-Register aus den geladenen Kategorien ---------- */

const LP_TECHNIKEN = {};
KRYPTO_KATS.forEach((kat) => {
  kat.techniken.forEach((t) => {
    if (!t.gen) return;
    LP_TECHNIKEN[t.nr] = {
      nr: t.nr, titel: t.titel, prio: t.prio, gen: t.gen, html: t.html,
      /* TN3: einstieg() mitkopieren — ziehe() zieht auf Stufe 1 daraus,
         wenn die Technik einen eigenen Einstiegs-Generator hat. */
      einstieg: t.einstieg,
      kat: kat.id, key: `${kat.id}:${t.nr}`,
    };
  });
});

/* Globale Lernpfad-Reihenfolge = Stationen flach, nur existierende Techniken */
const LP_REIHENFOLGE = [];
LERNPFAD_STATIONEN.forEach((st) => st.tech.forEach((nr) => {
  if (LP_TECHNIKEN[nr]) LP_REIHENFOLGE.push(nr);
}));

/* ---------- Zustand (localStorage) ---------- */

const LERNPFAD = (() => {
  const KEY = "kr.lernpfad";
  let daten = { frei: [], eingestuft: [], karten: [], offen: [], dran: {}, runde: 0, geschafft: [] };

  function normalisieren(roh) {
    const d = { frei: [], eingestuft: [], karten: [], offen: [], dran: {}, runde: 0, geschafft: null };
    if (Array.isArray(roh.frei)) d.frei = roh.frei.map(Number).filter(Number.isInteger);
    if (Array.isArray(roh.eingestuft)) d.eingestuft = roh.eingestuft.map(Number).filter(Number.isInteger);
    if (Array.isArray(roh.karten)) d.karten = roh.karten.map(Number).filter(Number.isInteger);
    if (Array.isArray(roh.offen)) d.offen = roh.offen
      .map(Number)
      .filter((x) => Number.isInteger(x) && x >= 1 && x < LERNPFAD_STATIONEN.length);
    if (roh.dran && typeof roh.dran === "object" && !Array.isArray(roh.dran)) d.dran = roh.dran;
    d.runde = Number(roh.runde) || 0;
    /* geschafft: einmal geschaffte Nummern. Fehlt das Feld (alte
       Bestände), bleibt null — ableiten erledigt bereit()/Import. */
    if (Array.isArray(roh.geschafft)) d.geschafft = roh.geschafft.map(Number).filter(Number.isInteger);
    return d;
  }

  function laden() {
    let roh = {};
    try { roh = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; }
    catch (e) { /* kaputter Speicher: neu anfangen */ }
    daten = normalisieren(roh);
  }
  laden();

  function speichern() {
    localStorage.setItem(KEY, JSON.stringify(daten));
  }

  const freiHat = (nr) => daten.frei.includes(nr);
  const eingestuftHat = (nr) => daten.eingestuft.includes(nr);
  /* istGeschafft: einmal beherrscht gewesen oder eingestuft — dauerhaft */
  const geschafftHat = (nr) => daten.geschafft != null && daten.geschafft.includes(nr);

  function freiAdd(nr) {
    if (!freiHat(nr)) { daten.frei.push(nr); speichern(); }
  }

  /* Alte Bestände ohne geschafft-Feld: einmalig aus dem aktuellen Stand
     ableiten (beherrscht oder eingestuft) und speichern. Nach dem Laden
     aufrufen, sobald die Statistik da ist (app-Start); der Import ruft
     dieselbe Ableitung. */
  function geschafftAbleiten() {
    if (daten.geschafft != null) return;
    daten.geschafft = LP_REIHENFOLGE.filter((nr) => istBeherrscht(nr));
    speichern();
  }

  /* Nach jeder Antwort: war die Technik gerade (wieder) beherrscht ODER
     erfüllt sie die "geschafft"-Regel (mindestens 5 Aufgaben, 75 % und
     Stufe 5 erreicht, T2.6), bleibt sie dauerhaft geschafft — der
     Lernpfad rechnet Freischalten und Bremsen nur mit "geschafft", damit
     niemand hängen bleibt. key schützt vor Nummern aus dem
     Curriculum-Modus. */
  function nachAntwort(nr, key) {
    const t = LP_TECHNIKEN[nr];
    if (!t || (key && t.key !== key)) return;
    if (geschafftHat(nr)) return;
    if (!istBeherrscht(nr) && !STATS.geschafft(t.key, nr)) return;
    if (daten.geschafft == null) daten.geschafft = [];
    daten.geschafft.push(nr);
    speichern();
  }

  function geuebt(nr) {
    const t = LP_TECHNIKEN[nr];
    if (!t) return false;
    const e = STATS.daten.t[t.key];
    return !!(e && e.n > 0);
  }

  /* "Beherrscht" (grün): Einstufungstest bestanden ODER die Statistik
     sagt beherrscht (EMA ab 75 % und eine Aufgabe auf Stufe 7+ richtig,
     T2.6) — die Stufen-Sperre rechnet die höchste erlaubte Stufe mit. */
  function istBeherrscht(nr) {
    if (eingestuftHat(nr)) return true;
    const t = LP_TECHNIKEN[nr];
    if (!t) return false;
    return STATS.beherrscht(t.key, nr);
  }

  /* Stationen: Station 1 offen; Station n öffnet, wenn n-1 offen ist und
     dort mindestens 80 % der Techniken geschafft sind (einmal beherrscht
     genügt dauerhaft). Einmal offen bleibt offen (wird beim ersten
     Öffnen gespeichert). */
  function istStationOffen(idx) {
    if (idx <= 0) return true;
    if (!LERNPFAD_STATIONEN[idx]) return false;
    if (daten.offen.includes(idx)) return true;
    if (!istStationOffen(idx - 1)) return false;
    const vorherige = LERNPFAD_STATIONEN[idx - 1];
    const geschafft = vorherige.tech.filter(geschafftHat).length;
    if (geschafft >= 0.8 * vorherige.tech.length) {
      daten.offen.push(idx);
      speichern();
      return true;
    }
    return false;
  }

  /* Frei: Station offen UND Voraussetzungen geschafft. Einmal frei
     bleibt frei (persistiert); schon geübte Techniken zählen sofort als
     frei (auch alte Statistik). */
  function istFrei(nr) {
    if (EINST.freiesUeben) return true;
    const t = LP_TECHNIKEN[nr];
    if (!t) return true;   /* unbekannte Nummer (spätere Etappen): nicht sperren */
    if (freiHat(nr)) return true;
    if (geuebt(nr)) { freiAdd(nr); return true; }
    const stat = stationVonNr(nr);
    if (stat >= 0 && !istStationOffen(stat)) return false;
    const vor = LERNPFAD_VORAUS[nr] || [];
    if (vor.every((v) => geschafftHat(v))) { freiAdd(nr); return true; }
    return false;
  }

  /* Warum ist eine Technik gesperrt? `{station, vor}` — station = Index
     der noch geschlossenen Station (oder null), vor = direkte
     Voraussetzungen, die noch nicht geschafft sind. */
  function fehlt(nr) {
    const stat = stationVonNr(nr);
    return {
      station: stat >= 0 && !istStationOffen(stat) ? stat : null,
      vor: (LERNPFAD_VORAUS[nr] || [])
        .filter((v) => !geschafftHat(v))
        .map((v) => ({ nr: v, titel: (LP_TECHNIKEN[v] || {}).titel || `Technik ${v}` })),
    };
  }

  /* Stufen-Sperre: höchste erlaubte Stufe <= gewünschte Stufe (Feinstufen 1–9, T1) */
  function stufeFuer(nr, stufe) {
    for (let s = Math.min(9, Math.max(1, stufe)); s >= 1; s--) {
      const braucht = (LERNPFAD_STUFE_BRAUCHT[nr] || {})[s];
      if (!braucht || braucht.every((v) => geschafftHat(v))) return s;
    }
    return 1;
  }

  function stationVonNr(nr) {
    for (let i = 0; i < LERNPFAD_STATIONEN.length; i++) {
      if (LERNPFAD_STATIONEN[i].tech.includes(nr)) return i;
    }
    return -1;
  }

  /* Aktuelle Station = Station der ersten nicht beherrschten Technik */
  function aktuelleStation() {
    for (let i = 0; i < LERNPFAD_STATIONEN.length; i++) {
      if (LERNPFAD_STATIONEN[i].tech.some((nr) => !istBeherrscht(nr))) return i;
    }
    return LERNPFAD_STATIONEN.length - 1;
  }

  function stationDaten() {
    return LERNPFAD_STATIONEN.map((st, i) => ({
      idx: i, titel: st.titel, tech: st.tech,
      beherrscht: st.tech.filter(istBeherrscht).length,
      gesamt: st.tech.length,
    }));
  }

  /* Nächste noch nie geübte freie Technik (für die Startseite) */
  function naechsteNeue() {
    const nr = LP_REIHENFOLGE.find((n) => istFrei(n) && !geuebt(n) && !eingestuftHat(n));
    return nr == null ? null : { nr, titel: LP_TECHNIKEN[nr].titel };
  }

  /* ---------- Runden: höchstens 2 neue Techniken, Rest Wiederholung ---------- */

  function pick(nr, istNeu, grund) {
    const t = LP_TECHNIKEN[nr];
    const stat = stationVonNr(nr);
    /* T2.4: mehr als 14 Tage nicht geübt → nächste Aufgabe eine Stufe
       leichter (die gespeicherte Stufe ändert sich nicht) */
    const roh = STATS.stufe(t.key);
    const pause = (STATS.tageSeit(t.key) || 0) > SCHWIERIGKEIT.WERTE.tageAbstieg;
    return {
      nr, key: t.key, gen: t.gen, titel: `Technik ${nr} · ${t.titel}`,
      prio: t.prio, kat: t.kat,
      katTitel: stat >= 0 ? `Station ${stat + 1}: ${LERNPFAD_STATIONEN[stat].titel}` : "",
      stufe: stufeFuer(nr, Math.max(1, roh - (pause ? 1 : 0))),
      lerneKarte: istNeu && !karteGesehen(nr),
      lernkarteHtml: t.html,
      /* Auswahlgrund (für Tests/Fehlersuche): "neu" = geplante neue
         Technik, "neu-auffuellen" = Auffüll-Ausnahme, "wiederholung" =
         ungeübte Wiederholung, "festigung" = beherrschte Wiederholung,
         "auffuellen" = eingestufte, nie geübte Auffüllung */
      grund: grund || "",
    };
  }

  /* Runden-Zähler + "zuletzt dran" pro Technik: letzte kennt nur den
     Tag — die Wiederholungs-Rotation braucht einen feineren Zähler, damit
     auch Techniken desselben Tages abwechseln. */
  const dranVon = (nr) => Number(daten.dran[nr]) || 0;

  function poolSortiert() {
    const klRang = { schwach: 0, ok: 1, sicher: 2, neu: 1 };
    return LP_REIHENFOLGE.filter((nr) => istFrei(nr) && geuebt(nr))
      .sort((a, b) => {
        const ba = istBeherrscht(a) ? 1 : 0, bb = istBeherrscht(b) ? 1 : 0;
        if (ba !== bb) return ba - bb;                       /* unbeherrscht zuerst */
        const ta = LP_TECHNIKEN[a].key, tb = LP_TECHNIKEN[b].key;
        const ka = klRang[STATS.klassifikation(ta)], kb = klRang[STATS.klassifikation(tb)];
        if (ka !== kb) return ka - kb;                        /* schwache zuerst */
        const da = (STATS.daten.t[ta] || {}).letzte || "";
        const db = (STATS.daten.t[tb] || {}).letzte || "";
        if (da !== db) return da < db ? -1 : 1;               /* lange nicht geübt zuerst */
        /* T2: am selben Tag ist „letzte" gleich — dann zählt der feinere
           Runden-Zähler, sonst rotiert der Pool nicht (alles bliebe in
           Dokumentordnung und nur die ersten Techniken würden geübt). */
        return dranVon(a) - dranVon(b) || a - b;
      });
  }

  /* Viertel der Runde: beherrschte Wiederholung, am längsten nicht dran
     zuerst (Zähler, dann Tagesdatum, dann Nummer — stabil). Alle 3. Runde
     rückt eine nur eingestufte, nie geübte Technik in den ersten Platz,
     damit auch sie gelegentlich wiederholt wird. */
  function rotieren(liste) {
    return liste.slice().sort((a, b) => {
      const da = dranVon(a), db = dranVon(b);
      if (da !== db) return da - db;
      const la = (STATS.daten.t[LP_TECHNIKEN[a].key] || {}).letzte || "";
      const lb = (STATS.daten.t[LP_TECHNIKEN[b].key] || {}).letzte || "";
      if (la !== lb) return la < lb ? -1 : 1;
      return a - b;
    });
  }

  function runde(anzahl) {
    daten.runde = (daten.runde || 0) + 1;
    const dranSet = (nr) => { daten.dran[nr] = daten.runde; };

    const picks = [];
    const genutzt = new Map();   /* nr -> Aufgaben in dieser Runde (max. 2) */
    const queue = LP_REIHENFOLGE.filter((nr) => istFrei(nr) && !geuebt(nr) && !eingestuftHat(nr));
    let qi = 0;

    /* Neues bremsen: neue Techniken nur, solange weniger als 6 geübte
       Techniken noch nie geschafft sind (einmal beherrscht genügt —
       später Schwache blocken nicht mehr). Die Runde wird sonst durch
       Wiederholung voll gemacht — Auffüll-Ausnahme unten. */
    const offen = LP_REIHENFOLGE.filter((nr) => istFrei(nr) && geuebt(nr) && !geschafftHat(nr)).length;
    const addNeu = (auffuellen) => {
      if (picks.length > anzahl - 2) return false;   /* Paar muss noch passen */
      const nr = queue[qi++];
      if (nr == null) return false;
      genutzt.set(nr, 2);
      dranSet(nr);
      picks.push(pick(nr, true, auffuellen ? "neu-auffuellen" : "neu"),
        pick(nr, true, auffuellen ? "neu-auffuellen" : "neu"));
      return true;
    };

    /* bis zu 2 neue Techniken (je 2 Aufgaben mit Lernkarte) */
    if (offen < 6) { addNeu(false); addNeu(false); }

    /* Viertel der Runde: beherrschte Wiederholung (am längsten nicht dran) */
    const viertel = Math.round(anzahl / 4);
    const beh = rotieren(LP_REIHENFOLGE.filter((nr) => geuebt(nr) && istBeherrscht(nr)));
    const eing = rotieren(LP_REIHENFOLGE.filter((nr) => !geuebt(nr) && eingestuftHat(nr)));
    let bi = 0, ei = 0;
    for (let i = 0; i < viertel; i++) {
      const nr = (daten.runde % 3 === 0 && i === 0 && ei < eing.length) ? eing[ei++]
        : bi < beh.length ? beh[bi++]
        : ei < eing.length ? eing[ei++]
        : null;
      if (nr == null) break;
      genutzt.set(nr, (genutzt.get(nr) || 0) + 1);
      dranSet(nr);
      picks.push(pick(nr, false, "festigung"));
    }

    /* Rest: Wiederholung aus dem Pool (jede Technik höchstens 2× pro Runde).
       Reicht der Pool nicht (z. B. nach kompletter Einstufung einer
       Station), zuerst mit eingestuften, nie geübten Techniken auffüllen
       (jede höchstens 2× je Runde), erst danach mit neuen. */
    const pool = poolSortiert();
    while (picks.length < anzahl) {
      let gesetzt = false;
      for (let i = 0; i < pool.length && picks.length < anzahl; i++) {
        const nr = pool[i];
        if ((genutzt.get(nr) || 0) < 2) {
          genutzt.set(nr, (genutzt.get(nr) || 0) + 1);
          dranSet(nr);
          picks.push(pick(nr, false, "wiederholung"));
          gesetzt = true;
        }
      }
      if (!gesetzt) {
        for (const nr of eing) {
          if (picks.length >= anzahl) break;
          if ((genutzt.get(nr) || 0) >= 2) continue;
          genutzt.set(nr, (genutzt.get(nr) || 0) + 1);
          dranSet(nr);
          picks.push(pick(nr, false, "auffuellen"));
          gesetzt = true;
        }
      }
      if (!gesetzt) {
        gesetzt = addNeu(true);
        if (!gesetzt) {
          /* Letzte Stufe (T2): Pool ausgeschöpft, nichts Ungestuftes und
             keine neue Technik — dann darf der Pool die 2-pro-Runde-Grenze
             überschreiten, damit die Runde nicht halb leer bleibt (frühe
             Runden mit Länge 12: Station 1 ist kleiner als die Runde und
             der Rest wartet noch auf geschafft-Voraussetzungen). */
          for (const nr of pool) {
            if (picks.length >= anzahl) break;
            genutzt.set(nr, (genutzt.get(nr) || 0) + 1);
            dranSet(nr);
            picks.push(pick(nr, false, "wiederholung"));
            gesetzt = true;
          }
        }
      }
      if (!gesetzt) break;
    }
    speichern();
    return picks;
  }

  /* ---------- Einstufungstest ("Kann ich schon?") pro Station ---------- */

  /* Einstufung: je nicht beherrschter Technik eine Aufgabe — bei Ja/Nein-
     Techniken drei, weil eine einzige Ja/Nein-Antwahl zu zufällig wäre
     (alle drei müssen richtig sein). Das Format wird an der erzeugten
     Aufgabe erkannt; mischt eine Technik Formate, gilt die strengere
     Regel (deshalb bis zu 3 Aufgaben ziehen und auf "bool" prüfen).
     Die Aufgaben werden hier erzeugt und im Pick mitgeliefert. */
  function einstufung(idx) {
    const st = LERNPFAD_STATIONEN[idx];
    if (!st) return [];
    const aus = [];
    st.tech.filter((nr) => !istBeherrscht(nr)).forEach((nr) => {
      const t = LP_TECHNIKEN[nr];
      if (!t) return;
      /* T2.10: Einstufungstest auf Stufe 5 (mittlere Stufe) */
      const stufe = stufeFuer(nr, 5);
      const tasks = [];
      const vermeide = [];
      for (let i = 0; i < 9 && tasks.length < 3; i++) {
        try {
          const task = SCHWIERIGKEIT.ziehe(t.gen, stufe, nr, vermeide);
          if (task && task.frage) {
            tasks.push(task);
            vermeide.push(String(task.frage));
          }
        } catch (e) { /* Generator-Ausfall: weniger Aufgaben für diese Technik */ }
      }
      if (!tasks.length) return;   /* Generator kaputt: Technik fällt aus */
      const bool = tasks.some((x) => x.format === "bool");
      tasks.slice(0, bool ? 3 : 1).forEach((task) =>
        aus.push(Object.assign(pick(nr, false), {
          stufe, katTitel: `Einstufung · Station ${idx + 1}`, aufgabe: task,
        })));
    });
    return aus;
  }

  /* Im Test richtig gelöst -> gilt als beherrscht, bleibt frei und ist
     dauerhaft geschafft */
  function einstufen(nrs) {
    let neu = false;
    nrs.forEach((nr) => {
      if (!eingestuftHat(nr)) { daten.eingestuft.push(nr); neu = true; }
      if (!freiHat(nr)) { daten.frei.push(nr); neu = true; }
      if (LP_TECHNIKEN[nr] && !geschafftHat(nr)) {
        if (daten.geschafft == null) daten.geschafft = [];
        daten.geschafft.push(nr);
        neu = true;
      }
    });
    if (neu) speichern();
  }

  /* ---------- Lernkarten ---------- */

  const karteGesehen = (nr) => daten.karten.includes(nr);
  function karteGemerkt(nr) {
    if (!karteGesehen(nr)) { daten.karten.push(nr); speichern(); }
  }

  function zuruecksetzen() {
    daten = { frei: [], eingestuft: [], karten: [], offen: [], dran: {}, runde: 0, geschafft: [] };
    localStorage.removeItem(KEY);
  }

  /* Export/Import (Teil des Statistik-Exports): Zustand inkl. offener
     Stationen, Wiederholungs-Zähler und geschafft-Liste mitnehmen.
     Alte Importe ohne geschafft-Feld: aus dem (bereits importierten)
     Statistikstand ableiten. */
  function exportieren() { return JSON.parse(JSON.stringify(daten)); }
  function importieren(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return;
    daten = normalisieren(obj);
    geschafftAbleiten();
    speichern();
  }

  return {
    istFrei, istBeherrscht, istGeschafft: geschafftHat, fehlt, stufeFuer, istStationOffen,
    stationVonNr, aktuelleStation, stationDaten, naechsteNeue,
    runde, einstufung, einstufen, bereit: geschafftAbleiten, nachAntwort,
    karteGesehen, karteGemerkt, zuruecksetzen,
    exportieren, importieren,
  };
})();
