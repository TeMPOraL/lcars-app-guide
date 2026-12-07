"use strict";
// H1 · Master systems: the Level 1 overview of a house, for a wall panel. Variants: nominal, and at rest (C5a).
PLATES.push({
  id: "h1", half: "home", level: 1, W: 1280, H: 800,
  title: "Master systems",
  kicker: "Home · Level 1 overview · wall panel 1280 × 800",
  intro: "The one screen that is always up. It answers three questions from across the room: is anything wrong, where, and what happens next. Shown with one caution active; the variants show the same screen with nothing wrong, and at rest.",
  patterns: {
    "FR-1": "One C-frame holds the screen; the elbow arm names it.",
    "FR-4": "Each section opens with its title and a rule to the right edge; nothing is boxed.",
    "FR-8": "Header blocks carry facts about the whole house (mode, who is aboard, the date); footer blocks carry the state of the telemetry.",
    "FR-3": "Sidebar blocks are both navigation (numbered) and annunciators: each carries its subsystem's state word, and the one with an alert lights.",
    "FR-7": "Function strip: one critical value per house function, in fixed order, each with a state line.",
    "DG-1": "Deck plan, north-up, walls in reference blue. People are tan dots, lamps a gold bar whose length is the dim level, an open window swings out of the wall.",
    "RD-15": "Event queue: what the house will do next, as T- times in the planned colour.",
    "RD-6": "Bus balance: sources and loads as deviation bars on one ±6 kW scale; the four rows sum to zero.",
    "RD-8": "Pressure on a fixed 20 hPa window, so a wobble never looks like a storm.",
    "AL-1": "Alert band: system, problem, numbers, time.",
    "AL-2": "The same alert lights the HEAT block and its function cell. Nothing else changes.",
    "AL-6": "The evidence is on the plan: the open window is drawn open, in the alert colour, next to the falling temperature.",
    "AN-3": "A small bug after the winter garden's temperature says it is falling.",
    "AN-8": "A compartment without data keeps its place, dashed and dim.",
  },
  rules: [
    ["H1", "Level 1 shows the whole span of control and nothing operable beyond navigation. Every number here is a door to the Level 2 screen that owns it."],
    ["C2", "With nothing wrong (variant), the screen has no bright colour except the frame: no green, no ticks of approval."],
    ["C3", "Tan is measured, sky is planned: the event queue is sky because none of it has happened yet."],
    ["M4", "The plan is a diagram, not a drawing: no furniture, no textures. Rooms are never filled with colour; only marks sit on them."],
    ["C5a", "At rest (variant) the frame goes dark and the readouts stay fully legible."],
  ],
  variants: [{ name: "Nominal", state: "nominal" }, { name: "At rest", state: "nominal", theme: "rest" }],
  render(v = {}) {
    const { C, T, R, Ln, P, Ci, lab, study, val, frame, sec, readout, seg, trend, bug, alertBand, tag, fmt } = LC;
    const caution = (v.state ?? "caution") === "caution", b = [];
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "MASTER SYSTEMS", items: [{ w: 170, col: C.blue, t: "HOME · 2 ABOARD" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "TELEMETRY · 41 NODES" }, { w: 150, col: C.lilac, t: "DATA AGE 2 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.orange, num: "01", name: "OVERVIEW", cur: true },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: caution ? "WINDOW OPEN" : "NOMINAL", alert: caution ? "caution" : null },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---- FR-7 function strip: one critical value per function
    const cells = [
      ["BATTERY · SOC %", "58", null, "ON BATTERY · 7H 10M"],
      ["HEAT · MEAN °C", "21.4", null, caution ? "WINTER GARDEN 17.2 · FALLING" : "HEAT PUMP 1.1 KW"],
      ["AIR · CO2 PPM", "742", null, "STUDY · HIGHEST"],
      ["WATER · L/MIN", "0.0", null, "TODAY 212 L"],
      ["ACCESS", "HOME", null, caution ? "DOORS LOCKED · 1 WINDOW OPEN" : "DOORS LOCKED · ALL SHUT"],
      ["LINK · NODES", "40/41", null, "KID'S ROOM SILENT 3H 12M"],
    ];
    const cw = (W - 5 * 16) / 6;
    cells.forEach(([l, val_, u, st], i) => {
      const hot = caution && i === 1;
      b.push(readout(X + i * (cw + 16), 54, l, val_, { size: 36, st, tick: hot ? C.yellow : C.lilac, stCol: hot ? C.yellow : C.dim }));
    });

    // ---- DG-1 deck plan
    const PW = 640;
    b.push(sec(X, 138, PW, "DECK PLAN", C.blue, { sub: "TEMP · °C" }));
    const s = 1.05, px = X + 6, py = 176, mx = (u) => px + u * s, my = (u) => py + u * s;
    const rooms = [   // name, x, y, w, h, temp, people, lamp level
      ["LIVING ROOM", 0, 0, 250, 230, 21.8, 1, 0.6], ["GALLEY", 250, 0, 170, 150, 22.1, 0, 0.25],
      ["WINTER GARDEN", 420, 0, 180, 150, caution ? 17.2 : 20.4, 0, 0], ["HALL", 250, 150, 350, 80, 20.9, 0, 0],
      ["STUDY", 0, 230, 170, 170, 22.4, 1, 1], ["BEDROOM", 170, 230, 180, 170, 19.6, 0, 0],
      ["KID'S ROOM", 350, 230, 130, 170, null, 0, 0], ["BATH", 480, 230, 120, 100, 23.0, 0, 0], ["WC", 480, 330, 120, 70, 21.5, 0, 0],
    ];
    const wall = C.blue;
    for (const [name, x, y, w, h, t, ppl, lamp] of rooms) {
      const nd = t == null;
      b.push(R(mx(x), my(y), w * s, h * s, "none", { stroke: wall, sw: 1.5, op: 0.6, dash: nd ? "4 4" : null }));
      b.push(lab(mx(x) + 9, my(y) + 18, name, { size: 12, col: nd ? C.dim : C.lilac }));
      b.push(T(mx(x) + 9, my(y) + 44, nd ? "--.-" : fmt(t), 24, nd ? C.dim : C.tan));
      if (nd) b.push(study(mx(x) + 9, my(y) + 60, "NO DATA"));
      for (let k = 0; k < ppl; k++) b.push(Ci(mx(x) + 15 + k * 14, my(y + h) - 20, 5, C.tan));
      if (lamp > 0) b.push(R(mx(x) + 8, my(y + h) - 9, (w * s - 16) * lamp, 3, C.gold));
    }
    b.push(R(mx(0), my(0), 600 * s, 400 * s, "none", { stroke: wall, sw: 3 }));
    // interior doors: gaps in the walls
    const gapH = (x, y, len = 30) => b.push(R(mx(x), my(y) - 2, len * s, 4, "#000")), gapV = (x, y, len = 30) => b.push(R(mx(x) - 2, my(y), 4, len * s, "#000"));
    gapV(250, 170, 34); gapH(300, 150); gapH(470, 150); gapH(110, 230); gapH(270, 230); gapH(400, 230); gapV(480, 260); gapV(480, 350, 26);
    // windows: closed = glazing line in the wall; open = leaf swung out, in the alert colour when it is the alert
    const win = (x, y, len, vert, open) => {
      const x0 = mx(x), y0 = my(y), L = len * s;
      b.push(vert ? R(x0 - 3, y0, 6, L, "#000") : R(x0, y0 - 3, L, 6, "#000"));
      if (!open) { b.push(vert ? Ln(x0, y0, x0, y0 + L, C.steel, 1) : Ln(x0, y0, x0 + L, y0, C.steel, 1)); return; }
      const col = C.yellow;
      b.push(Ln(x0, y0, x0 + 34, y0 - 20, col, 2.5), Ci(x0, y0, 3, col), Ci(x0 + L, y0, 3, col));
      b.push(T(x0 + 44, y0 - 7, "OPEN T+0:14", 13, col));
    };
    win(0, 60, 90, true); win(60, 0, 120, false); win(290, 0, 90, false); win(450, 0, 120, false, caution); win(600, 30, 90, true);
    win(30, 400, 100, false); win(210, 400, 100, false); win(375, 400, 80, false); win(600, 250, 60, true);
    if (caution) b.push(bug(mx(420) + 9 + LC.tw("17.2", 24) + 14, my(0) + 44, "down", 6, C.tan));
    // entry door: closed and locked = solid bar across the opening
    b.push(R(mx(600) - 3, my(172), 6, 36 * s, "#000"), Ln(mx(600), my(172), mx(600), my(208), C.tan, 3), Ci(mx(600), my(172), 3, C.tan), Ci(mx(600), my(208), 3, C.tan));
    b.push(lab(mx(600) - 10, my(194), "ENTRY · LOCKED", { a: "end", size: 11, col: C.tan }));
    b.push(Ln(mx(600) + 28, my(0) + 4, mx(600) + 28, my(0) + 30, C.dim, 1.5), bug(mx(600) + 28, my(0) + 2, "up", 4, C.dim), study(mx(600) + 28, my(0) + 44, "N", { a: "middle" }));

    // ---- right column
    const RX = X + PW + 40, RW = W - PW - 40;
    b.push(sec(RX, 138, RW, "NEXT", C.tan));
    [["T-0:34", "HEAT", "NIGHT SETBACK 19.0"], ["T-1:34", "TARIFF", "PEAK ENDS"], ["T-2:04", "GALLEY", "DISHWASHER START"], ["T-4:34", "BATTERY", "GRID CHARGE TO 80 %"], ["T-10:48", "SUNRISE", "07:14"]]
      .forEach(([t, sys, what], i) => {
        const y = 186 + i * 26;
        b.push(T(RX + 66, y, t, 18, C.sky, { a: "end" }), lab(RX + 82, y, sys, { size: 13 }), T(RX + 160, y, what, 16, C.sky, { w: 600 }));
      });

    b.push(sec(RX, 326, RW, "POWER BUS", C.lilac, { sub: "KW" }));
    [["HOUSE", -0.86], ["BATTERY", 0.86], ["SOLAR", 0], ["GRID", 0]].forEach(([l, kw], i) => {
      const y = 362 + i * 27;
      b.push(lab(RX, y + 11, l), seg(RX + 76, y, RW - 76 - 70, 12, 0.5 + kw / 12, { n: 24, center: 0.5, ticks: i === 3 ? [{ p: 0.5, col: C.dim }] : [] }));
      b.push(T(RX + RW, y + 12, (kw > 0 ? "+" : kw < 0 ? "−" : "") + fmt(Math.abs(kw), 2), 18, kw === 0 ? C.dim : C.tan, { a: "end" }));
    });
    b.push(study(RX + 76, 484, "− LOAD"), study(RX + RW - 70, 484, "SOURCE +", { a: "end" }));

    b.push(sec(RX, 506, RW, "OUTSIDE", C.blue));
    b.push(readout(RX, 540, "TEMP", "1.8", { u: "°C", size: 30 }), readout(RX + 100, 540, "DEW POINT", "−0.1", { u: "°C", size: 30 }), readout(RX + 218, 540, "WIND · W", "3.1", { u: "M/S", size: 30 }));
    const pr = [1019.2, 1019, 1018.6, 1018.1, 1017.8, 1017.2, 1016.4, 1015.9, 1015.1, 1014.6, 1014.0, 1013.5, 1012.9, 1012.4, 1012.0];
    b.push(lab(RX + 336, 551, "PRESSURE · HPA · 24 H"), trend(RX + 336, 558, RW - 336 - 56, 30, pr, 1003, 1023));
    b.push(T(RX + RW, 588, "1012", 22, C.tan, { a: "end" }), study(RX + 336, 600, "1003–1023"));

    // ---- AL-1 alert band
    b.push(caution
      ? alertBand(X, 646, W, 44, "caution", "HEAT · WINTER GARDEN WINDOW OPEN T+0:14 · HEATING ON · OUTSIDE 1.8 °C")
      : alertBand(X, 646, W, 44, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "House overview: function strip, deck plan, next events, power bus, outside conditions, alert band");
  },
});
