"use strict";
// S2 · Spectrum: one star's light spread by wavelength, its lines identified, its class and velocity read off them.
PLATES.push({
  id: "s2", half: "science", level: 3, W: 1280, H: 800,
  title: "Spectrum · stellar classification",
  kicker: "Science · Level 3 instrument · 1280 × 800",
  intro: "The visible spectrum of the solar twin 18 Scorpii. The continuum gives the temperature, the absorption lines give the class, and their common shift from the rest wavelengths gives the velocity along the line of sight.",
  patterns: {
    "PL-4": "Flux against wavelength, 380–700 nm, every identified line ticked and named above the continuum where it lies.",
    "CL-4": "True-colour strip under the plot on the same wavelength axis, the absorption lines as dark gaps. Colour here is the measurement.",
    "FR-6": "Two captioned insets: the H-alpha line magnified with the velocity as its caption, and the star's place among other stars with its luminosity.",
    "AN-6": "A caliper measures the shift between the rest wavelength and the observed line centre: +0.026 nm.",
    "AN-7": "The rest wavelength is a blue reference line. The telluric band is named in blue too: it belongs to the Earth, not the star.",
    "PL-8": "Hertzsprung–Russell diagram on log axes, regions named in place, this star marked.",
    "AN-4": "An orange reticle marks the selected line on the spectrum and the star on the diagram; the same line is the orange row in the table.",
    "RD-16": "Line table: rest and observed wavelength, velocity, equivalent width, with one summary line.",
    "AN-8": "Temperature and mass come from model fits and are tagged EST; the Planck curve is tagged MODEL.",
    "AL-1": "Nothing needs doing, so the band is dark.",
  },
  rules: [
    ["C9", "The rainbow appears once, in a bounded strip, because there colour is the quantity. The spectrum trace above it stays tan like any other measurement."],
    ["F5", "The Planck curve for 5,810 K is sky and dashed over the measured spectrum. Where the two differ is the finding: the lines."],
    ["F4", "Both axes of the star diagram are logarithmic and look it: every decade of luminosity ticked, temperature ticks closing up toward the hot end."],
    ["G2", "No legend. Each line carries its name, the telluric band says TELLURIC, and the regions of the diagram are named where they lie."],
    ["G5", "The shift is shown as the number that matters: 656.281 × 11.9 / 299,792 = 0.026 nm becomes +11.9 km/s. The telluric band shows no shift, which is how it is known to be local."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, lab, study, val, poly, frame, sec, tray, readout, reticle, caliper, bracket, tag, alertBand, lin, log, clamp, fmt, tw, rng, gauss } = LC;
    const b = [], cc = 299792.458;

    // ---------------------------------------------------------------- the star and its spectrum
    const TEFF = 5810, RV = 11.9, L0 = 380, L1 = 700;
    const planck = (l, t) => 1 / (l ** 5 * (Math.exp(14387770 / (l * t)) - 1));          // l in nm
    const lPeak = 2897772 / TEFF, cont = (l) => planck(l, TEFF) / planck(lPeak, TEFF);  // continuum model, 1 at its peak
    // identified lines: name, rest wavelength (nm, air), Gaussian depth and sigma, Lorentzian depth and half-width, velocity error (km/s; null = not used for velocity)
    const LINES = [
      { n: "CA II K", l: 393.366, dg: 0.34, sg: 0.12, dl: 0.46, gl: 0.80, ev: 0.5 },
      { n: "CA II H", l: 396.847, dg: 0.34, sg: 0.12, dl: 0.44, gl: 0.70, ev: 0.5 },
      { n: "H DELTA", l: 410.174, dg: 0.42, sg: 0.07, dl: 0.16, gl: 0.30, ev: 0.3 },
      { n: "CA I", l: 422.673, dg: 0.50, sg: 0.06, dl: 0.12, gl: 0.20, ev: 0.2 },
      { n: "G BAND", l: 430.8, dg: 0.36, sg: 0.55, dl: 0, gl: 1, ev: null, d: 1 },
      { n: "H GAMMA", l: 434.047, dg: 0.44, sg: 0.07, dl: 0.16, gl: 0.30, ev: 0.3 },
      { n: "H BETA", l: 486.134, dg: 0.50, sg: 0.07, dl: 0.18, gl: 0.32, ev: 0.2 },
      { n: "MG I B4", l: 516.732, dg: 0.48, sg: 0.055, dl: 0.06, gl: 0.15, ev: 0.2, grp: "MG I B" },
      { n: "MG I B2", l: 517.268, dg: 0.54, sg: 0.06, dl: 0.08, gl: 0.18, ev: 0.2, grp: "MG I B" },
      { n: "MG I B1", l: 518.360, dg: 0.56, sg: 0.06, dl: 0.09, gl: 0.20, ev: 0.2, grp: "MG I B" },
      { n: "FE I", l: 527.039, dg: 0.48, sg: 0.05, dl: 0, gl: 1, ev: 0.2 },
      { n: "NA I D2", l: 588.995, dg: 0.58, sg: 0.055, dl: 0.08, gl: 0.12, ev: 0.2, grp: "NA I D" },
      { n: "NA I D1", l: 589.592, dg: 0.54, sg: 0.05, dl: 0.07, gl: 0.11, ev: 0.2, grp: "NA I D" },
      { n: "H ALPHA", l: 656.281, dg: 0.50, sg: 0.06, dl: 0.22, gl: 0.34, ev: 0, sel: true },
      { n: "O2 B", l: 686.72, dg: 0.30, sg: 0.05, dl: 0, gl: 1, ev: null, d: 2, tel: true },
    ];
    const rnd = rng(146233);
    // per-line velocity: scatter about the star's velocity, re-centred so that the mean of the lines is the stated value
    const vl = LINES.filter((q) => q.ev != null); vl.forEach((q) => { q.e = q.ev * gauss(rnd); });
    const eMean = vl.reduce((s, q) => s + q.e, 0) / (vl.length - 1);
    vl.forEach((q) => { q.v = q.sel ? RV : RV + q.e - eMean; });
    const vMean = vl.reduce((s, q) => s + q.v, 0) / vl.length, vErr = Math.sqrt(vl.reduce((s, q) => s + (q.v - vMean) ** 2, 0) / (vl.length - 1) / vl.length);
    LINES.forEach((q) => { q.obs = q.tel ? q.l : q.l * (1 + (q.v ?? RV) / cc); });
    const prof = (q, l) => { const x = l - q.obs; return q.dg * Math.exp(-x * x / (2 * q.sg * q.sg)) + (q.dl ? q.dl / (1 + (x / q.gl) ** 2) : 0); };
    LINES.forEach((q) => { let s = 0; for (let x = -8; x <= 8; x += 0.004) s += prof(q, q.obs + x) * 0.004; q.ew = s * 1000; });   // equivalent width, pm
    // the telluric band is a comb: head at 686.72, lines opening out to the red
    const comb = []; for (let k = 0; k < 13; k++) comb.push({ obs: 686.72 + 0.04 * k + 0.012 * k * k, dg: 0.30 * Math.exp(-(((k - 4) / 5) ** 2)) + 0.04, sg: 0.045, dl: 0 });
    const O2 = LINES[LINES.length - 1]; O2.ew = comb.reduce((s, q) => s + q.dg * q.sg * 2.5066, 0) * 1000;
    // unidentified weak metal lines, denser toward the blue (line blanketing)
    const weak = []; for (let i = 0; i < 300; i++) { const l = L0 + (L1 - L0) * rnd() ** 1.7, d = (0.02 + 0.13 * rnd() ** 2) * (0.45 + 0.55 * Math.exp(-(l - L0) / 110)); if (Math.abs(l - 656.3) > 0.75) weak.push({ obs: l, dg: d, sg: 0.045 + 0.02 * rnd(), dl: 0 }); }
    const ALL = [...LINES.filter((q) => !q.tel), ...comb, ...weak];
    const trans = (l) => { let t = 1; for (const q of ALL) { const x = Math.abs(l - q.obs); if (x < 12 * q.sg || (q.dl && x < 30)) t *= 1 - prof(q, l); } return t; };
    const SNR = 160, DL = 0.04, NS = Math.round((L1 - L0) / DL) + 1, tr = new Float64Array(NS), fl = new Float64Array(NS);
    for (let i = 0; i < NS; i++) { const l = L0 + i * DL; tr[i] = trans(l); fl[i] = cont(l) * tr[i] * (1 + gauss(rnd) / SNR); }

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "SPECTRUM · STELLAR CLASS", items: [{ w: 210, col: C.blue, t: "18 SCORPII · HD 146233" }, { w: 150, col: C.tan, t: "EXPOSURE 900 S" }, { flex: 1, kind: "big", t: "21:14:07" }, { w: 80, kind: "cap", col: C.orange, t: "UT" }] },
      bottom: { col: C.blue, arm: 330, label: "SCIENCE", items: [{ w: 250, col: C.tan, t: "SPECTROGRAPH · 380–700 NM" }, { w: 170, col: C.lilac, t: `SIGNAL / NOISE ${SNR}` }, { flex: 1, kind: "big", t: "" }, { w: 110, kind: "cap", col: C.steel, t: "COMPLETE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "SURVEY", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "02", name: "SIGNAL", st: "STANDBY" },
        { flex: 1, col: C.orange, num: "03", name: "SPECTRUM", st: "CLASSIFIED", cur: true },
        { flex: 1, col: C.lilac, num: "04", name: "SEISMIC", st: "RECORDING" },
        { flex: 1, col: C.steel, num: "05", name: "PARTICLES", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ARCHIVE", st: "NOMINAL" },
        { h: 52, col: C.tan, num: "B1", name: "TARGET", st: "18 SCO" },
        { h: 52, col: C.blue, num: "B2", name: "LINE", st: "H ALPHA" },
        { h: 52, col: C.steel, num: "B3", name: "MODEL", st: "PLANCK" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip: three large values, then the catalog facts
    const est = (x, label) => tag(x + 12 + tw(label, 12, 600, 0.4) + 8, 67, "EST");
    b.push(readout(X, 56, "CLASS", "G2 V", { size: 40, st: "MAIN SEQUENCE · SOLAR TWIN" }));
    b.push(readout(X + 190, 56, "TEMPERATURE", fmt(TEFF, 0), { size: 40, u: "K", st: "CONTINUUM FIT" }), est(X + 190, "TEMPERATURE"));
    b.push(readout(X + 400, 56, "RADIAL VELOCITY", (vMean < 0 ? "−" : "+") + fmt(Math.abs(vMean), 1), { size: 40, u: "KM/S", st: `${vl.length} LINES · ±${fmt(vErr, 1)} · RECEDING` }));
    const small = [["V MAGNITUDE", "5.50", null, "CATALOG"], ["DISTANCE", "14.1", "PC", "PARALLAX 70.9 MAS"], ["MASS", "1.02", "SUN", "FROM CLASS", 1], ["METALLICITY [FE/H]", "+0.04", null, "FROM FE I LINES"]];
    small.forEach(([l, v, u, st, e], i) => { const x = X + 640 + i * 124; b.push(readout(x, 56, l, v, { size: 28, u, st })); if (e) b.push(est(x, l)); });

    // ---------------------------------------------------------------- main plot
    const PX0 = X + 44, PX1 = X + W - 12, YF1 = 204, YF0 = 366, sx = lin(L0, L1, PX0, PX1), sy = lin(0, 1, YF0, YF1);
    b.push(sec(X, 128, W, "SPECTRUM", C.blue, { sub: "RELATIVE FLUX · WAVELENGTH NM" }));
    for (const v of [0, 0.5, 1]) b.push(Ln(PX0, sy(v), PX1, sy(v), v ? C.faint : C.hair), study(PX0 - 8, sy(v) + 4, fmt(v, 1), { a: "end" }));
    const ticks = []; for (let l = L0; l <= L1; l += 20) ticks.push(l);
    for (const l of ticks) b.push(Ln(sx(l), YF1 - 8, sx(l), YF0, C.faint));
    // continuum model, then the measurement
    const pc = []; for (let l = L0; l <= L1; l += 2) pc.push([sx(l), sy(cont(l))]);
    const obs = []; for (let i = 0; i < NS; i++) obs.push([sx(L0 + i * DL), sy(clamp(fl[i], 0, 1.05))]);
    b.push(poly(obs, C.tan, 1), poly(pc, C.sky, 1.6, { dash: "9 5" }));
    b.push(T(sx(612), sy(cont(612)) - 9, `PLANCK ${fmt(TEFF, 0)} K`, 12, C.sky, { w: 600 }), tag(sx(612) + tw(`PLANCK ${fmt(TEFF, 0)} K`, 12, 600) + 8, sy(cont(612)) - 9, "MODEL", C.sky));
    // line identifications: tick from the name down to just above the continuum. row 0 is the lower row of names.
    const ids = [["CA II K", 393.366, 0, "end"], ["CA II H", 396.847, 0, "start"], ["H DELTA", 410.174, 1, "middle"], ["CA I", 422.673, 0, "middle"], ["G BAND", 430.8, 1, "end"], ["H GAMMA", 434.047, 0, "start"],
      ["H BETA", 486.134, 0, "middle"], ["MG I B", 517.55, 0, "middle", [516.732, 518.36]], ["FE I", 527.039, 1, "middle"], ["NA I D", 589.29, 0, "middle", [588.995, 589.592]], ["H ALPHA", 656.281, 0, "middle"]];
    for (const [name, l, row, a, span] of ids) {
      const x = sx(l), yb = row ? 164 : 180, yc = sy(cont(l)) - 5;
      b.push(lab(a === "middle" ? x : x + (a === "end" ? -4 : 4), yb, name, { a }), Ln(x, yb + (a === "middle" ? 4 : -9), x, yc, C.lilac, 1));
      if (span) b.push(Ln(sx(span[0]) - 1, yc, sx(span[1]) + 1, yc, C.lilac, 1.3));
    }
    const xo = sx(687.4); b.push(T(sx(686.72), 180, "O2 B · TELLURIC", 12, C.blue, { a: "middle", w: 600, ls: 0.4 }), Ln(sx(686.72), 184, sx(686.72), sy(cont(686.72)) - 5, C.blue, 1, { dash: "2 2" }), Ln(sx(686.72) - 1, sy(cont(686.72)) - 5, sx(689.3), sy(cont(686.72)) - 5, C.blue, 1.3));
    // selection: H-alpha
    const HA = LINES.find((q) => q.sel);
    b.push(reticle(sx(HA.l) - 8, sy(cont(HA.l)) - 2, 16, sy(cont(HA.l) * 0.26) - sy(cont(HA.l)) + 6, { len: 5, sw: 1.6 }));

    // ---- CL-4 true-colour strip on the same axis
    const rgb = (l) => { let r = 0, g = 0, bl = 0;
      if (l < 440) { r = (440 - l) / 60; bl = 1; } else if (l < 490) { g = (l - 440) / 50; bl = 1; } else if (l < 510) { g = 1; bl = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
      const k = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (780 - l) / 80 : 1; return [r, g, bl].map((c) => (c * k) ** 0.8); };
    const NXS = Math.round(PX1 - PX0), cv = document.createElement("canvas"); cv.width = NXS; cv.height = 1;
    const c2 = cv.getContext("2d"), im = c2.createImageData(NXS, 1), per = (L1 - L0) / NXS / DL;
    for (let i = 0; i < NXS; i++) { let s = 0, m = 0; for (let k = Math.floor(i * per); k < Math.min(NS, Math.floor((i + 1) * per)); k++) { s += tr[k]; m++; } const t = (s / m) ** 1.6, c = rgb(L0 + (i + 0.5) * (L1 - L0) / NXS);
      im.data[i * 4] = 255 * c[0] * t; im.data[i * 4 + 1] = 255 * c[1] * t; im.data[i * 4 + 2] = 255 * c[2] * t; im.data[i * 4 + 3] = 255; }
    c2.putImageData(im, 0, 0);
    b.push(`<image x="${PX0}" y="374" width="${PX1 - PX0}" height="20" preserveAspectRatio="none" href="${cv.toDataURL("image/png")}" style="image-rendering:pixelated"/>`);
    for (const l of ticks) b.push(Ln(sx(l), 394, sx(l), 398, C.dim), study(sx(l), 410, String(l), { a: "middle" }));

    // ---------------------------------------------------------------- inset 1: H-alpha, magnified (FR-6)
    const TY = 426, TH = 272, HX = X, HW = 300, hx0 = HX + 36, hx1 = HX + HW - 12, ha0 = 655.68, ha1 = 656.88, hy1 = TY + 34, hy0 = TY + 190;
    const hsx = lin(ha0, ha1, hx0, hx1), hsy = lin(0, 1.1, hy0, hy1), mag = (hx1 - hx0) / (ha1 - ha0) / ((PX1 - PX0) / (L1 - L0));
    b.push(tray(HX, TY, HW, TH, { open: "b", label: `H ALPHA · ×${fmt(mag, 0)}`, labelCol: C.orange }));
    for (const v of [0, 0.5, 1]) b.push(Ln(hx0, hsy(v), hx1, hsy(v), v ? C.faint : C.hair), study(hx0 - 6, hsy(v) + 4, fmt(v, 1), { a: "end" }));
    for (let l = 655.8; l < ha1; l += 0.2) b.push(Ln(hsx(l), hy0, hsx(l), hy0 + 4, C.dim), study(hsx(l), hy0 + 16, fmt(l, 1), { a: "middle" }));
    const hp = [], hr = rng(65628); for (let l = ha0; l <= ha1 + 1e-6; l += 0.02) hp.push([hsx(l), hsy(trans(l) * (1 + gauss(hr) / SNR))]);
    const xr = hsx(HA.l), xc = hsx(HA.obs), yk = hsy(1 - HA.dg - HA.dl) + 16;
    b.push(Ln(xr, hy1 + 14, xr, hy0, C.blue, 1.2), T(xr - 6, hy1 + 22, `REST ${fmt(HA.l, 3)}`, 11, C.blue, { a: "end", w: 600 }));
    b.push(poly(hp, C.tan, 1.3), hp.map(([x, y]) => Ci(x, y, 1.3, C.tan)).join(""));
    b.push(Ln(xc, hsy(1 - HA.dg - HA.dl) - 6, xc, yk + 8, C.tan, 1.2), T(xc + 6, hy1 + 22, `CENTRE ${fmt(HA.obs, 3)}`, 11, C.tan, { w: 600 }));
    b.push(caliper(xr, xc, yk, "", { col: C.tan }), T(xc + 8, yk + 4, `+${fmt(HA.obs - HA.l, 3)} NM`, 13, C.tan));
    b.push(lab(HX + 14, TY + TH - 34, "VELOCITY"), study(HX + 14, TY + TH - 18, "THIS LINE"));
    b.push(val(HX + HW - 14, TY + TH - 16, "+" + fmt((HA.obs / HA.l - 1) * cc, 1), 34, C.tan, { a: "end", u: "KM/S" }));

    // ---------------------------------------------------------------- inset 2: Hertzsprung–Russell diagram (FR-6, PL-8)
    const GX = X + 320, GW = 344, gx0 = GX + 44, gx1 = GX + GW - 32, gy1 = TY + 44, gy0 = TY + 196;
    const tx = log(40000, 2500, gx0, gx1), ly = log(1e-4, 1e6, gy0, gy1);
    b.push(tray(GX, TY, GW, TH, { open: "b", label: "STAR DIAGRAM" }), study(gx0 - 8, gy1 - 8, "LOG L / SUN", { a: "start" }));
    for (let d = -4; d <= 6; d++) { b.push(Ln(gx0 - (d % 2 ? 3 : 5), ly(10 ** d), gx0, ly(10 ** d), C.dim)); if (d % 2 === 0) b.push(Ln(gx0, ly(10 ** d), gx1, ly(10 ** d), C.faint), study(gx0 - 8, ly(10 ** d) + 4, d === 0 ? "0" : (d > 0 ? "+" : "−") + Math.abs(d), { a: "end" })); }
    for (const t of [2500, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 20000, 30000, 40000]) b.push(Ln(tx(t), gy0, tx(t), gy0 + ([2500, 5000, 10000, 20000, 40000].includes(t) ? 5 : 3), C.dim));
    for (const t of [40000, 20000, 10000, 5000, 2500]) b.push(study(tx(t), gy0 + 17, fmt(t, 0), { a: "middle" }));
    b.push(Ln(gx0, gy0, gx1, gy0, C.hair), Ln(gx0, gy1, gx0, gy0, C.hair), study(tx(2500) + tw("2,500", 11, 600) / 2 + 4, gy0 + 17, "K"));
    // a seeded population: main sequence, giant branch, supergiants, white dwarfs
    const hrnd = rng(1911), MS = [[2700, 0.0008], [3050, 0.003], [3850, 0.07], [4400, 0.17], [5250, 0.42], [5772, 1], [6500, 3.2], [7200, 6.5], [9700, 40], [15500, 800], [30000, 40000], [39000, 300000]];
    const along = (tb, u) => { const k = Math.min(tb.length - 2, Math.floor(u * (tb.length - 1))), q = u * (tb.length - 1) - k; return [tb[k][0] * (tb[k + 1][0] / tb[k][0]) ** q, tb[k][1] * (tb[k + 1][1] / tb[k][1]) ** q]; };
    const stars = [];
    for (let i = 0; i < 132; i++) { const [t, l] = along(MS, hrnd() ** 1.35); stars.push([t * 10 ** (0.02 * gauss(hrnd)), l * 10 ** (0.26 * gauss(hrnd))]); }
    for (let i = 0; i < 40; i++) { const [t, l] = along([[5100, 9], [4800, 45], [4300, 180], [3800, 700], [3400, 2200]], hrnd()); stars.push([t * 10 ** (0.018 * gauss(hrnd)), l * 10 ** (0.25 * gauss(hrnd))]); }
    for (let i = 0; i < 8; i++) { const t = 3600 * (25000 / 3600) ** hrnd(); stars.push([t, 10 ** (4.5 + 0.9 * hrnd())]); }
    for (let i = 0; i < 20; i++) { const t = 6000 * (28000 / 6000) ** hrnd(); stars.push([t, 0.0125 ** 2 * (t / 5772) ** 4 * 10 ** (0.22 * gauss(hrnd))]); }   // radius 0.0125 Sun
    b.push(stars.filter(([t, l]) => t < 40000 && t > 2500 && l > 1e-4 && l < 1e6).map(([t, l]) => Ci(tx(t), ly(l), 1.5, C.lilac, { op: 0.7 })).join(""));
    b.push(study(tx(21000), ly(3), "MAIN SEQUENCE", { col: C.lilac }), study(tx(3900), ly(12000), "GIANTS", { col: C.lilac, a: "middle" }), study(tx(9000), gy1 + 5, "SUPERGIANTS", { col: C.lilac, a: "middle" }), study(tx(36000), ly(0.0006), "WHITE DWARFS", { col: C.lilac }));
    const LUM = 1.01 ** 2 * (TEFF / 5772) ** 4, sxp = tx(TEFF), syp = ly(LUM);
    b.push(Ci(sxp, syp, 3, C.tan), reticle(sxp - 8, syp - 8, 16, 16, { len: 5, sw: 1.6 }), T(sxp - 12, syp + 17, "18 SCO", 12, C.tan, { a: "end" }));
    b.push(lab(GX + 14, TY + TH - 34, "LUMINOSITY"), study(GX + 14, TY + TH - 18, `RADIUS 1.01 SUN · ${fmt(TEFF, 0)} K`));
    b.push(val(GX + GW - 14, TY + TH - 16, fmt(LUM, 2), 34, C.tan, { a: "end", u: "SUN" }));

    // ---------------------------------------------------------------- line table (RD-16)
    const QX = X + 688, QW = X + W - QX, c1 = QX + 12, cR = QX + 190, cO = QX + 272, cV = QX + 342, cE = QX + QW - 4;
    b.push(sec(QX, TY, QW, "LINES", C.tan));
    b.push(lab(c1, TY + 36, "LINE"), lab(cR, TY + 36, "REST · NM", { a: "end" }), lab(cO, TY + 36, "OBSERVED · NM", { a: "end" }), lab(cV, TY + 36, "V · KM/S", { a: "end" }), lab(cE, TY + 36, "EQ WIDTH · PM", { a: "end" }));
    b.push(Ln(QX, TY + 42, QX + QW, TY + 42, C.hair));
    LINES.forEach((q, i) => {
      const y = TY + 57 + i * 14, d = q.d === 1 ? 1 : q.d === 2 ? 2 : 3, col = q.sel ? C.orange : q.tel ? C.blue : C.tan, o = { w: 600 };
      b.push(R(QX, y - 10, 3, 11, q.sel ? C.orange : q.tel ? C.blue : C.hair));
      b.push(T(c1, y, q.n + (q.tel ? " · TELLURIC" : ""), 12, q.sel ? C.orange : q.tel ? C.blue : C.lilac, o), T(cR, y, fmt(q.l, d), 12, C.blue, { a: "end", w: 600 }), T(cO, y, fmt(q.obs, d), 12, col, { a: "end", w: 600 }));
      b.push(T(cV, y, q.tel ? "0.0" : q.v == null ? "BLEND" : "+" + fmt(q.v, 1), 12, q.v == null && !q.tel ? C.dim : col, { a: "end", w: 600 }), T(cE, y, fmt(q.ew, 0), 12, col, { a: "end", w: 600 }));
    });
    const yS = TY + 57 + LINES.length * 14 + 4;
    b.push(Ln(QX, yS - 10, QX + QW, yS - 10, C.hair));
    b.push(lab(c1, yS + 8, `${LINES.length - 1} STELLAR · 1 TELLURIC`), T(cE, yS + 9, `G2 V · ${vMean < 0 ? "−" : "+"}${fmt(Math.abs(vMean), 1)} ± ${fmt(vErr, 1)} KM/S`, 15, C.tan, { a: "end" }));

    // ---------------------------------------------------------------- alert band
    b.push(alertBand(X, 716, W, 34, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Stellar spectrum of 18 Scorpii with identified lines, true-colour strip, H-alpha inset, star diagram and line table");
  },
});
