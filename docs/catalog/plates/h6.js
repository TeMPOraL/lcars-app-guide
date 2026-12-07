"use strict";
// H6 · Link: Level 4 diagnostics of the house sensor mesh. 41 nodes, one of them silent.
PLATES.push({
  id: "h6", half: "home", level: 4, W: 1280, H: 800,
  title: "Mesh diagnostics",
  kicker: "Home · Level 4 diagnostics · wall panel 1280 × 800",
  intro: "The sensor mesh watching itself: who talks to whom, how well, and how long each cell will last. Shown with one end node silent for 3 h 12 min after its cell ran down, which is an advisory: there is something to do, and no deadline.",
  patterns: {
    "DG-5": "The mesh as a graph. Nodes sit where they are in the house and never move; shape is role (square relay, diamond router, dot end node) and the line to the parent is thick, thin or dashed by link quality.",
    "RD-16": "Node table sorted worst first, like a process list. The body is quiet; only the cells that put a row near the top are bright, and one summary line gives the count.",
    "RD-11": "Cell matrix: all 30 battery nodes by compartment and kind. A healthy cell is a dark dot, a low one is lit with its charge, the silent node is a dashed ring.",
    "RD-10": "Channel occupancy as 16 identical columns on one 0 to 100 % scale. The mesh's own channel is the one marked.",
    "AL-5": "The silent node is drawn dim and dashed, with its age, in the graph, the table and the matrix. Its last readings stay visible but cannot pass as live.",
    "AL-4": "A flat cell in one room sensor: there is an action and no deadline, so it is an advisory in blue, not a caution.",
    "AL-1": "Alert band: system, node, age, last reading, and the action.",
    "AN-4": "The reticle marks the selected node in the graph; the same node carries the orange tick in the table.",
    "AN-1": "Compartment names, router numbers and the two relays are written in place. The table's ROLE column repeats each shape beside its word, so no legend is needed.",
    "FR-3": "The LINK block carries the governing number, 40 / 41, on every screen of the suite.",
  },
  rules: [
    ["H1", "Level 4 is the system watching itself. It is studied, rarely operated, and nothing here is needed to run the house."],
    ["M6", "Graphs hold still. Each node keeps its position from day to day; link quality is line weight and dash, and the numbers live in the table."],
    ["C4", "Nothing is carried by colour alone: role is shape, quality is weight and dash, stale is dashed and says its age."],
    ["G1", "Fixed scales: latency on a logarithmic axis from 10 ms to 1 s, occupancy from 0 to 100 %. A quiet band looks quiet."],
    ["A5", "A flat cell must not become a caution, or the yellow will be ignored on the day it means the heating has stopped."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, lab, study, frame, sec, readout, segV, dot, reticle, bracket, alertBand, list, mix, rng, log, lin } = LC;
    const b = [];
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "MESH DIAGNOSTICS", items: [{ w: 190, col: C.blue, t: "41 NODES · CHANNEL 25" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "LINK", items: [{ w: 190, col: C.tan, t: "RELAY 1 · PRIMARY" }, { w: 150, col: C.lilac, t: "DATA AGE 2 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.blue, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.orange, num: "07", name: "LINK", st: "40 / 41", cur: true },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- the mesh: 2 relays, 9 routers, 30 battery end nodes
    // positions in deck-plan units (600 x 400, as on the overview), so the groups echo the house
    const rooms = [["LIVING ROOM", 0, 0, 250, 230], ["GALLEY", 250, 0, 170, 150], ["WINTER GARDEN", 420, 0, 180, 150], ["HALL", 250, 150, 350, 80], ["STUDY", 0, 230, 170, 170], ["BEDROOM", 170, 230, 180, 170], ["KID'S ROOM", 350, 230, 130, 170], ["BATH", 480, 230, 120, 100], ["WC", 480, 330, 120, 70]];
    const kinds = ["CLIMATE", "PRESENCE", "SMOKE", "LEAK", "DOOR", "SWITCH"];
    const N = [];
    const add = (room, name, role, x, y, parent, o = {}) => N.push({ room, name, role, x, y, parent, ...o });
    add(3, "RELAY 1", "RELAY", 425, 192, null); add(4, "RELAY 2", "RELAY", 62, 300, null);
    [[0, 78, 96, "RTR 2"], [0, 196, 176, "RTR 5"], [1, 332, 84, "RELAY 1"], [2, 506, 82, "RELAY 1"], [3, 300, 192, "RELAY 1"], [4, 122, 352, "RELAY 2"], [5, 262, 322, "RTR 5"], [6, 418, 300, "RELAY 1"], [7, 542, 280, "RELAY 1"]]
      .forEach(([room, x, y, parent], i) => add(room, "RTR " + (i + 1), "ROUTER", x, y, parent, i === 4 ? { rssi: -64 } : {}));
    const E = (room, kind, x, y, parent, o) => add(room, kinds[kind], "END", x, y, parent, { kind, ...o });
    E(0, 0, 36, 160, "RTR 1"); E(0, 1, 136, 52, "RTR 1"); E(0, 2, 142, 128, "RTR 2"); E(0, 5, 214, 96, "RTR 2");
    E(1, 0, 284, 48, "RTR 3"); E(1, 1, 384, 44, "RTR 3"); E(1, 2, 290, 124, "RTR 3", { batt: 23 }); E(1, 3, 392, 118, "RTR 3");
    E(2, 0, 462, 44, "RTR 4"); E(2, 1, 560, 48, "RTR 4"); E(2, 4, 566, 122, "RTR 4", { rssi: -86 });
    E(3, 0, 356, 172, "RTR 5"); E(3, 1, 488, 174, "RELAY 1"); E(3, 2, 366, 216, "RELAY 1"); E(3, 4, 572, 196, "RELAY 1", { rssi: -79 });
    E(4, 0, 28, 366, "RTR 6"); E(4, 1, 134, 284, "RELAY 2"); E(4, 2, 76, 380, "RTR 6");
    E(5, 0, 204, 290, "RTR 7"); E(5, 1, 318, 282, "RTR 7"); E(5, 2, 216, 372, "RTR 7"); E(5, 5, 318, 368, "RTR 7");
    E(6, 0, 382, 352, "RTR 8", { stale: true, batt: 4, rssi: -77 }); E(6, 1, 456, 268, "RTR 8"); E(6, 2, 456, 356, "RTR 8");
    E(7, 0, 506, 262, "RTR 9"); E(7, 1, 584, 272, "RTR 9"); E(7, 3, 574, 312, "RTR 9", { batt: 17 });
    E(8, 0, 506, 366, "RTR 9", { rssi: -82 }); E(8, 3, 562, 384, "RTR 9", { rssi: -91 });
    // link and cell figures: derived from distance to the parent plus fixed noise, so the table and the drawing agree
    const r = rng(41), byName = (nm) => N.find((q) => q.name === nm && q.role !== "END");
    const ageMax = { CLIMATE: 290, PRESENCE: 110, SMOKE: 3400, LEAK: 3400, DOOR: 1700, SWITCH: 3400 };
    for (const q of N) {
      const p = q.parent && byName(q.parent), d = p ? Math.hypot(q.x - p.x, q.y - p.y) : 0, u1 = r(), u2 = r(), u3 = r();
      if (p) { q.rssi = q.rssi ?? -Math.round((q.role === "END" ? 50 : 47) + d * (q.role === "END" ? 0.2 : 0.15) + u1 * 7); q.lqi = Math.max(0, Math.min(255, Math.round(255 + (q.rssi + 50) * 5.2))); }
      if (q.role === "END") q.batt = q.batt ?? Math.round(46 + u2 * 53);
      q.age = q.stale ? 3 * 3600 + 12 * 60 : q.role === "END" ? Math.round(4 + u3 * ageMax[q.name]) : Math.round(1 + u3 * 8);
      q.q = !p ? null : q.stale ? "stale" : q.lqi >= 150 ? "good" : q.lqi >= 80 ? "fair" : "poor";
    }
    const worst = N.filter((q) => q.rssi != null && !q.stale).sort((a, c) => a.rssi - c.rssi)[0];
    const ageT = (s) => s < 60 ? s + " S" : s < 3600 ? Math.round(s / 60) + " M" : Math.floor(s / 3600) + " H " + Math.round((s % 3600) / 60) + " M";
    const full = (q) => q.role === "END" ? rooms[q.room][0] + " · " + q.name : q.name + " · " + rooms[q.room][0];
    const quiet = mix(C.tan, "#000000", 0.42), sel = N.find((q) => q.stale);
    // node glyph by role: square relay, diamond router, dot end node; stale = dashed ring
    const glyph = (x, y, q, k = 1, col = C.tan) => q.stale ? Ci(x, y, 4 * k, "none", { stroke: C.dim, sw: 1.5, dash: "2 2" })
      : q.role === "RELAY" ? R(x - 7 * k, y - 7 * k, 14 * k, 14 * k, col)
      : q.role === "ROUTER" ? P(`M${x} ${y - 7 * k} L${x + 7 * k} ${y} L${x} ${y + 7 * k} L${x - 7 * k} ${y} Z`, { fill: col }) : Ci(x, y, 3.5 * k, col);

    // ---- glance strip
    const cw = (W - 3 * 16) / 4;
    b.push(readout(X, 54, "NODES REPORTING", "40 / 41", { size: 36, st: "KID'S ROOM · CLIMATE SILENT 3 H 12 M" }));
    b.push(readout(X + (cw + 16), 54, "WORST LINK · DBM", "−" + -worst.rssi, { size: 36, st: `${full(worst)} · LQI ${worst.lqi}` }));
    b.push(readout(X + 2 * (cw + 16), 54, "MEDIAN LATENCY · MS", "42", { size: 36, st: "P95 180 · MAX 610" }));
    b.push(readout(X + 3 * (cw + 16), 54, "LOWEST CELL · %", "4", { size: 36, col: C.dim, st: "KID'S ROOM · CLIMATE · LAST READING 17:14" }));

    // ---- DG-5 node-link graph
    const GW = 540, s = 0.87, gx0 = X + 8, gy0 = 166, mx = (u) => gx0 + u * s, my = (u) => gy0 + u * s;
    b.push(sec(X, 134, GW, "MESH", C.blue, { sub: "2 RELAYS · 9 ROUTERS · 30 END NODES" }));
    // the deck plan of the overview as a quiet underlay: walls as hairlines, door openings as gaps
    for (const [, x, y, w, h] of rooms) b.push(R(mx(x), my(y), w * s, h * s, "none", { stroke: C.hair, sw: 1 }));
    for (const [x, y, len, vert] of [[250, 170, 34, 1], [300, 150, 30], [470, 150, 30], [110, 230, 30], [270, 230, 30], [400, 230, 30], [480, 260, 30, 1], [480, 350, 26, 1]]) b.push(vert ? R(mx(x) - 2, my(y), 4, len * s, "#000") : R(mx(x), my(y) - 2, len * s, 4, "#000"));
    for (const [name, x, y, w] of rooms) b.push(name === "BATH" ? study(mx(x + w) - 6, my(y) + 14, name, { a: "end" }) : study(mx(x) + 6, my(y) + 14, name));
    const lineCol = mix(C.tan, "#000000", 0.45);
    for (const q of N) {
      if (!q.parent) continue;
      const p = byName(q.parent), o = q.q === "stale" ? [C.dim, 1, "2 4"] : q.q === "good" ? [lineCol, q.role === "ROUTER" ? 3 : 2] : q.q === "fair" ? [lineCol, 1] : [lineCol, 1, "4 3"];
      b.push(Ln(mx(q.x), my(q.y), mx(p.x), my(p.y), o[0], o[1], o[2] ? { dash: o[2] } : {}));
    }
    for (const q of N) {
      b.push(glyph(mx(q.x), my(q.y), q));
      if (q.role === "RELAY") b.push(lab(mx(q.x) - 1, my(q.y) - (q.name === "RELAY 1" ? 27 : 13), q.name, { size: 12, a: "middle" }));
      if (q.role === "ROUTER") b.push(q.name === "RTR 7" ? lab(mx(q.x), my(q.y) + 21, "R7", { size: 11, a: "middle" }) : lab(mx(q.x) + 9, my(q.y) - 6, q.name.replace("RTR ", "R"), { size: 11 }));
    }
    b.push(reticle(mx(sel.x) - 11, my(sel.y) - 11, 22, 22, { len: 6 }));
    b.push(study(mx(sel.x) - 12, my(sel.y) + 26, "SILENT 3 H 12 M", { size: 12 }));

    // ---- RD-16 node table, worst first
    const TX = X + GW + 40, TW = W - GW - 40;
    const score = (q) => q.stale ? 9 : Math.max(q.rssi != null ? (-q.rssi - 60) / 31 : 0, q.batt != null ? (45 - q.batt) / 45 * 1.5 : 0);
    const rows = N.slice().sort((a, c) => score(c) - score(a)).slice(0, 15);
    b.push(sec(TX, 134, TW, "NODES", C.lilac, { sub: "15 OF 41 · WORST FIRST" }));
    const cx = { g: TX + 9, node: TX + 22, role: TX + 196, par: TX + 262, rssi: TX + 378, lqi: TX + 424, batt: TX + 482, age: TX + TW };
    b.push(lab(cx.node, 174, "NODE", { size: 11 }), lab(cx.role, 174, "ROLE", { size: 11 }), lab(cx.par, 174, "PARENT", { size: 11 }), lab(cx.rssi, 174, "RSSI · DBM", { size: 11, a: "end" }),
      lab(cx.lqi, 174, "LQI", { size: 11, a: "end" }), lab(cx.batt, 174, "CELL · %", { size: 11, a: "end" }), lab(cx.age, 174, "AGE", { size: 11, a: "end" }), Ln(TX, 180, TX + TW, 180, C.hair));
    rows.forEach((q, i) => {
      const y = 197 + i * 18, st = q.stale, base = st ? C.dim : quiet, hi = (on) => on && !st ? C.tan : base, wt = (on) => on && !st ? 700 : 600;
      if (q === sel) b.push(R(TX, y - 11, 3, 14, C.orange));
      b.push(glyph(cx.g, y - 4, q, 0.62, base));
      b.push(T(cx.node, y, full(q), 12, base, { w: 600 }), T(cx.role, y, q.role === "END" ? "END NODE" : q.role, 12, base, { w: 600 }), T(cx.par, y, q.parent ?? "TRUNK", 12, base, { w: 600 }));
      b.push(T(cx.rssi, y, q.rssi != null ? "−" + -q.rssi : "", 12, hi(q.rssi <= -85), { a: "end", w: wt(q.rssi <= -85) }));
      b.push(T(cx.lqi, y, q.lqi != null ? q.lqi : "", 12, hi(q.lqi < 80), { a: "end", w: wt(q.lqi < 80) }));
      b.push(T(cx.batt, y, q.batt != null ? q.batt : "MAINS", 12, q.batt != null ? hi(q.batt < 25) : C.dim, { a: "end", w: wt(q.batt < 25) }));
      b.push(T(cx.age, y, ageT(q.age), 12, st ? C.tan : base, { a: "end", w: st ? 700 : 600 }));
    });
    const sy = 197 + 15 * 18 + 16;
    b.push(Ln(TX, sy - 20, TX + TW, sy - 20, C.hair), lab(TX, sy, "NODES REPORTING"), T(TX + 112, sy + 2, "40 / 41", 20, C.tan));
    b.push(study(TX + TW, sy, "RELAYS 2 / 2 · ROUTERS 9 / 9 · END NODES 29 / 30", { a: "end", size: 12, col: C.lilac }));

    // ---- RD-11 cell matrix: 30 battery nodes, compartment by kind
    const Y3 = 528, MW = 350;
    b.push(sec(X, Y3, MW, "CELLS", C.tan, { sub: "2 BELOW 25 % · 1 NO DATA" }));
    const kx = (k) => X + 112 + k * 43;
    kinds.forEach((k, i) => b.push(study(kx(i), Y3 + 36, k, { a: "middle" })));
    rooms.forEach(([name], i) => {
      const y = Y3 + 50 + i * 13.5;
      b.push(lab(X, y + 4, name, { size: 11 }));
      for (const q of N) if (q.role === "END" && q.room === i) {
        const low = q.batt < 25;
        b.push(dot(kx(q.kind), y, 4.5, q.stale ? "nodata" : low ? "on" : "off"));
        if (low || q.stale) b.push(T(kx(q.kind) + 9, y + 4, String(q.batt), 11, q.stale ? C.dim : C.tan, { w: q.stale ? 600 : 700 }));
      }
    });

    // ---- latency histogram on a fixed log axis, 10 ms to 1 s, six bins per decade
    const LX = X + MW + 46, LW = 210, ly0 = Y3 + 40, ly1 = Y3 + 124;
    b.push(sec(LX, Y3, 330, "LATENCY", C.lilac, { sub: "MS · 846 MESSAGES IN 10 MIN" }));
    const erf = (z) => { const t = 1 / (1 + 0.3275911 * Math.abs(z)), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z); return z < 0 ? -e : e; };
    const cdf = (t) => t <= 12 ? 0 : 0.5 * (1 + erf(Math.log((t - 12) / 30) / 1.05 / Math.SQRT2));   // 12 ms floor plus a log-normal tail: median 42, P95 180
    const sx = log(10, 1000, LX + 26, LX + 26 + LW), shy = lin(0, 0.3, ly1, ly0);
    for (const g of [0.1, 0.2, 0.3]) b.push(Ln(LX + 26, shy(g), LX + 26 + LW, shy(g), C.faint), study(LX + 20, shy(g) + 4, Math.round(g * 100) + (g > 0.25 ? " %" : ""), { a: "end" }));
    b.push(study(LX + 20, ly1 + 4, "0", { a: "end" }));
    for (let i = 0; i < 12; i++) {
      const t0 = Math.pow(10, 1 + i / 6), t1 = Math.pow(10, 1 + (i + 1) / 6), share = t0 > 610 ? 0 : cdf(Math.min(t1, 610)) - cdf(t0);
      if (share > 0) b.push(R(sx(t0) + 1, shy(share), sx(t1) - sx(t0) - 2, ly1 - shy(share), C.tan));
    }
    b.push(Ln(LX + 26, ly1, LX + 26 + LW, ly1, C.dim));
    for (let d = 1; d <= 3; d++) for (let m = 1; m < 10; m++) { const t = m * Math.pow(10, d); if (t > 1000 || (d === 3 && m > 1)) break; b.push(Ln(sx(t), ly1, sx(t), ly1 + (m === 1 ? 5 : 2), C.dim)); if (m === 1) b.push(study(sx(t), ly1 + 17, String(t), { a: "middle" })); }
    for (const [t, l] of [[42, "MED"], [180, "P95"], [610, "MAX"]]) b.push(Ln(sx(t), ly0 - 2, sx(t), ly1, C.lilac, 1, { dash: "2 3" }), lab(sx(t), ly0 - 6, l, { size: 11, a: "middle" }));
    b.push(list(LX + 26 + LW + 22, ly0 + 2, 330 - LW - 48, [["MEDIAN", "42"], ["P95", "180"], ["MAX", "610"]], { rowH: 27, size: 18 }));

    // ---- RD-10 channel occupancy: 16 channels on one 0-100 % scale
    const CX = LX + 330 + 46, CW = X + W - CX, occ = [58, 72, 69, 51, 9, 31, 44, 42, 27, 6, 38, 55, 52, 33, 8, 3], own = 14;
    b.push(sec(CX, Y3, CW, "CHANNELS", C.blue, { sub: "OCCUPANCY · %" }));
    const cy0 = Y3 + 34, ch = 80, cp = (CW - 26) / 16, cxx = (i) => CX + 26 + i * cp;
    for (const g of [0, 50, 100]) b.push(study(CX + 18, cy0 + ch - g / 100 * ch + 4, String(g), { a: "end" }), Ln(CX + 21, cy0 + ch - g / 100 * ch, CX + 24, cy0 + ch - g / 100 * ch, C.dim));
    occ.forEach((v, i) => {
      b.push(segV(cxx(i), cy0, cp - 8, ch, v / 100, { n: 10 }));
      b.push(T(cxx(i) + (cp - 8) / 2, cy0 + ch + 14, String(11 + i), 11, i === own ? C.orange : C.dim, { a: "middle", w: i === own ? 700 : 600 }));
    });
    b.push(bracket(cxx(0), cxx(3) + cp - 8, cy0 + ch + 24, { label: "HOUSE DATA NET", col: C.dim }), bracket(cxx(5), cxx(8) + cp - 8, cy0 + ch + 24, { label: "OTHER NET", col: C.dim }), bracket(cxx(10), cxx(13) + cp - 8, cy0 + ch + 24, { label: "OTHER NET", col: C.dim }));
    b.push(T(cxx(own) + (cp - 8) / 2, cy0 + ch + 37, "MESH 8 %", 11, C.orange, { a: "middle" }));

    // ---- AL-1 alert band: an action, no deadline -> advisory
    b.push(alertBand(X, 708, W, 40, "advisory", "LINK · KID'S ROOM CLIMATE NODE SILENT 3 H 12 MIN · LAST CELL READING 4 % · REPLACE CELL"));
    return LC.svg(1280, 800, b.join(""), "Mesh diagnostics: node-link graph by compartment, node table worst first, cell matrix, latency histogram, channel occupancy, advisory band");
  },
});
