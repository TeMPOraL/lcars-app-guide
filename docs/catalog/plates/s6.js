"use strict";
// S6 · Reactor primary loop: a pressurised water reactor at steady full power. The control-room standards in their native domain, drawn in LCARS.
PLATES.push({
  id: "s6", half: "science", level: 2, W: 1280, H: 800,
  title: "Reactor primary loop",
  kicker: "Phenomena · Level 2 subsystem · control room console 1280 × 800",
  intro: "The primary side of a four-loop pressurised water reactor, one loop shown, at steady full power with nothing wrong. The six critical safety functions sit across the top with one governing number each; everything below is the evidence for them.",
  patterns: {
    "FR-7": "The six critical safety functions in fixed order, each with its governing number and one state line. All quiet: no colour says OK.",
    "DG-3": "One loop as a mimic: vessel, hot leg, steam generator, coolant pump, cold leg, pressuriser on the hot leg. Each value is written at its measuring point.",
    "DG-7": "The vessel is a cutaway only as far as it matters: downcomer, core, upper plenum, with the coolant path drawn through them.",
    "PL-10": "Axial power is plotted beside the core on the core's own height axis, and the rod banks hang on the same axis, so the dip at the top sits level with the tip of bank D.",
    "RD-12": "Pressuriser and steam generator levels as level columns with the programmed level as a tick; the rod banks as columns lit from the top by the length inserted.",
    "RD-13": "Neutron flux on one decade bar from source level to full power, one segment per decade, with the three instrument ranges bracketed over the decades they cover.",
    "PL-11": "Pressure against temperature: the saturation curve and the two pressure trips bound the window, with both legs and the pressuriser placed in it.",
    "AN-6": "The subcooling margin is a caliper from the hot leg to the saturation curve at the present pressure: 20.0 K.",
    "AN-7": "The high- and low-pressure trip settings are reference lines, each named at its end with its value.",
    "AL-1": "The alert band is dark and says NOMINAL.",
  },
  rules: [
    ["H2", "The critical functions are always visible, in the same order, whatever the screen below them shows. This is the safety parameter display in LCARS dress."],
    ["M2", "Hot-leg and cold-leg temperatures stand on their legs, pressure and level at the pressuriser, steam and feed flow on their lines. Lines that leave the picture say where they go."],
    ["M1", "A running pump is solid, a closed spray valve is an outline, a heater group that is off is an open dot. Nothing spins."],
    ["F4", "The flux bar looks logarithmic: thirteen equal segments, decades labelled by exponent, the top one unlit as headroom."],
    ["G4", "The margin that matters is drawn, not left to subtraction: saturation and hot leg on one axis with the gap measured."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, lab, study, val, frame, sec, readout, seg, segV, list, alertBand, poly, area, sym, fmt, lin, tw, bug, bracket, caliper, pts, clamp } = LC;
    const b = [];

    // ---------------------------------------------------------------- model
    const QTH = 3411, LOOPS = 4, tHot = 324.8, tCold = 291.7, pRcs = 15.51, pzrLvl = 0.58, sgLvl = 0.50, pStm = 6.90, tFeed = 227;
    const SAT = [[250, 3.976], [275, 5.946], [300, 8.588], [310, 9.865], [320, 11.284], [330, 12.858], [340, 14.601], [345, 15.541], [350, 16.529], [360, 18.666]];   // water saturation, °C : MPa
    const tSat = (p) => { for (let i = 1; i < SAT.length; i++) if (p <= SAT[i][1]) return SAT[i - 1][0] + (SAT[i][0] - SAT[i - 1][0]) * (p - SAT[i - 1][1]) / (SAT[i][1] - SAT[i - 1][1]); return 360; };
    const K0 = 273.15, pSat = (t) => { for (let i = 1; i < SAT.length; i++) if (t <= SAT[i][0]) { const [ta, pa] = SAT[i - 1], [tb, pb] = SAT[i], u = (1 / (t + K0) - 1 / (ta + K0)) / (1 / (tb + K0) - 1 / (ta + K0)); return Math.exp(Math.log(pa) + (Math.log(pb) - Math.log(pa)) * u); } return SAT[SAT.length - 1][1]; };   // between table points ln p runs straight against 1/T
    const tPzr = tSat(pRcs), margin = tPzr - tHot, tAvg = (tHot + tCold) / 2, dT = tHot - tCold;
    const hSteam = 2773, hFeed = 977, pumpHeat = 5, steam = (QTH / LOOPS + pumpHeat) * 1000 / (hSteam - hFeed);     // kJ/kg at 6.9 MPa saturated and at 227 °C; MW per pump; kg/s per generator
    const TRIP = { hi: 16.5, lo: 13.0 }, banks = [["A", 228], ["B", 228], ["C", 228], ["D", 215]], STEPS = 228;
    const inv = { letdown: 284, seals: 45 }; inv.charging = inv.letdown + inv.seals;                                 // L/min: what goes in equals what comes out
    // axial power shape: flattened cosine, depressed over the top 13 steps where bank D sits, tilted until the axial offset is -2.1 %
    const NZ = 60, shape = (a) => { const p = Array.from({ length: NZ }, (_, i) => { const z = (i + 0.5) / NZ; return Math.sin(Math.PI * (z + 0.07) / 1.14) ** 0.6 * (1 + a * (0.5 - z)) * (1 - 0.22 * clamp((z - (215 / STEPS - 0.04)) / 0.06)); }), m = p.reduce((s, v) => s + v, 0) / NZ; return p.map((v) => v / m); };
    const offset = (p) => { const top = p.slice(NZ / 2).reduce((s, v) => s + v, 0), bot = p.slice(0, NZ / 2).reduce((s, v) => s + v, 0); return (top - bot) / (top + bot); };
    let lo = -1, hi = 1; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (offset(shape(mid)) > -0.021) lo = mid; else hi = mid; }
    const axial = shape((lo + hi) / 2), AO = offset(axial);

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.tan, arm: 330, label: "REACTOR · PRIMARY LOOP", items: [{ w: 170, col: C.lilac, t: "UNIT 1 · AT POWER" }, { w: 120, col: C.blue, t: "MON 23.11" }, { flex: 1, kind: "big", t: "14:02" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.lilac, arm: 330, label: "PLANT", items: [{ w: 190, col: C.blue, t: "CYCLE 14 · DAY 212" }, { w: 150, col: C.tan, t: "DATA AGE 1 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.blue, num: "01", name: "PLANT", st: "AT POWER" },
        { flex: 1, col: C.orange, num: "02", name: "REACTOR", st: "100 %", cur: true },
        { flex: 1, col: C.lilac, num: "03", name: "STEAM", st: "6.90 MPA" },
        { flex: 1, col: C.tan, num: "04", name: "TURBINE", st: "1,150 MW" },
        { flex: 1, col: C.steel, num: "05", name: "ELECTRICAL", st: "ON GRID" },
        { flex: 1, col: C.lilac, num: "06", name: "SAFEGUARDS", st: "STANDBY" },
        { flex: 1, col: C.blue, num: "07", name: "CONTAINMENT", st: "NOMINAL" },
        { flex: 1, col: C.tan, num: "08", name: "RADIATION", st: "NOMINAL" },
        { h: 6, col: "#000000" },
        { h: 36, col: C.orange, num: "B1", name: "LOOP 1", cur: true },
        { h: 36, col: C.lilac, num: "B2", name: "LOOP 2" },
        { h: 36, col: C.blue, num: "B3", name: "LOOP 3" },
        { h: 36, col: C.tan, num: "B4", name: "LOOP 4" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- FR-7 critical safety functions
    const cw = (W - 5 * 16) / 6;
    [
      ["SUBCRITICALITY · POWER %", "100.0", "STARTUP RATE 0.00 DPM"],
      ["CORE COOLING · SUBCOOLING K", fmt(margin), "CORE EXIT 326.9 °C"],
      ["HEAT SINK · SG LEVEL %", fmt(sgLvl * 100, 0), `FEED = STEAM ${fmt(steam, 0)} KG/S`],
      ["INTEGRITY · PRESSURE MPA", fmt(pRcs, 2), `COLD LEG ${fmt(tCold)} °C`],
      ["CONTAINMENT · KPA GAUGE", "0.4", "41 °C · SUMP DRY"],
      ["INVENTORY · PZR LEVEL %", fmt(pzrLvl * 100, 0), "PROGRAM 58"],
    ].forEach(([l, v, st], i) => b.push(readout(X + i * (cw + 16), 54, l, v, { size: 36, st })));

    // ---------------------------------------------------------------- helpers shared with the other mimics
    const pipe = (a, on = true, o = {}) => {
      let s = poly(a, on ? C.tan : C.dim, on ? 2 : 1.5);
      if (on) for (let i = 1; i < a.length; i++) { const [p, q] = [a[i - 1], a[i]]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) >= (o.min ?? 40)) s += sym.chev(p[0], p[1], q[0], q[1], { every: o.every ?? 110, s: 4.5 }); }
      return s;
    };
    const pt = (x, y, l, v, u, o = {}) => lab(x, y, l, { a: o.a }) + val(x, y + (o.size ?? 18) + 2, v, o.size ?? 18, C.tan, { u, a: o.a });
    const joint = (x, y) => Ci(x, y, 3, C.tan);

    // ---------------------------------------------------------------- core: power, temperatures, rod banks and axial power on the core's own axis
    b.push(sec(X, 132, 196, "CORE", C.tan));
    b.push(readout(X, 160, "THERMAL POWER · MW", fmt(QTH, 0), { size: 30, st: "100.0 % OF RATED" }));
    b.push(list(X, 232, 196, [["T-AVG", fmt(tAvg), { u: "°C" }], ["T-AVG PROGRAM", fmt(tAvg), { u: "°C", col: C.sky }], ["DELTA-T", fmt(dT), { u: "K" }], ["BORON", "872", { u: "PPM" }]], { rowH: 26, size: 18 }));
    const cT = 446, cB = 662, zy = lin(0, 1, cB, cT);                              // core top and bottom on the screen; z = 0 bottom, 1 top
    b.push(Ln(X + 8, cT, 388, cT, C.hair, 1, { dash: "2 3" }), Ln(X + 8, cB, 388, cB, C.hair, 1, { dash: "2 3" }));
    b.push(lab(X + 8, 404, "CONTROL BANKS"), study(X + 8, 418, "STEPS OUT OF " + STEPS));
    banks.forEach(([name, steps], i) => {
      const x = X + 10 + i * 26, N = 19, sh = (cB - cT - 2 * (N - 1)) / N, inFrac = 1 - steps / STEPS;
      for (let k = 0; k < N; k++) b.push(R(x, cT + k * (sh + 2), 14, sh, (k + 0.5) / N <= inFrac ? C.tan : C.off));   // lit from the top by the length inserted
      b.push(lab(x + 7, cT - 8, name, { a: "middle" }), T(x + 7, cB + 17, String(steps), 13, C.tan, { a: "middle" }));
    });
    const ax0 = 262, axs = 54, pA = axial.map((p, i) => [ax0 + p * axs, zy((i + 0.5) / NZ)]);
    b.push(lab(ax0, 404, "AXIAL POWER"), study(ax0, 418, "OFFSET"), T(ax0 + tw("OFFSET", 11, 600) + 6, 418, (AO < 0 ? "−" : "+") + fmt(Math.abs(AO) * 100) + " %", 13, C.tan));
    b.push(Ln(ax0, cT, ax0, cB, C.hair), Ln(ax0 + axs, cT, ax0 + axs, cB, C.faint), study(ax0, cB + 16, "0", { a: "middle" }), study(ax0 + axs, cB + 16, "1.0", { a: "middle" }));
    b.push(`<polygon points="${pts([[ax0, cB], ...pA, [ax0, cT]])}" fill="${C.tan}" fill-opacity="0.16"/>`, poly(pA, C.tan, 1.5));

    // ---------------------------------------------------------------- DG-3 / DG-7 loop mimic
    b.push(sec(356, 132, 524, "LOOP 1", C.blue, { sub: "OF 4" }));
    const yH = 384, yC = 424, vx0 = 360, vx1 = 480, xv = 420;
    // reactor vessel, cut open: shell, core barrel with its flange, core
    b.push(P(`M${vx0} 346 A60 40 0 0 1 ${vx1} 346 L${vx1} 650 A60 40 0 0 1 ${vx0} 650 Z`, { fill: "#000", stroke: C.blue, sw: 2 }));
    b.push(P(`M${vx0} 404 L380 404 L380 668 M${vx1} 404 L460 404 L460 668`, { stroke: C.blue, sw: 1.5 }));
    for (let x = 392; x <= 448; x += 8) b.push(Ln(x, cT, x, cB, C.blue, 1, { op: 0.4 }));
    b.push(R(388, cT, 64, cB - cT, "none", { stroke: C.blue, sw: 1.5 }));
    b.push(pipe([[vx1, yC], [470, yC], [470, 678], [xv, 678], [xv, yH], [vx1, yH]], true, { min: 50, every: 150 }));
    b.push(lab(xv, 334, "REACTOR VESSEL", { a: "middle" }));
    // hot leg, steam generator, pump, cold leg
    const xS = 730, xP = 630, xZ = 560;
    b.push(pipe([[vx1, yH], [xZ, yH]], true, { min: 999 }), pipe([[xZ, yH], [xS - 18, yH], [xS - 18, 364]], true, { min: 60 }));
    b.push(pipe([[xS + 18, 364], [xS + 18, yC], [xP + 15, yC]], true, { min: 50 }), pipe([[xP - 15, yC], [vx1, yC]]));
    b.push(sym.tank(xS - 40, 170, 80, 194, { rx: 24 }), Ln(xS - 40, 344, xS + 40, 344, C.blue, 1.5));
    b.push(P(`M${xS - 18} 364 L${xS - 18} 238 A18 18 0 0 1 ${xS + 18} 238 L${xS + 18} 364`, { stroke: C.tan, sw: 2 }), sym.chev(xS - 18, 330, xS - 18, 250, { n: 1, s: 4.5 }), sym.chev(xS + 18, 250, xS + 18, 330, { n: 1, s: 4.5 }));
    b.push(sym.pump(xP, yC, 15, true, { deg: 180 }), joint(xZ, yH));
    b.push(pt(490, 348, "HOT LEG", fmt(tHot), "°C"), pt(492, 446, "COLD LEG", fmt(tCold), "°C"));
    b.push(lab(xP, 460, "COOLANT PUMP", { a: "middle" }), T(xP, 476, "RUNNING", 13, C.tan, { a: "middle" }), val(xP, 494, "100", 14, C.tan, { u: "% FLOW", a: "middle" }));
    b.push(lab(xS - 10, 163, "STEAM GENERATOR", { a: "end" }));
    // secondary side: level, steam out, feed in
    b.push(segV(xS + 52, 188, 12, 98, sgLvl, { n: 12, ticks: [{ p: 0.5, col: C.sky }] }));
    b.push(pipe([[xS, 170], [xS, 156], [866, 156]], true, { min: 60, every: 200 }), bug(872, 156, "right", 5, C.tan));
    b.push(pipe([[872, 302], [xS + 40, 302]], true, { every: 200 }));
    b.push(lab(806, 176, "STEAM"), val(806, 196, fmt(pStm, 2), 18, C.tan, { u: "MPA" }), val(806, 214, fmt(steam, 0), 15, C.tan, { u: "KG/S" }), study(806, 228, "TO TURBINE"));
    b.push(lab(806, 252, "LEVEL"), val(806, 272, fmt(sgLvl * 100, 0), 18, C.tan, { u: "%" }), study(806, 286, "PROGRAM 50", { col: C.sky }));
    b.push(lab(806, 322, "FEED"), val(806, 340, fmt(steam, 0), 15, C.tan, { u: "KG/S" }), val(806, 358, fmt(tFeed, 0), 15, C.tan, { u: "°C" }), study(806, 372, "FROM FEED PUMPS"));
    // pressuriser on the hot leg: level column, heaters, spray
    b.push(pipe([[xZ, yH], [xZ, 336]], true, { min: 999 }), sym.tank(xZ - 22, 196, 44, 140, { rx: 14 }), segV(xZ - 15, 204, 30, 124, pzrLvl, { n: 12, ticks: [{ p: 0.58, col: C.sky }] }));
    b.push(pipe([[476, 178], [xZ, 178], [xZ, 196]], false), sym.valve(516, 178, 9, false), lab(476, 168, "SPRAY"), T(476 + tw("SPRAY", 12, 600, 0.4) + 8, 168, "CLOSED", 13, C.tan), study(476, 194, "FROM COLD LEG"));
    b.push(lab(594, 208, "PRESSURISER"), val(594, 232, fmt(pRcs, 2), 22, C.tan, { u: "MPA" }), val(594, 250, fmt(tPzr), 15, C.tan, { u: "°C" }));
    b.push(lab(594, 274, "LEVEL"), val(594, 294, fmt(pzrLvl * 100, 0), 18, C.tan, { u: "%" }), study(594 + tw("58", 18) + 22, 294, "PROGRAM 58", { col: C.sky }));
    b.push(lab(594, 316, "HEATERS"), Ci(599, 328, 4.5, C.tan), T(610, 333, "CONTROL 34 %", 13, C.tan), Ci(599, 345, 3.75, "none", { stroke: C.tan, sw: 1.5 }), T(610, 350, "BACKUP OFF", 13, C.tan));

    // ---------------------------------------------------------------- RD-13 neutron flux, one segment per decade
    const FX = 500, FW = 364, FY = 536, D0 = -10, ND = 13, fx = (e) => FX + (e - D0) / ND * FW, by = FY + 74;
    b.push(sec(FX, FY, FW, "NEUTRON FLUX", C.lilac, { sub: "% POWER · POWERS OF TEN" }));
    b.push(seg(FX, by, FW, 14, (2 - D0) / ND, { n: ND, gap: 3 }));
    for (let e = D0; e <= D0 + ND; e++) b.push(Ln(fx(e), by + 15, fx(e), by + 19, C.dim), e % 2 === 0 ? study(fx(e), by + 31, (e < 0 ? "−" : e > 0 ? "+" : "") + Math.abs(e), { a: "middle" }) : "");
    b.push(bracket(fx(-10), fx(-4), by - 26, { dir: "up", col: C.dim, label: "SOURCE RANGE · DE-ENERGISED" }), bracket(fx(0), fx(Math.log10(120)), by - 26, { dir: "up", col: C.lilac, label: "POWER RANGE" }), bracket(fx(-8), fx(Math.log10(200)), by - 6, { dir: "up", col: C.lilac, label: "INTERMEDIATE RANGE" }));
    b.push(lab(FX, by + 58, "POWER"), val(FX + 50, by + 60, "100.0", 20, C.tan, { u: "%" }), lab(FX + 150, by + 58, "STARTUP RATE"), val(FX + 150 + tw("STARTUP RATE", 12, 600, 0.4) + 10, by + 60, "0.00", 20, C.tan, { u: "DECADES/MIN" }));

    // ---------------------------------------------------------------- PL-11 pressure-temperature operating window
    const OX = 900, px0 = OX + 34, px1 = X + W - 6, py0 = 170, py1 = 548, sx = lin(250, 360, px0, px1), sy = lin(2, 20, py1, py0);
    b.push(sec(OX, 132, X + W - OX, "OPERATING WINDOW", C.blue), lab(px0 - 5, py0 - 9, "MPA", { size: 11, a: "end" }), lab(px1, py1 - 7, "°C", { size: 11, a: "end" }));
    b.push(LC.axisY(sy, [4, 8, 12, 16, 20], px0, { grid: [px0, px1] }), LC.axisX(sx, [250, 275, 300, 325, 350], py1, { tick: 4 }), Ln(px0, py1, px1, py1, C.hair), Ln(px0, py0, px0, py1, C.hair));
    b.push(poly(Array.from({ length: 56 }, (_, i) => [sx(250 + i * 2), sy(pSat(250 + i * 2))]), C.blue, 1.8), study(sx(322), sy(9.3), "SATURATION", { col: C.blue }), study(sx(268), sy(18.6), "LIQUID"), study(sx(336), sy(4.6), "STEAM"));
    b.push(Ln(px0, sy(TRIP.hi), px1, sy(TRIP.hi), C.blue, 1), study(px0 + 6, sy(TRIP.hi) - 5, "HIGH PRESSURE TRIP " + fmt(TRIP.hi), { col: C.blue }));
    b.push(Ln(px0, sy(TRIP.lo), px1, sy(TRIP.lo), C.blue, 1), study(px0 + 6, sy(TRIP.lo) + 14, "LOW PRESSURE TRIP " + fmt(TRIP.lo), { col: C.blue }));
    const oy = sy(pRcs);
    b.push(caliper(sx(tHot), sx(tPzr), oy, fmt(margin) + " K", { col: C.tan }));
    b.push(Ci(sx(tCold), oy, 4, C.tan), Ci(sx(tHot), oy, 4, C.tan), Ci(sx(tPzr), oy, 4, C.tan));
    b.push(T(sx(tCold), oy + 20, fmt(tCold), 14, C.tan, { a: "middle" }), lab(sx(tCold), oy + 34, "COLD LEG", { a: "middle", size: 11 }), T(sx(tHot), oy + 20, fmt(tHot), 14, C.tan, { a: "middle" }), lab(sx(tHot), oy + 34, "HOT LEG", { a: "middle", size: 11 }));
    b.push(T(sx(tPzr) + 3, oy + 20, fmt(tPzr), 14, C.tan), lab(sx(tPzr) + 3, oy + 34, "T-SAT", { size: 11 }));
    // coolant inventory balance
    b.push(sec(OX, 590, X + W - OX, "CHARGING AND LETDOWN", C.lilac, { sub: "L/MIN" }));
    b.push(list(OX, 618, X + W - OX, [["CHARGING", fmt(inv.charging, 0)], ["LETDOWN", fmt(inv.letdown, 0)], ["SEAL RETURN", fmt(inv.seals, 0)]], { rowH: 24, size: 18 }));

    // ---------------------------------------------------------------- AL-1 alert band
    b.push(alertBand(X, 708, W, 44, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Pressurised water reactor primary loop: safety function strip, vessel cutaway with axial power and rod banks, loop mimic with pressuriser and steam generator, neutron flux decade bar, pressure-temperature window");
  },
});
