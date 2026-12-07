"use strict";
// 05 · A small instrument in every row. OpenBridge's "indicators" (17 compact glyphs), drawn by the LCARS rules on a Level 1 overview.
MOCKS.push({
  id: "05", W: 1080, H: 664,
  kicker: "Component 5 of 7 · borrow",
  title: "A small instrument in every row",
  theirs: "seventeen <em>indicators</em>: miniature versions of the instruments, one small square each, for strips, lists and tiles. They leave the scale out on purpose (no tick marks, no labels, no setpoint), and each one names the full-size instrument it stands for.",
  ours: "the catalog has a function strip (FR-7: one key value and one state line per function), a trend strip (RD-8), a dot matrix (RD-11) and a direction glyph “at about the size of the number” (RD-18). Separate patterns at separate sizes: no family of one-line forms, and no stated pairing with the full-size instrument.",
  notes: [
    "One glyph per row, as high as the text line, with no scale and no numbers. It answers “how much of the limit, which way, which one” before the value is read.",
    "A fixed family, one glyph per kind of question: share of a limit, trend, deviation from the middle, level, a bank of on and off states, a direction. The same question always gets the same glyph.",
    "Where a row has an alert, the glyph is the evidence: the lit segment past the tick. The level’s shape leads the state word (plate 4).",
    "Each glyph has a full-size counterpart on the screen its row leads to, and is drawn from the same numbers. Stating that pairing, as theirs does, is what keeps the small and the large form from drifting apart.",
  ],
  render() {
    const { C, T, R, P, Ci, Ln, seg, segV, poly, dot, alertBand, lin, rng, mix } = LC, { lab, study, screen, note, defs, shape } = MK, b = [defs()];
    const W = this.W, H = this.H;
    const f = screen({ W, H, top: { label: "HOUSE", items: [{ flex: 1, t: "2026-12-06" }, { w: 170, t: "14:32:07" }] }, bottom: { items: [] },
      side: [{ flex: 1, num: "01", name: "MASTER", cur: true }, { flex: 1, num: "02", name: "POWER" }, { flex: 1, num: "03", name: "HEAT", alert: "caution" },
        { flex: 1, num: "04", name: "AIR" }, { flex: 1, num: "05", name: "WATER" }, { flex: 1, num: "06", name: "ACCESS" }, { flex: 1, num: "07", name: "LINK" }] });
    b.push(f.svg, alertBand(336, H - 38, W - 336, 38, "caution", "TANK 3 TOP 88 > 85 °C"));
    const X = 164, GX = 560, GW = 150, r = rng(11), RH = 62, y0 = f.inner.y + 26;
    const rows = [
      { name: "POWER", st: "NOMINAL", lab: "L2 · A OF 25", val: "14.0", g: (x, y) => seg(x, y - 9, GW, 18, 14 / 25, { n: 12, ticks: [{ p: 0.8, side: "above" }] }) },
      { name: "HEAT", st: "CAUTION", alert: true, lab: "TANK 3 TOP · °C", val: "88.0", g: (x, y) => seg(x, y - 9, GW, 18, 0.85, { n: 12, zone: (q) => q > 0.8 ? C.yellow : C.tan, ticks: [{ p: 0.8, side: "above" }] }) },
      { name: "AIR", st: "NOMINAL", lab: "LIVING · °C TO SET", val: "+0.4", g: (x, y) => seg(x, y - 9, GW, 18, 0.58, { n: 12, center: 0.5 }) + R(x + GW / 2 - 1, y - 14, 2, 28, C.blue) },
      { name: "WATER", st: "NOMINAL", lab: "CISTERN · %", val: "72", g: (x, y) => segV(x + 6, y - 16, 22, 32, 0.72, { n: 6 }) + (() => { const d = Array.from({ length: 24 }, (_, i) => 0.55 + 0.17 * i / 23 + (r() - 0.5) * 0.04); return poly(d.map((v, i) => [x + 46 + i * 4.4, y + 15 - v * 30]), C.tan, 2) + Ci(x + 46 + 23 * 4.4, y + 15 - d[23] * 30, 3, C.tan); })() },
      { name: "ACCESS", st: "2 OPEN", stCol: C.tan, lab: "DOORS · WINDOWS", val: "2 / 9", g: (x, y) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => dot(x + 8 + i * 17, y, 6, i === 2 || i === 6 ? "on" : "off")).join("") },
      { name: "LINK", st: "NOMINAL", lab: "NODES", val: "10 / 10", g: (x, y) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => dot(x + 8 + (i % 5) * 17, y - 8 + Math.floor(i / 5) * 16, 5, "on")).join("") },
      { name: "OUTSIDE", st: "NOMINAL", lab: "WIND · KM/H", val: "12", g: (x, y) => { const a = -45 * Math.PI / 180, cx = x + 20, R_ = 17, tip = [cx + Math.sin(a) * -R_ * 0.2, y + Math.cos(a) * R_ * 0.2], tail = [cx + Math.sin(a) * R_ * 0.95, y - Math.cos(a) * R_ * 0.95];
          return Ci(cx, y, R_, "none", { stroke: C.blue, sw: 1.5 }) + R(cx - 1, y - R_ - 4, 2, 6, C.blue) + Ln(tail[0], tail[1], tip[0], tip[1], C.tan, 3) + Ci(tip[0], tip[1], 4, C.tan) + T(x + 50, y + 7, "NW", 19, C.tan); } },
    ];
    rows.forEach((rw, i) => {
      const y = y0 + i * RH, cy = y + 14;
      if (i) b.push(R(X, y - 17, W - X - 24, 1.5, C.hair));
      b.push(P(`M${X + 18} ${y - 4} L${X + 24} ${y - 4} L${X + 24} ${y + 32} L${X + 18} ${y + 32} A18 18 0 0 1 ${X + 18} ${y - 4} Z`, { fill: C.steel }));
      b.push(T(X + 40, cy + 9, rw.name, 26, C.tan));
      if (rw.alert) b.push(shape("caution", X + 190, cy, 9, "solid"), T(X + 208, cy + 7, rw.st, 19, C.yellow));
      else b.push(T(X + 180, cy + 7, rw.st, 19, rw.stCol ?? C.dim, { w: 600 }));
      b.push(rw.g(480, cy));
      b.push(lab(W - 150, cy + 6, rw.lab, { a: "end", size: 15 }), T(W - 40, cy + 11, rw.val, 32, rw.alert ? C.yellow : C.tan, { a: "end" }));
    });
    b.push(note(456, y0 + 14, 1), note(656, y0 + 2 * RH + 14, 2), note(656, y0 + RH + 14, 3), note(656, y0 + 3 * RH + 14, 4));
    return LC.svg(W, H, b.join(""), "Small instrument glyphs in rows");
  },
});
