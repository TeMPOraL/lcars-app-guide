"use strict";
// 04 · Alert level by shape, alert state by fill. OpenBridge's alert icons and alert lifecycle (from IEC 62923-1), drawn by the LCARS rules.
MOCKS.push({
  id: "04", W: 1080, H: 842,
  kicker: "Component 4 of 7 · borrow",
  title: "The level is a shape, the state is its fill",
  theirs: "three alert levels with a shape each (alarm a red triangle, warning an orange circle, caution a yellow square) and one icon per state of an alert’s life: " +
    "unacknowledged, silenced, acknowledged, rectified, rectified but unacknowledged. Flashing runs on one shared clock, so every flashing mark is in phase.",
  ours: "two levels by colour and word (A2), advisory proposed as a third (A3); the alert list draws new solid and acknowledged outlined (A6, AL-3); shelved alerts stay visible (A9, proposed, not drawn); colour is never the only carrier (C4, proposed).",
  notes: [
    "A shape per level: circle advisory, square caution, triangle warning. Today the level’s second carrier is its word. A shape reads faster than a word and still works where the word has no room: a list row, a small glyph, a mark on a plan, a dimmed screen.",
    "New is solid; acknowledged but still active is an outline (rule A6 as written).",
    "The state we lack: an alert that came and went before anyone acknowledged it. Theirs keeps it on screen, marked as cleared, until it is acknowledged. Under A6 today it would leave the band unseen.",
    "Shelved by the operator: hatched and dim, with the time it comes back (rule A9).",
    "In the list the same shapes lead each row, most severe first. The row says what, how bad and since when; the control acknowledges that row only.",
    "Naming differs and should stay ours: at sea the order is alarm, warning, caution; ours follows aviation, where WARNING is the top level. Theirs flashes an unacknowledged alarm on a 0.8 s cycle, a warning on 1.6 s and a cleared one on 3.2 s; rule A7 flashes an unacknowledged WARNING only. Worth taking: all of theirs run from one clock, so every flashing mark is lit and dark together.",
  ],
  render() {
    const { C, T, R, P, pill, tw, mix } = LC, { lab, study, screen, note, defs, shape } = MK, b = [defs()];
    const W = this.W, H = this.H, lv = ["advisory", "caution", "warning"], col = { advisory: C.blue, caution: C.yellow, warning: C.red };
    const f = screen({ W, H, top: { label: "ALERTS", items: [{ flex: 1, t: "3 ACTIVE · 1 SHELVED" }, { w: 170, t: "14:32:07" }] }, bottom: { items: [] },
      side: [{ h: 84, num: "01", name: "NEW" }, { h: 84, num: "02", name: "ACKNOWLEDGED" }, { h: 84, num: "03", name: "CLEARED", st: "NOT SEEN" }, { h: 84, num: "04", name: "SHELVED" },
        { flex: 1, num: "05", name: "LIST", cur: true }] });
    b.push(f.svg);
    // footer band with the shape in its cap
    const by = H - 38, r = 19;
    b.push(P(`M${336 + r} ${by} L${336 + 190} ${by} L${336 + 190} ${by + 38} L${336 + r} ${by + 38} A${r} ${r} 0 0 1 ${336 + r} ${by} Z`, { fill: C.red }),
      shape("warning", 336 + 30, by + 20, 10, "solid", { col: "#000000" }), T(336 + 180, by + 27, "WARNING", 21, "#000", { a: "end" }),
      T(336 + 204, by + 27, "TANK 4 TOP 96 > 95 °C", 21, C.red), T(W - 40, by + 26, "+2 MORE", 15, C.red, { a: "end" }),
      P(`M${W - r - 6} ${by} L${W - r} ${by} A${r} ${r} 0 0 1 ${W - r} ${by + 38} L${W - r - 6} ${by + 38} Z`, { fill: C.red }));

    const X = 164, CW = 296, tick = (cx, cy, s, c) => LC.poly([[cx - s * 0.5, cy + s * 0.05], [cx - s * 0.12, cy + s * 0.42], [cx + s * 0.55, cy - s * 0.4]], c, 3);
    const cellText = [
      ["DEW POINT MARGIN 1.6 °C", "TANK 3 TOP 88 > 85 °C", "TANK 4 TOP 96 > 95 °C"],
      ["DEW POINT MARGIN 1.6 °C", "TANK 3 TOP 88 > 85 °C", "TANK 4 TOP 96 > 95 °C"],
      ["CLEARED 13:09", "CLEARED 13:09", "CLEARED 13:09"],
      ["RETURNS 16:00", "RETURNS 16:00", "RETURNS 16:00"],
    ];
    for (let r_ = 0; r_ < 4; r_++) {
      const ry = f.rows[r_].y, cy = ry + 46;
      if (r_) b.push(R(X, ry - 4, W - X - 24, 2, C.hair));
      lv.forEach((l, c) => {
        const cx = X + c * CW + 22, tx = cx + 30;
        if (r_ === 0) b.push(shape(l, cx, cy, 15, "solid"));
        if (r_ === 1) b.push(shape(l, cx, cy, 14, "outline"));
        if (r_ === 2) b.push(shape(l, cx, cy, 15, "solid"), tick(cx, cy + (l === "warning" ? 3 : 0), l === "warning" ? 11 : 13, "#000"));
        if (r_ === 3) b.push(shape(l, cx, cy, 14, "hatch", { dim: true, sw: 1.5 }));
        const tc = r_ === 3 ? C.dim : col[l];
        b.push(T(tx, cy + 1, l.toUpperCase(), 21, tc), T(tx, cy + 22, cellText[r_][c], 15, r_ >= 2 ? C.dim : mix(col[l], "#000000", 0.25), { w: 600 }));
      });
    }
    // the list
    const ly = f.rows[4].y;
    b.push(R(X, ly - 4, W - X - 24, 2, C.hair), lab(X, ly + 26, "MOST SEVERE FIRST · THEN NEWEST"));
    const rows = [
      { l: "warning", fill: "solid", t: "14:31:52", s: "HEAT", m: "TANK 4 TOP 96 > 95 °C", ack: "main" },
      { l: "caution", fill: "outline", t: "14:28:10", s: "HEAT", m: "TANK 3 TOP 88 > 85 °C", st: "ACKNOWLEDGED 14:29" },
      { l: "caution", fill: "solid", done: true, t: "13:02:44", s: "POWER", m: "L2 21 A > 20 A", st2: "CLEARED 13:09", ack: "idle" },
      { l: "advisory", fill: "outline", t: "12:40:03", s: "AIR", m: "DEW POINT MARGIN 1.6 °C", st: "ACKNOWLEDGED 12:41" },
      { l: "caution", fill: "hatch", shelved: true, t: "09:15:20", s: "WATER", m: "FILTER CHANGE DUE", st: "SHELVED · RETURNS 16:00" },
    ];
    rows.forEach((a, i) => {
      const y0 = ly + 40 + i * 50, cy = y0 + 20, c = a.shelved ? C.dim : col[a.l], capCol = i === 0 ? C.orange : C.steel;
      b.push(P(`M${X + 20} ${y0} L${X + 26} ${y0} L${X + 26} ${y0 + 40} L${X + 20} ${y0 + 40} A20 20 0 0 1 ${X + 20} ${y0} Z`, { fill: capCol }));
      b.push(shape(a.l, X + 56, cy, 12, a.fill, a.shelved ? { dim: true, sw: 1.5 } : {}));
      if (a.done) b.push(tick(X + 56, cy + 0, 11, "#000"));
      b.push(study(X + 84, cy + 6, a.t, { size: 17, col: C.lilac }), T(X + 162, cy + 7, a.s, 21, a.done ? C.dim : c), T(X + 240, cy + 7, a.m, 21, a.done ? C.dim : c));
      if (a.st) b.push(study(W - 40, cy + 6, a.st, { a: "end", size: 15, col: a.shelved ? C.dim : mix(c, "#000000", 0.25) }));
      if (a.st2) b.push(study(W - 40 - 180, cy + 6, a.st2, { a: "end", size: 15 }));
      if (a.ack) b.push(pill(W - 40 - 164, y0 + 2, 164, 36, a.ack === "main" ? C.orange : C.blue, "ACKNOWLEDGE", { state: a.ack === "main" ? "on" : "idle", size: 17 }));
    });
    const y = (i) => f.rows[i].y;
    b.push(note(X + 2 * CW + 200, y(0) + 46, 1), note(X + CW + 268, y(1) + 44, 2), note(X + CW + 190, y(2) + 44, 3), note(X + CW + 190, y(3) + 44, 4), note(X + 520, ly + 20, 5), note(W - 190, H - 62, 6));
    return LC.svg(W, H, b.join(""), "Alert level by shape, alert state by fill");
  },
});
