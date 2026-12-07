"use strict";
// 08 · One screen, four lighting conditions. OpenBridge's four palettes (bright, day, dusk, night) applied to the LCARS screen.
MOCKS.push({
  id: "08", W: 1080, H: 800,
  kicker: "Principle 1 of 3 · adjust",
  title: "One screen, four lighting conditions",
  theirs: "four complete palettes, <em>bright, day, dusk, night</em>, with a brightness control in the top bar that can link several screens. " +
    "At night everything goes down, not only the chrome: text becomes amber on black (about 10 to 1, computed from their tokens, against 15 to 1 by day), " +
    "alarm red drops from #E00012 to #B70000, and caution yellow to a dark ochre at about 3 to 1.",
  ours: "two frame brightnesses, DAY and NIGHT. NIGHT dims the frame blocks only: “data, alerts and controls do not go through this”. Rule C5 (day and night palettes) is still open in the rulebook.",
  notes: [
    "BRIGHT, for sunlight. Not in the guide. Data and labels are pushed toward white, the quietest text moves up a layer so that no text sits below about 7 to 1, and unlit segments are lifted. Theirs goes to a white background here; a black one is canon for us (rule C1), and this is where that choice costs most. It needs trying outdoors on the phone.",
    "DAY: the guide’s DAY, unchanged.",
    "DUSK: what the guide calls NIGHT today. The frame rests, everything else is at full strength. The name is the only change.",
    "NIGHT, for a dark room: the missing level. Data, labels and controls come down a long way (in this drawing to about an eighth of their light, alerts to about half; first guesses), so an alert is still the brightest thing on the screen. The rulebook already quotes the chart standard to the same effect: at night the large areas must go dark while lines and digits stay legible.",
    "The step is chosen by the operator and shown; it does not change by itself (rule L4). Whether it may follow the time of day is the open question already in OPEN.md.",
  ],
  render() {
    const { C, T, R, seg, alertBand, mix } = LC, { lab, study, screen, note } = MK, b = [];
    const MW = 520, MH = 350, GX = 40, GY = 50;
    const modes = [
      { name: "BRIGHT · SUNLIGHT", theme: "bright", d: (c) => mix(c, "#FFFFFF", 0.38), a: (c) => c, quiet: (c) => mix(C.lilac, "#FFFFFF", 0.2), unlit: "#4A4152" },
      { name: "DAY", theme: "bright", d: (c) => c, a: (c) => c, quiet: () => C.dim, unlit: C.off },
      { name: "DUSK · THE GUIDE’S NIGHT TODAY", theme: "rest", d: (c) => c, a: (c) => c, quiet: () => C.dim, unlit: C.off },
      { name: "NIGHT · DARK ROOM", theme: "rest", d: (c) => mix(c, "#000000", 0.62), a: (c) => mix(c, "#000000", 0.3), quiet: () => mix(C.dim, "#000000", 0.55), unlit: "#17131A" },
    ];
    modes.forEach((m, i) => {
      const x = (i % 2) * (MW + GX), y = 34 + Math.floor(i / 2) * (MH + GY);
      b.push(T(x + 4, y - 10, m.name, 17, "#C9BFD0", { w: 600, ls: 0.6 }));
      LC.theme(m.theme);
      const f = screen({ x, y, W: MW, H: MH, sb: 96, blk: 17, alertCol: m.a, focusCol: m.a,
        top: { h: 36, arm: 200, label: "HOUSE", items: [{ flex: 1, t: "PHASES" }, { w: 116, t: "14:32:07" }] }, bottom: { h: 32, arm: 200, items: [] },
        side: [{ flex: 1, num: "01", name: "MASTER" }, { flex: 1, num: "02", name: "POWER", cur: true }, { flex: 1, num: "03", name: "HEAT" }] });
      LC.theme("bright");
      b.push(f.svg);
      const cx = x + 96 + 26, ry = y + 52, yel = m.a(C.yellow);
      b.push(T(cx, ry + 24, "L2 · A OF 25", 17, m.d(C.lilac), { w: 600, ls: 0.4 }), T(cx, ry + 80, "21.4", 56, yel));
      b.push(T(cx + 128, ry + 80, "FUSE 25", 17, m.quiet(), { w: 600 }));
      // bar: caution colour on the lit segments past the 80 % tick
      const bx = cx, bw = MW - 96 - 26 - 30, by = ry + 100, N = 25;
      for (let k = 0; k < N; k++) { const p = (k + 0.5) / N, lit = p <= 21.4 / 25; b.push(R(bx + k * (bw / N), by, bw / N - 2, 22, lit ? (p > 0.8 ? yel : m.d(C.tan)) : m.unlit)); }
      b.push(R(bx + 0.8 * bw - 1, by - 6, 2, 34, m.d(C.blue)), T(bx + 0.8 * bw, by + 46, "20", 15, m.d(C.blue), { a: "middle", w: 600 }));
      b.push(T(cx, ry + 196, "HOUSE · KW", 17, m.d(C.lilac), { w: 600, ls: 0.4 }), T(cx + 110, ry + 198, "6.30", 30, m.d(C.tan)));
      b.push(T(cx + 220, ry + 196, "SOLAR · KW", 17, m.d(C.lilac), { w: 600, ls: 0.4 }), T(cx + 326, ry + 198, "4.30", 30, m.d(C.tan)));
      // footer alert band
      const ay = y + MH - 32, ax = x + 206, aw = MW - 206, r = 16;
      b.push(LC.P(`M${ax + r} ${ay} L${ax + 112} ${ay} L${ax + 112} ${ay + 32} L${ax + r} ${ay + 32} A${r} ${r} 0 0 1 ${ax + r} ${ay} Z`, { fill: yel }),
        T(ax + 104, ay + 23, "CAUTION", 18, "#000", { a: "end" }), T(ax + 124, ay + 23, "L2 21.4 A > 20 A", 18, yel));
      b.push(note(x + MW - 26, y + 62, i + 1));
    });
    b.push(note(540, 400, 5));
    return LC.svg(this.W, this.H, b.join(""), "One screen in four lighting conditions");
  },
});
