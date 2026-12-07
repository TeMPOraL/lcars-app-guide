"use strict";
// S1 · Signal: one pass of a satellite beacon. Waterfall with both marginals, the predicted Doppler curve laid over it, and the residual between them.
PLATES.push({
  id: "s1", half: "science", level: 3, W: 1280, H: 800,
  title: "Signal · beacon pass",
  kicker: "Science · Level 3 instrument · 1280 × 800",
  intro: "A satellite's radio beacon during one pass overhead, 70 % through. Its frequency slides from above the carrier to below it as the satellite approaches and recedes; the display lays the predicted curve over what was received and measures how far apart they are.",
  patterns: {
    "PL-5": "Waterfall: time across, frequency offset up, received power as brightness. The spectrum at NOW shares its frequency axis; the signal level and the residual share its time axis.",
    "PL-2": "One NOW line through the field and both lanes. Right of it the field is empty and only the prediction continues.",
    "PL-1": "Two lanes under the field on its time axis: signal over noise, and measured minus predicted frequency, each on a fixed scale.",
    "PL-7": "Sky track: north up, horizon as the outer ring, elevation rings at 30° and 60°, the 5° mask dashed.",
    "FR-6": "The sky track sits in a tray with one caption number: the azimuth to point at now.",
    "AN-7": "The carrier frequency and the lock threshold are thin blue reference lines, named at one end.",
    "AN-1": "The steady interferer is named where it lies. It does not shift with the pass, so it is local.",
    "AN-8": "Range, elevation and azimuth come from the orbit elements, not from the receiver, so they are sky and tagged MODEL.",
    "RD-17": "Pass summary: closest approach, range, elevation, Doppler rate, and the fitted time residual.",
    "AL-4": "One advisory: the elements are stale. Nothing to do during this pass.",
  },
  rules: [
    ["F3", "Brightness cannot be read as a number. The spectrum at NOW and the signal lane are where the values are read; the ramp key gives the end values."],
    ["F5", "The predicted curve is sky and dashed over the measured track. They differ by a constant 1.5 s, which the residual lane shows as a bump shaped like the Doppler rate and the fit turns into one number."],
    ["T6", "The field obeys the time axis: measured to the left of NOW, nothing to the right but the prediction and a faint grid."],
    ["C3", "The receiver measures frequency and level (tan). Range, elevation and the countdown come from the model (sky). With stale elements the difference matters."],
    ["A3", "A 1.5 s timing error loses nothing on this pass and needs no action now, so it is an advisory, not a caution. The response is to refresh the elements before the next pass."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, lab, study, val, poly, frame, sec, tray, readout, list, bug, reticle, tag, alertBand, rampKey, field, lin, clamp, fmt, pad2, tw, rng, gauss } = LC;
    const b = [], D = Math.PI / 180;

    // ---------------------------------------------------------------- pass model (spherical, non-rotating Earth; circular orbit)
    const Re = 6371, rs = 6791, vs = 7.66, w = vs / rs, cc = 299792.458, f0 = 437.8e6;
    const elOf = (g) => Math.atan2(Math.cos(g) - Re / rs, Math.sin(g));
    const solve = (fn, lo, hi) => { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; fn(m) ? lo = m : hi = m; } return lo; };
    const g0 = solve((g) => elOf(g) > 62 * D, 1e-4, 0.3);                    // central angle at closest approach, from max elevation 62°
    const gam = (t) => Math.acos(Math.cos(g0) * Math.cos(w * t));
    const rho = (t) => Math.sqrt(Re * Re + rs * rs - 2 * Re * rs * Math.cos(gam(t)));
    const rr = (t) => Re * rs * Math.cos(g0) * w * Math.sin(w * t) / rho(t);   // range rate, km/s
    const fd = (t) => -f0 * rr(t) / cc;                                       // predicted Doppler offset, Hz
    const rate = (t) => fd(t + 0.5) - fd(t - 0.5);                            // Hz/s
    const elev = (t) => elOf(gam(t)) / D;
    const A0 = 118, azim = (t) => (A0 - Math.atan2(Math.tan(w * t), Math.sin(g0)) / D + 360) % 360;   // closest approach to the ESE, travelling northward
    const MASK = 5, tM = solve((t) => elev(t) > MASK, 0, 600), tH = solve((t) => elev(t) > 0, 0, 600); // mask and horizon crossings (± about TCA)
    const NOW = 98, LATE = 1.5;                                               // s after TCA; measured track lags the prediction (stale elements)
    const TCA_UT = 19 * 3600 + 44 * 60 + 38;
    const ut = (t, secs = true) => { const s = Math.round(TCA_UT + t); return `${pad2(s / 3600)}:${pad2((s % 3600) / 60)}` + (secs ? `:${pad2(s % 60)}` : ""); };
    const mmss = (s) => `${pad2(s / 60)}:${pad2(s % 60)}`;
    const az3 = (a, d = 0) => fmt(a, d).padStart(d ? 4 + d : 3, "0");
    const sgn = (v, d = 0) => (v < 0 ? "−" : "+") + fmt(Math.abs(v), d);

    // ---------------------------------------------------------------- received field: 2 s columns, 100 Hz bins, power relative to the noise floor
    const T0 = -320, T1 = 320, DT = 2, NX = (T1 - T0) / DT, FA = -12000, FB = 12000, DF = 100, NY = (FB - FA) / DF;
    const rnd = rng(4378), CARRIER = 5600, S0 = 31;                           // local carrier offset, Hz; signal over noise at closest approach, dB
    const ph = [0, 1, 2, 3].map(() => rnd() * 6.283), fadeP = [7.3, 11.9, 17.2, 23.5];
    const fade = (t) => { const A = 9 * Math.exp(-elev(t) / 9); let s = 0; fadeP.forEach((p, k) => { s += Math.sin(6.283 * t / p + ph[k]); }); return -A * (0.5 + 0.25 * s); };   // dB, deep near the horizon
    const snrModel = (t) => S0 - 20 * Math.log10(rho(t) / rho(0));            // inverse-square law only
    const fbin = (j) => FB - (j + 0.5) * DF, cols = [];
    const line = (col, fc, pw, sig) => { const j0 = Math.round((FB - fc) / DF - 0.5); for (let j = Math.max(0, j0 - 6); j <= Math.min(NY - 1, j0 + 6); j++) col[j] += pw * DF / (sig * 2.5066) * Math.exp(-((fbin(j) - fc) ** 2) / (2 * sig * sig)); };
    for (let i = 0; i < NX; i++) {
      const tc = T0 + (i + 0.5) * DT; if (tc > NOW) break;
      const col = new Float64Array(NY);
      for (let j = 0; j < NY; j++) col[j] = Math.max(0.25, 1 + gauss(rnd) / Math.sqrt(8));             // noise floor, 8 spectra averaged
      line(col, CARRIER, 10 ** ((13 + 0.6 * gauss(rnd)) / 10), 45);
      if (Math.abs(tc) < tM) { const pw = 10 ** ((snrModel(tc) + fade(tc)) / 10) / 4; for (let k = 0; k < 4; k++) line(col, fd(tc - DT / 2 + (k + 0.5) * DT / 4 - LATE), pw, 70); }
      cols.push(col);
    }
    // tracker: band power and centroid in a window about the prediction (the marginals are taken from the field itself)
    const LOCK = 6, meas = cols.map((col, i) => {
      const tc = T0 + (i + 0.5) * DT; if (Math.abs(tc) > tH) return { tc, snr: null };
      const jc = Math.round((FB - fd(tc)) / DF - 0.5); let s = 0, m = 0;
      for (let j = Math.max(0, jc - 7); j <= Math.min(NY - 1, jc + 7); j++) { const p = col[j] - 1; s += p; if (p > 1.5) m += p * fbin(j); }
      let sw = 0; for (let j = Math.max(0, jc - 7); j <= Math.min(NY - 1, jc + 7); j++) if (col[j] - 1 > 1.5) sw += col[j] - 1;
      const snr = 10 * Math.log10(Math.max(s, 0.5)), f = sw > 0 ? m / sw : null;
      return { tc, snr, f, res: snr >= LOCK && f != null ? f - fd(tc) : null };
    });
    const locked = meas.filter((m) => m.res != null);
    const lateFit = -locked.reduce((s, m) => s + m.res * rate(m.tc), 0) / locked.reduce((s, m) => s + rate(m.tc) ** 2, 0);   // least squares: residual = −rate × Δt
    const rms = Math.sqrt(locked.reduce((s, m) => s + (m.res + rate(m.tc) * lateFit) ** 2, 0) / locked.length);
    const last = meas[meas.length - 1], colNow = cols[cols.length - 1];

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "SIGNAL · BEACON PASS", items: [{ w: 190, col: C.blue, t: "CARRIER 437.800 MHZ" }, { w: 150, col: C.tan, t: "ORBIT 420 KM" }, { flex: 1, kind: "big", t: ut(NOW) }, { w: 80, kind: "cap", col: C.orange, t: "UT" }] },
      bottom: { col: C.blue, arm: 330, label: "SCIENCE", items: [{ w: 230, col: C.tan, t: "RECEIVER · 100 HZ · 2 S" }, { w: 190, col: C.lilac, t: "ELEMENTS AGE 3.2 D" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "SURVEY", st: "NOMINAL" },
        { flex: 1, col: C.orange, num: "02", name: "SIGNAL", st: "TRACKING", cur: true },
        { flex: 1, col: C.lilac, num: "03", name: "SPECTRUM", st: "STANDBY" },
        { flex: 1, col: C.blue, num: "04", name: "SEISMIC", st: "RECORDING" },
        { flex: 1, col: C.steel, num: "05", name: "PARTICLES", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ARCHIVE", st: "NOMINAL" },
        { h: 52, col: C.tan, num: "B1", name: "BEACON", st: "437.800" },
        { h: 52, col: C.blue, num: "B2", name: "SPAN", st: "±12 KHZ" },
        { h: 52, col: C.steel, num: "B3", name: "CURSOR", st: "AT NOW" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const cw = (W - 4 * 16) / 5, gx = (i) => X + i * (cw + 16), los = tM - NOW;
    b.push(readout(gx(0), 56, "DOPPLER · KHZ", sgn(last.f / 1000, 2), { size: 36, st: `RATE ${sgn(rate(NOW))} HZ/S` }));
    b.push(readout(gx(1), 56, "SIGNAL OVER NOISE · DB", fmt(last.snr, 1), { size: 36, st: `LOCK ${LOCK} DB · MARGIN ${fmt(last.snr - LOCK, 0)}` }));
    const model = (i, label, v, st) => { b.push(readout(gx(i), 56, label, v, { size: 36, col: C.sky, st, tick: C.sky })); b.push(tag(gx(i) + 12 + tw(label, 12, 600, 0.4) + 8, 67, "MODEL", C.sky)); };
    model(2, "RANGE · KM", fmt(rho(NOW), 0), `OPENING ${fmt(rr(NOW), 2)} KM/S`);
    model(3, "ELEVATION · °", fmt(elev(NOW), 1), `MASK ${MASK}° · SETTING`);
    model(4, "LOSS OF SIGNAL", "T-" + mmss(los), `${ut(tM)} UT · AZ ${az3(azim(tM))}°`);

    // ---------------------------------------------------------------- waterfall
    const FX0 = X + 44, FX1 = 856, FY0 = 166, FY1 = 478, SX0 = 872, SX1 = 992;
    const sx = lin(T0, T1, FX0, FX1), sy = lin(FB, FA, FY0, FY1), xN = sx(NOW);
    const DB0 = -4, DB1 = 28, tOf = (p) => clamp((10 * Math.log10(p) - DB0) / (DB1 - DB0));
    b.push(sec(X, 130, SX1 - X, "WATERFALL", C.blue, { sub: "OFFSET FROM CARRIER · KHZ", from: 0.5 }));
    b.push(field(FX0, FY0, sx(T0 + cols.length * DT) - FX0, FY1 - FY0, cols.length, NY, (i, j) => tOf(cols[i][j])));
    // empty future: faint grid only
    for (let k = -8; k <= 8; k += 4) b.push(Ln(xN, sy(k * 1000), FX1, sy(k * 1000), C.faint));
    const mins = []; for (let s = Math.ceil((TCA_UT + T0) / 60) * 60; s <= TCA_UT + T1; s += 60) mins.push(s - TCA_UT);
    for (const t of mins) if (t > NOW) b.push(Ln(sx(t), FY0, sx(t), FY1, C.faint));
    b.push(Ln(FX0, FY0, FX1, FY0, C.hair), Ln(FX0, FY1, FX1, FY1, C.hair), Ln(FX1, FY0, FX1, FY1, C.hair));
    // frequency axis, carrier reference line
    for (let k = -12; k <= 12; k += 4) { b.push(Ln(FX0 - 4, sy(k * 1000), FX0, sy(k * 1000), C.dim)); if (k) b.push(study(FX0 - 8, sy(k * 1000) + 4, sgn(k), { a: "end" })); }
    b.push(Ln(FX0 - 4, sy(0), FX1, sy(0), C.blue, 1, { op: 0.55 }), T(FX0 - 8, sy(0) + 4, "437.800", 11, C.blue, { a: "end", w: 600 }));
    // predicted Doppler: faint over the measured part, full strength where it is all there is
    const pred = (a, z) => { const o = []; for (let t = a; t <= z + 1e-6; t += 2) o.push([sx(t), sy(fd(t))]); return o; };
    b.push(poly(pred(-tM, NOW), C.sky, 1.2, { dash: "6 6" }), poly(pred(NOW, tM), C.sky, 1.6, { dash: "6 4" }));
    b.push(T(sx(tM) - 2, sy(fd(tM)) - 10, "PREDICTED", 12, C.sky, { a: "end", w: 600 }));
    b.push(lab(xN + 10, sy(CARRIER) + 4, `LOCAL CARRIER ${sgn(CARRIER / 1000, 2)}`));
    b.push(lab(sx(-tM) + 8, sy(fd(-tM)) - 10, "BEACON"));
    // NOW
    const LY1 = 660;
    b.push(Ln(xN, FY0 - 6, xN, LY1, C.orange, 1.5), T(xN, FY0 - 10, "NOW", 12, C.orange, { a: "middle" }));

    // ---- marginal 1: spectrum at NOW, on the field's frequency axis
    const px = lin(DB0, DB1, SX0, SX1), spec = []; for (let j = 0; j < NY; j++) spec.push([px(clamp(10 * Math.log10(colNow[j]), DB0, DB1)), sy(fbin(j))]);
    b.push(lab(SX0, FY0 - 10, "SPECTRUM AT NOW · DB"));
    for (const d of [0, 10, 20]) b.push(Ln(px(d), FY0, px(d), FY1 + 3, d ? C.faint : C.hair), study(px(d), FY1 + 24, String(d), { a: "middle" }));
    b.push(rampKey(SX0, FY1 + 4, SX1 - SX0, 6));
    b.push(Ln(SX0, FY1, SX1, FY1, C.hair), Ln(SX0, sy(0), SX1, sy(0), C.blue, 1, { op: 0.35 }));
    b.push(poly(spec, C.tan, 1));
    const pk = Math.max(...colNow.slice(Math.round((FB - last.f) / DF) - 4, Math.round((FB - last.f) / DF) + 4));
    b.push(lab(SX1, sy(last.f) - 9, `BEACON ${sgn(last.f / 1000, 2)}`, { a: "end", col: C.tan }), lab(SX1, sy(CARRIER) - 9, "LOCAL CARRIER", { a: "end" }));
    b.push(bug(SX0 - 2, sy(fd(last.tc)), "right", 5, C.sky));

    // ---- marginal 2: signal over noise along the pass
    const A0y = 500, A1y = 572, ay = lin(0, 40, A1y, A0y);
    b.push(lab(FX0 + 8, A0y + 12, "SIGNAL · DB"));
    for (const d of [0, 20, 40]) b.push(Ln(FX0, ay(d), FX1, ay(d), d ? C.faint : C.hair), study(FX0 - 8, ay(d) + 4, String(d), { a: "end" }));
    b.push(Ln(FX0, ay(LOCK), FX1, ay(LOCK), C.blue, 1, { op: 0.7 }), T(FX1 - 4, ay(LOCK) - 4, `LOCK ${LOCK}`, 11, C.blue, { a: "end", w: 600 }));
    const sm = []; for (let t = -tM; t <= tM; t += 2) sm.push([sx(t), ay(snrModel(t))]);
    b.push(poly(sm, C.sky, 1.2, { dash: "5 4" }));
    b.push(poly(meas.filter((m) => m.snr != null).map((m) => [sx(m.tc), ay(clamp(m.snr, 0, 40))]), C.tan, 1.4));
    for (const [t, name] of [[-tM, "AOS"], [0, "TCA"], [tM, "LOS"]]) {
      b.push(Ln(sx(t), A0y - 8, sx(t), LY1, t > NOW ? C.sky : C.dim, 1, { dash: "2 3" }), Ln(sx(t), FY1, sx(t), FY1 + 6, t > NOW ? C.sky : C.dim));
      b.push(T(sx(t), LY1 + 29, `${name} ${ut(t)}`, 11, t > NOW ? C.sky : C.lilac, { a: "middle", w: 600 }));
    }
    b.push(val(SX0, ay(last.snr) + 6, fmt(last.snr, 1), 18, C.tan, { u: "DB" }));

    // ---- lane 2: measured minus predicted frequency
    const B0y = 594, B1y = LY1, by = lin(-100, 400, B1y, B0y);
    b.push(lab(FX0 + 8, B0y + 12, "RESIDUAL · HZ"));
    for (const d of [0, 200, 400]) b.push(Ln(FX0, by(d), FX1, by(d), d ? C.faint : C.hair), study(FX0 - 8, by(d) + 4, d ? "+" + d : "0", { a: "end" }));
    const fit = []; for (let t = -tM; t <= tM; t += 2) fit.push([sx(t), by(-rate(t) * lateFit)]);
    b.push(poly(fit, C.sky, 1.2, { dash: "5 4" }));
    b.push(locked.map((m) => Ci(sx(m.tc), by(clamp(m.res, -100, 400)), 1.1, C.tan)).join(""));
    const rT = -rate(0) * lateFit;
    b.push(T(sx(0) + 8, by(rT) - 7, `${sgn(rT)} HZ`, 12, C.tan), T(sx(0) + 8 + tw(`${sgn(rT)} HZ`, 12) + 8, by(rT) - 7, `FIT ${sgn(lateFit, 1)} S`, 12, C.sky, { w: 600 }));
    b.push(val(SX0, by(last.res) + 6, sgn(last.res), 18, C.tan, { u: "HZ" }));
    // shared time axis
    for (const t of mins) b.push(Ln(sx(t), LY1, sx(t), LY1 + 4, C.dim), study(sx(t), LY1 + 15, ut(t, false), { a: "middle" }));
    b.push(Ln(FX0, LY1, FX1, LY1, C.hair), study(FX0 - 8, LY1 + 15, "UT", { a: "end" }));

    // ---------------------------------------------------------------- right column: sky track inset (FR-6) and pass summary
    const RX = 1016, RW = 1260 - RX, cx = RX + RW / 2, cy = 268, RR = 94;
    b.push(tray(RX, 130, RW, 300, { label: "SKY TRACK" }), tag(RX + 10 + tw("SKY TRACK", 12, 600, 0.4) + 8, 146, "MODEL", C.sky));
    const pol = (az, el) => { const r = RR * (90 - el) / 90; return [cx + r * Math.sin(az * D), cy - r * Math.cos(az * D)]; };
    b.push(Ci(cx, cy, RR, "none", { stroke: C.blue, sw: 1.3 }), Ci(cx, cy, RR * 2 / 3, "none", { stroke: C.hair, sw: 1 }), Ci(cx, cy, RR / 3, "none", { stroke: C.hair, sw: 1 }));
    b.push(Ci(cx, cy, RR * (90 - MASK) / 90, "none", { stroke: C.blue, sw: 1, dash: "2 4", op: 0.8 }));
    b.push(Ln(cx - RR, cy, cx + RR, cy, C.faint), Ln(cx, cy - RR, cx, cy + RR, C.faint));
    b.push(T(cx, cy - RR - 6, "N", 12, C.lilac, { a: "middle" }), study(cx + RR + 6, cy + 4, "E"), study(cx, cy + RR + 15, "S", { a: "middle" }), study(cx - RR - 6, cy + 4, "W", { a: "end" }));
    b.push(study(cx - RR * 2 / 3 + 3, cy - 3, "30"), study(cx - RR / 3 + 3, cy - 3, "60"));
    const arc = (a, z) => { const o = []; for (let t = a; t < z; t += 2) o.push(pol(azim(t), elev(t))); o.push(pol(azim(z), elev(z))); return o; };
    b.push(poly(arc(-tH, -tM), C.dim, 1, { dash: "2 3" }), poly(arc(tM, tH), C.dim, 1, { dash: "2 3" }));
    b.push(poly(arc(-tM, NOW), C.sky, 1.8), poly(arc(NOW, tM), C.sky, 1.5, { dash: "5 4" }));
    const pA = pol(azim(-tM), elev(-tM)), pL = pol(azim(tM), elev(tM)), pS = pol(azim(NOW), elev(NOW)), pT = pol(azim(0), elev(0));
    b.push(Ci(pA[0], pA[1], 2.5, C.sky), Ci(pL[0], pL[1], 2.5, "#000", { stroke: C.sky, sw: 1.3 }), Ci(pT[0], pT[1], 2.5, C.sky));
    b.push(T(pA[0] - 8, cy + RR + 15, `AOS ${az3(azim(-tM))}°`, 11, C.lilac, { a: "end", w: 600 }), T(pL[0] + 8, pL[1] - 10, `LOS ${az3(azim(tM))}°`, 11, C.sky, { w: 600 }));
    b.push(T(pT[0] + 7, pT[1] + 13, "TCA 62°", 11, C.lilac, { w: 600 }));
    b.push(Ci(pS[0], pS[1], 3.5, C.sky), reticle(pS[0] - 9, pS[1] - 9, 18, 18, { len: 5, sw: 1.6 }));
    b.push(T(cx + RR * 0.66, cy + RR + 15, `MASK ${MASK}°`, 11, C.blue, { a: "middle", w: 600 }));
    b.push(lab(RX + 14, 412, "AZIMUTH NOW", { col: C.sky }));
    b.push(val(RX + RW - 14, 420, az3(azim(NOW), 1), 34, C.sky, { a: "end", u: "°" }));

    b.push(sec(RX, 446, RW, "PASS", C.tan));
    b.push(list(RX, 476, RW, [
      ["CLOSEST APPROACH · UT", ut(0), { col: C.sky }],
      ["RANGE AT TCA", fmt(rho(0), 0), { u: "KM", col: C.sky }],
      ["MAX ELEVATION", fmt(elev(0), 1), { u: "°", col: C.sky }],
      ["MAX DOPPLER RATE", sgn(rate(0)), { u: "HZ/S", col: C.sky }],
      ["TIME RESIDUAL · LATE", sgn(lateFit, 1), { u: "S" }],
      ["RESIDUAL AT TCA", sgn(rT), { u: "HZ" }],
      ["FIT RMS", fmt(rms, 0), { u: "HZ" }],
    ], { rowH: 27 }));

    // ---------------------------------------------------------------- alert band
    b.push(alertBand(X, 704, W, 40, "advisory", `TRACK · BEACON ${fmt(lateFit, 1)} S LATE ON PREDICTION · ELEMENTS 3.2 D OLD · REFRESH BEFORE NEXT PASS`));
    return LC.svg(1280, 800, b.join(""), "Beacon pass: Doppler waterfall with predicted curve, spectrum at now, signal and residual lanes, sky track, pass summary");
  },
});
