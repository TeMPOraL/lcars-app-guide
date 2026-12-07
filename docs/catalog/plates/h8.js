"use strict";
// H8 · Outside: the weather station on a portrait hallway display. The present on top, then a 48-hour meteogram around the NOW line.
PLATES.push({
  id: "h8", half: "home", level: 2, W: 800, H: 1280,
  title: "Outside",
  kicker: "Home · Level 2 subsystem · hallway display, portrait 800 × 1280",
  intro: "The weather station, read on the way out of the door: what it is like now, and what the next day brings, on one time axis with the last day. Shown on the evening after a front: pressure still falling, rain turning to sleet due before midnight, and frost by morning as an advisory.",
  patterns: {
    "PL-12": "Meteogram: temperature with dew point, precipitation, wind and pressure as lanes on one 48-hour axis, each on its own fixed scale.",
    "PL-2": "One orange NOW line through all lanes. Left of it is measured, tan and solid; right of it is forecast, sky and dashed.",
    "RD-18": "Wind direction is a barb in a north-up ring the size of the number beside it; the same barb, smaller, runs along the wind lane every three hours.",
    "RD-7": "Temperature and dew point share the top lane with the gap between them filled, so the place where they nearly meet is seen.",
    "AN-1": "Events are named on the data: the temperature minimum, the pressure minimum, the rain onset, the change to sleet, the strongest wind.",
    "AN-7": "Freezing point and standard pressure are thin reference lines in blue, named at one end.",
    "RD-1": "Six present values in one grid, all the same size, each with one line of context below it.",
    "AL-4": "Frost is an advisory: it names the value and the time, and asks for nothing yet.",
    "CL-1": "Gold is illumination only: the day band along the time axis, with sunrise and sunset written at its ends.",
    "CT-8": "Numbered navigation in the sidebar; the views of this screen are a second series, B1 to B3.",
  },
  rules: [
    ["T6", "One time axis for every lane: past left and tan, the NOW line orange, future right, sky and dashed. Causes line up with effects: the wind veers and the temperature drops where the pressure turns."],
    ["G1", "Scales are fixed: −10 to +15 °C, 0 to 5 mm/h, 0 to 20 m/s, and a 20 hPa pressure window. A 7 hPa fall looks like 7 hPa."],
    ["L9", "The wind glyph carries one direction, so it is the size of one number. Value and compass word sit outside it. In calm air the barb is replaced by a dim ring."],
    ["L2", "In portrait the present values and the alert band sit in the upper third, at eye height in a hallway; the lanes take the height below."],
    ["A3", "Frost in eight hours needs awareness, not action, so it is blue and the screen stays otherwise quiet."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, G, lab, study, val, frame, sec, tray, bug, alertBand, poly, fmt, lin, hm, tw, pts } = LC;
    const b = [];
    // ---------------------------------------------------------------- model: t in hours relative to NOW (20:26, 23 November, 52.4° N)
    const NOW = 20 + 26 / 60;
    const pchip = (xs, ys) => {                                                                       // monotone cubic: no overshoot, so a stated minimum is the minimum
      const n = xs.length, h = [], d = [], m = [];
      for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
      m[0] = d[0]; m[n - 1] = d[n - 2];
      for (let i = 1; i < n - 1; i++) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
      return (x) => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]; };
    };
    const cp = (a) => pchip(a.map((p) => p[0]), a.map((p) => p[1]));
    const at = (clock, day = 0) => clock - NOW + 24 * day;                                           // clock hour (day 0 = today) -> t
    const fT = cp([[-24, 4.2], [-20, 3.4], [at(6), 2.6], [-10, 4.4], [-7, 6.4], [at(15), 5.6], [-4, 3.6], [-2, 2.5], [0, 1.8], [at(23), 1.1], [5, 0.3], [at(4, 1), -1.6], [at(5, 1), -2.4], [at(7.25, 1), -1.9], [14, -0.2], [17, 1.4], [20, 0.6], [24, -0.4]]);
    const fD = cp([[-24, 3.0], [-20, 2.8], [at(6), 2.3], [-10, 3.2], [-7, 4.6], [at(15), 5.1], [-4, 2.6], [-2, 0.9], [0, -0.1], [at(23), 0.2], [5, -0.1], [at(4, 1), -2.1], [at(5, 1), -3.0], [at(7.25, 1), -3.2], [14, -3.4], [17, -3.6], [20, -3.4], [24, -3.6]]);
    const pPast = [1019.2, 1019, 1018.6, 1018.1, 1017.8, 1017.2, 1016.4, 1015.9, 1015.1, 1014.6, 1014.0, 1013.5, 1012.9, 1012.4, 1012.0];   // as on the overview
    const fP = cp([...pPast.map((v, i) => [-24 + i * 24 / 14, v]), [2, 1010.6], [4, 1008.4], [6, 1006.2], [at(4, 1), 1005.2], [9, 1005.8], [12, 1007.6], [16, 1009.6], [20, 1011.0], [24, 1011.9]]);
    const fV = cp([[-24, 2.2], [-18, 1.6], [-12, 2.8], [-8, 4.6], [at(15), 6.2], [-4, 4.4], [-2, 3.4], [0, 3.1], [3, 4.6], [6, 6.6], [at(4 + 40 / 60, 1), 8.0], [11, 7.4], [15, 6.0], [20, 4.8], [24, 4.2]]);
    const fG = cp([[-24, 4.0], [-18, 3.0], [-12, 5.2], [-8, 8.4], [at(15), 11.6], [-4, 8.6], [-2, 6.8], [0, 6.4], [3, 8.6], [6, 11.4], [at(4 + 40 / 60, 1), 13.6], [11, 12.4], [15, 10.2], [20, 8.4], [24, 7.4]]);
    const fDir = cp([[-24, 170], [-18, 180], [-12, 200], [-8, 222], [at(15), 246], [-4, 264], [0, 270], [4, 284], [7, 304], [9, 318], [14, 320], [20, 326], [24, 330]]);
    // precipitation by clock hour, mm/h: [day, hour, rate]
    const rain = [[0, 12, 0.6], [0, 13, 1.8], [0, 14, 3.4], [0, 15, 2.2], [0, 16, 0.4], [0, 23, 1.4], [1, 0, 2.4], [1, 1, 2.9], [1, 2, 2.6], [1, 3, 2.1], [1, 4, 1.0], [1, 5, 0.2]];
    // measured series carry sensor noise, pinned to the present reading; the forecast is smooth
    const r = LC.rng(808), noise = () => { const a = []; for (let i = 0; i < 150; i++) a.push(LC.gauss(r)); return a.map((v, i) => (v + (a[i - 1] ?? v) + (a[i + 1] ?? v)) / 3); };
    const past = (f, sd, lo = -1e9) => { const nz = noise(), a = []; for (let k = 0; k <= 144; k++) { const t = -24 + k / 6; a.push([t, Math.max(lo, f(t) + sd * nz[k] * Math.min(1, -t / 0.7))]); } return a; };
    const fut = (f) => { const a = []; for (let k = 0; k <= 96; k++) a.push([k / 4, f(k / 4)]); return a; };
    const mT = past(fT, 0.1), mD0 = past(fD, 0.1), mD = mD0.map(([t, v], i) => [t, Math.min(v, mT[i][1] - 0.15)]), mP = past(fP, 0.06), mV = past(fV, 0.28, 0.2), mG0 = past(fG, 0.55), mG = mG0.map(([t, v], i) => [t, Math.max(v, mV[i][1] + 0.8)]);
    const pT = fut(fT), pD = fut(fD), pP = fut(fP), pV = fut(fV), pG = fut(fG);
    const es = (t) => 6.112 * Math.exp(17.62 * t / (243.12 + t));
    const Tn = fT(0), Dn = fD(0), RH = 100 * es(Dn) / es(Tn), Vn = fV(0), Gn = fG(0), Pn = fP(0), dirN = fDir(0);
    const minOf = (a) => a.reduce((m, p) => p[1] < m[1] ? p : m), maxOf = (a) => a.reduce((m, p) => p[1] > m[1] ? p : m);
    const fine = (f) => { const a = []; for (let k = 0; k <= 1440; k++) a.push([k / 60, f(k / 60)]); return a; };                   // minute resolution for stated extremes
    const tMin = minOf(fine(fT)), pMin = minOf(fine(fP)), vMax = maxOf(fine(fV)), gMax = maxOf(fine(fG)), tMaxPast = maxOf(mT), gMaxPast = maxOf(mG);
    const sumRain = (d0) => rain.filter(([d, h]) => (at(h, d) < 0) === d0).reduce((s, x) => s + x[2], 0);
    const onset = rain.find(([d, h]) => at(h, d) > 0), tOn = at(onset[1], onset[0]);
    const sleet = rain.find(([d, h]) => at(h, d) > 0 && fT(at(h, d)) < 0.6), tSl = at(sleet[1], sleet[0]);   // wet snow mixes in below about +0.5 °C
    const neg = (v, d = 1) => (v < -0.04999 ? "−" : "") + fmt(Math.abs(v), d);
    const cd = (t) => `T-${Math.floor(t)}:${LC.pad2(Math.round((t % 1) * 60))}`;
    const compass = (deg) => ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(deg / 45) % 8];
    const trend = (now, before, unit, d = 1) => Math.abs(now - before) < 0.05 ? "STEADY" : `${now < before ? "FALLING" : "RISING"} ${fmt(Math.abs(now - before), d)} ${unit}`;

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 800, H: 1280,
      top: { col: C.tan, arm: 300, label: "OUTSIDE", items: [{ w: 150, col: C.blue, t: "HOME · 2 ABOARD" }, { w: 104, col: C.lilac, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 56, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 300, label: "STATION", items: [{ w: 110, col: C.tan, t: "52.4° N" }, { w: 180, col: C.lilac, t: "FORECAST RUN 18:00" }, { flex: 1, kind: "big", t: "" }, { w: 76, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { h: 92, col: C.tan, num: "01", name: "OVERVIEW" },
        { h: 92, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { h: 92, col: C.lilac, num: "03", name: "HEAT", st: "NOMINAL" },
        { h: 92, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { h: 92, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { h: 92, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { h: 92, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { h: 92, col: C.orange, num: "08", name: "OUTSIDE", st: "1.8 °C", cur: true },
        { flex: 1, col: C.tan, num: "B1", name: "48 HOURS", st: "SHOWN" },
        { flex: 1, col: C.lilac, num: "B2", name: "10 DAYS" },
        { flex: 1, col: C.steel, num: "B3", name: "RECORDS" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- wind barb (RD-18): staff points to where the wind comes from, half barb 2.5 m/s, full barb 5 m/s
    const barb = (x, y, deg, v, col, L = 20, sw = 1.5) => {
      const k = Math.round(v / 2.5);
      if (k === 0) return Ci(x, y, 3.5, "none", { stroke: C.dim, sw: 1.3 });                         // calm: no direction to show (G3)
      const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), px = Math.sin(a + Math.PI / 2), py = -Math.cos(a + Math.PI / 2), out = [];
      out.push(Ln(x, y, x + dx * L, y + dy * L, col, sw, { cap: "round" }), Ci(x, y, sw * 1.2, col));
      let s = L, full = Math.floor(k / 2), half = k % 2; const F = L * 0.45, step = L * 0.17;
      if (!full && half) s -= step;
      for (let i = 0; i < full; i++, s -= step) out.push(Ln(x + dx * s, y + dy * s, x + dx * (s + F * 0.35) + px * F, y + dy * (s + F * 0.35) + py * F, col, sw, { cap: "round" }));
      if (half) out.push(Ln(x + dx * s, y + dy * s, x + dx * (s + F * 0.18) + px * F * 0.5, y + dy * (s + F * 0.18) + py * F * 0.5, col, sw, { cap: "round" }));
      return out.join("");
    };

    // ---------------------------------------------------------------- the present: six values, one grid
    const cw = (W - 2 * 16) / 3, ry = [54, 142], S = 44;
    const cell = (i, j, label, value, u, st, o = {}) => {
      const x = X + i * (cw + 16), y = ry[j], tx = x + 12 + (o.glyph ? 54 : 0);
      b.push(R(x, y, 4, 16 + S + 14, o.tick ?? C.lilac), lab(x + 12, y + 11, label), val(tx, y + 14 + S * 0.9, value, S, C.tan, { u }), T(x + 12, y + 16 + S + 13, st, 11, o.stCol ?? C.dim, { w: 600 }));
      return [x, y];
    };
    cell(0, 0, "TEMPERATURE", neg(Tn), "°C", trend(Tn, mT[144 - 6][1], "K/H"));
    cell(1, 0, "DEW POINT", neg(Dn), "°C", `SPREAD ${fmt(Tn - Dn)} K`);
    cell(2, 0, "HUMIDITY", fmt(RH, 0), "%", "24 H " + fmt(Math.min(...mT.map((p, i) => 100 * es(mD[i][1]) / es(p[1]))), 0) + " TO " + fmt(Math.max(...mT.map((p, i) => 100 * es(mD[i][1]) / es(p[1]))), 0));
    const [wx, wy] = cell(0, 1, "WIND", fmt(Vn), "M/S", `FROM ${compass(dirN)} ${fmt(dirN, 0)}° · GUST ${fmt(Gn)}`, { glyph: true });
    const gx = wx + 37, gy = wy + 14 + S * 0.9 - 17, gr = 21;
    b.push(Ci(gx, gy, gr, "none", { stroke: C.dim, sw: 1 }));
    for (let k = 0; k < 8; k += 2) { const a = k * Math.PI / 4, r0 = gr - (k ? 4 : 6); b.push(Ln(gx + Math.sin(a) * r0, gy - Math.cos(a) * r0, gx + Math.sin(a) * gr, gy - Math.cos(a) * gr, k ? C.dim : C.lilac, k ? 1 : 2)); }
    b.push(barb(gx, gy, dirN, Vn, C.tan, gr - 3, 2));
    cell(1, 1, "PRESSURE", String(Math.round(Pn)), "HPA", trend(Pn, fP(-3), "HPA / 3 H"));
    cell(2, 1, "RAIN", "0.0", "MM/H", `LAST 24 H ${fmt(sumRain(true))} MM`);

    // ---------------------------------------------------------------- alert band (L2: at eye height, under the present)
    b.push(alertBand(X, 232, W, 42, "advisory", `FROST · MIN ${neg(tMin[1])} °C AT ${hm(NOW + tMin[0])} · ${cd(tMin[0])}`));

    // ---------------------------------------------------------------- PL-12 meteogram
    b.push(sec(X, 292, W, "METEOGRAM", C.tan, { sub: "48 H" }));
    const x0 = X + 34, x1 = X + W - 2, sx = lin(-24, 24, x0, x1), xn = sx(0);
    const lanes = { temp: [392, 258], rain: [686, 102], wind: [824, 204], pres: [1064, 144] }, yTop = 350, yBot = lanes.pres[0] + lanes.pres[1];
    // time axis: clock hours on top, day names at midnight, gold day band (illumination)
    for (let d = 0; d <= 2; d++) for (let h = 0; h < 24; h += 3) {
      const t = at(h, d - 1); if (t < -24 || t > 24) continue;
      const six = h % 6 === 0, x = sx(t);
      b.push(Ln(x, yTop - (six ? 6 : 3), x, yTop, C.dim, 1));
      if (six) b.push(study(x, yTop - 10, LC.pad2(h), { a: "middle" }), Ln(x, yTop + 20, x, yBot, h === 0 ? C.hair : C.faint, 1));
      if (h === 0) b.push(lab(x + 5, yTop - 25, d === 1 ? "MON 23.11" : "TUE 24.11", { size: 11 }));
    }
    b.push(Ln(x0, yTop, x1, yTop, C.dim, 1));
    [[at(7.2), at(15.633), "07:12", "15:38"], [at(7.233, 1), at(15.617, 1), "07:14", "15:37"]].forEach(([a, c, la, lc]) => {
      b.push(R(sx(a), yTop + 6, sx(c) - sx(a), 5, C.gold), R(sx(a), yTop + 20, sx(c) - sx(a), yBot - yTop - 20, C.gold, { op: 0.045 }));
      b.push(T(sx(a) - 5, yTop + 13, la, 11, C.gold, { a: "end", w: 600 }), T(sx(c) + 5, yTop + 13, lc, 11, C.gold, { w: 600 }));
    });
    // lane scaffold: label above, tray open to the right, y ticks in the gutter
    const lane = (key, label, v0, v1, ticks, o = {}) => {
      const [y, h] = lanes[key], top = y + (o.head ?? 0), sy = lin(v0, v1, y + h - 4, top + 4);
      b.push(lab(x0 - 6, y - 7, label), tray(x0 - 6, y, x1 - x0 + 6, h, { open: "r", r: 8, sw: 1.2, col: C.blue }));
      for (const v of ticks) b.push(study(x0 - 11, sy(v) + 4, o.fmt ? o.fmt(v) : String(v), { a: "end" }), Ln(x0 - 6, sy(v), x1, sy(v), C.faint, 1));
      return sy;
    };
    const mapL = (a, sy) => a.map(([t, v]) => [sx(t), sy(v)]);
    const band = (lo, hi, sy, col, op) => `<polygon points="${pts([...mapL(hi, sy), ...mapL(lo, sy).reverse()])}" fill="${col}" fill-opacity="${op}"/>`;
    const D = "5 4";
    const mark = (t, v, sy, col) => Ci(sx(t), sy(v), 3.2, "#000", { stroke: col, sw: 1.6 });

    // temperature and dew point
    let sy = lane("temp", "TEMPERATURE · DEW POINT · °C", -10, 15, [-10, -5, 0, 5, 10, 15], { fmt: (v) => neg(v, 0) });
    b.push(Ln(x0 - 6, sy(0), x1, sy(0), C.blue, 1, { op: 0.8 }), lab(x0 + 4, sy(0) + 14, "FREEZING", { size: 11, col: C.blue }));
    b.push(band(mD, mT, sy, C.tan, 0.16), band(pD, pT, sy, C.sky, 0.13));
    b.push(poly(mapL(mD, sy), C.tan, 1.1, { op: 0.75 }), poly(mapL(pD, sy), C.sky, 1.1, { dash: D, op: 0.75 }), poly(mapL(mT, sy), C.tan, 2), poly(mapL(pT, sy), C.sky, 2, { dash: D }));
    b.push(lab(x0 + 4, sy(mT[0][1]) - 8, "TEMPERATURE", { size: 11, col: C.tan }), lab(x0 + 4, sy(mD[0][1]) + 16, "DEW POINT", { size: 11, col: C.tan }));
    b.push(mark(tMaxPast[0], tMaxPast[1], sy, C.tan), study(sx(tMaxPast[0]), sy(tMaxPast[1]) - 9, `MAX ${fmt(tMaxPast[1])} · ${hm(NOW + tMaxPast[0])}`, { a: "middle" }));
    b.push(mark(tMin[0], tMin[1], sy, C.sky), T(sx(tMin[0]), sy(fD(tMin[0])) + 18, `MIN ${neg(tMin[1])} · ${hm(NOW + tMin[0])}`, 12, C.sky, { a: "middle" }));
    b.push(Ci(xn, sy(Tn), 3.5, C.tan), Ci(xn, sy(Dn), 2.5, C.tan));

    // precipitation
    sy = lane("rain", "PRECIPITATION · MM/H", 0, 5, [0, 2.5, 5]);
    b.push(T(xn - 8, lanes.rain[0] - 7, `LAST 24 H ${fmt(sumRain(true))} MM`, 11, C.tan, { a: "end", w: 600 }), T(xn + 8, lanes.rain[0] - 7, `NEXT 24 H ${fmt(sumRain(false))} MM`, 11, C.sky, { w: 600 }));
    for (const [d, h, v] of rain) {
      const t = at(h, d), xa = sx(t) + 1, w = sx(t + 1) - sx(t) - 2, y = sy(v), hgt = sy(0) - y;
      b.push(t < 0 ? R(xa, y, w, hgt, C.tan) : R(xa + 0.5, y, w - 1, hgt, LC.mix(C.sky, "#000000", 0.72), { stroke: C.sky, sw: 1.2, dash: "3 2" }));
    }
    b.push(T(sx(tOn), sy(4.1), `RAIN ${hm(NOW + tOn)} · ${cd(tOn)}`, 12, C.sky), bug(sx(tOn), sy(onset[2]) - 4, "down", 4, C.sky));
    b.push(T(sx(at(6, 1)) + 6, sy(1.6), `SLEET FROM ${hm(NOW + tSl)}`, 12, C.sky));

    // wind: barbs, mean speed, gust band
    sy = lane("wind", "WIND · M/S", 0, 20, [0, 5, 10, 15, 20], { head: 40 });
    const by = lanes.wind[0] + 26;
    for (let d = 0; d <= 2; d++) for (let h = 0; h < 24; h += 3) { const t = at(h, d - 1); if (t < -23.5 || t > 23.5) continue; const v = t < 0 ? mV[Math.round((t + 24) * 6)][1] : fV(t); b.push(barb(sx(t), by, fDir(t), v, t < 0 ? C.tan : C.sky, 17, 1.5)); }
    b.push(Ln(x0 - 6, lanes.wind[0] + 44, x1, lanes.wind[0] + 44, C.hair, 1));
    b.push(band(mV, mG, sy, C.tan, 0.16), band(pV, pG, sy, C.sky, 0.13));
    b.push(poly(mapL(mG, sy), C.tan, 1, { op: 0.6 }), poly(mapL(pG, sy), C.sky, 1, { dash: D, op: 0.6 }), poly(mapL(mV, sy), C.tan, 2), poly(mapL(pV, sy), C.sky, 2, { dash: D }));
    b.push(lab(x0 + 4, sy(mG[0][1]) - 11, "GUST", { size: 11, col: C.tan }), lab(x0 + 4, sy(mV[0][1]) + 16, "MEAN", { size: 11, col: C.tan }));
    b.push(mark(gMaxPast[0], gMaxPast[1], sy, C.tan), study(sx(gMaxPast[0]), sy(gMaxPast[1]) - 9, `GUST ${fmt(gMaxPast[1])} · ${hm(NOW + gMaxPast[0])}`, { a: "middle" }));
    b.push(mark(vMax[0], vMax[1], sy, C.sky), T(sx(vMax[0]), sy(vMax[1]) + 27, `MAX ${fmt(vMax[1])} ${compass(fDir(vMax[0]))} · ${hm(NOW + vMax[0])}`, 12, C.sky, { a: "middle" }));
    b.push(mark(gMax[0], gMax[1], sy, C.sky), T(sx(gMax[0]), sy(gMax[1]) - 9, `GUST ${fmt(gMax[1])}`, 12, C.sky, { a: "middle" }));
    b.push(Ci(xn, sy(Vn), 3.5, C.tan), Ci(xn, sy(Gn), 2.5, C.tan));

    // pressure, fixed 20 hPa window
    sy = lane("pres", "PRESSURE · HPA", 1003, 1023, [1003, 1008, 1013, 1018, 1023]);
    b.push(Ln(x0 - 6, sy(1013.25), x1, sy(1013.25), C.blue, 1, { op: 0.8 }), lab(x0 + 4, sy(1013.25) + 14, "STANDARD", { size: 11, col: C.blue }));
    b.push(poly(mapL(mP, sy), C.tan, 2), poly(mapL(pP, sy), C.sky, 2, { dash: D }));
    b.push(mark(pMin[0], pMin[1], sy, C.sky), T(sx(pMin[0] + 1.2), sy(pMin[1] + 4.4), `MIN ${Math.round(pMin[1])} · ${hm(NOW + pMin[0])}`, 12, C.sky, { a: "middle" }));
    b.push(Ci(xn, sy(Pn), 3.5, C.tan));

    // NOW line and relative hours
    b.push(Ln(xn, yTop - 4, xn, yBot + 6, C.orange, 2), T(xn, yTop - 25, "NOW", 12, C.orange, { a: "middle" }));
    [-24, -18, -12, -6, 6, 12, 18, 24].forEach((t) => b.push(study(sx(t), yBot + 17, (t > 0 ? "+" : "−") + Math.abs(t) + (Math.abs(t) === 24 ? " H" : ""), { a: t === -24 ? "start" : t === 24 ? "end" : "middle", col: t > 0 ? C.sky : C.dim })));
    return LC.svg(800, 1280, b.join(""), "Outside: present weather values, frost advisory, and a 48 hour meteogram of temperature, dew point, precipitation, wind and pressure around the NOW line");
  },
});
