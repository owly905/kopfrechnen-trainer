"use strict";

/* Kernprüfung für den Kopfrechnen-Trainer (Befund F).
   Muss NACH app.js UND NACH test-nachrechner.js geladen werden, denn es
   werden die ECHTEN App-Teile benutzt: bewerte(), state, LAYOUTS, TRICKS,
   KRYPTO_KATS.

   Pro Generator und Stufe (1-3) werden ANZAHL Aufgaben erzeugt und geprüft:
   - kein Absturz
   - kein NaN/undefined/null in frage/weg/html/antwort/erwartet
   - die angezeigte Lösung (erwartet aus der echten bewerte) wird von
     bewerte akzeptiert, wenn man sie als Eingabe zurückspielt
   - die Lösung ist mit dem Tastenfeld des Formats tippbar (max. 14 Zeichen)
   - die Antwort ist nicht über alle Aufgaben konstant
   - unabhängige Nachrechnung, wo möglich (NACHRECHNE aus test-nachrechner.js)

   Etappe 2, nur für die Techniken der Stationen 1–3 (1–9, 11–14,
   15–28, 30, 31, 33–38, 75–85) mit schritte-Feld:
   - schritte vorhanden (Pflicht dort, verboten für andere Techniken)
   - kein NaN/undefined/null in den Schritt-Texten
   - nr verweist auf eine Lernpfad-Technik, die nicht SPÄTER im Lernpfad
     steht als die eigene Technik
   - jede Formel in den Texten stimmt (Formel-Leser, N1: rechnet ^, ²/³,
     % von, Brüche mit ×, Punkt vor Strich, log₂, ≡ (mod …) und
     Bitfolgen mit ⊕/AND/OR wirklich nach; Unlesbares zählt er); Stellennamen
     nach Ziffern ("7 Zehner") werden als Stellenwert gelesen
   - der letzte Schritt nennt das Ergebnis so, wie man es eintippt —
     bei Ja/Nein das Wort mit Grund, bei Rest "q R r"
   - Passung zur Technik: 1 füllt die nähere Zahl mit Abstand 1–4,
     2 bleibt positiv, 11 bekommt keinen glatten Subtrahenden
   Geprüft wird NUR das schritte-Feld — weg und html bleiben unangetastet.

   Aufruf: PRUEF.start({ anzahl, ladefehler }) -> Berichtsobjekt
           PRUEF.text(bericht) -> Text zum Drucken/Loggen */

const ERWARTETE_KATS = ["k01", "k02", "k03", "k04", "k05", "k06", "k07", "k08", "k09", "k10"];

