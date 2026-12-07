"use strict";
// Six indicators for angles and for motion round a vehicle, each in four states. Drawn with instruments.js.
// They follow from pair 1: the conning screen redrawn from existing elements showed angles as lengths and
// everything as a horizontal bar. The owner's verdict: it "needs different set of elements".
// Row 4 (two bars joined) was added after the owner's second verdict: their engine instrument joins its two bars
// for a reason, and four separate bars read as four things of equal weight.
MOCKS.push({
  id: "elements", W: 1080, H: 1598,
  kicker: "New indicators · the elements",
  title: "Six indicators for angles and for motion round a vehicle",
  labelA: "How to read", labelB: "New to the catalog",
  theirs: "left to right: off target, on target, off, in caution. Tan is measured. The marker is what was asked for: sky and clear of the scale while off target, small and dim on the scale once on target. Blue is a fixed reference. Yellow only past a limit.",
  ours: "all but the upright bar, which joins the catalog’s deviation bar (RD-6) and level column (RD-12).",
  notes: [
    "<em>Arc.</em> An angle within limits, shown as an angle: rudder, roll, pitch.",
    "<em>Dial.</em> An angle round the circle, with the ranges to hold and to avoid of plate 2.",
    "<em>Upright bar.</em> A signed quantity along the vehicle’s axis, lit away from a zero inside the bar.",
    "<em>Two bars, one instrument.</em> One machine, two quantities. One gap apart under shared caps; markers and limits on the outer sides.",
    "<em>Chevrons.</em> Motion over the ground. They point the way it goes; their number is the speed.",
    "<em>Dial and bar, one instrument.</em> A thruster’s direction and thrust as one vector.",
  ],
  open: "sizes and line weights; numbers on a dial; whether a small angle may be drawn larger than true; what these are called.",
  render() {
    const { C, T, R } = LC, { lab, study, defs } = MK, b = [defs()];
    const W = this.W, NOTE = "#C9BFD0", CX = [14, 280, 546, 812], yel = (lim) => (q) => Math.abs(q) > lim ? C.yellow : C.tan;
    const rows = ["ARC · AN ANGLE WITHIN LIMITS", "DIAL · AN ANGLE ROUND THE CIRCLE", "UPRIGHT BAR · SIGNED, ALONG THE AXIS", "TWO BARS, ONE INSTRUMENT · A MAIN ENGINE",
      "CHEVRONS · MOTION OVER THE GROUND", "DIAL AND BAR, ONE INSTRUMENT · AN AZIMUTH THRUSTER"];
    const rowY = (r) => 20 + r * 262;
    rows.forEach((name, r) => b.push(R(14, rowY(r), W - 28, 2, C.hair), T(14, rowY(r) + 30, String(r + 1), 26, "#FFFFFF"), T(40, rowY(r) + 29, name, 19, NOTE, { w: 600, ls: 0.6 })));
    // a cell: its state above, the instrument on the left, the reading beside it
    const cell = (r, c, state, draw, read) => {
      const x = CX[c], y = rowY(r) + 44;
      b.push(T(x, y + 14, state, 15, NOTE, { w: 600, ls: 0.5 }), draw(x, y + 24), read ? read(x + 176, y + 62) : "");
    };
    // one reading: label with the shared unit, value, and what was asked for underneath
    const reading = (label, value, o = {}) => (x, y) => lab(x, y, label, { size: 14 }) + T(x, y + 36, value, 32, o.col ?? C.tan) +
      (o.word ? T(x, y + 58, o.word, 15, o.col ?? C.tan, { w: 600 }) : "") + (o.set ? T(x, y + (o.word ? 82 : 62), "SET " + o.set, 17, o.on ? C.dim : C.sky, { w: 600 }) : "");
    const offRead = (label) => (x, y) => lab(x, y, label, { size: 14 }) + T(x, y + 36, "OFF", 32, C.dim);
    // two readings, for an instrument that shows two quantities. each: [label, value, asked for, colour]
    const asked = (x, y, set, on) => set ? T(x, y, "SET " + set, 15, on ? C.dim : C.sky, { w: 600 }) : "";
    const two = (p, q, on) => (x, y) => lab(x, y - 16, p[0], { size: 14 }) + T(x, y + 16, p[1], 28, p[3] ?? C.tan) + asked(x, y + 36, p[2], on) +
      lab(x, y + 66, q[0], { size: 14 }) + T(x, y + 98, q[1], 28, q[3] ?? C.tan) + asked(x, y + 118, q[2], on);

    // 1 · arc: a rudder seen from above. Pivot at the top, the blade hangs aft; port is to the left.
    const rudder = (o) => (x, y) => IN.arc(x + 86, y + 26, 104, { min: -35, max: 35, a0: 215, a1: 145, n: 14, w: 13, limits: [-30, 30], ...o }) + study(x + 4, y + 166, "PORT 35", { size: 13 }) + study(x + 168, y + 166, "35 STBD", { size: 13, a: "end" });
    cell(0, 0, "OFF TARGET", rudder({ v: -12, set: -20 }), reading("RUDDER · °", "12", { word: "PORT", set: "20 PORT" }));
    cell(0, 1, "ON TARGET", rudder({ v: -20, set: -20, on: true }), reading("RUDDER · °", "20", { word: "PORT", set: "20 PORT", on: true }));
    cell(0, 2, "OFF", rudder({ state: "off" }), offRead("RUDDER · °"));
    cell(0, 3, "CAUTION · PAST 30", rudder({ v: 33, zone: yel(30), col: C.yellow }), reading("RUDDER · °", "33", { word: "STBD", col: C.yellow }));

    // 2 · dial: a direction. A range to hold at 260 to 280, a range to avoid at 150 to 210.
    const bands = (hold, avoid) => [{ from: 260, to: 280, kind: "hold", hot: hold }, { from: 150, to: 210, kind: "avoid", hot: avoid }];
    const direction = (o) => (x, y) => IN.dial(x + 86, y + 104, 62, { ref: "AHEAD", ...o });
    cell(1, 0, "OFF TARGET", direction({ v: 250, set: 270, bands: bands(false, false) }), reading("DIRECTION · °", "250", { set: "270" }));
    cell(1, 1, "ON TARGET · IN THE RANGE", direction({ v: 270, set: 270, on: true, bands: bands(true, false) }), reading("DIRECTION · °", "270", { set: "270", on: true }));
    cell(1, 2, "OFF", direction({ state: "off", bands: bands(false, false) }), offRead("DIRECTION · °"));
    cell(1, 3, "CAUTION · RANGE TO AVOID", direction({ v: 170, col: C.yellow, bands: bands(false, true) }), reading("DIRECTION · °", "170", { col: C.yellow }));

    // 3 · upright bar: propeller pitch, ahead upward
    const pitch = (o) => (x, y) => IN.upright(x + 60, y + 22, 28, 150, { min: -100, max: 100, zero: 0, n: 20, limits: [-90, 90], ...o }) + study(x + 74, y + 14, "100 AHEAD", { size: 13, a: "middle" }) + study(x + 74, y + 188, "100 ASTERN", { size: 13, a: "middle" });
    cell(2, 0, "OFF TARGET", pitch({ v: 30, set: 60 }), reading("PITCH · %", "+30", { set: "+60" }));
    cell(2, 1, "ON TARGET", pitch({ v: 60, set: 60, on: true }), reading("PITCH · %", "+60", { set: "+60", on: true }));
    cell(2, 2, "OFF", pitch({ state: "off" }), offRead("PITCH · %"));
    cell(2, 3, "CAUTION · PAST 90", pitch({ v: 96, zone: yel(90) }), reading("PITCH · %", "+96", { col: C.yellow }));

    // 4 · two bars, one instrument: a main engine. Speed from the foot on the left, pitch from a zero inside the bar on the right.
    //     Scale ends stand over and under the caps, the bars' names under those; the flanks are left to the markers.
    const engine = (speed, pit, state) => (x, y) => {
      const ix = x + 50, iy = y + 30, ih = 110;
      return IN.joined(ix, iy, ih, { min: 0, max: 60, n: 10, ...speed }, { min: -100, max: 100, zero: 0, n: 10, limits: [-80, 80], ...pit }, { state }) +
        study(ix + 17, iy - 18, "60", { size: 13, a: "middle" }) + study(ix + 37, iy - 18, "100 AHEAD", { size: 13 }) +
        study(ix + 17, iy + ih + 28, "0", { size: 13, a: "middle" }) + study(ix + 37, iy + ih + 28, "100 ASTERN", { size: 13 }) +
        lab(ix + 17, iy + ih + 44, "RPM", { size: 13, a: "middle" }) + lab(ix + 54, iy + ih + 44, "PITCH", { size: 13, a: "middle" });
    };
    const engineRead = (s, p, on) => two(["SPEED · RPM", ...s], ["PITCH · %", ...p], on);
    cell(3, 0, "OFF TARGET", engine({ v: 30, set: 40 }, { v: 30, set: 60 }), engineRead(["30", "40"], ["+30", "+60"]));
    cell(3, 1, "ON TARGET", engine({ v: 40, set: 40, on: true }, { v: 60, set: 60, on: true }), engineRead(["40", "40"], ["+60", "+60"], true));
    cell(3, 2, "OFF", engine({}, {}, "off"), offRead("MAIN ENGINE"));
    cell(3, 3, "CAUTION · PITCH PAST 80", engine({ v: 55, set: 55, on: true }, { v: 96, zone: yel(80) }), engineRead(["55", "55"], ["+96", null, C.yellow], true));

    // 5 · chevrons: speed across the hull at the bow, one chevron per knot
    const drift = (o) => (x, y) => IN.chevrons(x + 86, y + 96, { per: 1, n: 5, size: 26, ...o }) + study(x + 2, y + 140, "PORT", { size: 13 }) + study(x + 170, y + 140, "STBD", { size: 13, a: "end" });
    cell(4, 0, "1 KN TO PORT", drift({ v: -1 }), reading("ACROSS · KN", "1", { word: "PORT" }));
    cell(4, 1, "3 KN TO STARBOARD", drift({ v: 3 }), reading("ACROSS · KN", "3", { word: "STBD" }));
    cell(4, 2, "NO MOTION", drift({ v: 0 }), reading("ACROSS · KN", "0"));
    cell(4, 3, "CAUTION · PAST 4 KN", drift({ v: -5, zone: yel(4) }), reading("ACROSS · KN", "5", { word: "PORT", col: C.yellow }));

    // 6 · dial and bar, one instrument: an azimuth thruster
    const azi = (o) => (x, y) => IN.thruster(x + 86, y + 108, 68, { ref: "AHEAD", limit: 90, ...o });
    const aziRead = (a, t, on) => two(["DIRECTION · °", ...a], ["THRUST · %", ...t], on);
    cell(5, 0, "OFF TARGET", azi({ angle: 250, setAngle: 270, thrust: 40, setThrust: 60 }), aziRead(["250", "270"], ["40", "60"]));
    cell(5, 1, "ON TARGET", azi({ angle: 270, setAngle: 270, onAngle: true, thrust: 60, setThrust: 60, onThrust: true }), aziRead(["270", "270"], ["60", "60"], true));
    cell(5, 2, "OFF", azi({ state: "off", angle: 0 }), offRead("THRUSTER"));
    cell(5, 3, "CAUTION · PAST 90 %", azi({ angle: 270, setAngle: 270, onAngle: true, thrust: 95, zone: yel(90) }), aziRead(["270", "270"], ["95", null, C.yellow], true));
    return LC.svg(W, this.H, b.join(""), "Six indicators for angles and for motion round a vehicle");
  },
});
