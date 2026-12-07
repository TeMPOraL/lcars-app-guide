"use strict";
// H3 · Heat plant: the Level 3 equipment screen for the air-source heat pump, as a process mimic. Reached from 03 HEAT, view B2.
PLATES.push({
  id: "h3", half: "home", level: 3, W: 1280, H: 800,
  title: "Heat plant",
  kicker: "Home · Level 3 equipment · wall panel 1280 × 800",
  intro: "One machine in detail, for diagnosis: the refrigerant loop with its four state points, the water side from condenser to the two heating circuits, both tanks, and the heating curve it is following. Shown in steady heating on a cold evening, nothing wrong.",
  patterns: {
    "DG-3": "Process mimic: evaporator, compressor, condenser and expansion valve as one closed loop, then pump, diverter, tanks and circuits hung between a supply and a return main. Running parts are solid; the hot-water branch, with no flow, is dim.",
    "RD-12": "Both tanks are level columns whose segments take their colour from the temperature at that height, with the four sensor readings beside them.",
    "CL-2": "The tank colours are the field ramp on a fixed 20–60 °C scale, so the buffer looks as lukewarm as it is and the hot-water tank shows its layering.",
    "PL-11": "Operating window: supply against outside temperature, bounded by the maximum supply temperature and the heating limit.",
    "PL-6": "The operating point with the last twelve hours as a trail: it has been walking up the curve as the evening cooled.",
    "AN-6": "A caliper measures the margin from the present supply temperature to its upper limit.",
    "RD-2": "Equipment that has modes says its mode: RUNNING, HEATING, OPEN, STANDBY.",
    "RD-17": "Where the electrical input goes, and the day's counters, as plain lists whose rows add up.",
    "RD-15": "The next defrost is a T- time in the planned colour, at the evaporator it concerns.",
    "CT-8": "03 HEAT stays lit as the current screen; B2 PLANT is the view inside it.",
  },
  rules: [
    ["H1", "Level 3: every measured point of one machine. Opened from Level 2 when something needs diagnosing, not watched."],
    ["M1", "No cutaways, no spinning fan. State is fill plus a word: the compressor and pumps are solid, the closed diverter port is an outline."],
    ["M2", "Pressures and temperatures stand at the four points of the loop where the sensors are; supply, return and flow stand on their pipes."],
    ["M3", "Chevrons mark direction only where something flows. The branch to the hot-water tank is drawn, dim and without chevrons, because nothing moves in it. No line crosses another."],
    ["F6", "The tank colours get one small ramp key with its end values; every exact temperature is a number next to its sensor."],
  ],
  render() {
    const { C, T, Ln, Ci, lab, study, val, frame, sec, readout, segV, list, alertBand, poly, sym, fmt, lin, tw, ramp, pts, clamp } = LC;
    const b = [];

    // ---------------------------------------------------------------- model
    const OUT = 1.8, pEl = 1.10, cop = 3.4, qTh = pEl * cop;                       // °C outside, kW electrical, COP, kW thermal
    const tSup = 35.0, tRet = 30.0, CW = 1.163, flow = qTh / (CW * (tSup - tRet));  // kWh per m3 K; m3/h through the condenser
    const R290 = { pe: 4.1, te: -5.0, pc: 13.1, tc: 38.0, tSuc: 0.0, tDis: 65.2, tLiq: 33.0 };   // bar abs, °C
    const LIMIT = 16, MAXSUP = 55, curve = (o) => 22 + (tSup - 22) / (20 - OUT) * (20 - o);       // heating curve: supply setpoint against outside temperature
    const circ = [   // the floor circuit mixes its own return into the supply; the radiators take it as it comes
      { name: "FLOOR", sup: 30.5, ret: 26.0, flow: 0.48, mix: (30.5 - 26.0) / (tSup - 26.0) },
      { name: "RADIATORS", sup: 34.8, ret: 28.6, flow: 0.17 },
    ];
    circ.forEach((c) => { c.kw = c.flow * CW * (c.sup - c.ret); });                 // 2.51 + 1.23 = 3.74 kW, the condenser output
    const parts = [["FAN", 0.06], ["PUMPS", 0.04], ["CONTROL", 0.02]], pComp = pEl - parts.reduce((s, p) => s + p[1], 0);
    const day = { heat: 61.4, el: 17.6 };

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "HEAT · PLANT", items: [{ w: 170, col: C.blue, t: "AUTO · HEATING" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "TELEMETRY · 31 POINTS" }, { w: 150, col: C.lilac, t: "DATA AGE 2 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.steel, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.orange, num: "03", name: "HEAT", st: "NOMINAL", cur: true },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
        { h: 6, col: "#000000" },
        { h: 40, col: C.lilac, num: "B1", name: "ROOMS" },
        { h: 40, col: C.orange, num: "B2", name: "PLANT", cur: true },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const cw = (W - 4 * 16) / 5;
    [
      ["HEAT OUTPUT · KW", fmt(qTh, 2), `INPUT ${fmt(pEl, 2)} KW`],
      ["COP", fmt(cop, 1), `OUTSIDE ${fmt(OUT)} °C`],
      ["SUPPLY · °C", fmt(tSup), `SET ${fmt(curve(OUT))}`],
      ["RETURN · °C", fmt(tRet), `SPREAD ${fmt(tSup - tRet)} K · ${fmt(flow, 2)} M³/H`],
      ["MODE", "HEATING", "NEXT DEFROST T-0:18"],
    ].forEach(([l, v, st], i) => b.push(readout(X + i * (cw + 16), 54, l, v, { size: 36, st })));

    // ---------------------------------------------------------------- DG-3 mimic
    const yT = 180, yB = 442, yS = 218, yR = 402, y0 = 204, y1 = 418, t0 = 240, t1 = 382;   // refrigerant top and bottom pipes, water supply and return mains, exchanger and tank extents
    // pipe along a list of points; a flowing pipe gets a chevron on every straight run long enough to hold one (M3)
    const pipe = (a, on = true, o = {}) => {
      let s = poly(a, on ? C.tan : C.dim, on ? 2 : 1.5);
      if (on) for (let i = 1; i < a.length; i++) { const [p, q] = [a[i - 1], a[i]]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) >= (o.min ?? 40)) s += sym.chev(p[0], p[1], q[0], q[1], { every: o.every ?? 100, s: 4.5 }); }
      return s;
    };
    const tri = (q, x, y, open) => `<polygon points="${pts([...q, [x, y]])}" fill="${open ? C.tan : "#000"}" stroke="${C.tan}" stroke-width="1.5" stroke-linejoin="round"/>`;
    // three-way valve: one triangle per port, solid where the port is open
    const v3 = (x, y, s, ports) => Object.entries(ports).map(([k, open]) => tri(k === "l" ? [[x - s, y - s * 0.6], [x - s, y + s * 0.6]] : k === "r" ? [[x + s, y - s * 0.6], [x + s, y + s * 0.6]] : k === "t" ? [[x - s * 0.6, y - s], [x + s * 0.6, y - s]] : [[x - s * 0.6, y + s], [x + s * 0.6, y + s]], x, y, open)).join("");
    const fan = (x, y, r, on) => Ci(x, y, r, on ? C.tan : "#000", { stroke: C.tan, sw: 2 }) + [-1, 1].map((k) => `<polygon points="${pts([[x - r * 0.3, y + k * r * 0.78], [x + r * 0.3, y + k * r * 0.78], [x, y]])}" fill="${on ? "#000" : C.tan}"/>`).join("");
    const pt = (x, y, l, v, u, o = {}) => lab(x, y, l, { a: o.a }) + val(x, y + 18, v, 16, C.tan, { u, a: o.a });   // label over value
    const joint = (x, y, on = true) => Ci(x, y, 3, on ? C.tan : C.dim);
    // a name and what the part is doing, on one line centred at xm: [text, "l" label | "v" value]
    const line = (xm, y, items) => { const wd = ([t, k]) => k === "l" ? tw(t, 12, 600, 0.4) : tw(t, 14); let x = xm - (items.reduce((s, it) => s + wd(it) + 8, -8)) / 2, s = ""; for (const it of items) { s += it[1] === "l" ? lab(x, y, it[0]) : T(x, y, it[0], 14, C.tan); x += wd(it) + 8; } return s; };

    b.push(sec(X, 130, 340, "REFRIGERANT", C.lilac, { sub: "R290" }), sec(488, 130, X + W - 488, "WATER", C.blue));

    // refrigerant loop: evaporator -> compressor -> condenser -> expansion valve -> evaporator
    const xE = 216, xK = 340, xC = 460, ym = (y0 + y1) / 2;
    b.push(pipe([[xE, y0], [xE, yT], [xK - 14, yT]]), pipe([[xK + 14, yT], [xC, yT], [xC, y0]]), pipe([[xC, y1], [xC, yB], [xK + 10, yB]]), pipe([[xK - 10, yB], [xE, yB], [xE, y1]]));
    b.push(pipe([[150, ym], [258, ym]], true, { min: 999 }), LC.bug(263, ym, "right", 5, C.tan));
    b.push(sym.hx(xE - 20, y0, 40, y1 - y0), sym.hx(xC - 20, y0, 40, y1 - y0), fan(168, ym, 14, true));
    b.push(sym.pump(xK, yT, 14, true), sym.valve(xK, yB, 10, true));
    b.push(lab(X + 6, yT - 10, "EVAPORATOR"), lab(xC + 10, yT - 10, "CONDENSER"));
    b.push(line(xK, yT - 19, [["COMPRESSOR", "l"], ["RUNNING", "v"], ["48 HZ", "v"], [fmt(pComp, 2) + " KW", "v"]]), line(xK, yB + 23, [["EXPANSION VALVE", "l"], ["41 %", "v"]]));
    // the four state points, inside the loop, each at its corner
    b.push(lab(246, 201, "SUCTION"), val(246, 219, fmt(R290.pe), 16, C.tan, { u: "BAR" }), val(246, 237, fmt(R290.tSuc), 16, C.tan, { u: "°C" }), study(246, 252, `SUPERHEAT ${fmt(R290.tSuc - R290.te)} K`));
    b.push(lab(432, 201, "DISCHARGE", { a: "end" }), val(432, 219, fmt(R290.pc), 16, C.tan, { u: "BAR", a: "end" }), val(432, 237, fmt(R290.tDis), 16, C.tan, { u: "°C", a: "end" }));
    b.push(study(432, 377, `SUBCOOLING ${fmt(R290.tc - R290.tLiq)} K`, { a: "end" }), lab(432, 392, "LIQUID", { a: "end" }), val(432, 410, fmt(R290.pc), 16, C.tan, { u: "BAR", a: "end" }), val(432, 428, fmt(R290.tLiq), 16, C.tan, { u: "°C", a: "end" }));
    b.push(lab(246, 392, "EXPANDED"), val(246, 410, fmt(R290.pe), 16, C.tan, { u: "BAR" }), val(246, 428, "−" + fmt(-R290.te), 16, C.tan, { u: "°C" }));
    b.push(pt(272, ym - 10, "AIR OUT", "−1.6", "°C"), pt(432, ym - 10, "CONDENSING", fmt(R290.tc), "°C", { a: "end" }));
    // outdoor side
    b.push(pt(X + 6, ym - 58, "AIR IN", fmt(OUT), "°C"), pt(X + 6, ym + 36, "FAN", "62", "%"), lab(X + 6, ym + 82, "DEFROST"), T(X + 6, ym + 99, "T-0:18", 15, C.sky));

    // water side: every consumer is a rung between the supply main (top) and the return main (bottom)
    const xP = 560, xV = 630, xBuf = 830, xF = 966, xRd = 1116, tW = 40;
    b.push(pipe([[xC + 20, yS], [xP - 13, yS]]), pipe([[xP + 13, yS], [xV - 10, yS]]), pipe([[xV + 10, yS], [xBuf, yS]], true, { every: 200 }), pipe([[xBuf, yS], [xF, yS]], true, { every: 200 }), pipe([[xF, yS], [xRd, yS], [xRd, 243]], true, { min: 60, every: 200 }));
    b.push(pipe([[xRd, 308], [xRd, yR], [xF, yR]], true, { every: 200 }), pipe([[xF, yR], [xBuf, yR]], true, { every: 200 }), pipe([[xBuf, yR], [xV, yR]], true, { every: 200 }), pipe([[xV, yR], [xC + 20, yR]], true, { min: 999 }), sym.chev(xP - 20, yR, xC + 20, yR, { n: 1, s: 4.5 }));
    b.push(pipe([[xV, yS + 10], [xV, t0]], false), pipe([[xV, t1], [xV, yR]], false), pipe([[xBuf, yS], [xBuf, t0]], true, { min: 20 }), pipe([[xBuf, t1], [xBuf, yR]], true, { min: 20 }));
    b.push(joint(xBuf, yS), joint(xBuf, yR), joint(xV, yR, false), joint(xF, yS), joint(xF, yR));
    b.push(sym.pump(xP, yS, 13, true), v3(xV, yS, 10, { l: true, r: true, b: false }));
    b.push(pt(xC + 28, yS - 26, "SUPPLY", fmt(tSup), "°C"), pt(xC + 28, yR - 26, "RETURN", fmt(tRet), "°C"), pt(xP - 12, yR - 26, "FLOW", fmt(flow, 2), "M³/H"));
    b.push(lab(xP, yS + 29, "PUMP", { a: "middle" }), T(xP, yS + 45, "RUNNING", 13, C.tan, { a: "middle" }), lab(xV, yS - 29, "DIVERTER", { a: "middle" }), T(xV, yS - 14, "HEATING", 13, C.tan, { a: "middle" }));
    // tanks: stratified level columns on the fixed 20-60 °C ramp, sensors at four heights
    const tank = (xm, name, note, temps, set) => {
      const x = xm - tW / 2, N = 10, hgt = t1 - t0 - 10, at = (p) => { const k = clamp((p - 0.2) / 0.2, 0, 2.999), i = Math.floor(k); return temps[i] + (temps[i + 1] - temps[i]) * (k - i); };
      b.push(sym.tank(x, t0, tW, t1 - t0, { rx: 8 }), segV(x + 5, t0 + 5, tW - 10, hgt, 1, { n: N, cols: Array.from({ length: N }, (_, i) => ramp(clamp((at((i + 0.5) / N) - 20) / 40))) }));
      [0.2, 0.4, 0.6, 0.8].forEach((h, i) => { const y = t1 - 5 - h * hgt; b.push(Ln(x + tW, y, x + tW + 5, y, C.blue, 1.5), T(x + tW + 10, y + 5, fmt(temps[i]), 14, C.tan)); });
      b.push(lab(x + tW + 10, t0 + 2, name), study(x + tW + 10 + tw(name, 12, 600, 0.4) + 7, t0 + 2, note));
      if (set) b.push(study(x + tW + 10 + tw(fmt(temps[3]), 14) + 8, t1 - 5 - 0.8 * hgt + 4, "SET " + fmt(set), { col: C.sky }));
    };
    tank(xV, "HOT WATER", "180 L · STANDBY", [29.4, 44.8, 51.2, 52.4], 50); tank(xBuf, "BUFFER", "200 L", [30.2, 32.6, 34.5, 34.8]);
    b.push(LC.rampKey(xV + 30, yR + 16, 120, 6, { lo: "20", hi: "60", label: "TANK · °C" }));
    // heating circuits
    b.push(pipe([[xF, yS], [xF, 243]]), pipe([[xF, 263], [xF, 284]]), pipe([[xF, 308], [xF, 372]]), pipe([[xF, 372], [xF, yR]]), pipe([[xF, 372], [xF - 28, 372], [xF - 28, 253], [xF - 10, 253]], true, { min: 60 }), joint(xF, 372));
    b.push(pipe([[xRd, 261], [xRd, 284]]));
    b.push(v3(xF, 253, 10, { t: true, b: true, l: true }), sym.pump(xF, 296, 12, true, { deg: 90 }), sym.valve(xRd, 252, 9, true, { vertical: true }), sym.pump(xRd, 296, 12, true, { deg: 90 }));
    const rows = (x, c, valve) => {
      const xr = x + 100, row = (y, l, v, u) => lab(x, y, l) + val(xr, y, v, 15, C.tan, { u, a: "end" });
      b.push(T(x, 242, c.name, 14, C.lilac), val(xr, 243, fmt(c.kw, 2), 16, C.tan, { u: "KW", a: "end" }));
      b.push(row(262, valve[0], valve[1], valve[2]), row(300, "SUPPLY", fmt(c.sup), "°C"), row(320, "FLOW", fmt(c.flow, 2), "M³/H"), row(376, "RETURN", fmt(c.ret), "°C"));
    };
    rows(xF + 22, circ[0], ["MIXING", fmt(circ[0].mix * 100, 0), "%"]); rows(xRd + 22, circ[1], ["VALVE", "OPEN", null]);

    // ---------------------------------------------------------------- PL-11 / PL-6 heating curve as an operating window
    const HY = 476, px0 = X + 34, px1 = 560, py0 = HY + 30, py1 = 614, sx = lin(-15, 20, px0, px1), sy = lin(20, 60, py1, py0);
    b.push(sec(X, HY, 460, "HEATING CURVE", C.blue, { sub: "SUPPLY · °C" }));
    b.push(LC.axisY(sy, [20, 30, 40, 50, 60], px0, { grid: [px0, px1] }), LC.axisX(sx, [-15, -10, -5, 0, 5, 10, 15, 20], py1, { tick: 4, fmt: (v) => (v < 0 ? "−" : "") + Math.abs(v) }), Ln(px0, py1, px1, py1, C.hair));
    b.push(lab(px1 + 12, py1 + 17, "OUTSIDE · °C", { size: 11 }));
    b.push(Ln(px0, sy(MAXSUP), px1, sy(MAXSUP), C.blue, 1.2), study(px1 - 4, sy(MAXSUP) - 5, "MAX SUPPLY " + MAXSUP, { col: C.blue, a: "end" }));
    b.push(Ln(sx(LIMIT), py1, sx(LIMIT), sy(MAXSUP), C.blue, 1.2), study(sx(LIMIT) - 6, sy(45), "HEATING LIMIT " + LIMIT, { col: C.blue, a: "end" }));
    b.push(poly([[sx(-15), sy(curve(-15))], [sx(LIMIT), sy(curve(LIMIT))]], C.sky, 1.5, { dash: "5 3" }), study(sx(-14), sy(curve(-14)) - 7, "SET", { col: C.sky }));
    const rn = LC.rng(11), trail = Array.from({ length: 37 }, (_, i) => { const h = 8.43 + i / 3, o = OUT + 6.3 * Math.exp(-(((h - 14) / 3.4) ** 2)) + 4.4 * clamp((14 - h) / 8, 0, 1) - (i === 36 ? 0 : 0.2 * (rn() - 0.5)); return [sx(o), sy(curve(o) + (i === 36 ? 0 : 1.1 * (rn() - 0.5)))]; });
    const cx = sx(OUT), cy = sy(tSup);
    b.push(poly(trail, C.tan, 1.2, { op: 0.8 }), Ci(cx, cy, 4, C.tan));
    b.push(Ln(cx, cy - 7, cx, sy(MAXSUP), C.tan, 1.2), Ln(cx - 5, sy(MAXSUP), cx + 5, sy(MAXSUP), C.tan, 1.2), T(cx - 7, (cy + sy(MAXSUP)) / 2 + 4, `${fmt(MAXSUP - tSup)} K`, 11, C.tan, { w: 600, a: "end" }));
    b.push(T(cx - 9, cy + 19, fmt(tSup), 14, C.tan, { a: "end" }), study(cx - 9, cy + 32, `AT ${fmt(OUT)}`, { a: "end" }));

    // ---------------------------------------------------------------- where the input goes; the day so far
    const EX = 640, EW = 236;
    b.push(sec(EX, HY, EW, "ELECTRICAL INPUT", C.tan, { sub: "KW" }));
    b.push(list(EX, HY + 28, EW, [["COMPRESSOR", fmt(pComp, 2)], ...parts.map(([l, k]) => [l, fmt(k, 2)])], { rowH: 22, size: 16 }));
    b.push(Ln(EX, HY + 120, EX + EW, HY + 120, C.hair), lab(EX + 12, HY + 138, "TOTAL"), T(EX + EW, HY + 140, fmt(pEl, 2), 18, C.tan, { a: "end" }));
    const DX = 920, DW = X + W - DX;
    b.push(sec(DX, HY, DW, "TODAY", C.lilac));
    b.push(list(DX, HY + 28, DW, [["HEAT DELIVERED", fmt(day.heat), { u: "KWH" }], ["ELECTRICAL INPUT", fmt(day.el), { u: "KWH" }], ["COP · DAY", fmt(day.heat / day.el)], ["COMPRESSOR RUN", "17:42", { u: "H" }], ["COMPRESSOR STARTS", "4"], ["DEFROSTS", "11"]], { rowH: 22, size: 16 }));

    // ---------------------------------------------------------------- AL-1 alert band
    b.push(alertBand(X, 646, W, 44, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Heat pump plant: refrigerant loop with four state points, water side with pump, diverter, hot-water and buffer tanks and two heating circuits, heating curve with operating point");
  },
});
