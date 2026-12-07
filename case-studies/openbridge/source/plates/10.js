"use strict";
// 10 · Every control drawn in every state. OpenBridge's method (one sheet per component, every state, every palette), applied to the guide's controls.
MOCKS.push({
  id: "10", W: 1080, H: 640,
  kicker: "Principle 3 of 3 · adjust",
  title: "Draw every control in every state, once",
  theirs: "the method. Each component is drawn in Figma once per state and per palette, then coded to match and compared by screenshot on every change. By their own count the guideline holds more than 6000 variants beyond the 200-odd components coded so far. An application never has to decide what disabled or focused looks like.",
  ours: "rules in sentences; three pill states given in numbers in the guide (available, lit, disabled); other states drawn one plate at a time in the catalog (mode selector CT-2, two-step CT-5, inhibited CT-6, in transit CT-7). No sheet shows one control in all its states, and each app has drawn the missing ones for itself.",
  notes: [
    "In the guide today: available (body 72 % to black, label in the colour), on (solid, black label), disabled (off body, dim label, the reason in two or three words).",
    "In the pattern kit but not in the guide: waiting (asked for, not yet true, so sky and dashed) and armed (the first of two steps, with its countdown).",
    "Not in the guide: finger down, and keyboard focus. Finger down is drawn in both apps, each with its own amount (Tricorder mixes the body 18 or 25 % toward white, MD Viewer brightens it by 1.3 to 1.5 times). Keyboard focus is drawn nowhere: MD Viewer is driven by keyboard shortcuts and its style sheets define no focus mark. Proposed here: one stated lighter body while the finger is down, orange corner brackets for focus.",
    "The same sheet for the bar cut into parts and for the list row. A sheet like this per control, kept in the guide’s repository, is the adjustment: the guide stops being only prose, and an app copies a state instead of inventing it.",
  ],
  render() {
    const { C, T, R, P, pill, reticle, mix, tw } = LC, { lab, study, screen, note, defs, shape } = MK, b = [defs()];
    const W = this.W, H = this.H;
    const f = screen({ W, H, top: { label: "CONTROLS", items: [{ flex: 1, t: "STATE SHEET" }] }, bottom: { items: [{ flex: 1 }] },
      side: [{ flex: 1, num: "01", name: "PILL" }, { flex: 1, num: "02", name: "BAR IN PARTS" }, { flex: 1, num: "03", name: "LIST ROW" }] });
    b.push(f.svg);
    const X = 160, CW = 129, cols = ["AVAILABLE", "ON", "FINGER DOWN", "KEY FOCUS", "DISABLED", "WAITING", "ARMED"], cx = (c) => X + c * CW;
    cols.forEach((n, c) => b.push(lab(cx(c), 78, n, { size: 15 })));
    b.push(R(X, 86, W - X - 24, 2, C.hair));
    const PW = 114, PH = 42, light = (c) => mix(c, "#FFFFFF", 0.42);
    // row 1: pill
    let y = f.rows[0].y + 34;
    b.push(pill(cx(0), y, PW, PH, C.blue, "PUMP", { state: "idle", size: 19 }), pill(cx(1), y, PW, PH, C.blue, "PUMP", { size: 19 }),
      pill(cx(2), y, PW, PH, light(C.blue), "PUMP", { size: 19 }), pill(cx(3), y, PW, PH, C.blue, "PUMP", { state: "idle", size: 19 }), reticle(cx(3) - 6, y - 6, PW + 12, PH + 12, { len: 11, sw: 2.5 }),
      pill(cx(4), y, PW, PH, C.blue, "PUMP", { state: "disabled", size: 19 }), study(cx(4), y + PH + 20, "INHIBIT · TANK EMPTY", { size: 13 }),
      pill(cx(5), y, PW, PH, C.blue, "STARTING", { state: "pending", size: 19 }), pill(cx(6), y, PW, PH, C.blue, "CONFIRM", { state: "armed", size: 19 }), study(cx(6), y + PH + 20, "DISARMS IN 8 S", { size: 13, col: C.blue }));
    // row 2: one bar cut into parts; every option shown, the current one lit
    y = f.rows[1].y + 34;
    const bar = (x, st) => {   // parts stay clearly longer than high (guide: at least 1.5 to 1), so the bar is lower than the pill, not rounder
      const BH = 32, w = (PW - 2) / 2, parts = ["OFF", "AUTO"], out = [], yy = y + 5;
      parts.forEach((p, i) => {
        const cur = i === 1, o = { capL: i === 0, capR: i === 1, size: 15 };
        let state = cur ? "on" : "idle", col = C.blue;
        if (st === "disabled") state = "disabled";
        if (st === "down" && i === 0) { col = light(C.blue); state = "on"; }
        if (st === "waiting" && i === 0) state = "pending";
        out.push(pill(x + i * (w + 2), yy, w, BH, col, p, { ...o, state }));
        if (st === "focus" && i === 0) out.push(reticle(x - 5, yy - 6, w + 8, BH + 12, { len: 9, sw: 2.5 }));
      });
      return out.join("");
    };
    b.push(R(X, f.rows[1].y - 4, W - X - 24, 2, C.hair));
    b.push(bar(cx(0), "rest"), bar(cx(1), "rest"), bar(cx(2), "down"), bar(cx(3), "focus"), bar(cx(4), "disabled"), study(cx(4), y + PH + 20, "INHIBIT · NO LINK", { size: 13 }), bar(cx(5), "waiting"));
    b.push(study(cx(6), y + 26, "NOT USED", { size: 13 }));
    // row 3: list row with a rounded cap
    y = f.rows[2].y + 34;
    const rowc = (x, st) => {
      const capCol = st === "on" ? C.orange : st === "disabled" ? C.off : st === "down" ? light(C.steel) : C.steel, tc = st === "disabled" ? C.dim : st === "waiting" ? C.sky : C.tan;
      return P(`M${x + 18} ${y} L${x + 24} ${y} L${x + 24} ${y + 36} L${x + 18} ${y + 36} A18 18 0 0 1 ${x + 18} ${y} Z`, { fill: capCol }) + T(x + 34, y + 26, st === "waiting" ? "OPENING" : "TANK 3", 21, tc) +
        (st === "focus" ? reticle(x - 5, y - 6, PW + 10, 48, { len: 11, sw: 2.5 }) : "");
    };
    b.push(R(X, f.rows[2].y - 4, W - X - 24, 2, C.hair));
    b.push(rowc(cx(0), "rest"), rowc(cx(1), "on"), rowc(cx(2), "down"), rowc(cx(3), "focus"), rowc(cx(4), "disabled"), study(cx(4), y + 56, "NO DATA", { size: 13 }), rowc(cx(5), "waiting"), study(cx(6), y + 26, "NOT USED", { size: 13 }));
    const ny = f.rows[0].y + 14;
    b.push(note(cx(0) + PW / 2, ny, 1), note(cx(1) + PW / 2, ny, 1), note(cx(4) + PW / 2, ny, 1), note(cx(5) + PW / 2, ny, 2), note(cx(6) + PW / 2, ny, 2), note(cx(2) + PW / 2, ny, 3), note(cx(3) + PW / 2, ny, 3), note(W - 40, f.rows[2].y + 100, 4));
    return LC.svg(W, H, b.join(""), "Every control in every state");
  },
});
