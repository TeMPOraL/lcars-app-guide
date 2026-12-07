"use strict";
// 06 · Two more facts for the header: who has control, and proof that the screen is alive. OpenBridge's command status and heartbeat clock.
MOCKS.push({
  id: "06", W: 1080, H: 690,
  kicker: "Component 6 of 7 · borrow",
  title: "Two more facts for the header: who has control, and is this alive",
  theirs: "the top bar’s fixed anatomy, which they make mandatory: navigation, application, page, <em>command status</em> (who has control), alerts, brightness, and a clock whose blinking colon they call a <em>heartbeat</em>: it shows that the screen has not frozen. An instrument that is in command is also drawn in the accent colour.",
  ours: "header blocks are for “the facts that change how everything else is read”; the catalog names mode, scope, link state and clock (FR-8), and Tricorder shows LIVE or NO LINK. Who has control is not among them, and nothing says the clock must be seen to tick. L5 (proposed) always show the mode; K6 (proposed) a disabled control says why.",
  notes: [
    "Who has control is said in words in a header block, all the time. Orange when it is here: this is the station in use.",
    "Control elsewhere: the block names where. The controls stay in their places, dim, with the reason, and one control is live: the one that takes control. Values keep their colours. Theirs recolours an instrument that is in command; our colours already mean something else, so control is said in words.",
    "The clock shows seconds. A digit that changes every second proves the screen is being drawn, without anything that flashes (rule A7 keeps flashing for an unacknowledged warning).",
    "Data stopped arriving: the link block says for how long and every value fed by that link dims. The clock still runs, so the reader can tell a live screen with old data from a dead screen.",
  ],
  render() {
    const { C, T, R, pill, tag, mix } = LC, { lab, study, screen, note } = MK, b = [];
    const W = this.W, FH = 214, GAP = 24;
    const strip = (i, o) => {
      const y0 = i * (FH + GAP);
      const f = screen({ x: 0, y: y0, W, H: FH, top: { label: "HEAT PLANT", items: o.items }, side: [{ flex: 1, num: "02", name: "SUPPLY", cur: true }] });
      b.push(f.svg);
      const X = 164, ry = y0 + 62, vcol = o.stale ? mix(C.tan, "#000000", 0.52) : C.tan, scol = o.stale ? mix(C.sky, "#000000", 0.55) : C.dim;
      b.push(lab(X, ry + 30, "SUPPLY · °C"), T(X, ry + 88, "45.1", 58, vcol), lab(X + 166, ry + 56, "SET", { size: 15, col: C.dim }), T(X + 166, ry + 88, "45.0", 30, scol));
      b.push(T(X, ry + 120, o.stale ? "LAST KNOWN" : "HOLDING", 17, o.stale ? C.dim : C.tan, { w: 600 }));
      if (o.stale) b.push(tag(X + 110, ry + 120, "42 S OLD", C.dim, { size: 15 }));
      // controls: one bar cut into parts, and the pump switch
      const px = 560, py = ry + 44, st = o.ctl;
      b.push(pill(px, py, 110, 44, C.blue, "SET −", { state: st, capR: false, size: 19 }), pill(px + 114, py, 110, 44, C.blue, "SET +", { state: st, capL: false, size: 19 }));
      b.push(pill(px + 250, py, 220, 44, C.blue, "PUMP · RUNNING", { state: st === "disabled" ? "disabled" : "on", size: 19 }));
      if (o.reason) b.push(study(px, py + 70, o.reason), pill(px + 250, py + 54, 220, 44, C.orange, "TAKE CONTROL", { size: 19 }));
      return { y0, ry, px, py };
    };
    const a = strip(0, { ctl: "idle", items: [{ flex: 1, t: "BOILER ROOM" }, { w: 230, t: "CONTROL · HERE", col: C.orange }, { w: 110, t: "LIVE" }, { w: 170, t: "14:32:07" }] });
    const c = strip(1, { ctl: "disabled", reason: "INHIBIT · CONTROL AT WALL PANEL", items: [{ flex: 1, t: "BOILER ROOM" }, { w: 320, t: "CONTROL · WALL PANEL" }, { w: 110, t: "LIVE" }, { w: 170, t: "14:32:07" }] });
    const d = strip(2, { ctl: "idle", stale: true, items: [{ flex: 1, t: "BOILER ROOM" }, { w: 230, t: "CONTROL · HERE", col: C.orange }, { w: 200, t: "NO LINK · 42 S" }, { w: 170, t: "14:32:49" }] });
    b.push(note(W - 170 - 110 - 230 - 30, a.y0 + 70, 1), note(c.px - 24, c.py + 22, 2), note(W - 86, a.y0 + 70, 3), note(W - 170 - 200 - 30, d.y0 + 70, 4));
    return LC.svg(W, this.H, b.join(""), "Header facts: control and liveness");
  },
});
