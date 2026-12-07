"use strict";
// S8 · Cardiac: a bio-monitor. Rhythm strip on the calibrated grid, one beat enlarged and measured, beat-to-beat intervals over five minutes, and vital signs against their normal ranges.
PLATES.push({
  id: "s8", half: "science", level: 3, W: 1280, H: 800,
  title: "Cardiac · bio-monitor",
  kicker: "Science · Level 3 instrument · sickbay · 1280 × 800",
  intro: "The heart of one resting patient. Six seconds of the electrocardiogram on a grid that can be measured from, one beat enlarged with its intervals taken by caliper, the interval between beats over five minutes, and the vital signs. Everything is normal, so nothing is coloured.",
  patterns: {
    "PL-3": "Three waveforms in bracketed trays on one time axis: the electrocardiogram on its calibrated grid, the pulse at the finger, and breathing. Each beat is picked and the interval to the next is written between the picks.",
    "AN-6": "On the enlarged beat, calipers measure PR, QRS and QT between the points where the trace leaves and rejoins the baseline.",
    "AN-1": "The waves are named in place (P, Q, R, S, T). The 1 mV calibration step at the start of the strip is the amplitude scale.",
    "AN-4": "A reticle on the strip marks the beat that is enlarged below.",
    "RD-4": "Vital signs and intervals as range bars: a marker on a fixed scale, the normal range as a band in reference blue. Normal is read from position, not from colour.",
    "RD-8": "The interval between beats over five minutes on a fixed 600 to 1200 ms scale. The fine ripple is breathing.",
    "PL-6": "Each interval against the next. The spread across the diagonal (SD1) and along it (SD2) is drawn as an ellipse and given as two numbers.",
    "RD-17": "Variability figures computed from the same five minutes, as a short list.",
    "RD-2": "The rhythm is a word from a fixed list, shown at the same size as the numbers.",
    "FR-5": "Every trace and plot sits in a thin tray open on one side; nothing is boxed.",
  },
  rules: [
    ["C2", "A medical monitor is traditionally green when all is well. Here nothing is: every value is tan, every normal range is a quiet blue band, and the alert band is dark."],
    ["G1", "The grid is the standard one: 0.2 s by 0.5 mV squares, 0.04 s by 0.1 mV subdivisions, the same proportions on the strip and on the enlarged beat. Amplitude and timing can be read off it."],
    ["G5", "The display shows what the physics gives: QT corrected for rate, and the variability figures, all computed from the traces drawn here."],
    ["R5", "No vital sign is a bare number. Each sits on a scale with its normal range marked."],
    ["T2", "Intervals share one unit, so it stands in the heads (MS) and the calipers carry bare numbers."],
  ],
  render() {
    const { C, T, R, Ln, Ci, lab, study, poly, frame, sec, tray, readout, list, bug, bracket, reticle, caliper, alertBand, fmt, lin, mix, rng, gauss, clamp, n } = LC;
    const b = [];

    // ---------------------------------------------------------------- the heart: five minutes of beats
    const FRESP = 14 / 60, MEAN = 937.5, DUR = 300;
    const resp = (t) => Math.sin(2 * Math.PI * FRESP * t + 0.6);                      // chest volume, +1 = full breath in
    const series = (base) => {
      const r = rng(64), rr = []; let t = 0;
      while (t < DUR) { const v = base - 40 * resp(t - 0.25) + 16 * Math.sin(2 * Math.PI * 0.095 * t + 1.1) + 14 * Math.sin(2 * Math.PI * 0.021 * t + 0.4) + gauss(r) * 6; rr.push(v); t += v / 1000; }
      return rr;
    };
    let base = MEAN, RR = series(base);
    for (let k = 0; k < 6; k++) { base -= RR.reduce((s, v) => s + v, 0) / RR.length - MEAN; RR = series(base); }   // hold the mean at 937.5 ms
    const NB = RR.length, rrMean = RR.reduce((s, v) => s + v, 0) / NB, HR = 60000 / rrMean;
    const Rt = []; { let t = 0; for (const v of RR) { t += v / 1000; Rt.push(t); } }                              // R-peak times, s
    const dif = RR.slice(1).map((v, i) => v - RR[i]);
    const sdnn = Math.sqrt(RR.reduce((s, v) => s + (v - rrMean) ** 2, 0) / NB), rmssd = Math.sqrt(dif.reduce((s, v) => s + v * v, 0) / dif.length);
    const dm = dif.reduce((s, v) => s + v, 0) / dif.length, sd1 = Math.sqrt(dif.reduce((s, v) => s + (v - dm) ** 2, 0) / dif.length / 2), sd2 = Math.sqrt(Math.max(0, 2 * sdnn * sdnn - sd1 * sd1));
    // one beat, mV against ms from the R peak: P, Q, R, S, T as Gaussians
    const WAVES = [[0.15, 25, -170], [-0.10, 8, -22], [1.10, 9, 0], [-0.22, 10, 24], [0.30, 45, 250]];
    const beat = (ms) => { let v = 0; for (const [a, s, m] of WAVES) { const d = (ms - m) / s; if (d > -6 && d < 6) v += a * Math.exp(-d * d / 2); } return v; };
    // intervals, measured where the beat leaves and rejoins the baseline by 0.02 mV
    const THR = 0.02, on = (ms) => Math.abs(beat(ms)) > THR; let pOn, pOff, qOn, jPt, tEnd;
    for (let ms = -400; ms <= 600; ms += 0.5) {
      const o = on(ms);
      if (o && pOn == null) pOn = ms; else if (!o && pOn != null && pOff == null) pOff = ms; else if (o && pOff != null && qOn == null) qOn = ms;
      if (o && qOn != null && ms < 120) jPt = ms; if (o) tEnd = ms;
    }
    const PR = Math.round(qOn - pOn), QRS = Math.round(jPt - qOn), QT = Math.round(tEnd - qOn), QTC = Math.round(QT / Math.sqrt(rrMean / 1000));
    // the last six seconds: electrocardiogram, pulse at the finger, breathing
    const TEND = Rt[NB - 1] + 0.36, T0 = TEND - 6, nz = rng(8); let drift = 0;
    const ecgAt = (t) => { let v = 0.015 * Math.sin(2 * Math.PI * FRESP * t + 2); for (let j = NB - 1; j >= 0 && Rt[j] > t - 0.7; j--) if (Rt[j] < t + 0.5) v += beat((t - Rt[j]) * 1000); return v; };
    const plethAt = (t) => { let v = 0; for (let j = NB - 1; j >= 0 && Rt[j] > t - 1.4; j--) { const d = (t - Rt[j]) * 1000; v += Math.exp(-((d - 360) ** 2) / (2 * 75 * 75)) + 0.33 * Math.exp(-((d - 640) ** 2) / (2 * 115 * 115)); } return v * (1 + 0.05 * resp(t)); };
    const ECG = []; for (let i = 0; i <= 3000; i++) { const t = T0 + i * 0.002; drift = drift * 0.7 + gauss(nz) * 0.004; ECG.push([t, ecgAt(t) + drift]); }
    const shown = []; for (let j = 0; j < NB; j++) if (Rt[j] > T0 + 0.02 && Rt[j] < TEND) shown.push(j);
    const SELB = NB - 2;                                                                // the beat enlarged below: the last one with its whole T wave and the pause after it

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "CARDIAC", items: [{ w: 200, col: C.blue, t: "BIOBED 2 · ADULT · AT REST" }, { w: 150, col: C.tan, t: "LEAD II" }, { flex: 1, kind: "big", t: "11:42:07" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "SICKBAY", items: [{ w: 230, col: C.tan, t: "SENSORS · 500 HZ" }, { w: 160, col: C.lilac, t: "DATA AGE 0 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "SUMMARY", st: "NOMINAL" },
        { flex: 1, col: C.orange, num: "02", name: "CARDIAC", st: "SINUS RHYTHM", cur: true },
        { flex: 1, col: C.lilac, num: "03", name: "LUNGS", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "04", name: "NEURAL", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "BLOOD", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "RECORD", st: "5 MIN" },
        { h: 52, col: C.tan, num: "B1", name: "LEAD", st: "II" },
        { h: 52, col: C.blue, num: "B2", name: "STRIP", st: "6 S" },
        { h: 52, col: C.steel, num: "B3", name: "BEAT", st: "LAST WHOLE" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const gw = W / 4;
    b.push(readout(X, 54, "HEART RATE · /MIN", fmt(HR, 0), { size: 36, st: `R-R MEAN ${fmt(rrMean, 0)} MS · 5 MIN` }));
    b.push(readout(X + gw, 54, "RHYTHM", "SINUS RHYTHM", { size: 36, st: "ONE P TO EACH QRS · PR CONSTANT" }));
    b.push(readout(X + 2 * gw, 54, "QTC · MS", String(QTC), { size: 36, st: `QT ${QT} · RATE CORRECTED · BAZETT` }));
    b.push(readout(X + 3 * gw, 54, "SPO2 · %", "98", { size: 36, st: "FINGER PULSE · STEADY" }));

    // ---------------------------------------------------------------- PL-3 rhythm strip and the two traces that share its time axis
    const LW = 880, EX0 = X + 48, EX1 = X + LW, PPS = (EX1 - EX0) / 6, PPMV = PPS * 0.4;       // 0.2 s and 0.5 mV are the same length: square grid
    const ex = (t) => EX0 + (t - T0) * PPS, EYB = 284, ey = (mv) => EYB - (mv + 0.5) * PPMV, EYT = ey(1.5);
    b.push(sec(X, 138, LW, "RHYTHM", C.blue, { sub: "LEAD II · GRID 0.2 S × 0.5 MV" }));
    const grid = (x0, x1, y0, y1, px, py, tA, tB, vA, vB, tz, vz) => {   // minor 0.04 s / 0.1 mV, major 0.2 s / 0.5 mV; tz, vz map to pixels
      const o = [];
      for (let k = Math.ceil(tA / 0.04 - 1e-6); k * 0.04 <= tB + 1e-6; k++) o.push(Ln(tz(k * 0.04), y0, tz(k * 0.04), y1, k % 5 ? C.faint : C.hair));
      for (let k = Math.ceil(vA / 0.1 - 1e-6); k * 0.1 <= vB + 1e-6; k++) o.push(Ln(x0, vz(k * 0.1), x1, vz(k * 0.1), k % 5 ? C.faint : C.hair));
      return o.join("");
    };
    b.push(grid(EX0, EX1, EYT, EYB, PPS, PPMV, 0, 6, -0.5, 1.5, (s) => EX0 + s * PPS, ey));
    b.push(tray(X, EYT - 5, LW, EYB - EYT + 10, { open: "r" }));
    // 1 mV calibration step, 0.2 s wide
    b.push(poly([[X + 8, ey(0)], [X + 13, ey(0)], [X + 13, ey(1)], [X + 13 + PPS * 0.2, ey(1)], [X + 13 + PPS * 0.2, ey(0)], [X + 45, ey(0)]], C.lilac, 1.3), lab(X + 13 + PPS * 0.1, ey(1) - 5, "1 MV", { a: "middle", size: 11 }), lab(X + 9, EYB - 4, "II", { size: 13 }));
    b.push(poly(ECG.map(([t, v]) => [ex(t), ey(v)]), C.tan, 1.4));
    // picks on each R, interval to the next between them
    shown.forEach((j, k) => {
      const x = ex(Rt[j]);
      b.push(Ln(x, EYT + 2, x, EYT + 9, C.lilac, 1.5));
      if (k > 0) b.push(T((x + ex(Rt[shown[k - 1]])) / 2, EYT + 11, fmt(RR[j], 0), 12, C.tan, { a: "middle" }));
    });
    b.push(lab(EX1 - 4, EYT + 11, "R-R · MS", { a: "end", size: 11 }));
    { const x0 = ex(Rt[SELB] - 0.35), x1 = ex(Rt[SELB] + 0.55); b.push(reticle(x0, EYT + 16, x1 - x0, EYB - EYT - 18, { len: 8, sw: 1.6 })); }
    // pulse at the finger, breathing
    const lane = (y0, h, name, fn, v0, v1) => {
      const a = []; for (let i = 0; i <= 600; i++) { const t = T0 + i * 0.01; a.push([ex(t), y0 + h - 4 - (fn(t) - v0) / (v1 - v0) * (h - 8)]); }
      for (let s = 0; s <= 6; s++) b.push(Ln(EX0 + s * PPS, y0, EX0 + s * PPS, y0 + h, C.hair));
      b.push(tray(X, y0, LW, h, { open: "r" }), lab(X + 9, y0 + h / 2 + 4, name, { size: 11 }), poly(a, C.tan, 1.3));
    };
    lane(EYB + 11, 40, "PULSE", plethAt, 0, 1.45);
    lane(EYB + 57, 40, "BREATH", resp, -1.15, 1.15);
    for (let s = 0; s <= 6; s++) b.push(study(EX0 + s * PPS, EYB + 111, s === 6 ? "NOW" : `−${6 - s} S`, { a: s === 6 ? "end" : "middle" }));

    // ---------------------------------------------------------------- one beat enlarged ×2, measured with calipers (AN-6)
    const LY = 412, BW = 290;
    b.push(sec(X, LY, BW, "BEAT", C.orange, { sub: "× 2" }));
    { const k = 2, pps = PPS * k, ppmv = PPMV * k, bx0 = X + 14, t0 = -0.35, t1 = 0.55, bx1 = bx0 + (t1 - t0) * pps, v0 = -0.4, v1 = 1.3, by1 = LY + 30 + (v1 - v0) * ppmv, by0 = LY + 30;
      const bx = (ms) => bx0 + (ms / 1000 - t0) * pps, by = (mv) => by1 - (mv - v0) * ppmv, r0 = Rt[SELB];
      b.push(grid(bx0, bx1, by0, by1, pps, ppmv, t0, t1, v0, v1, (s) => bx0 + (s - t0) * pps, by));
      b.push(tray(X, by0 - 6, bx1 - X + 8, by1 - by0 + 54, { open: "r", col: C.blue }));
      for (const ms of [pOn, qOn, jPt, tEnd]) b.push(Ln(bx(ms), by(beat(ms)) + 4, bx(ms), by1 + (ms === tEnd || ms === qOn ? 34 : 16), C.dim, 1, { dash: "1 3" }));
      const seg_ = ECG.filter(([t]) => t >= r0 + t0 && t <= r0 + t1).map(([t, v]) => [bx((t - r0) * 1000), by(v)]);
      b.push(poly(seg_, C.tan, 1.8));
      for (const [l, ms, mv, dx, dy] of [["P", -170, 0.15, 0, -9], ["Q", -22, -0.10, -9, 12], ["R", 0, 1.10, 12, 8], ["S", 24, -0.22, 9, 13], ["T", 250, 0.30, 0, -9]]) b.push(T(bx(ms) + dx, by(mv) + dy, l, 14, C.lilac, { a: "middle" }));
      b.push(caliper(bx(pOn), bx(qOn), by1 + 16, `PR ${PR}`, { col: C.tan }), caliper(bx(qOn), bx(jPt), by1 + 16, "", { col: C.tan }), T(bx(jPt) + 6, by1 + 20, `QRS ${QRS}`, 11, C.tan, { w: 600 }), caliper(bx(qOn), bx(tEnd), by1 + 34, `QT ${QT}`, { col: C.tan }));
      b.push(bracket(bx1 - pps * 0.2, bx1, by0 + 7, { dir: "up", h: 4, col: C.dim }), study(bx1 - pps * 0.1, by0 + 21, "0.2 S", { a: "middle" })); }

    // ---------------------------------------------------------------- RD-8 interval between beats, five minutes, fixed 600-1200 ms
    const TX = X + BW + 78, TX1 = X + LW - 36, TY0 = LY + 28, TY1 = TY0 + 108, ty = lin(600, 1200, TY1, TY0), tx = lin(0, DUR, TX, TX1);
    b.push(sec(X + BW + 30, LY, LW - BW - 30, "INTERVAL BETWEEN BEATS", C.lilac, { sub: "R-R · MS · 5 MIN" }));
    for (const v of [600, 800, 1000, 1200]) b.push(Ln(TX, ty(v), TX1, ty(v), v === 600 ? C.dim : C.hair), study(TX - 6, ty(v) + 4, fmt(v, 0), { a: "end" }), study(TX1 + 5, ty(v) + 4, fmt(60000 / v, 0) + (v === 1200 ? " /MIN" : "")));
    b.push(poly(RR.map((v, i) => [tx(Rt[i]), ty(clamp(v, 600, 1200))]), C.tan, 1), Ci(tx(Rt[NB - 1]), ty(RR[NB - 1]), 2.5, C.tan));
    for (let m = 0; m <= 5; m++) b.push(Ln(tx(m * 60), TY1, tx(m * 60), TY1 + 4, C.dim), study(tx(m * 60), TY1 + 16, m === 5 ? "NOW" : `−${5 - m} MIN`, { a: m === 0 ? "start" : m === 5 ? "end" : "middle" }));

    // ---------------------------------------------------------------- RD-4 range bars: marker on a fixed scale, normal range as a blue band
    const BAND = mix(C.blue, "#000000", 0.45);
    const rbar = (x, y, w, v, s0, s1, n0, n1, o = {}) => {
      const N = o.n ?? 36, gap = 1.5, sw = (w - gap * (N - 1)) / N, px = (q) => x + (q - s0) / (s1 - s0) * w, out = [];
      for (let i = 0; i < N; i++) { const q = s0 + (s1 - s0) * (i + 0.5) / N; out.push(R(x + i * (sw + gap), y, sw, 6, q >= n0 && q <= n1 ? BAND : C.off)); }
      out.push(R(px(v) - 1, y - 3, 2, 12, C.tan), bug(px(v), y - 3, "down", 4.5, C.tan));
      out.push(study(x, y + 19, String(s0)), study(x + w, y + 19, String(s1), { a: "end", col: n1 === s1 ? C.blue : C.dim }), study(px(n0), y + 19, String(n0), { a: "middle", col: C.blue }));
      if (n1 !== s1) out.push(study(px(n1), y + 19, String(n1), { a: "middle", col: C.blue }));
      return out.join("");
    };
    // intervals
    const IX = X + BW + 30, IW = 300, IY = TY1 + 34;
    b.push(lab(IX, IY, "INTERVALS · MS", { size: 13 }));
    [["PR", PR, 60, 300, 120, 200], ["QRS", QRS, 40, 160, 70, 110], ["QTC", QTC, 300, 500, 350, 440]].forEach(([l, v, s0, s1, n0, n1], i) => {
      const y = IY + 22 + i * 34;
      b.push(lab(IX, y + 7, l), rbar(IX + 40, y, IW - 92, v, s0, s1, n0, n1, { n: 30 }), T(IX + IW, y + 9, String(v), 20, C.tan, { a: "end" }));
    });
    // variability, from the same five minutes
    const VX = IX + IW + 36, VW = X + LW - VX;
    b.push(lab(VX, IY, "VARIABILITY · MS", { size: 13 }));
    b.push(list(VX, IY + 8, VW, [["R-R MEAN", fmt(rrMean, 0)], ["SDNN", fmt(sdnn, 0)], ["RMSSD", fmt(rmssd, 0)], ["QT", String(QT)]], { rowH: 25, size: 18 }));

    // ---------------------------------------------------------------- vital signs
    const RX = X + LW + 30, RW = X + W - RX;
    b.push(sec(RX, 138, RW, "VITAL SIGNS", C.tan));
    [["HEART RATE · /MIN", fmt(HR, 0), HR, 30, 150, 60, 100], ["BREATHING · /MIN", "14", 14, 0, 40, 12, 20], ["SPO2 · %", "98", 98, 85, 100, 95, 100], ["TEMPERATURE · °C", "36.6", 36.6, 34, 40, 36.1, 37.2],
      ["SYSTOLIC · MMHG", "118", 118, 60, 180, 90, 120], ["DIASTOLIC · MMHG", "76", 76, 40, 110, 60, 80]].forEach(([l, s, v, s0, s1, n0, n1], i) => {
      const y = 170 + i * 52;
      b.push(lab(RX, y + 9, l), T(RX + RW, y + 31, s, 24, C.tan, { a: "end" }), rbar(RX, y + 23, RW - 56, v, s0, s1, n0, n1, { n: 30 }));
    });

    // ---------------------------------------------------------------- PL-6 each interval against the next
    const PY = 488; b.push(sec(RX, PY, RW, "NEXT AGAINST LAST", C.lilac, { sub: "R-R · MS" }));
    { const S = 176, px0 = RX + RW - S, py0 = PY + 28, sx = lin(600, 1200, px0, px0 + S), sy = lin(600, 1200, py0 + S, py0), k = S / 600;
      b.push(tray(px0, py0, S, S, { open: "t" }));
      for (const v of [600, 800, 1000, 1200]) b.push(study(sx(v), py0 + S + 14, fmt(v, 0), { a: v === 1200 ? "end" : v === 600 ? "start" : "middle" }), study(px0 - 6, sy(v) + (v === 1200 ? 9 : v === 600 ? 0 : 4), fmt(v, 0), { a: "end" }));
      for (const v of [800, 1000]) b.push(Ln(sx(v), py0, sx(v), py0 + S, C.faint), Ln(px0, sy(v), px0 + S, sy(v), C.faint));
      b.push(Ln(sx(600), sy(600), sx(1200), sy(1200), C.hair));
      for (let i = 0; i < NB - 1; i++) b.push(Ci(sx(RR[i]), sy(RR[i + 1]), 1.3, C.tan, { op: 0.6 }));
      const cx = sx(rrMean), cy = sy(rrMean), q = Math.SQRT1_2;
      b.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(sd2 * k)}" ry="${n(sd1 * k)}" fill="none" stroke="${C.lilac}" stroke-width="1.3" transform="rotate(-45 ${n(cx)} ${n(cy)})"/>`);
      b.push(Ln(cx - sd2 * k * q, cy + sd2 * k * q, cx + sd2 * k * q, cy - sd2 * k * q, C.lilac, 1.3), Ln(cx - sd1 * k * q, cy - sd1 * k * q, cx + sd1 * k * q, cy + sd1 * k * q, C.lilac, 1.3));
      b.push(Ln(cx + sd2 * k * q, cy - sd2 * k * q, cx + 44, cy - 44, C.lilac, 1), lab(cx + 46, cy - 46, "SD2", { size: 11, a: "middle" }), T(cx + 46, cy - 58, fmt(sd2, 0), 16, C.tan, { a: "middle" }));
      b.push(Ln(cx - sd1 * k * q, cy - sd1 * k * q, cx - 40, cy - 40, C.lilac, 1), lab(cx - 44, cy - 44, "SD1", { size: 11, a: "middle" }), T(cx - 44, cy - 56, fmt(sd1, 0), 16, C.tan, { a: "middle" })); }

    // ---------------------------------------------------------------- AL-1
    b.push(alertBand(X, 722, W, 30, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Cardiac monitor: rhythm strip, one beat with measured intervals, beat-to-beat interval trend and scatter, vital signs on range bars");
  },
});
