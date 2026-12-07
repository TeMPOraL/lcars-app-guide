"use strict";
// S9 · Ocean: equatorial Pacific sea-surface temperature anomaly as a longitude-time field (a Hovmöller diagram) on the diverging ramp.
// The data is a delayed-oscillator model of the El Niño cycle (Suarez and Schopf 1988: dT/dt = T - T^3 - a T(t - d)), with noise, scaled so that its mean period is 3.8 years.
PLATES.push({
  id: "s9", half: "science", level: 2, W: 1280, H: 800,
  title: "Equatorial Pacific",
  kicker: "Science · Level 2 · 1280 × 800 · study plate",
  intro: "Seven years of sea-surface temperature anomaly along the equator, with a twelve-month model forecast. Warm and cold episodes show as tan and sky tongues spreading east. The data comes from a delayed-oscillator model of the El Niño cycle, not from observations.",
  patterns: {
    "PL-9": "Field: longitude across (west on the left, as on a map), months down, anomaly as colour on a fixed ±3 °C scale.",
    "CL-3": "The diverging ramp: sky below the long-term mean, tan above, dark where there is no anomaly, so a normal ocean is a dark screen.",
    "PL-10": "The index beside the field shares its time axis, and the profile under it shares its longitude axis: both are averages of the field itself.",
    "PL-2": "NOW is a horizontal line here because time runs down. Below it the field is empty and only the model's forecast of the index continues, dashed.",
    "PL-6": "Phase inset: the index against itself eleven months (about a quarter cycle) earlier. The cycle shows as a loop, and the present state as a point on it.",
    "FR-6": "The phase loop sits in a tray with the cycle's period as its caption number.",
    "AN-2": "The four standard index regions are brackets on the longitude axis; the one the index uses is in the focus colour.",
    "AN-7": "The ±0.5 °C episode thresholds are reference lines on the index.",
    "RD-16": "Episode table: kind, onset, peak and length, derived from the index, with a summary line.",
    "AN-8": "Everything that comes from the model run forward is tagged MODEL.",
  },
  rules: [
    ["F1", "The diverging ramp has no yellow and no red. A strong El Niño is bright tan, not an alarm."],
    ["F3", "The field gives the shape; the two marginals give the numbers. The index is the mean of the field between the orange brackets."],
    ["T6", "When the other axis is geography, time runs down the page: oldest at the top, NOW near the bottom, forecast below it."],
    ["F5", "The forecast is sky and dashed, and continues from the measured line without a break in position."],
    ["C8", "Orange marks NOW, the present point on the phase loop and the region the index is taken from."],
  ],
  render() {
    const { C, T, R, Ln, P, Ci, lab, study, val, frame, sec, readout, tray, bracket, alertBand, field, rampDiv, fmt, lin, poly, tag, tw, clamp } = LC;
    const b = [], W = 1280;

    // ---- model: delayed oscillator, integrated with weak noise; the forecast continues it without noise
    const a = 0.75, del = 2, dt = 0.02, nd = Math.round(del / dt), N = 90000, rnd = LC.rng(5), Tm = new Float64Array(N + nd + 1);
    Tm.fill(0.1, 0, nd + 1);
    for (let i = nd; i < N + nd; i++) Tm[i + 1] = Tm[i] + dt * (Tm[i] - Tm[i] ** 3 - a * Tm[i - nd]) + 0.1 * Math.sqrt(dt) * LC.gauss(rnd);
    const ups = []; for (let i = nd + 20000; i < N + nd; i++) if (Tm[i] < 0 && Tm[i + 1] >= 0) { if (!ups.length || i - ups[ups.length - 1] > nd) ups.push(i); }
    const period = (ups[ups.length - 1] - ups[0]) / (ups.length - 1) * dt, YR = 3.8 / period, spm = Math.round(1 / 12 / (dt * YR));   // model units per cycle; steps per month
    const PAST = 84, FUT = 12;
    // "now": a clean up-crossing of +0.5 (model units) late in the run, i.e. a warm event getting under way
    let i0 = 0; for (let i = N + nd - spm * 30; i > nd + spm * (PAST + 40); i--) if (Tm[i] < 0.5 && Tm[i + 1] >= 0.5 && Tm[i + spm * 3] > 0.75 && Tm[i - spm * 5] < 0.1) { i0 = i + spm * 5; break; }
    const Fc = Float64Array.from(Tm.slice(0, i0 + 1)), fut = new Float64Array(i0 + spm * (FUT + 8) + 2); fut.set(Fc);
    for (let i = i0; i < fut.length - 1; i++) fut[i + 1] = fut[i] + dt * (fut[i] - fut[i] ** 3 - a * fut[i - nd]);
    const raw = (k) => { const i = i0 + Math.round(k * spm); return i <= i0 ? Tm[i] : fut[Math.min(fut.length - 1, i)]; };   // k in months from now (may be fractional)
    let mx = 0; for (let k = -PAST - 6; k <= 0; k++) mx = Math.max(mx, Math.abs(raw(k)));
    const S = 2.3 / mx;
    // spatial structure: a tongue centred at 130° W that lags the west by up to five months; weak opposite sign in the far west
    const L0 = 120, L1 = 280, lagOf = (lon) => (lon - L0) * 0.03;
    const anom = (lon, k) => { const g = Math.exp(-(((lon - 232) / 40) ** 2)), w = -0.22 * Math.exp(-(((lon - 135) / 22) ** 2));
      return S * raw(k - lagOf(lon)) * (g + w) + 0.16 * Math.sin(lon * 0.11 + k * 0.9 + 1.3) * Math.sin(k * 0.37 + lon * 0.02 + 0.4); };
    const nino = (k) => { let s = 0, n = 0; for (let lon = 190; lon <= 240; lon += 2) { s += anom(lon, k); n++; } return s / n; };   // Niño 3.4: 170° W to 120° W
    const idx = []; for (let k = -PAST; k <= FUT; k++) idx.push([k, nino(k)]);
    const now = nino(0), rate = now - nino(-1);
    // episodes: runs of five months or more beyond ±0.5
    const eps = []; let cur = null;
    for (const [k, v] of idx.filter(([k]) => k <= 0)) { const s = v >= 0.5 ? 1 : v <= -0.5 ? -1 : 0;
      if (cur && s !== cur.s) { if (cur.s && cur.k1 - cur.k0 + 1 >= 5) eps.push(cur); cur = null; }
      if (s && !cur) cur = { s, k0: k, k1: k, pk: v, kp: k }; else if (cur) { cur.k1 = k; if (Math.abs(v) > Math.abs(cur.pk)) { cur.pk = v; cur.kp = k; } } }
    if (cur && cur.s && cur.k1 - cur.k0 + 1 >= 3) { cur.open = true; eps.push(cur); }
    let fpk = [0, now]; for (let k = 0; k <= FUT; k++) { const v = nino(k); if (v > fpk[1]) fpk = [k, v]; }

    const f = frame({
      W, H: 800,
      top: { col: C.blue, arm: 330, label: "OCEAN · PACIFIC", items: [{ w: 170, col: C.lilac, t: "5° S – 5° N MEAN" }, { w: 150, col: C.tan, t: "84 + 12 MONTHS" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.lilac, arm: 330, label: "EARTH OBS", items: [{ w: 210, col: C.tan, t: "DELAYED OSCILLATOR · A 0.75" }, { w: 150, col: C.blue, t: "MONTHLY MEANS" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "MODEL" }] },
      side: [
        { h: 84, col: C.orange, num: "01", name: "OCEAN", st: now >= 0.5 ? "EL NIÑO" : now <= -0.5 ? "LA NIÑA" : "NEUTRAL", cur: true },
        { h: 64, col: C.lilac, num: "02", name: "ATMOS" }, { h: 64, col: C.blue, num: "03", name: "ICE" }, { h: 64, col: C.tan, num: "04", name: "LAND" },
        { flex: 1, col: C.steel },
        { h: 56, col: C.tan, num: "B1", name: "PACIFIC" }, { h: 56, col: LC.mute(C.lilac, 0.55), num: "B2", name: "ATLANTIC", ink: C.lilac }, { h: 56, col: LC.mute(C.blue, 0.55), num: "B3", name: "INDIAN", ink: C.blue },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, IW = f.inner.w;

    // ---- PL-9 field
    const FX = X + 64, FY = 112, FW = 496, MH = 5, FH = (PAST + FUT) * MH, nowY = FY + PAST * MH;
    const lx = lin(L0, L1, FX, FX + FW), ky = (k) => nowY + k * MH;
    b.push(sec(X, 52, 730, "SURFACE TEMPERATURE ANOMALY", C.blue, { sub: "°C", from: 0.86 }));
    const kx = X + 440; for (let i = 0; i < 48; i++) b.push(R(kx + i * 3, 57, 3.2, 8, rampDiv(-1 + 2 * (i + 0.5) / 48)));
    b.push(study(kx - 6, 66, "−3", { a: "end" }), study(kx + 150, 66, "+3"));
    b.push(field(FX, FY, FW, PAST * MH, 80, PAST, (i, j) => clamp(anom(L0 + (i + 0.5) * 2, j - PAST + 0.5) / 3, -1, 1), { ramp: rampDiv, smooth: true }));
    b.push(R(FX, FY, FW, FH, "none", { stroke: C.hair, sw: 1 }));
    for (let y = -7; y <= 1; y++) { const yy = ky(y * 12); b.push(Ln(FX - 5, yy, FX, yy, C.dim), study(FX - 9, yy + 4, y === 0 ? "" : y < 0 ? `−${-y} Y` : "+1 Y", { a: "end", col: y > 0 ? C.sky : C.dim })); }
    const lonName = (l) => l === 180 ? "180°" : l < 180 ? `${l}° E` : `${360 - l}° W`;
    for (const l of [120, 150, 180, 210, 240, 270]) b.push(Ln(lx(l), FY + FH, lx(l), FY + FH + 4, C.dim), study(lx(l), FY + FH + 16, lonName(l), { a: "middle" }));
    // index regions as brackets on the longitude axis
    b.push(bracket(lx(160), lx(210), FY - 6, { dir: "up", h: 4, col: C.lilac }), study(lx(185), FY - 10, "NIÑO 4", { a: "middle", col: C.lilac }));
    b.push(bracket(lx(210), lx(270), FY - 6, { dir: "up", h: 4, col: C.lilac }), study(lx(248), FY - 10, "NIÑO 3", { a: "middle", col: C.lilac }));
    b.push(bracket(lx(270), lx(280), FY - 6, { dir: "up", h: 4, col: C.lilac }), study(lx(275), FY - 10, "1+2", { a: "middle", col: C.lilac }));
    b.push(bracket(lx(190), lx(240), FY - 24, { dir: "up", h: 4, col: C.orange }), T(lx(215), FY - 28, "NIÑO 3.4", 11, C.orange, { a: "middle", w: 600 }));
    b.push(Ln(lx(190), FY, lx(190), nowY, C.orange, 1, { dash: "1 5", op: 0.7 }), Ln(lx(240), FY, lx(240), nowY, C.orange, 1, { dash: "1 5", op: 0.7 }));

    // ---- index marginal, sharing the time axis
    const IX = FX + FW + 18, IWd = 150, ix = lin(-3, 3, IX, IX + IWd);
    b.push(lab(IX, FY - 24, "NIÑO 3.4 INDEX · °C"));
    for (const v of [-3, 0, 3]) b.push(study(ix(v), FY - 8, v > 0 ? "+3" : v < 0 ? "−3" : "0", { a: "middle" }));
    b.push(Ln(ix(0), FY, ix(0), FY + FH, C.dim), Ln(ix(0.5), FY, ix(0.5), FY + FH, C.blue, 1, { dash: "2 4" }), Ln(ix(-0.5), FY, ix(-0.5), FY + FH, C.blue, 1, { dash: "2 4" }));
    const pastPts = idx.filter(([k]) => k <= 0).map(([k, v]) => [ix(v), ky(k)]), futPts = idx.filter(([k]) => k >= 0).map(([k, v]) => [ix(v), ky(k)]);
    const side = (sgn, col) => `<polygon points="${LC.pts([[ix(0), FY], ...idx.filter(([k]) => k <= 0).map(([k, v]) => [ix(sgn > 0 ? Math.max(0, v) : Math.min(0, v)), ky(k)]), [ix(0), nowY]])}" fill="${col}" fill-opacity="0.3"/>`;
    b.push(side(1, C.tan), side(-1, C.sky), poly(pastPts, C.tan, 1.8), poly(futPts, C.sky, 1.6, { dash: "4 3" }));
    for (const e of eps.filter((q) => !q.open)) { const ym = (ky(e.k0) + ky(e.k1)) / 2 + 4;
      b.push(T(e.s > 0 ? ix(-0.5) - 6 : ix(0.5) + 6, ym, e.s > 0 ? "EL NIÑO" : "LA NIÑA", 11, C.lilac, { a: e.s > 0 ? "end" : "start", w: 600 }));
      b.push(T(ix(e.pk) + (e.s > 0 ? 6 : -6), ky(e.kp) + 4, (e.pk > 0 ? "+" : "−") + fmt(Math.abs(e.pk)), 11, C.tan, { a: e.s > 0 ? "start" : "end", w: 600 })); }
    b.push(Ci(ix(fpk[1]), ky(fpk[0]), 2.5, C.sky), T(ix(fpk[1]) - 7, ky(fpk[0]) + 4, "+" + fmt(fpk[1]), 11, C.sky, { a: "end", w: 600 }));
    // NOW
    b.push(Ln(FX - 44, nowY, IX + IWd, nowY, C.orange, 1.5), T(FX - 44, nowY - 4, "NOW", 11, C.orange, { w: 600 }), Ci(ix(now), nowY, 3, C.orange));

    // ---- profile at NOW, sharing the longitude axis
    const PY = FY + FH + 28, PH = 50, py = lin(-3, 3, PY + PH, PY);
    b.push(lab(X, PY + 12, "NOW"), study(X, PY + 26, "°C"), Ln(FX, py(0), FX + FW, py(0), C.dim), study(FX - 8, PY + 6, "+3", { a: "end" }), study(FX - 8, PY + PH + 2, "−3", { a: "end" }));
    const prof = []; for (let l = L0; l <= L1; l += 2) prof.push([lx(l), py(anom(l, 0))]);
    b.push(LC.area(prof, py(0), C.tan, 0.25), poly(prof, C.tan, 1.8));
    let pk = [L0, -9]; for (let l = L0; l <= L1; l += 2) { const v = anom(l, 0); if (v > pk[1]) pk = [l, v]; }
    b.push(Ci(lx(pk[0]), py(pk[1]), 2.5, C.tan), T(lx(pk[0]) + 8, py(pk[1]) - 3, `+${fmt(pk[1])} AT ${lonName(pk[0])}`, 11, C.tan, { w: 600 }));

    // ---- right column
    const RX = IX + IWd + 44, RW = X + IW - RX;
    b.push(sec(RX, 52, RW, "STATE", C.tan));
    b.push(readout(RX, 84, "NIÑO 3.4 ANOMALY", (now >= 0 ? "+" : "−") + fmt(Math.abs(now)), { u: "°C", size: 56, st: `${now >= 0.5 ? "EL NIÑO" : now <= -0.5 ? "LA NIÑA" : "NEUTRAL"} · ${rate >= 0 ? "RISING" : "FALLING"} ${fmt(Math.abs(rate), 2)} / MONTH`, stCol: C.lilac }));
    b.push(lab(RX + 210, 95, "PEAK"), T(RX + 210, 134, "+" + fmt(fpk[1]), 34, C.sky), T(RX + 210, 153, `T-${fpk[0]} MONTHS`, 13, C.sky, { w: 600 }), tag(RX + 210 + tw("+" + fmt(fpk[1]), 34) + 10, 132, "MODEL", C.sky));

    const QY = 186;
    b.push(sec(RX, QY, RW, "PHASE", C.lilac, { sub: "INDEX AGAINST ITSELF 11 MONTHS EARLIER" }));
    const QS = 150, QX = RX + 34, QT = QY + 36, qx = lin(-3, 3, QX, QX + QS), qy = lin(-3, 3, QT + QS, QT), LAG = 11;
    b.push(tray(QX - 34, QT - 8, QS + 48, QS + 30, { open: "r", col: C.blue }));
    b.push(Ln(qx(0), QT, qx(0), QT + QS, C.hair), Ln(QX, qy(0), QX + QS, qy(0), C.hair));
    for (const v of [-3, 3]) b.push(study(qx(v), QT + QS + 14, v > 0 ? "+3" : "−3", { a: "middle" }), study(QX - 6, qy(v) + 4, v > 0 ? "+3" : "−3", { a: "end" }));
    const loop = []; for (let k = -PAST + LAG; k <= 0; k++) loop.push([qx(nino(k - LAG)), qy(nino(k))]);
    const loopF = []; for (let k = 0; k <= FUT; k++) loopF.push([qx(nino(k - LAG)), qy(nino(k))]);
    b.push(poly(loop, C.tan, 1.3, { op: 0.85 }), poly(loopF, C.sky, 1.4, { dash: "4 3" }), Ci(loop[loop.length - 1][0], loop[loop.length - 1][1], 4, C.orange));
    b.push(lab(QX + QS + 36, QT + 22, "MEAN PERIOD"), T(QX + QS + 36, QT + 70, "3.8", 46, C.tan), T(QX + QS + 36 + tw("3.8", 46) + 6, QT + 70, "YR", 18, C.lilac, { w: 600 }));
    b.push(lab(QX + QS + 36, QT + 100, "DELAY"), val(QX + QS + 36, QT + 126, String(Math.round(del * YR * 12)), 24, C.tan, { u: "MONTHS" }));

    const EY = QT + QS + 44;
    b.push(sec(RX, EY, RW, "EPISODES", C.blue, { sub: "±0.5 °C · 5 MONTHS" }));
    const cols = [RX, RX + 96, RX + 196, RX + 276, RX + RW];
    ["KIND", "ONSET", "PEAK · °C", "MONTHS"].forEach((h, i) => b.push(lab(i ? cols[i + 1] - (i === 3 ? 0 : 20) : cols[0], EY + 44, h, { a: i ? "end" : "start", size: 11 })));
    const when = (k) => k === 0 ? "NOW" : `T+${Math.floor(-k / 12)}Y ${String(-k % 12).padStart(2, "0")}M`.replace("T+", "−");
    eps.forEach((e, i) => { const y = EY + 66 + i * 22, hot = e.open;
      b.push(T(cols[0], y, e.s > 0 ? "EL NIÑO" : "LA NIÑA", 15, hot ? C.orange : C.tan, { w: 600 }), T(cols[2] - 20, y, e.k0 <= -PAST ? "BEFORE −7Y" : when(e.k0), 15, e.k0 <= -PAST ? C.dim : C.tan, { a: "end", w: 600 }),
        T(cols[3] - 20, y, (e.pk > 0 ? "+" : "−") + fmt(Math.abs(e.pk)), 15, C.tan, { a: "end", w: 600 }), T(cols[4], y, e.open ? `${e.k1 - e.k0 + 1} SO FAR` : e.k0 <= -PAST ? `${e.k1 - e.k0 + 1}+` : String(e.k1 - e.k0 + 1), 15, hot ? C.orange : C.tan, { a: "end", w: 600 })); });
    const yS = EY + 66 + eps.length * 22 + 4, warm = eps.filter((e) => e.s > 0).length;
    b.push(Ln(RX, yS - 12, RX + RW, yS - 12, C.hair), lab(RX, yS + 6, `${warm} WARM · ${eps.length - warm} COLD IN 7 YEARS`));

    b.push(alertBand(X, 716, IW, 40, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(W, 800, b.join(""), "Equatorial Pacific sea-surface temperature anomaly: longitude-time field, Niño 3.4 index with forecast, present profile, phase loop and episode table");
  },
});
