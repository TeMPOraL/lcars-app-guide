"use strict";
// S4 · Solar-terrestrial: space weather from the Sun to the ground, with a geomagnetic storm in progress.
PLATES.push({
  id: "s4", half: "science", level: 2, W: 1280, H: 800,
  title: "Solar-terrestrial",
  kicker: "Science · Level 2 subsystem · observatory console 1280 × 800",
  intro: "The chain from a flare on the Sun to the sky over the station: X-rays, solar wind, the interplanetary field and the planetary index on one time axis, and the auroral oval those values imply. Shown nine hours after a coronal mass ejection arrived: a G3 storm, with the station exactly on the line from which aurora can be seen.",
  patterns: {
    "PL-1": "Five lanes on one 96-hour axis, in causal order from the Sun downwards, so the flare, the shock and the storm line up.",
    "PL-2": "One NOW line. Measured is tan and solid; model output is sky and dashed. Where nothing can be predicted, the lane stays empty and says so.",
    "RD-13": "Proton density and X-ray flux are on logarithmic scales with every decade ticked; the X-ray decades carry their flare-class letters.",
    "RD-6": "The interplanetary field's north-south component is a deviation lane about zero. Only the southward side is filled, because that is the side that drives a storm.",
    "AN-7": "The storm threshold Kp 5 is a reference line in blue across the index bars.",
    "AN-6": "A caliper measures flare to shock arrival, and the mean speed that follows from it.",
    "PL-7": "Polar plot centred on the geomagnetic pole, noon at the top: the oval for the present Kp, the day-night terminator in gold, the station in a reticle.",
    "RD-7": "View margin: oval edge, view line and station on one latitude scale, with the reach between edge and view line measured.",
    "AL-4": "One advisory: aurora may be visible. Nothing needs doing, so nothing is yellow, storm or not.",
    "AL-6": "The advisory's evidence is the reticle sitting on the view line, and the margin written beside it.",
  },
  rules: [
    ["T6", "One time axis for all lanes: past left and tan, NOW orange, future right and sky. The 51-hour wait between flare and storm is the picture."],
    ["F4", "Log scales look log: decades ticked and labelled, 0.1 to 100 per cm³ and flare classes A to X."],
    ["F5", "The oval and the view line are a model driven by Kp, so they are sky and dashed; the station is measured fact and tan."],
    ["G3", "The field's direction cannot be forecast, so that lane is empty right of NOW instead of showing a confident curve."],
    ["C2", "A G3 storm is the subject here, not an alarm: for this station it calls for no action, so the bars stay tan and only position against the Kp 5 line says storm."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, G, lab, study, val, frame, sec, tray, readout, bug, bracket, caliper, reticle, alertBand, pill, poly, fmt, lin, log, hm, tw, pts, mix } = LC;
    const b = [];
    // ---------------------------------------------------------------- model. t in hours relative to NOW = 23.11. 23:26 UT
    const NOW = 23 + 26 / 60, T_SHOCK = -9, T_FLARE = -60, T_SOUTH = -5;
    const ut = (t) => hm(NOW + t), day = (t) => 23 + Math.floor((NOW + t) / 24);
    const neg = (v, d = 0) => (v < 0 ? "−" : "") + fmt(Math.abs(v), d);
    const r = LC.rng(1859), ar = (rho) => { let v = 0; return () => (v = rho * v + Math.sqrt(1 - rho * rho) * LC.gauss(r)); };
    const N = 432, grid = Array.from({ length: N + 1 }, (_, k) => -72 + k / 6), calm = (t) => Math.min(1, -t / 0.5);   // noise fades into the present reading
    // solar wind speed, km/s
    const vPost = (t) => 600 + 62 * (1 - Math.exp(-(t + 9) / 1.2)) - 2.4 * (t + 9), vModel = (t) => t < T_SHOCK ? 372 + 46 * Math.exp(-(t + 72) / 22) + 9 * Math.sin(t / 5.3) : 640 + vPost(t) - vPost(0);
    const a1 = ar(0.8), mV = grid.map((t) => [t, vModel(t) + (t < T_SHOCK ? 5 : 11) * a1() * calm(t)]);
    const fV = LC.lin(0, 24, 640, 505), pV = Array.from({ length: 49 }, (_, k) => [k / 2, 505 + 135 * Math.exp(-(k / 2) / 14) - 135 * Math.exp(-24 / 14) * (k / 48)]);
    // proton density, per cm3
    const nModel = (t) => t < T_SHOCK ? 5.2 * Math.exp(0.25 * Math.sin(t / 7.1)) * (1 + 0.8 * Math.max(0, (t + 12) / 3)) : t < -5.2 ? 16 + 12 * Math.exp(-Math.pow((t + 8.2) / 0.7, 2)) + 2 * Math.sin(3 * t) : 8 + 9 * Math.exp(-(t + 5.2) / 0.5);
    const a2 = ar(0.7), mN = grid.map((t) => [t, nModel(t) * Math.exp((t < T_SHOCK ? 0.16 : t < -5.2 ? 0.08 : 0.07) * a2() * calm(t))]);
    const pN = Array.from({ length: 49 }, (_, k) => [k / 2, 4 + 4 * Math.exp(-(k / 2) / 9)]);
    // interplanetary field: Bz and total field Bt, nT
    const a3 = ar(0.9), a4 = ar(0.7), a5 = ar(0.9);
    const mB = grid.map((t) => { const q = a3(), s = a4(); return [t, t < T_SHOCK ? 2.2 * q : t < T_SOUTH ? Math.max(-15, Math.min(15, 8.5 * s)) : -18 - 3.5 * Math.sin(Math.PI * -t / 5.6) + 0.8 * q * calm(t)]; });
    const mBt = grid.map((t, i) => [t, Math.max(Math.abs(mB[i][1]) + 0.6, (t < T_SHOCK ? 5 : t < T_SOUTH ? 19 : 23.5) + 0.8 * a5())]);
    // X-ray flux 0.1-0.8 nm, W/m2: background plus flares [t0, peak, rise h, decay h]
    const flares = [[-66.2, 2.3e-6, 0.2, 0.5], [T_FLARE, 4.2e-5, 0.25, 1.6], [-47, 1.4e-6, 0.15, 0.4], [-38.5, 3.1e-6, 0.2, 0.7], [-27.3, 5e-7, 0.2, 0.5], [-15.1, 1.1e-6, 0.15, 0.4], [-4.2, 4.6e-6, 0.12, 0.35]];
    const xModel = (t) => 4e-7 * (1 + 0.3 * Math.sin(t / 9)) + flares.reduce((s, [t0, pk, ri, de]) => s + pk * (t < t0 ? Math.exp(4 * (t - t0) / ri) : Math.exp(-(t - t0) / de)), 0);
    const mX = Array.from({ length: 865 }, (_, k) => { const t = -72 + k / 12; return [t, xModel(t) * Math.exp(0.05 * LC.gauss(r))]; });
    const cls = (w) => { const d = Math.floor(Math.log10(w)), L = { "-8": "A", "-7": "B", "-6": "C", "-5": "M", "-4": "X" }[d]; return L + fmt(w / Math.pow(10, d), 1); };
    // planetary Kp, 3-hour UT bins. Bin 0 is the current one (21-24 UT).
    const kpPast = [1.33, 1, 2, 1.67, 1, 0.67, 1.33, 2, 2.33, 1.67, 1, 1.33, 2.67, 2, 1.33, 1, 1.67, 2.33, 2, 1.33, 2, 4, 6, 7], kpNow = 7, kpNext = [6, 5, 5, 4, 3, 3, 3, 3];
    const bin0 = 21 - NOW, gLevel = (k) => k >= 5 ? "G" + Math.min(5, Math.round(k) - 4) : "G0";
    const Vn = 640, Nn = nModel(0), Bn = -18, Xn = xModel(0);
    const AU = 1.496e8, transit = T_SHOCK - T_FLARE, vMean = AU / (transit * 3600), l1min = 1.5e6 / Vn / 60;
    // auroral oval for the present Kp: equatorward edge (66 - 2 Kp)° at midnight, visible on the horizon from 4° further south
    const STN = { lat: 48.0, mlt: 23.8 }, EDGE = 66 - 2 * kpNow, REACH = 4, VIEW = EDGE - REACH;
    const OFF = 4, eqR = (90 - EDGE) - OFF, poR = 27, poOff = 1;                                    // circles in colatitude, centres shifted towards midnight
    const edgeAt = (mlt, off, rad) => { const th = (mlt / 24) * 2 * Math.PI; return 90 - (off * Math.cos(th) + Math.sqrt(rad * rad - Math.pow(off * Math.sin(th), 2))); };   // latitude of an offset circle at an MLT
    const edgeStn = edgeAt(STN.mlt, OFF, eqR), viewStn = edgeAt(STN.mlt, OFF, eqR + REACH), margin = viewStn - STN.lat;
    // dipole tilt: magnetic latitude of the subsolar point (pole 80.7° N 72.7° W, solar declination −20.4° on 23 November)
    const rad = Math.PI / 180, decl = -20.4, sunLon = -15 * (NOW - 12), sinPsi = Math.sin(decl * rad) * Math.sin(80.7 * rad) + Math.cos(decl * rad) * Math.cos(80.7 * rad) * Math.cos((sunLon + 72.7) * rad), sunCol = 90 - Math.asin(sinPsi) / rad;

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "SOLAR-TERRESTRIAL", items: [{ w: 250, col: C.blue, t: "OBSERVATORY · MAG LAT 48.0° N" }, { w: 110, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "23:26 UT" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "SCIENCE", items: [{ w: 200, col: C.tan, t: "UPSTREAM MONITOR · L1" }, { w: 190, col: C.lilac, t: `L1 TO EARTH ${fmt(l1min, 0)} MIN` }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.lilac, num: "02", name: "SKY", st: "CLOUD 20 %" },
        { flex: 1, col: C.orange, num: "03", name: "SOLAR-TERR", st: "STORM G3", cur: true },
        { flex: 1, col: C.blue, num: "04", name: "MAGNETICS", st: "DISTURBED" },
        { flex: 1, col: C.steel, num: "05", name: "IONOSPHERE", st: "DISTURBED" },
        { flex: 1, col: C.lilac, num: "06", name: "COSMIC RAY", st: "−4.1 %" },
        { flex: 1, col: C.blue, num: "07", name: "SEISMIC", st: "QUIET" },
        { flex: 1, col: C.tan, num: "08", name: "TIMING", st: "LOCKED" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const cells = [
      ["PLANETARY KP", String(kpNow), null, "2 · 4 · 6 · 7 IN 12 H", C.dim],
      ["STORM LEVEL", gLevel(kpNow), null, "STRONG · SINCE 18:00 UT", C.dim],
      ["FIELD BZ", neg(Bn), "NT", `SOUTHWARD ${-T_SOUTH} H`, C.dim],
      ["SOLAR WIND", String(Vn), "KM/S", `SHOCK T+${-T_SHOCK}:00 · WAS 380`, C.dim],
      ["AURORA VIEW MARGIN", fmt(Math.abs(margin)), "° LAT", "STATION ON THE VIEW LINE", C.blue],
    ];
    const cw = (W - 4 * 16) / 5;
    cells.forEach(([l, v, u, st, sc], i) => b.push(readout(X + i * (cw + 16), 54, l, v, { u, size: 36, st, stCol: sc, tick: sc === C.blue ? C.blue : C.lilac })));

    // ---------------------------------------------------------------- PL-1 lanes
    const LW = 690, x0 = X + 40, x1 = X + LW, sx = lin(-72, 24, x0, x1), xn = sx(0);
    b.push(sec(X, 138, LW, "SUN TO EARTH", C.tan, { sub: "96 H · UT" }));
    const LH = 70, PITCH = 86, ly = (i) => 198 + i * PITCH, yTop = 180, yBot = ly(4) + LH;
    // time axis: UT hours on top, dates at midnight
    for (let t = Math.ceil((-72 + NOW) / 6) * 6 - NOW; t <= 24; t += 6) {
      const h = Math.round(NOW + t), hh = ((h % 24) + 24) % 24, x = sx(t);
      b.push(Ln(x, yTop - (hh ? 3 : 6), x, yTop, C.dim, 1), Ln(x, yTop + 4, x, yBot, hh ? C.faint : C.hair, 1));
      if (hh === 12) b.push(study(x, yTop - 7, "12", { a: "middle" }));
      if (hh === 0) b.push(lab(x + 4, yTop - 7, `${day(t + 0.01)}.11`, { size: 11 }));
    }
    b.push(Ln(x0, yTop, x1, yTop, C.dim, 1));
    const D = "5 4";
    const lane = (i, label, sy, ticks, now, o = {}) => {
      const y = ly(i);
      b.push(lab(x0 - 6, y - 5, label), tray(x0 - 6, y, x1 - x0 + 6, LH, { open: "r", r: 7, sw: 1.2, col: C.blue }));
      for (const [v, s] of ticks) b.push(study(x0 - 11, sy(v) + 4, s, { a: "end" }), o.band ? "" : Ln(x0 - 6, sy(v), x1, sy(v), C.faint, 1));
      if (now) b.push(T(xn - 7, y - 5, now, 13, C.tan, { a: "end" }));
    };
    const mapL = (a, sy) => a.map(([t, v]) => [sx(t), sy(v)]);
    const dot = (t, v, sy) => Ci(sx(t), sy(v), 3, C.tan);
    let y, sy;

    // 0 · X-ray flux, log, flare classes as the decade labels
    y = ly(0); sy = log(1e-8, 1e-3, y + LH - 5, y + 5);
    lane(0, "X-RAY FLUX · 0.1–0.8 NM · CLASS", sy, [], cls(Xn));
    ["A", "B", "C", "M", "X"].forEach((L, k) => b.push(study(x0 - 13, (sy(Math.pow(10, -8 + k)) + sy(Math.pow(10, -7 + k))) / 2 + 4, L, { a: "end", col: C.lilac }), Ln(x0 - 10, sy(Math.pow(10, -7 + k)), x1, sy(Math.pow(10, -7 + k)), k < 4 ? C.hair : "none", 1)));
    b.push(poly(mapL(mX, sy), C.tan, 1.5), dot(0, Xn, sy));
    const xPk = [T_FLARE, xModel(T_FLARE)];
    b.push(T(sx(T_FLARE) + 9, sy(xPk[1]) + 9, `FLARE ${cls(xPk[1])} · ${day(T_FLARE)}.11 ${ut(T_FLARE)}`, 12, C.tan));
    const yFl = sy(xPk[1]);
    b.push(T(xn + 8, sy(1.6e-5), "FLARE PROBABILITY 24 H", 11, C.sky, { w: 600 }), T(xn + 8, sy(1.6e-6), "M 25 % · X 5 %", 13, C.sky));

    // 1 · solar wind speed, fixed 250-900 km/s
    y = ly(1); sy = lin(250, 900, y + LH - 5, y + 5);
    lane(1, "SOLAR WIND SPEED · KM/S", sy, [[300, "300"], [500, "500"], [700, "700"], [900, "900"]], String(Vn));
    b.push(poly(mapL(mV, sy), C.tan, 1.6), poly(mapL(pV, sy), C.sky, 1.6, { dash: D }), dot(0, Vn, sy));
    b.push(T(sx(T_SHOCK) - 7, sy(570), `SHOCK ARRIVAL ${ut(T_SHOCK)}`, 12, C.tan, { a: "end" }));
    // the transit from flare to shock, drawn at the mean speed it implies
    b.push(caliper(sx(T_FLARE), sx(T_SHOCK), sy(vMean), `FLARE TO SHOCK ${transit} H · MEAN ${fmt(vMean, 0)} KM/S`, { col: C.tan, h: 5 }), Ln(sx(T_FLARE), yFl, sx(T_FLARE), ly(0) + LH, C.tan, 1, { dash: "2 3", op: 0.8 }), Ln(sx(T_FLARE), ly(1), sx(T_FLARE), sy(vMean) - 5, C.tan, 1, { dash: "2 3", op: 0.8 }));

    // 2 · proton density, log 0.1-100 per cm3
    y = ly(2); sy = log(0.1, 100, y + LH - 5, y + 5);
    lane(2, "PROTON DENSITY · CM⁻³", sy, [[0.1, "0.1"], [1, "1"], [10, "10"], [100, "100"]], fmt(Nn, 0));
    for (const d of [0.1, 1, 10]) for (let m = 2; m <= 9; m++) b.push(Ln(x0 - 6, sy(d * m), x0 - 2, sy(d * m), C.dim, 1));
    b.push(poly(mapL(mN, sy), C.tan, 1.6), poly(mapL(pN, sy), C.sky, 1.6, { dash: D }), dot(0, Nn, sy));
    const nPk = mN.reduce((m, p) => p[1] > m[1] ? p : m);
    b.push(T(sx(nPk[0]) - 8, sy(nPk[1]) + 8, `PEAK ${fmt(nPk[1], 0)}`, 12, C.tan, { a: "end" }));

    // 3 · interplanetary field Bz, deviation about zero, southward side filled
    y = ly(3); sy = lin(-30, 30, y + LH - 5, y + 5);
    lane(3, "FIELD BZ · NT · NORTH +", sy, [[-30, "−30"], [0, "0"], [30, "+30"]], neg(Bn));
    b.push(`<polygon points="${pts([[sx(-72), sy(0)], ...mapL(mB.map(([t, v]) => [t, Math.min(0, v)]), sy), [xn, sy(0)]])}" fill="${C.tan}" fill-opacity="0.38"/>`);
    b.push(poly(mapL(mBt, sy), C.dim, 1, { op: 0.8 }), poly(mapL(mBt.map(([t, v]) => [t, -v]), sy), C.dim, 1, { op: 0.8 }), Ln(x0 - 6, sy(0), xn, sy(0), C.dim, 1));
    b.push(poly(mapL(mB, sy), C.tan, 1.5), dot(0, Bn, sy));
    b.push(study(x0 + 4, sy(mBt[0][1]) - 6, "TOTAL FIELD"), T(sx(T_SHOCK) - 7, sy(-23), `SOUTH SINCE ${ut(T_SOUTH)} · ${-T_SOUTH} H`, 12, C.tan, { a: "end" }), bracket(sx(T_SOUTH), xn, y + LH - 4, { col: C.tan, h: 4 }));
    b.push(study(xn + 8, sy(0) + 4, "NO FORECAST"));

    // 4 · planetary Kp, 3-hour bars, storm threshold as a reference line
    y = ly(4); sy = lin(0, 9, y + LH - 5, y + 5);
    lane(4, "PLANETARY KP · 3 H", sy, [[0, "0"], [3, "3"], [6, "6"], [9, "9"]], String(kpNow));
    const kpBar = (ta, tb, k, meas) => {
      const xa = sx(ta) + 1, w = sx(tb) - sx(ta) - 2, out = [];
      if (!meas) return R(xa + 0.5, sy(k), w - 1, sy(0) - sy(k), mix(C.sky, "#000000", 0.72), { stroke: C.sky, sw: 1.2, dash: "3 2" });
      for (let u = 0; u < k; u++) { const top = Math.min(u + 1, k); out.push(R(xa, sy(top) + 0.5, w, sy(u) - sy(top) - 1, C.tan)); }
      return out.join("");
    };
    kpPast.forEach((k, i) => { const ta = bin0 - 3 * (kpPast.length - i); b.push(kpBar(Math.max(ta, -72), ta + 3, k, true)); if (k >= 4) b.push(T((sx(ta) + sx(ta + 3)) / 2, sy(k) - 4, String(k), 11, C.tan, { a: "middle", w: 600 })); });
    b.push(kpBar(bin0, 0, kpNow, true), kpBar(0, bin0 + 3, kpNow, false));
    kpNext.forEach((k, i) => { const ta = bin0 + 3 * (i + 1); b.push(kpBar(ta, Math.min(ta + 3, 24), k, false)); if (i === 0 || k !== kpNext[i - 1]) b.push(T(sx(ta) + 3, sy(k) - 4, String(k), 11, C.sky, { w: 600 })); });
    b.push(Ln(x0 - 6, sy(5), x1, sy(5), C.blue, 1.2), lab(x0 + 4, sy(5) - 5, "STORM · KP 5", { size: 11, col: C.blue }));

    // shock front through every lane; NOW line; relative hours
    b.push(Ln(sx(T_SHOCK), ly(1), sx(T_SHOCK), yBot, C.tan, 1, { dash: "2 3", op: 0.8 }));
    b.push(Ln(xn, yTop - 4, xn, yBot + 5, C.orange, 2), T(xn - 5, yTop - 7, "NOW", 12, C.orange, { a: "end" }));
    [-72, -48, -24, 24].forEach((t) => b.push(study(sx(t), yBot + 17, (t > 0 ? "+" : "−") + Math.abs(t) + " H", { a: t === -72 ? "start" : t === 24 ? "end" : "middle", col: t > 0 ? C.sky : C.dim })));

    // ---------------------------------------------------------------- PL-7 polar plot: geomagnetic pole at the centre, noon at the top
    const RX = X + 730, RW = W - 730, cx = RX + RW / 2, cy = 338, RR = 152, RIM = 45, k = RR / RIM;
    b.push(sec(RX, 138, RW, "AURORAL OVAL", C.blue, { sub: `KP ${kpNow} · MAG LAT · MLT` }));
    const pos = (lat, mlt) => { const a = (mlt - 12) / 24 * 2 * Math.PI, q = (90 - lat) * k; return [cx - q * Math.sin(a), cy - q * Math.cos(a)]; };
    const halo = (x, yy, s, col, a = "start", size = 11) => `<text x="${LC.n(x)}" y="${LC.n(yy)}" font-size="${size}" fill="${col}" font-weight="600" letter-spacing="0.4" text-anchor="${a}" stroke="#000" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${LC.esc(s)}</text>`;
    const g = [];
    for (const la of [50, 60, 70, 80]) g.push(Ci(cx, cy, (90 - la) * k, "none", { stroke: C.blue, sw: 1, op: 0.55 }));
    for (let m = 0; m < 24; m += 6) { const [xa, ya] = pos(88, m), [xb, yb] = pos(RIM, m); g.push(Ln(xa, ya, xb, yb, C.blue, 1, { op: 0.3 })); }
    // oval (model for the present Kp): sky, dashed edge; thicker on the night side because the two circles are offset differently
    g.push(`<path d="M${cx - eqR * k} ${cy + OFF * k} a${eqR * k} ${eqR * k} 0 1 0 ${2 * eqR * k} 0 a${eqR * k} ${eqR * k} 0 1 0 ${-2 * eqR * k} 0 Z M${cx - poR * k} ${cy + poOff * k} a${poR * k} ${poR * k} 0 1 0 ${2 * poR * k} 0 a${poR * k} ${poR * k} 0 1 0 ${-2 * poR * k} 0 Z" fill="${C.sky}" fill-opacity="0.26" fill-rule="evenodd"/>`);
    g.push(Ci(cx, cy + OFF * k, eqR * k, "none", { stroke: C.sky, sw: 1.6, dash: D }), Ci(cx, cy + poOff * k, poR * k, "none", { stroke: C.sky, sw: 1, dash: "2 3", op: 0.8 }));
    g.push(Ci(cx, cy + OFF * k, (eqR + REACH) * k, "none", { stroke: C.sky, sw: 1.2, dash: "2 4" }));
    // terminator (gold): 90° from the subsolar point
    const term = []; for (let ph = -89; ph <= 89; ph += 2) { const c = Math.atan(-Math.cos(sunCol * rad) / (Math.sin(sunCol * rad) * Math.cos(ph * rad))) / rad; if (c > 0 && c <= RIM + 4) term.push(pos(90 - c, 12 + ph / 15)); }
    g.push(poly(term, C.gold, 1.6));
    b.push(`<defs><clipPath id="s4p"><circle cx="${cx}" cy="${cy}" r="${RR}"/></clipPath></defs>`, G(g.join(""), { clip: "s4p" }), Ci(cx, cy, RR, "none", { stroke: C.blue, sw: 1.5 }));
    b.push(Ci(cx, cy, 2, C.blue));
    for (const la of [50, 60, 70, 80]) { const [px, py] = pos(la, 9); b.push(halo(px, py + 4, `${la}°`, C.blue, "middle")); }
    [[12, 0, -8, "middle"], [18, -7, 4, "end"], [0, 0, 16, "middle"], [6, 7, 4, "start"]].forEach(([m, dx, dy, a]) => { const [px, py] = pos(RIM, m); b.push(study(px + dx, py + dy, LC.pad2(m), { a })); });
    b.push(Ci(cx + 22, cy - RR - 12, 4, C.gold), T(cx + 30, cy - RR - 8, "SUN", 11, C.gold, { w: 600 }));
    { const [px, py] = term[Math.floor(term.length * 0.8)]; b.push(halo(px - 2, py - 7, "TERMINATOR", C.gold, "middle")); }
    { const [px, py] = pos(edgeAt(3, OFF, eqR) + 5, 3); b.push(halo(px, py + 4, "OVAL", C.sky, "middle", 12)); }
    { const [px, py] = pos(edgeAt(19.6, OFF, eqR + REACH), 19.6); b.push(Ln(px, py, px - 16, py + 22, C.sky, 1), T(px - 18, py + 34, "VIEW LINE", 11, C.sky, { a: "end", w: 600 })); }
    // station, in a reticle; the reach from oval edge to station measured along its meridian
    const [sxp, syp] = pos(STN.lat, STN.mlt), [exp_, eyp] = pos(edgeStn, STN.mlt);
    b.push(Ln(exp_ + 13, eyp, exp_ + 13, syp, C.sky, 1.3), Ln(exp_ + 9, eyp, exp_ + 17, eyp, C.sky, 1.3), Ln(exp_ + 9, syp, exp_ + 17, syp, C.sky, 1.3), T(exp_ + 21, (eyp + syp) / 2 + 4, `${fmt(edgeStn - STN.lat)}°`, 11, C.sky, { w: 600 }));
    b.push(Ci(sxp, syp, 3.5, C.tan), reticle(sxp - 9, syp - 9, 18, 18, { len: 5 }), T(sxp - 15, syp + 22, `STATION ${fmt(STN.lat)}° N`, 12, C.tan, { a: "end" }));

    // ---------------------------------------------------------------- RD-7 view margin on the station's meridian
    const my = 536, mx0 = RX + 6, mx1 = RX + RW - 6, ms = lin(44, 60, mx0, mx1), ax = my + 48;
    b.push(lab(RX, my, "STATION MERIDIAN · MAG LAT °"), T(RX + RW, my + 2, `MARGIN ${fmt(Math.abs(margin))}°`, 16, C.tan, { a: "end" }));
    b.push(Ln(mx0, ax, mx1, ax, C.dim, 1));
    for (let la = 44; la <= 60; la++) b.push(Ln(ms(la), ax, ms(la), ax + (la % 2 ? 3 : 6), C.dim, 1), (la + 2) % 4 ? "" : study(ms(la), ax + 19, String(la), { a: "middle" }));
    b.push(R(ms(edgeStn), ax - 5, mx1 - ms(edgeStn), 5, C.sky, { op: 0.3 }), study(mx1, ax - 9, "OVAL", { a: "end", col: C.sky }));
    b.push(caliper(ms(viewStn), ms(edgeStn), ax - 2.5, "", { col: C.sky, h: 5 }));
    b.push(bug(ms(edgeStn), ax - 8, "down", 5, C.sky), T(ms(edgeStn) + 9, ax - 14, `EDGE ${fmt(edgeStn)}`, 12, C.sky), T((ms(viewStn) + ms(edgeStn)) / 2, ax - 14, `${fmt(REACH)}°`, 11, C.sky, { a: "middle", w: 600 }));
    b.push(bug(ms(viewStn), ax - 8, "down", 5, C.sky), T(ms(viewStn) - 9, ax - 14, `VIEW LINE ${fmt(viewStn)}`, 12, C.sky, { a: "end" }));
    b.push(bug(ms(STN.lat), ax + 8, "up", 6, C.tan), T(ms(STN.lat) + 10, ax + 36, `STATION ${fmt(STN.lat)}`, 12, C.tan, { a: "end" }));

    // ---------------------------------------------------------------- alert band and options
    b.push(alertBand(X, 646, W, 44, "advisory", "AURORA MAY BE VISIBLE LOW ON NORTHERN HORIZON TONIGHT · SKY DARK FROM 17:30 · CLOUD 20 %"));
    const py = 704, ph = 32;
    b.push(lab(X, py + 21, "SPAN"));
    [["B1", "96 H", "on"], ["B2", "27 D", "idle"], ["B3", "11 Y", "idle"]].forEach(([nu, l, st], i) => b.push(pill(X + 44 + i * 116, py, 108, ph, C.tan, l, { num: nu, state: st, ink: st === "idle" ? C.tan : "#000" })));
    b.push(lab(RX, py + 21, "POLE"));
    [["B4", "NORTH", "on"], ["B5", "SOUTH", "idle"]].forEach(([nu, l, st], i) => b.push(pill(RX + 44 + i * 126, py, 118, ph, C.blue, l, { num: nu, state: st, ink: st === "idle" ? C.blue : "#000" })));
    return LC.svg(1280, 800, b.join(""), "Solar-terrestrial: X-ray flux, solar wind speed and density, interplanetary field and Kp on one time axis with a geomagnetic storm in progress; polar plot of the auroral oval with the station on the view line");
  },
});
