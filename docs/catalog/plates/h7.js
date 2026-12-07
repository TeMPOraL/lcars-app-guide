"use strict";
// H7 · Operations timeline: what the house did and what it will do, 12:00 today to 12:00 tomorrow, on one time axis.
PLATES.push({
  id: "h7", half: "home", level: 2, W: 1280, H: 800,
  title: "Operations timeline",
  kicker: "Home · Level 2 · wall panel 1280 × 800",
  intro: "One day of the house on one time axis: the measured past to the left of NOW, the plan to the right. It answers what happens next and why, by lining up tariff, heating, crew, battery and appliances. Shown at 20:26 with nothing wrong.",
  patterns: {
    "PL-1": "Seven lanes share one 24-hour axis: sun, tariff, heat, crew, battery, appliances, routines. The battery's grid charge sits directly under the cheap tariff window that causes it.",
    "PL-2": "One orange NOW line at 20:26, a third of the way across. Everything left of it is measured, tan and solid; everything right of it is planned, sky and dashed or outlined.",
    "RD-14": "Appliances are phase bars: each stage drawn in order at its true duration. The dryer is repeated below, enlarged, one segment per minute, with stage names and boundary times.",
    "RD-15": "The queue lists the next scheduled switchings, soonest first, as T- times in the planned colour. The first row is also the largest number on the screen.",
    "PL-10": "The drum temperature is plotted under the enlarged dryer bar on the same minutes, so the reason for each stage sits under the stage.",
    "AN-1": "Setpoints, prices, clock times and stage names are written on the lines and bars they belong to. Routine firings are labelled where there is room and left as bare ticks where there is not.",
    "AN-7": "The battery reserve is a thin reference line in blue, named at its end. The plan never touches it.",
    "AN-8": "The dryer's end time is the machine's own estimate, so it carries EST.",
    "CT-8": "The overview has two views. They are the second series in the sidebar: B1 PLAN and B2 TIMELINE, with the current one lit.",
    "AL-1": "Nothing is wrong, so the alert band is dark and says so.",
  },
  rules: [
    ["T6", "One time axis for the whole screen: the past on the left and tan, the NOW line orange, the future on the right and sky. A lane never has its own axis."],
    ["C3", "Colour says whose a mark is. A setpoint is sky even in the past, because it is a command; the room temperature beside it is tan, because it was measured."],
    ["G1", "Each lane has a fixed scale: 17 to 24 °C, 0 to 100 % charge, price from zero. A quiet day draws flat lines."],
    ["T5", "Times to an event are T-, times since are T+. Clock times appear only as labels on the axis and on the marks."],
    ["H1", "Level 2: a working view of one question, when. It is reached from the overview and returns to it."],
  ],
  render() {
    const { C, T, R, Ln, lab, study, frame, sec, readout, poly, area, tag, alertBand, axisY, lin, rng, gauss, hm, tw } = LC;
    const b = [];
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "OPERATIONS", items: [{ w: 170, col: C.blue, t: "HOME · 2 ABOARD" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "PLAN HORIZON 24 H" }, { w: 150, col: C.lilac, t: "DATA AGE 2 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.orange, num: "01", name: "OVERVIEW", cur: true },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
        { flex: 0.72, col: C.steel, num: "B1", name: "PLAN" },
        { flex: 0.72, col: C.orange, num: "B2", name: "TIMELINE", cur: true },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w, XR = X + W;

    // ---- the one time axis: hours since Monday 00:00, window 12:00 to 36:00 (12:00 Tuesday)
    const NOW = 20 + 26 / 60, PX0 = X + 110, pxh = (XR - PX0) / 24, tx = (t) => PX0 + (t - 12) * pxh, xn = tx(NOW);
    const DASH = "5 4";
    const at = (bp, t) => { let v = bp[0][1]; for (const [tt, vv] of bp) if (tt <= t) v = vv; return v; };
    const step = (bp, t0, t1, sy) => { const a = [[tx(t0), sy(at(bp, t0))]]; let cur = at(bp, t0); for (const [t, v] of bp) if (t > t0 && t < t1) { a.push([tx(t), sy(cur)], [tx(t), sy(v)]); cur = v; } a.push([tx(t1), sy(cur)]); return a; };
    const tminus = (t) => { const m = Math.round((t - NOW) * 60); return "T-" + Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); };

    // ---- glance strip: the next event, today's cost, the battery
    b.push(readout(X, 54, "NEXT", tminus(21), { size: 36, col: C.sky, st: "21:00 · ROUTINE NIGHT" }));
    b.push(T(X + 12 + tw(tminus(21), 36) + 16, 54 + 14 + 36 * 0.9, "HEAT · NIGHT SETBACK 19.0", 24, C.sky));
    b.push(readout(X + 610, 54, "COST TODAY · CR", "4.22", { size: 36, st: "31.5 KWH IMPORTED · 0.0 AT PEAK" }));
    b.push(readout(X + 880, 54, "BATTERY · SOC %", "58", { size: 36, st: "ON BATTERY · 7 H 10 M" }));

    // ---- lanes
    b.push(sec(X, 132, W, "TIMELINE", C.blue, { sub: "MON 23 12:00 – TUE 24 12:00" }));
    const LT = 176, LB = 506;
    for (let t = 12; t <= 36; t += 2) {
      b.push(Ln(tx(t), LT - 4, tx(t), LB, t === 24 ? C.hair : C.faint));
      b.push(study(tx(t), LT - 8, t === 24 ? "00 · TUE 24" : String(t % 24).padStart(2, "0"), { a: t === 12 ? "start" : t === 36 ? "end" : t === 24 ? "start" : "middle", col: t === 24 ? C.lilac : C.dim }));
    }
    const lane = (y, h, l1, l2) => { b.push(lab(X, y + 11, l1)); if (l2) b.push(study(X, y + 24, l2)); if (y + h < LB - 4) b.push(Ln(X, y + h + 4, XR, y + h + 4, C.faint)); };

    // sun: gold bar while the sun is up; the future is outlined
    const SUNSET = 15 + 38 / 60, SUNRISE = 24 + 7 + 14 / 60;
    lane(176, 10, "SUN");
    b.push(R(tx(12), 177, tx(SUNSET) - tx(12), 8, C.gold), T(tx(SUNSET) + 6, 186, "SUNSET 15:38", 11, C.gold, { w: 600 }));
    b.push(R(tx(SUNRISE), 177.75, tx(36) - tx(SUNRISE) - 0.75, 6.5, "none", { stroke: C.gold, sw: 1.5, dash: DASH }), T(tx(SUNRISE) - 6, 186, "SUNRISE 07:14", 11, C.gold, { a: "end", w: 600 }));

    // tariff: a step band on a price scale from zero
    const tar = [[12, 0.12], [15, 0.24], [17, 0.36], [22, 0.24], [25, 0.12], [29, 0.24], [34, 0.12]], ty0 = 192, th = 26, tsy = lin(0, 0.48, ty0 + th, ty0);
    lane(ty0, th, "TARIFF", "CR / KWH");
    b.push(area(step(tar, 12, NOW, tsy), ty0 + th, C.tan, 0.14), poly(step(tar, 12, NOW, tsy), C.tan, 1.5), poly(step(tar, NOW, 36, tsy), C.sky, 1.5, { dash: DASH }));
    tar.forEach(([t, p], i) => {
      const t1 = i + 1 < tar.length ? tar[i + 1][0] : 36, past = t1 <= NOW, col = past ? C.tan : t >= NOW ? C.sky : C.tan, word = p > 0.3 ? "PEAK " : p < 0.2 ? "CHEAP " : "";
      const xm = t < NOW && t1 > NOW ? (tx(t) + xn) / 2 : (tx(t) + tx(t1)) / 2;
      b.push(T(xm, p > 0.3 ? tsy(p) + 13 : tsy(p) - 4, word + p.toFixed(2), 11, col, { a: "middle", w: 600 }));
    });

    // heat: three zones on one 17-24 °C scale. Setpoint sky (a command, also in the past), room temperature tan up to NOW.
    const hy0 = 226, hh = 88, hsy = lin(17, 24, hy0 + hh, hy0), r = rng(7);
    lane(hy0, hh, "HEAT", "°C");
    b.push(axisY(hsy, [18, 20, 22, 24], PX0 - 2, { grid: [PX0, XR] }));
    const zones = [
      ["LIVING ROOM", [[12, 19], [16.5, 21.5], [21, 19], [30, 21.5], [32.5, 19]], 0.3, 19.3],
      ["BEDROOM", [[12, 18], [16.5, 19.5], [21, 18], [30, 19.5], [32.5, 18]], 0.1, 18.2],
      ["BATH", [[12, 20.5], [18, 23], [21, 20.5], [30, 23], [32.5, 20.5]], 0, 20.6],
    ];
    for (const [name, bp, off, T0] of zones) {
      b.push(poly(step(bp, 12, NOW, hsy), C.sky, 1, { op: 0.75 }), poly(step(bp, NOW, 36, hsy), C.sky, 1.5, { dash: DASH }));
      const m = []; let temp = T0;
      for (let t = 12; t < NOW; t += 1 / 6) { const d = at(bp, t) + off - temp; temp += Math.max(-0.05, Math.min(0.23, d)) + gauss(r) * 0.012; m.push([tx(t), hsy(temp)]); }
      const end = at(bp, NOW) + off; m.push([xn, hsy(end)]);
      b.push(poly(m, C.tan, 1.5));
      b.push(T(PX0 + 8, name === "BEDROOM" ? hsy(T0) + 13 : hsy(T0) - 4, name, 11, C.tan, { w: 600, op: 0.8 }), T(xn - 6, hsy(end) - 4, end.toFixed(1), 11, C.tan, { a: "end" }));
      b.push(T(tx(21) + 6, name === "BEDROOM" ? hsy(at(bp, 22)) + 12 : hsy(at(bp, 22)) - 4, name + " " + at(bp, 22).toFixed(1), 11, C.sky, { w: 600 }), T(tx(30) + 6, hsy(at(bp, 31)) - 4, at(bp, 31).toFixed(1), 11, C.sky, { w: 600 }));
    }

    // crew: aboard is a bar; measured to NOW, expected from the duty roster after it
    [["ANNA", 17.7, 32 + 10 / 60], ["MAREK", 20 + 19 / 60, 31.5]].forEach(([name, t0, t1], i) => {
      const y = 322 + i * 14;
      b.push(lab(X, y + 10, name + " · ABOARD"));
      b.push(R(tx(t0), y + 3, xn - tx(t0), 6, C.tan), Ln(xn, y + 6, tx(t1), y + 6, C.sky, 3, { dash: "6 4" }), Ln(tx(t1), y + 1, tx(t1), y + 11, C.sky, 1.5));
      b.push(T(tx(t0) - 5, y + 10, hm(t0), 11, C.tan, { a: "end", w: 600 }), T(tx(t1) + 5, y + 10, hm(t1), 11, C.sky, { w: 600 }));
    });
    b.push(Ln(X, 353, XR, 353, C.faint));

    // battery: state of charge 0-100 %, reserve as a reference line
    const by0 = 360, bh = 36, bsy = lin(0, 100, by0 + bh, by0);
    lane(by0, bh, "BATTERY", "SOC %");
    b.push(axisY(bsy, [0, 50, 100], PX0 - 2), Ln(PX0, bsy(12), XR, bsy(12), C.blue, 1), T(XR, bsy(12) - 3, "RESERVE 12", 11, C.blue, { a: "end", w: 600 }));
    const socP = [[12, 62], [15, 90], [17, 89], [18, 84], [19.5, 66], [NOW, 58]], socF = [[NOW, 58], [22, 48], [22.5, 45], [24 + 40 / 60, 31], [25, 28], [29, 80], [34, 47], [36, 73]];
    const xy = (a) => a.map(([t, v]) => [tx(t), bsy(v)]);
    b.push(poly(xy(socP), C.tan, 1.5), poly(xy(socF), C.sky, 1.5, { dash: DASH }));
    b.push(T(tx(16), bsy(90) - 4, "90", 11, C.tan, { a: "middle" }), T(xn - 6, bsy(58) + 13, "58", 11, C.tan, { a: "end" }), T(tx(25), bsy(28) - 5, "28", 11, C.sky, { a: "middle", w: 600 }), T(tx(29), bsy(80) - 4, "80", 11, C.sky, { a: "middle", w: 600 }));

    // appliances: phase bars. Done = solid tan, to come = sky outline.
    const phase = (y, h, stages) => { for (const [, t0, t1] of stages) {
      const x0 = tx(t0) + 0.75, x1 = tx(t1) - 0.75, xs = Math.max(x0, Math.min(x1, xn));
      if (xs > x0) b.push(R(x0, y, xs - x0, h, C.tan));
      if (x1 > xs) b.push(R(xs + (xs > x0 ? 1.5 : 0.75), y + 0.75, x1 - xs - (xs > x0 ? 2.25 : 1.5), h - 1.5, "none", { stroke: C.sky, sw: 1.5 }));
    } };
    const AP = [
      ["LAUNDRY", [["WASH", 16 + 10 / 60, 17.5], ["RINSE", 17.5, 18.25], ["SPIN", 18.25, 18 + 40 / 60]], "WASH · RINSE · SPIN", "DONE 18:40"],
      ["DRYER", [["WARM-UP", 18 + 55 / 60, 19 + 5 / 60], ["DRY", 19 + 5 / 60, 20 + 23 / 60], ["COOLDOWN", 20 + 23 / 60, 20 + 38 / 60]], "18:55", "COOLDOWN T-0:12"],
      ["DISHWASHER", [["PREWASH", 22.5, 22.75], ["WASH", 22.75, 23.75], ["RINSE", 23.75, 24 + 10 / 60], ["DRY", 24 + 10 / 60, 24 + 40 / 60]], "22:30", "PREWASH · WASH · RINSE · DRY · 00:40"],
      ["VEHICLE CHARGER", [["CHARGE", 25, 29]], "01:00", "9.2 KWH · 05:00"],
    ];
    AP.forEach(([name, stages, left, right], i) => {
      const y = 407 + i * 17, t0 = stages[0][1], t1 = stages[stages.length - 1][2], past = t1 <= NOW, col = past ? C.tan : C.sky;
      b.push(lab(X, y + 10, name));
      phase(y, 11, stages);
      b.push(T(tx(t0) - 6, y + 10, left, 11, t0 < NOW ? C.tan : C.sky, { a: "end", w: 600, op: t0 < NOW ? 0.75 : 1 }), T(tx(t1) + 6, y + 10, right, 11, col, { w: 600, op: past ? 0.75 : 1 }));
    });
    b.push(Ln(X, 477, XR, 477, C.faint));

    // routines: one tick per firing, labelled where there is room
    b.push(lab(X, 496, "ROUTINES"));
    for (const [t, l, a] of [[15 + 38 / 60, "DUSK"], [16 + 10 / 60], [16.5, "PREHEAT"], [17], [17.7, "ARRIVAL"], [18], [20.35, "GATE LOCK", "end"], [21, "NIGHT"], [22.5, "DISHWASHER"], [25, "CHARGE"], [30, "DAY"], [31 + 14 / 60, "DAWN"], [32.5, "AWAY"]]) {
      const col = t < NOW ? C.tan : C.sky;
      b.push(Ln(tx(t), 485, tx(t), 493, col, 2));
      if (l) b.push(T(tx(t) + (a ? 1 : -1), 505, l, 11, col, { w: 600, a: a ?? "start", op: t < NOW ? 0.75 : 1 }));
    }

    // PL-2 the NOW line
    b.push(Ln(xn, 160, xn, LB + 2, C.orange, 1.5), T(xn, 156, "NOW", 12, C.orange, { a: "middle" }));

    // ---- the dryer, enlarged: one segment per minute, stages at true width, drum temperature beneath
    const Y3 = 520, DW = 560;
    b.push(sec(X, Y3, DW, "DRYER", C.tan, { sub: "STARTED 18:55 · ENDS 20:38" }));
    const stg = [["WARM-UP", 10, "18:55"], ["DRY", 78, "19:05"], ["COOLDOWN", 15, "20:23"]], total = 103, done = 91, sg = 5;
    const mw = (DW - sg * (stg.length - 1)) / total, mxm = (m) => { let k = 0, acc = 0; for (const s of stg) { if (m < acc + s[1] || s === stg[stg.length - 1]) break; acc += s[1]; k++; } return X + m * mw + k * sg; };
    b.push(readout(X, Y3 + 28, "STAGE 3 / 3", "COOLDOWN", { size: 24 }), readout(X + 150, Y3 + 28, "REMAINING", "T-0:12", { size: 24, col: C.sky }), readout(X + 284, Y3 + 28, "RUNNING", "T+1:31", { size: 24 }),
      readout(X + 400, Y3 + 28, "PROGRESS · %", "88", { size: 24 }), readout(X + 486, Y3 + 28, "DRUM · °C", "56", { size: 24 }));
    b.push(tag(X + 150 + 12 + tw("T-0:12", 24) + 8, Y3 + 28 + 14 + 24 * 0.9, "EST", C.sky));
    const py = Y3 + 96;
    let m0 = 0;
    for (const [name, len, t] of stg) {
      b.push(lab(mxm(m0), py - 5, name, { size: 11 }), study(mxm(m0), py + 30, t));
      for (let m = m0; m < m0 + len; m++) b.push(m < done ? R(mxm(m), py, mw - 1, 16, C.tan) : R(mxm(m) + 0.5, py + 0.5, mw - 2, 15, "none", { stroke: C.sky, sw: 1 }));
      m0 += len;
    }
    b.push(study(X + DW, py + 30, "20:38", { a: "end", col: C.sky }), Ln(mxm(done) - 0.5, py - 3, mxm(done) - 0.5, py + 19, C.orange, 2));
    // drum temperature on the same minutes (fixed 20-70 °C)
    const dy0 = py + 38, dh = 40, dsy = lin(20, 70, dy0 + dh, dy0);
    const drum = (m) => m <= 10 ? 22 + 36 * (1 - Math.exp(-m / 4)) / (1 - Math.exp(-2.5)) : m <= 88 ? 58 + 8 * Math.pow((m - 10) / 78, 2.2) : 34 + 32 * Math.exp(-(m - 88) / 8);
    const dp = [], df = [];
    for (let m = 0; m <= total; m++) (m <= done ? dp : df).push([mxm(Math.min(m, total - 0.001)) + (m === total ? mw : 0), dsy(drum(m))]);
    df.unshift(dp[dp.length - 1]);
    b.push(Ln(X, dy0 + dh, X + DW, dy0 + dh, C.hair), poly(dp, C.tan, 1.5), poly(df, C.sky, 1.5, { dash: DASH }), axisY(dsy, [20, 70], X + DW + 2, { side: "right" }));
    b.push(lab(X + 70, dy0 + 34, "DRUM · °C", { size: 11 }));

    // ---- RD-15 queue: the next scheduled switchings, soonest first
    const QX = X + DW + 50, QW = XR - QX;
    b.push(sec(QX, Y3, QW, "NEXT", C.tan, { sub: "9 SWITCHINGS TO SUNRISE" }));
    [[21, "HEAT", "NIGHT SETBACK 19.0"], [22, "TARIFF", "PEAK ENDS"], [22.5, "GALLEY", "DISHWASHER START"], [25, "TARIFF", "CHEAP BEGINS"], [25, "BATTERY", "GRID CHARGE TO 80 %"], [25, "VEHICLE", "CHARGE START"],
      [29, "TARIFF", "CHEAP ENDS"], [30, "HEAT", "DAY 21.5"], [SUNRISE, "SUNRISE", "07:14"]]
      .forEach(([t, sys, what], i) => {
        const y = Y3 + 44 + i * 17;
        b.push(T(QX + 62, y, tminus(t), 15, C.sky, { a: "end" }), lab(QX + 78, y, sys), T(QX + 152, y, what, 15, C.sky, { w: 600 }), study(QX + QW, y, hm(t), { a: "end", size: 12 }));
      });

    // ---- AL-1 alert band: nothing wrong
    b.push(alertBand(X, 712, W, 38, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Operations timeline: lanes for sun, tariff, heat, crew, battery, appliances and routines on one 24-hour axis, the dryer enlarged, the event queue");
  },
});
