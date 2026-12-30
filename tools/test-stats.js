"use strict";

/* Statistik-Tests fuer stats.js (Nacharbeit zur V2-Fix-Pruefung, Punkt 2).
   Nur Node: tools/test.js bindet diese Datei NACH dem Aufgaben-Test ein.
   test.html (Browser) laedt sie bewusst NICHT — im Browser wuerden die
   Tests das echte localStorage antasten und die Fortschritte des Nutzers
   zuruecksetzen.

   Ansatz: stats.js wird pro Testfall FRISCH in einen eigenen vm-Kontext
   geladen — mit nachgebildetem localStorage und eingefrorenem Datum
   (so laesst sich auch der App-Start inklusive tagPruefen simulieren). */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ECHTES_DATE = Date;

/* Feste Testuhren — in jeder Zeitzone dieselben Kalendertage, weit weg
   von Zeitumstellungen, also deterministisch. TAG2 ist die Normaluhr der
   meisten Tests; Test 2 exportiert unter TAG1 und importiert unter TAG2
   (Tageswechsel zwischen Export und Import). */
const TAG0 = new ECHTES_DATE(2026, 11, 27, 12, 0, 0).getTime();
const TAG1 = new ECHTES_DATE(2026, 11, 28, 12, 0, 0).getTime();
const TAG2 = new ECHTES_DATE(2026, 11, 29, 12, 0, 0).getTime();

