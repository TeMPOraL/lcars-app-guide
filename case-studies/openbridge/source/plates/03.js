"use strict";
// 03 · Numbers that cannot mislead. OpenBridge's readout rules (reserved width, dashes, data quality, source), drawn by the LCARS rules.
MOCKS.push({
  id: "03", W: 1080, H: 656,
  kicker: "Component 3 of 7 · borrow, with one change",
  title: "Numbers that cannot mislead",
  theirs: "the <em>readout</em> stack: leading zeros in the disabled colour (their name: <em>hinted zeros</em>), a reserved sign column, digit-wide dashes for a value that is not available, a frame on a value of low integrity or an invalid one, and a chip naming the sensor. Their developer notes give the reason: a missing value printed as 0 looks like a healthy reading.",
  ours: "rules D1, D2, G3 and T1, and in the catalog an outlined tag for EST, MODEL, STALE and NO DATA (AN-8) and dimming for stale data (AL-5). Not defined: a fixed width with dim zeros, dashes for a missing value, doubt about a reading, the sensor’s name.",
  notes: [
    "Leading zeros are drawn, dim, and a sign has its own column. A value keeps its width and its place whatever it reads, so a column of them can be compared by position.",
    "Not available: dashes fill exactly the width the digits would take. Never zeros, never an empty space.",
    "Stale: the last value stays, dimmed, with its age. An estimate carries EST. A machine that is off says OFF where the value would be.",
    "The one change. Theirs frames a low-integrity value in yellow and an invalid one in red. Our yellow and red mean caution and warning and nothing else, so doubt is drawn without them: a thin bracket and a tag when integrity is low, dashes and a tag when the value is invalid.",
    "Which sensor the value comes from, and how far the sensors disagree, as tags by the label. A backup source in use is a tan tag: a fact, not an alert.",
  ],
  render() {
    const { C, T, R, tag, alertBand, tw, mix } = LC, { lab, study, screen, note, padded } = MK, b = [];
    const W = this.W, H = this.H;
    const f = screen({ W, H, top: { label: "MACHINERY", items: [{ flex: 1, t: "COOLING PUMPS" }, { w: 170, t: "14:32:07" }] }, bottom: { items: [] },
      side: [{ flex: 1, num: "01", name: "FIXED WIDTH" }, { flex: 1, num: "02", name: "NOT THERE" }, { flex: 1, num: "03", name: "IN DOUBT" }] });
    b.push(f.svg, alertBand(336, H - 38, W - 336, 38, "nominal", ""));
    const X = 164, CW = 223, SZ = 50, zero = "#4A3F4C", stale = mix(C.tan, "#000000", 0.52);
    const dw = tw("0", SZ), right = (c) => X + c * CW + 172;
    // dashes, one per digit place, right-aligned at x
    const dashes = (x, y, digits, decimals, col = C.dim) => {
      const out = []; let cx = x;
      for (let i = 0; i < decimals; i++) { cx -= dw; out.push(R(cx + dw * 0.18, y - SZ * 0.4, dw * 0.64, 5, col)); }
      if (decimals) { cx -= tw(".", SZ); out.push(T(cx, y, ".", SZ, col)); }
      for (let i = 0; i < digits; i++) { cx -= dw; out.push(R(cx + dw * 0.18, y - SZ * 0.4, dw * 0.64, 5, col)); }
      return out.join("");
    };
    const cell = (r, c, label, body, under = "") => {
      const ry = f.rows[r].y, x = X + c * CW;
      b.push(lab(x, ry + 32, label), body(right(c), ry + 94), under ? under(x, ry + 126) : "");
    };
    f.rows.forEach((r, i) => { if (i) b.push(R(X, r.y - 4, W - X - 24, 2, C.hair)); });
    const tg = (s, col) => (x, y) => tag(x, y, s, col, { size: 15 });

    // row 1: width never changes
    cell(0, 0, "PUMP 1 · L/MIN", (x, y) => padded(x, y, 7.2, 4, 1, SZ, C.tan, { zeroCol: zero }));
    cell(0, 1, "PUMP 2 · L/MIN", (x, y) => padded(x, y, 118.4, 4, 1, SZ, C.tan, { zeroCol: zero }));
    cell(0, 2, "PUMP 3 · L/MIN", (x, y) => padded(x, y, 1042.0, 4, 1, SZ, C.tan, { zeroCol: zero }));
    cell(0, 3, "TRIM · °", (x, y) => padded(x, y, -2.5, 2, 1, SZ, C.tan, { zeroCol: zero }));
    // row 2: not there
    cell(1, 0, "PUMP 1 · L/MIN", (x, y) => dashes(x, y, 4, 1), tg("NO DATA", C.dim));
    cell(1, 1, "PUMP 2 · L/MIN", (x, y) => padded(x, y, 118.4, 4, 1, SZ, stale, { zeroCol: "#33293A" }), tg("42 S OLD", C.dim));
    cell(1, 2, "PUMP 3 · L/MIN", (x, y) => padded(x, y, 1040, 4, 0, SZ, C.tan, { zeroCol: zero }), tg("EST", C.lilac));
    cell(1, 3, "PUMP 4 · L/MIN", (x, y) => T(x, y, "OFF", SZ, C.dim, { a: "end" }));
    // row 3: in doubt
    cell(2, 0, "PUMP 1 · L/MIN", (x, y) => padded(x, y, 7.2, 4, 1, SZ, C.tan, { zeroCol: zero }) +
      LC.P(`M${x - 4 * dw - tw(".", SZ) - dw + 2} ${y - SZ * 0.86} h-8 v${SZ * 0.98} h8 M${x - 2} ${y - SZ * 0.86} h8 v${SZ * 0.98} h-8`, { stroke: C.lilac, sw: 1.5 }), tg("INTEGRITY LOW", C.lilac));
    cell(2, 1, "PUMP 2 · L/MIN", (x, y) => dashes(x, y, 4, 1), tg("INVALID", C.dim));
    cell(2, 2, "PUMP 3 · L/MIN", (x, y) => padded(x, y, 1042.0, 4, 1, SZ, C.tan, { zeroCol: zero }), (x, y) => tag(x, y, "SENSOR A", C.lilac, { size: 15 }) + tag(x + 86, y, "Δ 3.1 TO B", C.lilac, { size: 15 }));
    cell(2, 3, "PUMP 4 · L/MIN", (x, y) => padded(x, y, 96.0, 4, 1, SZ, C.tan, { zeroCol: zero }), tg("SENSOR B · BACKUP", C.tan));

    const y = (i) => f.rows[i].y;
    b.push(note(right(0) + 22, y(0) + 44, 1), note(right(0) + 22, y(1) + 44, 2), note(right(1) + 22, y(1) + 44, 3), note(right(0) + 28, y(2) + 44, 4), note(right(2) + 22, y(2) + 44, 5));
    return LC.svg(W, H, b.join(""), "Numbers that cannot mislead");
  },
});
