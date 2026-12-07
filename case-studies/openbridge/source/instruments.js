"use strict";
/* Indicators for angles and for motion relative to a vehicle.
 * The pattern catalog shows a direction only as a polar plot (PL-7) or a wind barb (RD-18), and has a bar from a centre
 * zero lying down (RD-6) and a level column (RD-12). It has no instrument for one steered angle with limits and a
 * commanded value, no mark for speed on a vehicle outline, and no single instrument for a machine with two linked quantities.
 *
 * Each one is the house segmented bar in another shape, so the look carries over:
 *   arc       the bar bent round a pivot           an angle within limits (rudder, roll, pitch)
 *   dial      the bar closed into a ring           an angle round the full circle (heading, azimuth)
 *   upright   the bar stood on end, zero in it     a signed quantity along the vehicle's axis (pitch, thrust)
 *   joined    two upright bars under shared caps   one machine with two quantities (a main engine: speed and pitch)
 *   chevrons  the bar cut into chevrons            motion over the ground, pointing the way it goes
 *   thruster  dial and bar joined                  one machine as one instrument (direction and thrust as a vector)
 *
 * Shared conventions (the guide's colours, plates 1 and 2):
 *   measured is tan, asked for is a sky marker, references are blue, unlit is off;
 *   the marker is sky and stands clear while the value is off target; on target (o.on) it sits on the scale, small and dim,
 *   because sky means "asked for but not yet true";
 *   state "off" lights nothing; an alert colour appears only on lit segments past a limit (o.zone) or on o.col.
 * Screen angles run clockwise from straight up.
 */
