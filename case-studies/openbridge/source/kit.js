"use strict";
/* LCARS pattern-catalog kit.
 *
 * Every plate is one SVG string built from these helpers. Conventions:
 *   - Units are SVG user units = CSS px at the plate's native size (PLATE.W x PLATE.H).
 *   - All text is UPPERCASE (write it that way; the kit does not transform it) and set in Antonio.
 *   - Smallest text 11. Labels 12-13 (lilac, weight 600). Study-layer text 11-12 (dim). Values 18+ (tan, weight 700).
 *   - Colour is by ROLE (rulebook C3), never by taste:
 *       tan     measured / current state                 sky    planned, predicted, commanded, setpoint, model
 *       orange  focus inside measured data: NOW, the     blue   fixed references: limits, structure, scales' frames
 *               selection, section titles                lilac  labels and scales
 *       gold    illumination (sun, lamps)                dim    disabled, no data, study layer      off  unlit / empty
 *       yellow  CAUTION only                             red    WARNING only                        (never decorative)
 *   - Chrome (frame, sidebar, header blocks, pills) uses the pastel colours for grouping only (C6).
 *   - No legends, no explanatory captions (G2, W2). Label the data where it is.
 *   - Nothing green for "OK". Normal is quiet (C2).
 */
const PLATES = [];
const LC = (() => {
  const C = {
    orange: "#FF9900", tan: "#FFCC99", lilac: "#CC99CC", blue: "#9999FF", sky: "#99CCFF",
    yellow: "#FFCC33", red: "#FF5555", gold: "#F0B030",
    dim: "#6E5E6E", off: "#2B2330", hair: "#3A2F3A", faint: "#1D171D",
    steel: "#8899CC", peach: "#FF8866", purple: "#8F6A9A", fill: "#4A4450",
    white: "#F5ECE0", planet: "#1E2240", relief: "#2E3470", black: "#000000",
  };
  const FONT = 'Antonio, "Arial Narrow", sans-serif';
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const n = (v) => Math.round(v * 100) / 100;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fmt = (v, d = 1) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pad2 = (v) => String(Math.floor(v)).padStart(2, "0");
  const hm = (hours) => `${pad2(((hours % 24) + 24) % 24)}:${pad2(Math.round((((hours % 1) + 1) % 1) * 60) % 60)}`;

  // ---------------------------------------------------------------- colour maths
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const mute = (c, k = 0.5) => mix(c, "#000000", k);                 // darken a chrome colour (inactive pill, rest theme)
  const stops = (S) => (t) => { t = clamp(t, S[0][0], S[S.length - 1][0]); for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mix(S[i - 1][1], S[i][1], (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S[S.length - 1][1]; };
  // CL-2 sequential field ramp: luminance rises monotonically, hue stays clear of yellow/red (alert colours are never part of a ramp)
  const ramp = stops([[0, "#000000"], [0.18, "#1E1630"], [0.42, "#55397A"], [0.66, "#A9709F"], [0.86, "#FFCC99"], [1, "#FFF4E2"]]);
  // CL-3 diverging field ramp, t in -1..1: sky below the reference, tan above, dark at the reference
  const rampDiv = stops([[-1, "#99CCFF"], [-0.5, "#40699A"], [0, "#14111A"], [0.5, "#9A6540"], [1, "#FFCC99"]]);

  // ---------------------------------------------------------------- deterministic noise
  function rng(seed = 1) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

  // ---------------------------------------------------------------- scales
  const lin = (d0, d1, r0, r1) => (v) => r0 + (r1 - r0) * (v - d0) / (d1 - d0);
  const log = (d0, d1, r0, r1) => (v) => r0 + (r1 - r0) * (Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0));

  // ---------------------------------------------------------------- text
  let ctx = null;
  function tw(s, size, w = 700, ls = 0) {                              // measured text width (needs the font loaded)
    s = String(s);
    if (!ctx && typeof document !== "undefined") ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return s.length * size * 0.45 + ls * s.length;
    ctx.font = `${w} ${size}px ${FONT}`;
    return ctx.measureText(s).width + ls * s.length;
  }
  // T(x, y, text, size, fill, { a: "start|middle|end", w: weight, ls: letter-spacing, op: opacity, rot: degrees })
  function T(x, y, s, size, fill, o = {}) {
    const a = o.a || "start", w = o.w ?? 700;
    return `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" font-weight="${w}"` +
      (a !== "start" ? ` text-anchor="${a}"` : "") + (o.ls ? ` letter-spacing="${o.ls}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") +
      (o.rot ? ` transform="rotate(${o.rot} ${n(x)} ${n(y)})"` : "") + `>${esc(s)}</text>`;
  }
  const lab = (x, y, s, o = {}) => T(x, y, s, o.size ?? 12, o.col ?? C.lilac, { w: 600, ls: 0.4, ...o });   // label
  const study = (x, y, s, o = {}) => T(x, y, s, o.size ?? 11, o.col ?? C.dim, { w: 600, ...o });             // study-layer text
  // value with a small unit after it (T2). Returns the SVG; valueW() gives its width for layout.
  function val(x, y, v, size, col = C.tan, o = {}) {
    const a = o.a || "start", u = o.u, us = o.us ?? Math.max(11, Math.round(size * 0.45)), ucol = o.ucol ?? C.lilac;
    if (!u) return T(x, y, v, size, col, { a, w: o.w ?? 700 });
    const vw = tw(v, size, o.w ?? 700), uw = tw(u, us, 600), g = Math.max(3, size * 0.12);
    const x0 = a === "end" ? x - vw - g - uw : a === "middle" ? x - (vw + g + uw) / 2 : x;
    return T(x0, y, v, size, col, { w: o.w ?? 700 }) + T(x0 + vw + g, y, u, us, ucol, { w: 600 });
  }

  // ---------------------------------------------------------------- shapes
  const R = (x, y, w, h, fill, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${fill}"` +
    (o.rx ? ` rx="${o.rx}"` : "") + (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1.5}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.dash ? ` stroke-dasharray="${o.dash}"` : "") + "/>";
  const Ln = (x1, y1, x2, y2, col, sw = 1, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${col}" stroke-width="${sw}"` +
    (o.dash ? ` stroke-dasharray="${o.dash}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.cap ? ` stroke-linecap="${o.cap}"` : "") + "/>";
  const Ci = (x, y, r, fill, o = {}) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"` + (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1.5}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.dash ? ` stroke-dasharray="${o.dash}"` : "") + "/>";
  const P = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? "none"}"` + (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1.5}"` : "") +
    (o.dash ? ` stroke-dasharray="${o.dash}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.join ? ` stroke-linejoin="${o.join}"` : "") + (o.cap ? ` stroke-linecap="${o.cap}"` : "") + "/>";
  const pts = (a) => a.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
  // poly(points, colour, width, { dash, fill, op })
  const poly = (a, col, sw = 1.5, o = {}) => `<polyline points="${pts(a)}" fill="${o.fill ?? "none"}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"` +
    (o.dash ? ` stroke-dasharray="${o.dash}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.cap ? ` stroke-linecap="${o.cap}"` : "") + "/>";
  const area = (a, baseY, col, op = 0.2) => a.length ? `<polygon points="${pts([[a[0][0], baseY], ...a, [a[a.length - 1][0], baseY]])}" fill="${col}" fill-opacity="${op}"/>` : "";
  const G = (inner, o = {}) => `<g` + (o.tr ? ` transform="${o.tr}"` : "") + (o.op != null ? ` opacity="${o.op}"` : "") + (o.clip ? ` clip-path="url(#${o.clip})"` : "") + `>${inner}</g>`;
  const clip = (id, x, y, w, h) => `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/></clipPath>`;

  // ---------------------------------------------------------------- themes (C5a: rest quiet, wake on attention)
  // Chrome colours pass through chrome(); data and alert colours never do.
  let THEME = "bright";
  const theme = (t) => { THEME = t; };
  const chrome = (c) => (c === C.yellow || c === C.red) ? c : THEME === "muted" ? mute(c, 0.5) : THEME === "rest" ? mix(mute(c, 0.86), C.off, 0.55) : c;
  const ink = (c) => (c === C.yellow || c === C.red || THEME !== "rest") ? "#000" : C.dim;   // text on a chrome block

  // ---------------------------------------------------------------- FR-1 / FR-2 frame
  // One C-shaped frame: optional top elbow + header bar, sidebar blocks, optional bottom elbow + footer bar. Open on the right.
  // frame({ x, y, W, H, sb, gap,
  //         top:    { h, eh, arm, col, label, items: [ {w|flex, col, t, kind: "blk"|"big"|"cap", size} ] },
  //         bottom: { same },
  //         side:   [ { h | flex, col, num, name, st, cur: true (current screen), alert: "caution"|"warning" } ] })
  // Stack two frames (first with bottom only, second with top) to get the FR-2 hinge layout.
  // Returns { svg, inner: {x, y, w, h} } where inner is the content rectangle.
  function frame(o) {
    const X = o.x ?? 0, Y = o.y ?? 0, W = o.W, H = o.H, sb = o.sb ?? 112, gap = o.gap ?? 5, out = [];
    const top = o.top, bot = o.bottom, th = top ? (top.h ?? 36) : 0, bh = bot ? (bot.h ?? 30) : 0;
    const Ro = o.R ?? Math.round(sb * 0.52);
    const ehT = top ? (top.eh ?? th + 50) : 0, ehB = bot ? (bot.eh ?? bh + 44) : 0;
    const bar = (b, y, h, isTop) => {
      const arm = b.arm ?? 300, r = Math.round(h * 0.7), col = chrome(b.col);
      const eh = isTop ? ehT : ehB;
      if (isTop) out.push(P(`M${X} ${Y + eh} L${X} ${Y + Ro} A${Ro} ${Ro} 0 0 1 ${X + Ro} ${Y} L${X + arm} ${Y} L${X + arm} ${Y + h} L${X + sb + r} ${Y + h} A${r} ${r} 0 0 0 ${X + sb} ${Y + h + r} L${X + sb} ${Y + eh} Z`, { fill: col }));
      else { const y0 = Y + H - eh, y1 = Y + H; out.push(P(`M${X} ${y0} L${X + sb} ${y0} L${X + sb} ${y1 - h - r} A${r} ${r} 0 0 0 ${X + sb + r} ${y1 - h} L${X + arm} ${y1 - h} L${X + arm} ${y1} L${X + Ro} ${y1} A${Ro} ${Ro} 0 0 1 ${X} ${y1 - Ro} Z`, { fill: col })); }
      if (b.label) out.push(T(X + arm - 10, y + h - Math.round(h * 0.2), b.label, Math.round(h * 0.6), ink(b.col), { a: "end" }));
      const items = b.items || [], x0 = X + arm + gap, total = X + W - x0 - gap * (items.length - 1);
      const fixed = items.reduce((s, it) => s + (it.flex ? 0 : it.w), 0), fl = items.reduce((s, it) => s + (it.flex || 0), 0);
      let x = x0;
      for (const it of items) {
        const w = it.flex ? (total - fixed) * it.flex / fl : it.w;
        if (it.kind === "big") out.push(T(x + w - 4, y + h - Math.round(h * 0.1), it.t, it.size ?? Math.round(h * 0.95), it.col ?? C.tan, { a: "end" }));
        else if (it.kind === "cap") { out.push(P(`M${n(x)} ${y} L${n(x + w - h / 2)} ${y} A${h / 2} ${h / 2} 0 0 1 ${n(x + w - h / 2)} ${y + h} L${n(x)} ${y + h} Z`, { fill: chrome(it.col) })); if (it.t) out.push(T(x + w - h / 2 - 2, y + h - Math.round(h * 0.2), it.t, it.size ?? Math.round(h * 0.5), ink(it.col), { a: "end" })); }
        else { out.push(R(x, y, w, h, chrome(it.col))); if (it.t) out.push(T(x + w - 8, y + h - Math.round(h * 0.2), it.t, it.size ?? Math.round(h * 0.5), ink(it.col), { a: "end" })); }
        x += w + gap;
      }
    };
    if (top) bar(top, Y, th, true);
    if (bot) bar(bot, Y + H - bh, bh, false);
    // sidebar blocks (FR-3): number, name, state word, bottom-right aligned. The current screen's block reaches 10 px further right.
    const s0 = Y + (top ? ehT + gap : 0), s1 = Y + H - (bot ? ehB + gap : 0), side = o.side || [];
    const fixedH = side.reduce((s, b) => s + (b.flex ? 0 : b.h), 0) + gap * Math.max(0, side.length - 1), fl = side.reduce((s, b) => s + (b.flex || 0), 0);
    let y = s0;
    for (const b of side) {
      const h = b.flex ? (s1 - s0 - fixedH) * b.flex / fl : b.h;
      const col = b.alert === "warning" ? C.red : b.alert === "caution" ? C.yellow : chrome(b.col), tc = b.ink ?? (b.alert ? "#000" : ink(b.col));
      out.push(R(X, y, sb + (b.cur ? 10 : 0), h, col));
      const tx = X + sb - 9; let ty = y + h - 8;
      if (b.st) { out.push(T(tx, ty, b.st, 11, tc, { a: "end", w: 600 })); ty -= 13; }
      if (b.name) { out.push(T(tx, ty, b.name, 16, tc, { a: "end" })); ty -= 17; }
      if (b.num) out.push(T(tx, ty, b.num, 11, tc, { a: "end", w: 600 }));
      y += h + gap;
    }
    const ix = X + sb + 28, iy = Y + (top ? th + 16 : 8), ib = Y + H - (bot ? bh + 12 : 8);
    return { svg: out.join(""), inner: { x: ix, y: iy, w: X + W - ix - 20, h: ib - iy } };
  }

  // FR-4 section head: title in the section's colour, rule running to the right edge.
  function sec(x, y, w, title, col = C.lilac, o = {}) {
    const size = o.size ?? 17, t = tw(title, size) + (o.sub ? 10 + tw(o.sub, 13, 600) : 0);
    const rx = Math.max(x + t + 16, x + w * (o.from ?? 0.62));
    return T(x, y + size - 2, title, size, chrome(col)) + (o.sub ? T(x + tw(title, size) + 10, y + size - 2, o.sub, 13, o.subCol ?? C.lilac, { w: 600 }) : "") +
      (rx < x + w - 8 ? R(rx, y + Math.round(size / 2) - 1, x + w - rx, 3, chrome(col)) : "");
  }

  // FR-5 tray: thin-line sub-frame, always open on one side ("r", "l", "t" or "b"). opt: { open, r, col, sw, label }
  function tray(x, y, w, h, o = {}) {
    const open = o.open ?? "r", r = o.r ?? 10, col = o.col ?? C.blue, x1 = x + w, y1 = y + h; let d;
    if (open === "r") d = `M${x1} ${y} L${x + r} ${y} A${r} ${r} 0 0 0 ${x} ${y + r} L${x} ${y1 - r} A${r} ${r} 0 0 0 ${x + r} ${y1} L${x1} ${y1}`;
    else if (open === "l") d = `M${x} ${y} L${x1 - r} ${y} A${r} ${r} 0 0 1 ${x1} ${y + r} L${x1} ${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} L${x} ${y1}`;
    else if (open === "b") d = `M${x} ${y1} L${x} ${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} L${x1 - r} ${y} A${r} ${r} 0 0 1 ${x1} ${y + r} L${x1} ${y1}`;
    else d = `M${x} ${y} L${x} ${y1 - r} A${r} ${r} 0 0 0 ${x + r} ${y1} L${x1 - r} ${y1} A${r} ${r} 0 0 0 ${x1} ${y1 - r} L${x1} ${y}`;
    return P(d, { stroke: col, sw: o.sw ?? 1.5 }) + (o.label ? lab(x + 10, y + 16, o.label, { col: o.labelCol ?? col }) : "");
  }

  // ---------------------------------------------------------------- readouts
  // RD-1 readout: tick bar, small label, large value, small unit. opt: { u, size, col, tick, w, st (state word), stCol }
  function readout(x, y, label, value, o = {}) {
    const size = o.size ?? 30, col = o.col ?? C.tan, hgt = 16 + size + (o.st ? 14 : 0), out = [];
    if (o.tick !== false) out.push(R(x, y, 4, hgt, o.tick ?? C.lilac));
    const tx = x + (o.tick !== false ? 12 : 0);
    out.push(lab(tx, y + 11, label));
    out.push(val(tx, y + 14 + size * 0.9, value, size, col, { u: o.u }));
    if (o.st) out.push(T(tx, y + hgt - 1, o.st, 11, o.stCol ?? C.dim, { w: 600 }));
    return out.join("");
  }
  // RD-17 label-value list. rows: [label, value, {col, u, tick}] ; opt: { rowH, size, tick }
  function list(x, y, w, rows, o = {}) {
    const rh = o.rowH ?? 26, size = o.size ?? 18, out = [];
    rows.forEach(([l, v, r = {}], i) => {
      const yy = y + i * rh;
      out.push(R(x, yy + 3, 4, rh - 6, r.tick ?? o.tick ?? C.blue));
      out.push(lab(x + 12, yy + rh / 2 + 5, l));
      out.push(val(x + w, yy + rh / 2 + size * 0.36, v, size, r.col ?? C.tan, { a: "end", u: r.u }));
    });
    return out.join("");
  }
  // RD-3 segmented bar, horizontal. f = lit fraction 0..1.
  // opt: { n, gap, col, zone(p) -> colour of a LIT segment at p (R3), center: fraction for a deviation bar (RD-6),
  //        ticks: [{p, col, label, side: "below"|"above"}], bugs: [{p, col, side: "above"|"below", label}], range: [p0, p1, col] bracket (RD-4) }
  function seg(x, y, w, h, f, o = {}) {
    const N = o.n ?? 20, gap = o.gap ?? 2, sw = (w - gap * (N - 1)) / N, col = o.col ?? C.tan, out = [];
    for (let i = 0; i < N; i++) {
      const p = (i + 0.5) / N, lit = o.center != null ? (p >= Math.min(f, o.center) && p <= Math.max(f, o.center)) : p <= f;
      out.push(R(x + i * (sw + gap), y, sw, h, lit ? (o.zone ? o.zone(p) : col) : C.off));
    }
    for (const t of o.ticks || []) {
      const tx = x + t.p * w, above = t.side === "above";
      out.push(R(tx - 1, above ? y - 5 : y + h + 1, 2, 4, t.col ?? C.blue));
      if (t.label) out.push(T(tx, above ? y - 8 : y + h + 16, t.label, 11, t.col ?? C.blue, { a: t.a ?? "middle", w: 600 }));
    }
    for (const b of o.bugs || []) {
      const bx = x + b.p * w, above = b.side !== "below";
      out.push(bug(bx, above ? y - 1 : y + h + 1, above ? "down" : "up", 6, b.col ?? C.sky));
      if (b.label) out.push(T(bx, above ? y - 10 : y + h + 19, b.label, 11, b.col ?? C.sky, { a: b.a ?? "middle", w: 600 }));
    }
    if (o.range) out.push(bracket(x + o.range[0] * w, x + o.range[1] * w, y + h + 2, { col: o.range[2] ?? C.lilac }));
    return out.join("");
  }
  // RD-12 level column: vertical segmented bar, bottom-up. opt as seg(), plus cols: per-segment colours (stratified tank)
  function segV(x, y, w, h, f, o = {}) {
    const N = o.n ?? 12, gap = o.gap ?? 2, sh = (h - gap * (N - 1)) / N, col = o.col ?? C.tan, out = [];
    for (let i = 0; i < N; i++) {
      const p = (i + 0.5) / N, lit = p <= f;
      out.push(R(x, y + h - (i + 1) * sh - i * gap, w, sh, lit ? (o.cols ? o.cols[i] : o.zone ? o.zone(p) : col) : C.off));
    }
    for (const t of o.ticks || []) { const ty = y + h - t.p * h; out.push(R(x + w + 1, ty - 1, 5, 2, t.col ?? C.blue)); if (t.label) out.push(T(x + w + 9, ty + 4, t.label, 11, t.col ?? C.blue, { w: 600 })); }
    for (const b of o.bugs || []) { const by = y + h - b.p * h; out.push(bug(x - 1, by, "right", 6, b.col ?? C.sky)); if (b.label) out.push(T(x - 10, by + 4, b.label, 11, b.col ?? C.sky, { a: "end", w: 600 })); }
    return out.join("");
  }
  // RD-11 status dot. state: "on" | "off" | "caution" | "warning" | "plan" | "nodata"
  function dot(x, y, r, state = "on", col = C.tan) {
    if (state === "off") return Ci(x, y, r, C.off);
    if (state === "nodata") return Ci(x, y, r - 0.75, "none", { stroke: C.dim, sw: 1.5, dash: "2 2" });
    if (state === "plan") return Ci(x, y, r - 0.75, "none", { stroke: C.sky, sw: 1.5 });
    return Ci(x, y, r, state === "caution" ? C.yellow : state === "warning" ? C.red : col);
  }
  // RD-8 trend strip on a FIXED scale (G1). values -> polyline in the box; marks the last point.
  function trend(x, y, w, h, values, v0, v1, o = {}) {
    const col = o.col ?? C.tan, sx = lin(0, values.length - 1, x, x + w), sy = (v) => y + h - clamp((v - v0) / (v1 - v0)) * h;
    const a = values.map((v, i) => [sx(i), sy(v)]);
    return (o.base !== false ? Ln(x, y + h, x + w, y + h, C.hair) : "") + poly(a, col, o.sw ?? 1.5) + Ci(a[a.length - 1][0], a[a.length - 1][1], 2.5, col);
  }

  // ---------------------------------------------------------------- annotation
  // AN-3 bug: triangle whose TIP is at (x, y), pointing dir ("down" | "up" | "left" | "right")
  function bug(x, y, dir, s = 6, col = C.sky) {
    const d = { down: [[-s, -s * 1.2], [s, -s * 1.2]], up: [[-s, s * 1.2], [s, s * 1.2]], right: [[-s * 1.2, -s], [-s * 1.2, s]], left: [[s * 1.2, -s], [s * 1.2, s]] }[dir];
    return `<polygon points="${pts([[x, y], [x + d[0][0], y + d[0][1]], [x + d[1][0], y + d[1][1]]])}" fill="${col}"/>`;
  }
  // AN-2 range bracket between x0 and x1 at y. opt: { dir: "down" (legs up, default) | "up", h, col, label, sw }
  function bracket(x0, x1, y, o = {}) {
    const h = o.h ?? 5, up = o.dir === "up", col = o.col ?? C.lilac;
    return P(up ? `M${n(x0)} ${y + h} L${n(x0)} ${y} L${n(x1)} ${y} L${n(x1)} ${y + h}` : `M${n(x0)} ${y - h} L${n(x0)} ${y} L${n(x1)} ${y} L${n(x1)} ${y - h}`, { stroke: col, sw: o.sw ?? 1.3 }) +
      (o.label ? T((x0 + x1) / 2, up ? y - 4 : y + 13, o.label, 11, col, { a: "middle", w: 600 }) : "");
  }
  // vertical bracket (for a span along y). opt: { dir: "left" (legs point right) | "right", w, col, label }
  function bracketV(x, y0, y1, o = {}) {
    const w = o.w ?? 5, col = o.col ?? C.lilac, s = o.dir === "right" ? -1 : 1;
    return P(`M${x + s * w} ${n(y0)} L${x} ${n(y0)} L${x} ${n(y1)} L${x + s * w} ${n(y1)}`, { stroke: col, sw: o.sw ?? 1.3 });
  }
  // AN-4 reticle: four corner brackets around a box. Marks the selection without covering it.
  function reticle(x, y, w, h, o = {}) {
    const l = o.len ?? 9, col = o.col ?? C.orange, x1 = x + w, y1 = y + h;
    return P(`M${x} ${y + l} L${x} ${y} L${x + l} ${y} M${x1 - l} ${y} L${x1} ${y} L${x1} ${y + l} M${x1} ${y1 - l} L${x1} ${y1} L${x1 - l} ${y1} M${x + l} ${y1} L${x} ${y1} L${x} ${y1 - l}`, { stroke: col, sw: o.sw ?? 2 });
  }
  // AN-5 leader: thin line from a point on the drawing to a label position, with one bend. opt: { col, dot }
  function leader(x0, y0, x1, y1, o = {}) {
    const col = o.col ?? C.lilac, bend = o.bend ?? (x1 > x0 ? x1 - Math.min(40, Math.abs(x1 - x0) * 0.4) : x1 + Math.min(40, Math.abs(x1 - x0) * 0.4));
    return poly([[x0, y0], [bend, y1], [x1, y1]], col, o.sw ?? 1) + (o.dot !== false ? Ci(x0, y0, 2, col) : "");
  }
  // AN-6 caliper: measures an interval between x0 and x1 at y, with end stops and a centred label
  function caliper(x0, x1, y, label, o = {}) {
    const col = o.col ?? C.sky, h = o.h ?? 6, t = label ? tw(label, 11, 600) + 8 : 0, m = (x0 + x1) / 2;
    const fits = x1 - x0 > t + 10;
    return Ln(x0, y - h, x0, y + h, col, 1.3) + Ln(x1, y - h, x1, y + h, col, 1.3) +
      (fits ? Ln(x0, y, m - t / 2, y, col, 1.3) + Ln(m + t / 2, y, x1, y, col, 1.3) + T(m, y + 4, label, 11, col, { a: "middle", w: 600 })
            : Ln(x0, y, x1, y, col, 1.3) + (label ? T(m, y - h - 3, label, 11, col, { a: "middle", w: 600 }) : ""));
  }
  // AN-8 tag: small outlined word (EST, STALE, MODEL, HOLD)
  function tag(x, y, s, col = C.lilac, o = {}) {
    const size = o.size ?? 11, w = tw(s, size, 600) + 8;
    return R(x, y - size, w, size + 4, "none", { stroke: col, sw: 1, rx: 2 }) + T(x + 4, y, s, size, col, { w: 600 });
  }

  // ---------------------------------------------------------------- controls (CT) and alerts (AL)
  // CT-1 pill. Round ends mean "touchable": only pills (and numbered sidebar blocks) are operable.
  // opt: { num, state: "on" | "idle" | "disabled" | "armed" | "pending", ink, capL, capR (default both), size, a }
  function pill(x, y, w, h, col, label, o = {}) {
    const st = o.state ?? "on", r = h / 2, out = [];
    const fill = st === "disabled" ? C.off : st === "idle" ? mute(chrome(col), 0.72) : chrome(col);
    const tc = st === "disabled" ? C.dim : st === "idle" ? chrome(col) : o.ink ?? "#000";   // idle: bright text on the muted body, so it stays legible
    const l = o.capL === false ? 0 : r, rr = o.capR === false ? 0 : r;
    const d = `M${n(x + l)} ${y} L${n(x + w - rr)} ${y} ` + (rr ? `A${r} ${r} 0 0 1 ${n(x + w - rr)} ${y + h} ` : `L${n(x + w)} ${y + h} `) + `L${n(x + l)} ${y + h} ` + (l ? `A${r} ${r} 0 0 1 ${n(x + l)} ${y} ` : `L${n(x)} ${y} `) + "Z";
    if (st === "pending") out.push(P(d, { stroke: C.sky, sw: 2, dash: "5 4" }));
    else if (st === "armed") out.push(P(d, { fill: "none", stroke: chrome(col), sw: 2.5 }));
    else out.push(P(d, { fill }));
    const size = o.size ?? Math.round(h * 0.42), ty = y + h / 2 + size * 0.36, c2 = st === "pending" ? C.sky : st === "armed" ? chrome(col) : tc;
    if (o.num) out.push(T(x + Math.max(l, 10), ty, o.num, Math.max(11, size - 4), c2, { w: 600 }));
    out.push(T(o.a === "start" ? x + Math.max(l, 10) + (o.num ? tw(o.num, size - 4, 600) + 8 : 0) : x + w - Math.max(rr * 0.8, 10), ty, label, size, c2, { a: o.a === "start" ? "start" : "end" }));
    return out.join("");
  }
  // AL-1 alert band. level: "nominal" | "advisory" | "caution" | "warning". Dark and quiet when nominal (A1).
  function alertBand(x, y, w, h, level, msg, o = {}) {
    const col = { nominal: C.off, advisory: C.blue, caution: C.yellow, warning: C.red }[level], word = (o.word ?? level).toUpperCase();
    const size = Math.round(h * 0.55), bw = o.bw ?? Math.round(tw("ADVISORY", size) + h * 0.9), r = h / 2;
    return P(`M${x + r} ${y} L${x + bw} ${y} L${x + bw} ${y + h} L${x + r} ${y + h} A${r} ${r} 0 0 1 ${x + r} ${y} Z`, { fill: col }) +
      T(x + bw - 10, y + h / 2 + size * 0.36, word, size, level === "nominal" ? C.dim : "#000", { a: "end" }) +
      T(x + bw + 14, y + h / 2 + size * 0.36, msg, size, level === "nominal" ? C.dim : col) +
      (o.more ? T(x + w - r - 14, y + h / 2 + size * 0.3, o.more, Math.round(size * 0.7), col, { a: "end" }) : "") +
      P(`M${x + w - r - 6} ${y} L${x + w - r} ${y} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} L${x + w - r - 6} ${y + h} Z`, { fill: col });
  }

  // ---------------------------------------------------------------- axes
  // axisX(scale, values, y, { fmt, col, size, tick: length (negative = upward), grid: [y0, y1] })
  function axisX(sx, vals, y, o = {}) {
    const col = o.col ?? C.dim, f = o.fmt ?? String, out = [];
    for (const v of vals) { const x = sx(v); if (o.grid) out.push(Ln(x, o.grid[0], x, o.grid[1], o.gridCol ?? C.faint)); if (o.tick) out.push(Ln(x, y, x, y + o.tick, col)); out.push(T(x, y + (o.dy ?? 13) + (o.tick > 0 ? o.tick : 0), f(v), o.size ?? 11, col, { a: "middle", w: 600 })); }
    return out.join("");
  }
  // axisY(scale, values, x, { fmt, col, size, side: "left" | "right", grid: [x0, x1] })
  function axisY(sy, vals, x, o = {}) {
    const col = o.col ?? C.dim, f = o.fmt ?? String, left = o.side !== "right", out = [];
    for (const v of vals) { const y = sy(v); if (o.grid) out.push(Ln(o.grid[0], y, o.grid[1], y, o.gridCol ?? C.faint)); out.push(T(x + (left ? -5 : 5), y + 4, f(v), o.size ?? 11, col, { a: left ? "end" : "start", w: 600 })); }
    return out.join("");
  }

  // ---------------------------------------------------------------- fields (PL-5, PL-9)
  // Renders an nx-by-ny scalar field through a ramp into an embedded image. fn(ix, iy) -> t (0..1 for ramp, -1..1 for rampDiv). Row 0 is the TOP.
  function field(x, y, w, h, nx, ny, fn, o = {}) {
    const cv = document.createElement("canvas"); cv.width = nx; cv.height = ny;
    const c2 = cv.getContext("2d"), im = c2.createImageData(nx, ny), rp = o.ramp ?? ramp, cache = new Map();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const t = Math.round(fn(i, j) * 255) / 255; let rgb = cache.get(t); if (!rgb) { rgb = hex(rp(t)); cache.set(t, rgb); }
      const k = (j * nx + i) * 4; im.data[k] = rgb[0]; im.data[k + 1] = rgb[1]; im.data[k + 2] = rgb[2]; im.data[k + 3] = 255;
    }
    c2.putImageData(im, 0, 0);
    return `<image x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none" href="${cv.toDataURL("image/png")}"` + (o.smooth ? "" : ` style="image-rendering:pixelated"`) + "/>";
  }
  // ramp key: a strip showing the ramp with its end values, for the study layer (the one place a scale key is allowed: it IS the axis of the field)
  function rampKey(x, y, w, h, o = {}) {
    const N = 48, rp = o.ramp ?? ramp, t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, out = [];
    for (let i = 0; i < N; i++) out.push(R(x + i * w / N, y, w / N + 0.4, h, rp(t0 + (t1 - t0) * (i + 0.5) / N)));
    return out.join("") + (o.lo != null ? study(x, y + h + 12, o.lo) : "") + (o.hi != null ? study(x + w, y + h + 12, o.hi, { a: "end" }) : "") + (o.label ? lab(x + w / 2, y + h + 12, o.label, { a: "middle", size: 11 }) : "");
  }

  // ---------------------------------------------------------------- diagram symbols (DG-2, DG-3)
  // Equipment state is drawn by FILL, with a word where it matters: running/closed/energised = solid, stopped/open/dead = outline (never by colour alone).
  const sym = {
    // pump or compressor: circle with a triangle pointing in the flow direction (deg). on -> solid.
    pump(x, y, r, on, o = {}) { const col = o.col ?? C.tan, a = (o.deg ?? 0) * Math.PI / 180, p = (k, d) => [x + Math.cos(a + k) * d, y + Math.sin(a + k) * d];
      return Ci(x, y, r, on ? col : "#000", { stroke: col, sw: 2 }) + `<polygon points="${pts([p(0, r * 0.62), p(2.4, r * 0.55), p(-2.4, r * 0.55)])}" fill="${on ? "#000" : col}"/>`; },
    // valve: bow-tie. open -> solid, closed -> outline; pos 0..1 draws partial fill (modulating). vertical: true rotates it.
    valve(x, y, s, open, o = {}) { const col = o.col ?? C.tan, v = o.vertical, a = v ? [[x - s * 0.6, y - s], [x + s * 0.6, y - s], [x, y]] : [[x - s, y - s * 0.6], [x - s, y + s * 0.6], [x, y]], b = v ? [[x - s * 0.6, y + s], [x + s * 0.6, y + s], [x, y]] : [[x + s, y - s * 0.6], [x + s, y + s * 0.6], [x, y]];
      return [a, b].map((q) => `<polygon points="${pts(q)}" fill="${open ? col : "#000"}" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>`).join(""); },
    // breaker / switch on a horizontal run centred at x: closed -> bar across, open -> bar lifted 30 degrees. w = gap width.
    breaker(x, y, closed, o = {}) { const col = o.col ?? C.tan, w = o.w ?? 18;
      return R(x - w / 2 - 1, y - 4, w + 2, 8, "#000") + Ci(x - w / 2, y, 2.5, col) + Ci(x + w / 2, y, 2.5, col) + (closed ? Ln(x - w / 2, y, x + w / 2, y, col, 3) : Ln(x - w / 2, y, x + w / 2 - 3, y - w * 0.55, col, 2)); },
    // heat exchanger: box with a zig-zag
    hx(x, y, w, h, o = {}) { const col = o.col ?? C.tan, k = 5, a = []; for (let i = 0; i <= k * 2; i++) a.push([x + w * 0.2 + (i % 2) * w * 0.6, y + h * 0.12 + i * h * 0.76 / (k * 2)]);
      return R(x, y, w, h, "#000", { stroke: col, sw: 1.5, rx: 3 }) + poly(a, col, 1.5); },
    // tank outline (rounded), contents drawn separately (segV)
    tank(x, y, w, h, o = {}) { return R(x, y, w, h, "#000", { stroke: o.col ?? C.blue, sw: 1.5, rx: o.rx ?? Math.min(w, h) * 0.25 }); },
    // flow chevrons along a segment from (x0,y0) to (x1,y1): direction marks, drawn only when there is flow (M3)
    chev(x0, y0, x1, y1, o = {}) { const col = o.col ?? C.tan, N = o.n ?? Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / (o.every ?? 70))), a = Math.atan2(y1 - y0, x1 - x0), s = o.s ?? 5, out = [];
      for (let i = 1; i <= N; i++) { const t = i / (N + 1), cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t, q = (k) => [cx + Math.cos(a + k) * s * 1.3, cy + Math.sin(a + k) * s * 1.3];
        out.push(poly([q(2.5), [cx + Math.cos(a) * s * 0.6, cy + Math.sin(a) * s * 0.6], q(-2.5)], col, o.sw ?? 1.6)); }
      return out.join(""); },
  };

  // ---------------------------------------------------------------- root
  const svg = (W, H, inner, label = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" font-family='${FONT}' style="font-variant-numeric:tabular-nums;display:block;background:#000">${R(0, 0, W, H, "#000")}${inner}</svg>`;

  return { C, FONT, esc, n, clamp, fmt, pad2, hm, mix, mute, ramp, rampDiv, stops, rng, gauss, lin, log, tw, T, lab, study, val, R, Ln, Ci, P, pts, poly, area, G, clip,
    theme, chrome, ink, frame, sec, tray, readout, list, seg, segV, dot, trend, bug, bracket, bracketV, reticle, leader, caliper, tag, pill, alertBand, axisX, axisY, field, rampKey, sym, svg };
})();
if (typeof module !== "undefined") module.exports = { LC, PLATES };
