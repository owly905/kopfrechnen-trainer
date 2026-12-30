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

  /* ---------- 3) Karten-HTML einer Station (ohne Pfeile) ----------
     Die Pfeile macht zeichnen(root) nach dem Einfügen ins DOM.
     opts.glanz = true ergänzt "k-aktuell" an der Karte der aktuellen
     Station (LERNPFAD.aktuelleStation()). */

  function stationHtml(stationIdx, opts) {
    opts = opts || {};
    const st = LERNPFAD_STATIONEN[stationIdx];
    if (!st) return "";
    const hier = new Set(st.tech);
    const ebenenListe = ebenen(stationIdx);
    const aktuell = opts.glanz === true && LERNPFAD.aktuelleStation() === stationIdx;

    let html = `<div class="station-karte${aktuell ? " k-aktuell" : ""}" data-station="${stationIdx}">`;
    ebenenListe.forEach((zeile, e) => {
      const stil = e < ebenenListe.length - 1 ? ' style="margin-bottom:44px"' : "";
      html += `<div class="k-ebene"${stil}>`;
      zeile.forEach((nr, i) => {
        const t = LP_TECHNIKEN[nr];
        const titel = t ? t.titel : `Technik ${nr}`;
        const z = zustand(nr);
        html += `<button type="button" class="k-kasten ${z.klasse}" data-tech="${nr}"` +
          ` data-ebene="${e}" data-ort="${i}" title="${titel} — ${z.text}">`;
        html += `<span class="k-titel">${titel}</span>`;
        html += `<span class="k-nr">Nr. ${nr}</span>`;
        /* Voraussetzungen aus anderen Stationen: als Hinweis, kein Pfeil */
        const ausser = (LERNPFAD_VORAUS[nr] || []).filter((v) => !hier.has(v));
        if (ausser.length) {
          const braucht = ausser.map((v) => {
            const stat = LERNPFAD.stationVonNr(v);
            return stat >= 0 ? `braucht Nr. ${v}, Station ${stat + 1}` : `braucht Nr. ${v}`;
          });
          html += `<span class="k-braucht">${braucht.join(", ")}</span>`;
        }
        html += `<span class="k-zustand" aria-hidden="true">${z.zeichen}</span>` +
          `<span class="unsichtbar-text">${z.text}</span>`;
        html += `</button>`;
      });
      html += `</div>`;
    });
    html += `</div>`;
    return html;
  }

  /* ---------- 4) Pfeile zeichnen (messen + SVG) ----------
     Nur Kanten INNERHALB der Station: v → t, wenn v in LERNPFAD_VORAUS[t]
     liegt und beide in derselben Station stehen. Jede Kante genau einmal.
     Ist root unsichtbar oder ohne Maß, wird nichts gezeichnet — der
     Aufrufer ruft erneut, sobald sichtbar. Idempotent: alte .k-pfeil-svg
     werden zuerst entfernt. Beim ersten Aufruf ein globaler
     resize-Listener (Debounce 150 ms), der alle gerenderten Karten neu
     zeichnet. */

  const svgNS = "http://www.w3.org/2000/svg";
  const gerendert = new Set();
  let resizeListener = null;
  let resizeTimer = null;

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

  function zeichnen(root) {
    resizeEinrichten();
    if (typeof document === "undefined" || !root || !root.querySelectorAll) return false;
    const karte = root.classList && root.classList.contains("station-karte")
      ? root
      : (root.querySelector(".station-karte") || root);
    /* idempotent: alte Pfeile weg */
    root.querySelectorAll(".k-pfeil-svg").forEach((el) => el.remove());

    /* Sichtbarkeit und Maß prüfen */
    let stil = null;
    try { stil = window.getComputedStyle(karte); } catch (e) { stil = null; }
    if (stil && (stil.display === "none" || stil.visibility === "hidden")) return false;
    const karteRect = karte.getBoundingClientRect();
    if (!karteRect || karteRect.width < 2 || karteRect.height < 2) return false;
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
    eintraege.forEach((m) => {
      const z = zeilen[zeilen.length - 1];
      if (z && m.r.top - z.obenTop < 8) {
        z.items.push(m);
        z.obenTop = Math.min(z.obenTop, m.r.top - rootOben);
        z.untenBoden = Math.max(z.untenBoden, m.r.bottom - rootOben);
      } else {
        zeilen.push({ obenTop: m.r.top - rootOben, untenBoden: m.r.bottom - rootOben, items: [m] });
      }
    });
    eintraege.forEach((m) => {
      m.zeile = zeilen.findIndex((z) => z.items.includes(m));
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

    const zehntel = (n) => Math.round(n * 10) / 10;
    const breite = zehntel(karteRect.width);
    const hoehe = zehntel(karteRect.height);
    let gezeichnet = false;

    kanten.forEach(([v, t]) => {
      const quell = kastenVonNr.get(v);
      const ziel = kastenVonNr.get(t);
      const sx = zehntel(quell.links + quell.r.width / 2);
      const tx = zehntel(ziel.links + ziel.r.width / 2);
      const syUnten = zehntel(quell.unten);
      const tyOben = zehntel(ziel.oben);
      if (tyOben <= syUnten + 2) return;   /* Ziel nicht unter dem Quell: nichts zeichnen */

      /* Horizontale Strecke in den Zeilenabstand: direkt unter der
         Quell-Zeile beginnen; kreuzt der Abstieg zum Ziel ein Kästchen
         der dazwischenliegenden Zeilen, nächsten freien Streifen nehmen. */
      let gapY = null;
      for (let g = quell.zeile; g < ziel.zeile; g++) {
        const y = (zeilen[g].untenBoden + zeilen[g + 1].obenTop) / 2;
        let kreuzt = false;
        for (let r2 = g + 1; r2 < ziel.zeile && !kreuzt; r2++) {
          for (const m of zeilen[r2].items) {
            if (tx > m.links - 2 && tx < m.rechts + 2 && m.oben < tyOben) {
              kreuzt = true;
              break;
            }
          }
        }
        if (!kreuzt) { gapY = y; break; }
      }
      if (gapY == null) gapY = (syUnten + tyOben) / 2;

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
      const weg = document.createElementNS(svgNS, "path");
      weg.setAttribute("d", `M ${sx} ${syUnten} L ${sx} ${zehntel(gapY)}` +
        ` L ${tx} ${zehntel(gapY)} L ${tx} ${tyOben - 6}`);
      weg.setAttribute("fill", "none");
      weg.setAttribute("stroke", "currentColor");
      weg.setAttribute("stroke-width", "1.5");
      weg.setAttribute("stroke-linejoin", "round");
      const spitze = document.createElementNS(svgNS, "polygon");
      spitze.setAttribute("points", `${tx - 4},${tyOben - 7} ${tx + 4},${tyOben - 7} ${tx},${tyOben - 1}`);
      spitze.setAttribute("fill", "currentColor");
      svg.appendChild(weg);
      svg.appendChild(spitze);
      karte.appendChild(svg);
      gezeichnet = true;
    });

    if (gezeichnet) gerendert.add(root);
    return gezeichnet;
  }

  /* ---------- 5) Voraussetzungen → diese Technik → Nachfolger ----------
     Für das geöffnete Lexikon-Detail. Zeichnen ohne Messung: Reine
     HTML-Struktur mit ↓-Zeilen. Voraussetzungen immer alle (auch aus
     anderen Stationen, mit Stationsnummer); geschaffte mit ✓, fehlende
     (nicht geschafft) mit ○ — wie in AUFTRAG P3.4. Nachfolger mit ihrem
     zustand-Zeichen (auch 🔒). Kein Zustand ohne Zeichen. */

  function ketteHtml(nr) {
    const vor = LERNPFAD_VORAUS[nr] || [];
    const nach = Object.keys(LERNPFAD_VORAUS).map(Number)
      .filter((k) => (LERNPFAD_VORAUS[k] || []).includes(nr))
      .sort((a, b) => a - b);
    const t = LP_TECHNIKEN[nr];
    const titel = t ? t.titel : `Technik ${nr}`;
    const z = zustand(nr);

    let html = `<div class="kette">`;
    if (vor.length) {
      html += `<div class="ketten-zeile">`;
      vor.forEach((v) => {
        const geschafft = LERNPFAD.istGeschafft(v);
        const tv = LP_TECHNIKEN[v];
        const titelV = tv ? tv.titel : `Technik ${v}`;
        const s = LERNPFAD.stationVonNr(v);
        const sub = s >= 0 ? `Nr. ${v} · Station ${s + 1}` : `Nr. ${v}`;
        html += `<span class="kette-kasten ${geschafft ? "beherrscht" : "offen"}" data-tech="${v}">` +
          `${geschafft ? "✓" : "○"} ${titelV} <span class="kette-sub">${sub}</span></span>`;
      });
      html += `</div>`;
      html += `<div class="kette-pfeil" aria-hidden="true">↓</div>`;
    } else {
      html += `<p class="kette-leer">keine Voraussetzungen</p>`;
    }

    html += `<span class="kette-kasten kette-hier ${z.klasse}" data-tech="${nr}">` +
      `${z.zeichen} ${titel} (du bist hier)</span>`;

    html += `<div class="kette-pfeil" aria-hidden="true">↓</div>`;
    if (nach.length) {
      html += `<div class="ketten-zeile">`;
      nach.forEach((k) => {
        const zk = zustand(k);
        const tk = LP_TECHNIKEN[k];
        const titelK = tk ? tk.titel : `Technik ${k}`;
        html += `<span class="kette-kasten ${zk.klasse}" data-tech="${k}">${zk.zeichen} ${titelK}</span>`;
      });
      html += `</div>`;
    } else {
      html += `<p class="kette-leer">kommt später</p>`;
    }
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