const PRUEF = (() => {
  const SCHLIMM = /\bNaN\b|\bundefined\b|\bnull\b/;

  /* ---------- schritte-Prüfung (Liste fertiger Stationen) ---------- */

  /* Stationen 1–3 = Techniken 1–9, 11–14, 15–28, 30, 31, 33–38, 75–85
     (aus dem Lernpfad gelesen, nicht hart codiert; ohne lernpfad.js leer).
     NACHT 30.12.: 0-basierte Liste der FERTIGEN Stationen — jede fertige
     Station kommt dazu, schritte sind dort Pflicht, sonst verboten. */
  const FERTIGE_STATIONEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const SCHRITE_TECH = (() => {
    try {
      const s = new Set();
      FERTIGE_STATIONEN.forEach((i) => LERNPFAD_STATIONEN[i].tech.forEach((n) => s.add(n)));
      return s;
    } catch (e) { return new Set(); }
  })();


  /* Stellennamen nach Ziffern sind Stellenwert-Beschreibungen, keine
     Zahlen: "7 Zehner + 7 Zehner = 14 Zehner" rechnet als "7 + 7 = 14". */
  const STELLWORT = /\s*(Tausendstel|Hundertstel|Zehntel|Tausender|Hunderter|Zehner|Einer)\b/g;

  function normText(s) {
    return String(s).replace(/−/g, "-").replace(/,/g, ".").replace(/\u00a0/g, " ");
  }

  /* ---------- Formel-Leser (N1 30.12.) ----------
     Liest die Formeln, die der Nachtlauf in Worte gekleidet hatte,
     wirklich und rechnet sie nach: ^ und ²/³ (Hochzahlen), % von
     (Prozent), Brüche mit / und × mit Punkt vor Strich (echte
     Präzedenz), Dezimalzahlen vor Satzpunkt, log₂(…), ≡ … (mod …),
     Bitfolgen mit ⊕/AND/OR. 0/1-Ketten gelten nur in Ketten mit
     Bit-Operator als Binärzahlen ("1 + 1 = 10" bleibt der Fehler
     2 ≠ 10). Lesbar und falsch -> fehler. Nicht lesbar (Wörter wie
     in "2 hoch 5 = 32", Kongruenz ohne Modul) -> Zählung in
     unlesbar, statt es falsch zu lesen. Variablen-Gleichungen
     ("k = 5") zählt er als variabel — dort gibt es nichts
     nachzurechnen. Doppelpunkt ist nur Division, wenn direkt davor
     eine Ziffer steht; sonst trennt er Prosa von der Rechnung. */
  const WORT_VERBINDER = new Set(["hoch", "minus", "plus", "mal", "gegen",
    "durch", "geteilt", "ist", "sind", "ergibt", "macht"]);
  const LEITWORT = new Set(["ist", "sind", "ergibt", "macht"]);
  const MATH_SONDER = /[\u2070-\u209f\u00b9\u207b\u221a\u2211\u220f\u2299]/;
  const AUSDR_START = new Set(["z", "(", "-", "log"]);

  function formelKlauseln(text) {
    /* Satzgrenzen: Punkt ohne Ziffer dahinter, Komma, ; ! ? — – */
    const s = String(text);
    const klauseln = [];
    let aktuell = "";
    for (let i = 0; i < s.length; i++) {
      const z = s[i];
      if (z === "." && /\d/.test(s[i + 1] ?? "")) { aktuell += z; continue; }
      if (".;,!?—–".includes(z)) {
        if (aktuell.trim()) klauseln.push(aktuell.trim());
        aktuell = "";
        continue;
      }
      aktuell += z;
    }
    if (aktuell.trim()) klauseln.push(aktuell.trim());
    return klauseln;
  }

  function formelTokens(klausel) {
    const s = klausel;
    const hatBitOp = /⊕|\bAND\b|\bOR\b/.test(s);
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const z = s[i];
      if (/\s/.test(z)) { i++; continue; }
      const a0 = i;
      if (/\d/.test(z) || (z === "." && /\d/.test(s[i + 1] ?? ""))) {
        let j = i;
        while (j < s.length && /\d/.test(s[j])) j++;
        if (s[j] === "." && /\d/.test(s[j + 1] ?? "")) {
          j++;
          while (j < s.length && /\d/.test(s[j])) j++;
        }
        const roh = s.slice(i, j);
        const binr = hatBitOp && /^[01]{2,}$/.test(roh);
        tokens.push({ t: "z", v: binr ? parseInt(roh, 2) : parseFloat(roh), roh, a: a0, b: j });
        i = j;
        continue;
      }
      if (s.startsWith("log₂", i)) { tokens.push({ t: "log", a: a0, b: i + 4 }); i += 4; continue; }
      if (z === "²" || z === "³") { tokens.push({ t: z, a: a0, b: a0 + 1 }); i++; continue; }
      if ("+×·*/÷:^%()=≈≡⊕-".includes(z)) {
        if (z === ":") {
          const vor = s.slice(0, i).replace(/\s+$/, "");
          /* „:" ist Division, wenn eine Ziffer davor steht — ABER nicht,
             wenn diese Ziffer selbst das Ende von „= Zahl" ist: dann ist
             das „:" ein Satzzeichen („Für x = 4: x³ = 64 …", Tester-Fund). */
          if (!/\d$/.test(vor) || /=\s*\d+$/.test(vor)) {
            tokens.push({ t: "x", roh: ":", a: a0, b: a0 + 1 });
            i++;
            continue;
          }
        }
        tokens.push({ t: z, a: a0, b: a0 + 1 });
        i++;
        continue;
      }
      const w = /^[A-Za-zÄÖÜäöüß]+/.exec(s.slice(i));
      if (w) { tokens.push({ t: "w", w: w[0], a: a0, b: a0 + w[0].length }); i += w[0].length; continue; }
      tokens.push({ t: "x", roh: z, a: a0, b: a0 + 1 });
      i++;
    }
    return tokens;
  }
  /* Ausdruck parsern: Punkt vor Strich, ^ rechtsbündig, ²/³/% als
     Nachsatz, log₂, Klammern, ⊕/AND/OR als eigene Bit-Ebene. Wirft
     bei Unlesbarem — der Aufrufer zählt es dann, statt falsch zu
     lesen. */
  function parseAusdruck(tokens, von, bis, modul) {
    let i = von;
    /* Q3: mit modul wird MODULAR ausgewertet (Kongruenzen mit großen
       Potenzen sonst Präzisionsverlust) — ÷/log₂ erzwingen den Rückfall
       auf die gewöhnliche Fließkoma-Lesung (Marker fallBack). Der
       Exponent einer Potenz wird gewöhnlich ausgewertet. */
    let MRunning = modul == null ? null : modul;
    const red = (v) => (MRunning == null ? v : ((v % MRunning) + MRunning) % MRunning);
    const modPow = (b, e) => {
      let r = 1;
      b = ((b % MRunning) + MRunning) % MRunning;
      while (e > 0) {
        if (e % 2 === 1) r = (r * b) % MRunning;
        b = (b * b) % MRunning;
        e = Math.floor(e / 2);
      }
      return r;
    };
    const floatFehler = () => {
      const e = new Error("Rückfall");
      e.fallBack = true;
      return e;
    };
    const unlesbar = (grund) => {
      const rest = tokens.slice(Math.min(i, bis), bis)
        .map((t) => t.roh ?? t.w ?? t.t).join(" ");
      throw new Error(`${grund} — Rest: "${rest.slice(0, 40)}"`);
    };
    const bitEbene = () => {
      let v = ausdruck();
      while (i < bis) {
        const t = tokens[i];
        if (t.t === "⊕") { i++; v = red(v ^ ausdruck()); }
        else if (t.t === "w" && (t.w === "AND" || t.w === "OR")) {
          const und = t.w === "AND";
          i++;
          v = red(und ? (v & ausdruck()) : (v | ausdruck()));
        } else break;
      }
      return v;
    };
    const ausdruck = () => {
      let v = red(term());
      while (i < bis) {
        const t = tokens[i];
        if (t.t === "+") { i++; v = red(v + term()); }
        else if (t.t === "-") { i++; v = red(v - term()); }
        else break;
      }
      return v;
    };
    const term = () => {
      let v = red(potenz());
      while (i < bis) {
        const t = tokens[i];
        if (t.t === "×" || t.t === "·" || t.t === "*") { i++; v = red(v * potenz()); }
        else if (t.t === "/" || t.t === ":" || t.t === "÷") {
          i++;
          const d = potenz();
          if (d === 0) unlesbar("Division durch 0");
          if (MRunning != null) throw floatFehler();
          v /= d;
        } else break;
      }
      return v;
    };
    const potenz = () => {
      const b = basis();
      if (i < bis && tokens[i].t === "^") {
        i++;
        const gemerkt = MRunning;
        MRunning = null;                 /* Exponent gewöhnlich auswerten */
        const e = potenz();
        MRunning = gemerkt;
        if (gemerkt != null) {
          if (!Number.isInteger(e) || e < 0 || e > 1e6) throw floatFehler();
          return modPow(b, e);
        }
        return Math.pow(b, e);
      }
      return b;
    };
    const nachsatz = (v) => {
      for (;;) {
        const t = tokens[i];
        if (t && t.t === "²") { i++; v = red(v * v); continue; }
        if (t && t.t === "³") { i++; v = red(v * v * v); continue; }
        if (t && t.t === "%") {
          if (MRunning != null) throw floatFehler();   /* % ist nicht modular */
          i++;
          if (tokens[i] && tokens[i].t === "w" && tokens[i].w === "von") {
            i++;
            v = (v / 100) * potenz();
          } else v /= 100;
          continue;
        }
        return v;
      }
    };
    const basis = () => {
      const t = tokens[i];
      if (!t) unlesbar("Ausdruck unvollständig");
      if (t.t === "-") { i++; return -basis(); }
      if (t.t === "(") {
        i++;
        const v = bitEbene();
        if (!tokens[i] || tokens[i].t !== ")") unlesbar("Klammer nicht geschlossen");
        i++;
        return nachsatz(v);
      }
      if (t.t === "log") {
        i++;
        let arg;
        if (tokens[i] && tokens[i].t === "(") {
          i++;
          arg = bitEbene();
          if (!tokens[i] || tokens[i].t !== ")") unlesbar("Klammer nicht geschlossen");
          i++;
        } else arg = potenz();
        if (!(arg > 0)) unlesbar(`log₂ von ${arg}`);
        return nachsatz(Math.log2(arg));
      }
      if (t.t === "z") { i++; return nachsatz(t.v); }
      unlesbar(`unerwartet "${t.roh ?? t.w ?? t.t}"`);
    };
    const v = bitEbene();
    if (i !== bis) unlesbar("Ausdruck endet nicht am Rand");
    return v;
  }
  const MOD_WORT = (t) => !!t && t.t === "w" && t.w.toLowerCase() === "mod";
  const AUSDR_ENDE = (t) => t && (t.t === "z" || t.t === "²" || t.t === "³" || t.t === ")");

  /* Schließt die Klammer an closeIdx ein "(mod m)"? */
  function istModKlammer(tokens, closeIdx) {
    let tiefe = 0;
    for (let k = closeIdx; k >= 0; k--) {
      if (tokens[k].t === ")") tiefe++;
      else if (tokens[k].t === "(") {
        tiefe--;
        if (tiefe === 0) return MOD_WORT(tokens[k + 1]) && tokens[k + 2] && tokens[k + 2].t === "z";
      }
    }
    return false;
  }

  function plausibel(t) {
    return t.t === "z" || t.t === "log" || t.t === "-" ||
      "+×·*/÷:^%²³()⊕".includes(t.t) ||
      (t.t === "w" && (t.w === "AND" || t.w === "OR" || t.w.toLowerCase() === "von"));
  }

  /* Ausdruck links vom Relationszeichen sammeln. stopp != null heißt:
     der Ausdruck ist vermutlich nur ein Teil eines Wort-Satzes
     ("2 hoch 5 = 32") — dann zählt die Gleichung als unlesbar. */
  function walkRueckwaerts(tokens, i) {
    let s = i;
    let stopp = null;
    while (s > 0) {
      const p = tokens[s - 1];
      if (p.t === ")") {
        if (istModKlammer(tokens, s - 1)) break;
        if (!AUSDR_ENDE(tokens[s - 2])) break;
        s--;
        continue;
      }
      if (p.t === "(") {
        if (!tokens[s] || !AUSDR_START.has(tokens[s].t)) break;
        s--;
        continue;
      }
      if (plausibel(p)) { s--; continue; }
      if (p.t === "w") {
        const w = p.w.toLowerCase();
        if (w.length === 1) { stopp = { grund: "variabel", wort: p.w }; break; }
        if (WORT_VERBINDER.has(w)) { stopp = { grund: "verbinder", wort: p.w }; break; }
        break;
      }
      if (p.t === "x") {
        if (MATH_SONDER.test(p.roh)) stopp = { grund: "sonder", wort: p.roh };
        break;
      }
      break;
    }
    return { ab: s, stopp };
  }

  function walkVorwaerts(tokens, i) {
    let e = i + 1;
    let stopp = null;
    while (e < tokens.length) {
      const q = tokens[e];
      if (q.t === "(" && MOD_WORT(tokens[e + 1])) break;
      if (q.t === "(") {
        if (!tokens[e + 1] || !AUSDR_START.has(tokens[e + 1].t)) break;
        e++;
        continue;
      }
      if (q.t === ")") {
        if (!AUSDR_ENDE(tokens[e - 1])) break;
        e++;
        continue;
      }
      if (plausibel(q)) { e++; continue; }
      if (q.t === "w") {
        const w = q.w.toLowerCase();
        if (w.length === 1) { stopp = { grund: "variabel", wort: q.w }; break; }
        /* rechts dürfen "ist/sind/ergibt/macht" als Prosa-Ausleitung
           folgen ("= 361 ist Merkwissen") — die Gleichung ist komplett.
           Rechen-Wörter (hoch, mal, minus …) bleiben verdächtig: sie
           deuten auf eine Wort-Gleichung, die nur teilweise gelesen
           wurde. */
        if (WORT_VERBINDER.has(w) && !LEITWORT.has(w)) {
          stopp = { grund: "verbinder", wort: q.w };
          break;
        }
        break;
      }
      if (q.t === "x") {
        if (MATH_SONDER.test(q.roh)) stopp = { grund: "sonder", wort: q.roh };
        break;
      }
      break;
    }
    return { bis: e, stopp };
  }

  /* Schritt-Text prüfen: End-Nullen + alle =/≈/≡-Gleichungen. */
  /* P1 (AUFTRAG 59): liest der Test einen richtigen Text falsch, wird
     der Test verbessert — die Vierergruppen-Gleichungen von 170/171
     („0001 + 0011 = 0100") las der Leser dezimal (12 ≠ 100). Regel:
     besteht eine Klausel nur aus 0/1-Ziffern, „+ − × · / :" und "=", und
     beginnt mindestens eine Zahl mit 0, wird sie als Binärzahlen-Kette
     gelesen (0001 → 1, 0011 → 3, 0100 → 4). */
  function binUmschreiben(klausel) {
    if (!/[01]/.test(klausel)) return null;
    const zahlen = klausel.match(/\d+/g);
    if (!zahlen || !zahlen.some((z) => /^0[01]+$/.test(z))) return null;
    if (!zahlen.every((z) => /^[01]+$/.test(z))) return null;
    if (/[^\d+\-×*·/:\s=]/.test(klausel)) return null;
    return klausel.replace(/\d+/g, (z) => String(parseInt(z, 2)));
  }

  function formelPruefen(text) {
    const fehler = [];
    const unlesbar = [];
    let variabel = 0;
    const normiert = normText(text).replace(STELLWORT, "");
    /* N1.5: keine End-Nullen ("0,300", "148,40", "10,0") */
    const zahlRe = /\d+\.\d+/g;
    let mz;
    while ((mz = zahlRe.exec(normiert)) !== null) {
      if (/0$/.test(mz[0].split(".")[1])) {
        fehler.push(`End-Null "${mz[0]}" — Zahl so schreiben, wie man sie eintippt (dezi)`);
      }
    }
    for (const kOrig of formelKlauseln(normiert)) {
      const binKlausel = binUmschreiben(kOrig);
      const klausel = binKlausel ?? kOrig;
      const ort = (binKlausel ? kOrig : klausel).slice(0, 60);
      const tokens = formelTokens(klausel);
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t.t !== "=" && t.t !== "≈" && t.t !== "≡") continue;
        const links = walkRueckwaerts(tokens, i);
        const rechts = walkVorwaerts(tokens, i);
        if (links.stopp?.grund === "variabel" || rechts.stopp?.grund === "variabel") { variabel++; continue; }
        if (links.stopp || rechts.stopp) {
          const wort = (links.stopp ?? rechts.stopp).wort;
          unlesbar.push(`Gleichung mit "${wort}" unlesbar — "${ort}"`);
          continue;
        }
        if (links.ab === i) { unlesbar.push(`leere linke Seite — "${ort}"`); continue; }
        if (rechts.bis === i + 1) { unlesbar.push(`leere rechte Seite — "${ort}"`); continue; }
        let wl, wr;
        try { wl = parseAusdruck(tokens, links.ab, i); }
        catch (e) { unlesbar.push(`${e.message} links von "${t.t}" — "${ort}"`); continue; }
        try { wr = parseAusdruck(tokens, i + 1, rechts.bis); }
        catch (e) { unlesbar.push(`${e.message} rechts von "${t.t}" — "${ort}"`); continue; }
        if (t.t === "=") {
          if (Math.abs(wl - wr) > 1e-9) fehler.push(`"${ort}" stimmt nicht (${wl} ≠ ${wr})`);
        } else if (t.t === "≈") {
          if (Math.abs(wl - wr) <= 1e-9) {
            fehler.push(`≈, obwohl exakt gleich (${wl}) — dann "=" — "${ort}"`);
          }
        } else {
          let modul = null;
          if (tokens[rechts.bis]?.t === "(" && MOD_WORT(tokens[rechts.bis + 1]) &&
              tokens[rechts.bis + 2] && tokens[rechts.bis + 2].t === "z" &&
              tokens[rechts.bis + 3] && tokens[rechts.bis + 3].t === ")") {
            modul = tokens[rechts.bis + 2].v;
          } else {
            for (let k = rechts.bis + 1; k + 3 < tokens.length; k++) {
              if (tokens[k].t === "(" && MOD_WORT(tokens[k + 1]) &&
                  tokens[k + 2].t === "z" && tokens[k + 3].t === ")") {
                modul = tokens[k + 2].v;
                break;
              }
            }
          }
          if (modul == null || !(modul > 0)) {
            unlesbar.push(`Kongruenz ohne (mod …) — "${ort}"`);
            continue;
          }
          /* Q3: modulartreu auswerten (große Potenzen); ÷/log2/% zwingen
             BEIDE Seiten auf die gewöhnliche Lesung zurück. */
          let a, b, modularOk = true;
          try {
            a = parseAusdruck(tokens, links.ab, i, modul);
            b = parseAusdruck(tokens, i + 1, rechts.bis, modul);
          } catch (e) {
            if (e && e.fallBack) modularOk = false;
            else throw e;
          }
          if (!modularOk) {
            a = ((wl % modul) + modul) % modul;
            b = ((wr % modul) + modul) % modul;
          }
          if (a !== b) fehler.push(`"${ort}" stimmt nicht (mod ${modul}): ${a} ≢ ${b}`);
        }
      }
    }
    return { fehler, unlesbar, variabel };
  }

  /* ---------- Extraktion für tools/test-stationen.js (N1) ----------
     Dieselben walks wie formelPruefen, aber statt zu prüfen liefert
     sie die "="-Gleichungen mit Roh-Strings (Original-Schreibweise)
     und ausgewerteten Werten. Alles andere (≈/≡, Prosa, Teil-Formeln
     vor Wort-Verbindern) kommt als { art: "prosa", text } in
     Textreihenfolge — Zahlen darin zählen beim Bekannt-Scan als
     "früher im Text", wie es der alte Regex-Scan las. Ist eine Seite
     nur teilweise lesbar (Wort-Gleichung), ist der Roh-String eben-
     falls nur teilweise — Zahl-Regeln überspringen ihn dann. */
  function rohVonBis(klausel, tokens, von, bis) {
    if (!(von < bis) || bis > tokens.length) return "";
    return klausel.slice(tokens[von].a, tokens[bis - 1].b).trim();
  }

  function formelGleichungen(text) {
    const items = [];
    /* Bewusst OHNE STELLWORT-Abzug: die Technik-Musterregeln in
       test-stationen.js sahen Wort-Formen wie "7 Zehner" nie als
       Rechnung — so bleibt ihre Stärke unverändert. */
    const normiert = normText(text);
    for (const klausel of formelKlauseln(normiert)) {
      const tokens = formelTokens(klausel);
      let cursor = 0;
      const prosa = (von, bis) => {
        const t = rohVonBis(klausel, tokens, von, bis);
        if (t) items.push({ art: "prosa", text: t });
      };
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t.t !== "=" && t.t !== "≈" && t.t !== "≡") continue;
        const links = walkRueckwaerts(tokens, i);
        const rechts = walkVorwaerts(tokens, i);
        if (t.t !== "=") {
          /* ≈/≡ prüft formelPruefen; hier zählt nur ihr Prosa-Umfeld. */
          prosa(cursor, rechts.bis);
          cursor = rechts.bis;
          continue;
        }
        /* Der alte Regex verlangte beidseitigen Zahlen-Anfang
           ("-?[\d.]+ … = -?[\d.]+ …"). Beginnt eine Seite mit Operator,
           Klammer oder Wort ("×9 = ×10 minus …", "(12 / 3 = 4), also …"),
           sah er dort keine Gleichung — genauso unsichtbar bleiben:
           der ganze Span läuft als Prosa durch (seine Zahlen zählen
           beim Bekannt-Scan weiter als "früher im Text"). */
        const startetZahl = (von) => {
          const t0 = tokens[von];
          return !!t0 && (t0.t === "z" ||
            (t0.t === "-" && !!tokens[von + 1] && tokens[von + 1].t === "z"));
        };
        if (!startetZahl(links.ab) || !startetZahl(i + 1)) {
          prosa(cursor, rechts.bis);
          cursor = rechts.bis;
          continue;
        }
        prosa(cursor, links.ab);
        let wl = null;
        let wr = null;
        let unlesbar = null;
        try { wl = parseAusdruck(tokens, links.ab, i); }
        catch (e) { unlesbar = e.message; }
        try { wr = parseAusdruck(tokens, i + 1, rechts.bis); }
        catch (e) { unlesbar = unlesbar ?? e.message; }
        items.push({
          art: "gleichung",
          lhs: rohVonBis(klausel, tokens, links.ab, i),
          rhs: rohVonBis(klausel, tokens, i + 1, rechts.bis),
          wl, wr, unlesbar,
        });
        cursor = rechts.bis;
      }
      prosa(cursor, tokens.length);
    }
    return items;
  }

  /* ---------- Selbsttest (N1.2): mindestens 15 richtige und 15 falsche
     Gleichungen der neuen Arten; alle falschen müssen auffallen. ---------- */
  function formelSelbsttest() {
    const richtig = [
      "2^10 = 1024", "12² = 144", "(2^2)^2 = 16", "2^(−4) = 1/16",
      "80² = 6400", "1 % von 800 = 8", "0,5 % von 400 = 2",
      "40/100 × 3/10 = 120/1000", "40/100 = 2/5", "3 × 4 + 5 = 17",
      "39 = 4 × 8 + 7", "1 = 5 × 8 − 39", "7 / 2 = 3,5", "480 : 2 = 240",
      "log₂(8) = 3", "15 ≡ 1 (mod 7)", "8 × 5 ≡ 1 (mod 39)",
      "84 ÷ 7 = 12",
      "10 × 2 = 20 ≡ 6 (mod 7)", "1101 ⊕ 0111 = 1010",
      "1010 AND 0011 = 0010", "1001 OR 0110 = 1111", "33 ⊕ 9 = 40",
      "23,75 ≈ 23,8", "0,1 + 0,035 = 0,135",
      "7 Zehner + 7 Zehner = 14 Zehner", "Ergebnis: 300 + 51 = 351.",
      "Die Antwort ist 33,6.",
    ];
    const falsch = [
      "2^10 = 1025", "12² = 143", "(2^2)^2 = 15", "2^(−4) = 1/8",
      "1 % von 800 = 9", "0,5 % von 400 = 3",
      "40/100 × 3/10 = 120/100", "40/100 = 2/3", "3 × 4 + 5 = 16",
      "3 + 4 × 2 = 14", "39 = 4 × 8 + 6", "7 / 2 = 3,6", "480 : 2 = 241",
      "log₂(8) = 4", "15 ≡ 2 (mod 7)", "8 × 5 ≡ 2 (mod 39)",
      "84 ÷ 7 = 11",
      "1101 ⊕ 0111 = 1011", "1010 AND 0011 = 1010", "1001 OR 0110 = 1001",
      "33 ⊕ 9 = 41", "1 + 1 = 10", "0,1 + 0,04 = 0,135", "5 ≈ 5",
      "Ergebnis 10,0.", "Rest 0,300 genau.", "148,40 bleibt.",
    ];
    const fehler = [];
    let okR = 0;
    let okF = 0;
    richtig.forEach((t) => {
      const r = formelPruefen(t);
      if (r.fehler.length === 0) okR++;
      else fehler.push(`richtig "${t}" — gemeldet: ${r.fehler[0]}`);
    });
    falsch.forEach((t) => {
      const r = formelPruefen(t);
      if (r.fehler.length > 0) okF++;
      else fehler.push(`falsch "${t}" — nicht aufgefallen`);
    });
    if (okR < 15) fehler.push(`nur ${okR} richtige Gleichungen gelesen (mind. 15 verlangt)`);
    if (okF < 15) fehler.push(`nur ${okF} falsche Gleichungen aufgefallen (mind. 15 verlangt)`);
    return { ok: okR, falsch: okF, fehler };
  }

  /* Enthält der Schritt das Ergebnis so, wie man es eintippt? Leerzeichen
     weg ("12 R 5" tippt man als "12R5", "5, 7" als "5,7"); davor und
     dahinter darf keine Ziffer/das Komma stehen ("5" in "105" zählt
     nicht). Für Ja/Nein reicht das Wort selbst mit Grund im Text. */
  function enthaeltErgebnis(letzterNorm, variante) {
    const step = letzterNorm.replace(/\s+/g, "");
    const vz = String(variante).replace(/\s+/g, "");
    if (!vz) return false;
    let i = step.indexOf(vz);
    while (i >= 0) {
      const davor = i === 0 ? "" : step[i - 1];
      const dahinter = i + vz.length >= step.length ? "" : step[i + vz.length];
      if (!/[\d.,]/.test(davor) && !/[\d.,]/.test(dahinter)) return true;
      i = step.indexOf(vz, i + 1);
    }
    return false;
  }

  function textSauber(wert, feld) {
    if (typeof wert !== "string") return `${feld} ist kein String (${typeof wert})`;
    const m = SCHLIMM.exec(wert);
    if (m) return `${feld} enthält "${m[0]}"`;
    return null;
  }

  /* Etappe 3: bild — Schriftrechnung eines Schritts ({ op, a, b, erg }).
     Form prüfen und a op b = erg unabhängig nachrechnen (op wie im Text:
     „−" und "-" gelten als Minus, "×"/"*"/"·" als Mal). N4: optionales
     basis: 2 — die Zeilen werden binär (Vierergruppen von rechts)
     angezeigt; Zahlen müssen dann nichtnegative ganze sein. */
  const BILD_OPS = {
    "+": (x, y) => x + y,
    "-": (x, y) => x - y, "−": (x, y) => x - y,
    "×": (x, y) => x * y, "*": (x, y) => x * y, "·": (x, y) => x * y,
    "/": (x, y) => (y === 0 ? NaN : x / y), ":": (x, y) => (y === 0 ? NaN : x / y), "÷": (x, y) => (y === 0 ? NaN : x / y),
    /* Q4: XOR der Bitketten (basis 2; die Werte sind echte Zahlen) */
    "⊕": (x, y) => x ^ y,
  };
  function pruefeBild(bild, nr) {
    const feld = `Schritt ${nr}: bild`;
    if (!bild || typeof bild !== "object" || Array.isArray(bild)) return `${feld} ist kein Objekt`;
    const { op, a, b, erg, basis } = bild;
    if (basis !== undefined && basis !== 2) return `${feld}: unbekannte basis ${JSON.stringify(basis)}`;
    if (basis === 2 && ![a, b, erg].every((x) => Number.isInteger(x) && x >= 0)) {
      return `${feld}: basis 2 braucht nichtnegative ganze Zahlen`;
    }
    if (typeof op !== "string" || !Object.prototype.hasOwnProperty.call(BILD_OPS, op)) {
      return `${feld}: unbekanntes op ${JSON.stringify(op)}`;
    }
    /* Q4: XOR liest nur als Bitkette sinnvoll */
    if (op === "⊕" && basis !== 2) return `${feld}: ⊕ braucht basis 2`;
    for (const k of ["a", "b", "erg"]) {
      if (!Number.isFinite(bild[k])) return `${feld}: ${k} ist keine Zahl (${JSON.stringify(bild[k])})`;
    }
    const soll = BILD_OPS[op](a, b);
    if (Math.abs(soll - erg) > 1e-9) return `${feld}: ${a} ${op} ${b} = ${soll}, nicht ${erg}`;
    /* P1: die Übertrags-/Leih-Zeile (uebertrag: Bit i = 1 heißt an Stelle
       i kommt ein Übertrag an bzw. wird dort geliehen) rechnerisch nach:
       Schulrechnung simulieren und die ankommenden Überträge vergleichen. */
    if (bild.uebertrag != null) {
      if (basis !== 2) return `${feld}: uebertrag nur bei basis 2`;
      if (op !== "+" && op !== "−" && op !== "-") return `${feld}: uebertrag nur bei + oder −`;
      if (!Number.isInteger(bild.uebertrag) || bild.uebertrag < 0) {
        return `${feld}: uebertrag ist keine nichtnegative ganze Zahl`;
      }
      let c = 0, sollU = 0;
      const st = Math.max(a.toString(2).length, b.toString(2).length, erg.toString(2).length);
      for (let i = 0; i <= st; i++) {
        c = op === "+"
          ? ((((a >> i) & 1) + ((b >> i) & 1) + c) >= 2 ? 1 : 0)
          : ((((a >> i) & 1) - c - ((b >> i) & 1)) < 0 ? 1 : 0);
        if (c && i + 1 <= st) sollU |= (1 << (i + 1));
      }
      if (bild.uebertrag !== sollU) {
        return `${feld}: uebertrag ${bild.uebertrag.toString(2)} stimmt nicht (${sollU.toString(2)})`;
      }
    }
    return null;
  }

  /* Hinweis-Form der Schritt-Helfer: „geliehen", das Leih-Muster
     („reichen nicht für") oder Übertrags-Kette „ — 7 Zehner + 7 Zehner
     = 14 Zehner". Solche Schritte brauchen bild. */
  const HINWEIS_BILD = /geliehen|(reichen|reicht) nicht für| — \d+ (Einer|Zehner|Hunderter|Tausender) \+ \d+ (Einer|Zehner|Hunderter|Tausender) = \d+/;

  function antwortSauber(x) {
    if (x === undefined || x === null) return false;
    if (typeof x === "number") return Number.isFinite(x);
    if (typeof x === "boolean") return true;
    if (typeof x === "string") return !SCHLIMM.test(x);
    if (Array.isArray(x)) return x.every(antwortSauber);
    return false;
  }

  /* Tippbar: Loesung muss sich mit dem Format-Tastenfeld tippen lassen.
     "−" (U+2212) zaehlt als "-", Leerzeichen braucht keine Taste
     (Rest "5 Rest 2" tippt man als "5R2" oder "5Rest2" — TN5: das Wort
     „Rest" zahlt als die R-Taste, genau wie bewerte() es liest; Paar
     "5, 7" als "5,7"). */
  function tippbarProblem(format, erwartet) {
    const layout = LAYOUTS[format];
    if (!layout) return `unbekanntes Format "${format}"`;
    if (format === "bool") {
      return erwartet === "Ja" || erwartet === "Nein"
        ? null
        : `Bool-Lösung "${erwartet}" ist weder "Ja" noch "Nein"`;
    }
    const erlaubt = new Set(layout.filter((t) => t !== "⌫").map((t) => (t === "−" ? "-" : t)));
    const tipp = String(erwartet).replace(/−/g, "-").replace(/ /g, "").replace(/Rest/i, "R");
    if (tipp.length > 14) return `Lösung "${erwartet}" braucht ${tipp.length} Tasten (> 14)`;
    for (const c of tipp) {
      if (!erlaubt.has(c)) return `Zeichen "${c}" fehlt im Tastenfeld von ${format} (Lösung "${erwartet}")`;
    }
    return null;
  }

  /* Passung zur Technik (Teil-1-Punkt 3): die Aufgabe muss die Technik
     wirklich brauchen. Fehlertext oder null. */
  function passtZurTechnik(lpNr, a) {
    const f = normText(a.frage);
    if (lpNr === 1) {
      const m = /^(\d+)\s*\+\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a + b`;
      const dA = (10 - Number(m[1]) % 10) % 10, dB = (10 - Number(m[2]) % 10) % 10;
      if (dA < 1 || dA > 4) return `a endet auf ${Number(m[1]) % 10} — es fehlen ${dA} (nur 1–4 erlaubt)`;
      if (dA > dB) return `a liegt ${dA} vor der runden Zahl, b nur ${dB} — b wäre die zu füllende Zahl`;
    }
    if (lpNr === 2) {
      const m = /^(\d+)\s*-\s*(\d+(?:\.\d+)?)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      const aZ = Number(m[1]), bZ = Number(m[2]);
      const dB = (10 - bZ % 10) % 10;
      if (dB <= 0 || dB > 4) return `b = ${m[2]} liegt ${dB} vor der runden Zahl (nur 0 < Abstand ≤ 4)`;
      if (aZ - bZ <= 0) return `Ergebnis ${aZ - bZ} ≤ 0 — negative Zahlen kommen erst mit Technik 12`;
    }
    if (lpNr === 9) {
      const m = /^(\d+)\s*-\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      if (Number(m[2]) % 10 === 0) return `b = ${m[2]} endet auf 0 — 1000 − 900 braucht kein Zehnerkomplement`;
    }
    if (lpNr === 11) {
      const m = /^(\d+)\s*-\s*(\d+)$/.exec(f);
      if (!m) return `frage "${a.frage}" passt nicht zum Muster a − b`;
      const y = Number(m[2]) % 10;
      if (y < 6) return `b = ${m[2]} endet auf ${y} — mehr als 4 bis zum Zehner, Verschieben um ${10 - y} macht es schwerer`;
    }
    return null;
  }

  /* ---------- P4: erklaerungen.js — drei Ebenen nach Lexikon-Vorlage ----------
     Struktur (Schild, Ebene 1/2/3), tex-Felder mit KaTeX, und ALLE
     Zahlenbeispiele in den Texten: der Formel-Leser liest jede
     Gleichung und formelPruefen rechnet sie nach. */
  function erklPruefen(fehler) {
    const SOLL = [1, 4, 34, 113, 117, 134];
    const BEWEIS_NR = [113, 117, 134];
    const ARTEN = { exakt: 1, naeherung: 1, schranke: 1, "ja-nein": 1, merkswert: 1 };
    if (typeof ERKLAERUNGEN === "undefined") { fehler.push("ERKLAERUNGEN ist nicht geladen"); return 0; }
    const schluessel = Object.keys(ERKLAERUNGEN).map(Number).sort((a, b) => a - b);
    if (schluessel.join(",") !== SOLL.join(",")) {
      fehler.push(`Schlüssel ${schluessel.join(", ")} statt ${SOLL.join(", ")}`);
    }
    let gleichungen = 0;

    const stringSammeln = (x, ort, sammel) => {
      if (typeof x === "string") { sammel.push({ s: x, ort }); return; }
      if (Array.isArray(x)) { x.forEach((y, i) => stringSammeln(y, `${ort}[${i + 1}]`, sammel)); return; }
      if (x && typeof x === "object") {
        for (const k of Object.keys(x)) stringSammeln(x[k], `${ort}.${k}`, sammel);
      }
    };

    for (const nr of SOLL) {
      const e = ERKLAERUNGEN[nr];
      if (!e || typeof e !== "object") { fehler.push(`Eintrag ${nr} fehlt`); continue; }
      if (!ARTEN[e.art]) fehler.push(`Technik ${nr}: unbekannte art "${e.art}"`);
      /* Bild-Bausteine: Zahlenstrahl bei 1/4/134, Kette bei 113 — nur dort Pflicht */
      if ([1, 4, 113, 134].includes(nr) && (typeof e.bildHtml !== "string" || e.bildHtml.length < 10)) {
        fehler.push(`Technik ${nr}: bildHtml fehlt (Bild-Baustein)`);
      }

      const e1 = e.e1;
      if (!e1 || typeof e1 !== "object") fehler.push(`Technik ${nr}: Ebene 1 fehlt`);
      else {
        for (const f of ["idee", "erkennen", "merksatz"]) if (!e1[f]) fehler.push(`Technik ${nr}: Ebene 1.${f} leer`);
        if (!Array.isArray(e1.beispiel) || !e1.beispiel.length) fehler.push(`Technik ${nr}: Ebene 1 Beispiel fehlt`);
        else e1.beispiel.forEach((s, i) => {
          if (!s || !s.schritt || !s.gedanke) fehler.push(`Technik ${nr}: Ebene 1 Beispiel Schritt ${i + 1} unvollständig`);
        });
        const ap = e1.aufpassen;
        if (!ap || !ap.falsch || !ap.richtig) fehler.push(`Technik ${nr}: Ebene 1 Aufpassen unvollständig`);
        else if (ap.falsch === ap.richtig) fehler.push(`Technik ${nr}: Aufpassen — falsch und richtig gleich`);
      }

      const e2 = e.e2;
      if (!e2 || typeof e2 !== "object") fehler.push(`Technik ${nr}: Ebene 2 fehlt`);
      else {
        for (const f of ["regel", "bedingungen", "kontrolle"]) if (!e2[f]) fehler.push(`Technik ${nr}: Ebene 2.${f} leer`);
        if (!e2.warum || !e2.warum.length) fehler.push(`Technik ${nr}: Ebene 2 „Warum“ leer`);
        if ((e.art === "naeherung" || e.art === "schranke") && !e2.genau) {
          fehler.push(`Technik ${nr}: art ${e.art}, aber Ebene 2 „Genau oder genähert“ fehlt`);
        }
      }

      if (BEWEIS_NR.includes(nr)) {
        const e3 = e.e3;
        if (!e3 || typeof e3 !== "object") { fehler.push(`Technik ${nr}: Ebene 3 (Beweis) fehlt`); continue; }
        for (const f of ["aussage", "idee"]) if (!e3[f]) fehler.push(`Technik ${nr}: Ebene 3.${f} leer`);
        const n = Array.isArray(e3.beweis) ? e3.beweis.length : 0;
        if (n < 3) fehler.push(`Technik ${nr}: Beweis nur ${n} Schritte`);
        if (typeof katex === "undefined") fehler.push(`Technik ${nr}: KaTeX fehlt — tex-Felder nicht prüfbar`);
        (e3.beweis || []).forEach((s, i) => {
          if (s && s.tex) {
            try { katex.renderToString(s.tex, { throwOnError: true, displayMode: true }); }
            catch (err) {
              fehler.push(`Technik ${nr}: Beweis Schritt ${i + 1} (tex) KaTeX-Fehler: ${String(err.message).slice(0, 120)}`);
            }
          } else if (!s || !s.schritt || !s.grund) {
            fehler.push(`Technik ${nr}: Beweis Schritt ${i + 1} unvollständig (schritt+grund oder tex+grund)`);
          }
        });
        const b = Array.isArray(e3.bedingungen) ? e3.bedingungen.length : 0;
        if (b < 1) fehler.push(`Technik ${nr}: „Wo wird welche Bedingung benutzt?“ fehlt`);
        else e3.bedingungen.forEach((bd) => {
          if (!bd || !bd.bedingung || !(bd.schritt >= 1 && bd.schritt <= n)) {
            fehler.push(`Technik ${nr}: Bedingung ohne gültige Schritt-Nummer`);
          }
        });
      } else if (e.e3) {
        fehler.push(`Technik ${nr}: Ebene 3 nicht vorgesehen (nur bei ${BEWEIS_NR.join(", ")})`);
      }

      /* Zahlenbeispiele: alle Text-Strings nachrechnen (tex-Felder ausgeschlossen) */
      const texte = [];
      stringSammeln(e, `T${nr}`, texte);
      const lauf = texte.filter((x) => !x.ort.endsWith(".tex"));
      let hier = 0;
      for (const { s, ort } of lauf) {
        /* Q2-Punkt 8: „—" zwischen Ziffern sieht aus wie Minus — verboten */
        const stelle = s.search(/\d\s*—\s*\d/);
        if (stelle >= 0) {
          fehler.push(`Technik ${nr} (${ort}): Gedankenstrich zwischen Ziffern („…${s.slice(Math.max(0, stelle - 12), stelle + 26)}…")`);
        }
        formelPruefen(s).fehler.forEach((f) => fehler.push(`Technik ${nr} (${ort}): ${f}`));
        try {
          formelGleichungen(s).forEach((it) => {
            if (it.art === "gleichung" && !it.unlesbar && it.wl != null && it.wr != null) hier++;
          });
        } catch { /* Zähler nur best effort */ }
      }
      if (hier < 1) fehler.push(`Technik ${nr}: keine nachrechenbare Zahlen-Gleichung im Text`);
      gleichungen += hier;
    }
    return gleichungen;
  }

  /* ---------- R2 Punkt 1: Potenz-Sprung-Regel (nur Station 11 = 141–163) ----------
     Steht in einem Schritt „a^k ≡ r (mod m)" mit Zahl a, k ≥ 2 und Zahl r,
     muss im selben Schritt oder im Schritt davor das Produkt stehen:
     „9 × 5 = 45" (Wert ≡ r (mod m)), „5^3 × 5^3" (Exponenten addieren sich
     zu k) oder „a × a". Sonst genügt im Schritt davor ein Potenz-Abstieg
     desselben Basiswerts („5^3 ≡ …" mit kleinerem Exponenten, mod m).
     Ausnahme ENG (gegebene Tatsachen): das Wort Ordnung/Fermat/Euler/
     Frobenius im selben Schritt, oder r = 1 und k = m−1 bzw. k = φ(m)
     (Exponent = Gruppenordnung bzw. p−1). a^((p−1)/t) ist KEINE gegebene
     Tatsache mehr. Nicht genügt: nur das Endergebnis. */
  const SPRUNG_WORT = /ordnung|fermat|euler|frobenius/i;
  const SPRUNG_KONGR = /(\d{1,4})\^(\d{1,4})\s*≡\s*(-?\d{1,9})\s*\(mod\s*(\d{1,9})\)/g;
  const SPRUNG_ALLE = /(\d{1,4})\^(\d{1,4})\s*≡(.{1,80}?)\(mod\s*(\d{1,9})\)/g;
  const SPRUNG_PROD = /(-?\d{1,9})\s*×\s*(-?\d{1,9})\s*=\s*(-?\d{1,9})/g;
  const SPRUNG_POWPROD = /(\d{1,4})\^(\d{1,4})\s*×\s*(\d{1,4})\^(\d{1,4})/g;
  const SPRUNG_SELB = /(\d{1,4})\s*×\s*\1(?![\d^])/g;
  const SPRUNG_PHI = new Map();

  function phiVon(n) {
    if (SPRUNG_PHI.has(n)) return SPRUNG_PHI.get(n);
    let out = null;
    if (Number.isInteger(n) && n >= 1 && n <= 1000000) {
      let m = n, phi = 1;
      for (let t = 2; t * t <= m; t++) {
        if (m % t === 0) { let pk = 1; while (m % t === 0) { m /= t; pk *= t; } phi *= pk - pk / t; }
      }
      if (m > 1) phi *= m - 1;
      out = phi;
    }
    SPRUNG_PHI.set(n, out);
    return out;
  }

  /* liefert die erste gesprungene Kongruenz (für die Meldung) oder null */
  function potenzSprungFund(rohText, prevRoh) {
    const t = normText(rohText);
    if (SPRUNG_WORT.test(t)) return null;            /* gegebene Tatsache benannt */
    /* kleinere Potenzen desselben Basiswerts im Schritt davor (Abstieg) */
    const abstieg = [];
    let am;
    SPRUNG_ALLE.lastIndex = 0;
    while ((am = SPRUNG_ALLE.exec(normText(prevRoh))) !== null) {
      abstieg.push({ b: Number(am[1]), k: Number(am[2]), m: Number(am[4]) });
    }
    const modPos = (x, m) => ((x % m) + m) % m;
    let zm;
    SPRUNG_KONGR.lastIndex = 0;
    while ((zm = SPRUNG_KONGR.exec(t)) !== null) {
      const b = Number(zm[1]), k = Number(zm[2]), r = Number(zm[3]), m = Number(zm[4]);
      if (k < 2) continue;
      if (r === 1 && (k === m - 1 || k === phiVon(m))) continue; /* p−1 bzw. Gruppenordnung */
      let ok = false, pm;
      SPRUNG_PROD.lastIndex = 0;
      while ((pm = SPRUNG_PROD.exec(t)) !== null) {   /* „9 × 5 = 45" */
        if (modPos(Number(pm[3]), m) === modPos(r, m)) { ok = true; break; }
      }
      if (!ok) {
        SPRUNG_POWPROD.lastIndex = 0;
        while ((pm = SPRUNG_POWPROD.exec(t)) !== null) {  /* „5^3 × 5^3" */
          if (Number(pm[1]) === b && Number(pm[3]) === b &&
              Number(pm[2]) + Number(pm[4]) === k) { ok = true; break; }
        }
      }
      if (!ok && k === 2) {
        SPRUNG_SELB.lastIndex = 0;
        while ((pm = SPRUNG_SELB.exec(t)) !== null) {  /* „a × a" */
          if (Number(pm[1]) === b) { ok = true; break; }
        }
      }
      if (ok) continue;
      if (abstieg.some((x) => x.b === b && x.m === m && x.k < k)) continue; /* „5^3 ≡ …" davor */
      return zm[0].replace(/\s+/g, " ");
    }
    return null;
  }

  function start(opts) {
    const N = opts && opts.anzahl ? Math.max(1, Math.floor(opts.anzahl)) : 2000;
    const ladefehler = (opts && opts.ladefehler) || [];
    const t0 = Date.now();

    /* Generatorliste: aktive Trick-Muster + alle Krypto-Techniken mit gen() */
    const gens = [];
    let theorie = 0;
    TRICKS.forEach((t) => {
      if (t.status === "aktiv" && Array.isArray(t.muster)) {
        t.muster.forEach((m) => gens.push({ name: `Trick ${t.id} Muster ${m.key} — ${m.name}`, gen: m.gen }));
      }
    });
    KRYPTO_KATS.forEach((k) => {
      k.techniken.forEach((tech) => {
        if (typeof tech.gen === "function") {
          gens.push({ name: `${k.id} Nr. ${tech.nr} — ${tech.titel}`, gen: tech.gen, lpNr: tech.nr, kat: k.id });
        } else theorie++;
      });
    });

    const fehler = [];
    const gesehen = new Map(); /* key -> Eintrag, damit 2000x derselbe Fehler nur 1x erscheint */
    let aufgaben = 0;
    let nachgerechnet = 0;
    let nichtNachgerechnet = 0;
    let schritteGeprueft = 0;
    let bildGeprueft = 0;
    const schritteTech = new Set();
    /* N1: was der Formel-Leser nicht lesen kann, zählt er — kein Fehler. */
    const unlesbarGesehen = new Set();
    let unlesbarAnzahl = 0;
    let unlesbarVariabel = 0;
    const unlesbarBeispiele = [];
    /* Q2-Punkt 8: Ziffer—Ziffer-Gedankenstriche in schritte — Befund, kein Fehler */
    let strichAnzahl = 0;
    const strichGesehen = new Set();
    const strichBeispiele = [];
    /* R2 Punkt 1: Potenz-Sprung-Funde (Station 11), je Technik gezählt */
    let sprungAnzahl = 0;
    const sprungTech = new Map();
    const sprungBeispiele = [];
    function meldUnlesbar(g, stufe, detail) {
      unlesbarAnzahl++;
      const key = `${g.name}|${stufe}|${detail.slice(0, 80)}`;
      if (unlesbarGesehen.has(key)) return;
      unlesbarGesehen.add(key);
      if (unlesbarBeispiele.length < 5) unlesbarBeispiele.push(`${g.name}/S${stufe} — ${detail}`);
    }

    function meld(g, stufe, art, detail) {
      const key = `${g.name}|${stufe}|${art}`;
      const alt = gesehen.get(key);
      if (alt) { alt.mal++; return; }
      const e = { name: g.name, stufe, art, detail: String(detail).slice(0, 300), mal: 1 };
      gesehen.set(key, e);
      fehler.push(e);
    }

    for (const g of gens) {
      if (typeof g.gen !== "function") { meld(g, 0, "Generator", "gen ist keine Funktion"); continue; }
      for (let stufe = 1; stufe <= 3; stufe++) {
        const antworten = new Set();
        let abgebrochen = false;
        for (let i = 0; i < N; i++) {
          let a;
          try { a = g.gen(stufe); }
          catch (e) { meld(g, stufe, "Absturz", `${e.name}: ${e.message}`); abgebrochen = true; break; }
          aufgaben++;

          if (!a || typeof a !== "object") {
            meld(g, stufe, "Rückgabe", `kein Objekt: ${typeof a}`);
            abgebrochen = true;
            break;
          }
          for (const feld of ["frage", "weg", "html"]) {
            const p = textSauber(a[feld], feld);
            if (p) meld(g, stufe, "Feld", p);
          }
          if (typeof a.frage !== "string" || a.frage.length === 0) meld(g, stufe, "Feld", "frage ist leer");
          if (!antwortSauber(a.antwort)) {
            meld(g, stufe, "Feld", `antwort unbrauchbar: ${JSON.stringify(a.antwort) ?? String(a.antwort)}`);
          }

          /* Angezeigte Lösung: erst erwartet aus der echten bewerte holen,
             dann erwartet als Eingabe zurueckspielen -> muss ok sein. */
          let erg = null;
          state.eingabe = "";
          try { erg = bewerte(a); }
          catch (e) { meld(g, stufe, "bewerte", `Absturz: ${e.name}: ${e.message}`); }
          if (erg) {
            const erwartet = erg.erwartet;
            const p = textSauber(erwartet, "erwartet (angezeigte Lösung)");
            if (p) meld(g, stufe, "bewerte", p);
            if (typeof erwartet === "string") {
              state.eingabe = erwartet;
              try {
                const erg2 = bewerte(a);
                if (!erg2.ok) {
                  meld(g, stufe, "Anzeige",
                    `angezeigte Lösung "${erwartet}" wird von bewerte NICHT akzeptiert ` +
                    `(format ${a.format}, antwort ${JSON.stringify(a.antwort) ?? String(a.antwort)})`);
                }
              } catch (e) { meld(g, stufe, "bewerte", `Absturz mit Lösung: ${e.message}`); }
              const t = tippbarProblem(a.format, erwartet);
              if (t) meld(g, stufe, "Tastenfeld", t);
            }
          }

          try { antworten.add(JSON.stringify(a.antwort)); }
          catch (e) { antworten.add(String(a.antwort)); }

          /* ---------- schritte prüfen (Etappe 2, Stationen 1–3) ---------- */
          if (g.lpNr != null) {
            const hatSchritte = SCHRITE_TECH.has(g.lpNr);
            const schritte = Array.isArray(a.schritte) ? a.schritte : null;
            if (hatSchritte && (!schritte || schritte.length < 2)) {
              meld(g, stufe, "schritte", `fehlend oder zu kurz (${schritte ? schritte.length : 0} Schritte)`);
            } else if (!hatSchritte && schritte) {
              meld(g, stufe, "schritte", "schritte vorhanden, obwohl nicht in fertiger Station");
            } else if (hatSchritte) {
              schritteGeprueft++;
              schritteTech.add(g.name);
              let schritteOk = true;
              schritte.forEach((s, i) => {
                if (!s || typeof s.text !== "string" || !s.text.trim()) {
                  meld(g, stufe, "schritte", `Schritt ${i + 1}: text fehlt`);
                  schritteOk = false;
                  return;
                }
                const p = textSauber(s.text, `Schritt ${i + 1}`);
                if (p) { meld(g, stufe, "schritte", p); schritteOk = false; }
                /* Q2-Punkt 8: Befund „Ziffer — Ziffer" (Prüfer entscheidet) */
                if (/\d\s*—\s*\d/.test(s.text)) {
                  strichAnzahl++;
                  const stempel = (s.text.match(/.{0,26}\d\s*—\s*\d.{0,26}/) || [""])[0].trim();
                  const schluessel = `${g.name}|${stempel}`;
                  if (!strichGesehen.has(schluessel)) {
                    strichGesehen.add(schluessel);
                    if (strichBeispiele.length < 5) strichBeispiele.push(`${g.name}/S${stufe}: ${stempel}`);
                  }
                }
                if (s.nr != null) {
                  if (!Number.isInteger(s.nr) || !LP_TECHNIKEN[s.nr]) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: nr ${JSON.stringify(s.nr)} ist keine Lernpfad-Technik`);
                    schritteOk = false;
                  } else if (LP_REIHENFOLGE.indexOf(s.nr) > LP_REIHENFOLGE.indexOf(g.lpNr)) {
                    meld(g, stufe, "schritte", `Schritt ${i + 1}: nr ${s.nr} steht später im Lernpfad als die eigene Technik ${g.lpNr}`);
                    schritteOk = false;
                  }
                }
                /* jede Formel wirklich nachrechnen (N1-Formel-Leser);
                   Stellennamen ("7 Zehner") zieht der Leser vorher ab */
                const fp = formelPruefen(s.text);
                fp.fehler.forEach((f) => {
                  meld(g, stufe, "schritte", `Schritt ${i + 1}: ${f}`);
                  schritteOk = false;
                });
                fp.unlesbar.forEach((u) => meldUnlesbar(g, stufe, `Schritt ${i + 1}: ${u}`));
                unlesbarVariabel += fp.variabel;
                /* Etappe 3: bild — wenn vorhanden nachrechnen; Schritte mit
                   Übertrags-/Leih-Hinweis müssen ein bild haben */
                if (s.bild != null) {
                  const bf = pruefeBild(s.bild, i + 1);
                  if (bf) { meld(g, stufe, "schritte", bf); schritteOk = false; }
                  else bildGeprueft++;
                } else if (HINWEIS_BILD.test(s.text)) {
                  meld(g, stufe, "schritte", `Schritt ${i + 1}: Übertrags-/Leih-Hinweis, aber kein bild`);
                  schritteOk = false;
                }
                /* R2 Punkt 1: Potenz-Sprung — nur Station 11 (Techniken 141–163) */
                if (g.lpNr >= 141 && g.lpNr <= 163) {
                  const sprung = potenzSprungFund(s.text, i > 0 ? schritte[i - 1].text : "");
                  if (sprung) {
                    sprungAnzahl++;
                    sprungTech.set(g.lpNr, (sprungTech.get(g.lpNr) || 0) + 1);
                    if (sprungBeispiele.length < 5) {
                      sprungBeispiele.push(`${g.name}/S${stufe} Schritt ${i + 1}: ${sprung}`);
                    }
                    meld(g, stufe, "schritte",
                      `Schritt ${i + 1}: Potenz-Sprung „${sprung}" — Produkt fehlt hier und im Schritt davor`);
                  }
                }
              });
              /* N4 (172-174): die Gruppenschritte zerlegen genau die
                 Gruppen der ersten Zeile (Vierergruppen von rechts). */
              if ([172, 173, 174].includes(g.lpNr) && schritte.length > 2) {
                const bitTokens = (s) => (s.match(/\b[01]{2,}\b/g) ?? []);
                const opPos = schritte[0].text.search(/⊕|AND|OR/);
                const gr1 = opPos >= 0 ? bitTokens(schritte[0].text.slice(0, opPos)) : [];
                const gr2 = opPos >= 0 ? bitTokens(schritte[0].text.slice(opPos)) : [];
                const teileA = [], teileB = [];
                let muster = true;
                schritte.slice(1, -1).forEach((s) => {
                  const p = s.text.search(/⊕|AND|OR/);
                  const q = s.text.indexOf("→");
                  if (p < 0 || q < 0 || q < p) { muster = false; return; }
                  teileA.push(...bitTokens(s.text.slice(0, p)));
                  teileB.push(...bitTokens(s.text.slice(p, q)));
                });
                const gleich = (x, y) => [...x].sort().join("|") === [...y].sort().join("|");
                if (opPos < 0 || !muster || !gleich(teileA, gr1) || !gleich(teileB, gr2)) {
                  meld(g, stufe, "schritte",
                    `Gruppenschritte zerlegen die erste Zeile nicht (Zeile 1: ${gr1.join(" ")} / ${gr2.join(" ")}; Schritte: ${teileA.join(" ")} / ${teileB.join(" ")})`);
                }
              }
              /* letzter Schritt nennt das Ergebnis so, wie man es eintippt;
                 Ja/Nein-Aufgaben brauchen das Wort mit Grund im letzten Schritt */
              if (schritteOk) {
                const letzter = normText(schritte[schritte.length - 1].text);
                const varianten = a.format === "bool"
                  ? [erg && typeof erg.erwartet === "string" ? erg.erwartet : null]
                  : [String(a.antwort), erg && typeof erg.erwartet === "string" ? erg.erwartet : null]
                    .map((v) => (v == null ? null : normText(v)))
                    .filter((v) => v != null);
                if (!varianten.some((v) => enthaeltErgebnis(letzter, v))) {
                  meld(g, stufe, "schritte",
                    `letzter Schritt "${letzter}" nennt das Ergebnis (${varianten.join(" / ")}) nicht so, wie man es eintippt`);
                }
              }
            }
            /* Passung zur Technik (Station 1, Teil-1-Punkt 3) */
            if ([1, 2, 9, 11].includes(g.lpNr)) {
              const pv = passtZurTechnik(g.lpNr, a);
              if (pv) meld(g, stufe, "Technik-Passung", pv);
            }
          }

          /* Unabhaengige Nachrechnung */
          let nr = null;
          try { nr = NACHRECHNE(a); }
          catch (e) { meld(g, stufe, "Nachrechner", `Absturz: ${e.name}: ${e.message}`); }
          if (nr === null) nichtNachgerechnet++;
          else {
            nachgerechnet++;
            if (!nr.ok) meld(g, stufe, "Nachrechnung", nr.detail);
          }
        }
        if (!abgebrochen && antworten.size < 2) {
          meld(g, stufe, "Konstant", `Antwort über alle ${N} Aufgaben konstant: ${[...antworten][0]}`);
        }
      }
    }

    /* ---------- P4: erklaerungen.js (drei Ebenen) ---------- */
    const erklFehler = [];
    const erklGleichungen = erklPruefen(erklFehler);
    erklFehler.forEach((detail) => {
      const key = `ERKLAERUNGEN|${detail.slice(0, 80)}`;
      const alt = gesehen.get(key);
      if (alt) { alt.mal++; return; }
      const e = { name: "ERKLAERUNGEN", stufe: 0, art: "Erkl", detail: String(detail).slice(0, 300), mal: 1 };
      gesehen.set(key, e);
      fehler.push(e);
    });

    const kats = KRYPTO_KATS.map((k) => k.id);
    const fehlendeKats = ERWARTETE_KATS.filter((id) => !kats.includes(id));
    return {
      anzahl: N,
      generatoren: gens.length,
      theorie,
      aufgaben,
      geplant: gens.length * 3 * N,
      nachgerechnet,
      nichtNachgerechnet,
      schritteGeprueft,
      schritteTech: schritteTech.size,
      bildGeprueft,
      strichAnzahl,
      strichBeispiele,
      sprungAnzahl,
      sprungTech: [...sprungTech.entries()].sort((x, y) => x[0] - y[0]),
      sprungBeispiele,
      erklGleichungen,
      unlesbar: { anzahl: unlesbarAnzahl, variabel: unlesbarVariabel, beispiele: unlesbarBeispiele },
      fehler,
      ladefehler,
      kats,
      fehlendeKats,
      dauerSek: Math.round((Date.now() - t0) / 100) / 10,
    };
  }

  function text(rep) {
    const z = (n) => n.toLocaleString("de-DE");
    const L = [];
    L.push(`Aufgaben pro Generator und Stufe: ${z(rep.anzahl)}`);
    L.push(`Generatoren: ${rep.generatoren} (Trick-Muster + Krypto-Techniken), nur Theorie: ${rep.theorie}`);
    L.push(`Aufgaben erzeugt: ${z(rep.aufgaben)} von ${z(rep.geplant)} geplant — Dauer ${rep.dauerSek} s`);
    L.push(`Unabhängig nachgerechnet: ${z(rep.nachgerechnet)} — nicht prüfbar: ${z(rep.nichtNachgerechnet)}`);
    L.push(`Schritte geprüft (fertige Stationen): ${z(rep.schritteGeprueft)} Aufgaben in ${rep.schritteTech} Techniken` +
      ` — bild nachgerechnet: ${z(rep.bildGeprueft)} Schritte`);
    if (rep.strichAnzahl > 0) {
      L.push(`Gedankenstrich „—" zwischen Ziffern in schritte (Befund, kein Fehler): ${z(rep.strichAnzahl)}` +
        (rep.strichBeispiele.length ? ` — z. B. ${rep.strichBeispiele.slice(0, 3).join(" | ")}` : ""));
    }
    if (rep.sprungAnzahl > 0) {
      L.push(`Potenz-Sprung (R2 Punkt 1, Station 11): ${z(rep.sprungAnzahl)} Funde in ${rep.sprungTech.length} Techniken` +
        ` — ${rep.sprungTech.map(([nr, mal]) => `Nr. ${nr} (${mal})`).join(", ")}`);
      rep.sprungBeispiele.forEach((x) => L.push(`  - ${x}`));
    }
    if (rep.erklGleichungen != null) {
      L.push(`Erklärungen (P4): ${z(rep.erklGleichungen)} Zahlen-Gleichungen aus erklaerungen.js nachgerechnet`);
    }
    if (rep.unlesbar && rep.unlesbar.anzahl > 0) {
      L.push(`Nicht lesbar (N1-Zählung, kein Fehler): ${z(rep.unlesbar.anzahl)}` +
        ` — davon Variablen-Gleichungen: ${z(rep.unlesbar.variabel)}`);
      rep.unlesbar.beispiele.forEach((x) => L.push(`  - ${x}`));
    }
    L.push(`Kategorien geladen: ${rep.kats.join(", ") || "keine"}` +
      (rep.fehlendeKats.length ? ` — FEHLEN: ${rep.fehlendeKats.join(", ")}` : ""));
    if (rep.ladefehler.length) {
      L.push(`Ladefehler (Dateien aus index.html): ${rep.ladefehler.length}`);
      rep.ladefehler.forEach((x) => L.push(`  - ${x}`));
    }
    L.push(`FEHLER: ${rep.fehler.length}`);
    rep.fehler.forEach((e) => {
      L.push(`  [${e.art}] ${e.name} / Stufe ${e.stufe} — ${e.detail}${e.mal > 1 ? ` (x${z(e.mal)})` : ""}`);
    });
    L.push(rep.fehler.length === 0 && rep.ladefehler.length === 0
      ? "ERGEBNIS: BESTANDEN"
      : "ERGEBNIS: FEHLGESCHLAGEN");
    return L.join("\n");
  }

  return { start, text, formelPruefen, formelSelbsttest, formelGleichungen };
})();

globalThis.PRUEF = PRUEF;
