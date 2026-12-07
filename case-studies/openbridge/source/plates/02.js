"use strict";
// 02 · Ranges to steer into and ranges to stay out of, marked on the scale. OpenBridge's "advice" layer, drawn by the LCARS rules.
MOCKS.push({
  id: "02", W: 1080, H: 890,
  kicker: "Component 2 of 7 · borrow",
  title: "Ranges to steer into, ranges to stay out of",
  theirs: "the <em>advice</em> layer: one list of ranges and points that every bar, dial and chart draws the same way. <em>Go-to</em> ranges are pills, <em>no-go</em> ranges are square and hatched, a limit point is a thick tick. Each has four looks: hinted, enabled, active, triggered.",
  ours: "a limit bar with zone colour on lit segments only (RD-3; rule R3, proposed), a bracket for the normal range (RD-4) and a reference line for a limit (AN-7). The marks have one look each, and nothing tells a range to hold from a range to avoid.",
  notes: [
    "A range to steer into has round ends and is sky (asked for). Outline at rest, solid while the value is inside it.",
    "A range to stay out of has square ends and is hatched. At rest it has no colour at all.",
    "It takes yellow or red only while the value is inside, and so do the lit segments there. The sidebar block and the footer band follow. This is R3 with a shape added.",
    "A single limit is a thick tick: reference blue until it is passed.",
    "While one kind of mark is in play the other kind fades back, so the eye has one thing to judge.",
    "The same marks on a trend: a dotted pair for the range to hold, a solid line for a limit (rule F2). Their usage rule is worth taking as written: marks that come from an assist or planning mode show only while that mode is on; permanent limits belong to the scale.",
  ],
  render() {
    const { C, T, R, Ln, P, seg, alertBand, poly, mix, lin, rng } = LC, { lab, study, screen, note, defs } = MK, b = [defs()];
    const W = this.W, H = this.H;
    const f = screen({ W, H, top: { label: "HEAT PLANT", items: [{ flex: 1, t: "BUFFER TANKS" }, { w: 170, t: "14:32:07" }] }, bottom: { items: [] },
      side: [{ h: 118, num: "01", name: "TANK 1", st: "BELOW RANGE" }, { h: 118, num: "02", name: "TANK 2", st: "IN RANGE" },
        { h: 118, num: "03", name: "TANK 3", st: "CAUTION", alert: "caution" }, { h: 118, num: "04", name: "TANK 4", st: "WARNING", alert: "warning" },
        { flex: 1, num: "05", name: "TREND", st: "TANK 3" }] });
    b.push(f.svg, alertBand(336, H - 38, W - 336, 38, "warning", "TANK 4 TOP 96 > 95 °C", { more: "+1 MORE" }));

    const X = 164, BX = 372, BW = 660, v0 = 20, v1 = 100, p = (v) => (v - v0) / (v1 - v0), px = (v) => BX + p(v) * BW;
    const TARGET = [55, 70], KEEP = [85, 95], LIMIT = 95;
    const tanks = [{ v: 42.0, mode: "rest" }, { v: 63.5, mode: "target" }, { v: 88.0, mode: "caution" }, { v: 96.0, mode: "warning" }];
    tanks.forEach((t, i) => {
      const ry = f.rows[i].y, by = ry + 56, bh = 26, my = by - 20, mh = 13;
      if (i) b.push(R(X, ry - 4, W - X - 24, 2, C.hair));
      b.push(lab(X, ry + 28, `TANK ${i + 1} TOP · °C`));
      b.push(T(X, ry + 84, t.v.toFixed(1), 54, C.tan));
      const hot = t.mode === "caution" || t.mode === "warning";
      b.push(seg(BX, by, BW, bh, p(t.v), { n: 40, zone: (q) => { const v = v0 + q * (v1 - v0); return v >= LIMIT ? C.red : v >= KEEP[0] ? C.yellow : C.tan; } }));
      [20, 40, 60, 80, 100].forEach((v) => b.push(R(px(v) - 1, by + bh + 2, 2, 5, C.blue), T(px(v), by + bh + 23, String(v), 15, C.blue, { a: "middle", w: 600 })));
      // range to steer into: round ends
      const tx = px(TARGET[0]), tw_ = px(TARGET[1]) - tx;
      if (t.mode === "target") b.push(R(tx, my, tw_, mh, C.sky, { rx: mh / 2 }));
      else b.push(R(tx + 1, my + 1, tw_ - 2, mh - 2, "none", { stroke: hot ? C.hair : C.sky, sw: 2, rx: (mh - 2) / 2 }));
      // range to stay out of: square ends, hatched
      const kx = px(KEEP[0]), kw = px(KEEP[1]) - kx;
      const kcol = t.mode === "caution" || t.mode === "warning" ? C.yellow : t.mode === "target" ? "#5A4C5A" : C.dim;
      const kfill = t.mode === "caution" || t.mode === "warning" ? "hYellow" : t.mode === "target" ? "hHair" : "hDim";
      b.push(R(kx, my, kw, mh, `url(#${kfill})`), R(kx + 0.75, my + 0.75, kw - 1.5, mh - 1.5, "none", { stroke: kcol, sw: 1.5 }));
      // single limit: thick tick
      b.push(R(px(LIMIT) - 2.5, my - 3, 5, mh + bh + 12, t.mode === "warning" ? C.red : t.mode === "target" ? mix(C.blue, "#000000", 0.55) : C.blue));
    });
    // trend for tank 3
    const ty0 = f.rows[4].y, gx = BX, gw = BW, gy = ty0 + 34, gh = f.rows[4].h - 62, sy = lin(40, 100, gy + gh, gy), r = rng(7);
    b.push(R(X, ty0 - 4, W - X - 24, 2, C.hair), lab(X, ty0 + 28, "TANK 3 TOP · °C"), study(X, ty0 + 50, "LAST 2 H"));
    const N = 60, data = Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return 58 + 30 * Math.pow(u, 1.7) + (r() - 0.5) * 1.6; });
    data[N - 1] = 88.0;
    const sx = lin(0, N - 1, gx, gx + gw - 60);
    [40, 60, 80, 100].forEach((v) => b.push(Ln(gx, sy(v), gx + gw, sy(v), C.hair, 1), T(gx - 8, sy(v) + 5, String(v), 15, C.blue, { a: "end", w: 600 })));
    b.push(R(gx, sy(TARGET[1]), gw, sy(TARGET[0]) - sy(TARGET[1]), C.sky, { op: 0.07 }));
    for (const v of TARGET) b.push(Ln(gx, sy(v), gx + gw, sy(v), mix(C.sky, "#000000", 0.35), 1.6, { dash: "2 5" }));
    // the stretch of time spent inside the keep-out range is hatched; the limit lines are solid
    const iIn = data.findIndex((v) => v >= KEEP[0]);
    b.push(R(sx(iIn), sy(KEEP[1]), sx(N - 1) - sx(iIn), sy(KEEP[0]) - sy(KEEP[1]), "url(#hYellow)", { op: 0.35 }));
    b.push(Ln(gx, sy(KEEP[0]), gx + gw, sy(KEEP[0]), C.yellow, 2), Ln(gx, sy(LIMIT), gx + gw, sy(LIMIT), C.blue, 2));
    b.push(poly(data.map((v, i) => [sx(i), sy(v)]), C.tan, 2.5), Ln(sx(N - 1), gy - 4, sx(N - 1), gy + gh, C.orange, 2), LC.Ci(sx(N - 1), sy(88), 4, C.tan));
    b.push(T(gx + gw, sy(TARGET[1]) + 19, "RANGE 55–70", 15, C.sky, { a: "end", w: 600 }), T(gx + gw, sy(KEEP[0]) - 6, "LIMIT 85", 15, C.yellow, { a: "end", w: 600 }),
      T(gx + gw, sy(LIMIT) - 6, "LIMIT 95", 15, C.blue, { a: "end", w: 600 }), T(sx(N - 1) - 6, gy + gh - 6, "NOW", 15, C.orange, { a: "end", w: 600 }));
    // notes
    const y = (i) => f.rows[i].y;
    b.push(note(px(62.5), y(0) + 18, 1), note(px(90), y(0) + 18, 2), note(px(80), y(2) + 30, 3), note(px(95) + 24, y(0) + 30, 4), note(px(78), y(1) + 30, 5), note(gx + 150, gy + 26, 6));
    return LC.svg(W, H, b.join(""), "Target ranges and keep-out ranges on a scale");
  },
});
