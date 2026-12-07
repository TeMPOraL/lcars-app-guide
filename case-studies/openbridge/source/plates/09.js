"use strict";
// 09 · Our colours on their contrast ladder. OpenBridge ties every colour step to a contrast ratio and every ratio to a job.
MOCKS.push({
  id: "09", W: 1080, H: 690,
  kicker: "Principle 2 of 3 · adjust",
  title: "Give every layer a contrast figure",
  theirs: "every colour is a step on one ladder, and every step has a contrast ratio and a job: 1.1 to 1 tints, 1.25 dividers and lines, 1.5 least for disabled text, 3 least for marks that are not text, 4.5 least for body text, 7 preferred for body text, 10 important text. A colour at step 400 is then known to be fit for body text whatever its hue.",
  ours: "three salience layers in words (glance, context, study), “each visibly quieter than the one above it”, and one figure from the nuclear guideline (6 to 1 at least, 10 to 1 preferred). No figure per token. Below: each guide colour measured against black.",
  notes: [
    "The three layers are there in the numbers: values and alerts near 14 to 1, labels and controls near 9, the quiet layer near 5.5. The ladder would let the guide say so with figures instead of adjectives.",
    "The guide’s change of dim from #6E5E6E to #8E7E8E moved it from 3.5 to 5.5, across their line for body text. A decision made by eye, confirmed.",
    "Red is the darkest lit colour by this measure: 6.7 to 1, under half of ordinary tan data and below the frame blocks. Its hue makes up some of that; how much is for the real screen to show. Until then a WARNING should arrive as a solid block with black lettering and a shape, never as red text alone.",
    "Unlit segments, hairlines and the resting frame sit between 1.25 and 1.65: right for their jobs by their ladder, with nothing to spare. On a phone in daylight they will vanish; the BRIGHT step of plate 8 has to lift them.",
    "Not proposed: adopting WCAG as a requirement. The owner’s rule is “don’t overindex on accessibility”. The ladder is used here as a ruler for salience, and only that.",
  ],
  render() {
    const { C, T, R, Ln, mix } = LC, { lab, study, note, contrast } = MK, b = [];
    const W = this.W, H = this.H, X0 = 400, X1 = 1036, Y0 = 96, RH = 37;
    const sx = (v) => X0 + (X1 - X0) * Math.log(v) / Math.log(21);
    const steps = [[1.1, "TINTS"], [1.25, "DIVIDERS"], [1.5, "DISABLED TEXT"], [3, "MARKS"], [4.5, "BODY TEXT"], [7, "PREFERRED"], [10, "IMPORTANT"]];
    const toks = [
      ["WHITE", "#F5ECE0", "REFERENCE TICK"], ["TAN", "#FFCC99", "WHAT IS"], ["YELLOW", "#FFCC33", "CAUTION"], ["SKY", "#99CCFF", "ASKED FOR"],
      ["ORANGE", "#FF9900", "FOCUS"], ["LILAC", "#CC99CC", "LABELS"], ["BLUE", "#9999FF", "REFERENCES · CONTROLS"], ["STEEL", "#8899CC", "FRAME"],
      ["RED", "#FF5555", "WARNING"], ["DIM", "#8E7E8E", "NOT THERE · QUIET TEXT"], ["DIM · RULEBOOK", "#6E5E6E", "AS FIRST CHOSEN"],
      ["HAIR", "#3A2F3A", "HAIRLINES · GRID"], ["OFF", "#2B2330", "UNLIT SEGMENT"], ["FRAME AT REST", "#201D27", "NIGHT FRAME BLOCK"],
    ];
    // ladder lines with their jobs. The three lowest steps are close together, so their labels step down to the right of their lines.
    const place = [[22, "start"], [44, "start"], [66, "start"], [44, "middle"], [66, "middle"], [44, "middle"], [66, "middle"]];
    steps.forEach(([v, name], i) => {
      const x = sx(v), [ty, anchor] = place[i];
      b.push(Ln(x, anchor === "start" ? ty - 14 : ty + 8, x, Y0 + toks.length * RH + 8, C.blue, 1.5, { op: 0.75 }));
      b.push(T(anchor === "start" ? x + 6 : x, ty, name + " · " + v, 15, C.blue, { a: anchor, w: 600 }));
    });
    b.push(T(sx(1), Y0 + toks.length * RH + 32, "1 TO 1", 15, C.dim, { w: 600 }), T(sx(21), Y0 + toks.length * RH + 32, "21 TO 1", 15, C.dim, { a: "end", w: 600 }));
    b.push(lab((X0 + X1) / 2, Y0 + toks.length * RH + 32, "CONTRAST AGAINST BLACK · LOG SCALE", { size: 15, col: C.dim, a: "middle" }));
    toks.forEach(([name, hex, job], i) => {
      const y = Y0 + i * RH, cr = contrast(hex), x = sx(cr);
      b.push(R(24, y + 5, 30, RH - 12, hex), T(66, y + 26, name, 21, "#D8CEC4"), T(66 + 180, y + 25, job, 15, C.dim, { w: 600 }));
      b.push(R(X0, y + RH / 2 - 1, x - X0, 2, C.hair), R(x - 7, y + 6, 14, RH - 14, hex), T(x + 14, y + 26, cr.toFixed(cr < 2 ? 2 : 1), 21, hex === "#201D27" || hex === "#2B2330" || hex === "#3A2F3A" ? C.dim : hex));
    });
    const row = (n) => Y0 + n * RH + RH / 2;
    b.push(note(sx(15.5) + 70, row(1), 1), note(sx(5.53) + 74, row(9), 2), note(sx(6.68) + 74, row(8), 3), note(sx(1.65) + 84, row(12), 4), note(W - 30, H - 26, 5));
    return LC.svg(W, H, b.join(""), "LCARS colours on a contrast ladder");
  },
});
