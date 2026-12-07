"use strict";
// S3 · Seismic: one distant earthquake on one three-component station. Picks, the S − P interval as the route to distance, and an honest map of what one station can know.
PLATES.push({
  id: "s3", half: "science", level: 3, W: 1280, H: 800,
  title: "Seismic · event record",
  kicker: "Science · Level 3 instrument · 1280 × 800",
  intro: "Fourteen minutes of ground motion from a distant earthquake, on the vertical, north and east components. The gap between the first two arrivals gives the distance; the largest waves give the magnitude; one station alone cannot say where it was.",
  patterns: {
    "PL-3": "Three waveform trays on one fixed ±30 µm/s scale, so the components compare directly. The P and S picks run through all three.",
    "AN-6": "A caliper on the record measures S − P, and the same interval stands upright between the two travel-time curves at the only distance where it fits.",
    "FR-6": "Two captioned insets: the travel-time curves with the distance as caption, and the station map with the back azimuth.",
    "PL-5": "Spectrogram of the vertical on the same time axis, frequency on a log scale. The surface waves show as a ridge rising to the right: long periods arrive first.",
    "PL-2": "One NOW line through traces and spectrogram. Right of it nothing is drawn; the predicted surface-wave windows are sky and dashed.",
    "DG-9": "Station-centred map with a 10° graticule and a reticle on the station. The possible epicentres are a circle, not a point.",
    "AN-8": "Magnitude, back azimuth, depth and origin time rest on models and carry EST.",
    "AN-7": "The travel-time curves are fixed references in blue; the measurement fitted to them is tan.",
    "RD-17": "Event list: origin time worked back from the P arrival, back azimuth, depth, and the noise the picks stand on.",
    "AL-1": "The band is dark. A distant earthquake is a status, not an alert.",
  },
  rules: [
    ["G3", "One station gives a distance and a rough bearing, not a position. The map draws exactly that: a circle of radius 22.4° with a 30° sector marked EST, and no epicentre dot."],
    ["F3", "The spectrogram's values are read from its marginals: the spectrum at the cursor on the shared frequency axis, and the vertical trace above it on the shared time axis."],
    ["F4", "Frequency runs 0.02 to 2 Hz on a log axis with both decades ticked and labelled, so a ridge of constant slope means a steady change of period."],
    ["T6", "Measured to the left of NOW in tan; the windows where the model expects the surface waves are sky and dashed, and the waves arrive inside them."],
    ["A1", "What do I do, and by when? Nothing: the event is 2,490 km away and was not felt here. So it is a status, not an advisory: the band stays dark and the event shows as the state word on the SEISMIC block."],
  ],
  render() {
    const { C, T, R, Ln, Ci, P, lab, study, val, poly, frame, sec, tray, readout, list, bug, reticle, caliper, tag, alertBand, rampKey, field, lin, log, clamp, fmt, pad2, tw, rng, gauss } = LC;
    const b = [], D = Math.PI / 180, TAU = 2 * Math.PI;

    // ---------------------------------------------------------------- event and travel times
    const TT = [[10, 144, 258], [15, 213, 381], [20, 277, 501], [25, 325, 590], [30, 369, 669], [40, 458, 825]];   // distance °, P s, S s
    const interp = (d, k) => { for (let i = 1; i < TT.length; i++) if (d <= TT[i][0]) return TT[i - 1][k] + (TT[i][k] - TT[i - 1][k]) * (d - TT[i - 1][0]) / (TT[i][0] - TT[i - 1][0]); return TT[TT.length - 1][k]; };
    const DEG = 22.4, KM = DEG * 111.19, BAZ = 134, DEPTH = 18;
    const tP = interp(DEG, 1), tS = interp(DEG, 2), SP = tS - tP;              // the picks, s after origin
    // distance back from the measured S − P, by inverting the table
    let dist = 0; for (let i = 1; i < TT.length; i++) { const a = TT[i - 1][2] - TT[i - 1][1], z = TT[i][2] - TT[i][1]; if (SP >= a && SP <= z) dist = TT[i - 1][0] + (TT[i][0] - TT[i - 1][0]) * (SP - a) / (z - a); }
    const ORIGIN = 6 * 3600 + 12 * 60 + 42;                                    // UT seconds; shown as P pick − P travel time
    const ut = (t, d = 0) => { const s = ORIGIN + t, r = d ? Math.floor(s * 10 + 0.5) / 10 : Math.round(s); return `${pad2(r / 3600)}:${pad2((r % 3600) / 60)}` + (d === 0 ? `:${pad2(r % 60)}` : d < 0 ? "" : `:${(r % 60).toFixed(1).padStart(4, "0")}`); };
    const W0 = 268, W1 = 1108, NOW = 1048;                                     // record window and present, s after origin

    // ---------------------------------------------------------------- synthetic ground velocity, µm/s, 10 samples per second
    const rnd = rng(2253), DTS = 0.1, TS0 = 110, NS = Math.round((NOW - TS0) / DTS);
    const band = (K, f0, f1, rms) => { const c = []; for (let k = 0; k < K; k++) c.push([TAU * f0 * (f1 / f0) ** rnd(), TAU * rnd()]); const a = rms * Math.sqrt(2 / K); return (t) => { let s = 0; for (const [w, p] of c) s += Math.sin(w * t + p); return a * s; }; };
    const interpU = (tab, per) => { if (per >= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (per >= tab[i][0]) return tab[i][1] + (tab[i - 1][1] - tab[i][1]) * (per - tab[i][0]) / (tab[i - 1][0] - tab[i][0]); return tab[tab.length - 1][1]; };
    const U_R = [[70, 3.97], [60, 3.95], [50, 3.90], [40, 3.80], [30, 3.55], [25, 3.30], [20, 3.05], [16, 2.93], [13, 2.90], [11, 2.89]];   // Rayleigh group velocity, period s -> km/s
    const U_L = [[70, 4.42], [60, 4.40], [40, 4.25], [30, 4.05], [20, 3.75], [15, 3.55], [11, 3.42]];                                    // Love
    // dispersed wave train: each frequency arrives at distance / U(period). Phase is the running integral of the group delay.
    const train = (tab, fA, fB) => { const df = 1 / 2400, c = []; let ph = 0; for (let f = fA; f <= fB; f += df) { ph -= TAU * (KM / interpU(tab, 1 / f)) * df; const u = (f - fA) / (fB - fA); c.push([TAU * f, ph, Math.sin(Math.PI * u) ** 0.8 * (0.4 + u)]); }
      return (t, quad) => { let s = 0; for (const [w, p, a] of c) s += a * (quad ? Math.sin(w * t + p) : Math.cos(w * t + p)); return s; }; };
    const env = (t, t0, rise, fall, tail, tailT) => t < t0 ? 0 : (1 - Math.exp(-(t - t0) / rise)) * (Math.exp(-(t - t0) / fall) + tail * Math.exp(-(t - t0) / tailT));
    const noise = [0, 1, 2].map(() => { const a = band(40, 0.13, 0.22, 0.36), c = band(90, 0.3, 3, 0.09), d = band(70, 0.015, 0.1, 0.05); return (t) => a(t) + c(t) + d(t); });
    const pC = band(22, 0.6, 1.5, 1), pH = [band(16, 0.6, 1.5, 0.25), band(16, 0.6, 1.5, 0.25)], sH = band(20, 0.15, 0.45, 1), sV = band(20, 0.15, 0.45, 1);
    const coda = [0, 1, 2].map(() => band(90, 0.04, 0.14, 1)), rayl = train(U_R, 1 / 70, 1 / 11), love = train(U_L, 1 / 70, 1 / 11);
    const rN = Math.cos((BAZ + 180) * D), rE = Math.sin((BAZ + 180) * D), tN = -rE, tE = rN;   // radial (away from the source) and transverse unit vectors
    const raw = [new Float64Array(NS), new Float64Array(NS), new Float64Array(NS)], zr = new Float64Array(NS), hr = new Float64Array(NS), lv = new Float64Array(NS);
    const gate = (t, a, z) => { const u = clamp((t - a + 40) / 40), d = clamp((z + 60 - t) / 60); return u * u * (3 - 2 * u) * d * d * (3 - 2 * d); };   // nothing arrives before the fastest period can
    for (let i = 0; i < NS; i++) { const t = TS0 + i * DTS, gR = gate(t, KM / 3.97, KM / 2.89), gL = gate(t, KM / 4.42, KM / 3.42); zr[i] = gR && gR * rayl(t, false); hr[i] = gR && gR * rayl(t, true); lv[i] = gL && gL * love(t, false); }
    const peak = (a) => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0), kR = 22.7 / peak(zr), kL = 33 / peak(lv);
    for (let i = 0; i < NS; i++) {
      const t = TS0 + i * DTS, p = 2.5 * env(t, tP, 2.5, 30, 0.12, 160) * pC(t), eS = env(t, tS, 5, 50, 0.15, 200), sh = 4.4 * eS * sH(t), sv = 2.4 * eS * sV(t);
      const eC = 2.4 * env(t, 800, 40, 170, 0, 1), eP = env(t, tP, 2.5, 30, 0.12, 160);
      const rad = 0.52 * p + sv + 0.68 * kR * hr[i], tra = sh + kL * lv[i];
      raw[0][i] = noise[0](t) + 0.86 * p + 0.5 * sv + kR * zr[i] + eC * coda[0](t);
      raw[1][i] = noise[1](t) + rad * rN + tra * tN + eP * pH[0](t) + eC * coda[1](t);
      raw[2][i] = noise[2](t) + rad * rE + tra * tE + eP * pH[1](t) + eC * coda[2](t);
    }
    const iOf = (t) => Math.round((t - TS0) / DTS), rmsOf = (a, t0, t1) => { let s = 0; for (let i = iOf(t0); i < iOf(t1); i++) s += a[i] * a[i]; return Math.sqrt(s / (iOf(t1) - iOf(t0))); };
    const noiseZ = rmsOf(raw[0], TS0, tP - 2);
    let pgv = 0, pgvC = 0, pgvT = 0, zPk = 0, zPkT = 0;
    raw.forEach((a, c) => { for (let i = iOf(W0); i < NS; i++) { const v = Math.abs(a[i]); if (v > pgv) { pgv = v; pgvC = c; pgvT = TS0 + i * DTS; } if (!c && v > zPk) { zPk = v; zPkT = TS0 + i * DTS; } } });
    const MS = Math.log10(zPk / TAU) + 1.66 * Math.log10(dist) + 3.3;           // surface-wave magnitude from the peak vertical velocity
    // back azimuth from P-wave polarisation: the horizontal motion that moves with the vertical points away from the source
    let ez = 0, nz = 0; for (let i = iOf(tP); i < iOf(tP + 12); i++) { ez += raw[2][i] * raw[0][i]; nz += raw[1][i] * raw[0][i]; }
    const bazEst = (Math.atan2(ez, nz) / D + 180 + 360) % 360, BAZ_ERR = 15;
    const pSlow = (TT[3][1] - TT[2][1]) / 5 / 111.19, depthLag = 2 * DEPTH * Math.sqrt(1 - (pSlow * 6.0) ** 2) / 6.0;   // depth-phase delay for 18 km, crust 6.0 km/s

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "SEISMIC · EVENT RECORD", items: [{ w: 210, col: C.blue, t: "STATION 46.5°N 8.5°E" }, { w: 190, col: C.tan, t: `EVENT ${ut(0)} UT` }, { flex: 1, kind: "big", t: ut(NOW) }, { w: 80, kind: "cap", col: C.orange, t: "UT" }] },
      bottom: { col: C.blue, arm: 330, label: "SCIENCE", items: [{ w: 240, col: C.tan, t: "SEISMOMETER · 3 AXIS · 10 HZ" }, { w: 170, col: C.lilac, t: `RECORD T+${pad2(NOW / 60)}:${pad2(NOW % 60)}` }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.tan, num: "01", name: "SURVEY", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "02", name: "SIGNAL", st: "STANDBY" },
        { flex: 1, col: C.lilac, num: "03", name: "SPECTRUM", st: "STANDBY" },
        { flex: 1, col: C.orange, num: "04", name: "SEISMIC", st: "EVENT", cur: true },
        { flex: 1, col: C.steel, num: "05", name: "PARTICLES", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ARCHIVE", st: "NOMINAL" },
        { h: 52, col: C.tan, num: "B1", name: "RECORD", st: "14 MIN" },
        { h: 52, col: C.blue, num: "B2", name: "BAND", st: "0.02–2 HZ" },
        { h: 52, col: C.steel, num: "B3", name: "CURSOR", st: "PEAK Z" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;
    const CN = ["Z", "N", "E"], UM = "µM/S";

    // ---------------------------------------------------------------- glance strip
    const cw = (W - 3 * 16) / 4, gx = (i) => X + i * (cw + 16);
    b.push(readout(gx(0), 56, "DISTANCE", fmt(dist, 1), { size: 36, u: "°", st: `${fmt(Math.round(dist * 11.119) * 10, 0)} KM · FROM S − P` }));
    b.push(readout(gx(1), 56, "S − P", fmt(SP, 1), { size: 36, u: "S", st: `P ${ut(tP, 1)} · S ${ut(tS, 1)}` }));
    b.push(readout(gx(2), 56, "MAGNITUDE", fmt(MS, 1), { size: 36, st: `SURFACE WAVE · Z PEAK ${fmt(zPk, 1)} ${UM}` }), tag(gx(2) + 12 + tw("MAGNITUDE", 12, 600, 0.4) + 8, 67, "EST"));
    b.push(readout(gx(3), 56, "PEAK GROUND VELOCITY", fmt(pgv, 1), { size: 36, u: UM, st: `${CN[pgvC]} · ${ut(pgvT)} UT` }));

    // ---------------------------------------------------------------- waveform trays (PL-3) on one time axis
    const TX0 = X + 56, TX1 = 812, sx = lin(W0, W1, TX0, TX1), xN = sx(NOW), HALF = 36, FS = 30, xP = sx(tP), xS = sx(tS);
    b.push(sec(X, 125, 900 - X, "GROUND VELOCITY", C.blue, { sub: `${UM} · ALL ±${FS}`, from: 0.5 }));
    const cy = [208, 306, 404], dash = (x0, x1, y, text) => { b.push(P(`M${x0} ${y + 5} L${x0} ${y} L${x1} ${y} L${x1} ${y + 5}`, { stroke: C.sky, sw: 1.3, dash: "5 3" }), T(x1 + 7, y + 6, text, 11, C.sky, { w: 600 })); };
    raw.forEach((a, c) => {
      const y0 = cy[c] - HALF - 16, sy = (v) => cy[c] - clamp(v, -FS - 1, FS + 1) * HALF / FS, pts = [];
      b.push(tray(X + 6, y0, TX1 - X, 2 * HALF + 22, { r: 8, sw: 1.2 }), T(X + 18, cy[c] + 7, CN[c], 20, C.lilac));
      const pk = peak(a.subarray(iOf(W0)));
      b.push(lab(TX1 + 16, cy[c] - 8, "PEAK"), val(TX1 + 16, cy[c] + 14, fmt(pk, 1), 18, C.tan));
      b.push(Ln(TX0, cy[c], TX1, cy[c], C.faint), Ln(TX0 - 4, sy(FS), TX0, sy(FS), C.dim), Ln(TX0 - 4, sy(-FS), TX0, sy(-FS), C.dim), Ln(TX0 - 4, cy[c], TX0, cy[c], C.dim));
      if (!c) b.push(study(TX0 - 7, sy(FS) + 4, "+" + FS, { a: "end" }), study(TX0 - 7, sy(-FS) + 4, "−" + FS, { a: "end" }));
      const per = (W1 - W0) / DTS / ((TX1 - TX0) * 2);                          // samples per half pixel
      for (let k = 0; k < (xN - TX0) * 2; k++) { let lo = 1e9, hi = -1e9; for (let i = iOf(W0) + Math.floor(k * per); i < Math.min(NS, iOf(W0) + Math.floor((k + 1) * per) + 1); i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } if (hi >= lo) pts.push([TX0 + k / 2, sy(k % 2 ? lo : hi)], [TX0 + k / 2 + 0.25, sy(k % 2 ? hi : lo)]); }
      b.push(poly(pts, C.tan, 0.9));
    });
    // picks, and the interval between them
    const yT = cy[0] - HALF - 16, yB = cy[2] + HALF + 8;
    b.push(Ln(xP, yT + 4, xP, yB, C.tan, 1.2), Ln(xS, yT + 4, xS, yB, C.tan, 1.2));
    b.push(T(xP - 6, yT + 16, "P", 15, C.tan, { a: "end" }), T(xS + 6, yT + 16, "S", 15, C.tan));
    b.push(caliper(xP, xS, yT + 11, `S − P ${fmt(SP, 1)} S`, { col: C.tan, h: 5 }));
    // where the model expects the surface waves, given the distance
    dash(sx(KM / 3.9), sx(KM / 2.9), yT + 8, "RAYLEIGH 3.9–2.9 KM/S");
    dash(sx(KM / 4.4), sx(KM / 3.4), cy[1] - HALF - 8, "LOVE 4.4–3.4 KM/S");

    // ---------------------------------------------------------------- spectrogram of Z (PL-5), log frequency, with the spectrum at the cursor
    const SY0 = 470, SY1 = 666, FLO = 0.02, FHI = 2, NF = 72, NC = Math.floor((xN - TX0) / 2), fy = log(FLO, FHI, SY1, SY0), fOf = (j) => FHI * (FLO / FHI) ** ((j + 0.5) / NF);
    const DB0 = -30, DB1 = 30, z = raw[0];
    const amp = (tc, fq) => { const sg = 0.9 / fq, step = Math.max(1, Math.floor(1 / (fq * 12 * DTS))), i0 = Math.max(0, iOf(tc - 3 * sg)), i1 = Math.min(NS - 1, iOf(tc + 3 * sg)); let re = 0, imv = 0, sw = 0;
      for (let i = i0; i <= i1; i += step) { const t = TS0 + i * DTS, w = Math.exp(-((t - tc) ** 2) / (2 * sg * sg)); re += z[i] * w * Math.cos(TAU * fq * t); imv += z[i] * w * Math.sin(TAU * fq * t); sw += w; } return 2 * Math.hypot(re, imv) / sw; };
    const SG = []; for (let j = 0; j < NF; j++) { const row = new Float64Array(NC); for (let i = 0; i < NC; i++) row[i] = 20 * Math.log10(amp(W0 + (i + 0.5) * 2 * (W1 - W0) / (TX1 - TX0), fOf(j)) + 1e-6); SG.push(row); }
    b.push(lab(X, SY0 - 8, "VERTICAL · SPECTROGRAM · HZ"));
    b.push(field(TX0, SY0, NC * 2, SY1 - SY0, NC, NF, (i, j) => clamp((SG[j][i] - DB0) / (DB1 - DB0)), { smooth: true }));
    b.push(Ln(TX0, SY0, TX1, SY0, C.hair), Ln(TX0, SY1, TX1, SY1, C.hair), Ln(TX1, SY0, TX1, SY1, C.hair));
    for (const v of [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 2]) { const dec = v === 0.1 || v === 1, lb = dec || v === 0.02 || v === 2;
      b.push(Ln(TX0 - (dec ? 7 : lb ? 5 : 3), fy(v), TX0, fy(v), dec ? C.lilac : C.dim)); if (lb) b.push(T(TX0 - 10, fy(v) + 4, String(v), 11, dec ? C.lilac : C.dim, { a: "end", w: 600 })); }
    b.push(Ln(xP, SY0, xP, SY1, C.tan, 1, { op: 0.45 }), Ln(xS, SY0, xS, SY1, C.tan, 1, { op: 0.45 }));
    b.push(lab(TX0 + 8, fy(0.17) - 12, "MICROSEISM 6 S"));
    // the same axis in period, written in the empty strip right of NOW
    for (const per of [1, 2, 5, 10, 20, 40]) b.push(Ln(TX1 - 4, fy(1 / per), TX1, fy(1 / per), C.dim), study(TX1 - 7, fy(1 / per) + 4, `${per} S`, { a: "end" }));
    // cursor (the selection) at the vertical peak, and NOW
    const xC = sx(zPkT), ic = Math.min(NC - 1, Math.floor((xC - TX0) / 2));
    b.push(Ln(xC, SY0 - 5, xC, SY1, C.orange, 1), bug(xC, SY0 - 4, "down", 4, C.orange), T(xC + 8, SY0 - 8, `CURSOR ${ut(zPkT)}`, 11, C.orange, { w: 600 }));
    b.push(Ln(xN, yT - 4, xN, SY1 + 4, C.orange, 1.5), T(xN, yT - 8, "NOW", 12, C.orange, { a: "middle" }));
    const mins = []; for (let s = Math.ceil((ORIGIN + W0) / 60) * 60; s <= ORIGIN + W1; s += 60) mins.push(s - ORIGIN);
    for (const t of mins) b.push(Ln(sx(t), SY1, sx(t), SY1 + 4, C.dim), study(sx(t), SY1 + 16, ut(t, -1), { a: "middle" }));
    b.push(study(TX0 - 10, SY1 + 16, "UT", { a: "end" }));
    // marginal: spectrum at the cursor, on the field's frequency axis; its level axis is the ramp key
    const MX0 = TX1 + 16, MX1 = 900, mx = lin(DB0, DB1, MX0, MX1), sl = []; for (let j = 0; j < NF; j++) sl.push([mx(clamp(SG[j][ic], DB0, DB1)), fy(fOf(j))]);
    b.push(lab(MX0, SY0 - 8, "AT CURSOR · DB"));
    for (const d of [-20, 0, 20]) b.push(Ln(mx(d), SY0, mx(d), SY1 + 3, d ? C.faint : C.hair), study(mx(d), SY1 + 24, d ? (d < 0 ? "−" : "+") + Math.abs(d) : "0", { a: "middle" }));
    b.push(rampKey(MX0, SY1 + 4, MX1 - MX0, 6), poly(sl, C.tan, 1.3));
    let jp = 0; for (let j = 0; j < NF; j++) if (SG[j][ic] > SG[jp][ic]) jp = j;
    b.push(T(MX1, fy(fOf(jp)) - 20, `${fmt(1 / fOf(jp), 0)} S`, 12, C.tan, { a: "end" }), study(MX1, SY1 + 38, `RE 1 ${UM}`, { a: "end" }));

    // ---------------------------------------------------------------- inset 1: travel times, with the measured interval fitted between the curves (FR-6)
    const RX = 920, RW = 1260 - RX, qx0 = RX + 44, qx1 = RX + 232, qy0 = 316, qy1 = 156, qx = lin(10, 40, qx0, qx1), qy = lin(0, 900, qy0, qy1);
    b.push(tray(RX, 130, RW, 222, { label: "TRAVEL TIME · MIN" }));
    for (const m of [0, 5, 10, 15]) b.push(Ln(qx0, qy(m * 60), qx1, qy(m * 60), m ? C.faint : C.hair), study(qx0 - 7, qy(m * 60) + 4, String(m), { a: "end" }));
    for (const d of [10, 20, 30, 40]) b.push(Ln(qx(d), qy0, qx(d), qy0 + 4, C.dim), study(qx(d), qy0 + 16, d + "°", { a: "middle" }));
    b.push(poly(TT.map((r) => [qx(r[0]), qy(r[1])]), C.blue, 1.5), poly(TT.map((r) => [qx(r[0]), qy(r[2])]), C.blue, 1.5));
    b.push(T(qx1 + 6, qy(TT[5][1]) + 4, "P", 13, C.blue), T(qx1 + 6, qy(TT[5][2]) + 4, "S", 13, C.blue));
    const xd = qx(dist);
    b.push(Ln(xd, qy(tP), xd, qy0, C.dim, 1, { dash: "2 3" }), Ln(xd, qy(tS), xd, qy(tP), C.tan, 1.6), Ln(xd - 5, qy(tS), xd + 5, qy(tS), C.tan, 1.6), Ln(xd - 5, qy(tP), xd + 5, qy(tP), C.tan, 1.6));
    b.push(T(xd - 8, (qy(tS) + qy(tP)) / 2 + 4, `${fmt(SP, 1)} S`, 12, C.tan, { a: "end" }), bug(xd, qy0 + 1, "up", 4, C.tan));
    b.push(lab(RX + RW - 12, 298, "DISTANCE", { a: "end" }), val(RX + RW - 12, 334, fmt(dist, 1), 34, C.tan, { a: "end", u: "°" }));

    // ---------------------------------------------------------------- inset 2: station map (DG-9). One station: a circle and a sector, never a dot (G3).
    const MY = 364, MH = 232, mcx = RX + 128, mcy = MY + 126, MR = 92, RNG = 30, LAT0 = 46.5, LON0 = 8.5, kk = MR / RNG;
    b.push(tray(RX, MY, RW, MH, { label: "STATION MAP · 10° GRID" }));
    const proj = (la, lo) => { const cc = Math.sin(LAT0 * D) * Math.sin(la * D) + Math.cos(LAT0 * D) * Math.cos(la * D) * Math.cos((lo - LON0) * D), c = Math.acos(clamp(cc, -1, 1)) / D;
      const az = Math.atan2(Math.sin((lo - LON0) * D) * Math.cos(la * D), Math.cos(LAT0 * D) * Math.sin(la * D) - Math.sin(LAT0 * D) * Math.cos(la * D) * Math.cos((lo - LON0) * D)); return [mcx + c * kk * Math.sin(az), mcy - c * kk * Math.cos(az), c]; };
    const gl = (fn, a, z, st) => { let run = []; for (let v = a; v <= z + 1e-6; v += st) { const p = fn(v); if (p[2] <= RNG) run.push(p); else { if (run.length > 1) b.push(poly(run, C.hair, 1)); run = []; } } if (run.length > 1) b.push(poly(run, C.hair, 1)); };
    for (let la = 20; la <= 70; la += 10) gl((lo) => proj(la, lo), -50, 70, 0.5);
    for (let lo = -40; lo <= 60; lo += 10) gl((la) => proj(la, lo), 10, 80, 0.25);
    b.push(Ci(mcx, mcy, MR, "none", { stroke: C.hair, sw: 1 }));
    for (const la of [30, 40, 50, 60]) { const p = proj(la, LON0 - (la === 60 ? 46 : la === 50 ? 40 : la === 40 ? 33 : 26)); if (p[2] < RNG + 6) b.push(study(mcx - Math.sqrt(Math.max(0, MR * MR - (p[1] - mcy) ** 2)) - 5, p[1] + 4, `${la}°N`, { a: "end" })); }
    b.push(study(mcx, mcy - MR - 5, "N", { a: "middle", col: C.lilac }));
    // locus of possible epicentres and the polarisation sector
    const rr = dist * kk, pa = (az, r) => [mcx + r * Math.sin(az * D), mcy - r * Math.cos(az * D)], a0 = bazEst - BAZ_ERR, a1 = bazEst + BAZ_ERR, arc = [];
    for (let a = a0; a <= a1 + 1e-6; a += 1) arc.push(pa(a, rr));
    b.push(Ci(mcx, mcy, rr, "none", { stroke: C.tan, sw: 1.2 }), Ln(mcx, mcy, ...pa(a0, rr), C.dim, 1, { dash: "2 3" }), Ln(mcx, mcy, ...pa(a1, rr), C.dim, 1, { dash: "2 3" }), poly(arc, C.tan, 4));
    b.push(T(...pa(38, rr + 6), `${fmt(dist, 1)}°`, 12, C.tan), tag(pa(bazEst, rr + 9)[0], pa(bazEst, rr + 9)[1] + 10, "EST"));
    b.push(P(`M${mcx} ${mcy - 5} L${mcx + 5} ${mcy + 4} L${mcx - 5} ${mcy + 4} Z`, { fill: C.tan }), reticle(mcx - 10, mcy - 11, 20, 20, { len: 5, sw: 1.6 }), study(mcx - 14, mcy + 4, "STATION", { a: "end", col: C.lilac }));
    b.push(lab(RX + RW - 12, MY + MH - 54, "BACK AZIMUTH", { a: "end" }), tag(RX + RW - 12 - tw("BACK AZIMUTH", 12, 600, 0.4) - tw("EST", 11, 600) - 16, MY + MH - 54, "EST"), val(RX + RW - 12, MY + MH - 18, fmt(bazEst, 0), 34, C.tan, { a: "end", u: "°" }));

    // ---------------------------------------------------------------- event list (RD-17)
    const LY = 608, rows = [
      ["ORIGIN TIME · UT", ut(tP - interp(dist, 1), 1), {}, 1],
      ["BACK AZIMUTH · P POLARISATION", `${fmt(bazEst, 0)} ± ${BAZ_ERR}`, { u: "°" }, 1],
      [`DEPTH · PHASE +${fmt(depthLag, 1)} S`, String(DEPTH), { u: "KM" }, 1],
      ["NOISE · Z RMS BEFORE P", fmt(noiseZ, 2), { u: UM }, 0],
    ];
    b.push(list(RX, LY, RW, rows, { rowH: 25, size: 18 }));
    rows.forEach(([l, , , e], i) => { if (e) b.push(tag(RX + 12 + tw(l, 12, 600, 0.4) + 8, LY + i * 25 + 17.5, "EST")); });

    // ---------------------------------------------------------------- alert band: a distant event is status, not an alert
    b.push(alertBand(X, 716, W, 34, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Seismic event record: three-component seismogram with P and S picks, spectrogram, travel-time curves, station map with distance circle");
  },
});
