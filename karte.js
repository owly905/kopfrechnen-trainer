"use strict";

/* Karten für Paket P3: Zeichnungen aus den Lernpfad-Daten, ohne fremde
   Bibliothek, offline. Es gibt keine zweite Liste — gelesen werden nur
   die globalen LERNPFAD_STATIONEN, LERNPFAD_VORAUS und LP_TECHNIKEN
   (nur Techniken mit gen) sowie die LERNPFAD-Funktionen istBeherrscht,
   istFrei, istGeschafft, stationVonNr, aktuelleStation, istStationOffen.
   Muss nach lernpfad.js (und den krypto-Dateien) geladen werden.
   Farbe gilt nie allein: jedes Kästchen trägt immer auch das Zeichen. */

const KARTE = (() => {

  /* ---------- 1) Zustand einer Technik (Zeichen + Text + Klasse) ---------- */

  function zustand(nr) {
    if (LERNPFAD.istBeherrscht(nr)) {
      return { klasse: "beherrscht", zeichen: "✓", text: "beherrscht" };
    }
    if (!LERNPFAD.istFrei(nr)) {
      return { klasse: "gesperrt", zeichen: "🔒", text: "gesperrt" };
    }
    return { klasse: "offen", zeichen: "○", text: "offen" };
  }

  /* ---------- 2) Ebenen einer Station (reine Funktion, kein DOM) ----------
     Ebene einer Technik = längster Weg von einer Technik ohne
     Voraussetzung in DIESER Station. Voraussetzungen aus anderen
     Stationen zählen nicht (sie erscheinen nur als Hinweis im Kästchen).
     Rückgabe: Array von Arrays von Nummern, Ebene 0 zuerst, jede
     Station-Technik genau einmal. Für jede Kante v → t innerhalb der
     Station gilt Ebene(t) > Ebene(v) (kein Kreis, Pfeile nur nach unten). */

  function ebenen(stationIdx) {
    const st = LERNPFAD_STATIONEN[stationIdx];
    if (!st) return [];
    const hier = new Set(st.tech);
    const memo = new Map();
    const laufend = new Set();

    function ebene(nr) {
      const bekannt = memo.get(nr);
      if (bekannt != null) return bekannt;
      if (laufend.has(nr)) return -1;   /* Kreis in den Daten: Kante übergehen */
      laufend.add(nr);
      let e = 0;
      (LERNPFAD_VORAUS[nr] || []).forEach((v) => {
        if (!hier.has(v)) return;      /* Voraussetzung aus anderer Station */
        const ev = ebene(v);
        if (ev + 1 > e) e = ev + 1;
      });
      laufend.delete(nr);
      memo.set(nr, e);
      return e;
    }

    const ebenenListe = [];
    st.tech.forEach((nr) => {
      const e = ebene(nr);
      while (ebenenListe.length <= e) ebenenListe.push([]);
      ebenenListe[e].push(nr);
    });
    return ebenenListe;
  }

  /* ---------- 2b) Ebenen in Anzeige-Reihenfolge (rein, kein DOM) ----------
     ebenen() bleibt unverändert (Ebene = längster Weg). Diese Funktion
     sortiert NUR für die Anzeige: Ebene 0 in DOM-Reihenfolge; Ebene e > 0
     nach der Mittelposition der Station-Voraussetzungen aus der Vorebene
     (Position = Index in der sortierten Ebene e−1; fehlt die: ans Ende).
     Ziel: möglichst viele Pfeile gehen direkt in die nächste Zeile. */

  function sortierteEbenen(stationIdx) {
    const roh = ebenen(stationIdx);
    if (!roh.length) return [];
    const sortiert = [roh[0].slice()];
    for (let e = 1; e < roh.length; e++) {
      const pos = new Map();
      sortiert[e - 1].forEach((nr, i) => pos.set(nr, i));
      const mit = [];
      const ohne = [];
      roh[e].forEach((nr) => {
        const innen = (LERNPFAD_VORAUS[nr] || []).filter((v) => pos.has(v));
        if (innen.length) {
          mit.push({ nr, p: innen.reduce((s, v) => s + pos.get(v), 0) / innen.length });
        } else {
          ohne.push(nr);
        }
      });
      mit.sort((a, b) => a.p - b.p);   /* stabil: Gleichstand bleibt */
      sortiert.push([...mit.map((x) => x.nr), ...ohne]);
    }
    return sortiert;
  }

  /* ---------- 3) Karten-HTML einer Station (ohne Pfeile) ----------
     Die Pfeile macht zeichnen(root) nach dem Einfügen ins DOM.
     opts.glanz = true ergänzt "k-aktuell" an der Karte der aktuellen
     Station (LERNPFAD.aktuelleStation()).
     Jede Ebene hat in der Mitte eine feste Gasse (.k-gasse, Breite via
     styles.css): zwei Flex-Hälften, Kästchen fließen links und rechts,
     nie über der Gasse — die senkrechte Pfeil-Gasse bleibt frei.
     lang="de" für Silbentrennung (hyphens: auto macht styles.css). */

  const halbStil = "flex:1 1 0;min-width:0;display:flex;flex-wrap:wrap;" +
    "gap:10px;justify-content:center;align-content:flex-start";

  /* R1.3: weiche Trennstellen für lange Komposita in den Kästchen-Titeln
     (U+00AD = &shy;) — hyphens: auto bricht „Zehnerkomplement" sonst
     mitten im Wort ohne Trennstrich. Nur der sichtbare Kästchen-Titel
     hier in stationHtml, nicht die Daten und nicht Lexikon-Zeilen. */
  function trennbar(titel) {
    return String(titel)
      .replace(/Zehnerkomplement/g, "Zehner\u00ADkomplement")
      .replace(/Neunerkomplement/g, "Neuner\u00ADkomplement");
  }

  function stationHtml(stationIdx, opts) {
    opts = opts || {};
    const st = LERNPFAD_STATIONEN[stationIdx];
    if (!st) return "";
    const hier = new Set(st.tech);
    const ebenenListe = sortierteEbenen(stationIdx);
    const aktuell = opts.glanz === true && LERNPFAD.aktuelleStation() === stationIdx;

    let html = `<div class="station-karte${aktuell ? " k-aktuell" : ""}"` +
      ` lang="de" data-station="${stationIdx}">`;
    ebenenListe.forEach((zeile, e) => {
      const stil = e < ebenenListe.length - 1 ? ' style="margin-bottom:44px"' : "";
      /* Aufteilung links/rechts der Gasse: Reihenfolge bleibt, ungefähr
         halb/halb; Einzel-Kästchen auf einer Seite, je Station konsistent
         (gerade Stationen links, ungerade rechts). */
      const split = zeile.length <= 1
        ? (stationIdx % 2 === 0 ? zeile.length : 0)
        : Math.ceil(zeile.length / 2);
      const halb = (liste, versatz) => {
        let h = "";
        liste.forEach((nr, i) => {
          const t = LP_TECHNIKEN[nr];
          const titel = t ? t.titel : `Technik ${nr}`;
          const z = zustand(nr);
          h += `<button type="button" class="k-kasten ${z.klasse}" data-tech="${nr}"` +
            ` data-ebene="${e}" data-ort="${versatz + i}" title="${titel} — ${z.text}">`;
          h += `<span class="k-titel">${trennbar(titel)}</span>`;
          h += `<span class="k-nr">Nr. ${nr}</span>`;
          /* Reserve-Plätze für dynamische Hinweise (Fall C): feste Spans
             mit fester Höhe, leer. Füllen/Leeren ändert das Layout NICHT
             (Hinweis-Text würde sonst Kästchenbreite und Zeilenumbruch
             der Hälften verschieben — Pfeile stünden dann falsch). Leer
             und ohne data-braucht: zählen nicht als Hinweis. */
          const innenZahl = (LERNPFAD_VORAUS[nr] || []).filter((v) => hier.has(v)).length;
          for (let r = 0; r < innenZahl; r++) {
            /* R1.4: feste Höhe zur 14-px-Hinweis-Schrift (.k-braucht,
               line-height 1,3 → 18,2 px; 19 px gibt Spiel). Die Höhe muss
               mit der Schriftart mitwachsen, sonst verschiebt das Füllen
               das Layout und die Pfeil-Messung kippt. */
            h += `<span class="k-braucht k-braucht-dyn" style="min-height:19px"></span>`;
          }
          /* Voraussetzungen aus anderen Stationen: als Hinweis, kein Pfeil */
          const ausser = (LERNPFAD_VORAUS[nr] || []).filter((v) => !hier.has(v));
          if (ausser.length) {
            const braucht = ausser.map((v) => {
              const stat = LERNPFAD.stationVonNr(v);
              return stat >= 0 ? `braucht Nr. ${v}, Station ${stat + 1}` : `braucht Nr. ${v}`;
            });
            h += `<span class="k-braucht">${braucht.join(", ")}</span>`;
          }
          h += `<span class="k-zustand" aria-hidden="true">${z.zeichen}</span>` +
            `<span class="unsichtbar-text">${z.text}</span>`;
          h += `</button>`;
        });
        return h;
      };
      html += `<div class="k-ebene"${stil}>`;
      html += `<div class="k-halb" style="${halbStil}">` +
        halb(zeile.slice(0, split), 0) + `</div>`;
      html += `<div class="k-gasse" aria-hidden="true"></div>`;
      html += `<div class="k-halb" style="${halbStil}">` +
        halb(zeile.slice(split), split) + `</div>`;
      html += `</div>`;
    });
    html += `</div>`;
    return html;
  }

  /* ---------- 4) Pfeile zeichnen (messen + SVG) ----------
     Nur Kanten INNERHALB der Station: v → t, wenn v in LERNPFAD_VORAUS[t]
     liegt und beide in derselben Station stehen. Jede Kante genau einmal
     sichtbar: als Pfeil (ein SVG je Kante, .k-pfeil-svg) oder, wenn kein
     Weg frei ist, als dynamischer Hinweis .k-braucht[data-braucht] im
     Ziel-Kästchen (Fall C) — der füllt eine in stationHtml vorbereitete
     Reserve (.k-braucht-dyn, feste Höhe): Hinweise verschieben das
     Layout nicht mehr, die Messung bleibt gültig.
     Führung: Ziel in der nächsten visuellen Zeile → senkrechter Pfeil im
     Zwischenraum (Fall A, notfalls Umweg über freie x-Intervalle beider
     Zeilen); Ziel weiter unten → senkrechtes Stück nur in freien Bahnen
     des y-Fensters (Schnittmenge über alle durchlaufenen Zeilen, Gasse
     bevorzugt, Lanes gegen Überlappung), Horizontalen im Zeilenabstand
     (Fall B). Wege berühren kein Kästchen (2 px Einzug, vor dem
     Zeichnen geprüft). Sicherheitsnetz: nach dem Zeichnen werden alle
     Strecken wie im Browser-Test abgetastet (2-px-Raster, 4 px Schonung,
     Kästchen ±2 px) — trifft etwas, wird der Pfeil zurückgebaut und als
     Hinweis gesetzt. Idempotent: alte .k-pfeil-svg werden entfernt,
     dynamische Hinweise geleert (Reserven bleiben im Fluss). Bis zu drei
     Durchgänge, falls das Layout sich doch verschiebt. Beim ersten
     Aufruf ein globaler resize-Listener (Debounce 150 ms), der alle
     gerenderten Karten neu zeichnet. */

  const svgNS = "http://www.w3.org/2000/svg";
  const gerendert = new Set();
  let resizeListener = null;
  let resizeTimer = null;

  /* R1.2: Karte zeichnet zu früh / bricht ab. Zwei Mechanismen:
     1) Verzoegerter Anlauf — bricht zeichnen() ab (Karte unsichtbar oder
        kleiner als 2 px), wird der root in eine Warteliste genommen und
        alle ~60 ms neu versucht (Obergrenze 40 Versuche), bis sichtbar
        und messbar; dann zeichnet er ganz normal.
     2) Nachlauf — nach JEDEM erfolgreichen Zeichnen wird doppelt rAF
        gewartet und die Karten-Groesse verglichen (±1 px). Hat sich das
        Layout danach verschoben (KaTeX rendert, Details oeffnen sich),
        zeichnet er idempotent noch einmal, begrenzt auf 3 Nachlaeufe. */
  const WART_MS = 60;        /* Abstand der Anlauf-Versuche */
  const WART_MAX = 40;       /* Obergrenze der Anlauf-Versuche (~2,4 s) */
  const NACH_MAX = 3;        /* Nachlaeufe nach Layout-Verschiebung */
  const wartend = new Map();     /* root -> { versuche, timer } */
  const nachlaeufe = new WeakMap();  /* root -> Zahl der Nachlaeufe */

  function karteVon(root) {
    return root.classList && root.classList.contains("station-karte")
      ? root
      : (root.querySelector(".station-karte") || root);
  }

  /* Sichtbar und messbar? Gibt das Karten-Rechteck oder null. */
  function messbar(karte) {
    if (!karte || !karte.getBoundingClientRect) return null;
    let stil = null;
    try { stil = window.getComputedStyle(karte); } catch (e) { stil = null; }
    if (stil && (stil.display === "none" || stil.visibility === "hidden")) return null;
    const r = karte.getBoundingClientRect();
    if (!r || r.width < 2 || r.height < 2) return null;
    return r;
  }

  /* Abbruch: root merken und spaeter noch einmal versuchen (ein laufender
     Anlauf je root genuegt; ein neuer Aufruf von zeichnen() bleibt davon
     unberuehrt und kann auch so erfolgreich sein). */
  function verzoegertAnstossen(root) {
    if (typeof window === "undefined" || typeof window.setTimeout !== "function") return false;
    if (wartend.has(root)) return true;
    const eintrag = { versuche: 0, timer: null };
    wartend.set(root, eintrag);
    const anlauf = () => {
      eintrag.timer = null;
      if (!root || !root.isConnected) { wartend.delete(root); return; }
      const karte = karteVon(root);
      const r = messbar(karte);
      if (!r) {
        eintrag.versuche++;
        if (eintrag.versuche >= WART_MAX) { wartend.delete(root); return; }
        eintrag.timer = setTimeout(anlauf, WART_MS);
        return;
      }
      wartend.delete(root);
      zeichnen(root);   /* jetzt sichtbar und messbar — ganz normal zeichnen */
    };
    eintrag.timer = setTimeout(anlauf, WART_MS);
    return true;
  }

  /* Nach erfolgreichem Zeichnen: doppelt rAF warten, dann Karten-Groesse
     gegen die beim Zeichnen gemessene vergleichen. Verschoben (Breite/
     Hoehe um mehr als 1 px): noch einmal zeichnen (idempotent), hochstens
     NACH_MAX Mal. Nicht verschoben: fertig. */
  function nachlaufPruefen(root, rect) {
    if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") return;
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (!root || !root.isConnected) return;
      const r = messbar(karteVon(root));
      if (!r) return;   /* inzwischen unsichtbar oder weg — nichts tun */
      if (Math.abs(r.width - rect.width) <= 1 && Math.abs(r.height - rect.height) <= 1) return;
      const n = nachlaeufe.get(root) || 0;
      if (n >= NACH_MAX) return;
      nachlaeufe.set(root, n + 1);
      zeichnen(root, true);
    }));
  }

  function resizeEinrichten() {
    if (resizeListener || typeof window === "undefined") return;
    resizeListener = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        gerendert.forEach((r) => zeichnen(r));
      }, 150);
    };
    window.addEventListener("resize", resizeListener);
  }

  function zeichnen(root, fortsetzung) {
    resizeEinrichten();
    if (typeof document === "undefined" || !root || !root.querySelectorAll) return false;
    const karte = karteVon(root);
    /* Neuer äußerer Anstoß: Nachlauf-Budget der vorherigen Zeichnung weg */
    if (!fortsetzung) nachlaeufe.set(root, 0);

    let ergebnis = false;
    let letzteKarteRect = null;
    /* Bis zu drei Durchgänge. Die Reserve-Spans für Hinweise haben feste
       Plätze mit fester Höhe — Füllen/Leeren verschiebt das Layout nicht.
       Für den Notfall (Ersatz-Span, wenn Reserven ausgehen): verschiebt
       sich das Layout nach einem Durchgang doch, rechnet der nächste
       Durchgang mit dem neuen Layout (angehängte Spans bleiben, also
       konvergiert das spätestens im dritten Durchgang). Zusätzlich
       prüft nachlaufPruefen() nach doppelt rAF, ob sich das Layout
       VERSÄTET hat (KaTeX, aufgehende Details) und stößt dann nach. */
    for (let durchlauf = 0; durchlauf < 3; durchlauf++) {
      /* idempotent: alte Pfeile weg; dynamische Hinweise nur LEEREN —
         die Reserve-Spans bleiben im Fluss (Entfernen änderte das Layout) */
      root.querySelectorAll(".k-pfeil-svg").forEach((el) => el.remove());
      root.querySelectorAll(".k-braucht-dyn").forEach((el) => {
        el.textContent = "";
        el.removeAttribute("data-braucht");
      });

      /* Sichtbarkeit und Maß prüfen — bricht ab, wartet die Karte über
         den verzoegerten Anlauf (R1.2: nie wieder ohne Anlauf abbrechen) */
    let stil = null;
    try { stil = window.getComputedStyle(karte); } catch (e) { stil = null; }
    if (stil && (stil.display === "none" || stil.visibility === "hidden")) {
      verzoegertAnstossen(root);
      return false;
    }
    const karteRect = karte.getBoundingClientRect();
    if (!karteRect || karteRect.width < 2 || karteRect.height < 2) {
      verzoegertAnstossen(root);
      return false;
    }
    letzteKarteRect = karteRect;
    if (!stil || stil.position === "static") karte.style.position = "relative";

    /* Kästchen messen, unsichtbare auslassen, in visuelle Zeilen gruppieren */
    const kasten = Array.from(karte.querySelectorAll(".k-kasten"));
    if (!kasten.length) return false;
    const rootLinks = karteRect.left, rootOben = karteRect.top;
    const eintraege = kasten.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        nr: Number(el.dataset.tech),
        links: r.left - rootLinks, rechts: r.right - rootLinks,
        oben: r.top - rootOben, unten: r.bottom - rootOben,
        r,
      };
    }).filter((m) => m.r.width > 0);
    if (!eintraege.length) return false;
    eintraege.sort((a, b) => (a.r.top - b.r.top) || (a.r.left - b.r.left));
    const zeilen = [];
    /* R1.2: Jedes Kästchen ist seine eigene "visuelle Zeile". Die frühere
       8-px-Gruppierung mischte Koordinaten (m.r.top ist viewport-absolut,
       z.obenTop karten-relativ): die Bedingung war für Kästchen derselben
       Sichtzeile genau rootOben — bei gescrollter Karte (Lexikon nach
       Antippen, rootOben < 0) verschmolzen dadurch ALLE Zeilen zu einer,
       kein Fall A/B ging mehr und jede Kante wurde zum Hinweis (0/19).
       Die Q1-/R1.2-Solle entsprechen dem Einzel-Regime; so zeichnet die
       Karte unabhängig von der Scrollposition immer gleich. */
    eintraege.forEach((m) => {
      zeilen.push({ obenTop: m.oben, untenBoden: m.unten, items: [m] });
    });
    eintraege.forEach((m, i) => {
      m.zeile = i;
    });
    const kastenVonNr = new Map();
    eintraege.forEach((m) => {
      if (!kastenVonNr.has(m.nr)) kastenVonNr.set(m.nr, m);
    });

    /* Kanten sammeln (jede genau einmal) */
    const kanten = [];
    const si = Number(karte.dataset.station);
    if (Number.isInteger(si) && LERNPFAD_STATIONEN[si]) {
      const hier = new Set(LERNPFAD_STATIONEN[si].tech);
      LERNPFAD_STATIONEN[si].tech.forEach((t) => {
        (LERNPFAD_VORAUS[t] || []).forEach((v) => {
          if (hier.has(v) && kastenVonNr.has(v) && kastenVonNr.has(t)) kanten.push([v, t]);
        });
      });
    } else {
      kastenVonNr.forEach((m, t) => {
        (LERNPFAD_VORAUS[t] || []).forEach((v) => {
          if (kastenVonNr.has(v)) kanten.push([v, t]);
        });
      });
    }

    /* ---------- Routing ----------
       Fall A: Ziel in der nächsten visuellen Zeile → senkrechter Pfeil.
       Fall B: Ziel weiter unten → senkrechtes Stück nur in Bahnen, die
       im y-Fenster des Stücks in KEINER durchlaufenen Zeile von einem
       Kästchen berührt werden (Schnittmenge der freien x-Intervalle),
       Gasse bevorzugt, Lanes gegen Überlappung; Horizontalen im
       Zeilenabstand. Passt nichts: Fall C — dynamischer Hinweis im
       Ziel-Kästchen. Jede Kante genau einmal sichtbar. Wege berühren
       kein Kästchen (2 px Einzug, geprüft); das Sicherheitsnetz probiert
       jede gezeichnete Strecke nach wie der Browser-Test. */

    const zehntel = (n) => Math.round(n * 10) / 10;
    const breite = zehntel(karteRect.width);
    const hoehe = zehntel(karteRect.height);
    const EINZUG = 2;          /* Abstand zu Kästchen-Rändern (wie Test) */
    const LANE = 10;           /* Lane-Breite in der Gasse */
    const LUECKE_MIN = 8;      /* Mindesthöhe einer Zeilenlücke für Waagrechte */

    /* Freie x-Intervalle einer Zeile: keine Kästchen (± EINZUG) */
    function freieX(zeileOben, zeileUnten, ausgenommen) {
      const belegt = [];
      zeilen.forEach((z) => {
        z.items.forEach((m) => {
          if (ausgenommen && ausgenommen.has(m)) return;
          if (m.oben < zeileUnten && m.unten > zeileOben) {
            belegt.push([m.links - EINZUG, m.rechts + EINZUG]);
          }
        });
      });
      belegt.sort((a, b) => a[0] - b[0]);
      const frei = [];
      let x = 0;
      for (const [a, b] of belegt) {
        if (a > x) frei.push([x, Math.min(a, breite)]);
        x = Math.max(x, b);
        if (x >= breite) break;
      }
      if (x < breite) frei.push([x, breite]);
      return frei.filter((iv) => iv[1] - iv[0] >= LANE);
    }

    /* Gasse-Intervalle (Mittengasse je Ebene, gemessen, vereinfacht) */
    const gasseIntervalle = [];
    Array.from(karte.querySelectorAll(".k-gasse")).forEach((el) => {
      const r = el.getBoundingClientRect();
      const g = [Math.round((r.left - rootLinks) * 2) / 2, Math.round((r.right - rootLinks) * 2) / 2];
      if (g[1] - g[0] >= LANE &&
          !gasseIntervalle.some((h) => Math.abs(h[0] - g[0]) < 2 && Math.abs(h[1] - g[1]) < 2)) {
        gasseIntervalle.push(g);
      }
    });
    gasseIntervalle.sort((a, b) =>
      Math.abs((a[0] + a[1]) / 2 - breite / 2) - Math.abs((b[0] + b[1]) / 2 - breite / 2));

    /* Freie x-Bahnen im y-Fenster [yA, yB]: kein Kästchen, das das
       Fenster schneidet, ragt hinein (± EINZUG). Das ist die Schnittmenge
       über alle visuellen Zeilen, die das Fenster durchläuft — ein
       senkrechtes Stück in einer solchen Bahn ist in JEDER durchlaufenen
       Zeile frei (Messung gilt, nicht Annahme über die Gasse). */
    function bahnenImFenster(yA, yB, ausgenommen) {
      const belegt = [];
      eintraege.forEach((m) => {
        if (ausgenommen && ausgenommen.has(m)) return;
        if (m.unten + EINZUG > yA && m.oben - EINZUG < yB) {
          belegt.push([m.links - EINZUG, m.rechts + EINZUG]);
        }
      });
      belegt.sort((a, b) => a[0] - b[0]);
      const frei = [];
      let x = 0;
      for (const [a, b] of belegt) {
        if (a > x) frei.push([x, Math.min(a, breite)]);
        x = Math.max(x, b);
        if (x >= breite) break;
      }
      if (x < breite) frei.push([x, breite]);
      return frei.filter((iv) => iv[1] - iv[0] >= LANE);
    }

    /* Lane-Kandidaten für eine Kante: Schnittmengen mit der Gasse zuerst,
       dann freie Bahnen (zur Kartenmitte hin bevorzugt). Zu schmal für
       eine Lane → leerer Liste → Fall C (Hinweis). */
    function laneKandidaten(yA, yB, ausgenommen) {
      const bahnen = bahnenImFenster(yA, yB, ausgenommen);
      const kandidaten = [];
      const gesehen = new Set();
      const add = (x) => {
        const s = Math.round(x);
        if (!gesehen.has(s)) { gesehen.add(s); kandidaten.push(x); }
      };
      gasseIntervalle.forEach(([gl, gr]) => {
        bahnen.forEach(([fl, fr]) => {
          const l = Math.max(gl, fl), r = Math.min(gr, fr);
          for (let x = l + LANE / 2; x + LANE / 2 <= r + 0.01; x += LANE) add(x);
        });
      });
      bahnen.slice().sort((a, b) =>
        Math.abs((a[0] + a[1]) / 2 - breite / 2) - Math.abs((b[0] + b[1]) / 2 - breite / 2))
        .forEach(([fl, fr]) => {
          for (let x = fl + LANE / 2; x + LANE / 2 <= fr + 0.01; x += LANE) add(x);
        });
      return kandidaten;
    }

    /* Berührt eine achsenparallele Strecke ein Kästchen (2 px Einzug)?
       quelle/ziel der Kante sind ausgenommen (Anlauf und Pfeilspitze). */
    function streckeBeruehrt(x1, y1, x2, y2, quell, ziel) {
      const senkrecht = Math.abs(x1 - x2) < 0.01;
      const yA = Math.min(y1, y2), yB = Math.max(y1, y2);
      const xA = Math.min(x1, x2), xB = Math.max(x1, x2);
      for (const m of eintraege) {
        if (m === quell || m === ziel) continue;
        const l = m.links + EINZUG, r = m.rechts - EINZUG;
        const o = m.oben + EINZUG, u = m.unten - EINZUG;
        if (r <= l || u <= o) continue;   /* winziges Kästchen: auslassen */
        if (senkrecht) {
          if (x1 >= l && x1 <= r && yB > o && yA < u) return true;
        } else {
          if (y1 >= o && y1 <= u && xB > l && xA < r) return true;
        }
      }
      return false;
    }

    /* Pfeilspitze (Dreieck, ±4 px) darf kein Kästchen streifen */
    function spitzeFrei(x, yOben, ziel) {
      for (const m of eintraege) {
        if (m === ziel) continue;
        if (x - 4 < m.rechts - EINZUG && x + 4 > m.links + EINZUG &&
            yOben - 7 < m.unten - EINZUG && yOben - 1 > m.oben + EINZUG) return false;
      }
      return true;
    }

    /* Belegung der Zeilenlücken gegen „übereinander liegen": Segmente
       gleicher Art dürfen sich nur bei verwandten Kanten überlappen
       (gleiche Quelle oder gleiches Ziel); Kreuzungen (h × v) sind ok. */
    const luecken = zeilen.map(() => []);
    function verwandt(s, v, t) { return s.v === v || s.t === t; }
    function lueckeFrei(g, seg) {
      if (g < 0 || g >= luecken.length) return false;
      for (const e of luecken[g]) {
        if (e.art !== seg.art) continue;
        if (e.art === "h") {
          if (Math.abs(e.y - seg.y) >= 4) continue;
          if (Math.max(e.x1, seg.x1) >= Math.min(e.x2, seg.x2)) continue;
        } else {
          if (Math.max(e.y1, seg.y1) >= Math.min(e.y2, seg.y2)) continue;
          if (Math.max(e.x1, seg.x1) >= Math.min(e.x2, seg.x2)) continue;
        }
        if (!verwandt(e, seg.v, seg.t)) return false;
      }
      return true;
    }
    function lueckeBelegen(g, seg) { if (g >= 0 && g < luecken.length) luecken[g].push(seg); }

    /* Nutz-y-Positionen in einer Lücke (Zeile g → g+1), von unten */
    function lueckeYs(g) {
      const ys = [];
      const a = zeilen[g].untenBoden + 3, b = zeilen[g + 1].obenTop - 3;
      for (let y = a; y <= b; y += 4) ys.push(y);
      return ys.reverse();   /* unterste bevorzugt */
    }

    /* SVG je Kante (Klassen wie bisher, Test zählt .k-pfeil-svg).
       Gezeichnete Kanten werden fürs Sicherheitsnetz registriert. */
    let pfeile = 0;
    let hinweise = 0;
    let netzTreffer = 0;
    const gezogen = [];
    function pfeilSvg(weg, spitze, v, t, ziel) {
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("class", "k-pfeil-svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("width", breite);
      svg.setAttribute("height", hoehe);
      svg.setAttribute("viewBox", `0 0 ${breite} ${hoehe}`);
      svg.style.position = "absolute";
      svg.style.left = "0";
      svg.style.top = "0";
      svg.style.pointerEvents = "none";
      svg.style.overflow = "visible";
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", weg.map((s, i) => (i ? "L" : "M") + " " +
        zehntel(s[0]) + " " + zehntel(s[1])).join(" "));
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.5");
      p.setAttribute("stroke-linejoin", "round");
      const d = document.createElementNS(svgNS, "polygon");
      d.setAttribute("points", spitze);
      d.setAttribute("fill", "currentColor");
      svg.appendChild(p);
      svg.appendChild(d);
      karte.appendChild(svg);
      gezogen.push({ svg, weg, spitze, v, t, ziel });
      pfeile++;
    }
    const spitzeText = (x, yOben) =>
      `${zehntel(x - 4)},${zehntel(yOben - 7)} ${zehntel(x + 4)},${zehntel(yOben - 7)}` +
      ` ${zehntel(x)},${zehntel(yOben - 1)}`;

    /* Fall C: dynamischer Hinweis im Ziel-Kästchen — füllt die nächste
       freie Reserve (fester Platz, kein Layout-Shift). Nur wenn keine
       Reserve mehr frei ist, wird ein Ersatz-Span angehängt; die
       Stabilitätsschleife rechnet das Layout dann neu ein. */
    function hinweisSetzen(v, t, ziel) {
      let s = ziel.el.querySelector(".k-braucht-dyn:not([data-braucht])");
      if (!s) {
        s = document.createElement("span");
        s.className = "k-braucht k-braucht-dyn";
        const vorZustand = ziel.el.querySelector(".k-zustand");
        ziel.el.insertBefore(s, vorZustand || null);
      }
      s.textContent = `braucht Nr. ${v}`;
      s.setAttribute("data-braucht", String(v));
      hinweise++;
    }

    /* Kantenliste: Fall A zuerst (nächste Zeile), dann Fall B */
    const kantenA = [];
    const kantenB = [];
    kanten.forEach(([v, t]) => {
      const quell = kastenVonNr.get(v);
      const ziel = kastenVonNr.get(t);
      if (!quell || !ziel) return;
      if (ziel.oben <= quell.unten + 2) {
        hinweisSetzen(v, t, ziel);
        return;
      }
      (ziel.zeile === quell.zeile + 1 ? kantenA : kantenB).push([v, t, quell, ziel]);
    });
    kantenB.sort((a, b) => (a[3].zeile - b[3].zeile) || (a[2].zeile - b[2].zeile));

    /* Fall A: senkrechter Pfeil von Unterkante Quelle in Oberkante Ziel */
    kantenA.forEach(([v, t, quell, ziel]) => {
      const g = quell.zeile;
      const von = Math.max(quell.links + EINZUG, ziel.links + EINZUG);
      const bis = Math.min(quell.rechts - EINZUG, ziel.rechts - EINZUG);
      const kandidaten = [];
      if (bis >= von) {
        const mitte = (von + bis) / 2;
        for (let x = mitte; von <= x && x <= bis; x += 10) kandidaten.push(x);
        for (let x = mitte - 10; von <= x && x <= bis; x -= 10) kandidaten.push(x);
      }
      let fertig = false;
      for (const x of kandidaten) {
        const seg = { art: "v", x1: x - 5, x2: x + 5, y1: quell.unten, y2: ziel.oben, v, t };
        if (!lueckeFrei(g, seg)) continue;
        if (streckeBeruehrt(x, quell.unten, x, ziel.oben, quell, ziel)) continue;
        if (!spitzeFrei(x, ziel.oben, ziel)) continue;
        const weg = [[x, quell.unten], [x, ziel.oben]];
        pfeilSvg(weg, spitzeText(x, ziel.oben), v, t, ziel);
        lueckeBelegen(g, seg);
        fertig = true;
        break;
      }
      if (fertig) return;
      /* Umweg über freie Zwischenräume beider Zeilen (Überlappung) */
      const freiQ = freieX(quell.oben, quell.unten, new Set([quell]));
      const freiT = freieX(ziel.oben, ziel.unten, new Set([ziel]));
      const gemeinsam = [];
      freiQ.forEach(([a1, b1]) => freiT.forEach(([a2, b2]) => {
        const a = Math.max(a1, a2), b = Math.min(b1, b2);
        if (b - a >= LANE) {
          const mitte = (a + b) / 2;
          for (let x = mitte; a + 5 <= x && x <= b - 5; x += 10) gemeinsam.push(x);
          for (let x = mitte - 10; a + 5 <= x && x <= b - 5; x -= 10) gemeinsam.push(x);
        }
      }));
      const mitteXY = (quell.links + quell.rechts + ziel.links + ziel.rechts) / 4;
      gemeinsam.sort((p, q) => Math.abs(p - mitteXY) - Math.abs(q - mitteXY));
      const ysG = lueckeYs(g);
      suche: for (const x of gemeinsam) {
        if (!spitzeFrei(x, ziel.oben, ziel)) continue;
        const sx = Math.min(Math.max(x, quell.links + EINZUG), quell.rechts - EINZUG);
        const tx = Math.min(Math.max(x, ziel.links + EINZUG), ziel.rechts - EINZUG);
        for (const y1 of ysG) {
          for (const y2 of ysG) {
            if (y2 <= y1 + 2) continue;
            const segH1 = { art: "h", x1: Math.min(sx, x), x2: Math.max(sx, x), y: y1, v, t };
            const segH2 = { art: "h", x1: Math.min(tx, x), x2: Math.max(tx, x), y: y2, v, t };
            const segV = { art: "v", x1: x - 5, x2: x + 5, y1, y2, v, t };
            if (!lueckeFrei(g, segH1) || !lueckeFrei(g, segH2) || !lueckeFrei(g, segV)) continue;
            const strecken = [
              [sx, quell.unten, sx, y1],
              [sx, y1, x, y1],
              [x, y1, x, y2],
              [x, y2, tx, y2],
              [tx, y2, tx, ziel.oben],
            ];
            if (strecken.some((s) => streckeBeruehrt(s[0], s[1], s[2], s[3], quell, ziel))) continue;
            pfeilSvg(strecken.map((s) => [s[0], s[1]]).concat([[strecken[4][2], strecken[4][3]]]),
              spitzeText(tx, ziel.oben), v, t, ziel);
            lueckeBelegen(g, segH1);
            lueckeBelegen(g, segH2);
            lueckeBelegen(g, segV);
            fertig = true;
            break suche;
          }
        }
      }
      if (!fertig) hinweisSetzen(v, t, ziel);
    });

    /* Fall B: Ziel weiter unten — senkrechtes Stück in einer freien Bahn
       des y-Fensters (Gasse bevorzugt), Horizontalen in den Zeilenlücken.
       Passt keine Bahn: Fall C (Hinweis). */
    const laneBelegung = new Map();   /* gerundetes laneX -> y-Bereiche */
    kantenB.forEach(([v, t, quell, ziel]) => {
      const kandidaten = laneKandidaten(quell.unten, ziel.oben, new Set([quell, ziel]));
      let ok = false;
      for (const laneX of kandidaten) {
        if (ok) break;
        /* Quell-Austritt: erste nutzbare Lücke unter der Quellzeile */
        let austritt = null;
        for (let g = quell.zeile; g < ziel.zeile && !austritt; g++) {
          if (zeilen[g + 1].obenTop - zeilen[g].untenBoden < LUECKE_MIN) continue;
          const sx = Math.min(Math.max(laneX, quell.links + EINZUG), quell.rechts - EINZUG);
          for (const y of lueckeYs(g)) {
            /* Zeilen können sich als Gruppen überlappen (8-px-Regel nach
               Oberkante): ein Lücken-y kann dann ÜBER der Unterkante der
               Quelle liegen. Der Austrittsstubb muss aber ABWÄRTS aus der
               Quelle laufen — sonst rutscht er ins Quell-Kästchen hinein
               (die Vorprüfung sieht es nicht: die Quelle ist ausgenommen,
               das Netz hätte den Pfeil zurückgebaut). */
            if (y < quell.unten + 2) continue;
            const hSeg = { art: "h", x1: Math.min(sx, laneX), x2: Math.max(sx, laneX), y, v, t };
            if (!lueckeFrei(g, hSeg)) continue;
            if (streckeBeruehrt(sx, quell.unten, sx, y, quell, ziel)) continue;
            if (sx !== laneX && streckeBeruehrt(sx, y, laneX, y, quell, ziel)) continue;
            austritt = { g, y, sx, hSeg };
            break;
          }
        }
        if (!austritt) continue;
        /* Ziel-Eintritt: unterste nutzbare Lücke über der Zielzeile */
        let eintritt = null;
        for (let g = ziel.zeile - 1; g >= austritt.g && !eintritt; g--) {
          if (zeilen[g + 1].obenTop - zeilen[g].untenBoden < LUECKE_MIN) continue;
          const tcx = ziel.links + ziel.r.width / 2;
          const tx = Math.min(Math.max(tcx, ziel.links + EINZUG), ziel.rechts - EINZUG);
          for (const y of lueckeYs(g)) {
            if (y < austritt.y) continue;   /* Weg nur abwärts */
            const hSeg = { art: "h", x1: Math.min(tx, laneX), x2: Math.max(tx, laneX), y, v, t };
            if (!lueckeFrei(g, hSeg)) continue;
            if (streckeBeruehrt(tx, y, tx, ziel.oben, quell, ziel)) continue;
            if (tx !== laneX && streckeBeruehrt(laneX, y, tx, y, quell, ziel)) continue;
            eintritt = { g, y, tx, hSeg };
            break;
          }
        }
        if (!eintritt) continue;
        /* Lane y-Bereich: von Austritts-y bis Eintritts-y */
        const y1 = Math.min(austritt.y, eintritt.y);
        const y2 = Math.max(austritt.y, eintritt.y);
        /* Ganzen Weg prüfen, dann zeichnen und belegen */
        const weg = [[austritt.sx, quell.unten], [austritt.sx, austritt.y]];
        if (austritt.sx !== laneX) weg.push([laneX, austritt.y]);
        if (eintritt.y > austritt.y) weg.push([laneX, eintritt.y]);
        if (eintritt.tx !== laneX) weg.push([eintritt.tx, eintritt.y]);
        weg.push([eintritt.tx, ziel.oben]);
        const strecken = [];
        for (let i = 1; i < weg.length; i++) {
          strecken.push([weg[i - 1][0], weg[i - 1][1], weg[i][0], weg[i][1]]);
        }
        if (strecken.some((s) => streckeBeruehrt(s[0], s[1], s[2], s[3], quell, ziel))) continue;
        if (!spitzeFrei(eintritt.tx, ziel.oben, ziel)) continue;
        /* Dieselbe senkrechte Bahn nur für verwandte Kanten (gleiche
           Quelle oder gleiches Ziel) */
        const schl = Math.round(laneX);
        const belegt = laneBelegung.get(schl) || [];
        if (y2 > y1 && belegt.some((e) => e.y1 < y2 && y1 < e.y2 && !verwandt(e, v, t))) continue;
        pfeilSvg(weg, spitzeText(eintritt.tx, ziel.oben), v, t, ziel);
        lueckeBelegen(austritt.g, austritt.hSeg);
        lueckeBelegen(eintritt.g, eintritt.hSeg);
        if (y2 > y1) {
          laneBelegung.set(schl, belegt.concat([{ y1, y2, v, t }]));
          /* Bahnstück je Lücke registrieren, damit spätere senkrechte
             Wege (Fall-A-Umweg) nicht auf dieselbe x-Position fallen */
          for (let g = austritt.g; g <= eintritt.g; g++) {
            lueckeBelegen(g, { art: "v", x1: laneX - 5, x2: laneX + 5,
              y1: Math.max(zeilen[g].untenBoden + 1, y1),
              y2: Math.min(zeilen[g + 1].obenTop - 1, y2), v, t });
          }
        }
        ok = true;
      }
      if (!ok) hinweisSetzen(v, t, ziel);
    });

    /* ---------- Sicherheitsnetz: gezeichnete Strecken nachproben ----------
       Wie der Browser-Test: je SVG-Element alle 2 px entlang des Pfads,
       die äußersten 4 px ausgespart; Kästchen um 2 px verkleinert
       (inklusive Grenzen). Trifft ein Sample ein Kästchen, wird der Pfeil
       zurückgebaut und die Kante als Hinweis gesetzt — das Kantensoll
       (Pfeile + Hinweise = Kantenzahl) bleibt so garantiert erfüllt. */
    const shrunkKaesten = eintraege.map((m) => ({
      l: m.links + EINZUG, t: m.oben + EINZUG, r: m.rechts - EINZUG, b: m.unten - EINZUG,
    }));
    function probe(punkte) {
      const pts = punkte.map(([x, y]) => [zehntel(x), zehntel(y)]);
      let len = 0;
      const teile = [];
      for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        teile.push(l);
        len += l;
      }
      for (let d = 4; d <= len - 4; d += 2) {
        let rest = d;
        let px = pts[pts.length - 1][0], py = pts[pts.length - 1][1];
        for (let i = 0; i < teile.length; i++) {
          if (rest <= teile[i]) {
            const f = teile[i] ? rest / teile[i] : 0;
            px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
            py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
            break;
          }
          rest -= teile[i];
        }
        for (const k of shrunkKaesten) {
          if (px >= k.l && px <= k.r && py >= k.t && py <= k.b) return true;
        }
      }
      return false;
    }
    for (const g of gezogen) {
      if (!g.weg) continue;
      const spitzePunkte = g.spitze.split(" ").map((s) => s.split(",").map(Number));
      /* polygon: die Form ist geschlossen — Schlusskante mitprobieren */
      if (probe(g.weg) || probe(spitzePunkte.concat([spitzePunkte[0]]))) {
        g.svg.remove();
        hinweisSetzen(g.v, g.t, g.ziel);
        pfeile--;
        netzTreffer++;
        g.weg = null;
      }
    }
    karte.dataset.pfeilnetz = String(netzTreffer);

    /* Stabilität: Hat das Füllen der Hinweise das Layout verschoben?
       (Reserven verhindern das; der Ersatz-Span ist der Restfall.) Nur
       dann noch einmal mit dem neuen Layout zeichnen. */
    let stabil = true;
    for (const m of eintraege) {
      const r = m.el.getBoundingClientRect();
      if (Math.abs(r.left - rootLinks - m.links) > 0.5 ||
          Math.abs(r.top - rootOben - m.oben) > 0.5 ||
          Math.abs(r.right - rootLinks - m.rechts) > 0.5 ||
          Math.abs(r.bottom - rootOben - m.unten) > 0.5) {
        stabil = false;
        break;
      }
    }
    ergebnis = pfeile > 0;
    if (ergebnis) {
      gerendert.add(root);
      /* R1.2: nach dem Zeichnen prüfen, ob das Layout sich verschiebt
         (KaTeX rendert, Details öffnen sich) — dann idempotent nachziehen */
      nachlaufPruefen(root, letzteKarteRect);
    }
    if (stabil) break;
    }
    return ergebnis;
  }

  /* ---------- 5) Voraussetzungen → diese Technik → Nachfolger ----------
     Für das geöffnete Lexikon-Detail. Zeichnen ohne Messung: Reine
     HTML-Struktur mit ↓-Zeilen. Kästchen sind <button> (Tastatur-Fokus,
     Klick über Delegation in app.js). Voraussetzungen immer alle (auch
     aus anderen Stationen) mit „Nr. x · Station y", geschaffte mit ✓,
     fehlende (nicht geschafft) mit ○ — wie in AUFTRAG P3.4. Nachfolger
     mit ihrem zustand-Zeichen (auch 🔒) und ebenfalls Stationsnummer.
     Kein Nachfolger: unterster Pfeil und „kommt später" entfallen ganz.
     Kein Zustand ohne Zeichen. */

  function ketteHtml(nr) {
    const vor = LERNPFAD_VORAUS[nr] || [];
    const nach = Object.keys(LERNPFAD_VORAUS).map(Number)
      .filter((k) => (LERNPFAD_VORAUS[k] || []).includes(nr))
      .sort((a, b) => a - b);
    const t = LP_TECHNIKEN[nr];
    const titel = t ? t.titel : `Technik ${nr}`;
    const z = zustand(nr);
    /* Stationsnummer konsistent, auch innerhalb derselben Station */
    const sub = (x) => {
      const s = LERNPFAD.stationVonNr(x);
      return s >= 0 ? `Nr. ${x} · Station ${s + 1}` : `Nr. ${x}`;
    };

    let html = `<div class="kette">`;
    if (vor.length) {
      html += `<div class="ketten-zeile">`;
      vor.forEach((v) => {
        const geschafft = LERNPFAD.istGeschafft(v);
        const tv = LP_TECHNIKEN[v];
        const titelV = tv ? tv.titel : `Technik ${v}`;
        html += `<button type="button" class="kette-kasten ${geschafft ? "beherrscht" : "offen"}"` +
          ` data-tech="${v}">` +
          `${geschafft ? "✓" : "○"} ${titelV} <span class="kette-sub">${sub(v)}</span></button>`;
      });
      html += `</div>`;
      html += `<div class="kette-pfeil" aria-hidden="true">↓</div>`;
    } else {
      html += `<p class="kette-leer">keine Voraussetzungen</p>`;
    }

    html += `<button type="button" class="kette-kasten kette-hier ${z.klasse}"` +
      ` data-tech="${nr}">${z.zeichen} ${titel} (du bist hier)</button>`;

    if (nach.length) {
      html += `<div class="kette-pfeil" aria-hidden="true">↓</div>`;
      html += `<div class="ketten-zeile">`;
      nach.forEach((k) => {
        const zk = zustand(k);
        const tk = LP_TECHNIKEN[k];
        const titelK = tk ? tk.titel : `Technik ${k}`;
        html += `<button type="button" class="kette-kasten ${zk.klasse}" data-tech="${k}">` +
          `${zk.zeichen} ${titelK} <span class="kette-sub">${sub(k)}</span></button>`;
      });
      html += `</div>`;
    }
    /* kein Nachfolger: unterster kette-pfeil und „kommt später" entfallen */
    html += `</div>`;
    return html;
  }

  /* ---------- 6) Übersicht aller Stationen untereinander ----------
     Je Station ein Button (Tastatur bedienbar) mit Zustandsklasse:
     gesperrt, solange die Station zu ist, beherrscht, wenn alle
     Techniken beherrscht sind, sonst offen. Geschlossene Stationen
     bekommen 🔒 im Text, die aktuelle zusätzlich "→" vorne und die
     Klasse u-aktuell (auch als Text für Vorleseprogramme). */

  function uebersichtHtml(aktuellIdx) {
    let html = "";
    LERNPFAD_STATIONEN.forEach((st, i) => {
      const beherrscht = st.tech.filter((nr) => LERNPFAD.istBeherrscht(nr)).length;
      const offen = LERNPFAD.istStationOffen(i);
      const alle = st.tech.length > 0 && st.tech.every((nr) => LERNPFAD.istBeherrscht(nr));
      const klasse = !offen ? "gesperrt" : alle ? "beherrscht" : "offen";
      const aktuell = i === aktuellIdx;
      const vorne = aktuell ? `→ <span class="unsichtbar-text">aktuelle Station</span>` : "";
      if (i > 0) html += `<div class="u-pfeil" aria-hidden="true">↓</div>`;
      html += `<button type="button" class="u-kasten ${klasse}${aktuell ? " u-aktuell" : ""}" data-station="${i}">` +
        `${vorne}Station ${i + 1}: ${st.titel} · ${beherrscht}/${st.tech.length} beherrscht${offen ? "" : " 🔒"}</button>`;
    });
    return html;
  }

  return { zustand, ebenen, stationHtml, zeichnen, ketteHtml, uebersichtHtml };
})();
