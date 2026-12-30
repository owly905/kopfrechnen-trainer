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

  /* ---------- 2b) Plan der Karte (aus Karten-Muster.js) ----------
     Reihenfolge: Voraussetzung immer über der Technik, möglichst wenige
     gleichzeitige Spuren (Lanes), dann kurze Pfeile. Deterministisch:
     gleiche Daten, gleiche Karte (gierige Bau-Regeln mit festem
     Gleichstand-Bruch, Nachbessern nimmt nur streng Besseres).
     Eine Spur je Ausgangs-Technik; Quellen mit überlappendem
     Zeilen-Fenster liegen auf verschiedenen Lanes, höchstens 5. */

  const FARBEEN = ["#818cf8", "#fbbf24", "#34d399", "#f472b6", "#38bdf8", "#fb923c"];
  const LANE_PX = 15;

  /* Linker Rand für die Pfeil-Spuren: 10 px plus je Spur 15 px */
  function kartenRand(n) { return 10 + n * LANE_PX; }

  const planCache = new Map();

  function kartenPlan(stationIdx) {
    if (planCache.has(stationIdx)) return planCache.get(stationIdx);
    const st = LERNPFAD_STATIONEN[stationIdx];
    const T = st ? st.tech : [];
    const set = new Set(T);
    const par = {};
    const kids = {};
    T.forEach((n) => {
      par[n] = (LERNPFAD_VORAUS[n] || []).filter((v) => set.has(v));
      par[n].forEach((p) => { (kids[p] = kids[p] || []).push(n); });
    });

    /* Reihenfolge bauen: gierig unter drei Start-Regeln */
    const bau = (reg) => {
      const ord = [];
      while (ord.length < T.length) {
        const fr = T.filter((n) => !ord.includes(n) && par[n].every((p) => ord.includes(p)));
        const rest = (p) => (kids[p] || []).filter((k) => !ord.includes(k)).length;
        const w = (n) => {
          const ps = par[n];
          const zu = ps.filter((p) => rest(p) === 1).length;
          const auf = (kids[n] || []).length ? 1 : 0;
          const letzte = ps.length ? Math.max(...ps.map((p) => ord.indexOf(p))) : -1;
          return reg === 0 ? letzte * 10 + zu - auf * 0.5
            : reg === 1 ? (zu - auf) * 100 + letzte
            : (ps.length ? 50 : 0) + (zu - auf) * 20 + letzte;
        };
        fr.sort((a, b) => w(b) - w(a) || T.indexOf(a) - T.indexOf(b));
        ord.push(fr[0]);
      }
      return ord;
    };

    /* Maß: gleichzeitige Spuren m, Summe der Spur-Längen l */
    const mass = (o) => {
      const pos = {};
      o.forEach((n, j) => { pos[n] = j; });
      let m = 0;
      let l = 0;
      const S = o.filter((n) => kids[n]).map((n) => ({
        n, a: pos[n], e: Math.max(...kids[n].map((k) => pos[k])),
      }));
      for (let j = 0; j < o.length; j++) {
        m = Math.max(m, S.filter((s) => s.a <= j && s.e > j).length);
      }
      S.forEach((s) => { l += s.e - s.a; });
      return { m, l, S };
    };

    /* Nachbessern: einzelne Technik verschieben, solange es besser wird */
    let best = null;
    for (const r of [0, 1, 2]) {
      let o = bau(r);
      let q = mass(o);
      let v = q.m * 1000 + q.l;
      let b = true;
      while (b) {
        b = false;
        for (let a = 0; a < o.length && !b; a++) {
          for (let z = 0; z < o.length && !b; z++) {
            if (a === z) continue;
            const p = o.slice();
            const [x] = p.splice(a, 1);
            p.splice(z, 0, x);
            if (!p.every((n, j) => par[n].every((u) => p.indexOf(u) < j))) continue;
            const y = mass(p);
            const w2 = y.m * 1000 + y.l;
            if (w2 < v) { o = p; q = y; v = w2; b = true; }
          }
        }
      }
      if (!best || v < best.v) best = { v, o, q };
    }

    /* Lanes: kurze Pfeile nah am Kästchen zuerst; überlappende
       Zeilen-Fenster bekommen verschiedene Lanes */
    const sp = {};
    best.q.S.slice().sort((a, b) => (a.e - a.a) - (b.e - b.a)).forEach((s) => {
      let k = 0;
      while (best.q.S.some((t) => sp[t.n] === k && t.a < s.e && s.a < t.e)) k++;
      sp[s.n] = k;
    });

    const erg = {
      ordnung: best.o,
      par,
      kids,
      sp,
      n: Math.max(0, ...Object.values(sp)) + 1,
    };
    planCache.set(stationIdx, erg);
    return erg;
  }
  /* ---------- 3) Karten-HTML einer Station (eine Spalte, ohne Pfeile) ----------
     Eine Spalte: jede Technik ein Kästchen über die volle Breite,
     untereinander; die Reihenfolge liefert kartenPlan (Voraussetzung
     immer über der Technik, wenige Spuren, kurze Pfeile — wie im
     Muster). Über padding-left bleibt links Platz für die Pfeil-Spuren,
     die zeichnen() malt (10 px + 15 px je Spur). „braucht Nr. v
     (Station s)" steht nur für Voraussetzungen aus ANDEREN Stationen im
     Kästchen; Kanten innerhalb der Station werden Pfeile.
     R1.3: weiche Trennstellen für lange Komposita in den Kästchen-Titeln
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
    const plan = kartenPlan(stationIdx);
    const aktuell = opts.glanz === true && LERNPFAD.aktuelleStation() === stationIdx;

    let html = `<div class="station-karte${aktuell ? " k-aktuell" : ""}"` +
      ` lang="de" data-station="${stationIdx}" style="padding-left:${kartenRand(plan.n)}px">`;
    plan.ordnung.forEach((nr) => {
      const t = LP_TECHNIKEN[nr];
      const titel = t ? t.titel : `Technik ${nr}`;
      const z = zustand(nr);
      html += `<button type="button" class="k-kasten ${z.klasse}" data-tech="${nr}"` +
        ` title="${titel} — ${z.text}">`;
      html += `<span class="k-titel">${trennbar(titel)}</span>`;
      html += `<span class="k-nr">Nr. ${nr}</span>`;
      /* T3.3: die Stufe mit derselben Punktreihe samt Strich — die
         gespeicherte Stufe, von den Sperren gekappt (wie die nächste
         Aufgabe). Vorlese-Text unsichtbar, Punkte aria-hidden. */
      const stufeK = t ? LERNPFAD.stufeFuer(nr, STATS.stufe(t.key)) : 1;
      html += `<span class="k-stufe" aria-hidden="true">` +
        SCHWIERIGKEIT.reiheHtml(stufeK, SCHWIERIGKEIT.WERTE.stufeMax, SCHWIERIGKEIT.WERTE.stufeGeschafft - 1) +
        `</span><span class="unsichtbar-text">Stufe ${stufeK} von ${SCHWIERIGKEIT.WERTE.stufeMax}</span>`;
      /* Voraussetzungen aus anderen Stationen: als Hinweis, kein Pfeil.
         AUFTRAG S0.2: erste Queraussetzer-Zeile „braucht Nr. v (Station
         s)", jede weitere im selben Kästchen „braucht auch Nr. v
         (Station s)" — je Queraussetzer eine eigene Zeile. */
      const quer = (LERNPFAD_VORAUS[nr] || [])
        .filter((v) => LERNPFAD.stationVonNr(v) !== stationIdx);
      quer.forEach((v, i) => {
        const s = LERNPFAD.stationVonNr(v);
        const auch = i > 0 ? "auch " : "";
        html += `<span class="k-braucht">braucht ${auch}Nr. ${v}` +
          (s >= 0 ? ` (Station ${s + 1})` : "") + `</span>`;
      });
      html += `<span class="k-zustand" aria-hidden="true">${z.zeichen}</span>` +
        `<span class="unsichtbar-text">${z.text}</span>`;
      html += `</button>`;
    });
    html += `</div>`;
    return html;
  }

  /* ---------- 4) Pfeil-Spuren zeichnen (messen + SVG) ----------
     Wie im Muster (karten-muster.html): links von den Kästchen läuft je
     Ausgangs-Technik eine Spur — Punkt am Kästchen, Linie nach unten in
     der eigenen Lane, Abzweige mit Pfeilspitze zu allen Zielen; mehrere
     Pfeile ins selbe Kästchen kommen untereinander an (Oberkante + 16 px
     + 13 px je weiterem). Benachbarte Spuren verschiedene Farben;
     Kreuzungen bekommen eine kleine Lücke in der durchquerenden Linie
     (die wird vor dem Überqueren in Hintergrundfarbe breit
     nachgezeichnet — so malt es das Muster).
     Eine Kante = ein .k-pfeil-svg (der Test zählt sie): Spur-Zug und
     Schatten liegen im SVG der Kante zum untersten Ziel, die übrigen
     Kanten derselben Spur tragen nur ihre Pfeilspitze — die Geometrie
     ist exakt die des Musters. Spuren bleiben links von den Kästchen
     (Kästchen starten bei padding-left), Spitzen enden an der linken
     Kante des Ziel-Kästchens, nichts ragt aus der Karte.
     Idempotent: alte .k-pfeil-svg werden entfernt. R1.2: verzoegerter
     Anlauf (unsichtbar oder kleiner als 2 px → Warteliste) und
     Stabilitäts-Nachlauf (nach doppelt rAF Karten-Größe vergleichen,
     idempotent nachziehen, höchstens 3×) + globaler resize-Listener
     (Debounce 150 ms), der alle gerenderten Karten neu zeichnet. */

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

    /* idempotent: alte Spur-SVGs weg — jedes Mal wird komplett neu
       gemessen und gemalt (Daten sind statisch, das Ergebnis gleich) */
    root.querySelectorAll(".k-pfeil-svg").forEach((el) => el.remove());

    /* Sichtbar und messbar? Sonst verzoegerter Anlauf (R1.2). */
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
    if (!stil || stil.position === "static") karte.style.position = "relative";

    /* Kästchen messen (unsichtbare auslassen) */
    const kasten = Array.from(karte.querySelectorAll(".k-kasten"));
    if (!kasten.length) return false;
    const links0 = karteRect.left, oben0 = karteRect.top;
    const zehntel = (n) => Math.round(n * 10) / 10;
    const box = new Map();
    kasten.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r || r.width <= 0) return;
      box.set(Number(el.dataset.tech), {
        oben: zehntel(r.top - oben0), unten: zehntel(r.bottom - oben0),
      });
    });
    if (!box.size) return false;

    const si = Number(karte.dataset.station);
    if (!Number.isInteger(si) || !LERNPFAD_STATIONEN[si]) return false;
    const plan = kartenPlan(si);
    const rand = kartenRand(plan.n);
    const breite = zehntel(karteRect.width);
    const hoehe = zehntel(karteRect.height);

    /* Hintergrundfarbe für die Kreuzungs-Lücken: die erste nicht
       transparente Fläche von der Karte aufwärts (Muster: Karten-
       Hintergrund; im Lexikon die Gruppe, sonst die Seite). */
    let hintergrund = "#0f172a";
    for (let el = karte; el; el = el.parentElement) {
      let farbe = "";
      try { farbe = getComputedStyle(el).backgroundColor; } catch (e) { farbe = ""; }
      if (farbe && farbe !== "transparent" && farbe !== "rgba(0, 0, 0, 0)") {
        hintergrund = farbe;
        break;
      }
    }

    const machSvg = () => {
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
      karte.appendChild(svg);
      return svg;
    };
    const machPfad = (svg, d, strich, dick) => {
      const p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", strich);
      p.setAttribute("stroke-width", dick);
      svg.appendChild(p);
    };
    const machPunkt = (svg, punktY, farbe) => {
      const c = document.createElementNS(svgNS, "circle");
      c.setAttribute("cx", zehntel(rand));
      c.setAttribute("cy", zehntel(punktY));
      c.setAttribute("r", "3.5");
      c.setAttribute("fill", farbe);
      svg.appendChild(c);
    };
    const machSpitze = (svg, y, farbe) => {
      const d = document.createElementNS(svgNS, "path");
      d.setAttribute("d", `M${zehntel(rand)} ${zehntel(y)}l-8 -4.5v9z`);
      d.setAttribute("fill", farbe);
      svg.appendChild(d);
    };

    /* Je Ausgangs-Technik eine Spur — Reihenfolge wie im Muster (die
       Schlüssel von kids entstehen in Technik-Reihenfolge): spätere
       Spuren schneiden frühere mit Lücke (breiter Schatten in
       Hintergrundfarbe unter der eigenen Linie). */
    Object.keys(plan.kids).forEach((schluessel) => {
      const v = Number(schluessel);
      const quelle = box.get(v);
      if (!quelle) return;
      const l = plan.sp[v];
      const farbe = FARBEEN[l % FARBEEN.length];
      const X = rand - 14 - l * 15;
      const y0 = quelle.unten - 12;
      /* Ankunfts-y je Ziel (wie Muster): Oberkante + 16 + 13 je weiterem
         Pfeil ins selbe Kästchen; Reihenfolge der Spuren am Ziel nach
         Lane absteigend. */
      const ankunft = [];
      plan.kids[schluessel].forEach((t) => {
        const ziel = box.get(t);
        if (!ziel) return;
        const ps = (plan.par[t] || []).slice()
          .sort((a, b) => (plan.sp[b] || 0) - (plan.sp[a] || 0));
        const i = ps.indexOf(v);
        ankunft.push({ t, y: ziel.oben + 16 + i * 13 });
      });
      if (!ankunft.length) return;
      const e = Math.max(...ankunft.map((a) => a.y));
      /* Spur-Zug: Punkt am Kästchen, runter die Lane, Abzweige zu allen
         Zielen; der unterste Ziel-Ankunft ist das Ende des Hauptzugs. */
      let q = `M${zehntel(rand)} ${zehntel(y0)}H${zehntel(X + 6)}` +
        `Q${zehntel(X)} ${zehntel(y0)} ${zehntel(X)} ${zehntel(y0 + 6)}` +
        `V${zehntel(e - 6)}Q${zehntel(X)} ${zehntel(e)} ${zehntel(X + 6)} ${zehntel(e)}` +
        `H${zehntel(rand - 6)}`;
      ankunft.forEach((a) => {
        if (a.y !== e) {
          q += `M${zehntel(X)} ${zehntel(a.y - 6)}Q${zehntel(X)} ${zehntel(a.y)} ` +
            `${zehntel(X + 6)} ${zehntel(a.y)}H${zehntel(rand - 6)}`;
        }
      });
      /* Ein SVG je Kante: Spur-Zug (+ Schatten + Punkt) ins SVG der Kante
         zum untersten Ziel; die übrigen Kanten tragen nur ihre Spitze. */
      let zug = false;
      ankunft.forEach((a) => {
        const svg = machSvg();
        if (!zug && a.y === e) {
          zug = true;
          machPfad(svg, q, hintergrund, 6);
          machPfad(svg, q, farbe, 2);
          machPunkt(svg, y0, farbe);
        }
        machSpitze(svg, a.y, farbe);
      });
    });

    gerendert.add(root);
    /* R1.2: nach dem Zeichnen prüfen, ob das Layout sich verschiebt
       (KaTeX rendert, Details öffnen sich) — dann idempotent nachziehen */
    nachlaufPruefen(root, karteRect);
    return true;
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
