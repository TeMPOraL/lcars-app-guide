"use strict";
// H5 · Access: the Level 2 control panel for doors, perimeter and house mode, on a hand-held PADD. Variant: a code being entered.
PLATES.push({
  id: "h5", half: "home", level: 2, W: 1100, H: 1000,
  title: "Access control",
  kicker: "Home · Level 2 subsystem · PADD 160 mm wide, touch",
  intro: "Where doors are locked and the house mode is set. Shown with the entry unlock armed and waiting for its confirmation, the garage door closing, and the terrace door open with its advisory acknowledged. The variant shows a code being typed.",
  patterns: {
    "CT-1": "Every pill is at least 70 px (10 mm) in its smaller dimension with 21 px (3 mm) to the next. Readouts, bars and alert rows are rectangular and do nothing when touched.",
    "CT-2": "House mode: HOME, AWAY, NIGHT and GUEST side by side, HOME lit, the others present but idle.",
    "CT-3": "Each door row shows the measured state in tan (leaf, bolt, position) and the command in sky, in separate columns. The garage is commanded CLOSED and is 62 % open.",
    "CT-5": "UNLOCK on the entry door has been pressed once: it is armed, drawn as an outline. The second step is a separate pill in a fixed place that names the object, with a five-second bar that cancels it.",
    "CT-6": "The terrace door cannot be locked while its leaf is open. LOCK stays in place, shaded, with the reason under it. The keypad is inhibited the same way.",
    "CT-7": "The garage row reads CLOSING with its position bar and the command bug at shut. The CLOSE pill is dashed until the door reports closed; STOP is lit only while the door moves.",
    "CT-8": "Screens are the numbered blocks 01 to 08. Each also carries its subsystem's state word, so the other functions stay in view while this one is operated.",
    "CT-10": "Shown inhibited, which is the more instructive state: no code is being asked for, so the keys are shaded and say why. The variant shows the live state, two of four digits entered as dots.",
    "RD-11": "Perimeter matrix: every window and door by compartment. Shut is dark, open is lit and named, a silent sensor is a dashed ring with its age.",
    "AL-3": "One advisory, acknowledged, so it is outlined and not solid. The event log under it says who did what and when, newest first.",
  },
  rules: [
    ["K3", "Sizes are physical: at 6.9 px per mm a 10 mm target is 70 px and a 3 mm gap is 21 px. Controls sit at the right edge and along the bottom, where thumbs reach; readouts are above and to the left."],
    ["K4", "A command is a plan, so it is sky. The tan state word changes only when the door itself reports it."],
    ["K5", "Unlocking is consequential, so it takes two presses in two different places. CONFIRM UNLOCK ENTRY names the object, and the armed state cancels itself after five seconds."],
    ["K6", "INHIBIT · DOOR OPEN: two or three words under the shaded control. When the door is shut, the lock does not run by itself."],
    ["K7", "Round ends mean touch. Nothing rectangular on this screen is operable, and no readout is secretly a button."],
  ],
  variants: [{ name: "Code entry", state: "code" }],
  render(v = {}) {
    const { C, T, R, Ln, Ci, lab, study, frame, sec, readout, seg, dot, pill, tw } = LC;
    const code = v.state === "code", b = [];
    const f = frame({
      W: 1100, H: 1000,
      top: { col: C.lilac, arm: 330, label: "ACCESS", items: [{ w: 170, col: C.blue, t: "HOME · 2 ABOARD" }, { w: 120, col: C.tan, t: "MON 23.11" }, { flex: 1, kind: "big", t: "20:26" }, { w: 80, kind: "cap", col: C.orange }] },
      bottom: { col: C.blue, arm: 330, label: "PADD 2", items: [{ w: 170, col: C.tan, t: "OPERATOR · ANNA" }, { w: 130, col: C.lilac, t: "DATA AGE 1 S" }, { flex: 1, kind: "big", t: "" }, { w: 80, kind: "cap", col: C.steel, t: "LIVE" }] },
      side: [
        { flex: 1, col: C.blue, num: "01", name: "OVERVIEW" },
        { flex: 1, col: C.tan, num: "02", name: "POWER", st: "ON BATTERY" },
        { flex: 1, col: C.lilac, num: "03", name: "HEAT", st: "1 ZONE HOLD" },
        { flex: 1, col: C.blue, num: "04", name: "AIR", st: "NOMINAL" },
        { flex: 1, col: C.steel, num: "05", name: "WATER", st: "NOMINAL" },
        { flex: 1, col: C.orange, num: "06", name: "ACCESS", st: "HOME", cur: true },
        { flex: 1, col: C.blue, num: "07", name: "LINK", st: "40 / 41" },
        { flex: 1, col: C.tan, num: "08", name: "OUTSIDE", st: "1.8 °C" },
      ],
    });
    b.push(f.svg);
    const X = f.inner.x, W = f.inner.w, XR = X + W;       // 140 .. 1080
    const PW = 120, PH = 70, PG = 21;                       // pill 17 x 10 mm, 3 mm apart (K3)
    const colX = [XR - 3 * PW - 2 * PG, XR - 2 * PW - PG, XR - PW];   // three pill columns, shared by the door controls and the keypad
    const LW = colX[0] - 28 - X;                            // width of the information column
    const mw = (LW - 3 * PG) / 4, gx = (i) => X + i * (mw + PG);      // its four-column grid: the mode pills sit on it, and the readouts above align to it

    // ---- glance strip
    [[gx(0), "MODE", "HOME", "SINCE 17:42 · ANNA"], [gx(2), "DOORS LOCKED", "2 / 4", "GARAGE CLOSING · TERRACE OPEN"], [colX[0], "PERIMETER · OPEN", "1 / 20", "TERRACE DOOR T+0:22"], [colX[2], "ABOARD", "2", "ANNA · MAREK"]]
      .forEach(([x, l, val_, st]) => b.push(readout(x, 54, l, val_, { size: 36, st })));

    // ---- doors: state (tan) and command (sky) on the left, controls on the right edge
    b.push(sec(X, 134, W, "DOORS", C.tan, { from: (colX[0] - X) / W }));
    const doors = [
      { name: "ENTRY", st: "LOCKED", since: "SINCE 17:43 · ROUTINE", leaf: "SHUT", bolt: "LOCKED", cmd: "LOCKED", note: code ? null : "UNLOCK ARMED",
        pills: [null, ["UNLOCK", C.lilac, code ? "idle" : "armed"], ["LOCK", C.tan, "on"]] },
      { name: "GARAGE", st: "CLOSING", since: "COMMANDED T+0:06 · ANNA", pos: 0.62, cmd: "CLOSED", note: "SHUT T-0:10",
        pills: [["STOP", C.blue, "on"], ["OPEN", C.lilac, "idle"], ["CLOSE", C.tan, "pending"]] },
      { name: "TERRACE", st: "OPEN", since: "T+0:22 · SINCE 20:04", leaf: "OPEN", bolt: "UNLOCKED", cmd: "UNLOCKED",
        pills: [null, ["UNLOCK", C.lilac, "on"], ["LOCK", C.tan, "disabled", "INHIBIT · DOOR OPEN"]] },
      { name: "GATE", st: "LOCKED", since: "SINCE 20:21 · ROUTINE", leaf: "SHUT", bolt: "LOCKED", cmd: "LOCKED",
        pills: [null, ["UNLOCK", C.lilac, "idle"], ["LOCK", C.tan, "on"]] },
    ];
    doors.forEach((d, i) => {
      const y = 166 + i * (PH + PG);
      b.push(R(X, y, 4, PH, C.lilac), lab(X + 12, y + 13, d.name, { size: 13 }), T(X + 12, y + 49, d.st, 32, C.tan), study(X + 12, y + 67, d.since));
      if (d.pos != null) {
        b.push(lab(gx(1), y + 13, "POSITION · % OPEN"));
        b.push(seg(gx(1), y + 30, 200, 12, d.pos, { n: 20, bugs: [{ p: 0, col: C.sky }], ticks: [{ p: 0, col: C.dim, label: "SHUT", a: "start" }, { p: 1, col: C.dim, label: "OPEN", a: "end" }] }));
        b.push(T(gx(1) + 210, y + 43, "62", 22, C.tan));
      } else {
        b.push(lab(gx(1), y + 13, "LEAF"), T(gx(1), y + 40, d.leaf, 20, C.tan), lab(gx(2), y + 13, "BOLT"), T(gx(2), y + 40, d.bolt, 20, C.tan));
      }
      b.push(lab(gx(3), y + 13, "COMMAND"), T(gx(3), y + 40, d.cmd, 20, C.sky));
      if (d.note) b.push(T(gx(3), y + 58, d.note, 12, C.sky, { w: 600 }));
      d.pills.forEach((p, k) => {
        if (!p) return;
        b.push(pill(colX[k], y, PW, PH, p[1], p[0], { state: p[2] }));
        if (p[3]) b.push(study(colX[k] + PW / 2, y + PH + 15, p[3], { a: "middle", size: 12 }));
      });
    });

    // ---- perimeter matrix: shut is dark, open is lit and named, no data is a dashed ring with its age
    const Y2 = 540;
    b.push(sec(X, Y2, gx(2) - 24 - X, "PERIMETER", C.blue));
    const peri = [   // compartment, window states, door states: 0 shut, 1 open, 2 no data; label for the exception
      ["LIVING ROOM", [0, 0, 0, 0], []], ["GALLEY", [0, 0], []], ["WINTER GARDEN", [0, 0, 0, 0], [1], "TERRACE · OPEN", C.tan], ["HALL", [], [0]],
      ["STUDY", [0, 0], []], ["BEDROOM", [0, 0], []], ["KID'S ROOM", [2], [], "NO DATA 3H 12M", C.dim], ["BATH", [0], []], ["WC", [0], []],
    ];
    const dx = X + 98, ddx = dx + 4 * 15 + 12, st3 = ["off", "on", "nodata"];
    b.push(study(dx - 5, Y2 + 34, "WINDOW"), study(ddx - 5, Y2 + 34, "DOOR"));
    peri.forEach(([name, wn, dr, note, ncol], i) => {
      const y = Y2 + 48 + i * 15;
      b.push(lab(X, y + 4, name, { size: 12, col: note && ncol === C.dim ? C.dim : C.lilac }));
      wn.forEach((s, k) => b.push(dot(dx + k * 15, y, 5, st3[s])));
      dr.forEach((s, k) => b.push(dot(ddx + k * 15, y, 5, st3[s])));
      if (note) b.push(T((dr.length ? ddx + dr.length * 15 : dx + wn.length * 15) + 2, y + 4, note, 12, ncol, { w: 600 }));
    });
    b.push(lab(X, Y2 + 194, "20 OPENINGS · 18 SHUT · 1 OPEN · 1 NO DATA"));

    // ---- alert list and event log
    const AX = gx(2), AW = X + LW - AX;
    b.push(sec(AX, Y2, AW, "ALERTS", C.lilac, { sub: "1 ACTIVE · 0 NEW" }));
    const aw = tw("ADVISORY", 12) + 12;
    b.push(R(AX, Y2 + 30, aw, 20, "none", { stroke: C.blue, sw: 1.5 }), T(AX + 6, Y2 + 45, "ADVISORY", 12, C.blue));
    b.push(T(AX + aw + 8, Y2 + 46, "TERRACE DOOR OPEN T+0:22", 15, C.blue), study(AX + aw + 8, Y2 + 61, "ACKNOWLEDGED 20:05 · ANNA"));
    b.push(lab(AX, Y2 + 86, "LOG"), Ln(AX + 30, Y2 + 82, AX + AW, Y2 + 82, C.hair));
    [["20:26", "GARAGE CLOSE COMMANDED", "ANNA"], ["20:21", "GATE LOCKED", "ROUTINE"], ["20:20", "GARAGE OPENED", "MAREK"], ["20:19", "GATE UNLOCKED", "MAREK"],
      ["20:04", "TERRACE DOOR OPENED", "MANUAL"], ["17:43", "ENTRY LOCKED", "ROUTINE"]]
      .forEach(([t, what, who], i) => {
        const y = Y2 + 104 + i * 16;
        b.push(study(AX, y, t, { size: 12, col: C.lilac }), T(AX + 38, y, what, 12, C.tan, { w: 600, op: 0.8 }), study(AX + AW, y, who, { a: "end", size: 12 }));
      });

    // ---- mode selector (bottom left, under the left thumb)
    b.push(sec(X, 750, LW, "MODE", C.blue, { sub: code ? "HOME · GUEST ARMED" : "HOME" }));
    ["HOME", "AWAY", "NIGHT", "GUEST"].forEach((m, i) => b.push(pill(gx(i), 780, mw, PH, C.blue, m, { state: i === 0 ? "on" : code && i === 3 ? "armed" : "idle", size: 26 })));

    // ---- two-step execute: one fixed place for the second step, with the timeout above it
    const ex = gx(1), ew = LW - mw - PG;
    b.push(lab(ex, 875, code ? "INHIBIT · CODE REQUIRED" : "ARMED · CANCELS", { col: code ? C.dim : C.lilac }));
    b.push(seg(ex + 130, 866, ew - 130 - 62, 10, code ? 0 : 0.6, { n: 5, gap: 3, col: C.sky }));
    if (!code) b.push(T(ex + ew, 877, "T-0:03", 16, C.sky, { a: "end" }));
    b.push(pill(X, 888, mw, PH, C.steel, "CANCEL", { state: "idle", size: 22 }));
    b.push(pill(ex, 888, ew, PH, C.orange, code ? "CONFIRM" : "CONFIRM UNLOCK ENTRY", { state: code ? "disabled" : "on", size: 28 }));

    // ---- keypad (bottom right, under the right thumb): inhibited unless a code is being asked for
    const KX = colX[0], KW = XR - KX;
    b.push(sec(KX, Y2, KW, "CODE", C.lilac, { sub: code ? "SET GUEST MODE" : null }));
    for (let i = 0; i < 4; i++) {
      const cx = KX + 12 + i * 30, cy = Y2 + 48;
      b.push(code && i < 2 ? Ci(cx, cy, 8, C.tan) : Ci(cx, cy, 7, "none", { stroke: code ? C.lilac : C.dim, sw: 1.5 }));
    }
    if (code) b.push(seg(KX + 140, Y2 + 43, KW - 140 - 62, 10, 0.8, { n: 10, gap: 3, col: C.sky }), T(XR, Y2 + 54, "T-0:24", 16, C.sky, { a: "end" }));
    else b.push(study(KX + 132, Y2 + 52, "INHIBIT · NO CODE REQUESTED", { size: 12 }));
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLEAR", "0", "ENTER"].forEach((k, i) => {
      const word = k.length > 1;
      b.push(pill(colX[i % 3], 615 + Math.floor(i / 3) * (PH + PG), PW, PH, word ? C.tan : C.lilac, k, { state: code ? "on" : "disabled", size: word ? 22 : 32 }));
    });
    return LC.svg(1100, 1000, b.join(""), "Access control panel: door rows with command and feedback, perimeter matrix, alert list, mode selector, two-step confirm, keypad");
  },
});
