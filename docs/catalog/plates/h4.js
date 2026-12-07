"use strict";
// H4 · Air: Level 2 screen for air quality and ventilation. The psychrometric chart is the state-space plot of every room.
PLATES.push({
  id: "h4", half: "home", level: 2, W: 1280, H: 800,
  title: "Air",
  kicker: "Home · Level 2 subsystem · wall panel 1280 × 800",
  intro: "Where the house's air is run: every room's temperature and moisture on one psychrometric chart, CO2 and humidity against each room's own limits, and the ventilation plant. Shown an hour after a shower: the bath is drying out and its window glass is 1 K above the dew point, which is an advisory, not a caution, because the extract fan is already dealing with it.",
  patterns: {
    "PL-6": "The psychrometric chart is a state-space plot: each room is a point at its temperature and humidity ratio, with a 24-hour trail that brightens towards the present. The excursions to the left are the night setback; the bath's tall loop is the shower.",
    "PL-11": "The comfort zone is drawn as an operating window on the two axes, outlined thinly and named in place; a room's distance from its edge is read directly.",
    "AN-7": "Relative-humidity curves are reference lines in blue, each named on the curve itself.",
    "RD-10": "One row per room, drawn identically: humidity and CO2 on shared fixed scales, so the odd room is seen without reading numbers.",
    "RD-4": "Humidity is a range bar: the bracket is that room's allowed band, the thin span is what it did in 24 hours, the mark is now.",
    "RD-3": "CO2 is a limit bar from outdoor air to 2000 ppm, one segment per 100 ppm, with the 1000 and 1400 limits as ticks.",
    "RD-7": "Condensation margin: the bath's dew point and its window glass on one temperature scale, with the gap between them drawn and measured.",
    "AL-4": "The advisory says what is close and that nothing is needed yet: the fan is running and the margin is widening.",
    "AL-6": "The evidence is on the chart as well: the bath's dew point is constructed on the saturation curve next to the glass temperature.",
    "CT-2": "Ventilation mode is a row of pills with the current mode lit; options within the screen are numbered B1 to B6.",
  },
  rules: [
    ["H1", "Level 2: one subsystem, its values in context and its controls. The sidebar keeps the other functions' states in view."],
    ["G1", "Every scale is fixed and physical: 10 to 30 °C, 0 to 16 g/kg, 0 to 100 % RH, 400 to 2000 ppm. Outside air is colder than the chart reaches, so it enters at the left edge with an off-scale bug instead of stretching the axis."],
    ["G4", "The alert depends on a relationship, so both values share one scale and the gap carries the number."],
    ["G3", "The room without data keeps its row, dim, with the age of its last report. It is not plotted."],
    ["C2", "Nothing is out of limits, so nothing is yellow. The advisory is blue and changes no bar."],
  ],
  render() {
    const { C, T, R, Ln, Ci, G, lab, study, val, frame, sec, readout, seg, bug, bracket, alertBand, pill, poly, clip, fmt, lin, mix, tw, hm } = LC;
    const b = [];
    // ---------------------------------------------------------------- model (Magnus, p = 1013 hPa)
    const P0 = 1013, es = (t) => 6.112 * Math.exp(17.62 * t / (243.12 + t));
    const wOf = (t, rh) => { const e = es(t) * rh / 100; return 622 * e / (P0 - e); };              // humidity ratio, g/kg
    const eOf = (w) => w * P0 / (622 + w), rhOf = (t, w) => 100 * eOf(w) / es(t);
    const dewE = (e) => { const L = Math.log(e / 6.112); return 243.12 * L / (17.62 - L); };
    const sgn = (v, d = 1) => (v < 0 ? "−" : "+") + fmt(Math.abs(v), d);
    const NOW = 20 + 26 / 60, OUT = { t: 1.8, rh: 87 };
    // name, temp, RH, CO2, allowed RH band, night setback depth K, daily moisture swing g/kg and its peak hour, solar gain K,
    // events [hours before now, dT, dW, rise h, decay h], label [dx, dy, anchor]
    const rooms = [
      { n: "LIVING ROOM", t: 21.8, rh: 45, co2: 655, band: [40, 60], A: 1.9, aW: 0.35, pk: 19, ev: [], lb: [-4, 30, "middle"] },
      { n: "GALLEY", t: 22.1, rh: 48, co2: 590, band: [40, 60], A: 1.6, aW: 0.25, pk: 18, ev: [[1.9, 0.5, 1.5, 0.25, 1.3], [8.2, 0.3, 0.8, 0.2, 0.9], [12.9, 0.2, 0.6, 0.2, 0.8]], lb: [10, 4, "start"] },
      { n: "WINTER GARDEN", t: 20.4, rh: 62, co2: 468, band: [50, 75], A: 1.7, aW: 0.5, pk: 14, sun: 1.6, ev: [], lb: [-6, -10, "end"] },
      { n: "STUDY", t: 22.4, rh: 41, co2: 742, band: [40, 60], A: 2.0, aW: 0.3, pk: 16, ev: [[11.4, 0.4, 0.35, 3, 30]], lb: [10, 4, "start"] },
      { n: "BEDROOM", t: 19.6, rh: 50, co2: 520, band: [40, 60], A: 0.8, aW: 0.15, pk: 4, ev: [[21.4, 0.3, 0.9, 3, 4], [12.4, -1.7, -1.3, 0.1, 0.7]], lb: [-10, 4, "end"] },
      { n: "KID'S ROOM", t: null, band: [40, 60] },
      { n: "BATH", t: 23.0, rh: 66, co2: 505, band: [40, 70], A: 1.0, aW: 0.2, pk: 18, ev: [[1.07, 1.5, 10.2, 0.08, 1.12], [13.1, 0.9, 4.0, 0.08, 0.8]], lb: [10, 4, "start"] },
      { n: "WC", t: 21.5, rh: 52, co2: 498, band: [40, 60], A: 1.2, aW: 0.2, pk: 18, ev: [], lb: [-2, -11, "middle"] },
    ];
    const r0 = LC.rng(404);
    const pulse = (s, rise, dec) => s <= 0 ? 0 : (1 - Math.exp(-s / rise)) * Math.exp(-s / dec);
    // night setback 21:00 to 06:00: rooms cool towards 19 °C, then reheat by 08:30
    const cool = (s) => 1 - Math.exp(-2.5 * s);
    const night = (h) => { const d = ((h % 24) + 24) % 24; return d >= 21 ? cool((d - 21) / 9) : d < 6 ? cool((d + 3) / 9) : d < 8.5 ? cool(1) * (0.5 + 0.5 * Math.cos((d - 6) / 2.5 * Math.PI)) : 0; };
    for (const rm of rooms) {
      if (rm.t == null) continue;
      const ph = [0, 1].map(() => r0() * 6.283);
      const dT = (h) => -rm.A * night(h) + (rm.sun || 0) * Math.exp(-Math.pow(((h + 24) % 24 - 12.5) / 2, 2)) + 0.05 * Math.sin(h * 1.7 + ph[0]) + rm.ev.reduce((s, e) => s + e[1] * pulse(h - (NOW - e[0]), e[3], e[4] * 1.3), 0);
      const dW = (h) => rm.aW * Math.cos((h - rm.pk) * Math.PI / 12) + 0.04 * Math.sin(h * 1.3 + ph[1]) + rm.ev.reduce((s, e) => s + e[2] * pulse(h - (NOW - e[0]), e[3], e[4]), 0);
      rm.w = wOf(rm.t, rm.rh); rm.dew = dewE(es(rm.t) * rm.rh / 100);
      rm.tr = [];
      for (let k = 0; k <= 288; k++) { const h = NOW - 24 + k / 12, t = rm.t + dT(h) - dT(NOW), w = rm.w + dW(h) - dW(NOW); rm.tr.push({ h, t, w, rh: rhOf(t, w) }); }
      rm.lo = Math.min(...rm.tr.map((p) => p.rh)); rm.hi = Math.max(...rm.tr.map((p) => p.rh));
    }
    const live = rooms.filter((r) => r.t != null), bath = rooms.find((r) => r.n === "BATH"), worst = live.reduce((a, r) => r.co2 > a.co2 ? r : a);
    const meanRH = live.reduce((s, r) => s + r.rh, 0) / live.length;
    const peak = bath.tr.reduce((a, p) => p.rh > a.rh ? p : a), peakDew = dewE(eOf(peak.w));
    const GLASS = 17.3, margin = GLASS - bath.dew;                                                   // window glass, lower edge: surface probe
    const rate = (dewE(eOf(bath.tr[288 - 6].w)) - bath.dew) * 2;                                     // K/h the margin is widening (last 30 min)
    // ventilation plant: heat recovery without moisture recovery, so supply air keeps the outside humidity ratio
    const SUP = 165, EXT = 172, ETA = 0.86, VOL = 375;
    const mixExt = (k) => (bath[k] * 60 + rooms[1][k] * 62 + rooms[7][k] * 50) / EXT, tExt = mixExt("t"), wExt = mixExt("w"), wOut = wOf(OUT.t, OUT.rh);
    const tSup = OUT.t + ETA * (tExt - OUT.t), rhSup = rhOf(tSup, wOut);
    // exhaust: the extract air gives up what the supply air gained; below its dew point it leaves saturated (enthalpy balance, kJ/kg)
    const hAir = (t, w) => 1.006 * t + w * (2501 + 1.86 * t) / 1000, hExh = hAir(tExt, wExt) - SUP / EXT * 1.006 * (tSup - OUT.t);
    let tExh = tExt - SUP * (tSup - OUT.t) / EXT;
    if (tExh < dewE(eOf(wExt))) { let a = tExh, c = tExt; for (let i = 0; i < 40; i++) { const m = (a + c) / 2; if (hAir(m, wOf(m, 100)) < hExh) a = m; else c = m; } tExh = (a + c) / 2; }

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.blue, arm: 330, label: "AIR", items: [{ w: 170, col: C.lilac, t: "HOME · 2 ABOARD" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "AIR · 15 OF 16 PROBES" }, { w: 150, col: C.lilac, t: "DATA AGE 2 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: "NOMINAL" },
        { flex: 1, col: C.orange, num: "04", name: "AIR", st: "NOMINAL", cur: true },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const cells = [
      ["CO2 · HIGHEST · PPM", String(worst.co2), `${worst.n} · LIMIT 1000`, C.dim],
      ["HUMIDITY · MEAN %", fmt(meanRH, 0), `${live.length} OF ${rooms.length} ROOMS · ${fmt(Math.min(...live.map((r) => r.rh)), 0)} TO ${fmt(Math.max(...live.map((r) => r.rh)), 0)}`, C.dim],
      ["CONDENSATION MARGIN · K", sgn(margin), "BATH · WINDOW GLASS · WIDENING", C.blue],
      ["VENTILATION · M³/H", String(SUP), `AUTO · ${fmt(SUP / VOL, 2)} AIR CHANGES PER HOUR`, C.dim],
      ["HEAT RECOVERY · %", fmt(ETA * 100, 0), `SUPPLY ${fmt(tSup)} °C FROM ${fmt(OUT.t)} °C`, C.dim],
    ];
    const cw = (W - 4 * 16) / 5;
    cells.forEach(([l, v, st, sc], i) => b.push(readout(X + i * (cw + 16), 54, l, v, { size: 36, st, stCol: sc, tick: sc === C.blue ? C.blue : C.lilac })));

    // ---------------------------------------------------------------- PL-6 psychrometric chart
    const CW = 540, cx0 = X + 2, cx1 = cx0 + CW, cy0 = 178, cy1 = 600;
    const sx = lin(10, 30, cx0, cx1), sy = lin(0, 16, cy1, cy0);
    b.push(sec(X, 138, CW + 36, "AIR STATE", C.blue, { sub: "24 H TRAILS" }));
    b.push(`<defs>${clip("h4c", cx0, cy0, CW, cy1 - cy0)}</defs>`);
    for (let t = 10; t <= 30; t += 2) b.push(Ln(sx(t), cy0, sx(t), cy1, C.faint), study(sx(t), cy1 + 14, String(t), { a: "middle" }));
    for (let w = 0; w <= 16; w += 2) b.push(Ln(cx0, sy(w), cx1, sy(w), C.faint), study(cx1 + 6, sy(w) + 4, String(w)));
    b.push(lab(cx1 + 6, cy0 - 12, "G/KG", { size: 11 }), lab(cx0, cy1 + 30, "DRY BULB · °C", { size: 11 }), Ln(cx0, cy1, cx1, cy1, C.hair), Ln(cx1, cy0, cx1, cy1, C.hair));
    // RH curves (reference blue), named on the curve
    const curve = (rh) => { const a = []; for (let t = 10; t <= 30.01; t += 0.25) a.push([sx(t), sy(wOf(t, rh))]); return a; };
    const g = [];
    [[20, 28.2], [40, 28.2], [60, 27.6], [80, 21.4], [100, 19.4]].forEach(([rh, tl]) => {
      g.push(poly(curve(rh), C.blue, rh === 100 ? 2 : 1, { op: rh === 100 ? 0.9 : 0.55 }));
      const x = sx(tl), y = sy(wOf(tl, rh)), ang = Math.atan2(sy(wOf(tl + 0.5, rh)) - sy(wOf(tl - 0.5, rh)), sx(tl + 0.5) - sx(tl - 0.5)) * 180 / Math.PI, s = `${rh} %`, w = tw(s, 11, 600);
      g.push(G(R(-w / 2 - 4, -7, w + 8, 14, "#000") + T(0, 4, s, 11, C.blue, { a: "middle", w: 600 }), { tr: `translate(${LC.n(x)} ${LC.n(y)}) rotate(${LC.n(ang)})` }));
    });
    // comfort zone 20-25 °C, 30-60 % RH: an operating window, outlined thinly
    const cz = []; for (let t = 20; t <= 25.01; t += 0.25) cz.push([sx(t), sy(wOf(t, 30))]); for (let t = 25; t >= 19.99; t -= 0.25) cz.push([sx(t), sy(wOf(t, 60))]);
    g.push(`<polygon points="${LC.pts(cz)}" fill="none" stroke="${C.blue}" stroke-width="1"/>`);
    g.push(lab(sx(20) + 7, sy(wOf(20, 30)) - 16, "COMFORT", { size: 11, col: C.blue }));
    // outside air: off the scale to the left, so it enters at the edge and is followed through the heat recovery to the supply state
    const yo = sy(wOut);
    g.push(Ln(cx0, yo, sx(tSup), yo, C.tan, 1.2, { op: 0.75 }), LC.sym.chev(cx0 + 120, yo, sx(tSup) - 6, yo, { col: C.tan, n: 2, s: 4, sw: 1.3 }));
    // bath dew point, constructed on the saturation curve, against the glass temperature (the evidence for the advisory)
    const yb = sy(bath.w), xd = sx(bath.dew), xg = sx(GLASS);
    g.push(Ln(xd, yb, sx(bath.t), yb, C.tan, 1, { dash: "2 3", op: 0.8 }), Ln(xg, sy(wOf(GLASS, 100)), xg, yb + 7, C.tan, 1.5), R(xd, yb - 1.5, xg - xd, 3, C.tan), Ci(xd, yb, 3, C.tan));
    // trails: old is dim, recent is tan
    for (const rm of live) {
      const tr = rm.tr, out = [];
      for (let k = 1; k < tr.length; k += 1) { const a = k / (tr.length - 1), q = tr[k - 1], p = tr[k]; out.push(Ln(sx(q.t), sy(q.w), sx(p.t), sy(p.w), mix(C.dim, C.tan, Math.pow(a, 2.2)), 1.3, { cap: "round" })); }
      g.push(out.join(""));
    }
    b.push(G(g.join(""), { clip: "h4c" }));
    // labels outside the clip
    b.push(bug(cx0 - 1, yo, "left", 5, C.tan), R(cx0 + 8, yo - 8, tw(`OUTSIDE ${fmt(OUT.t)} °C · ${OUT.rh} %`, 11, 600, 0.4) + 10, 16, "#000"), lab(cx0 + 13, yo + 4, `OUTSIDE ${fmt(OUT.t)} °C · ${OUT.rh} %`, { size: 11, col: C.tan }));
    b.push(Ci(sx(tSup), yo, 4, C.tan), lab(sx(tSup) + 9, yo + 4, `SUPPLY ${fmt(tSup)} °C · ${fmt(rhSup, 0)} %`, { size: 11, col: C.tan }));
    b.push(lab(xd - 8, yb + 4, `BATH DEW POINT ${fmt(bath.dew)}`, { a: "end", size: 11, col: C.tan }), lab(xg - 7, sy(wOf(GLASS, 100)) - 4, `WINDOW GLASS ${fmt(GLASS)}`, { a: "end", size: 11, col: C.tan }));
    b.push(study(sx(peak.t) + 8, sy(peak.w) + 6, `${hm(peak.h)} · ${fmt(peak.rh, 0)} %`));
    const halo = (x, y, t, a) => `<text x="${LC.n(x)}" y="${LC.n(y)}" font-size="12" fill="${C.lilac}" font-weight="600" letter-spacing="0.4" text-anchor="${a}" stroke="#000" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${LC.esc(t)}</text>`;
    for (const rm of live) {
      const x = sx(rm.t), y = sy(rm.w), [dx, dy, a] = rm.lb;
      if (dy > 14) b.push(Ln(x, y, x + dx, y + dy - 11, C.lilac, 1, { op: 0.7 }));
      b.push(halo(x + dx, y + dy, rm.n, a), Ci(x, y, 4.5, C.tan, { stroke: "#000", sw: 1.5 }));
    }

    // ---------------------------------------------------------------- RD-10 rooms: humidity and CO2 on shared scales
    const RX = X + 600, RW = W - 600;
    b.push(sec(RX, 138, RW, "COMPARTMENTS", C.lilac));
    const cT = RX + 138, cDew = RX + 186, cRH = RX + 224, hx0 = RX + 238, hx1 = RX + 348, cCO = RX + 394, ox0 = RX + 406, ox1 = RX + RW;
    const hs = lin(0, 100, hx0, hx1), ty = 174, y0 = 182, rh_ = 23;
    b.push(study(cT, ty, "TEMP · °C", { a: "end" }), study(cRH, ty, "RH · %", { a: "end" }), study(cDew, ty, "DEW · °C", { a: "end" }), study(cCO, ty, "CO2 · PPM", { a: "end" }));
    rooms.forEach((rm, i) => {
      const y = y0 + i * rh_, yc = y + 10, nd = rm.t == null, by = y + 16;
      b.push(R(RX, y + 3, 4, rh_ - 7, nd ? C.dim : C.lilac), lab(RX + 12, by, rm.n, { size: 13, col: nd ? C.dim : C.lilac }));
      if (!nd) b.push(Ln(hx0, yc, hx1, yc, C.hair, 1), bracket(hs(rm.band[0]), hs(rm.band[1]), yc + 8, { col: C.blue, h: 4 }));
      if (nd) { b.push(T(cT, by, "--.-", 16, C.dim, { a: "end" }), study(hx0, by - 1, "NO DATA · 3 H 12 M"), T(cRH, by, "--", 16, C.dim, { a: "end" }), T(cDew, by, "--.-", 16, C.dim, { a: "end" }), T(cCO, by, "---", 16, C.dim, { a: "end" }), seg(ox0, y + 5, ox1 - ox0, 10, 0, { n: 16, gap: 1.5 })); return; }
      b.push(T(cT, by, fmt(rm.t), 16, C.tan, { a: "end" }), T(cRH, by, String(rm.rh), 16, C.tan, { a: "end" }), T(cDew, by, fmt(rm.dew), 16, C.tan, { a: "end" }), T(cCO, by, String(rm.co2), 16, C.tan, { a: "end" }));
      b.push(R(hs(rm.lo), yc - 1.5, hs(rm.hi) - hs(rm.lo), 3, mix(C.tan, "#000000", 0.5)), R(hs(rm.rh) - 1.5, yc - 6, 3, 12, C.tan));
      b.push(seg(ox0, y + 5, ox1 - ox0, 10, (rm.co2 - 400) / 1600, { n: 16, gap: 1.5, zone: (p) => p > 0.625 ? C.yellow : C.tan, ticks: [{ p: 0.375 }, { p: 0.625 }] }));
    });
    const ya = y0 + rooms.length * rh_ + 10;
    [0, 50, 100].forEach((v) => b.push(study(hs(v), ya, String(v), { a: "middle" })));
    [[400, C.dim], [1000, C.blue], [1400, C.blue], [2000, C.dim]].forEach(([v, c]) => b.push(study(ox0 + (v - 400) / 1600 * (ox1 - ox0), ya, String(v), { a: v === 400 ? "start" : v === 2000 ? "end" : "middle", col: c })));

    // ---------------------------------------------------------------- RD-7 condensation margin
    const my = 394;
    b.push(sec(RX, my, RW, "CONDENSATION MARGIN", C.tan, { sub: "BATH · °C" }));
    const mx0 = RX + 4, mx1 = RX + 380, ms = lin(12, 26, mx0, mx1), sl = my + 66;
    b.push(Ln(mx0, sl, mx1, sl, C.dim, 1));
    for (let t = 12; t <= 26; t++) b.push(Ln(ms(t), sl, ms(t), sl + (t % 2 ? 3 : 6), C.dim, 1), t % 2 ? "" : study(ms(t), sl + 19, String(t), { a: "middle" }));
    b.push(R(ms(bath.dew), sl - 3, ms(peakDew) - ms(bath.dew), 2, mix(C.tan, "#000000", 0.5)), Ln(ms(peakDew), sl - 6, ms(peakDew), sl, mix(C.tan, "#000000", 0.5), 1.5), study(ms(peakDew) - 5, sl - 7, `${hm(peak.h)} · ${fmt(peakDew)}`, { a: "end" }));
    b.push(R(ms(bath.dew), sl - 4, ms(GLASS) - ms(bath.dew), 8, C.tan));
    b.push(bug(ms(bath.dew), sl - 6, "down", 6, C.tan), lab(ms(bath.dew) + 2, sl - 20, `DEW POINT ${fmt(bath.dew)}`, { a: "end", col: C.tan }));
    b.push(bug(ms(GLASS), sl + 6, "up", 6, C.tan), lab(ms(GLASS) - 6, sl + 36, `WINDOW GLASS ${fmt(GLASS)}`, { col: C.tan }));
    b.push(bug(ms(bath.t), sl - 6, "down", 6, C.tan), lab(ms(bath.t), sl - 20, `AIR ${fmt(bath.t)}`, { a: "middle", col: C.tan }));
    b.push(lab(RX + 406, my + 44, "GLASS − DEW POINT"), val(RX + 406, my + 78, sgn(margin), 32, C.tan, { u: "K" }), T(RX + 406, my + 96, `WIDENING ${fmt(rate)} K/H · FAN ON`, 11, C.blue, { w: 600 }));

    // ---------------------------------------------------------------- ventilation plant
    const vy = 514;
    b.push(sec(RX, vy, RW, "VENTILATION", C.blue, { sub: "AUTO · HUMIDITY BOOST" }));
    const vx0 = RX + 62, vx1 = RX + 276;
    [["SUPPLY", SUP, 165], ["EXTRACT", EXT, 175]].forEach(([l, v, sp], i) => {
      const y = vy + 40 + i * 28;
      b.push(lab(RX, y + 11, l), seg(vx0, y, vx1 - vx0, 12, v / 300, { n: 30, bugs: [{ p: sp / 300, col: C.sky }], ticks: i ? [{ p: 0, label: "0", col: C.dim, a: "start" }, { p: 0.5, label: "150", col: C.dim }, { p: 1, label: "300 M³/H", col: C.dim, a: "end" }] : [] }), T(vx1 + 44, y + 13, String(v), 18, C.tan, { a: "end" }));
    });
    const lx = RX + 352, lw = RW - 352;
    [["HEAT RECOVERY", fmt(ETA * 100, 0), "%"], ["EXTRACT AIR", fmt(tExt), "°C"], ["EXHAUST AIR", fmt(tExh), "°C"], ["FILTER LEFT", "62", "%"]].forEach(([l, v, u], i) => {
      const y = vy + 34 + i * 23;
      b.push(R(lx, y + 3, 4, 17, C.blue), lab(lx + 12, y + 16, l), val(lx + lw, y + 18, v, 17, C.tan, { a: "end", u }));
    });

    // ---------------------------------------------------------------- alert band and options
    b.push(alertBand(X, 646, W, 44, "advisory", `AIR · BATH DEW POINT ${fmt(bath.dew)} °C · WINDOW GLASS ${fmt(GLASS)} °C · MARGIN ${sgn(margin)} K · EXTRACT FAN ON`));
    const py = 704, ph = 32;
    b.push(lab(X, py + 21, "VENTILATION MODE"));
    [["B1", "AUTO", "on"], ["B2", "AWAY", "idle"], ["B3", "NORMAL", "idle"], ["B4", "BOOST", "idle"]].forEach(([nu, l, st], i) => b.push(pill(X + 122 + i * 126, py, 118, ph, C.blue, l, { num: nu, state: st, ink: st === "idle" ? C.blue : "#000" })));
    b.push(lab(X + 668, py + 21, "TRAIL"));
    [["B5", "24 H", "on"], ["B6", "7 D", "idle"]].forEach(([nu, l, st], i) => b.push(pill(X + 712 + i * 116, py, 108, ph, C.tan, l, { num: nu, state: st, ink: st === "idle" ? C.tan : "#000" })));
    return LC.svg(1280, 800, b.join(""), "Air: psychrometric chart of every room with 24 hour trails, per-room humidity and CO2, condensation margin in the bath, ventilation plant");
  },
});