const IN = (() => {
  const { C, T, R, Ci, Ln, bug } = LC;
  const rad = (d) => d * Math.PI / 180, n2 = (v) => Math.round(v * 100) / 100;
  const pol = (cx, cy, r, deg) => [n2(cx + r * Math.sin(rad(deg))), n2(cy - r * Math.cos(rad(deg)))];
  const gapDeg = (r, px = 2) => px / r * 180 / Math.PI;

  // one block of a ring between screen angles a0 < a1 and radii r0 < r1. attrs: fill, and optionally stroke / sw
  function block(cx, cy, r0, r1, a0, a1, fill, o = {}) {
    const [x0, y0] = pol(cx, cy, r1, a0), [x1, y1] = pol(cx, cy, r1, a1), [x2, y2] = pol(cx, cy, r0, a1), [x3, y3] = pol(cx, cy, r0, a0), big = a1 - a0 > 180 ? 1 : 0;
    return `<path d="M${x0} ${y0} A${r1} ${r1} 0 ${big} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${big} 0 ${x3} ${y3} Z" fill="${fill}"` +
      (o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1.5}"` : "") + "/>";
  }
  // the asked-for marker on a round scale: a triangle outside the ring, pointing in. Clear of the ring with a stem when off target.
  function mark(cx, cy, r, deg, on) {
    const col = on ? C.dim : C.sky, s = on ? 5.5 : 7.5, tipR = r + (on ? 1 : 8), [tx, ty] = pol(cx, cy, tipR, deg), [bx, by] = pol(cx, cy, tipR + s * 1.3, deg);
    const px = Math.cos(rad(deg)) * s, py = Math.sin(rad(deg)) * s, [sx, sy] = pol(cx, cy, r + 1, deg);
    return `<polygon points="${tx},${ty} ${n2(bx + px)},${n2(by + py)} ${n2(bx - px)},${n2(by - py)}" fill="${col}"/>` + (on ? "" : Ln(tx, ty, sx, sy, col, 2));
  }
  const tick = (cx, cy, r, deg, len, col = C.blue, sw = 2) => { const a = pol(cx, cy, r + 2, deg), b = pol(cx, cy, r + 2 + len, deg); return Ln(a[0], a[1], b[0], b[1], col, sw); };

  // 1 · ARC. o: { min, max, v, a0, a1 (screen angles of min and max), zero, n, w, set, on, state, zone(q), limits: [q, ...], col }
  function arc(cx, cy, r, o) {
    const { min, max, a0, a1 } = o, n = o.n ?? 14, w = o.w ?? 12, zero = o.zero ?? 0, live = o.state !== "off" && o.v != null, out = [];
    const ang = (q) => a0 + (q - min) / (max - min) * (a1 - a0), step = (max - min) / n, g = gapDeg(r) / 2;
    for (let i = 0; i < n; i++) {
      const q0 = min + i * step, qm = q0 + step / 2, lo = Math.min(ang(q0), ang(q0 + step)), hi = Math.max(ang(q0), ang(q0 + step));
      const lit = live && qm > Math.min(zero, o.v) && qm < Math.max(zero, o.v);
      out.push(block(cx, cy, r - w, r, lo + g, hi - g, lit ? (o.zone ? o.zone(qm) : o.col ?? C.tan) : C.off));
    }
    out.push(tick(cx, cy, r, ang(zero), 7));
    for (const q of o.limits || []) out.push(tick(cx, cy, r, ang(q), 5));
    if (live) { const p = pol(cx, cy, r - w - 3, ang(o.v)); out.push(Ln(cx, cy, p[0], p[1], o.col ?? C.tan, 3)); }
    out.push(Ci(cx, cy, 4, live ? (o.col ?? C.tan) : C.dim));
    if (live && o.set != null) out.push(mark(cx, cy, r, ang(o.set), o.on));
    return out.join("");
  }

  // 2 · DIAL. o: { v, set, on, state, n, w, ref (word at the top tick), col, bands: [{ from, to, kind: "hold" | "avoid", hot }] }
  function dial(cx, cy, r, o) {
    const n = o.n ?? 36, w = o.w ?? 10, live = o.state !== "off" && o.v != null, col = o.col ?? C.tan, out = [], g = gapDeg(r) / 2, v = ((o.v ?? 0) % 360 + 360) % 360;
    const st = 360 / n, at = Math.round(v / st) % n;   // segments are centred on the round values, so the pointer meets the middle of the lit one
    for (let i = 0; i < n; i++) out.push(block(cx, cy, r - w, r, (i - 0.5) * st + g, (i + 0.5) * st - g, live && i === at ? col : C.off));
    const banded = (d) => (o.bands || []).some((b) => d >= b.from && d <= b.to);   // a band takes the place of the quarter tick under it
    for (const d of [0, 90, 180, 270]) if (!banded(d)) out.push(tick(cx, cy, r, d, d === 0 ? 9 : 5));
    if (o.ref) out.push(T(cx, cy - r - 16, o.ref, o.refSize ?? 14, C.blue, { a: "middle", w: 600 }));
    for (const b of o.bands || []) {   // a range to hold is an outline, solid while the value is inside; a range to avoid is hatched, coloured only while the value is inside
      const r0 = r + 4, r1 = r + 13;
      if (b.kind === "hold") out.push(block(cx, cy, r0, r1, b.from, b.to, b.hot ? C.sky : "none", { stroke: C.sky, sw: 2 }));
      else out.push(block(cx, cy, r0, r1, b.from, b.to, `url(#${b.hot ? "hYellow" : "hDim"})`, { stroke: b.hot ? C.yellow : C.dim, sw: 1.5 }));
    }
    if (live) { const p = pol(cx, cy, r - w - 3, v); out.push(Ln(cx, cy, p[0], p[1], col, 4)); }
    out.push(Ci(cx, cy, 5, live ? col : C.dim));
    if (live && o.set != null) out.push(mark(cx, cy, r + (o.bands ? 14 : 0), o.set, o.on));
    return out.join("");
  }

  // 3 · UPRIGHT BAR. o: { min, max, v, zero (omit: lit from the foot), n, set, on, state, zone(q), limits: [q, ...], col }
  function upright(x, y, w, h, o) {
    const { min, max } = o, n = o.n ?? 16, gap = 2, sh = (h - gap * (n - 1)) / n, live = o.state !== "off" && o.v != null, zero = o.zero ?? min, out = [];
    const yq = (q) => y + h - (q - min) / (max - min) * h, step = (max - min) / n;
    for (let i = 0; i < n; i++) {
      const qm = min + (i + 0.5) * step, lit = live && qm > Math.min(zero, o.v) && qm < Math.max(zero, o.v);
      out.push(R(x, y + h - (i + 1) * sh - i * gap, w, sh, lit ? (o.zone ? o.zone(qm) : o.col ?? C.tan) : C.off));
    }
    // side: where the asked-for marker stands ("left"); limitSide: where the limit ticks stand (the other side);
    // zeroSide: which way the zero line reaches past the bar ("both"). joined() puts all three on a bar's outer side.
    const side = o.side ?? "left", limitSide = o.limitSide ?? (side === "left" ? "right" : "left"), zeroSide = o.zeroSide ?? "both";
    if (o.zero != null) out.push(R(x - (zeroSide === "right" ? 0 : 6), yq(o.zero) - 1, w + (zeroSide === "both" ? 12 : 6), 2, C.blue));
    for (const q of o.limits || []) out.push(R(limitSide === "right" ? x + w + 2 : x - 8, yq(q) - 1, 6, 2, C.blue));
    if (live && o.set != null) {
      const sy = yq(o.set), d = o.on ? 1 : 9, s = o.on ? 5.5 : 7.5;
      out.push(side === "left" ? bug(x - d, sy, "right", s, o.on ? C.dim : C.sky) : bug(x + w + d, sy, "left", s, o.on ? C.dim : C.sky));
      if (!o.on) out.push(side === "left" ? Ln(x - 9, sy, x, sy, C.sky, 2) : Ln(x + w, sy, x + w + 9, sy, C.sky, 2));
    }
    return out.join("");
  }

  // 3b · TWO BARS, ONE INSTRUMENT: two upright bars one gap apart under shared caps, for one machine with two quantities
  //      (a main engine: speed from the foot, pitch from a zero inside the bar). The caps and the closeness make the pair
  //      one thing; markers, limits and the zero line stand on each bar's outer side.
  //      left, right: options as for upright(). o: { cw (width of one bar), cap (height of a cap), state, capCol }
  function joined(x, y, h, left, right, o = {}) {
    const cw = o.cw ?? 34, gap = 3, cap = o.cap ?? 12, W = 2 * cw + gap, col = o.capCol ?? C.hair;   // the caps are housing, not frame and not data: no colour
    const t1 = y - 2, t0 = t1 - cap, b0 = y + h + 2, b1 = b0 + cap;   // caps: rounded on the outside, flat toward the bars
    const caps = `<path d="M${x} ${t1} A${cap} ${cap} 0 0 1 ${x + cap} ${t0} L${x + W - cap} ${t0} A${cap} ${cap} 0 0 1 ${x + W} ${t1} Z" fill="${col}"/>` +
      `<path d="M${x} ${b0} L${x + W} ${b0} A${cap} ${cap} 0 0 1 ${x + W - cap} ${b1} L${x + cap} ${b1} A${cap} ${cap} 0 0 1 ${x} ${b0} Z" fill="${col}"/>`;
    return caps + upright(x, y, cw, h, { ...left, state: o.state, side: "left", limitSide: "left" }) +
      upright(x + cw + gap, y, cw, h, { ...right, state: o.state, side: "right", limitSide: "right", zeroSide: "right" });
  }

  // 4 · CHEVRONS. o: { v (signed), per (units per chevron), n (each way), axis: "x" | "y", size, state, col, zone(q) }. Positive v points right (x) or up (y).
  //     zone gets the speed a chevron stands for, so only the chevrons past a limit take the alert colour.
  function chevrons(cx, cy, o) {
    const n = o.n ?? 5, s = o.size ?? 24, d = s * 0.42, pitch = s * 0.6, t = s * 0.26, g0 = o.gap ?? 6, live = o.state !== "off" && o.v != null;   // gap: room in the middle, for a hull
    const k = live ? Math.min(n, Math.round(Math.abs(o.v) / o.per)) : 0, sign = Math.sign(o.v || 0), out = [];
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const lit = side === sign && i < k, off = g0 + d + i * pitch, col = lit ? (o.zone ? o.zone((i + 1) * o.per) : o.col ?? C.tan) : C.off;
      const pts = o.axis === "y" ? [[cx - s / 2, cy - side * (off - d)], [cx, cy - side * off], [cx + s / 2, cy - side * (off - d)]]
        : [[cx + side * (off - d), cy - s / 2], [cx + side * off, cy], [cx + side * (off - d), cy + s / 2]];
      out.push(`<polyline points="${pts.map((p) => p.map(n2).join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${n2(t)}" stroke-linejoin="miter"/>`);
    }
    if (o.zero !== false) out.push(o.axis === "y" ? R(cx - s / 2 - 5, cy - 1, s + 10, 2, C.blue) : R(cx - 1, cy - s / 2 - 5, 2, s + 10, C.blue));   // zero: false when a hull stands in the middle
    return out.join("");
  }

  // 5 · ONE MACHINE, ONE INSTRUMENT: an azimuth thruster. The ring gives the direction, a bar along the pointer gives the thrust:
  //     together, the thrust as a vector. o: { angle, setAngle, onAngle, thrust (0..100), setThrust, onThrust, state, zone(q), limit, ref }
  function thruster(cx, cy, r, o) {
    const live = o.state !== "off", w = 8, n = 36, g = gapDeg(r) / 2, a = ((o.angle ?? 0) % 360 + 360) % 360, out = [];
    const at = Math.round(a / 10) % n;
    for (let i = 0; i < n; i++) out.push(block(cx, cy, r - w, r, (i - 0.5) * 10 + g, (i + 0.5) * 10 - g, live && i === at ? C.tan : C.off));
    for (const d of [0, 90, 180, 270]) out.push(tick(cx, cy, r, d, d === 0 ? 9 : 5));
    if (o.ref) out.push(T(cx, cy - r - 16, o.ref, o.refSize ?? 14, C.blue, { a: "middle", w: 600 }));
    // the bar: laid from the hub to the ring, turned to the thruster's direction
    const bw = o.bw ?? 18, r0 = 10, len = r - w - 6 - r0, segs = len >= 80 ? 10 : 5, sh = (len - 2 * (segs - 1)) / segs, bar = [];
    for (let i = 0; i < segs; i++) {   // a segment lights once the thrust passes its middle, and is judged against the limit by its far edge
      const qm = (i + 0.5) / segs * 100, lit = live && o.thrust != null && qm < o.thrust;
      bar.push(R(cx - bw / 2, cy - r0 - (i + 1) * sh - i * 2, bw, sh, lit ? (o.zone ? o.zone((i + 1) / segs * 100) : C.tan) : C.off));
    }
    if (o.limit != null) bar.push(R(cx + bw / 2 + 2, cy - r0 - o.limit / 100 * len - 1, 6, 2, C.blue));
    if (live && o.setThrust != null) { const sy = cy - r0 - o.setThrust / 100 * len; bar.push(bug(cx - bw / 2 - (o.onThrust ? 1 : 8), sy, "right", o.onThrust ? 5 : 6.5, o.onThrust ? C.dim : C.sky), o.onThrust ? "" : Ln(cx - bw / 2 - 8, sy, cx - bw / 2, sy, C.sky, 2)); }
    out.push(`<g transform="rotate(${n2(a)} ${cx} ${cy})">${bar.join("")}</g>`, Ci(cx, cy, 5, live ? C.tan : C.dim));
    if (live && o.setAngle != null) out.push(mark(cx, cy, r, o.setAngle, o.onAngle));
    return out.join("");
  }

  // the vehicle seen from above, bow up: an outline in reference blue (a schematic, not a picture)
  const hull = (cx, y0, y1, w, col = C.blue) => LC.P(`M${cx} ${y0} C${cx + w * 0.5} ${y0 + w * 0.24} ${cx + w / 2} ${y0 + w * 0.5} ${cx + w / 2} ${y0 + w * 0.78} L${cx + w / 2} ${y1} L${cx - w / 2} ${y1} L${cx - w / 2} ${y0 + w * 0.78} C${cx - w / 2} ${y0 + w * 0.5} ${cx - w * 0.5} ${y0 + w * 0.24} ${cx} ${y0} Z`, { stroke: col, sw: 1.5 });

  return { pol, block, mark, tick, arc, dial, upright, joined, chevrons, thruster, hull };
})();
