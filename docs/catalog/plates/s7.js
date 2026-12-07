"use strict";
// S7 · Decay series: uranium-238 to lead-206 on a neutron-proton grid, half-lives as decade bars under the same neutron axis, and half-life against alpha energy on the same log scale.
PLATES.push({
  id: "s7", half: "science", level: 3, W: 1280, H: 800,
  title: "Decay series · uranium-238",
  kicker: "Science · Level 3 reference · 1280 × 800",
  intro: "The fourteen decays that turn uranium-238 into lead-206, placed by neutron and proton number. Half-lives stand under each member on one scale from microseconds to gigayears; radon-222, the one gas in the chain, is selected and read against the air in a cellar.",
  patterns: {
    "DG-8": "Each member sits at its neutron number (across) and proton number (up). An alpha decay is two cells down and to the left, a beta decay one cell up and to the left, so the chain draws its own zig-zag.",
    "RD-13": "Half-life as a decade bar under each member's column, one segment per power of ten, 10⁻⁴ to 10¹⁸ s. The value is written on top of its bar.",
    "PL-10": "The half-life bars share the grid's neutron axis, so each bar stands under the nuclide it belongs to.",
    "PL-8": "Half-life against alpha energy for the eight alpha emitters, on the same log scale as the bars, each point named in place.",
    "AN-1": "Decay modes are marked on the steps themselves (α solid, β− dashed). There is no legend anywhere.",
    "AN-4": "Radon-222 carries the reticle; its bar, its point and its detail section are orange.",
    "AN-7": "Familiar spans (1 s to 1 Gyr) are thin lines across both log plots, named once in the gap between them. The closed shells at 126 neutrons and 82 protons are blue lines on the grid.",
    "AN-8": "The lines in the energy plot come from a formula, so they are sky, dashed and tagged MODEL.",
    "FR-5": "Equilibrium activities sit in a tray over an empty corner of the grid.",
    "RD-12": "Cellar radon as a level column beside its 30-day trace, both on one fixed 0 to 320 Bq/m³ scale with the 100 and 300 reference levels as lines.",
  },
  rules: [
    ["F4", "Twenty-two decades look like twenty-two decades: one bar segment each, every second one labelled, and the same scale carried across to the energy plot."],
    ["G2", "No legend. Members are named beside their marks, steps carry their decay mode, reference lines carry their own names."],
    ["F5", "The model lines are drawn over the measured points, one per element. Polonium-210 sits forty times above its line; that gap is the finding, so it gets a number."],
    ["C8", "Orange is the selection and nothing else: one cell, one bar, one point, one section head."],
    ["A5", "48 Bq/m³ is under both reference levels. There is nothing to do, so there is no alert; the levels are shown as lines the value can be judged against."],
  ],
  render() {
    const { C, T, R, Ln, Ci, lab, study, poly, frame, sec, tray, readout, list, segV, reticle, tag, alertBand, fmt, lin, rng, gauss, tw, n } = LC;
    const b = [];

    // ---------------------------------------------------------------- the chain (main branch). half-life in seconds; Q = alpha decay energy, MeV
    const MIN = 60, DAY = 86400, YR = 365.25 * DAY;
    const CH = [   // symbol, Z, A, mode, half-life s, shown value, unit, Q alpha
      ["U", 92, 238, "a", 4.468e9 * YR, "4.468", "GYR", 4.270],
      ["TH", 90, 234, "b", 24.10 * DAY, "24.10", "D"],
      ["PA", 91, 234, "b", 1.17 * MIN, "1.17", "MIN"],
      ["U", 92, 234, "a", 245500 * YR, "245.5", "KYR", 4.858],
      ["TH", 90, 230, "a", 75380 * YR, "75.38", "KYR", 4.770],
      ["RA", 88, 226, "a", 1600 * YR, "1,600", "YR", 4.871],
      ["RN", 86, 222, "a", 3.8235 * DAY, "3.8235", "D", 5.590],
      ["PO", 84, 218, "a", 3.10 * MIN, "3.10", "MIN", 6.115],
      ["PB", 82, 214, "b", 26.8 * MIN, "26.8", "MIN"],
      ["BI", 83, 214, "b", 19.9 * MIN, "19.9", "MIN"],
      ["PO", 84, 214, "a", 164.3e-6, "164.3", "µS", 7.833],
      ["PB", 82, 210, "b", 22.3 * YR, "22.3", "YR"],
      ["BI", 83, 210, "b", 5.013 * DAY, "5.013", "D"],
      ["PO", 84, 210, "a", 138.376 * DAY, "138.376", "D", 5.407],
      ["PB", 82, 206, null, Infinity, "STABLE", ""],
    ].map(([sym, Z, A, mode, t, shown, unit, Q]) => ({ sym, Z, A, N: A - Z, mode, t, shown, unit, Q, name: `${sym}-${A}${sym === "PA" ? "M" : ""}` }));
    CH.forEach((m, i) => {   // the grid arithmetic must hold for every step
      const d = CH[i + 1]; if (!d) return;
      const ok = m.mode === "a" ? (d.Z === m.Z - 2 && d.N === m.N - 2) : (d.Z === m.Z + 1 && d.N === m.N - 1);
      if (!ok) throw new Error("chain step " + m.name);
    });
    const nA = CH.filter((m) => m.mode === "a").length, nB = CH.filter((m) => m.mode === "b").length, SEL = 6, sel = CH[SEL];
    // secular equilibrium: every member decays as often as uranium-238 does. Per gram of U-238:
    const NA = 6.02214076e23, MU = 238.0508, act = Math.LN2 / CH[0].t * NA / MU;                // Bq per gram
    const present = (m) => act * m.t / Math.LN2;                                               // atoms of a member present
    const raUg = present(CH[5]) * 226.0254 / NA * 1e6;                                         // radium-226, micrograms
    // model: Viola-Seaborg systematics, log10 T = (aZ + b) / sqrt(Q) + cZ + d
    const VS = (Z, Q) => (1.66175 * Z - 8.5166) / Math.sqrt(Q) - 0.20228 * Z - 33.9069;
    const po210 = CH[13], hind = Math.pow(10, Math.log10(po210.t) - VS(84, po210.Q));
    // cellar air: 30 days of hourly radon, scaled so the series mean is the stated 48
    const rnd = rng(222), raw = []; let slow = 0;
    for (let i = 0; i < 720; i++) { slow = slow * 0.985 + gauss(rnd) * 2.2; raw.push(Math.max(8, 48 + slow + 13 * Math.cos((i % 24 - 5) / 24 * 2 * Math.PI) + gauss(rnd) * 5)); }
    const rawMean = raw.reduce((s, v) => s + v, 0) / raw.length, air = raw.map((v) => v * 48 / rawMean);
    const airMean = air.reduce((s, v) => s + v, 0) / air.length, airNow = air[air.length - 1], airMax = Math.max(...air);

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "DECAY SERIES", items: [{ w: 230, col: C.blue, t: "URANIUM-238 TO LEAD-206" }, { w: 130, col: C.tan, t: "4N + 2" }, { flex: 1, kind: "big", t: "09:14" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "PHYSICS LAB", items: [{ w: 230, col: C.tan, t: "NUCLEAR DATA · MAIN BRANCH" }, { w: 190, col: C.lilac, t: "CELLAR MONITOR · 1 H" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "NUCLIDES", st: "CHART" },
        { flex: 1, col: C.orange, num: "02", name: "SERIES", st: "URANIUM", cur: true },
        { flex: 1, col: C.lilac, num: "03", name: "SPECTRA", st: "STANDBY" },
        { flex: 1, col: C.blue, num: "04", name: "COUNTERS", st: "COUNTING" },
        { flex: 1, col: C.steel, num: "05", name: "DOSE", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ARCHIVE", st: "NOMINAL" },
        { h: 52, col: C.tan, num: "B1", name: "SERIES", st: "4N + 2" },
        { h: 52, col: C.blue, num: "B2", name: "NUCLIDE", st: "RN-222" },
        { h: 52, col: C.steel, num: "B3", name: "AIR", st: "CELLAR" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const gw = W / 4;
    b.push(readout(X, 54, `SELECTED · Z ${sel.Z} · N ${sel.N}`, "RADON-222", { size: 36, col: C.orange, tick: C.orange, st: `GAS · α TO PO-218 · ${fmt(sel.Q, 3)} MEV` }));
    b.push(readout(X + gw, 54, "HALF-LIFE · D", sel.shown, { size: 36, st: "FROM RA-226 · 1,600 YR" }));
    b.push(readout(X + 2 * gw, 54, "CHAIN · DECAYS", String(nA + nB), { size: 36, st: `${nA} α · ${nB} β− · U-238 TO PB-206` }));
    b.push(readout(X + 3 * gw, 54, "CELLAR RADON · BQ/M³", fmt(airMean, 0), { size: 36, st: "MEAN OF 30 D · REFERENCE 100" }));

    // ---------------------------------------------------------------- DG-8 grid: N across, Z up
    const N0 = 124, N1 = 146, Z0 = 82, Z1 = 92, cw = 30, ch = 28, gx = X + 44, gy = 170, GW = (N1 - N0 + 1) * cw, GH = (Z1 - Z0 + 1) * ch;
    const cx = (N) => gx + (N - N0 + 0.5) * cw, cy = (Z) => gy + (Z1 - Z + 0.5) * ch;
    const SYM = { 92: "U", 91: "PA", 90: "TH", 89: "AC", 88: "RA", 87: "FR", 86: "RN", 85: "AT", 84: "PO", 83: "BI", 82: "PB" };
    b.push(sec(X, 138, gx + GW - X, "URANIUM SERIES", C.blue, { sub: "MAIN BRANCH" }));
    b.push(study(X, gy - 5, "Z"), study(gx - 8, gy + GH + 14, "N", { a: "end" }));
    for (let N = N0; N <= N1 + 1; N++) b.push(Ln(gx + (N - N0) * cw, gy, gx + (N - N0) * cw, gy + GH, C.faint));
    for (let Z = Z0; Z <= Z1 + 1; Z++) b.push(Ln(gx, gy + (Z1 + 1 - Z) * ch, gx + GW, gy + (Z1 + 1 - Z) * ch, C.faint));
    for (let Z = Z0; Z <= Z1; Z++) b.push(study(X, cy(Z) + 4, String(Z)), lab(gx - 8, cy(Z) + 5, SYM[Z], { a: "end", size: 13 }));
    for (let N = N0; N <= N1; N++) b.push(study(cx(N), gy + GH + 14, String(N), { a: "middle", col: N === sel.N ? C.orange : C.dim }));
    // isobars: lines of constant mass number. A beta decay stays on its line, an alpha decay drops to the next one
    b.push(LC.clip("s7grid", gx, gy, GW, GH));
    for (let A = 210; A <= 234; A += 4) {
      b.push(LC.G(Ln(cx(A - Z1 - 1), cy(Z1 + 1), cx(A - Z0 + 1), cy(Z0 - 1), C.hair), { clip: "s7grid" }));
      const Zl = A === 234 ? 89 : 85, lx = cx(A - Zl), lyy = cy(Zl), wl = tw("A " + A, 11, 600) + 6;
      b.push(R(lx - wl / 2, lyy - 7, wl, 14, "#000000"), study(lx, lyy + 4, "A " + A, { a: "middle" }));
    }
    // closed shells: fixed references
    b.push(Ln(cx(126) - cw / 2, gy, cx(126) - cw / 2, gy + GH, C.blue, 1, { op: 0.55 }), Ln(cx(126) + cw / 2, gy, cx(126) + cw / 2, gy + GH, C.blue, 1, { op: 0.55 }), study(cx(126) + cw / 2 + 5, cy(87) + 4, "N 126 · CLOSED SHELL", { col: C.blue }));
    b.push(Ln(gx, cy(82) - ch / 2, gx + GW, cy(82) - ch / 2, C.blue, 1, { op: 0.55 }), Ln(gx, cy(82) + ch / 2, gx + GW, cy(82) + ch / 2, C.blue, 1, { op: 0.55 }), study(gx + GW - 6, cy(82) + 4, "Z 82 · CLOSED SHELL", { a: "end", col: C.blue }));
    // steps: alpha solid, beta-minus dashed, each marked in place
    const HB = 8, GREEK = { a: "α", b: "β−" };
    CH.forEach((m, i) => {
      const d = CH[i + 1]; if (!d) return;
      const x0 = cx(m.N), y0 = cy(m.Z), x1 = cx(d.N), y1 = cy(d.Z), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, k = HB * 1.42 + 3;
      const ax = x0 + ux * k, ay = y0 + uy * k, bx = x1 - ux * k, by = y1 - uy * k, alpha = m.mode === "a";
      b.push(Ln(ax, ay, bx - ux * 4, by - uy * 4, C.tan, alpha ? 2 : 1.5, alpha ? {} : { dash: "3 2.5" }));
      b.push(`<polygon points="${LC.pts([[bx, by], [bx - ux * 7 - uy * 3.5, by - uy * 7 + ux * 3.5], [bx - ux * 7 + uy * 3.5, by - uy * 7 - ux * 3.5]])}" fill="${C.tan}"/>`);
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      b.push(alpha ? T(mx + 10, my + 12, GREEK.a, 13, C.lilac, { a: "middle", w: 600 }) : T(mx - 13, my + 12, GREEK.b, 12, C.lilac, { a: "middle", w: 600 }));
    });
    // members
    CH.forEach((m, i) => {
      const x = cx(m.N), y = cy(m.Z), on = i === SEL, stable = !m.mode, col = on ? C.orange : stable ? C.blue : C.tan;
      b.push(R(x - HB, y - HB, HB * 2, HB * 2, col), T(x + HB + 5, y + 4.5, m.name + (stable ? " · STABLE" : ""), 12, col));
      if (on) b.push(reticle(x - HB - 5, y - HB - 5, HB * 2 + 10, HB * 2 + 10, { len: 6 }), tag(x + HB + 5 + tw(m.name, 12) + 6, y + 4.5, "GAS", C.orange));
    });

    // ---- FR-5 tray over the empty corner: equilibrium, per gram of uranium-238
    { const tx = gx + 3 * cw + 8, tyy = gy + 12, tw_ = 364, th = 3 * ch + 4;
      b.push(R(tx - 2, tyy - 2, tw_ + 4, th + 4, "#000000"), tray(tx, tyy, tw_, th, { open: "l" }));
      b.push(lab(tx + 4, tyy + 16, "EQUILIBRIUM · IN 1 G OF U-238"));
      b.push(readout(tx + 4, tyy + 28, "EACH MEMBER · KBQ", fmt(act / 1000, 1), { size: 30 }), readout(tx + 122, tyy + 28, `ALL ${nA + nB} DECAYS · KBQ`, fmt(act * (nA + nB) / 1000, 0), { size: 30 }), readout(tx + 244, tyy + 28, "RA-226 PRESENT · µG", fmt(raUg, 2), { size: 30 }));
      b.push(study(tx + 4, tyy + th + 14, `${fmt(act, 0)} BQ/G · PO-214 PRESENT · ${fmt(present(CH[10]), 0)} ATOMS`)); }

    // ---------------------------------------------------------------- shared log scale: half-life, 10^-4 to 10^18 s
    const LY0 = 692, DEC = 8, E0 = -4, E1 = 18, ly = (e) => LY0 - (e - E0) * DEC, PX0 = 940, PX1 = 1250, GUT = gx + GW + 8;
    const p10 = (x, y, e, col = C.dim) => `<text x="${n(x)}" y="${n(y)}" font-size="11" fill="${col}" font-weight="600" text-anchor="end">10<tspan dy="-5">${e < 0 ? "−" : ""}${Math.abs(e)}</tspan></text>`;
    b.push(lab(X, ly(E1) - 8, "HALF-LIFE · S"));
    for (let e = E0; e <= E1; e++) { const big = (e - E0) % 4 === 0; b.push(Ln(gx - (big ? 8 : 5), ly(e), gx - 2, ly(e), C.dim)); if (big && e < E1) b.push(p10(gx - 16, ly(e) + 5, e)); }
    [["1 S", 1], ["1 H", 3600], ["1 D", DAY], ["1 YR", YR], ["1 KYR", 1e3 * YR], ["1 MYR", 1e6 * YR], ["1 GYR", 1e9 * YR]].forEach(([l, s]) => {
      const y = ly(Math.log10(s));
      b.push(Ln(gx, y, gx + GW, y, C.hair), Ln(PX0, y, PX1, y, C.hair), study(GUT, y + 4, l));
    });
    b.push(Ln(gx, LY0, gx + GW, LY0, C.dim), Ln(PX0, LY0, PX1, LY0, C.dim));
    // RD-13 decade bars under each member's own column
    CH.forEach((m, i) => {
      const x = cx(m.N), on = i === SEL;
      b.push(study(x, LY0 + 13, m.sym, { a: "middle", col: on ? C.orange : C.lilac }));
      if (!m.mode) { b.push(study(x, LY0 - 5, "STABLE", { a: "middle", col: C.blue })); return; }
      const lt = Math.log10(m.t), col = on ? C.orange : C.tan;
      for (let e = E0; e < E1; e++) {
        const fr = Math.max(0, Math.min(1, lt - e)), y1 = ly(e), h = DEC - 1;
        if (fr > 0) b.push(R(x - 6, y1 - Math.max(1.5, fr * h), 12, Math.max(1.5, fr * h), col));
      }
      const top = ly(lt);
      b.push(T(x, top - 16, m.shown, 11, col, { a: "middle" }), T(x, top - 5, m.unit, 11, C.lilac, { a: "middle", w: 600 }));
    });
    // the selection's column: one line from the cell to its bar
    b.push(Ln(cx(sel.N), cy(sel.Z) + HB + 7, cx(sel.N), gy + GH + 2, C.orange, 1, { op: 0.5 }));

    // ---------------------------------------------------------------- right column
    const RX = gx + GW + 44, RW = X + W - RX;
    // selected nuclide
    b.push(sec(RX, 138, RW, "RADON-222", C.orange, { sub: `Z ${sel.Z} · N ${sel.N} · GAS` }));
    b.push(list(RX, 166, RW, [["DECAY ENERGY · α", fmt(sel.Q, 3), { u: "MEV" }], ["PRESENT IN 1 G OF U-238 · MILLION ATOMS", fmt(present(sel) / 1e6, 0)]], { rowH: 24, size: 17, tick: C.orange }));
    b.push(lab(RX, 232, "DAUGHTERS"));
    { let x = RX; const y = 256;
      for (let i = SEL; i < SEL + 5; i++) {
        const m = CH[i], d = CH[i + 1], alpha = m.mode === "a", aw = 24;
        b.push(Ln(x, y - 4, x + aw - 5, y - 4, C.tan, alpha ? 2 : 1.5, alpha ? {} : { dash: "3 2.5" }), `<polygon points="${LC.pts([[x + aw, y - 4], [x + aw - 7, y - 7.5], [x + aw - 7, y - 0.5]])}" fill="${C.tan}"/>`);
        b.push(T(x + aw / 2 - 2, y - 10, GREEK[m.mode], 12, C.lilac, { a: "middle", w: 600 }));
        b.push(T(x + aw + 5, y, d.name, 13, C.tan), study(x + aw + 5, y + 14, `${d.shown} ${d.unit}`));
        x += aw + 5 + 39;
      } }
    // cellar air
    b.push(sec(RX, 296, RW, "CELLAR AIR", C.tan, { sub: "RADON-222 · BQ/M³" }));
    { const px0 = RX + 96, px1 = RX + RW - 62, py0 = 330, py1 = 426, sy = lin(0, 320, py1, py0), sx = lin(0, air.length - 1, px0, px1);
      b.push(lab(RX, 338, "MEAN · 30 D"), T(RX, 376, fmt(airMean, 0), 36, C.tan), lab(RX, 398, "NOW"), T(RX + 34, 399, fmt(airNow, 0), 17, C.tan), lab(RX, 418, "MAX"), T(RX + 34, 419, fmt(airMax, 0), 17, C.tan));
      b.push(Ln(px0, py1, px1, py1, C.dim));
      for (const [v, l] of [[100, "REFERENCE 100"], [300, "UPPER REFERENCE 300"]]) b.push(Ln(px0, sy(v), px1 + 22, sy(v), C.blue, 1, { op: 0.7 }), study(px0 + 2, sy(v) - 4, l, { col: C.blue }));
      b.push(poly(air.map((v, i) => [sx(i), sy(v)]), C.tan, 1), Ci(sx(air.length - 1), sy(airNow), 2.5, C.tan));
      for (const d of [0, 10, 20, 30]) b.push(study(sx(d * 24 * 719 / 720), py1 + 13, d === 30 ? "NOW" : `−${30 - d} D`, { a: d === 0 ? "start" : d === 30 ? "end" : "middle" }));
      b.push(segV(px1 + 10, py0, 12, py1 - py0, airMean / 320, { n: 16 }), study(px1 + 26, sy(0) + 1, "0"), study(px1 + 26, sy(100) + 4, "100", { col: C.blue }), study(px1 + 26, sy(300) + 4, "300", { col: C.blue })); }

    // ---------------------------------------------------------------- PL-8 half-life against alpha energy (shares the log scale)
    b.push(sec(RX, 462, RW, "HALF-LIFE AGAINST α ENERGY", C.lilac, { sub: "MEV" }));
    const qx = lin(4, 8, PX0, PX1);
    for (const q of [4, 5, 6, 7, 8]) b.push(Ln(qx(q), LY0, qx(q), LY0 + 4, C.dim), study(qx(q), LY0 + 15, String(q), { a: "middle" }));
    b.push(`<clipPath id="s7gn"><rect x="${PX0}" y="${ly(E1)}" width="${PX1 - PX0}" height="${LY0 - ly(E1)}"/></clipPath>`);
    const spans = { 92: [4.0, 5.1], 84: [5.05, 8] };                                         // one line per element, drawn where its isotopes are
    for (const Z of [84, 92]) {
      const a = []; for (let q = spans[Z][0]; q <= spans[Z][1] + 1e-9; q += 0.05) a.push([qx(q), ly(VS(Z, q))]);
      b.push(LC.G(poly(a, C.sky, 1, { dash: "4 3", op: 0.85 }), { clip: "s7gn" }));
    }
    { const q = 6.9, y = ly(VS(84, q)); b.push(T(qx(q) + 8, y - 8, "Z 84", 11, C.sky, { w: 600 }), tag(qx(q) + 36, y - 8, "MODEL", C.sky)); }
    b.push(T(qx(5.1) + 5, ly(VS(92, 5.1)) + 6, "Z 92", 11, C.sky, { w: 600 }));
    const LBL = { "U-238": [8, -3, "start"], "U-234": [7, -3, "start"], "TH-230": [-7, 2, "end"], "RA-226": [-7, 9, "end"], "RN-222": [11, 5, "start"], "PO-218": [8, -2, "start"], "PO-214": [2, -12, "end"], "PO-210": [7, -4, "start"] };
    CH.filter((m) => m.Q).forEach((m) => {
      const x = qx(m.Q), y = ly(Math.log10(m.t)), on = m === sel, col = on ? C.orange : C.tan, [dx, dy, a, lead] = LBL[m.name];
      if (m === po210) { const ym = ly(VS(84, m.Q)); b.push(Ln(x, y, x, ym, C.tan, 1), Ci(x, ym, 2.5, "#000000", { stroke: C.sky, sw: 1.2 })); }
      if (lead) b.push(Ln(x, y, x + dx - (a === "end" ? -2 : 2), y + dy - 4, C.dim, 1));
      b.push(Ci(x, y, 3, col), T(x + dx, y + dy, m.name + (m === po210 ? ` · ${fmt(hind, 0)} × MODEL` : ""), 11, col, { a }));
      if (on) b.push(reticle(x - 7, y - 7, 14, 14, { len: 4, sw: 1.5 }));
    });

    // ---------------------------------------------------------------- AL-1
    b.push(alertBand(X, 722, W, 30, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Uranium-238 decay series on a neutron-proton grid with half-life decade bars, alpha energy against half-life, and cellar radon");
  },
});
