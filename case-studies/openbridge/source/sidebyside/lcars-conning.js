"use strict";
// Their demo's conning screen (Conning PSV) redrawn by the LCARS guide, in DAY and NIGHT: ids lcars-conning@day, lcars-conning@night.
// Values, scales and names are read from their demo's source where it states them (vue-demo: InstrumentDemo.vue,
// PropulsionView.vue, OwnShipData.vue): water speed -5 to 25 kn with a range to avoid above 10, rudders 30 degrees either
// way, wind and current given as the bearing they come from. Inferred: main engine speed to 60 RPM, pitch and roll
// 15 degrees either way (drawn at twice the true angle), ground speed 5 kn across and 10 kn along.
// Earlier attempts: v1/ (from the catalog's existing elements).
//
// Sizes follow use, three steps: what is steered by (44), ship motion (32), surroundings (20 to 24).
const CONNING = { W: 1560, H: 980, GLANCE: 44, MOTION: 32, LIST: 22 };

function conning(mode) {
  const { C, T, R, Ci, Ln, seg, poly, lin, tw, alertBand } = LC, { lab, study, screen, padded, defs } = MK, b = [defs()];
  const { W, H, GLANCE, MOTION, LIST } = CONNING;
  LC.theme(mode === "day" ? "bright" : "rest");
  const frameCol = LC.chrome(C.steel);   // heading rules are frame, so they dim with it
  const f = screen({ W, H, top: { label: "PSV", items: [{ flex: 1, t: "19:33 UTC+1" }] }, bottom: { items: [] },
    side: [{ flex: 1, num: "01", name: "CONNING", st: "STW 5.0 KN", cur: true }, { flex: 1, num: "02", name: "CHART", st: "ECDIS" },
      { flex: 1, num: "03", name: "MACHINERY", st: "IAS" }, { flex: 1, num: "04", name: "ALERTS", st: "NONE ACTIVE" }] });
  LC.theme("bright");
  b.push(f.svg, alertBand(336, H - 38, W - 336, 38, "nominal", "NO ACTIVE ALERTS"));

  // ---- small parts shared by the three columns
  const head = (x, y, w, title) => lab(x, y + 15, title, { size: 19 }) + R(x + tw(title, 19, 600) + 22, y + 7, w - tw(title, 19, 600) - 22, 3, frameCol);
  const value = (x, y, label, v, size = GLANCE, col = C.tan) => lab(x, y, label) + T(x, y + size * 0.95 + 4, v, size, col);
  const row = (x, y, w, label, v) => lab(x, y, label, { size: 15 }) + T(x + w, y, v, LIST, C.tan, { a: "end" });   // one line of a list: name left, value right
  const num = (x, y, v, digits, size) => padded(x + tw("0".repeat(digits), size), y, v, digits, 0, size);   // fixed width, leading zeros dim
  const numMid = (x, y, v, digits, size) => padded(x + tw("0".repeat(digits), size) / 2, y, v, digits, 0, size);
  const asked = (x, y, v) => lab(x, y - 24, "SET", { size: 15, col: C.dim }) + T(x, y, v, 24, C.dim);   // on target, so it stays quiet
  const ends = (x, y, w, l, r) => study(x, y, l) + study(x + w, y, r, { a: "end" });
  const arrow = (from, to, col) => {   // a line with a head at its far end
    const a = Math.atan2(to[1] - from[1], to[0] - from[0]), h = 10, w = 5.5, bx = to[0] - Math.cos(a) * h, by = to[1] - Math.sin(a) * h;
    return Ln(from[0], from[1], bx, by, col, 2.5) + `<polygon points="${to[0]},${to[1]} ${bx - Math.sin(a) * w},${by + Math.cos(a) * w} ${bx + Math.sin(a) * w},${by - Math.cos(a) * w}" fill="${col}"/>`;
  };

  ownShip(164, 470);
  speed(676, 340);
  propulsion(1066, 470);
  return LC.svg(W, H, b.join(""), "Conning screen redrawn by the LCARS guide, " + mode);

  // The rose, north up. The hull is turned to the heading; heading (solid) and course over ground (hollow) mark one scale,
  // and the angle between them is drawn. Each arrow outside comes from the bearing its flow comes from.
  function rose(cx, cy, r, o) {
    const at = (deg, rr) => IN.pol(cx, cy, rr, deg), turn = (deg, s) => `<g transform="rotate(${deg} ${cx} ${cy})">${s}</g>`, out = [Ci(cx, cy, r, "none", { stroke: C.hair, sw: 1.5 })];
    for (let d = 0; d < 360; d += 10) { const big = d % 30 === 0, p0 = at(d, r), p1 = at(d, r - (big ? 10 : 5)); out.push(Ln(p0[0], p0[1], p1[0], p1[1], big ? C.dim : C.hair, big ? 2 : 1.5)); }
    for (const [d, word] of [[0, "N"], [90, "E"], [180, "S"], [270, "W"]]) { const p = at(d, r + 15); out.push(T(p[0], p[1] + (d ? 5 : 7), word, d ? 15 : 19, d ? C.dim : C.blue, { a: "middle", w: 600 })); }
    out.push(turn(o.hdg, IN.hull(cx, cy - 42, cy + 42, 24, C.tan) + Ln(cx, cy - 42, cx, cy - r + 14, C.tan, 2)));
    const tip = cy - r + 1, mark = (deg, solid) => turn(deg, `<polygon points="${cx},${tip} ${cx - 8},${tip + 16} ${cx + 8},${tip + 16}" fill="${solid ? C.tan : "#000"}" stroke="${C.tan}" stroke-width="2"/>`);
    out.push(IN.block(cx, cy, r - 4, r - 1, Math.min(o.hdg, o.cog), Math.max(o.hdg, o.cog), C.tan), mark(o.cog, false), mark(o.hdg, true));
    const away = o.hdg >= o.cog ? 1 : -1, name = (deg, word) => { const p = at(deg, r - 32); return lab(p[0], p[1] + 5, word, { size: 13, a: "middle" }); };
    out.push(name(o.hdg + away * 11, "HDG"), name(o.cog - away * 11, "COG"));
    for (const [deg, word] of o.flows) {
      const p = at(deg, r + 66), side = Math.sin(deg * Math.PI / 180);
      out.push(arrow(at(deg, r + 58), at(deg, r + 30), C.tan), lab(p[0], p[1] + 5, word, { size: 13, a: side > 0.3 ? "start" : side < -0.3 ? "end" : "middle" }));
    }
    return out.join("");
  }

  // ================= column A: own ship
  function ownShip(X, CW) {
    // what the ship is steered by: heading, course over ground and rate of turn are read together, so they are one size
    b.push(head(X, 62, CW, "OWN SHIP"));
    b.push(value(X, 104, "HDG · °", "270"), value(X, 184, "COG · °", "258"), value(X, 264, "ROT · °/MIN", "0"));
    b.push(rose(X + 290, 232, 100, { hdg: 270, cog: 258, flows: [[70, "WIND"], [45, "CURRENT"]] }));
    // what acts on the ship, and where it is: looked up, not watched
    b.push(lab(X + 160, 380, "FROM · °", { size: 14, a: "end" }), lab(X + 236, 380, "KN", { size: 14, a: "end" }), lab(X + 300, 380, "POSITION", { size: 14 }));
    for (const [y, name, from, kn, pos] of [[408, "WIND", "070", "2.1", "62° 27.596′ N"], [438, "CURRENT", "045", "2.0", "006° 11.983′ E"]])
      b.push(lab(X, y, name, { size: 15 }), T(X + 160, y, from, LIST, C.tan, { a: "end" }), T(X + 236, y, kn, LIST, C.tan, { a: "end" }), T(X + 300, y, pos, LIST, C.tan));

    b.push(head(X, 468, CW, "DEPTH"));
    const gx = X, gy = 504, gw = 276, gh = 78, sy = lin(0, 20, gy, gy + gh), N = 60;
    const depth = Array.from({ length: N }, (_, i) => i < 49 ? 19.4 - 0.3 * Math.sin(i / 5) : i < 53 ? 19.2 - (i - 48) * 1.55 : i < 56 ? 13.0 + (i - 53) * 0.2 : 13.6 + (i - 55) * 0.3);
    depth[N - 1] = 14.8;
    b.push(Ln(gx, sy(0), gx + gw, sy(0), C.blue, 1.5), Ln(gx, sy(20), gx + gw, sy(20), C.hair, 1), Ln(gx, sy(10), gx + gw, sy(10), C.hair, 1));
    b.push(study(gx + gw + 8, sy(0) + 5, "0"), study(gx + gw + 8, sy(20) + 5, "20"));
    b.push(poly(depth.map((v, i) => [gx + i * gw / (N - 1), sy(v)]), C.tan, 2.5), Ci(gx + gw, sy(14.8), 4, C.tan), Ln(gx + gw, gy - 4, gx + gw, gy + gh + 4, C.orange, 2));
    b.push(value(X + 316, 504, "BELOW TRANSDUCER · M", "14.8"));

    // pitch seen from the side, bow to the right; roll seen from astern. Both arcs are drawn at twice the true angle.
    b.push(head(X, 610, CW, "PITCH · ROLL"));
    b.push(lab(X, 652, "PITCH · °"), T(X, 690, "+1", MOTION, C.tan), IN.arc(X + 96, 694, 84, { min: -15, max: 15, a0: 120, a1: 60, n: 10, v: 1 }));
    b.push(study(X + 184, 658, "15 UP"), study(X + 184, 742, "15 DOWN"));
    b.push(IN.arc(X + 384, 748, 84, { min: -15, max: 15, a0: -30, a1: 30, n: 10, v: 6 }));
    b.push(study(X + 335, 684, "PORT 15", { a: "end" }), study(X + 433, 684, "15 STBD"));
    b.push(lab(X + 262, 716, "ROLL · °"), T(X + 262, 752, "+6", MOTION, C.tan));

    b.push(head(X, 784, CW, "WEATHER"));
    b.push(row(X, 822, 230, "AIR · °C", "−1.2"), row(X, 850, 230, "PRESSURE · HPA", "1037.4"), row(X, 878, 230, "HUMIDITY · %", "84.4"));
  }

  // ================= column B: speed
  function speed(X, CW) {
    const hx = X + CW / 2;
    b.push(head(X, 62, CW, "SPEED THROUGH WATER"));
    // their scale: -5 to 25 kn, lit from zero, with a range to avoid above 10 kn (hatched, without colour while the value is outside it)
    const bx = X + 110, bw = CW - 110, at = (kn) => (kn + 5) / 30, mark = (kn, a) => study(bx + at(kn) * bw, 172, String(kn).replace("-", "−"), { a });
    b.push(value(X, 104, "STW · KN", "5.0"), seg(bx, 126, bw, 24, at(5), { n: 12, center: at(0) }), R(bx + at(0) * bw - 1, 121, 2, 34, C.blue));
    b.push(R(bx + at(10) * bw, 108, (1 - at(10)) * bw, 12, "url(#hDim)"), R(bx + at(10) * bw + 0.75, 108.75, (1 - at(10)) * bw - 1.5, 10.5, "none", { stroke: C.dim, sw: 1.5 }));
    b.push(mark(-5, "start"), mark(0, "middle"), mark(10, "middle"), mark(25, "end"));

    // the hull from above, bow up, with the motion drawn where it acts: along the keel ahead of the bow, across at bow and stern
    b.push(head(X, 214, CW, "SPEED OVER GROUND · KN"));
    const bowY = 500, midY = 602, sternY = 720, half = 198;
    b.push(IN.hull(hx, midY - half, midY + half, 112));
    b.push(IN.chevrons(hx, midY, { v: 6, per: 2, n: 5, axis: "y", size: 36, gap: half + 10, zero: false }));
    b.push(study(hx + 30, midY - half - 84, "10 AHEAD"), study(hx + 30, midY + half + 96, "10 ASTERN"));
    const across = (y, v) => IN.chevrons(hx, y, { v: -v, per: 1, n: 5, size: 30, gap: 66, zero: false }) + ends(hx - 150, y + 36, 300, "PORT 5", "5 STBD") +
      lab(hx, y - 26, "ACROSS", { a: "middle", size: 15 }) + numMid(hx, y + 20, v, 2, 40) + T(hx, y + 40, "PORT", 15, C.tan, { a: "middle", w: 600 });
    b.push(across(bowY, 1), across(sternY, 1));
    b.push(lab(hx, midY - 20, "ALONG", { a: "middle", size: 15 }), numMid(hx, midY + 26, 6, 2, 40), T(hx, midY + 46, "AHEAD", 15, C.tan, { a: "middle", w: 600 }));
  }

  // ================= column C: propulsion
  function propulsion(X, CW) {
    b.push(head(X, 62, CW, "PROPULSION"));
    const unit = (y, name, note) => T(X, y + 22, name, 22, C.tan) + (note ? T(X + CW, y + 22, note, 17, C.dim, { a: "end", w: 600 }) : "");
    const rule = (y) => R(X, y, CW, 2, C.hair);
    const place = (cx, y, word) => lab(cx, y, word, { a: "middle", size: 15 });   // which of a pair: port or starboard

    // bow thruster: it pushes sideways, so its bar lies across. Off: the word stands where the value would, the bar stays, unlit.
    b.push(unit(92, "BOW THRUSTER"), lab(X, 146, "POWER · %"), T(X, 190, "OFF", GLANCE, C.dim));
    b.push(seg(X + 190, 158, CW - 190, 24, 0.5, { n: 20, center: 0.5 }), R(X + 190 + (CW - 190) / 2 - 1, 153, 2, 34, C.blue), ends(X + 190, 204, CW - 190, "PORT 100", "100 STBD"));
    b.push(rule(220));

    // azimuth thruster: one instrument. The direction is measured, the thrust is off.
    b.push(unit(236, "AZIMUTH THRUSTER"), lab(X, 298, "ANGLE · °"), num(X, 344, 0, 3, GLANCE), lab(X + 140, 298, "POWER · %"), T(X + 140, 344, "OFF", GLANCE, C.dim));
    b.push(IN.thruster(X + CW - 86, 320, 66, { angle: 0, thrust: null, ref: "AHEAD" }));
    b.push(rule(402));

    // main engines, linked: each engine is one instrument of two joined bars, speed on the left and pitch on the right as in theirs.
    // The two instruments stand well apart; the numbers stand once, in the bars' order. On target, so the markers are quiet.
    b.push(unit(418, "MAIN ENGINES", "LINKED"));
    b.push(lab(X, 478, "SPEED · RPM"), T(X, 524, "30", GLANCE, C.tan), asked(X + 96, 524, "30"), lab(X, 570, "PITCH · %"), T(X, 616, "30", GLANCE, C.tan), asked(X + 96, 616, "30"));
    const ey = 506, eh = 138, engine = (x, word) => place(x + 35.5, ey - 38, word) +
      IN.joined(x, ey, eh, { min: 0, max: 60, n: 14, v: 30, set: 30, on: true }, { min: -100, max: 100, zero: 0, n: 14, v: 30, set: 30, on: true }) +
      study(x + 17, ey - 20, "60", { a: "middle" }) + study(x + 37, ey - 20, "100 AHEAD") + study(x + 17, ey + eh + 30, "0", { a: "middle" }) + study(x + 37, ey + eh + 30, "100 ASTERN") +
      lab(x + 17, ey + eh + 48, "RPM", { a: "middle", size: 15 }) + lab(x + 54, ey + eh + 48, "PITCH", { a: "middle", size: 15 });
    b.push(engine(X + 224, "PORT"), engine(X + 372, "STBD"));
    b.push(rule(704));

    // rudders, linked: seen from above, pivot forward, the blade hangs aft. True angles, 30 degrees either way as theirs.
    b.push(unit(718, "RUDDERS", "LINKED"));
    b.push(lab(X, 776, "ANGLE · °"), num(X, 822, 0, 2, GLANCE), asked(X + 96, 822, "0"));
    const rudder = (cx, word) => place(cx, 766, word) + IN.arc(cx, 780, 84, { min: -30, max: 30, a0: 210, a1: 150, n: 12, w: 13, v: 0, set: 0, on: true }) + ends(cx - 58, 900, 116, "PORT 30", "30 STBD");
    b.push(rudder(X + 274, "PORT"), rudder(X + 414, "STBD"));
  }
}

for (const mode of ["day", "night"])
  MOCKS.push({ id: "lcars-conning@" + mode, W: CONNING.W, H: CONNING.H, kicker: "", title: "Conning, by the guide, " + mode.toUpperCase(), theirs: "", ours: "", notes: [], render: () => conning(mode) });
