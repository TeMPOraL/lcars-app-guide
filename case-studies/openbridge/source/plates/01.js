"use strict";
// 01 · What was asked for, beside what is. OpenBridge's setpoint marker and setpoint readout, drawn by the LCARS rules.
MOCKS.push({
  id: "01", W: 1080, H: 700,
  kicker: "Component 1 of 7 · borrow the states",
  title: "What was asked for, beside what is",
  theirs: "the <em>setpoint</em> marker on every bar and dial, and a readout that carries the setpoint next to the value. " +
    "The marker has four drawn states: value differs, value equal (inside a tolerance), both zero, and being adjusted.",
  ours: "the pattern catalog has the pieces: a setpoint bug in sky on a bar (RD-5, CT-4), command and feedback shown apart (CT-3; rule K4, proposed) and a word for the time in between (CT-7). The bug has one look. There is no on-target state and no readout that pairs the two numbers.",
  notes: [
    "Asked for is sky, measured is tan, side by side, the asked-for number at half size. These are the guide’s existing colour meanings; nothing new is spent.",
    "Off target: the marker stands clear of the bar. The gap is seen before a digit is read. The state word says what the plant is doing about it.",
    "On target, inside a stated tolerance: the marker drops onto the bar and shrinks, and the asked-for number goes dim. Nothing is left lit that needs no attention.",
    "Being set: the old marker dims, the new one is drawn beside it, and the stretch between them is the change being asked for.",
    "Nothing changes until CONFIRM. Theirs slides the old marker to the new place over 0.3 s on confirm; a still picture cannot show that, and it is optional.",
  ],
  render() {
    const { C, T, R, Ln, seg, bug, pill, alertBand, tw, mix } = LC, { lab, study, screen, note } = MK, b = [];
    const W = this.W, H = this.H;
    const f = screen({ W, H, top: { label: "HEAT PLANT", items: [{ flex: 1, t: "SUPPLY LOOP" }, { w: 170, t: "14:32:07" }] }, bottom: { items: [] },
      side: [{ flex: 1, num: "01", name: "OFF TARGET" }, { flex: 1, num: "02", name: "ON TARGET" }, { flex: 1, num: "03", name: "BEING SET", cur: true }] });
    b.push(f.svg, alertBand(336, H - 38, W - 336, 38, "nominal", ""));

    const X = 164, BX = 506, BW = 524, v0 = 20, v1 = 60, p = (v) => (v - v0) / (v1 - v0);
    const ticks = [20, 30, 40, 50, 60].map((v) => ({ p: p(v), v }));
    const rows = [
      { v: 38.4, set: 45.0, word: "HEATING", mode: "off" },
      { v: 45.1, set: 45.0, word: "HOLDING", mode: "on" },
      { v: 45.1, set: 45.0, next: 50.0, word: "SETTING", mode: "set" },
    ];
    rows.forEach((r, i) => {
      const ry = f.rows[i].y, by = ry + 54, bh = 28;
      if (i) b.push(R(X, ry - 4, W - X - 24, 2, C.hair));
      // readout: label with the shared unit, measured value, asked-for value at half size
      b.push(lab(X, ry + 30, "SUPPLY · °C"));
      b.push(T(X, ry + 88, r.v.toFixed(1), 58, C.tan));
      const sx = X + 150, setCol = r.mode === "on" ? C.dim : r.mode === "set" ? mix(C.sky, "#000000", 0.45) : C.sky;
      b.push(lab(sx + 16, ry + 56, "SET", { size: 15, col: r.mode === "on" ? C.dim : C.lilac }));
      b.push(bug(sx + 10, ry + 77, "right", 6, setCol), T(sx + 16, ry + 88, r.set.toFixed(1), 30, setCol));
      if (r.next != null) {
        const nx = sx + 16 + tw(r.set.toFixed(1), 30) + 14;
        b.push(T(nx, ry + 86, "›", 26, C.sky, { w: 600 }), T(nx + 18, ry + 88, r.next.toFixed(1), 30, C.sky));
      }
      b.push(T(X, ry + 120, r.word, 17, C.tan, { w: 600 }));
      // bar on a fixed scale, lit to the measured value
      b.push(seg(BX, by, BW, bh, p(r.v), { n: 40, ticks }));
      ticks.forEach((t) => b.push(T(BX + t.p * BW, by + bh + 22, String(t.v), 15, C.blue, { a: "middle", w: 600 })));
      const sxp = BX + p(r.set) * BW;
      if (r.mode === "off") b.push(bug(sxp, by - 9, "down", 9, C.sky), Ln(sxp, by - 9, sxp, by, C.sky, 2));
      if (r.mode === "on") b.push(bug(sxp, by, "down", 6.5, C.sky));
      if (r.mode === "set") {
        const nxp = BX + p(r.next) * BW;
        b.push(bug(sxp, by, "down", 6.5, mix(C.sky, "#000000", 0.5)));
        b.push(R(sxp, by - 4, nxp - sxp, 3, C.sky, { op: 0.55 }));
        b.push(bug(nxp, by - 9, "down", 9, C.sky), Ln(nxp, by - 9, nxp, by + bh, C.sky, 2));
        b.push(pill(BX + BW - 310, ry + 112, 150, 40, C.blue, "CANCEL", { state: "idle", size: 18 }));
        b.push(pill(BX + BW - 150, ry + 112, 150, 40, C.orange, "CONFIRM", { size: 18 }));
      }
    });
    // notes
    const r0 = f.rows[0].y, r1 = f.rows[1].y, r2 = f.rows[2].y;
    b.push(note(X + 262, r0 + 44, 1), note(BX + p(45) * BW + 30, r0 + 36, 2), note(BX + p(45) * BW + 30, r1 + 36, 3),
      note(BX + p(47.5) * BW, r2 + 28, 4), note(BX + BW - 336, r2 + 132, 5));
    return LC.svg(W, H, b.join(""), "Commanded value beside measured value");
  },
});
