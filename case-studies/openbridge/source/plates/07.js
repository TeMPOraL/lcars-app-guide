"use strict";
// 07 · Three widths of the left frame. OpenBridge's three navigation forms (regular, labelled rail, rail), drawn as the LCARS upright part.
MOCKS.push({
  id: "07", W: 1080, H: 650,
  kicker: "Component 7 of 7 · borrow the rule, not the look",
  title: "Three named widths for the left frame",
  theirs: "navigation in three forms: <em>regular</em> (opens with full page names), <em>labelled rail</em> (short names, always there) and <em>rail</em> (the most compact), with the instruction to choose by how many pages must be one press away. The top bar has a matching set, including one that withdraws on a passive display and returns on touch.",
  ours: "the owner on 2026-11-26: the left frame “takes a lot”. Tricorder starts the sidebar under the picture; MD Viewer thins it to an 18 dp rail that is “shown but not pressed”. Two answers in two apps, no rule for when.",
  notes: [
    "Full: number, name and state word in every block. For a wide window, and wherever the blocks are the way between views.",
    "Numbers only: the block is as wide as its number. The name of the view in use moves into the top arm; the blocks still take a press and still take an alert colour. About two thirds of the frame’s width goes back to the content.",
    "Rail: 18 dp wide, as in MD Viewer today. It shows alert colours and the mark of the view in use, and is not pressed; views change by another control.",
    "What to take from theirs is the decision rule, written once: which of the three a screen uses follows from the window’s width and from how many views must be one press away. The frame’s proportions and elbows stay ours.",
  ],
  render() {
    const { C, T, R, list } = LC, { lab, study, screen, note } = MK, b = [];
    const H = this.H, blocks = ["POWER", "HEAT", "AIR", "WATER", "ACCESS", "LINK"];
    const rowsFor = (n) => [["L1 · A", "9.2"], ["L2 · A", "14.0"], ["L3 · A", "6.1"], ["SOLAR · KW", "4.30"], ["HOUSE · KW", "2.60"], ["BATTERY · %", "81"], ["GRID · KW", "-1.20"]].slice(0, n);
    const mini = (x, w, sb, form) => {
      const side = blocks.map((n, i) => ({ flex: 1, num: `0${i + 1}`, name: form === "full" ? n : "", st: form === "full" ? (i === 1 ? "CAUTION" : "NOMINAL") : "", cur: i === 0,
        alert: i === 1 ? "caution" : undefined })).map((s) => form === "rail" ? { ...s, num: "" } : s);
      const f = screen({ x, y: 0, W: w, H, sb, R: Math.max(13, Math.round(sb * 0.73)), gap: 5,
        top: { h: 40, arm: form === "full" ? 210 : sb + 122, label: form === "full" ? "HOUSE" : "POWER", items: [{ flex: 1, t: form === "full" ? "14:32:07" : "" }] },
        bottom: { h: 34, arm: form === "full" ? 210 : sb + 122, items: [{ flex: 1 }] }, side });
      b.push(f.svg);
      const ix = x + sb + 26, iw = x + w - ix - 18;
      b.push(lab(ix, 84, "PHASES AND SOURCES"), R(ix, 94, iw, 2, C.hair));
      b.push(list(ix, 106, iw, rowsFor(7).map(([l, v]) => [l, v, {}]), { rowH: 52, size: 30 }).replace(/font-size="12"/g, 'font-size="17"'));
      return { ix, iw };
    };
    const a = mini(0, 500, 124, "full"), c = mini(530, 262, 44, "num"), d = mini(822, 258, 18, "rail");
    b.push(note(a.ix + a.iw - 150, 70, 1), note(c.ix + c.iw - 14, 70, 2), note(d.ix + d.iw - 14, 70, 3), note(516, H - 24, 4));
    return LC.svg(this.W, H, b.join(""), "Three widths of the left frame");
  },
});
