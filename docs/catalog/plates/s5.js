"use strict";
// S5 · Assembly: a 3U CubeSat pulled apart along its long axis. Callout numbers on the drawing key the parts table; the selected part gets a reticle and a detail section.
PLATES.push({
  id: "s5", half: "science", level: 3, W: 1280, H: 800,
  title: "Assembly · exploded view",
  kicker: "Science · Level 3 equipment · 1280 × 800",
  intro: "A 3U CubeSat in orbit, drawn pulled apart along its long axis so every unit can be seen in its true order and size. The numbers on the drawing are the row numbers of the table, which carries mass, power and temperature; the battery pack is selected.",
  patterns: {
    "DG-6": "The stack is separated along Z only, in true order, one scale for every part. The camera has not moved; the dashed outline around it is the stowed envelope.",
    "AN-5": "Each part has one leader to its number. The numbers stand on a line parallel to the axis, so they read in order.",
    "RD-16": "Parts table keyed by callout number: mass, orbit-average load, temperature. The summary lines add up the columns and set them against the limit and the supply.",
    "AN-4": "The selected part carries a reticle and is drawn in orange; its number and its table row take the same colour.",
    "FR-6": "Inset in a thin tray: the assembled satellite, with the selected part's station along the axis marked and its number as the caption.",
    "AN-2": "Above the drawing the same stack is shown stowed, at the drawing's scale. A bracket on it is the allowed range for the centre of mass; the bug inside is where it is, tagged EST.",
    "RD-3": "Mass is a limit bar on a fixed 0 to 4,400 g scale with the 4,000 g limit as a tick.",
    "RD-5": "Load against supply on one 0 to 8 W bar: the load is the lit part, the supply is a bug, the gap between them is the margin.",
    "RD-10": "Four cell voltages as identical bars on one fixed 3.0 to 4.2 V scale, so a weak cell would show without reading numbers.",
    "RD-17": "Pack voltage, temperature, charge and heater state as a short list beside the cells.",
  },
  rules: [
    ["M5", "One explosion axis, true order and proportion. The structure and its side panel cannot leave along Z, so they are set down beside the envelope they came from, joined to it by trail lines."],
    ["M1", "Line drawing only: one line weight, one faint fill to hide what is behind, no shading and no perspective. The three axes of the projection are drawn as the scale."],
    ["C8", "Orange marks the selected part in all four places it appears: drawing, inset, table row, detail head. Nothing else on the screen is orange."],
    ["T2", "Units stand in the column heads; the numbers below are bare, right-aligned, and the columns add up to the totals shown."],
    ["C2", "Everything is within limits, so the alert band is dark and no value is coloured. Margins are stated as numbers, not as approval."],
  ],
  render() {
    const { C, T, R, Ln, P, lab, study, frame, sec, tray, readout, list, seg, reticle, leader, alertBand, fmt, mix, rng, gauss, n } = LC;
    const b = [], RAD = Math.PI / 180;

    // ---------------------------------------------------------------- the parts. z0, z1: stowed station along the axis, mm from the +Z face.
    // mass g (as weighed), load W (orbit average over the last orbit, null = unpowered), temperature °C (now)
    const PARTS = [
      { no: 1, name: "UHF ANTENNA · 4 TAPES", z0: 0, z1: 7, m: 89, p: 0, T: -4.1 },
      { no: 2, name: "+Z PANEL · SUN SENSOR", z0: 7, z1: 9, m: 62, p: 0.03, T: -5.6 },
      { no: 3, name: "POWER BOARD", z0: 13, z1: 28, m: 148, p: 0.25, T: 17.8 },
      { no: 4, name: "BATTERY PACK · 40 WH", z0: 31, z1: 54, m: 258, p: 0.10, T: 14.2 },
      { no: 5, name: "FLIGHT COMPUTER", z0: 58, z1: 70, m: 94, p: 0.42, T: 21.3 },
      { no: 6, name: "UHF TRANSCEIVER", z0: 74, z1: 89, m: 78, p: 0.55, T: 23.9 },
      { no: 7, name: "ATTITUDE UNIT · 3 WHEELS", z0: 93, z1: 143, m: 554, p: 1.40, T: 19.4 },
      { no: 8, name: "STAR TRACKER", z0: 147, z1: 185, m: 106, p: 0.65, T: 6.2 },
      { no: 9, name: "S-BAND TRANSMITTER", z0: 189, z1: 204, m: 132, p: 0.85, T: 26.7 },
      { no: 10, name: "PAYLOAD CAMERA", z0: 212, z1: 336, m: 1180, p: 1.55, T: 11.9 },
      { no: 11, name: "−Z PANEL · S-BAND PATCH", z0: 338.5, z1: 340.5, m: 71, p: 0, T: 2.8 },
      { no: 12, name: "STRUCTURE · RAILS", z0: 0, z1: 340.5, m: 408, p: null, T: 8.3 },
      { no: 13, name: "SOLAR PANEL × 4", z0: 5, z1: 335, m: 560, p: null, T: 31.4 },
    ];
    const SEL = 4, LIMIT = 4000, SUPPLY = 7.04, LEN = 340.5;
    const mass = PARTS.reduce((s, p) => s + p.m, 0), load = PARTS.reduce((s, p) => s + (p.p || 0), 0);
    const mMargin = LIMIT - mass, pMargin = SUPPLY - load, sel = PARTS[SEL - 1];
    const cm = PARTS.reduce((s, p) => s + p.m * (p.z0 + p.z1) / 2, 0) / mass;           // centre of mass along the axis, each part taken at mid-station
    const stack = PARTS.slice(0, 11), GAP = 44;
    let cur = 0; for (const p of stack) { p.e = cur; cur += p.z1 - p.z0 + GAP; }       // exploded station of each part, equal gaps
    const E0 = stack[9].e - stack[9].z0;                                               // the camera stays where it is: the envelope sits around it
    // battery: four cells in series, 40 Wh
    const rnd = rng(54), cells = [0, 1, 2, 3].map(() => Math.round((3.972 + gauss(rnd) * 0.007) * 100) / 100);
    const packV = cells.reduce((s, v) => s + v, 0), SOC = 81, WH = 40;

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "ASSEMBLY · 3U", items: [{ w: 200, col: C.blue, t: "SURVEY CRAFT 2 · IN ORBIT" }, { w: 150, col: C.tan, t: "ORBIT 5,212" }, { flex: 1, kind: "big", t: "14:07:32" }, { w: 80, kind: "cap", col: C.orange, t: "UT" }] },
      bottom: { col: C.blue, arm: 330, label: "ENGINEERING", items: [{ w: 230, col: C.tan, t: "UHF LINK · 9.6 KBIT/S" }, { w: 160, col: C.lilac, t: "DATA AGE 4 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "STATUS", st: "NOMINAL" },
        { flex: 1, col: C.orange, num: "02", name: "ASSEMBLY", st: "13 PARTS", cur: true },
        { flex: 1, col: C.lilac, num: "03", name: "POWER", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "04", name: "THERMAL", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "ATTITUDE", st: "NADIR HOLD" },
        { flex: 1, col: C.lilac, num: "06", name: "LINK", st: "IN PASS" },
        { h: 52, col: C.tan, num: "B1", name: "VIEW", st: "EXPLODED Z" },
        { h: 52, col: C.blue, num: "B2", name: "PART", st: "04 OF 13" },
        { h: 52, col: C.steel, num: "B3", name: "COLUMNS", st: "MASS PWR TEMP" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const gw = W / 4;
    b.push(readout(X, 54, "MASS · G", fmt(mass, 0), { size: 36, st: `LIMIT ${fmt(LIMIT, 0)} · MARGIN ${fmt(mMargin, 0)}` }));
    b.push(readout(X + gw, 54, "MASS MARGIN · G", fmt(mMargin, 0), { size: 36, st: `${fmt(mMargin / LIMIT * 100, 1)} % OF LIMIT` }));
    b.push(readout(X + 2 * gw, 54, "POWER MARGIN · W", "+" + fmt(pMargin, 2), { size: 36, st: `LOAD ${fmt(load, 2)} · SUPPLY ${fmt(SUPPLY, 2)} · LAST ORBIT` }));
    b.push(readout(X + 3 * gw, 54, "SELECTED · 04", "BATTERY PACK", { size: 36, col: C.orange, tick: C.orange, st: `${fmt(sel.m, 0)} G · ${fmt(sel.T, 1)} °C · CHARGE ${SOC} %` }));

    // ---------------------------------------------------------------- projection: one oblique view for everything (M1: no perspective)
    // x toward the viewer at half scale, y up, t = station along the axis from the +Z face (so +Z is upper left, −Z lower right)
    const AX = 9 * RAD, FILL = mix(C.blue, "#000000", 0.93);
    const view = (ox, oy, S) => {
      const EX = [-0.40 * S, 0.30 * S], ET = [Math.cos(AX) * S, Math.sin(AX) * S];
      const pj = (x, y, t) => [ox + x * EX[0] + t * ET[0], oy + x * EX[1] - y * S + t * ET[1]];
      const dep = (x, y, t) => x + 0.363 * y + 0.405 * t;                                 // larger = nearer the viewer
      const d2 = (a) => "M" + a.map((q) => { const [px, py] = pj(q[0], q[1], q[2]); return `${n(px)} ${n(py)}`; }).join(" L");
      const pg = (a, o = {}) => P(d2(a) + (o.open ? "" : " Z"), { fill: o.fill ?? FILL, stroke: o.stroke === null ? undefined : (o.col ?? C.blue), sw: o.sw ?? 1, dash: o.dash, join: "round", op: o.op });
      const ln = (p, q, o = {}) => { const A = pj(p[0], p[1], p[2]), B = pj(q[0], q[1], q[2]); return Ln(A[0], A[1], B[0], B[1], o.col ?? C.blue, o.sw ?? 1, { dash: o.dash, op: o.op }); };
      // box: the three faces the viewer can see (+y, +x, +t)
      const box = (x0, x1, y0, y1, t0, t1, o = {}) => ({ d: dep((x0 + x1) / 2, (y0 + y1) / 2, (t0 + t1) / 2), s:
        pg([[x0, y1, t0], [x1, y1, t0], [x1, y1, t1], [x0, y1, t1]], o) + pg([[x1, y0, t0], [x1, y1, t0], [x1, y1, t1], [x1, y0, t1]], o) + pg([[x0, y0, t1], [x1, y0, t1], [x1, y1, t1], [x0, y1, t1]], o) });
      // cylinder along one axis from the far end c, length len: far rim, body between the two tangent lines, near rim (and an inner rim for an opening)
      const UV = { x: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], y: [[1, 0, 0], [0, 0, 1], [0, 1, 0]], t: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
      const ringPts = (c, u, v, r, N = 40) => Array.from({ length: N }, (_, i) => { const th = i / N * 2 * Math.PI, cs = Math.cos(th) * r, sn = Math.sin(th) * r; return [c[0] + cs * u[0] + sn * v[0], c[1] + cs * u[1] + sn * v[1], c[2] + cs * u[2] + sn * v[2]]; });
      const ring = (ax, c, r, o = {}) => pg(ringPts(c, UV[ax][0], UV[ax][1], r), o);
      const cyl = (ax, c, r, len, o = {}) => {
        const [u, v, a] = UV[ax], c1 = [c[0] + a[0] * len, c[1] + a[1] * len, c[2] + a[2] * len];
        const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], cr = (p, q) => p[0] * q[1] - p[1] * q[0], o0 = pj(0, 0, 0);
        const dd = sub(pj(a[0], a[1], a[2]), o0), th = Math.atan2(cr(sub(pj(v[0], v[1], v[2]), o0), dd), cr(sub(pj(u[0], u[1], u[2]), o0), dd));
        const tp = (cc, k) => { const cs = Math.cos(th + k * Math.PI) * r, sn = Math.sin(th + k * Math.PI) * r; return [cc[0] + cs * u[0] + sn * v[0], cc[1] + cs * u[1] + sn * v[1], cc[2] + cs * u[2] + sn * v[2]]; };
        return { d: dep((c[0] + c1[0]) / 2, (c[1] + c1[1]) / 2, (c[2] + c1[2]) / 2), s:
          ring(ax, c, r, o) + pg([tp(c, 0), tp(c1, 0), tp(c1, 1), tp(c, 1)], { ...o, stroke: null }) + ln(tp(c, 0), tp(c1, 0), o) + ln(tp(c, 1), tp(c1, 1), o) + ring(ax, c1, r, o) +
          (o.inner ? ring(ax, c1, o.inner, { ...o, fill: "#000000" }) : "") };
      };
      const sorted = (a) => a.slice().sort((p, q) => p.d - q.d).map((p) => p.s).join("");
      return { pj, pg, ln, box, cyl, ring, sorted, S };
    };

    // ---------------------------------------------------------------- part geometry, mm. e = station of the part's +Z face in this view.
    const board = (v, e, o) => v.box(-48, 48, -45, 45, e, e + 1.6, o).s + v.box(-36, 36, -45, -39, e + 1.6, e + 10, o).s;   // card with its stack connector
    const tapes = (v, e, o, far) => {                                                                                      // four quarter-wave tapes, 170 mm
      const q = (a) => v.pg(a, { ...o, fill: FILL });
      return far ? q([[-49, -3, e + 3], [-219, -3, e + 3], [-219, 3, e + 3], [-49, 3, e + 3]]) + q([[-3, -49, e + 3], [-3, -219, e + 3], [3, -219, e + 3], [3, -49, e + 3]])
                 : q([[49, -3, e + 3], [219, -3, e + 3], [219, 3, e + 3], [49, 3, e + 3]]) + q([[-3, 49, e + 3], [-3, 219, e + 3], [3, 219, e + 3], [3, 49, e + 3]]);
    };
    const DRAW = {
      1: (v, e, o) => tapes(v, e, o, true) + v.box(-49, 49, -49, 49, e, e + 7, o).s + tapes(v, e, o, false),
      2: (v, e, o) => v.box(-50, 50, -50, 50, e, e + 2, o).s + v.pg([[-9, -9, e + 2], [9, -9, e + 2], [9, 9, e + 2], [-9, 9, e + 2]], { ...o, fill: "none", dash: "2 2" }),   // sun sensor is on the far face: hidden line
      3: (v, e, o) => board(v, e, o) + v.sorted([v.box(-34, 2, 4, 36, e + 1.6, e + 9, o), v.cyl("t", [22, 22, e + 1.6], 8, 8, o), v.cyl("t", [22, -2, e + 1.6], 8, 8, o), v.box(-34, -8, -30, -10, e + 1.6, e + 6, o)]),
      4: (v, e, o) => board(v, e, o) + v.sorted([-27, -9, 9, 27].map((y) => v.cyl("x", [-32.5, y, e + 11], 9, 65, o))),
      5: (v, e, o) => board(v, e, o) + v.sorted([v.box(-14, 12, 2, 28, e + 1.6, e + 4.5, o), v.box(-38, -22, 8, 32, e + 1.6, e + 4, o), v.box(20, 38, -30, -8, e + 1.6, e + 5, o), v.box(-30, 8, -30, -16, e + 1.6, e + 3.5, o)]),
      6: (v, e, o) => board(v, e, o) + v.sorted([v.box(-36, 30, -14, 36, e + 1.6, e + 9, o), v.cyl("t", [39, 30, e + 1.6], 3, 9, o), v.cyl("t", [39, 14, e + 1.6], 3, 9, o)]),
      7: (v, e, o) => board(v, e, o) + v.sorted([
        v.cyl("y", [-42, -36, e + 8], 4.5, 72, o), v.cyl("x", [-34, 40, e + 8], 4.5, 70, o),                               // two torque rods
        v.cyl("t", [-16, 12, e + 4], 17, 18, o), v.cyl("x", [-8, -22, e + 30], 17, 18, o), v.cyl("y", [24, -4, e + 28], 17, 18, o) ]),   // three wheels, one per axis
      8: (v, e, o) => v.box(-48, 48, -45, 45, e, e + 1.6, o).s + v.sorted([v.box(-26, 12, -20, 20, e + 1.6, e + 38, o), v.cyl("x", [12, 0, e + 20], 16, 36, { ...o, inner: 12 })]),
      9: (v, e, o) => board(v, e, o) + v.sorted([v.box(-32, 34, -8, 36, e + 1.6, e + 8, o), v.cyl("t", [-38, 28, e + 1.6], 3, 9, o), v.box(-20, 20, -32, -16, e + 1.6, e + 5, o)]),
      10: (v, e, o) => v.box(-46, 46, -46, 46, e, e + 30, o).s + v.cyl("t", [0, 0, e + 30], 37, 74, o).s + v.cyl("t", [0, 0, e + 104], 41, 20, { ...o, inner: 31 }).s,
      11: (v, e, o) => v.box(-50, 50, -50, 50, e, e + 2, o).s + v.ring("t", [0, 0, e + 2], 31, { ...o, fill: "#000000" }) + v.box(24, 43, 24, 43, e + 2, e + 4, o).s,
    };
    // structure: four rails and four rib frames, set y0 below the axis
    const structure = (v, e, y0, o) => {
      const a = [], r0 = 41.5, r1 = 50;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) a.push(v.box(sx < 0 ? -r1 : r0, sx < 0 ? -r0 : r1, y0 + (sy < 0 ? -r1 : r0), y0 + (sy < 0 ? -r0 : r1), e, e + LEN, o));
      for (const t of [0, 110.5, 224, 334.5]) {
        for (const sy of [-1, 1]) a.push(v.box(-r0, r0, y0 + (sy < 0 ? -r1 : r0), y0 + (sy < 0 ? -r0 : r1), e + t, e + t + 6, o));
        for (const sx of [-1, 1]) a.push(v.box(sx < 0 ? -r1 : r0, sx < 0 ? -r0 : r1, y0 - r0, y0 + r0, e + t, e + t + 6, o));
      }
      return v.sorted(a);
    };
    const panel = (v, e, y0, x0, o) => {                                                    // side panel, seven cells, seen on its outer face
      let s = v.box(x0, x0 + 2, y0 - 41, y0 + 41, e + 5, e + 335, o).s;
      for (let i = 0; i < 7; i++) { const t = e + 12 + i * 46; s += v.pg([[x0 + 2, y0 - 37, t], [x0 + 2, y0 + 37, t], [x0 + 2, y0 + 37, t + 40], [x0 + 2, y0 - 37, t + 40]], { ...o, fill: "none", sw: 0.8 }); }
      return s;
    };

    // ---------------------------------------------------------------- DG-6 exploded view
    const DW = 730;
    b.push(sec(X, 138, DW, "EXPLODED VIEW", C.blue, { sub: "AXIS Z · 13 PARTS" }));
    const V = view(X + 102, 345, 0.8), DROP = 146, PX = 330;
    const axisEnd = cur - GAP;
    // stowed envelope around the camera, the axis, and the trail lines of the two parts that leave sideways
    b.push(V.pg([[-50, 50, E0], [50, 50, E0], [50, 50, E0 + LEN], [-50, 50, E0 + LEN]], { fill: "none", col: C.dim, dash: "3 3" }));
    b.push(V.pg([[50, -50, E0], [50, 50, E0], [50, 50, E0 + LEN], [50, -50, E0 + LEN]], { fill: "none", col: C.dim, dash: "3 3" }));
    b.push(V.ln([-50, -50, E0 + LEN], [50, -50, E0 + LEN], { col: C.dim, dash: "3 3" }), V.ln([-50, -50, E0 + LEN], [-50, 50, E0 + LEN], { col: C.dim, dash: "3 3" }));
    b.push(V.ln([0, 0, -70], [0, 0, axisEnd + 60], { col: C.dim, dash: "14 3 2 3" }));
    for (const t of [E0, E0 + LEN]) b.push(V.ln([50, -50, t], [50, 50 - DROP, t], { col: C.dim, dash: "8 3 2 3" }));
    for (const t of [E0 + 5, E0 + 335]) b.push(V.ln([50, 41 - DROP, t], [50 + PX, 41 - DROP, t], { col: C.dim, dash: "8 3 2 3" }));
    { const p0 = V.pj(0, 0, -70), p1 = V.pj(0, 0, axisEnd + 60); b.push(lab(p0[0] - 6, p0[1] + 2, "+Z", { a: "end" }), lab(p1[0] + 6, p1[1] + 6, "−Z")); }
    // the stack, far end first
    for (const p of stack) b.push(DRAW[p.no](V, p.e, { col: p.no === SEL ? C.orange : C.blue, sw: p.no === SEL ? 1.3 : 1 }));
    b.push(structure(V, E0, -DROP, { col: C.blue }), panel(V, E0, -DROP, 50 + PX, { col: C.blue }));
    // AN-5 callouts: numbers on a line parallel to the axis
    const num = (p) => String(p.no).padStart(2, "0");
    for (const p of stack) {
      const tm = p.e + (p.z1 - p.z0) / 2, top = [1, 2, 11].includes(p.no) ? 50 : p.no === 10 ? 46 : 45, a = V.pj(p.no === 1 ? -30 : 0, top, tm), l = V.pj(0, 50, tm), col = p.no === SEL ? C.orange : C.lilac;
      const lx = l[0] + 15, ly = l[1] - 46;
      b.push(leader(a[0], a[1], lx, ly, { col, bend: a[0] + 8 }), T(lx + 3, ly + 5, num(p), 14, col));
    }
    { const a = V.pj(-46, 50 - DROP, E0 + LEN - 30), l = V.pj(-50, 50 - DROP, E0 + LEN); b.push(leader(a[0], a[1], l[0] + 40, a[1] - 14, { bend: a[0] + 12 }), T(l[0] + 43, a[1] - 9, "12", 14, C.lilac));
      const q = V.pj(52 + PX, -30 - DROP, E0 + 318); b.push(leader(q[0], q[1], q[0] + 62, q[1] + 22, { bend: q[0] + 22 }), T(q[0] + 65, q[1] + 27, "13", 14, C.lilac)); }
    // AN-4 reticle on the selected part
    { const p = stack[SEL - 1], c = []; for (const x of [-50, 50]) for (const y of [-50, 50]) for (const t of [p.e, p.e + (p.z1 - p.z0)]) c.push(V.pj(x, y, t));
      const x0 = Math.min(...c.map((q) => q[0])) - 5, x1 = Math.max(...c.map((q) => q[0])) + 5, y0 = Math.min(...c.map((q) => q[1])) - 5, y1 = Math.max(...c.map((q) => q[1])) + 5;
      b.push(reticle(x0, y0, x1 - x0, y1 - y0)); }
    // the scale: 100 mm along each axis of the projection
    { const o = [X + DW - 82, 252], S2 = view(o[0], o[1], 0.8), tk = (p, q) => S2.ln([p[0] - q[0], p[1] - q[1], p[2] - q[2]], [p[0] + q[0], p[1] + q[1], p[2] + q[2]], { col: C.lilac });
      b.push(S2.ln([0, 0, 0], [100, 0, 0], { col: C.lilac }), S2.ln([0, 0, 0], [0, 100, 0], { col: C.lilac }), S2.ln([0, 0, 0], [0, 0, 100], { col: C.lilac }));
      b.push(tk([100, 0, 0], [0, 5, 0]), tk([0, 100, 0], [10, 0, 0]), tk([0, 0, 100], [0, 5, 0]), tk([0, 0, 0], [0, 5, 0]));
      const px = S2.pj(100, 0, 0), py = S2.pj(0, 100, 0), pt = S2.pj(0, 0, 100);
      b.push(study(px[0] - 6, px[1] + 5, "+X", { a: "end" }), study(py[0] + 8, py[1] + 4, "+Y"), study(pt[0] + 6, pt[1] + 4, "−Z"), lab((o[0] + pt[0]) / 2, (o[1] + pt[1]) / 2 + 20, "100 MM", { a: "middle" })); }
    { const l = V.pj(50, -50 - DROP, E0 + LEN); b.push(study(l[0] - 64, l[1] + 16, "ENVELOPE 100 × 100 × 340.5 MM")); }

    // ---------------------------------------------------------------- the same stack stowed: stations along the axis at the drawing's scale, centre of mass against its limit
    { const sx = X + 330, sy = 196, k = 0.8, h = 12, xx = (z) => sx + z * k, mid = LEN / 2, CML = 70;
      b.push(lab(sx, sy - 22, "STOWED · STATION · MM"));
      for (const p of stack) {
        const on = p.no === SEL, x0 = xx(p.z0), w = Math.max(1.6, (p.z1 - p.z0) * k), cx = p.no === 1 ? sx - 4 : p.no === 2 ? xx(6) : p.no === 3 ? xx(21.5) : p.no === 11 ? sx + LEN * k + 4 : x0 + w / 2;
        b.push(R(x0, sy, w, h, on ? C.orange : mix(C.blue, "#000000", 0.45)));
        b.push(T(cx, [1, 11].includes(p.no) ? sy + h - 1 : sy - 5, num(p), 11, on ? C.orange : C.dim, { a: p.no === 1 ? "end" : p.no === 11 ? "start" : "middle", w: 600 }));
      }
      for (const z of [0, 113.5, 227, 340.5]) b.push(Ln(xx(z), sy + h + 2, xx(z), sy + h + 6, C.dim), study(xx(z), sy + h + 18, z === 0 ? "0" : fmt(z, z % 1 ? 1 : 0), { a: "middle" }));
      b.push(LC.bug(xx(cm), sy + h + 1, "up", 5, C.tan), T(xx(cm), sy + h + 34, "CM " + fmt(cm, 0), 13, C.tan, { a: "middle" }), LC.tag(xx(cm) + 26, sy + h + 34, "EST"));
      b.push(LC.bracket(xx(mid - CML), xx(mid + CML), sy + h + 40, { col: C.blue, dir: "up", h: 4 }), study(xx(mid + CML) + 6, sy + h + 46, `CM LIMIT ${fmt(mid, 0)} ± ${CML}`, { col: C.blue })); }

    // ---------------------------------------------------------------- FR-6 inset: assembled, selected station marked
    { const ix = X + 2, iy = 528, iw = 212, ih = 174, v = view(ix + 46, iy + 88, 0.36), o = { col: C.blue, sw: 1 };
      b.push(tray(ix, iy, iw, ih, { open: "r" }));
      b.push(tapes(v, 0, o, true), v.box(-50, 50, -50, 50, 0, LEN, o).s, tapes(v, 0, o, false), v.ring("t", [0, 0, LEN], 31, { ...o, fill: "#000000" }));
      for (const p of stack) if (p.no !== SEL && p.no > 2) b.push(v.ln([50, -50, p.z0], [50, 50, p.z0], { col: C.dim, sw: 0.8 }), v.ln([50, 50, p.z0], [-50, 50, p.z0], { col: C.dim, sw: 0.8 }));
      const s0 = sel.z0, s1 = sel.z1, of = { col: C.orange, fill: mix(C.orange, "#000000", 0.55), sw: 1.2 };
      b.push(v.pg([[50, -50, s0], [50, 50, s0], [50, 50, s1], [50, -50, s1]], of), v.pg([[-50, 50, s0], [50, 50, s0], [50, 50, s1], [-50, 50, s1]], of));
      b.push(T(ix + iw - 4, iy + ih - 10, "04", 30, C.orange, { a: "end" }), lab(ix + iw - 38, iy + ih - 10, `STATION ${sel.z0}–${sel.z1} MM`, { a: "end", size: 11 })); }

    // ---------------------------------------------------------------- RD-16 parts table
    const TX = X + DW + 30, TW = X + W - TX, cM = TX + TW - 118, cP = TX + TW - 58, cT = TX + TW, RH = 18;
    b.push(sec(TX, 138, TW, "PARTS", C.lilac, { sub: "LOAD · MEAN OF LAST ORBIT" }));
    b.push(lab(TX, 176, "NO."), lab(TX + 28, 176, "PART"), lab(cM, 176, "MASS · G", { a: "end" }), lab(cP, 176, "LOAD · W", { a: "end" }), lab(cT, 176, "TEMP · °C", { a: "end" }));
    PARTS.forEach((p, i) => {
      const y = 197 + i * RH, on = p.no === SEL, c1 = on ? C.orange : C.lilac, c2 = on ? C.orange : C.tan;
      if (on) b.push(R(TX - 8, y - 13, 3, 16, C.orange));
      b.push(T(TX, y, num(p), 13, c1), T(TX + 28, y, p.name, 13, c1, { w: 600 }));
      b.push(T(cM, y, fmt(p.m, 0), 14, c2, { a: "end", w: 600 }), T(cP, y, p.p == null ? "—" : fmt(p.p, 2), 14, p.p ? c2 : C.dim, { a: "end", w: 600 }), T(cT, y, (p.T < 0 ? "−" : "") + fmt(Math.abs(p.T), 1), 14, c2, { a: "end", w: 600 }));
    });
    let ty = 197 + PARTS.length * RH - 8;
    b.push(Ln(TX, ty, TX + TW, ty, C.dim));
    b.push(lab(TX + 28, ty + 20, "TOTAL"), T(cM, ty + 20, fmt(mass, 0), 18, C.tan, { a: "end" }), T(cP, ty + 20, fmt(load, 2), 18, C.tan, { a: "end" }));
    b.push(lab(TX + 28, ty + 40, "LIMIT · SUPPLY"), T(cM, ty + 40, fmt(LIMIT, 0), 14, C.blue, { a: "end", w: 600 }), T(cP, ty + 40, fmt(SUPPLY, 2), 14, C.tan, { a: "end", w: 600 }));
    b.push(lab(TX + 28, ty + 60, "MARGIN"), T(cM, ty + 60, fmt(mMargin, 0), 18, C.tan, { a: "end" }), T(cP, ty + 60, "+" + fmt(pMargin, 2), 18, C.tan, { a: "end" }));
    ty += 78;
    b.push(lab(TX, ty + 10, "MASS · G"), seg(TX + 62, ty, TW - 62, 11, mass / 4400, { n: 44, ticks: [{ p: LIMIT / 4400, label: "LIMIT 4,000" }, { p: 0, label: "0", col: C.dim, a: "start" }] }));
    ty += 34;
    b.push(lab(TX, ty + 10, "LOAD · W"), seg(TX + 62, ty, TW - 62, 11, load / 8, { n: 40, bugs: [{ p: SUPPLY / 8, col: C.tan, side: "below", label: `SUPPLY ${fmt(SUPPLY, 2)}`, a: "end" }], ticks: [{ p: 0, label: "0", col: C.dim, a: "start" }, { p: 1, label: "8", col: C.dim, a: "end" }] }));

    // ---------------------------------------------------------------- selected part: battery pack
    const BY = 574;
    b.push(sec(TX, BY, TW, "04 · BATTERY PACK", C.orange, { sub: "4 CELLS IN SERIES" }));
    b.push(lab(TX, BY + 38, "CELL · V"));
    cells.forEach((cv, i) => {
      const y = BY + 46 + i * 17;
      b.push(study(TX, y + 9, String(i + 1)), seg(TX + 14, y, 150, 9, (cv - 3.0) / 1.2, { n: 24, ticks: i === 3 ? [{ p: 0, label: "3.0", col: C.dim, a: "start" }, { p: 1, label: "4.2", col: C.dim, a: "end" }] : [] }), T(TX + 204, y + 10, fmt(cv, 2), 14, C.tan, { a: "end", w: 600 }));
    });
    b.push(list(TX + 226, BY + 30, TW - 226, [["PACK", fmt(packV, 2), { u: "V" }], ["TEMP", fmt(sel.T, 1), { u: "°C" }], ["CHARGE", String(SOC), { u: "%" }], ["HEATER", "OFF"]], { rowH: 24, size: 16 }));

    // ---------------------------------------------------------------- AL-1
    b.push(alertBand(X, 716, W, 34, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Exploded view of a 3U CubeSat with a numbered parts table, mass and power budget, and battery pack detail");
  },
});
