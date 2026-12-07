"use strict";
/* Helpers for the OpenBridge-versus-LCARS mock-ups, on top of the pattern-catalog kit (kit.js, copied from
 * E:\ClaudeKSP\lcars\docs\catalog on 2026-12-06).
 *
 * Follows the app guide (E:\ClaudeProjects\lcars-app-guide\GUIDE.md) where it differs from the rulebook:
 *   - one frame colour (steel) that means nothing; a block takes a colour only to say something
 *   - dim is #8E7E8E
 *   - the block in use keeps the frame colour and is marked by an orange bar beside it (see screen()), not by a wider block as in the kit
 * Each plate registers itself with MOCKS.push({ id, title, theirs, ours, notes: [..], W, H, render() }).
 * render() returns one SVG string. Captions live outside the screen, in plate.html.
 */
const MOCKS = [];
const MK = (() => {
  const { C, T, R, P, Ci, Ln, tw, mix, frame } = LC;
  C.dim = "#8E7E8E";                                   // guide value (the rulebook's #6E5E6E is not readable as text)
  const S = { lab: 17, study: 15, val: 36, blk: 19 };  // text sizes for a 1080-wide plate read on a phone

  // label, study text and value at plate sizes
  const lab = (x, y, s, o = {}) => T(x, y, s, o.size ?? S.lab, o.col ?? C.lilac, { w: 600, ls: 0.4, ...o });
  const study = (x, y, s, o = {}) => T(x, y, s, o.size ?? S.study, o.col ?? C.dim, { w: 600, ...o });

  // One C-shaped frame in the guide's proportions. side: [{ name, st, num, flex|h, col, cur, alert }]
  // top/bottom: { label, items } as kit.frame; colours default to steel.
  function screen(o) {
    const sb = o.sb ?? 124, st = (b) => ({ col: C.steel, ...b });
    const f = frame({
      x: o.x ?? 0, y: o.y ?? 0, W: o.W, H: o.H, sb, gap: o.gap ?? 6, R: o.R ?? Math.round(sb * 0.73),
      top: o.top ? { h: 44, arm: 330, col: C.steel, ...o.top, items: (o.top.items || []).map(st) } : undefined,
      bottom: o.bottom ? { h: 38, arm: 330, col: C.steel, ...o.bottom, items: (o.bottom.items || []).map(st) } : undefined,
      side: [],
    });
    // sidebar blocks drawn here, with larger text than the kit's
    const out = [f.svg], gap = o.gap ?? 6, X = o.x ?? 0, Y = o.y ?? 0;
    const th = o.top ? (o.top.h ?? 44) : 0, bh = o.bottom ? (o.bottom.h ?? 38) : 0;
    const s0 = Y + (o.top ? th + 50 + gap : 0), s1 = Y + o.H - (o.bottom ? bh + 44 + gap : 0), side = o.side || [];
    const fixed = side.reduce((s, b) => s + (b.flex ? 0 : b.h), 0) + gap * Math.max(0, side.length - 1), fl = side.reduce((s, b) => s + (b.flex || 0), 0);
    let y = s0; const rows = [];
    for (const b of side) {
      const h = b.flex ? (s1 - s0 - fixed) * b.flex / fl : b.h;
      // chrome colours go through the kit's theme (lit, half or at rest); alert colours never do
      const base = b.col ?? C.steel, focus = o.focusCol?.(C.orange) ?? C.orange;
      const col = b.alert === "warning" ? (o.alertCol?.(C.red) ?? C.red) : b.alert === "caution" ? (o.alertCol?.(C.yellow) ?? C.yellow) : LC.chrome(base);
      const tc = b.alert ? "#000" : LC.ink(base);
      out.push(R(X, y, sb, h, col));
      // The block in use (the owner's choice of 2026-12-06, row B of studies/block-in-use-orange.js): the block keeps the frame
      // colour, so the only colours a block ever takes are alert colours, and a separate bar in full orange stands one frame gap
      // to its right, whatever the frame's brightness. Tricorder draws a tab inside the block; the catalog kit a wider block.
      if (b.cur) out.push(R(X + sb + gap, y, 8, h, focus));
      const tx = X + sb - 10; let ty = y + h - 10;
      if (b.st) { out.push(T(tx, ty, b.st, 14, tc, { a: "end", w: 600 })); ty -= 17; }
      if (b.name) { out.push(T(tx, ty, b.name, o.blk ?? S.blk, tc, { a: "end" })); ty -= (o.blk ?? S.blk) + 2; }
      if (b.num) out.push(T(tx, ty, b.num, 14, tc, { a: "end", w: 600 }));
      rows.push({ y, h });
      y += h + gap;
    }
    return { svg: out.join(""), inner: f.inner, rows, sb };
  }

  // Annotation number: a plain white ring, deliberately outside the LCARS palette, so it reads as a note on the picture.
  const note = (x, y, k) => Ci(x, y, 13, "#000", { stroke: "#FFFFFF", sw: 1.5 }) + T(x, y + 6, String(k), 17, "#FFFFFF", { a: "middle", w: 600 });

  // hatch pattern (keep-out ranges, shelved alerts). Put defs() once at the start of a plate's SVG.
  const defs = () => `<defs>` +
    [["hDim", C.dim], ["hBlue", C.blue], ["hYellow", C.yellow], ["hRed", C.red], ["hHair", "#5A4C5A"]].map(([id, c]) =>
      `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.2" height="8" fill="${c}"/></pattern>`).join("") + `</defs>`;

  // Alert shapes: one shape per level, so the level survives without colour. cx, cy = centre, s = half-size.
  // fill: "solid" | "outline" | "hatch"
  function shape(level, cx, cy, s, fill = "solid", o = {}) {
    const col = o.col ?? { advisory: C.blue, caution: C.yellow, warning: C.red }[level];
    const hid = { advisory: "hBlue", caution: "hYellow", warning: "hRed" }[level];
    const f = fill === "solid" ? col : fill === "hatch" ? `url(#${o.dim ? "hDim" : hid})` : "none";
    const st = fill === "solid" ? "none" : (o.dim ? C.dim : col), sw = o.sw ?? 2.5;
    const a = `fill="${f}" stroke="${st}" stroke-width="${fill === "solid" ? 0 : sw}" stroke-linejoin="round"`;
    if (level === "warning") return `<polygon points="${cx},${cy - s * 1.05} ${cx + s * 1.15},${cy + s * 0.95} ${cx - s * 1.15},${cy + s * 0.95}" ${a}/>`;
    if (level === "caution") return `<rect x="${cx - s}" y="${cy - s}" width="${2 * s}" height="${2 * s}" rx="2" ${a}/>`;
    return `<circle cx="${cx}" cy="${cy}" r="${s * 1.08}" ${a}/>`;
  }

  // WCAG contrast ratio of a colour against black (or another colour)
  const lum = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((u) => u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const contrast = (a, b = "#000000") => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  // number with dimmed leading zeros, right-aligned at x. digits = integer places reserved.
  function padded(x, y, value, digits, decimals, size, col = C.tan, o = {}) {
    const neg = value < 0, s = Math.abs(value).toFixed(decimals), [ip, fp] = s.split(".");
    const zeros = "0".repeat(Math.max(0, digits - ip.length)), rest = ip + (fp != null ? "." + fp : "");
    const wr = tw(rest, size), wz = tw(zeros, size), ws = tw("-", size);
    return T(x - wr, y, rest, size, col) + (zeros ? T(x - wr - wz, y, zeros, size, o.zeroCol ?? mix(C.off, C.dim, 0.35)) : "") +
      (neg ? T(x - wr - wz - ws - 2, y, "-", size, col) : "");
  }

  // ---------------------------------------------------------------- studies of the block in use
  // One cell of a study sheet: three sidebar blocks, the middle one in use, and the start of the content beside them.
  //   c     the situation: { x, sb (sidebar width), m (margin from frame to content), rest, caution, small, num }
  //   look  how "in use" is marked: { mark: "tab" | "bar" | "cut" | "elbow" | "hollow" | "round",
  //           block: "orange" (default) | "frame"    the body of the block in use
  //           markCol: "orange" (default) | "frame"  the colour of a tab or bar; "frame" is lit steel even on a resting frame }
  const REST = { body: "#201D27", ink: "#A596A5", use: "#281D1A" };   // the guide's values for a resting frame
  const BLOCKS = [["02", "HEAT"], ["03", "AIR"], ["04", "WATER"]];
  function blockCell(c, look, y0) {
    const { x, sb, m } = c, b = [];
    const bh = c.small ? 56 : 64, gap = c.small ? 4 : 6, pad = c.small ? 8 : 10;
    const tab = c.small ? 8 : 10, cut = c.small ? 3 : 4, barW = c.small ? 6 : 8, barGap = c.small ? 4 : 6;
    const arm = c.small ? 11 : 22, armH = c.small ? 8 : 10, rad = c.small ? 8 : 10, ext = c.small ? 10 : 16, sw = c.small ? 3 : 4;
    // number at the top, name and state word at the foot, all against the block's right edge
    const text = (by, i, col, right, st) => {
      let ty = by + bh - (c.small ? 7 : 8);
      if (c.num) return T(right, ty, BLOCKS[i][0], 15, col, { a: "end", w: 600 });
      const out = [T(right, ty, st, c.small ? 11 : 12, col, { a: "end", w: 600 })]; ty -= c.small ? 13 : 14;
      out.push(T(right, ty, BLOCKS[i][1], c.small ? 16 : 18, col, { a: "end" }));
      out.push(T(right, by + (c.small ? 13 : 15), BLOCKS[i][0], c.small ? 11 : 12, col, { a: "end", w: 600 }));
      return out.join("");
    };
    for (let i = 0; i < 3; i++) {
      const by = y0 + i * (bh + gap);
      if (i !== 1) { b.push(R(x, by, sb, bh, c.rest ? REST.body : C.steel), text(by, i, c.rest ? REST.ink : "#000", x + sb - pad, "NOMINAL")); continue; }
      const framed = look.block === "frame", st = c.caution ? "CAUTION" : "NOMINAL";
      const body = c.caution ? C.yellow : framed ? (c.rest ? REST.body : C.steel) : (c.rest ? REST.use : C.orange);
      const ink = c.caution ? "#000" : framed ? (c.rest ? REST.ink : "#000") : (c.rest ? C.orange : "#000");
      const mark = look.markCol === "frame" ? C.steel : C.orange;
      const shape = c.caution ? C.yellow : C.orange;   // an elbow or a round end is the block's own shape, so on an alert block it takes that colour
      const ax = x + sb;
      if (look.mark === "tab") b.push(R(x, by, sb, bh, body), R(ax - tab, by, tab, bh, mark), text(by, i, ink, ax - tab - pad + 2, st));
      if (look.mark === "bar") b.push(R(x, by, sb, bh, body), R(ax + barGap, by, barW, bh, mark), text(by, i, ink, ax - pad, st));
      if (look.mark === "cut") b.push(R(x, by, sb - tab - cut, bh, body), R(ax - tab, by, tab, bh, mark), text(by, i, ink, ax - tab - cut - pad + 2, st));
      if (look.mark === "elbow") { const ay = by + bh - armH;
        b.push(R(x, by, sb, bh, body), P(`M${ax} ${ay - rad} A${rad} ${rad} 0 0 0 ${ax + rad} ${ay} L${ax + arm} ${ay} L${ax + arm} ${by + bh} L${ax} ${by + bh} Z`, { fill: shape }), text(by, i, ink, ax - pad, st)); }
      if (look.mark === "hollow") b.push(R(x + sw / 2, by + sw / 2, sb - sw, bh - sw, "none", { stroke: shape, sw }), text(by, i, shape, ax - pad - 2, st));
      if (look.mark === "round") b.push(R(x, by, sb, bh, body), P(`M${ax} ${by} A${ext} ${ext} 0 0 1 ${ax + ext} ${by + ext} L${ax + ext} ${by + bh - ext} A${ext} ${ext} 0 0 1 ${ax} ${by + bh} Z`, { fill: shape }), text(by, i, ink, ax - pad, st));
    }
    // the content beside the frame: two labels and values, so the margin can be judged
    const cx = x + sb + m, narrow = c.num;
    b.push(lab(cx, y0 + 16, narrow ? "°C" : "LIVING · °C", { size: 14 }), T(cx, y0 + (narrow ? 50 : 56), "21.4", narrow ? 30 : 40, C.tan));
    b.push(lab(cx, y0 + (narrow ? 96 : 108), narrow ? "%" : "HUMIDITY · %", { size: 14 }), T(cx, y0 + (narrow ? 130 : 148), "46", narrow ? 30 : 40, C.tan));
    return b.join("");
  }
  // the five situations every study row is drawn in
  const SITUATIONS = [
    { name: "LIT FRAME", x: 14, sb: 110, m: 29 },
    { name: "RESTING FRAME", x: 264, sb: 110, m: 29, rest: true },
    { name: "IN USE + CAUTION", x: 514, sb: 110, m: 29, caution: true },
    { name: "COVER DISPLAY", x: 764, sb: 77, m: 14, small: true },
    { name: "NUMBERS ONLY", x: 952, sb: 44, m: 14, small: true, num: true },
  ];
  // a whole study sheet: rows = [[mark in white, name, look]]
  function blockSheet(W, rows) {
    const NOTE = "#C9BFD0", b = SITUATIONS.map((c) => T(c.x, 30, c.name, 16, NOTE, { w: 600, ls: 0.6 }));
    rows.forEach(([id, name, look], r) => {
      const y = 62 + r * 272, nameX = 14 + Math.max(26, tw(id, 26) + 12);
      b.push(R(14, y, W - 28, 2, C.hair), T(14, y + 30, id, 26, "#FFFFFF"), T(nameX, y + 29, name, 19, NOTE, { w: 600, ls: 0.6 }));
      SITUATIONS.forEach((c) => b.push(blockCell(c, look, y + 48)));
    });
    return b.join("");
  }

  return { S, lab, study, screen, note, defs, shape, lum, contrast, padded, blockCell, blockSheet };
})();