/* Datum im gleichen Format wie stats.js (lokal, Jahr-Monat-Tag) */
function datumStr(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* Ersatz-Date im Testkontext: new Date() und Date.now() liefern die
   uebergebene Uhrzeit; new Date(zahl) rechnet weiterhin normal um. */
function ersatzDate(jetzt) {
  return class extends ECHTES_DATE {
    constructor(...a) { super(...(a.length ? a : [jetzt])); }
    static now() { return jetzt; }
  };
}

/* Nachgebildetes localStorage (Werte als Strings wie im Browser) */
function speicher(vorbelegt) {
  const m = new Map();
  if (vorbelegt) Object.keys(vorbelegt).forEach((k) => m.set(k, JSON.stringify(vorbelegt[k])));
  return {
    getItem(k) { return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { m.set(String(k), String(v)); },
    removeItem(k) { m.delete(k); },
  };
}

function ladeStats(root, ls, jetzt = TAG2) {
  const sandbox = {
    localStorage: ls, Date: ersatzDate(jetzt),
    JSON, Object, Number, String, Array, Error, Math,
  };
  const ctx = vm.createContext(sandbox);
  /* stats.js liest die benannten Werte aus schwierigkeit.js (T2.9) —
     deshalb zuerst laden (Reihenfolge wie in index.html) */
  vm.runInContext(fs.readFileSync(path.join(root, "schwierigkeit.js"), "utf8"), ctx, { filename: "schwierigkeit.js" });
  const code = fs.readFileSync(path.join(root, "stats.js"), "utf8");
  /* stats.js deklariert STATS als const im Skript-Scope — per Rueckgabe
     herausholen, const wird keine Eigenschaft des vm-Kontexts. */
  return vm.runInContext("(function(){\n" + code + "\nreturn STATS;\n})()", ctx, { filename: "stats.js" });
}

function start(root) {
  /* HEUTE/GESTERN/VORGESTERN aus Sicht der Normaluhr TAG2 (29.12.2026) */
  const HEUTE = datumStr(new ECHTES_DATE(TAG2));
  const GESTERN = datumStr(new ECHTES_DATE(TAG1));
  const VORGESTERN = datumStr(new ECHTES_DATE(TAG0));

  const fehler = [];
  const tests = [];
  const pruef = (name, fn) => tests.push([name, fn]);
  const gleich = (ist, soll, msg) => {
    if (ist !== soll) throw new Error(`${msg}: ist ${JSON.stringify(ist)}, erwartet ${JSON.stringify(soll)}`);
  };

  /* 1) Export → Import → eine Aufgabe am selben Tag */
  pruef("Import am selben Tag: Serie bleibt, „heute“ steigt um 1", () => {
    const A = ladeStats(root, speicher({ "kr.stats": {
      t: { "k06:98": { n: 10, r: 9, ema: 0.9, zeiten: [], letzte: GESTERN } },
      serie: { letzter: HEUTE, anzahl: 5 }, heute: 3, gesamt: 30 } }));
    const B = ladeStats(root, speicher());
    B.importieren(A.exportieren());
    B.aktualisieren("k01:2", true, 4);
    gleich(B.daten.serie.anzahl, 5, "Serie nach Import + Aufgabe am selben Tag");
    gleich(B.daten.serie.letzter, HEUTE, "serie.letzter nach Import");
    gleich(B.daten.heute, 4, "heute nach Import (3) + Aufgabe (1)");
  });

  /* 2) Export von gestern importiert: A laeuft am 28.12. mit heute = 3
     und exportiert; B importiert am 29.12. — „heute" muss da 0 zeigen,
     die erste Aufgabe erhoehen die Serie auf 6. */
  pruef("Import von gestern: „heute“ = 0, erste Aufgabe erhöht die Serie", () => {
    const A = ladeStats(root, speicher({ "kr.stats": {
      t: {}, serie: { letzter: GESTERN, anzahl: 5 }, heute: 3, gesamt: 30 } }), TAG1);
    const B = ladeStats(root, speicher(), TAG2);
    B.importieren(A.exportieren());
    gleich(B.daten.heute, 0, "heute nach Import eines Gestern-Exports");
    B.aktualisieren("k01:2", true, 4);
    gleich(B.daten.serie.anzahl, 6, "Serie nach erster Aufgabe (5 + 1)");
    gleich(B.daten.serie.letzter, HEUTE, "serie.letzter nach erster Aufgabe");
  });

  /* 3) Ein ganzer Tag ohne Aufgabe */
  pruef("Ganzer Tag ohne Aufgabe: Serie startet wieder bei 1", () => {
    const S = ladeStats(root, speicher({ "kr.stats": {
      t: {}, serie: { letzter: VORGESTERN, anzahl: 5 }, heute: 3, gesamt: 30 } }));
    S.aktualisieren("k01:2", true, 4);
    gleich(S.daten.serie.anzahl, 1, "Serie nach Tageslücke");
    gleich(S.daten.heute, 1, "heute nach erster Aufgabe");
    gleich(S.daten.serie.letzter, HEUTE, "serie.letzter nach erster Aufgabe");
  });

  /* 4) App-Start ohne Aufgabe (tagPruefen läuft beim Laden von stats.js) */
  pruef("App-Start ohne Aufgabe: Serie steigt nicht", () => {
    const S = ladeStats(root, speicher({ "kr.stats": {
      t: {}, serie: { letzter: VORGESTERN, anzahl: 5 }, heute: 3, gesamt: 30 } }));
    gleich(S.daten.serie.anzahl, 5, "Serie direkt nach App-Start");
    gleich(S.daten.heute, 0, "heute nach Tageswechsel beim Start");
  });

  /* 5) Reset */
  pruef("Reset: STATS.daten zeigt sofort leere Werte", () => {
    const S = ladeStats(root, speicher({ "kr.stats": {
      t: { "k01:2": { n: 5, r: 4, ema: 0.8, zeiten: [], letzte: HEUTE } },
      serie: { letzter: HEUTE, anzahl: 5 }, heute: 3, gesamt: 30 } }));
    S.zuruecksetzen();
    gleich(Object.keys(S.daten.t).length, 0, "t nach Reset");
    gleich(S.daten.serie.anzahl, 0, "serie.anzahl nach Reset");
    gleich(S.daten.serie.letzter, "", "serie.letzter nach Reset");
    gleich(S.daten.heute, 0, "heute nach Reset");
    gleich(S.daten.gesamt, 0, "gesamt nach Reset");
    S.aktualisieren("k01:2", true, 4);
    gleich(S.daten.gesamt, 1, "gesamt nach Reset + 1 Aufgabe");
  });

  /* 6) Import mit fehlenden Feldern */
  pruef("Import mit fehlenden Feldern: kein Absturz", () => {
    const S = ladeStats(root, speicher());
    S.importieren('{"t":{"k01:2":{},"k03:44":{"n":7}}}');
    gleich(S.daten.t["k01:2"].n, 0, "n-Default");
    gleich(S.daten.t["k01:2"].ema, null, "ema-Default");
    gleich(S.daten.t["k03:44"].r, 0, "r-Default");
    S.aktualisieren("k01:2", true, 4);
    gleich(S.daten.t["k01:2"].n, 1, "Eintrag nach Minimal-Import nutzbar");
    S.importieren('{"t":{}}');
    gleich(S.daten.serie.letzter, "", "serie.letzter-Default ohne serie-Feld");
    gleich(S.daten.heute, 0, "heute-Default ohne serie-Feld");
    try {
      S.importieren("murks");
      throw new Error("Import von ungültigem JSON hätte werfen müssen");
    } catch (e) {
      if (/hätte werfen/.test(e.message)) throw e;
    }
  });

  tests.forEach(([name, fn]) => {
    try { fn(); } catch (e) { fehler.push(`[Statistik] ${name} — ${e.message}`); }
  });
  return { anzahl: tests.length, fehler };
}

module.exports = { start };
