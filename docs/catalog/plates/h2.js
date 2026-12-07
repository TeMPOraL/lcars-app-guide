"use strict";
// H2 · Power distribution: the Level 2 screen for the electrical system, as a one-line diagram. Variant: the surplus state with nothing wrong.
PLATES.push({
  id: "h2", half: "home", level: 2, W: 1280, H: 800,
  title: "Power distribution",
  kicker: "Home · Level 2 subsystem · wall panel 1280 × 800",
  intro: "Where the electrical system is run: sources on the left, the bus, the eight circuits on the right. Shown at midday with the galley and laundry both heating on phase L2, which puts that phase above 80 % of its main fuse; the variant is the same moment without them, with solar surplus going to the battery and the grid.",
  patterns: {
    "DG-2": "One-line diagram: strings, inverter, battery, grid connection, bus and eight circuits. A closed breaker is a bar across the gap, the open one is lifted.",
    "DG-4": "Every connection is a ribbon 4 px wide per kW with chevrons in the direction of flow. The dead circuit and the idle one stay as dim lines.",
    "RD-3": "Each circuit's current on one shared 0–20 A bar with its own breaker rating as the tick. Segments would light yellow above 80 % of the rating.",
    "RD-10": "The three phase currents as identical bars against the 25 A main fuse. The odd one out is seen before a number is read.",
    "RD-16": "Circuit table with a column per phase: each circuit's amperes stand in the column of the phase it sits on, and the columns add up to the fuse currents.",
    "RD-8": "Thirty minutes of each phase current on the same 0–30 A scale. The step six minutes ago is the alert's history.",
    "PL-2": "Today's solar, house load and battery charge on one time axis; measured up to the NOW line, forecast in sky after it.",
    "AL-2": "The POWER block takes the caution colour and names the phase. It stays the current screen: the block still reaches out to the right.",
    "AL-6": "The evidence is on the screen three times over: the lit segment past the 80 % tick, the L2 column of the table, the step in the trend.",
    "CT-8": "Screens are 01–08; the views inside POWER are the second series B1–B3.",
  },
  rules: [
    ["H1", "Level 2: one subsystem, everything needed to run it, and the only level where load would be shed. The alert on Level 1 leads here."],
    ["M1", "State is fill plus position: a generating string and a running inverter are solid, the open breaker is drawn open and says OPEN. Open is normal here, so it is not coloured."],
    ["M2", "Each power value is written on the line it was measured on; the phase currents sit under the main breaker whose fuse they load."],
    ["M3", "Ribbon width is true to scale, so the inverter feed, the grid feed and the circuit ribbons visibly add up at the bus. No flow, no chevrons."],
    ["R3", "Zone colour appears on lit segments only: one yellow segment on L2, and no zone colour at all on the ten bars that are within limits."],
  ],
  variants: [{ name: "Surplus, nominal", state: "nominal" }],
  render(v = {}) {
    const { C, T, R, Ln, Ci, lab, study, val, frame, sec, readout, seg, list, alertBand, poly, area, sym, fmt, lin, mix } = LC;
    const caution = (v.state ?? "caution") === "caution", b = [];

    // ---------------------------------------------------------------- model: everything on the screen is derived from the circuit loads
    const V = 230, FUSE = 25, INV = 4.6, CAP = 13.5, RES = 0.20, K = 4;          // volts, main fuse A, inverter kVA (single-phase, on L1), battery kWh, reserve, ribbon px per kW
    const ckt = [   // name, phase (0 = three-phase), breaker A, closed, kW in the surplus state, kW in the caution state
      ["HEAT PUMP", 1, 16, 1, 0.69, 0.69], ["GALLEY", 2, 16, 1, 0.69, 2.76], ["LAUNDRY", 2, 16, 1, 0.53, 2.16], ["VEHICLE CHARGER", 0, 16, 0, 0, 0],
      ["LIGHTING", 1, 10, 1, 0.05, 0.05], ["SOCKETS", 1, 16, 1, 0.32, 0.32], ["STUDY", 3, 10, 1, 0.32, 0.32], ["WATER HEATER", 1, 16, 1, 0, 0],
    ].map(([name, ph, rate, closed, k0, k1]) => { const kw = caution ? k1 : k0; return { name, ph, rate, closed: !!closed, kw, amp: kw * 1000 / V }; });
    const sum = (a, f) => a.reduce((s, c) => s + f(c), 0);
    const solar = 4.30, loadAt = (cau) => cau ? 6.30 : 2.60, house = sum(ckt, (c) => c.kw);
    // battery: + discharging. Charging is tapering near full (1.20 kW accepted); discharge is held by the inverter rating.
    const battAt = (ld) => solar >= ld ? -Math.min(solar - ld, 1.20) : Math.min(ld - solar, INV - solar);
    const batt = battAt(house), inv = solar + batt, grid = house - inv;            // grid: + import
    const phase = [1, 2, 3].map((p) => sum(ckt, (c) => c.ph === p ? c.amp : 0) - (p === 1 ? inv * 1000 / V : 0));   // at the main fuse, + import
    const worst = phase.reduce((m, a, i) => Math.abs(a) > Math.abs(phase[m]) ? i : m, 0);

    // today, in 5-minute steps: clear-sky model for the two roofs (50° N, mid May, solar noon 13:16), a load history, and the battery following the difference
    const N = 288, NOW = 158, hr = (i) => i / 12, rad = Math.PI / 180, lat = 50 * rad, dec = 19.4 * rad, tilt = 30 * rad;
    const roof = (side, kwp) => (h) => {                                        // side: +1 faces east, -1 west
      const ha = (h - 13.27) * 15 * rad, up = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha);
      if (up <= 0.02) return 0;
      const east = -Math.cos(dec) * Math.sin(ha), inc = Math.max(0, Math.sin(tilt) * side * east + Math.cos(tilt) * up);
      return kwp * (1.05 * Math.exp(-0.12 / up) * inc + (0.09 * up + 0.04) * (1 + Math.cos(tilt)) / 2);
    };
    const eastRoof = roof(1, 3.2), westRoof = roof(-1, 2.8), clear = (h) => eastRoof(h) + westRoof(h), scale = solar / clear(hr(NOW));
    const kwE = Math.round(scale * eastRoof(hr(NOW)) * 100) / 100, kwW = solar - kwE;
    const rnd = LC.rng(42), cloud = (h) => 1 - 0.5 * Math.exp(-(((h - 8.9) / 0.55) ** 2)) - 0.3 * Math.exp(-(((h - 10.7) / 0.22) ** 2));
    const events = [[6.4, 7.2, 1.7], [7.2, 8.1, 0.45], [9.0, 10.5, 1.9], [10.5, 11.6, 0.6], [12.0, 12.75, 0.45]];   // start h, end h, kW above base
    const S = [], Lh = [], soc = [0.30], tot = { solar: 0, house: 0, cin: 0, cout: 0, gin: 0, gout: 0 };
    for (let i = 0; i <= N; i++) {
      const h = hr(i), meas = i <= NOW;
      S.push(scale * clear(h) * (meas ? cloud(h) * (i === NOW ? 1 : 1 - 0.04 * rnd()) : 0.97));
      Lh.push(i >= NOW - 1 && caution ? loadAt(true) : h >= 12.75 ? loadAt(false) : 0.26 + 0.07 * rnd() + sum(events, (e) => h >= e[0] && h < e[1] ? e[2] : 0));
      if (i > 0 && i <= NOW) {                                                    // integrate the step that ends at i
        const s = (S[i] + S[i - 1]) / 2, l = Lh[i - 1], z = soc[i - 1], net = s - l, dt = 1 / 12;
        const ch = net > 0 ? Math.min(net, 3.3 * Math.min(1, (1 - z) / 0.2)) : 0, dis = net < 0 && z > RES ? Math.min(-net, INV - s, 3.3) : 0;
        soc.push(z + (ch - dis) * dt / CAP);
        tot.solar += s * dt; tot.house += l * dt; tot.cin += ch * dt; tot.cout += dis * dt; tot.gout += (net > 0 ? net - ch : 0) * dt; tot.gin += (net < 0 ? -net - dis : 0) * dt;
      }
    }
    const socNow = soc[NOW], r1 = (x) => Math.round(x * 10) / 10;
    for (const k of ["solar", "house", "cin", "cout", "gin"]) tot[k] = r1(tot[k]);
    tot.gout = r1(tot.solar + tot.cout + tot.gin - tot.house - tot.cin);          // the balance closes in the digits shown

    // ---------------------------------------------------------------- frame
    const f = frame({
      W: 1280, H: 800,
      top: { col: C.lilac, arm: 330, label: "POWER · DISTRIBUTION", items: [{ w: 170, col: C.blue, t: "GRID TIED · 3 × 230 V" }, { w: 120, col: C.tan, t: "MON 17.05" }, { flex: 1, kind: "big", t: "13:10" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "HOUSE", items: [{ w: 190, col: C.tan, t: "TELEMETRY · 14 METERS" }, { w: 150, col: C.lilac, t: "DATA AGE 1 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.steel, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.orange, num: "02", name: "POWER", cur: true, st: caution ? "PHASE L2 21.4 A" : "EXPORT", alert: caution ? "caution" : null },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: "NOMINAL" },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.lilac, num: "06", name: "ACCESS", st: "HOME" },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "41 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "19.4 °C" },
        { h: 6, col: "#000000" },
        { h: 40, col: C.orange, num: "B1", name: "ONE-LINE", cur: true },
        { h: 40, col: C.tan, num: "B2", name: "STORAGE" },
        { h: 40, col: C.lilac, num: "B3", name: "TARIFF" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w;

    // ---------------------------------------------------------------- glance strip
    const cw = (W - 4 * 16) / 5, hot = caution && Math.abs(phase[worst]) > 0.8 * FUSE;
    [
      ["SOLAR · KW", fmt(solar, 2), `EAST ${fmt(kwE, 2)} · WEST ${fmt(kwW, 2)}`],
      ["HOUSE LOAD · KW", fmt(house, 2), `${ckt.filter((c) => c.closed).length} OF ${ckt.length} CIRCUITS CLOSED`],
      ["BATTERY · SOC %", fmt(socNow * 100, 0), `${batt > 0 ? "DISCHARGING" : "CHARGING"} ${fmt(Math.abs(batt), 2)} KW`],
      ["GRID · KW", fmt(Math.abs(grid), 2), grid > 0 ? "IMPORT" : "EXPORT"],
      ["HIGHEST PHASE · A", fmt(Math.abs(phase[worst]), 1), `L${worst + 1} · ${fmt(Math.abs(phase[worst]) / FUSE * 100, 0)} % OF 25 A FUSE` + (hot ? " · T+0:06" : "")],
    ].forEach(([l, val_, st], i) => b.push(readout(X + i * (cw + 16), 54, l, val_, { size: 36, st, tick: hot && i === 4 ? C.yellow : C.lilac, stCol: hot && i === 4 ? C.yellow : C.dim, col: hot && i === 4 ? C.yellow : C.tan })));

    // ---------------------------------------------------------------- DG-2 one-line diagram
    const RIB = mix(C.tan, "#000000", 0.3);
    // ribbon from (x0,y0) to (x1,y1), flow in that direction; no flow -> dim line (M3)
    const rib = (x0, y0, x1, y1, kw, o = {}) => {
      if (!(kw > 0.004)) return Ln(x0, y0, x1, y1, C.dim, 1.5);
      const w = Math.max(1.5, kw * K), wide = w >= 7;
      return Ln(x0, y0, x1, y1, RIB, w) + (o.chev === false ? "" : sym.chev(x0, y0, x1, y1, { col: wide ? "#000" : C.tan, s: wide ? 4 : 3.5, every: o.every ?? 52, sw: 1.6 }));
    };
    const brk = (x, y, closed, kw = 0) => R(x - 11, y - Math.max(5, kw * K / 2 + 1), 22, Math.max(10, kw * K + 2), "#000") + sym.breaker(x, y, closed);
    const BX = 606, RY = 188, RP = 30, yInv = RY + RP, yGrid = RY + 7 * RP;
    b.push(sec(X, 134, 440, "SOURCES", C.tan, { sub: "KW" }), sec(BX + 22, 134, X + W - BX - 22, "CIRCUITS", C.blue));

    // sources: two strings into the inverter, battery on its DC side
    const yE = yInv - 16, yW = yInv + 16, IX = 384, IW = 34;
    const string = (y, name, kwp, kw, above) => {
      b.push(rib(178, y, IX, y, kw), R(150, y - 8, 28, 16, C.tan), Ln(159.5, y - 8, 159.5, y + 8, "#000", 1.5), Ln(168.5, y - 8, 168.5, y + 8, "#000", 1.5));
      b.push(lab(150, above ? y - 14 : y + 23, name), study(150 + LC.tw(name, 12, 600, 0.4) + 8, above ? y - 14 : y + 23, kwp + " KWP"));
      b.push(T(IX - 44, above ? y - 10 : y + 25, fmt(kw, 2), 18, C.tan, { a: "end" }));
    };
    string(yE, "EAST ROOF", "3.2", kwE, true); string(yW, "WEST ROOF", "2.8", kwW, false);
    b.push(R(IX, yInv - 27, IW, 54, C.tan, { rx: 3 }), Ln(IX + 5, yInv + 22, IX + IW - 5, yInv - 22, "#000", 1.5), T(IX + 5, yInv - 12, "=", 14, "#000"), T(IX + IW - 5, yInv + 21, "~", 14, "#000", { a: "end" }));
    b.push(lab(IX + IW / 2, yInv - 35, "HYBRID INVERTER", { a: "middle" }));
    b.push(rib(IX + IW, yInv, BX - 3, yInv, inv, { every: 44 }), brk(556, yInv, true, inv));
    b.push(T(IX + IW + 12, yInv - Math.max(8, inv * K / 2 + 5), fmt(inv, 2), 18, C.tan), study(IX + IW + 12, yInv + inv * K / 2 + 15, "4.6 KVA · PHASE L1"));
    // battery
    const BY = 312, bx0 = 270, bw = 200, bxl = IX + IW / 2;
    b.push(batt > 0 ? rib(bxl, BY - 3, bxl, yInv + 27, batt, { every: 30 }) : rib(bxl, yInv + 27, bxl, BY - 3, -batt, { every: 30 }));
    b.push(T(bxl + 12, BY - 22, fmt(Math.abs(batt), 2), 18, C.tan), study(bxl + 12 + LC.tw(fmt(Math.abs(batt), 2), 18) + 6, BY - 22, batt > 0 ? "DISCHARGING" : "CHARGING"));
    b.push(seg(bx0, BY, bw, 14, socNow, { n: 20, ticks: [{ p: RES, label: "RESERVE" }] }));
    b.push(lab(150, BY + 12, "BATTERY"), study(150, BY + 27, "13.5 KWH"), val(bx0 + bw + 12, BY + 15, fmt(socNow * 100, 0), 22, C.tan, { u: "%" }), study(bx0 + bw + 12, BY + 30, fmt(socNow * CAP, 1) + " KWH"));
    // grid connection
    b.push(grid > 0 ? rib(153, yGrid, BX - 3, yGrid, grid, { every: 60 }) : rib(BX - 3, yGrid, 153, yGrid, -grid, { every: 60 }));
    b.push(R(148, yGrid - 14, 5, 28, C.blue), lab(150, yGrid - 22, "GRID"), study(150, yGrid + 28, "3 × 230 V · 50.0 HZ"));
    b.push(R(222, yGrid - 10, 36, 20, "#000", { stroke: C.tan, sw: 1.5, rx: 3 }), T(240, yGrid + 4, "KWH", 11, C.tan, { a: "middle", w: 600 }), lab(240, yGrid - 22, "METER", { a: "middle" }));
    b.push(T(290, yGrid - Math.max(8, Math.abs(grid) * K / 2 + 5), fmt(Math.abs(grid), 2), 18, C.tan), study(290 + LC.tw(fmt(Math.abs(grid), 2), 18) + 6, yGrid - Math.max(8, Math.abs(grid) * K / 2 + 5), grid > 0 ? "IMPORT" : "EXPORT"));
    b.push(brk(500, yGrid, true, Math.abs(grid)), lab(500, yGrid - 22, "MAIN BREAKER", { a: "middle" }), study(500, yGrid + 28, "3 × 25 A", { a: "middle" }));
    // bus
    b.push(R(BX - 3, RY - 14, 6, 7 * RP + 28, C.blue), study(BX, RY - 20, "BUS", { a: "middle", col: C.blue }));

    // circuits: ribbon, breaker, name, kW, limit bar against the breaker rating, amperes in the column of the phase
    const cName = 716, cKw = 884, cRate = 932, cBar = 940, barW = 160, cPh = [1152, 1204, 1256], hy = 168;
    b.push(lab(cName, hy, "CIRCUIT"), lab(cKw, hy, "KW", { a: "end" }), lab(cBar + barW, hy, "LOAD · A", { a: "end" }), lab(cRate, hy, "BREAKER", { a: "end" }));
    cPh.forEach((x, p) => b.push(lab(x, hy, `L${p + 1} · A`, { a: "end" })));
    ckt.forEach((c, i) => {
      const y = RY + i * RP, live = c.closed && c.kw > 0.004;
      b.push(rib(BX + 3, y, 704, y, c.kw, { every: 40 }), brk(644, y, c.closed, c.kw));
      b.push(lab(cName, y + 5, c.name, { size: 13, col: c.closed ? C.lilac : C.dim }));
      b.push(c.closed ? T(cKw, y + 6, fmt(c.kw, 2), 18, live ? C.tan : C.dim, { a: "end" }) : T(cKw, y + 5, "OPEN", 14, C.lilac, { a: "end" }));
      b.push(study(cRate, y + 4, (c.ph ? "" : "3 × ") + c.rate + " A", { a: "end" }));
      b.push(seg(cBar, y - 5, barW, 10, c.amp / 20, { n: 20, zone: (p) => p * 20 > c.rate ? C.red : p * 20 > 0.8 * c.rate ? C.yellow : C.tan, ticks: [{ p: c.rate / 20 }] }));
      cPh.forEach((x, p) => {
        const on = c.ph === p + 1 || c.ph === 0;
        b.push(on ? T(x, y + 5, c.closed ? fmt(c.amp, 1) : "–", 15, live ? C.tan : C.dim, { a: "end" }) : Ci(x - 8, y, 1.5, C.hair));
      });
    });
    const yAx = RY + 7 * RP + 22;
    [0, 10, 20].forEach((a) => b.push(study(cBar + a / 20 * barW, yAx, String(a), { a: "middle" })));
    // the balance at the bus: circuits minus the inverter feed is what the main fuse carries
    const y1 = yAx + 22, y2 = y1 + 24, sgn = (x, d) => (x < -0.0005 ? "−" : "") + fmt(Math.abs(x), d);
    b.push(Ln(cName, yAx + 7, X + W, yAx + 7, C.hair));
    b.push(lab(cName, y1 + 5, "INVERTER FEED", { size: 13 }), T(cKw, y1 + 6, sgn(-inv, 2), 18, C.tan, { a: "end" }), T(cPh[0], y1 + 5, sgn(-inv * 1000 / V, 1), 15, C.tan, { a: "end" }));
    b.push(lab(cName, y2 + 5, "MAIN FUSE", { size: 13 }), T(cKw, y2 + 6, sgn(grid, 2), 18, C.tan, { a: "end" }), study(cRate, y2 + 4, "3 × 25 A", { a: "end" }));
    cPh.forEach((x, p) => b.push(T(x, y2 + 5, sgn(phase[p], 1), 15, caution && Math.abs(phase[p]) > 0.8 * FUSE ? C.yellow : C.tan, { a: "end" })));

    // ---------------------------------------------------------------- RD-10 phase currents against the main fuse, with 30 minutes of history
    const PY = 446, PP = 38, px0 = 176, pw = 232, r2 = LC.rng(7);
    b.push(sec(X, PY, 450, "MAIN FUSE", C.lilac, { sub: "PHASE CURRENT · A" }));
    const before = [1, 2, 3].map((p) => Math.abs(sum(ckt, (c) => c.ph === p ? (c.name === "GALLEY" ? 0.69 : c.name === "LAUNDRY" ? 0.53 : c.kw) : 0) - (p === 1 ? solar + battAt(loadAt(false)) : 0)) * 1000 / V);
    phase.forEach((a, p) => {
      const y = PY + 40 + p * PP, mag = Math.abs(a), over = caution && mag > 0.8 * FUSE;
      b.push(T(X, y + 15, `L${p + 1}`, 18, C.lilac));
      b.push(seg(px0, y, pw, 16, mag / 30, { n: 30, zone: (q) => q * 30 > FUSE ? C.red : q * 30 > 0.8 * FUSE ? C.yellow : C.tan,
        ticks: [{ p: 20 / 30, label: p === 2 ? "20" : null }, { p: 25 / 30, label: p === 2 ? "25 FUSE" : null, a: "start" }] }));
      b.push(T(px0 + pw + 50, y + 16, fmt(mag, 1), 22, over ? C.yellow : C.tan, { a: "end" }));
      b.push(study(px0 + pw + 56, y + 15, mag < 0.05 ? "" : a > 0 ? "IMPORT" : "EXPORT"));
      const hist = Array.from({ length: 61 }, (_, k) => (caution && k >= 48 ? mag : before[p]) + (k === 60 ? 0 : (r2() - 0.5) * 0.5)), hx = px0 + pw + 104;
      const tx = lin(0, 60, hx, X + 450), ty = (q) => y + 20 - LC.clamp(q / 30) * 24, tr = hist.map((q, k) => [tx(k), ty(q)]);
      b.push(Ln(hx, ty(0), X + 450, ty(0), C.hair), Ln(hx, ty(20), X + 450, ty(20), C.hair), poly(over ? tr.slice(0, 48) : tr, C.tan, 1.5), over ? poly(tr.slice(47), C.yellow, 1.5) : "", Ci(tx(60), ty(mag), 2.5, over ? C.yellow : C.tan));
      if (over) b.push(T(hx + (X + 450 - hx) * 48 / 60 - 4, y + 3, "T+0:06", 11, C.yellow, { a: "end", w: 600 }));
    });
    b.push(study(px0, PY + 40 + 2 * PP + 33, "0"), study(X + 450, PY + 30, "LAST 30 MIN", { a: "end" }));

    // ---------------------------------------------------------------- today on one time axis (PL-1, PL-2): the source above zero, the house load below it, the battery in its own lane
    const TX = BX + 22, TY = 482, gx0 = TX + 30, gx1 = 1040, sx = lin(0, 24, gx0, gx1), k0 = TY + 28, k1 = TY + 106, sk = lin(6, -8, k0, k1), q0 = k1 + 10, q1 = q0 + 24, sq = lin(0, 1, q1, q0);
    b.push(sec(TX, TY, X + W - TX, "TODAY", C.tan, { sub: "KW · SOC %" }));
    [6, 0, -8].forEach((kw) => b.push(Ln(gx0, sk(kw), gx1, sk(kw), kw ? C.faint : C.hair), study(gx0 - 6, sk(kw) + 4, (kw > 0 ? "+" : kw < 0 ? "−" : "") + Math.abs(kw), { a: "end" })));
    b.push(Ln(gx0, q1, gx1, q1, C.hair), study(gx0 - 6, q1 + 4, "0", { a: "end" }), study(gx0 - 6, q0 + 5, "100", { a: "end" }));
    [0, 6, 12, 18, 24].forEach((h) => b.push(Ln(sx(h), q1, sx(h), q1 + 4, C.dim), study(sx(h), q1 + 16, LC.pad2(h), { a: "middle" })));
    const pS = S.slice(0, NOW + 1).map((s, i) => [sx(hr(i)), sk(s)]), pF = S.slice(NOW).map((s, i) => [sx(hr(NOW + i)), sk(s)]), pL = [];
    Lh.slice(0, NOW + 1).forEach((l, i) => { if (i) pL.push([sx(hr(i)), sk(-Math.min(8, Lh[i - 1]))]); pL.push([sx(hr(i)), sk(-Math.min(8, l))]); });
    b.push(area(pS, sk(0), C.tan, 0.2), poly(pS, C.tan, 1.5), poly(pF, C.sky, 1.5, { dash: "4 3" }), area(pL, sk(0), C.tan, 0.2), poly(pL, C.tan, 1.2));
    b.push(Ln(gx0, sq(RES), gx1, sq(RES), C.blue, 1, { dash: "2 3" }), study(gx1 + 6, sq(RES) + 4, "RESERVE", { col: C.blue }));
    b.push(poly(soc.slice(0, NOW + 1).map((z, i) => [sx(hr(i)), sq(z)]), C.tan, 1.5));
    b.push(Ln(sx(hr(NOW)), k0 - 4, sx(hr(NOW)), q1, C.orange, 1.5), T(sx(hr(NOW)) + 5, k0 + 5, "NOW", 11, C.orange, { w: 600 }));
    b.push(lab(gx0 + 6, sk(0) - 7, "SOLAR", { size: 11 }), lab(gx0 + 6, sk(0) + 18, "HOUSE", { size: 11 }), lab(gx0 + 6, q0 + 8, "BATTERY", { size: 11 }), study(sx(18.4), sk(S[204]) - 6, "FORECAST", { col: C.sky }));
    // energy so far today
    const LX = 1092;
    b.push(lab(LX, TY + 36, "SINCE 00:00 · KWH"));
    b.push(list(LX, TY + 42, X + W - LX, [["SOLAR", fmt(tot.solar, 1)], ["HOUSE", fmt(tot.house, 1)], ["BATTERY IN", fmt(tot.cin, 1)], ["BATTERY OUT", fmt(tot.cout, 1)], ["GRID OUT", fmt(tot.gout, 1)], ["GRID IN", fmt(tot.gin, 1)]], { rowH: 18, size: 15 }));

    // ---------------------------------------------------------------- AL-1 alert band
    b.push(caution
      ? alertBand(X, 646, W, 44, "caution", "POWER · PHASE L2 21.4 A · OVER 80 % OF 25 A FUSE T+0:06 · GALLEY + LAUNDRY ON L2")
      : alertBand(X, 646, W, 44, "nominal", "NO ACTIVE ALERTS"));
    return LC.svg(1280, 800, b.join(""), "Power distribution: one-line diagram from solar strings, battery and grid through the bus to eight circuits, phase currents against the main fuse, today's energy");
  },
});
