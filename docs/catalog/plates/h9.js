"use strict";
// H9 · Water: Level 2, on the hinge frame (FR-2). A 28-day hour-by-day field of water drawn, with its marginals.
PLATES.push({
  id: "h9", half: "home", level: 2, W: 1280, H: 800,
  title: "Water",
  kicker: "Home · Level 2 subsystem · wall panel 1280 × 800 · hinge frame",
  intro: "Four weeks of water use on one screen, read against today. The upper panel holds what is always wanted; the lower one is for study. Shown with nothing wrong: the three nights of a running cistern earlier in the month are history, visible in the field.",
  patterns: {
    "FR-2": "Hinge frame: a shallow upper panel for the present values and the one control, a main panel for the record.",
    "PL-9": "Field: half-hours across, days down, brightness is litres per hour on a fixed 0 to 120 scale. Today's row stops at NOW.",
    "CL-2": "The sequential ramp carries the field; its key sits in the section head, because it is the field's axis.",
    "PL-10": "Today's flow is drawn under the field on the same hour axis, so each draw sits below its own column.",
    "PL-2": "The NOW line crosses today's lane and today's row only; the rest of the field is already past.",
    "RD-10": "Daily totals as one bar per row beside the field, and night minimum flow as 28 bars on one scale.",
    "RD-4": "Supply pressure as a marker over its normal band.",
    "RD-12": "Softener salt as a level column with the refill mark.",
    "RD-11": "Leak points as a dot row: dry is dark, so a wet one would be the only lit dot.",
    "CT-5": "SHUT MAIN is a pill and would arm before it acts; the valve's actual state is drawn beside it, solid for open.",
    "AN-1": "The away days, the running cistern and today's large draws are named where they are.",
  },
  rules: [
    ["F3", "The field is never alone: totals per day to its right, today's flow beneath it. Numbers are read from those, patterns from the field."],
    ["G1", "Fixed scales throughout: 0 to 120 L/h, 0 to 400 L per day, 0 to 10 L/min. A quiet week looks quiet."],
    ["G5", "Night minimum flow is the derived number that finds leaks: in a sound house it is zero, so anything above the baseline is a finding."],
    ["T6", "Half-hours after 20:26 today have not happened, so they are not drawn as zero; they are not drawn."],
    ["K7", "One thing on this screen can be pressed and it is the only pill on it."],
  ],
  render() {
    const { C, T, R, Ln, P, Ci, lab, study, val, frame, sec, readout, seg, segV, bug, bracket, alertBand, field, ramp, fmt, pad2, lin, sym, pill, dot, tw, poly } = LC;
    const b = [], W = 1280, rnd = LC.rng(11);

    // ---- model: 28 days x 48 half-hours of litres. Day 27 is today (Monday 23 November); built from the event list below.
    const NOW = 20 + 26 / 60, D = 28, B = 48;
    const today = [ // hour, minutes long, litres, use
      [6.75, 0.75, 4.5, "WC"], [6.83, 5, 38, "SHOWER"], [7.33, 6, 44, "SHOWER"], [7.5, 1, 4, "GALLEY"], [7.83, 0.75, 4.5, "WC"], [10.08, 0.5, 3, "OTHER"],
      [12.25, 0.75, 4.5, "WC"], [12.67, 1.5, 6, "GALLEY"], [15.67, 0.75, 4.5, "WC"], [16.17, 3, 22, "LAUNDRY"], [16.58, 3, 21, "LAUNDRY"], [16.92, 3, 21, "LAUNDRY"],
      [17.67, 1, 5, "OTHER"], [18.08, 0.75, 4.5, "WC"], [18.67, 3, 12, "GALLEY"], [19.17, 2, 9, "GALLEY"], [20.17, 0.75, 4.5, "WC"],
    ];
    const day = [];
    for (let d = 0; d < D; d++) {
      const dow = (((d - 27) % 7) + 7) % 7, we = dow >= 5, away = d >= 11 && d <= 13, row = new Array(B).fill(0);
      if (d === 27) { for (const [h, , l] of today) row[Math.floor(h * 2)] += l; for (let k = Math.floor(NOW * 2) + 1; k < B; k++) row[k] = null; day.push(row); continue; }
      if (!away) {
        const s0 = we ? 17 : 13;
        row[s0] += 30 + rnd() * 14; row[s0 + 1] += 34 + rnd() * 16; if (rnd() < 0.4) row[s0 + 2] += 20 + rnd() * 10;
        for (let k = we ? 16 : 13; k <= 44; k++) if (rnd() < 0.2) row[k] += 4.5;
        for (const k of [25, 37, 38]) row[k] += 4 + rnd() * 9;
        if (dow === 0 || dow === 4) { row[32] += 34; row[33] += 30; }
        if (rnd() < 0.85) row[45] += 12;
      }
      day.push(row);
    }
    for (let d = 17; d <= 20; d++) for (let k = 0; k < B; k++) { if ((d === 17 && k < 30) || (d === 20 && k >= 18)) continue; day[d][k] += 12; }   // running cistern: 0.4 L/min
    const total = day.map((r) => r.reduce((s, v) => s + (v || 0), 0));
    const nightMin = day.map((r) => Math.min(...r.slice(2, 10)) / 30);
    const past = total.slice(0, 27).filter((_, d) => !(d >= 11 && d <= 13)), mean = past.reduce((s, v) => s + v, 0) / past.length;
    const sorted = [...past].sort((x, y) => x - y), lo = sorted[2], hi = sorted[sorted.length - 3];
    const date = (d) => { const t = new Date(Date.UTC(2026, 10, 23 - (27 - d))); return `${pad2(t.getUTCDate())}.${pad2(t.getUTCMonth() + 1)}`; };
    const use = {}; for (const [, , l, u] of today) use[u] = (use[u] || 0) + l;

    // ---- FR-2 hinge frame: upper panel, then the main panel
    const up = frame({ W, H: 150, bottom: { h: 16, eh: 60, arm: 330, col: C.tan, items: [{ w: 150, col: C.lilac }, { flex: 1, col: C.blue }, { w: 60, kind: "cap", col: C.tan }] },
      side: [{ flex: 1, col: C.tan, num: "05", name: "WATER", st: "NOMINAL" }] });
    b.push(up.svg, R(0, 0, 40, 40, "#000"), P("M0 85 L0 40 A40 40 0 0 1 40 0 L112 0 L112 85 Z", { fill: C.tan }));
    b.push(T(103, 77, "WATER", 16, "#000", { a: "end" }), T(103, 60, "05", 11, "#000", { a: "end", w: 600 }));
    const lowY = 158, f = frame({
      y: lowY, W, H: 800 - lowY,
      top: { h: 30, eh: 76, arm: 330, col: C.lilac, label: "SUPPLY RECORD", items: [{ w: 170, col: C.blue, t: `${date(0)} – ${date(27)}` }, { w: 110, col: C.tan, t: "28 DAYS" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "METER · 1 PULSE / 0.5 L" }, { w: 150, col: C.lilac, t: "DATA AGE 4 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [["01", "OVERVIEW", "", C.lilac], ["02", "POWER", "ON BATTERY", C.tan], ["03", "HEAT", "NOMINAL", C.lilac], ["04", "AIR", "NOMINAL", C.blue], ["05", "WATER", "NOMINAL", C.orange], ["06", "ACCESS", "HOME", C.lilac], ["07", "LINK", "40 / 41", C.blue], ["08", "OUTSIDE", "1.8 °C", C.tan]]
        .map(([num, name, st, col]) => ({ flex: 1, col, num, name, st, cur: num === "05" })),
    });
    b.push(f.svg);
    const X = f.inner.x, IW = f.inner.w;

    // ---- upper panel: the present, and the one control
    b.push(readout(X, 24, "FLOW", "0.0", { u: "L/MIN", size: 44 }));
    b.push(readout(X + 190, 24, "TODAY", String(Math.round(total[27])), { u: "L", size: 44 }));
    const tx = X + 360, tsc = lin(0, 400, tx, tx + 250);
    b.push(lab(tx, 35, "TODAY AGAINST 28 DAYS · L"), R(tx, 52, 250, 2, C.off), R(tsc(lo), 46, tsc(hi) - tsc(lo), 14, C.hair), R(tsc(mean) - 0.75, 43, 1.5, 20, C.blue), R(tsc(total[27]) - 2, 41, 4, 24, C.tan));
    b.push(study(tsc(mean), 78, `MEAN ${Math.round(mean)}`, { a: "middle", col: C.blue }), study(tx, 78, "0"), study(tx + 250, 78, "400", { a: "end" }));
    b.push(readout(X + 650, 24, "HOT TANK", "52", { u: "°C", size: 44 }));
    b.push(lab(X + 800, 35, "MAIN VALVE"), sym.valve(X + 816, 62, 13, true), Ln(X + 790, 62, X + 803, 62, C.tan, 2), Ln(X + 829, 62, X + 842, 62, C.tan, 2), T(X + 854, 71, "OPEN", 26, C.tan));
    b.push(pill(X + 950, 34, 170, 58, C.lilac, "SHUT MAIN", { size: 20 }));

    // ---- PL-9 field: half-hours across, days down
    const FX = X + 70, FY = lowY + 84, FW = 552, FH = 336, cw = FW / B, rh = FH / D, hx = (h) => FX + FW * h / 24;
    b.push(sec(X, lowY + 46, 750, "DRAW BY HOUR", C.lilac, { sub: "L/H", from: 0.9 }));
    const kx = X + 520;
    for (let i = 0; i < 40; i++) b.push(R(kx + i * 3, lowY + 51, 3.2, 8, ramp((i + 0.5) / 40)));
    b.push(study(kx - 6, lowY + 60, "0", { a: "end" }), study(kx + 126, lowY + 60, "120"));
    b.push(field(FX, FY, FW, FH, B, D, (i, j) => { const v = day[j][i]; return v == null ? 0 : Math.min(1, v * 2 / 120); }));
    for (let k = Math.floor(NOW * 2) + 1; k < B; k++) b.push(R(FX + k * cw + 1, FY + 27 * rh + rh / 2 - 0.5, cw - 2, 1, C.hair));
    for (let d = 0; d < D; d++) {
      const dow = (((d - 27) % 7) + 7) % 7, yy = FY + d * rh;
      if (dow === 0 || d === 27) b.push(T(FX - 8, yy + rh - 2, d === 27 ? "TODAY" : "MON " + date(d), 11, d === 27 ? C.orange : C.dim, { a: "end", w: 600 }));
      b.push(R(FX + FW + 10, yy + 1.5, Math.min(1, total[d] / 400) * 80, rh - 3, d === 27 ? C.orange : C.tan, { op: d === 27 ? 1 : 0.75 }));
    }
    b.push(lab(FX + FW + 10, FY - 8, "DAY · L"), Ln(FX + FW + 10 + mean / 400 * 80, FY, FX + FW + 10 + mean / 400 * 80, FY + FH, C.blue, 1, { dash: "2 3" }));
    b.push(study(FX + FW + 10, FY + FH + 13, "0"), study(FX + FW + 90, FY + FH + 13, "400", { a: "end" }));
    for (const h of [0, 6, 12, 18, 24]) b.push(study(hx(h), FY + FH + 13, pad2(h), { a: "middle" }), Ln(hx(h), FY + FH, hx(h), FY + FH + 3, C.dim));
    // in-place labels on the field
    const tagOn = (x, y, s, col = C.tan) => b.push(R(x - 3, y - 11, tw(s, 11, 600) + 6, 14, "#000", { op: 0.8 }), T(x, y, s, 11, col, { w: 600 }));
    tagOn(hx(9.5), FY + 12.5 * rh + 4, `AWAY ${date(11)}–${date(13)}`, C.lilac);
    tagOn(hx(8.6), FY + 17.5 * rh + 4, "CISTERN RUNNING 24 L/H");
    b.push(bracket(hx(6.5), hx(8), FY - 4, { dir: "up", h: 4, col: C.lilac }), study(hx(7.25), FY - 9, "SHOWERS", { a: "middle", col: C.lilac }));

    // ---- PL-10 today's flow on the same hour axis
    const LY = FY + FH + 24, LH = 60, fy = lin(0, 10, LY + LH, LY);
    b.push(lab(X, LY + 10, "TODAY"), study(X, LY + 24, "L/MIN"), Ln(FX, LY + LH, FX + FW, LY + LH, C.hair), study(FX - 8, LY + 9, "10", { a: "end" }), study(FX - 8, LY + LH + 2, "0", { a: "end" }));
    for (const [h, min, l] of today) b.push(R(hx(h), fy(l / min), Math.max(1.5, FW * min / 1440), LY + LH - fy(l / min), C.tan));
    b.push(study(hx(8.3), LY + 16, `SHOWERS ${use.SHOWER} L`, { col: C.tan }), study(hx(15.9), LY + 16, `LAUNDRY ${use.LAUNDRY} L`, { col: C.tan, a: "end" }));
    b.push(Ln(hx(NOW), FY + 27 * rh - 2, hx(NOW), LY + LH + 3, C.orange, 1.5), T(hx(NOW) + 5, LY + 10, "NOW", 11, C.orange, { w: 600 }));
    b.push(Ln(hx(22.5), LY + LH - 22, hx(22.5), LY + LH, C.sky, 1.5, { dash: "3 3" }), T(hx(22.5), LY + LH - 26, "DISHWASHER", 11, C.sky, { a: "middle", w: 600 }));

    // ---- right column
    const RX = X + 770, RW = IW - 770;
    b.push(sec(RX, lowY + 46, RW, "TODAY BY USE", C.tan, { sub: "L" }));
    Object.entries(use).sort((p, q) => q[1] - p[1]).forEach(([u, l], i) => {
      const y = lowY + 80 + i * 22;
      b.push(lab(RX, y + 10, u), seg(RX + 76, y, RW - 76 - 50, 11, l / 100, { n: 20 }), T(RX + RW, y + 11, fmt(l, l % 1 ? 1 : 0), 16, C.tan, { a: "end" }));
    });
    b.push(Ln(RX + 76, lowY + 192, RX + RW, lowY + 192, C.hair), lab(RX, lowY + 208, "TOTAL"), T(RX + RW, lowY + 209, String(Math.round(total[27])), 18, C.tan, { a: "end" }), study(RX + 76, lowY + 208, "0–100 PER ROW"));

    const NY = lowY + 232;
    b.push(sec(RX, NY, RW, "NIGHT MINIMUM", C.lilac, { sub: "L/MIN · 01–05 H" }));
    const nw = RW / D, ny = lin(0, 0.6, NY + 78, NY + 34);
    b.push(Ln(RX, NY + 78, RX + RW, NY + 78, C.hair));
    nightMin.forEach((v, d) => { if (v > 0.01) b.push(R(RX + d * nw + 1, ny(v), nw - 2, NY + 78 - ny(v), C.tan)); else b.push(R(RX + d * nw + 1, NY + 76, nw - 2, 2, C.off)); });
    b.push(T(RX + 17 * nw - 6, ny(0.4) + 10, "0.40", 16, C.tan, { a: "end" }), study(RX + 21 * nw + 6, NY + 60, `FIXED ${date(20)}`), study(RX, NY + 92, date(0)), study(RX + RW, NY + 92, date(27), { a: "end" }));

    const SY = NY + 112;
    b.push(sec(RX, SY, RW, "SUPPLY", C.blue));
    const ps = lin(1, 6, RX, RX + 140);
    b.push(lab(RX, SY + 44, "PRESSURE · BAR"), R(RX, SY + 60, 140, 2, C.off), R(ps(2.5), SY + 54, ps(4.5) - ps(2.5), 14, C.hair), R(ps(3.4) - 2, SY + 49, 4, 24, C.tan), T(RX + 152, SY + 68, "3.4", 22, C.tan));
    for (const p of [1, 2.5, 4.5, 6]) b.push(study(ps(p), SY + 86, String(p), { a: "middle" }));
    b.push(readout(RX + 200, SY + 34, "INLET", "9.6", { u: "°C", size: 24 }));
    b.push(lab(RX + 286, SY + 45, "SALT · %"), segV(RX + 286, SY + 52, 14, 56, 0.64, { n: 10, ticks: [{ p: 0.2, col: C.blue, label: "REFILL" }] }), T(RX + 309, SY + 74, "64", 22, C.tan));

    const LYY = SY + 128;
    b.push(sec(RX, LYY, RW, "LEAK POINTS", C.steel, { sub: "6 / 6 DRY" }));
    ["GALLEY", "BATH", "WC", "LAUNDRY", "PLANT", "GARDEN TAP"].forEach((nm, i) => { const x = RX + (i % 3) * (RW / 3), y = LYY + 44 + Math.floor(i / 3) * 22; b.push(dot(x + 6, y - 4, 5, "off"), lab(x + 18, y, nm)); });

    b.push(alertBand(X, 800 - 30 - 12 - 40, IW, 40, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(W, 800, b.join(""), "Water: present values and main valve above; 28-day hour-by-day field of water drawn with daily totals and today's flow; use breakdown, night minimum flow, supply, leak points");
  },
});
