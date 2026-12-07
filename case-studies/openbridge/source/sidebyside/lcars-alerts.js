"use strict";
// Their alert list (the seven sample alerts of their gallery, in their demo's page layout: out/their-alerts.png) redrawn by
// the LCARS guide. Same alerts, same words in capitals. Levels are translated, not renamed: their alarm is our WARNING,
// their warning our CAUTION, their caution our ADVISORY. Order by rule A8: most severe first, then newest.
MOCKS.push({
  id: "lcars-alerts", W: 1560, H: 620,
  kicker: "", title: "Alert list, by the guide", theirs: "", ours: "", notes: [],
  render() {
    const { C, T, R, P, pill, mix } = LC, { lab, study, screen, defs, shape } = MK, b = [defs()];
    const W = this.W, H = this.H, col = { advisory: C.blue, caution: C.yellow, warning: C.red };
    LC.theme("rest");
    const f = screen({ W, H, top: { label: "PSV", items: [{ flex: 1, t: "4 NOT ACKNOWLEDGED" }, { w: 170, t: "15:33" }] }, bottom: { items: [] },
      side: [{ flex: 1, num: "01", name: "CONNING", st: "STW 5.0 KN" }, { flex: 1, num: "02", name: "CHART", st: "WARNING", alert: "warning" },
        { flex: 1, num: "03", name: "MACHINERY", st: "WARNING", alert: "warning" }, { flex: 1, num: "04", name: "ALERTS", st: "7 ACTIVE", cur: true }] });
    LC.theme("bright");
    b.push(f.svg);
    // footer band: the most severe alert, with its shape in the cap
    const by = H - 38, r = 19;
    b.push(P(`M${336 + r} ${by} L${336 + 190} ${by} L${336 + 190} ${by + 38} L${336 + r} ${by + 38} A${r} ${r} 0 0 1 ${336 + r} ${by} Z`, { fill: C.red }),
      shape("warning", 336 + 30, by + 20, 10, "solid", { col: "#000000" }), T(336 + 180, by + 27, "WARNING", 21, "#000", { a: "end" }),
      T(336 + 204, by + 27, "ECDIS · RISK OF COLLISION WITH VESSEL MV NORDIC AT CPA 0.2 NM", 21, C.red), T(W - 40, by + 26, "+6 MORE", 15, C.red, { a: "end" }),
      P(`M${W - r - 6} ${by} L${W - r} ${by} A${r} ${r} 0 0 1 ${W - r} ${by + 38} L${W - r - 6} ${by + 38} Z`, { fill: C.red }));

    const X = 164;
    b.push(lab(X, 76, "MOST SEVERE FIRST · THEN NEWEST"), lab(W - 24, 76, "TAG", { a: "end" }));
    const rows = [
      { l: "warning", fill: "solid", t: "15:32:15", s: "ECDIS", m: "RISK OF COLLISION WITH VESSEL MV NORDIC AT CPA 0.2 NM", tag: "1", ack: "main" },
      { l: "warning", fill: "outline", t: "13:18:47", s: "ME 1", m: "PORT MAIN ENGINE LOAD EXCEEDS 95 % OF MCR", tag: "3", st: "ACKNOWLEDGED" },
      { l: "caution", fill: "outline", t: "14:45:22", s: "ECDIS", m: "VESSEL HAS DEVIATED FROM PLANNED ROUTE BY 0.5 NM", tag: "2", st: "ACKNOWLEDGED" },
      { l: "caution", fill: "solid", t: "12:52:33", s: "ECDIS", m: "UNDER KEEL CLEARANCE BELOW SAFETY MARGIN: 2.5 M", tag: "4", ack: "no" },
      { l: "caution", fill: "solid", t: "11:27:08", s: "WEATHER", m: "TRUE WIND SPEED 35 KN EXCEEDS OPERATIONAL LIMIT", tag: "5", ack: "idle" },
      { l: "caution", fill: "solid", t: "10:14:55", s: "GPS", m: "POSITION SOURCE SWITCHED TO SECONDARY GPS", tag: "6", ack: "idle" },
      { l: "advisory", fill: "solid", t: "09:39:42", s: "ME 1", m: "HFO TEMPERATURE APPROACHING LOWER LIMIT: 115 °C", tag: "7" },
    ];
    rows.forEach((a, i) => {
      const y0 = 92 + i * 52, cy = y0 + 20, c = col[a.l], AX = W - 100;
      if (i) b.push(R(X + 30, y0 - 7, W - X - 54, 1.5, C.hair));
      b.push(P(`M${X + 20} ${y0} L${X + 26} ${y0} L${X + 26} ${y0 + 40} L${X + 20} ${y0 + 40} A20 20 0 0 1 ${X + 20} ${y0} Z`, { fill: C.steel }));
      b.push(shape(a.l, X + 58, cy, 12, a.fill));
      b.push(study(X + 88, cy + 6, a.t, { size: 17, col: C.lilac }), T(X + 170, cy + 7, a.s, 21, c), T(X + 280, cy + 7, a.m, 21, c));
      if (a.st) b.push(study(AX, cy + 6, a.st, { a: "end", size: 15, col: mix(c, "#000000", 0.25) }));
      if (a.ack === "main") b.push(pill(AX - 170, y0 + 2, 170, 36, C.orange, "ACKNOWLEDGE", { size: 17 }));
      if (a.ack === "idle") b.push(pill(AX - 170, y0 + 2, 170, 36, C.blue, "ACKNOWLEDGE", { state: "idle", size: 17 }));
      if (a.ack === "no") b.push(pill(AX - 170, y0 + 2, 170, 36, C.blue, "ACKNOWLEDGE", { state: "disabled", size: 17 }), study(AX - 184, cy + 6, "NOT ALLOWED", { a: "end", size: 15 }));
      b.push(study(W - 24, cy + 6, a.tag, { a: "end", size: 17 }));
    });
    // the page's two controls stand on the bottom edge of the panel
    b.push(pill(W - 24 - 250 - 14 - 130, 510, 130, 42, C.blue, "MUTE", { state: "idle", size: 19 }), pill(W - 24 - 250, 510, 250, 42, C.blue, "ACK ALL VISIBLE", { state: "idle", size: 19 }));
    return LC.svg(W, H, b.join(""), "Alert list redrawn by the LCARS guide");
  },
});
