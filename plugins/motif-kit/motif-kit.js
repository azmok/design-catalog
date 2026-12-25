/* Motif Kit — Journal の造形（モチーフ）を差し替える部品。クラやん 2026-12-26
 * 原画：Gやん「09-Journal-A-G」（A〜G の7案）。共通の骨格（巨大な題・年月の軸・傾いた3枚の板）に、モチーフごとの造形を載せる。
 * 色も書体もここでは決めない。受け取ったトークンだけで描く（色の値を直書きしない）。
 *
 *   const m = MotifKit.mount(el, { motif:'A', tokens, type, articles, index:1, t:0.4, onSelect(i){} });
 *   m.set({ motif, tokens, type, index, t });  m.destroy();
 *   tokens = { paper, surface, ink, line, form, accent, accentText, dark }
 *   type   = { display, displayWeight, displayTrack, mono, ja, jaWeight }   // font-family など
 *   t      = 動きの位置 0〜1。同じ t なら必ず同じ絵（乱数は記事番号から作る）
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
  function rng(seed) {
    let a = seed >>> 0 || 1;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---- 板の四隅（原画 1122×1402 での位置。左上・右上・右下・左下） ----
  const QUADS = {
    A: [[153, 522, 1004, 376, 1004, 558, 141, 674], [73, 719, 986, 583, 986, 1167, 73, 1116], [116, 1166, 926, 1232, 906, 1378, 90, 1294]],
    B: [[206, 359, 1085, 363, 1004, 519, 120, 512], [157, 592, 1070, 598, 956, 1186, 45, 1182], [102, 1270, 1029, 1272, 965, 1440, 38, 1438]],
    C: [[174, 488, 1048, 373, 1048, 615, 174, 643], [106, 681, 1026, 647, 1026, 1158, 106, 1099], [174, 1136, 990, 1205, 990, 1380, 174, 1293]],
    D: [[141, 391, 1061, 347, 1052, 568, 126, 602], [96, 641, 1082, 599, 1064, 1089, 62, 1102], [141, 1161, 1013, 1131, 997, 1361, 115, 1373]],
    E: [[149, 429, 954, 353, 948, 551, 127, 601], [97, 648, 820, 593, 826, 1104, 71, 1108], [146, 1174, 990, 1166, 966, 1340, 107, 1338]],
    F: [[184, 357, 1050, 360, 1033, 552, 123, 548], [107, 580, 1106, 582, 1044, 1052, 50, 1050], [176, 1105, 1068, 1109, 1025, 1356, 93, 1355]],
    G: [[175, 404, 1095, 325, 1088, 508, 142, 577], [114, 604, 1089, 544, 1074, 1124, 86, 1093], [157, 1138, 1043, 1185, 1015, 1361, 110, 1303]]
  };
  const EDGE = { A: [7, 9], B: [-3, 6], C: [13, 9], D: [6, 9], E: [7, 9], F: [-4, 9], G: [6, 7] };

  // 矩形 w×h を四隅 q（px）へ写す matrix3d
  function matrix(w, h, q) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(8)).join(',')})`;
  }

  // ---- 描く道具（板の左上が原点。w・h は板の大きさ。o に main・seed・no・u・T・ty） ----
  const poly = (c, p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); };
  const seg = (c, x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  function cross(c, x, y, r, col) { c.strokeStyle = col; c.lineWidth = 1; seg(c, x - r, y, x + r, y); seg(c, x, y - r, x, y + r); }
  function corners(c, w, h, o, which = [0, 1, 2, 3]) {
    const m = Math.max(12, 26 * o.u), r = Math.max(4, 10 * o.u);
    [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].forEach(([x, y], i) => which.includes(i) && cross(c, x, y, r, rgba(o.T.ink, 0.55)));
  }
  // 小さい画布に描いて引き伸ばす＝ぼけ（Safari は canvas の filter が使えない版がある）
  function soft(c, w, h, k, alpha, fn) {
    const s = document.createElement('canvas'); s.width = Math.max(2, w / k | 0); s.height = Math.max(2, h / k | 0);
    const g = s.getContext('2d'); g.scale(1 / k, 1 / k); fn(g);
    c.save(); c.globalAlpha *= alpha; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, w, h); c.restore();
  }

  // A — Kinetic Typography：番号が板から飛び出し、輪郭の残像を引く
  function artA(c, w, h, o, t) {
    const { T, ty, u, main } = o, fs = main ? Math.min(h * 0.95, w * 0.62) : h * 1.02;
    const rest = main ? w * 0.575 : w * 0.7, x = rest + lerp(-0.1, 0.07, t) * w, y = h * (main ? 0.5 : 0.56);
    const spread = (main ? 0.26 : 0.2) * w * lerp(0.25, 1.35, t), n = main ? 13 : 7;
    c.save();
    if (!main) { c.beginPath(); c.rect(0, 0, w, h); c.clip(); }
    c.font = `${ty.displayWeight} ${fs}px ${ty.display}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    const chars = [...o.no]; let nw = 0; for (const ch of chars) nw += c.measureText(ch).width * 0.9; const sq = main ? Math.min(0.86, w * 0.5 / nw) : 0.86;
    const put = (px, sc, fill, line) => {
      c.save(); c.translate(px, y); c.transform(sc * sq, 0, -0.17 * sc, sc, 0, 0);
      let cx = 0;
      for (const ch of chars) { if (fill) { c.fillStyle = fill; c.fillText(ch, cx, 0); } if (line) { c.strokeStyle = line; c.lineWidth = Math.max(0.8, 1.3 * u) / sc; c.strokeText(ch, cx, 0); } cx += c.measureText(ch).width * 0.9; }
      c.restore();
    };
    for (let i = n; i >= 1; i--) { const k = i / n; put(x - spread * Math.pow(k, 0.8), 1 - 0.64 * k, T.surface, rgba(T.form, lerp(0.95, 0.35, k))); }
    if (main) { c.save(); c.shadowColor = rgba(T.shade, 0.28); c.shadowBlur = 26 * u * 2; c.shadowOffsetX = 12 * u * 2; c.shadowOffsetY = 18 * u * 2; put(x, 1, T.ink); c.restore(); }
    put(x, 1, T.ink);
    c.restore(); corners(c, w, h, o);
  }

  // B — Technical Drawing：分解図と寸法線。層の間が動きの位置で開く
  function arrow(c, x0, y0, x1, y1, r) {
    seg(c, x0, y0, x1, y1); const a = Math.atan2(y1 - y0, x1 - x0); c.fillStyle = c.strokeStyle;
    for (const [x, y, s] of [[x0, y0, 1], [x1, y1, -1]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * r * Math.cos(a - 0.32), y + s * r * Math.sin(a - 0.32)); c.lineTo(x + s * r * Math.cos(a + 0.32), y + s * r * Math.sin(a + 0.32)); c.fill(); }
  }
  function hatch(c, path, x0, y0, x1, y1, gap) { c.save(); path(); c.clip(); for (let x = x0 - (y1 - y0); x < x1; x += gap) seg(c, x, y1, x + (y1 - y0), y0); c.restore(); }
  function artB(c, w, h, o, t) {
    const { T, ty, u, main } = o, lw = Math.max(0.8, 1.3 * u), dash = [6 * Math.max(u, 0.6), 4 * Math.max(u, 0.6)], ar = Math.max(5, 11 * u), fz = Math.max(9.5, 17 * u);
    c.lineWidth = lw; c.font = `400 ${fz}px ${ty.mono}`; c.textBaseline = 'middle';
    if (!main) {
      const X = w * 0.66, W = w * 0.34, y = h; c.save(); c.beginPath(); c.rect(X - W * 0.1, 0, W * 1.1, h); c.clip();
      const px = X + W * lerp(0.28, 0.5, t), py = h * 0.36;
      c.strokeStyle = rgba(T.ink, 0.75); c.setLineDash(dash); seg(c, X - W * 0.06, py, X + W, py); seg(c, px, 0, px, y); c.setLineDash([]);
      c.beginPath(); c.arc(X + W * 0.62, h * 0.78, h * (o.odd ? 0.95 : 0.72), Math.PI, TAU); c.stroke();
      c.beginPath(); c.arc(X + W * 1.05, h * 1.1, h * 1.12, Math.PI, TAU * 0.8); c.stroke();
      c.lineWidth = lw * 0.7; c.strokeStyle = rgba(T.ink, 0.5);
      hatch(c, () => { c.beginPath(); c.moveTo(X + W * 0.5, h); c.arc(X + W * 1.05, h * 1.1, h * (o.odd ? 0.8 : 1.12), Math.PI, TAU * 0.8); c.lineTo(X + W, h); c.closePath(); }, X, h * 0.45, X + W, h, Math.max(4, 8 * u));
      c.strokeStyle = T.ink; c.lineWidth = lw; if (o.odd) { arrow(c, px, h * 0.18, X + W * 0.94, h * 0.18, ar); c.fillStyle = T.ink; c.textAlign = 'center'; c.fillText('Ø' + (48 * lerp(1.1, 0.8, t)).toFixed(2), (px + X + W * 0.94) / 2, h * 0.18 - fz * 0.8); }
      c.fillStyle = T.accent; c.beginPath(); c.arc(px, py, Math.max(2.5, 4 * u), 0, TAU); c.fill(); c.restore(); return;
    }
    c.save(); c.transform(1, 0, o.lean, 1, -o.lean * h * 0.5, 0);
    const wide = w > 520, a = w * (wide ? 0.222 : 0.2), cx = w * (wide ? 0.665 : 0.665), gap = h * lerp(0.05, 0.215, t), y0 = h * (wide ? 0.4 : 0.44) - gap * 0.55, th = Math.max(2, 6 * u);
    const L = [-a, a * 0.16], K = [-a * 0.2, -a * 0.15], R = [a, -a * 0.02], F = [a * 0.24, a * 0.35];
    const rx = a * 0.37, ry = rx * 0.3, face = T.surface;
    const plate = (y, hole) => {
      const p = [cx + L[0], y + L[1], cx + K[0], y + K[1], cx + R[0], y + R[1], cx + F[0], y + F[1]];
      c.fillStyle = face; c.strokeStyle = T.ink; c.lineWidth = lw; c.setLineDash([]);
      poly(c, [p[0], p[1], p[6], p[7], p[4], p[5], p[4], p[5] + th, p[6], p[7] + th, p[0], p[1] + th]); c.fill(); c.stroke();
      poly(c, p); c.fill(); c.stroke();
      if (hole) { c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, TAU); c.fillStyle = rgba(T.ink, 0.06); c.fill(); c.stroke(); c.save(); c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, TAU); c.clip(); c.lineWidth = lw * 0.6; for (let x = -rx; x < rx; x += Math.max(2.5, 4 * u)) { const e = -ry * Math.sqrt(1 - (x / rx) ** 2); seg(c, cx + x, y + e, cx + x, y + e + th * 2.4); } c.beginPath(); c.ellipse(cx, y + th * 2.4, rx, ry, 0, 0, TAU); c.fillStyle = face; c.fill(); c.lineWidth = lw; c.stroke(); c.restore(); c.beginPath(); c.ellipse(cx, y, rx, ry, 0, 0, TAU); c.stroke(); }
    };
    const ys = [y0 + gap * 2, y0 + gap, y0], ring = y0 - gap * 0.62;
    soft(c, w, h, 10, 0.55, (g) => { g.fillStyle = rgba(T.shade, 0.5); poly(g, [cx + L[0], ys[0] + L[1] + a * 0.12, cx + R[0], ys[0] + R[1] + a * 0.12, cx + F[0] + a * 0.12, ys[0] + F[1] + a * 0.2]); g.fill(); });
    plate(ys[0]);
    c.strokeStyle = rgba(T.ink, 0.7); c.setLineDash(dash);
    for (let i = 0; i < 2; i++) { for (const p of [L, R, F]) seg(c, cx + p[0] * 0.94, ys[i + 1] + p[1], cx + p[0] * 0.94, ys[i] + p[1]); seg(c, cx, ys[i + 1], cx, ys[i]); plate(ys[i + 1], i === 0); c.strokeStyle = rgba(T.ink, 0.7); c.setLineDash(dash); }
    for (const s of [-1, 1]) seg(c, cx + s * rx, ring - ry * 1.4, cx + s * rx, y0); seg(c, cx, ring - ry * 2, cx, y0); c.setLineDash([]);
    c.strokeStyle = T.form; c.lineWidth = lw * 1.6; for (const d of [0, th * 0.8]) { c.beginPath(); c.ellipse(cx, ring + d, rx, ry, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = T.ink; c.lineWidth = lw; const dy = Math.max(fz * 1.5, ring - ry * 2.4); arrow(c, cx - rx, dy, cx + rx, dy, ar);
    c.fillStyle = T.ink; c.textAlign = 'center'; c.fillText('Ø64.00', cx, dy - fz * 0.85);
    c.strokeStyle = T.accentText; const vx = cx + a * 1.07; c.textAlign = 'left';
    for (let i = 0; i < 2; i++) { const p = ys[2 - i] + R[1], q = ys[1 - i] + R[1]; seg(c, vx - ar, p, vx + ar, p); seg(c, vx - ar, q, vx + ar, q); if (q - p > ar * 2) arrow(c, vx, p, vx, q, ar); c.fillStyle = T.accentText; c.save(); c.translate(vx + ar * 0.9, (p + q) / 2); if (!wide) c.scale(0.86, 1); c.fillText((gap / h * 66).toFixed(wide ? 2 : 0) + (wide ? ' mm' : ''), 0, 0); c.restore(); }
    c.fillStyle = T.accent; for (const y of ys) { c.beginPath(); c.arc(cx, y + (y === ys[1] ? ry : 0), Math.max(2.2, 3.4 * u), 0, TAU); c.fill(); }
    // 下段：平面図・側面図・立体図
    const by = h * 0.87, s = h * (wide ? 0.066 : 0.055); c.strokeStyle = T.ink; c.lineWidth = lw; c.fillStyle = T.ink; c.textAlign = 'center';
    let x = w * 0.2; c.strokeRect(x - s * 1.35, by - s, s * 2.7, s * 2); c.beginPath(); c.arc(x, by, s * 0.62, 0, TAU); c.stroke();
    c.strokeStyle = rgba(T.ink, 0.6); c.setLineDash(dash); seg(c, x - s * 1.6, by, x + s * 1.6, by); seg(c, x, by - s * 1.2, x, by + s * 1.2); c.setLineDash([]);
    if (wide) { c.strokeStyle = T.ink; arrow(c, x - s * 1.35, by - s * 1.4, x + s * 1.35, by - s * 1.4, ar * 0.8); c.fillText('100.00', x, by - s * 1.4 - fz * 0.75); }
    x = w * 0.43; const g2 = s * lerp(0.28, 0.82, t); c.strokeStyle = T.ink; for (const k of [-1, 0, 1]) c.strokeRect(x - s * 1.25, by + k * g2 - 1.5, s * 2.5, 3);
    c.strokeStyle = rgba(T.ink, 0.6); c.setLineDash(dash); seg(c, x, by - s * 1.3, x, by + s * 1.3); for (const k of [-1, 1]) seg(c, x + k * s * 1.05, by - g2, x + k * s * 1.05, by + g2); c.setLineDash([]);
    if (wide) { c.strokeStyle = T.ink; arrow(c, x + s * 1.75, by - g2, x + s * 1.75, by, ar * 0.7); arrow(c, x + s * 1.75, by, x + s * 1.75, by + g2, ar * 0.7); c.textAlign = 'left'; c.fillText('t 0.80', x + s * 2.05, by); }
    x = w * (wide ? 0.83 : 0.72); c.strokeStyle = T.form; for (const k of [-1, 0, 1]) { const y = by + k * g2 * 0.85; poly(c, [x - s, y, x + s * 0.4, y - s * 0.7, x + s * 1.1, y - s * 0.35, x - s * 0.3, y + s * 0.38]); c.fillStyle = face; c.fill(); c.stroke(); }
    c.restore();
    corners(c, w, h, o, [2, 3]);
  }

  // C — Architectural Minimalism：額縁の奥に続く白い展示室。光の向きが動く
  function artC(c, w, h, o, t) {
    const { T, u, main } = o, X = w * (main ? 0.605 : 0.63), Y = h * (main ? 0.115 : 0.16), W = w * (main ? 0.355 : 0.335), H = h * (main ? 0.79 : 0.72);
    const base = T.dark ? mix(T.surface, T.lift, 0.35) : mix(T.surface, T.ink, 0.06), lit = T.dark ? mix(T.surface, T.lift, 0.8) : mix(T.surface, '#ffffff', 0.85), dim = mix(base, T.ink, T.dark ? 0.02 : 0.26);
    const vy = Y + H * 0.7;
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip();
    let g = c.createLinearGradient(0, Y, 0, vy); g.addColorStop(0, mix(base, T.ink, 0.1)); g.addColorStop(1, dim); c.fillStyle = g; c.fillRect(X, Y, W, H);
    g = c.createLinearGradient(0, vy, 0, Y + H); g.addColorStop(0, dim); g.addColorStop(1, mix(base, T.ink, 0.16)); c.fillStyle = g; c.fillRect(X, vy + 4, W, H);
    // 奥の青い壁 → つい立て4枚（右端・上端・下端を窓に対する割合で置く。奥から手前へ）→ 床の光
    const fx = (v) => X + W * v, fy = (v) => Y + H * v, sh = lerp(0.34, -0.3, t);
    g = c.createLinearGradient(fx(0.78), 0, fx(1), 0); g.addColorStop(0, mix(T.form, '#000000', 0.22)); g.addColorStop(1, T.form); c.fillStyle = g; c.fillRect(fx(0.7), fy(0.41), W, H * 0.34);
    const patch = (x0, y0, y1, al) => { poly(c, [fx(x0), fy(y0), fx(1.02), fy(y0), fx(1.02), fy(y1), fx(x0 + sh * 0.5), fy(y1)]); c.fillStyle = rgba(lit, T.dark ? al * 0.4 : al); c.fill(); };
    patch(0.74, 0.755, 0.768, 0.9);
    [[0.81, 0.395, 0.757], [0.675, 0.345, 0.782], [0.5, 0.24, 0.815], [0.18, -0.02, 0.925]].forEach(([r, tp, bt], i) => {
      const l = X - 2, R = fx(r), y0 = fy(tp), y1 = fy(bt); g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, mix(base, T.ink, 0.04 + (3 - i) * 0.025)); g.addColorStop(1, mix(base, T.ink, 0.13)); c.fillStyle = g; c.fillRect(l, y0, R - l, y1 - y0);
      c.save(); c.beginPath(); c.rect(l, y0, R - l, y1 - y0); c.clip(); const bw = W * [0.09, 0.13, 0.24, 0.12][i], x1 = R - W * [0.12, 0.17, 0.3, 0.16][i] * lerp(1.5, 0.15, t), sl = (y1 - y0) * 0.55; g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(lit, 0)); g.addColorStop(0.3, rgba(lit, T.dark ? 0.35 : 0.8)); g.addColorStop(1, rgba(lit, T.dark ? 0.35 : 0.9)); c.fillStyle = g; poly(c, [x1, y1, x1 + bw, y1, x1 + bw - sl, y0, x1 - sl, y0]); c.fill(); c.restore();
      g = c.createLinearGradient(R - W * 0.018, 0, R, 0); g.addColorStop(0, rgba(T.shade, 0)); g.addColorStop(1, rgba(T.shade, 0.1)); c.fillStyle = g; c.fillRect(R - W * 0.018, y0, W * 0.018, y1 - y0); c.fillStyle = lit; c.fillRect(R - 1, y0, Math.max(1, 1.6 * u), y1 - y0);
      patch(r - 0.02, bt + 0.006, bt + [0.014, 0.022, 0.036, 0.0][i], 0.9);
    });
    patch(0.1, 0.945, 0.985, 0.85);
    c.restore();
    // 額縁の厚み
    const d = Math.max(3, 9 * u); g = c.createLinearGradient(0, Y, 0, Y + d * 2); g.addColorStop(0, rgba(T.shade, 0.35)); g.addColorStop(1, rgba(T.shade, 0)); c.fillStyle = g; c.fillRect(X, Y, W, d * 2);
    g = c.createLinearGradient(X, 0, X + d * 2, 0); g.addColorStop(0, rgba(T.shade, 0.3)); g.addColorStop(1, rgba(T.shade, 0)); c.fillStyle = g; c.fillRect(X, Y, d * 2, H);
    c.strokeStyle = rgba(T.lift, T.dark ? 0.3 : 0.95); c.lineWidth = Math.max(1, 2 * u); seg(c, X, Y + H, X + W, Y + H); seg(c, X + W, Y, X + W, Y + H);
  }

  // D — Optical Art：平行線の太さと間隔だけで、ふくらみとくぼみを見せる
  function artD(c, w, h, o, t) {
    const { T, u, main } = o, n = main ? Math.round(clamp(h / 8, 30, 54)) : Math.round(clamp(h / 5, 16, 34)), top = h * 0.12, X0 = w * (main ? 0.25 : 0.2), S = 96;
    const s = w * 0.5, bx = w * (main && w < 520 ? lerp(0.52, 0.72, t) : lerp(0.42, 0.68, t)) + (o.odd ? -w * 0.05 : 0), by = h * 0.56, dx = w * lerp(0.93, 0.84, t), dyy = h * 0.5, Rx = w * 0.165, Ry = Math.min(h * 0.36, Rx * 1.15), amp = lerp(0.55, 1, smooth(t * 1.8));
    const redI = Math.round(n * 0.44), step = (h - top) / n;
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    for (let i = 0; i <= n; i++) {
      const y0 = top + i * step, up = [], dn = [];
      for (let j = 0; j <= S; j++) {
        const x = X0 + (w - X0) * j / S, ex = (x - bx) / Rx, ey = (y0 - by) / Ry, Hx = Math.sqrt(Math.max(0, 1 - ex * ex)), v = Hx ? ey / Hx : 9, inn = Math.abs(v) < 1 ? Math.cos(v * Math.PI / 2) * smooth(Hx * 1.3) : 0;
        const lens = Math.abs(v) < 1 ? Hx * Ry * (Math.sin(v * Math.PI / 2) - v) * smooth(Hx * 1.4) : 0, lift = Math.exp(-ex * ex * 1.1 - ey * ey * 0.8);
        const fx = (x - dx) / (w * 0.085), fy = (y0 - dyy) / (h * 0.42), dip = Math.exp(-(fx * fx + fy * fy) * 0.85);
        const y = y0 + lens * amp - h * 0.085 * lift * amp + h * 0.27 * dip * clamp(1.1 - (y0 - top) / (h * 0.95));
        const lw = Math.max(i === redI ? 1.4 : 0.55, step * (0.13 + 0.38 * inn * amp + 0.32 * dip * clamp(1 - Math.abs(fx) * 0.6)));
        up.push(x, y - lw / 2); dn.unshift(x, y + lw / 2);
      }
      c.fillStyle = i === redI ? T.accent : T.ink; c.beginPath(); for (let k = 0; k < up.length; k += 2) k ? c.lineTo(up[k], up[k + 1]) : c.moveTo(up[k], up[k + 1]); for (let k = 0; k < dn.length; k += 2) c.lineTo(dn[k], dn[k + 1]); c.closePath(); c.fill();
    }
    let g = c.createRadialGradient(dx, h * 0.8, 0, dx, h * 0.8, s * 0.2); g.addColorStop(0, rgba(T.shade, 0.35)); g.addColorStop(1, rgba(T.shade, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-out'; g = c.createLinearGradient(X0, 0, X0 + w * (main ? 0.2 : 0.22), 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(X0 - 2, 0, w * 0.24, h);
    c.restore();
    c.strokeStyle = rgba(T.ink, 0.6); c.lineWidth = 1; const ly = Math.max(12, h * (main ? 0.062 : 0.1)); seg(c, w * 0.3, ly, w - 26 * u - 6, ly); cross(c, w - 26 * u - 8, ly, Math.max(4, 9 * u), T.ink); seg(c, w * 0.42, ly - 5, w * 0.42, ly + 5);
  }

  // E — Digital Materiality：面の端が、引く方向へ膜のように伸びる
  function artE(c, w, h, o, t) {
    const { T, u, main } = o, deep = mix(T.form, '#000000', 0.18), glow = mix(T.form, '#ffffff', 0.62);
    if (!main) {
      c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
      const k = lerp(-0.08, 0.08, t), blade = (p, a, b) => { const g = c.createLinearGradient(p[0] * w, 0, p[4] * w, 0); g.addColorStop(0, rgba(T.form, a)); g.addColorStop(1, rgba(T.form, b)); c.fillStyle = g; c.beginPath(); c.moveTo(p[0] * w, p[1] * h); c.quadraticCurveTo(p[2] * w, p[3] * h, p[4] * w, p[5] * h); c.quadraticCurveTo(p[6] * w, p[7] * h, p[8] * w, p[9] * h); c.closePath(); c.fill(); };
      if (o.odd) { blade([0.4, 0.55, 0.52 + k, 0.7, 0.7, 1, 0.9 + k, 0.7, 0.8, 0], 0.03, 0.4); blade([0.8, 0, 0.78 + k, 0.7, 0.5, 1.05, 1.2, 1.1, 1, 0.6], 0.42, 0.12); blade([0.55, 0.1, 0.8 + k, -0.1, 1, 0.2, 0.9, 0.9, 0.62, 1], 0.05, 0.2); }
      else { blade([0.52, 0, 0.78 + k, 0.1, 1, 0.65, 1.1, 0.2, 1, 0], 0.12, 0.5); blade([0.42, 1, 0.55 + k, 0.1, 0.74, 0.28, 0.9 + k, 0.4, 0.92, 1], 0.02, 0.3); c.fillStyle = T.surface; c.beginPath(); c.ellipse(w * (0.72 + k), h * 1.02, w * 0.2, h * 0.72, 0, Math.PI, TAU); c.fill(); blade([0.55, 1, 0.75 + k, 0.7, 1, 0.62, 1, 1, 0.9, 1], 0.05, 0.4); }
      c.strokeStyle = rgba(T.ink, 0.28); c.lineWidth = 1; for (const x of [0.5, 0.67, 0.86]) seg(c, w * x, 0, w * x, h); seg(c, w * 0.5, h * 0.62, w, h * 0.6);
      c.restore(); corners(c, w, h, o, [2]); return;
    }
    // 伸びる膜：右の縁の上端〜中ほどが、右上へ集まる
    const reach = o.over.r * lerp(0.42, 1.08, t), tipY = h * lerp(0.2, -0.11, t), pin = h * lerp(0.2, 0.045, t);
    const film = (k) => { const y0 = lerp(h * 0.0, h * lerp(0.34, 0.6, t), k), yt = tipY + (k - 0.5) * pin; return [w - 1, y0, w + reach * 0.24, lerp(y0, yt, 0.78), w + reach, yt]; };
    soft(c, w + o.over.r, h * 1.4, 9, 0.8, (g) => { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const k = i / 8; g.strokeStyle = i % 3 ? rgba(T.lift, T.dark ? 0.12 : 0.7) : rgba(T.form, 0.16); g.lineWidth = (5 + i * 2.2) * u * 1.6; g.beginPath(); g.moveTo(w + reach * 0.2, h * (0.2 + k * 0.25)); g.quadraticCurveTo(w + reach * 0.5, h * (0.25 + k * 0.5), w + reach * (0.75 + k * 0.6), h * (0.5 + k * 0.62)); g.stroke(); } });
    const a = film(0), b = film(1); let g = c.createLinearGradient(w, 0, w + reach, 0); g.addColorStop(0, T.form); g.addColorStop(0.55, mix(T.form, '#ffffff', 0.25)); g.addColorStop(1, rgba(glow, 0.5));
    c.fillStyle = g; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[2], a[3], a[4], a[5]); c.lineTo(b[4], b[5]); c.quadraticCurveTo(b[2], b[3], b[0], b[1]); c.closePath(); c.fill();
    for (let i = 0; i <= 26; i++) { const k = i / 26, f = film(k), q = Math.sin(k * 21) * 0.5 + 0.5; c.strokeStyle = i % 2 ? rgba(deep, 0.35 * q) : rgba('#ffffff', 0.12 + 0.55 * q * q); c.lineWidth = Math.max(0.7, (i % 5 ? 1.6 : 4) * u); c.beginPath(); c.moveTo(f[0], f[1]); c.quadraticCurveTo(f[2], f[3], f[4], f[5]); c.stroke(); }
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    g = c.createLinearGradient(w * 0.47, 0, w * 0.88, h * 0.06); g.addColorStop(0, rgba(T.form, 0)); g.addColorStop(0.42, rgba(T.form, 0.45)); g.addColorStop(0.75, T.form); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const beam = (y0, y1, wd, al) => { const b2 = c.createLinearGradient(w * 0.45, 0, w, 0); b2.addColorStop(0, rgba(glow, 0)); b2.addColorStop(1, rgba(glow, al)); c.strokeStyle = b2; c.lineWidth = wd; c.beginPath(); c.moveTo(w * 0.45, y0); c.quadraticCurveTo(w * 0.8, lerp(y0, y1, 0.45), w * 1.01, y1); c.stroke(); };
    const yb = h * lerp(0.44, 0.2, t); beam(h * 0.56, yb, 26 * u, 0.12); beam(h * 0.56, yb, 9 * u, 0.25); beam(h * 0.56, yb, Math.max(1, 2.2 * u), 0.95);
    c.strokeStyle = rgba('#ffffff', 0.5); c.lineWidth = 1; for (const x of [0.67, 0.965]) seg(c, w * x, 0, w * x, h); for (const y of [0.07, 0.785, 0.93]) seg(c, w * 0.6, h * y, w, h * y);
    for (const y of [0.07, 0.47, 0.93]) cross(c, w * 0.965, h * y, Math.max(5, 14 * u), 'rgba(255,255,255,.9)');
    c.restore(); c.strokeStyle = rgba('#ffffff', 0.8); c.lineWidth = Math.max(1.5, 4 * u); seg(c, w - 1, 0, w - 1, h);
  }

  // F — Computational Geometry：記事番号を種に、立体と影を計算で作る
  const shells = {};
  function shell(seed) { // 球面を細胞に分ける（各点の接平面で半平面を切る）
    if (shells[seed]) return shells[seed];
    const R = rng(seed), N = 86, P = [];
    for (let i = 0; i < N; i++) { const z = 1 - 2 * (i + 0.5) / N, a = i * 2.39996 + (R() - 0.5) * 0.7, zz = clamp(z + (R() - 0.5) * 0.05, -0.995, 0.995), r = Math.sqrt(1 - zz * zz); P.push([r * Math.cos(a), r * Math.sin(a), zz]); }
    // いくつか点を抜いて、大きな穴を作る
    const keep = P.filter((p) => !(p[0] * 0.2 + p[1] * -0.55 + p[2] * 0.81 > 0.9 && (p[0] * 0.2 + p[1] * -0.55 + p[2] * 0.81) < 0.995));
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const cells = keep.map((p) => {
      const e = nrm(crs(p, Math.abs(p[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), f = crs(p, e);
      let q = [[-2, -2], [2, -2], [2, 2], [-2, 2]];
      for (const s of keep) { if (s === p || dot(s, p) < 0.2) continue; // |x-p|=|x-s| の面と接平面の交わり
        const d = [p[0] - s[0], p[1] - s[1], p[2] - s[2]], A = dot(d, e), B = dot(d, f), C = dot(d, p), out = [];
        for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], u = A * a[0] + B * a[1] + C, v = A * b[0] + B * b[1] + C; if (u >= 0) out.push(a); if ((u >= 0) !== (v >= 0)) { const k = u / (u - v); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); } }
        q = out; if (!q.length) break; }
      const to = (x, y) => nrm([p[0] + e[0] * x + f[0] * y, p[1] + e[1] * x + f[1] * y, p[2] + e[2] * x + f[2] * y]);
      const mx = q.reduce((s, v) => s + v[0], 0) / q.length, my = q.reduce((s, v) => s + v[1], 0) / q.length;
      const size = Math.sqrt(q.reduce((s, v) => s + (v[0] - mx) ** 2 + (v[1] - my) ** 2, 0) / q.length), k = clamp(1 - 0.045 / size, 0.4, 0.9);
      return { n: p, out: q.map((v) => to(v[0], v[1])), hole: q.map((v) => to(mx + (v[0] - mx) * k, my + (v[1] - my) * k)), size };
    });
    return (shells[seed] = cells);
  }
  function roundPath(c, p) { const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]); } const a = p[0], b = p[1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  function linePath(c, p) { p.forEach((a, i) => i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.closePath(); }
  function artF(c, w, h, o, t) {
    const { T, u, main } = o, hi = T.dark ? mix(T.surface, T.lift, 0.75) : mix(T.surface, '#ffffff', 0.8), lo = T.dark ? mix(T.surface, '#000000', 0.45) : mix(T.surface, T.ink, 0.42), L = [-0.42, -0.72, 0.55];
    const tone = (n) => mix(lo, hi, clamp(0.36 + 0.68 * (n[0] * L[0] + n[1] * L[1] + n[2] * L[2])));
    if (main) {
      const cells = shell(o.seed), rot = lerp(-0.9, 1.1, t), til = -0.62, a = w * 0.315, bb = Math.min(h * 0.33, w * 0.17), cx = w * 0.645, cy = h * 0.41;
      const tr = (v, s = 1) => { // 長い軸まわりに回し、斜めに寝かせる
        const y = v[1] * Math.cos(rot) - v[2] * Math.sin(rot), z = v[1] * Math.sin(rot) + v[2] * Math.cos(rot), X = v[0] * a * s, Y = y * bb * s;
        return [cx + X * Math.cos(til) - Y * Math.sin(til), cy + X * Math.sin(til) + Y * Math.cos(til), z * bb * s, v[0], y, z]; };
      const norm = (v) => { const p = tr(v), nx = p[3] * bb / a, ny = p[4], l = Math.hypot(nx, ny, p[5]) || 1; return [(nx * Math.cos(til) - ny * Math.sin(til)) / l, (nx * Math.sin(til) + ny * Math.cos(til)) / l, p[5] / l]; };
      const ground = (p) => [cx + (p[0] - cx) * 0.96 + w * 0.1 + p[2] * 0.25, h * 0.86 + (p[0] - cx) * -0.12 + p[2] * 0.42 + (p[1] - cy) * 0.12];
      soft(c, w * 1.05, h * 1.12, Math.max(2.4, 4 * u), T.dark ? 0.75 : 0.42, (g) => { g.fillStyle = T.shade; for (const k of cells) { g.beginPath(); linePath(g, k.out.map((v) => ground(tr(v)))); roundPath(g, k.hole.map((v) => ground(tr(v)))); g.fill('evenodd'); } });
      const list = cells.map((k) => ({ k, n: norm(k.n) })).sort((p, q) => p.n[2] - q.n[2]);
      const pick = list.reduce((m, q) => { const s = q.n[2] * 0.7 + q.n[0] * 0.75 - q.n[1] * 0.35 + q.k.size * 2.2; return s > m.s ? { s, q } : m; }, { s: -9 }).q; o.pick = o.pick || (o.pick = cells.indexOf(pick.k));
      for (const { k, n } of list) {
        const back = n[2] < 0.02, out = k.out.map((v) => tr(v)), hole = k.hole.map((v) => tr(v)), inn = k.hole.map((v) => tr(v, 0.945));
        if (cells.indexOf(k) === o.pick && !back) { c.beginPath(); roundPath(c, inn); c.fillStyle = T.form; c.fill(); }
        if (!back) { c.beginPath(); roundPath(c, hole); roundPath(c, inn); c.fillStyle = mix(tone([-n[0], -n[1], n[2] * 0.5]), lo, 0.35); c.fill('evenodd'); }
        c.beginPath(); linePath(c, out); roundPath(c, hole); const col = back ? mix(tone([-n[0], -n[1], -n[2]]), lo, 0.42) : tone(n); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.8; c.fill('evenodd'); c.beginPath(); linePath(c, out); c.stroke();
        if (!back) { c.beginPath(); roundPath(c, hole); c.strokeStyle = rgba(hi, 0.7); c.lineWidth = Math.max(0.5, 0.9 * u); c.stroke(); }
      }
    } else { // 折れた面と線（記事ごとに形が違う）
      const R = rng(o.seed * 31), n = 9, pt = [], x0 = w * 0.4, W = w * 0.52, yy = h * 0.36;
      for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const e = 1 - Math.abs(i / (n - 1) - 0.52) * 1.5, ph = R() * TAU; pt.push([x0 + W * (i + (R() - 0.5) * 0.9) / (n - 1), yy + ((r - 1) * 0.3 * (0.35 + e) + (R() - 0.5) * 0.26 + 0.1 * Math.sin(ph + t * 5) - e * 0.06) * h, (R() - 0.5) + 0.35 * Math.sin(ph * 2 + t * 6)]); }
      const tri = []; for (let r = 0; r < 2; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i, b = a + 1, d = a + n, e = d + 1; for (const f of [[a, b, d], [b, e, d]]) { tri.push([f, R() < (i > 1 && i < 6 ? 0.82 : 0.4)]); } }
      const gd = (p) => [p[0] + w * 0.05 + (p[1] - yy) * 0.3, h * 0.79 + (p[1] - yy) * 0.3 + p[2] * h * 0.02];
      soft(c, w * 1.05, h * 1.1, Math.max(2, 3.4 * u), T.dark ? 0.7 : 0.4, (g) => { g.fillStyle = T.shade; g.strokeStyle = T.shade; g.lineWidth = 1.6; for (const [f, on] of tri) { g.beginPath(); linePath(g, f.map((i) => gd(pt[i]))); on ? g.fill() : g.stroke(); } });
      for (const [f, on] of tri) { const [a, b, d] = f.map((i) => pt[i]), v = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * h * 0.5], q = [d[0] - a[0], d[1] - a[1], (d[2] - a[2]) * h * 0.5]; let m = [v[1] * q[2] - v[2] * q[1], v[2] * q[0] - v[0] * q[2], v[0] * q[1] - v[1] * q[0]]; const l = Math.hypot(...m) || 1; m = m.map((x) => x / l * (m[2] < 0 ? -1 : 1)); c.beginPath(); linePath(c, [a, b, d]); if (on) { c.fillStyle = tone(m); c.fill(); } c.strokeStyle = on ? hi : mix(hi, lo, 0.55); c.lineWidth = Math.max(0.7, 1.4 * u); c.stroke(); }
      if (!o.odd) for (const p of pt) { c.beginPath(); c.arc(p[0], p[1], Math.max(1.8, 4 * u), 0, TAU); const g = c.createRadialGradient(p[0] - 1, p[1] - 1, 0, p[0], p[1], Math.max(2, 5 * u)); g.addColorStop(0, hi); g.addColorStop(1, lo); c.fillStyle = g; c.fill(); }
    }
    corners(c, w, h, o, main && w > 520 ? [1, 2, 3] : [2]);
  }

  // G — Experimental Print：空押しの番号、型抜きの穴、版ずれする網点
  function grain(c, w, h, o) {
    if (!o.tile) { const s = o.tile = document.createElement('canvas'); s.width = s.height = 160; const g = s.getContext('2d'), im = g.createImageData(160, 160), R = rng(7), D = new Float32Array(25600); for (let i = 0; i < 25600; i++) D[i] = R(); for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const at = (a, b) => D[((b + 160) % 160) * 160 + (a + 160) % 160], v = (at(x, y) + at(x + 1, y) + at(x, y + 1) - at(x - 1, y - 1) - at(x - 2, y - 1) - at(x - 1, y - 2)) / 3, i = (y * 160 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v > 0 ? 255 : 0; im.data[i + 3] = Math.abs(v) * 34; } g.putImageData(im, 0, 0); }
    c.fillStyle = c.createPattern(o.tile, 'repeat'); c.fillRect(-9, -9, w + 18, h + 18);
  }
  function dots(c, box, ang, gap, col, f) { // 網点：角度 ang の格子。f(x,y) は濃さ 0〜1
    const [x0, y0, x1, y1] = box, ca = Math.cos(ang), sa = Math.sin(ang), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2, n = Math.ceil(r / gap); c.fillStyle = col; c.beginPath();
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = cx + (i * ca - j * sa) * gap, y = cy + (i * sa + j * ca) * gap; if (x < x0 - gap || x > x1 + gap || y < y0 - gap || y > y1 + gap) continue; const d = clamp(f(x, y)); if (d < 0.03) continue; const q = gap * 0.74 * Math.sqrt(d); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); }
    c.fill();
  }
  function artG(c, w, h, o, t) {
    const { T, ty, u, main } = o, R = rng(o.seed), pulp = mix(T.surface, T.ink, T.dark ? 0.02 : 0.025), blend = T.dark ? 'screen' : 'multiply';
    const rag = Math.max(1.6, 4 * u), pts = [], side = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4); let q = 0; for (let i = 0; i < n; i++) { q = q * 0.6 + (R() - 0.5) * rag; const k = i / n; pts.push(lerp(x0, x1, k) + (y0 === y1 ? 0 : q), lerp(y0, y1, k) + (y0 === y1 ? q : 0)); } };
    side(0, 0, w, 0); side(w, 0, w, h); side(w, h, 0, h); side(0, h, 0, 0);
    c.save(); poly(c, pts); c.fillStyle = pulp; c.fill(); c.strokeStyle = rgba(T.lift, T.dark ? 0.15 : 0.9); c.lineWidth = 1.2; c.stroke(); c.clip();
    const gap = Math.max(3.6, (main ? 10.5 : 8.5) * Math.max(u, 0.4)), off = lerp(-0.05, 0.05, t) * w;
    if (!main) {
      const X = w * (o.odd ? 0.43 : 0.41), cx = w * (o.odd ? 0.86 : 0.98), cy = h * (o.odd ? 1.25 : 1.5), rx = w * 0.83 + off;
      dots(c, [X, 0, w, h], 0.26, gap, T.form, (x, y) => { const d = Math.hypot((x - cx) / (w * 0.36), (y - cy) / (h * 1.05)), e = smooth((x - X) / (w * 0.2)); return (o.odd ? (d < 1 ? 0.92 : 0.3 + (1 - y / h) * 0.12) : (d < 1 ? 0.02 : 0.62 * (0.35 + 0.65 * y / h))) * e * (x > rx ? 0.3 : 1); });
      c.globalCompositeOperation = blend;
      dots(c, [rx, 0, w, h], 0.9, gap * 0.92, T.accent, (x, y) => (x < rx + (h - y) * 0.12 ? 0 : clamp(1.05 - y / h * (o.odd ? 0.5 : 1.0)))); c.restore(); grainClip(); corners(c, w, h, o); return;
    }
    // 空押し
    const fs = Math.min(h * 0.6, w * 0.3); c.font = `${ty.displayWeight} ${fs}px ${ty.display}`; c.textAlign = 'right'; c.textBaseline = 'middle'; const ex = w * 0.965, ey = h * 0.285, e = Math.max(1.2, 2.6 * u), nTxt = (dx, dy) => { c.save(); c.translate(ex + dx, ey + dy); c.transform(1, 0, -0.12, 1, 0, 0); c.fillText(o.no, 0, 0); c.restore(); };
    const D = o.dpr; c.fillStyle = pulp; c.save(); c.shadowColor = rgba(T.shade, T.dark ? 0.9 : 0.42); c.shadowBlur = 5 * u * D; c.shadowOffsetX = e * D; c.shadowOffsetY = e * 1.3 * D; nTxt(0, 0); c.shadowColor = rgba(T.lift, T.dark ? 0.35 : 1); c.shadowBlur = 3 * u * D; c.shadowOffsetX = -e * D; c.shadowOffsetY = -e * D; nTxt(0, 0); c.restore(); nTxt(0, 0);
    // 紙の上に刷った色の帯
    const r = Math.min(h * 0.27, w * 0.15), cx = w * 0.755, cy = h * 0.62, bx = cx + r * 0.1 + off;
    c.globalCompositeOperation = blend; dots(c, [bx, h * 0.52, w, h * 0.9], 0.9, gap * 0.8, T.accent, (x, y) => { const v = (y - h * 0.52) / (h * 0.36); return clamp(1.25 - Math.abs(v - 0.42) * 2.3) * smooth((x - bx) / (w * 0.1) + 0.55); }); c.globalCompositeOperation = 'source-over';
    // 型抜きの穴
    c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); c.fillStyle = mix(T.surface, T.ink, T.dark ? 0.0 : 0.04); c.fillRect(cx - r, cy - r, r * 2, r * 2);
    const wave = lerp(0.85, 0.15, t);
    dots(c, [cx - r, cy - r, cx + r, cy + r], 0.26, gap, T.form, (x, y) => { const X = (x - cx) / r, Y = (y - cy) / r; return Y > wave - X * 0.72 - X * X * 0.25 ? (x > bx ? 0.45 : 0.95) : clamp(0.42 - (X - Y) * 0.2) * (x > bx ? 0.5 : 1); });
    c.globalCompositeOperation = blend; dots(c, [bx, cy - r, cx + r, cy + r], 0.9, gap * 0.94, T.accent, (x, y) => (x < bx ? 0 : clamp(0.55 + (y - cy) / r * 0.35 + (x - cx) / r * 0.25))); c.globalCompositeOperation = 'source-over';
    c.shadowColor = rgba(T.shade, 0.6); c.shadowBlur = 14 * u * D; c.shadowOffsetX = 5 * u * D; c.shadowOffsetY = 7 * u * D; c.strokeStyle = pulp; c.lineWidth = r; c.beginPath(); c.arc(cx, cy, r * 1.5, 0, TAU); c.stroke(); c.restore();
    c.strokeStyle = rgba(T.lift, T.dark ? 0.3 : 0.95); c.lineWidth = Math.max(1, 2 * u); c.beginPath(); c.arc(cx, cy, r, -0.2, Math.PI * 0.8); c.stroke();
    c.restore(); grainClip(); corners(c, w, h, o); const mx = w * 0.47, my = h - Math.max(12, 28 * u), q = Math.max(4, 11 * u); cross(c, mx, my, q * 1.8, rgba(T.ink, 0.55)); c.beginPath(); c.arc(mx, my, q * 0.8, 0, TAU); c.stroke();
    function grainClip() { c.save(); poly(c, pts); c.clip(); grain(c, w, h, o); c.restore(); }
  }

  // ---- モチーフの一覧。order＝板の上の文字の並び（主役の板）／side＝小さい板 ----
  const MOTIFS = [
    { id: 'A', name: 'Kinetic Typography', ja: '動く文字', idea: '番号が板から飛び出し、輪郭の残像を引く', motion: '番号の飛び出し', art: artA, over: [0.02, 0.12, 0.24, 0.12], rest: 0.5, col: 0.42, bar: true, order: ['meta', 'title', 'ja'], side: ['meta', 'title'] },
    { id: 'B', name: 'Technical Drawing', ja: '製図', idea: '分解図と寸法線で、面と面の関係を見せる', motion: '層の開き', art: artB, over: [0, 0, 0, 0], rest: 0.8, col: 0.36, order: ['date', 'rule', 'no', 'title', 'ja', 'mark'], side: ['date', 'rule', 'inline'], top: true },
    { id: 'C', name: 'Architectural Minimalism', ja: '静かな建築', idea: '額縁の奥に、光の差す白い展示室が続く', motion: '光の向き', art: artC, over: [0, 0, 0, 0], rest: 0.45, col: 0.5, order: ['brand', 'no', 'title', 'ja', 'date'], side: ['brand', 'no', 'title', 'date'] },
    { id: 'D', name: 'Optical Art', ja: '錯視', idea: '平行線の太さと間隔だけで、凹凸を見せる', motion: 'ふくらみの位置', art: artD, over: [0, 0, 0, 0], rest: 0.5, col: 0.35, order: ['brand', 'no', 'date', 'mark2', 'title', 'ja'], side: ['no', 'date', 'title'] },
    { id: 'E', name: 'Digital Materiality', ja: 'デジタルの素材', idea: '青い面の端が、引く方向へ膜のように伸びる', motion: '膜の伸び', art: artE, over: [0, 0.2, 0.5, 0.2], rest: 0.82, col: 0.56, order: ['metaSplit', 'title', 'ja', 'label'], side: ['metaSplit', 'title', 'label'] },
    { id: 'F', name: 'Computational Geometry', ja: '計算の造形', idea: '記事番号を種に、立体と影を計算で作る', motion: '立体の回転', art: artF, over: [0, 0.12, 0.05, 0.12], rest: 0.4, col: 0.36, order: ['label', 'no', 'title', 'ja', 'date'], side: ['label', 'no', 'title', 'date'], seed: true },
    { id: 'G', name: 'Experimental Print', ja: '印刷の実験', idea: '空押しの番号と型抜きの穴。奥で網点の版がずれる', motion: '版のずれ', art: artG, over: [0.02, 0.02, 0.02, 0.02], rest: 0.5, col: 0.5, order: ['brand', 'label', 'no', 'title', 'ja', 'mark', 'date'], side: ['brand', 'inlineSplit', 'date'], own: true }
  ];
  const byId = (id) => MOTIFS.find((m) => m.id === id) || MOTIFS[0];

  const CSS = `
.mk{position:relative;overflow:hidden;background:var(--mk-paper);color:var(--mk-ink);font-family:var(--mk-display);-webkit-font-smoothing:antialiased;isolation:isolate}
.mk *{box-sizing:border-box}
.mk-top{position:absolute;z-index:6;display:flex;justify-content:space-between;align-items:center;font-weight:600;letter-spacing:-.03em;line-height:1.2;pointer-events:none}
.mk-brand{display:inline-flex;align-items:center;gap:.4em;white-space:nowrap}
.mk-brand::before{content:"";width:.78em;height:.78em;background:var(--mk-accent);flex:none}
.mk-word{position:absolute;margin:0;font-weight:var(--mk-dw);letter-spacing:var(--mk-dt);line-height:1;white-space:nowrap;transform-origin:0 0}
.mk-back{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.mk-rail{position:absolute;margin:0;padding:0;list-style:none;font-weight:600;letter-spacing:-.02em;line-height:1}
.mk-rail li{position:absolute;left:0;white-space:nowrap}
.mk-rail i{position:absolute;width:1px;background:var(--mk-ink);opacity:.55}
.mk-card{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.mk-card>canvas{position:absolute;pointer-events:none}
.mk-face{position:absolute;inset:0;background:var(--mk-face);box-shadow:inset 0 0 0 1px var(--mk-rim)}
.mk-txt{position:absolute;display:flex;flex-direction:column;align-items:flex-start;pointer-events:none}
.mk-txt>*{flex:none}
.mk-title{margin:0;font-weight:var(--mk-dw);letter-spacing:calc(var(--mk-dt)*.8);line-height:.94;white-space:nowrap}
.mk-title button{all:unset;cursor:pointer;pointer-events:auto}
.mk-title button::after{content:"";position:absolute;inset:-400px;z-index:2}
.mk-hit{position:absolute;inset:0;overflow:hidden}
.mk-pick{position:absolute;inset:0;z-index:3;border:0;padding:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mk-pick:focus-visible{outline:3px solid var(--mk-form);outline-offset:3px}
.mk-pick[aria-current]{cursor:default}
.mk-no{font-weight:var(--mk-dw);letter-spacing:-.03em;line-height:.95;font-variant-numeric:tabular-nums}
.mk-mono{font-family:var(--mk-mono);font-weight:400;letter-spacing:.01em;line-height:1.3;white-space:nowrap}
.mk-ja{font-family:var(--mk-ja);font-weight:var(--mk-jw);line-height:1.3;white-space:nowrap;margin:0}
.mk-sm{font-weight:600;letter-spacing:-.02em;line-height:1.2}
.mk-bar{position:absolute}`;

  function mount(el, opts) {
    if (!document.getElementById('mk-css')) { const s = document.createElement('style'); s.id = 'mk-css'; s.textContent = CSS; document.head.append(s); }
    const S = Object.assign({ motif: 'A', index: 0, t: null, word: 'Journal', brand: 'Noe Shiftica', articles: [] }, opts);
    const box = document.createElement('div'); box.className = 'mk'; el.append(box);
    let cards = [], raf = 0, W = 0, dims = null;
    const tk = () => { const T = Object.assign({}, S.tokens); T.shade = T.dark ? '#000000' : mix(T.ink, '#000000', 0.35); T.lift = '#ffffff'; return T; };
    const T_ = () => { const v = S.t == null ? byId(S.motif).rest : S.t; return clamp(v); };

    function build() {
      W = Math.round(el.clientWidth); if (!W) return;
      const M = byId(S.motif), T = tk(), ty = S.type, u = W / 1122, ky = lerp(1.62, 1, smooth((W - 420) / 480)), px = (v) => v + 'px';
      const st = box.style; for (const [k, v] of Object.entries({ paper: T.paper, ink: T.ink, accent: T.accent, form: T.form, display: ty.display, dw: ty.displayWeight, dt: ty.displayTrack, mono: ty.mono, ja: ty.ja, jw: ty.jaWeight, face: T.dark ? `linear-gradient(115deg,${mix(T.surface, '#ffffff', 0.05)},${T.surface})` : `linear-gradient(115deg,${mix(T.surface, '#ffffff', 0.5)},${mix(T.surface, T.ink, 0.025)})`, rim: rgba('#ffffff', T.dark ? 0.12 : 0.9) })) st.setProperty('--mk-' + k, v);
      box.textContent = ''; cards = [];
      const mk = (tag, cls, txt, p = box) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; p.append(n); return n; };
      const pad = Math.max(14, 28 * u), fTop = Math.max(14, 30 * u);
      const back = document.createElementNS(NS, 'svg'); back.setAttribute('class', 'mk-back'); back.setAttribute('aria-hidden', 'true'); box.append(back);
      const top = mk('div', 'mk-top'); Object.assign(top.style, { left: px(pad), right: px(pad), top: px(pad * 0.8), fontSize: px(fTop) }); mk('span', 'mk-brand', S.brand, top); mk('span', '', 'Menu =', top);
      const word = mk('h1', 'mk-word', S.word); word.style.fontSize = '200px';
      const r = word.getBoundingClientRect(), fs = 200 * (W - pad * 2 + W * 0.012) / (r.width || 640), wy = pad * 0.8 + fTop * 1.15; word.style.fontSize = px(fs); word.style.left = px(pad - fs * 0.02); word.style.top = px(wy - fs * 0.1); word.style.height = px(fs);
      const y0 = wy + fs * 0.82, src = 330, Y = (y) => y0 + (y - src) * u * ky, q0 = QUADS[M.id];
      const n = S.articles.length, at = (k) => ((k % n) + n) % n, H = Math.ceil(Y(Math.max(...q0[2].filter((_, i) => i % 2))) + 46 * u * ky); box.style.height = px(H); back.setAttribute('viewBox', `0 0 ${W} ${H}`);
      let svg = `<defs><filter id="b1" x="-30%" y="-60%" width="180%" height="260%"><feGaussianBlur stdDeviation="${26 * u + 3}"/></filter><filter id="b2" x="-20%" y="-30%" width="150%" height="180%"><feGaussianBlur stdDeviation="${7 * u + 1.5}"/></filter></defs>`;
      if (M.id === 'C') { const lt = (a) => rgba('#ffffff', T.dark ? a * 0.12 : a); svg += `<path d="M0 0H${W}V${H}H0Z" fill="${mix(T.paper, T.ink, T.dark ? 0 : 0.07)}"/><g filter="url(#b2)"><path d="M${W * 0.2} ${W * 0.1}L${W * 0.36} ${W * 0.06}L${W * 1.05} ${W * 0.7}V${W * 1.02}Z" fill="${lt(0.6)}"/><path d="M-9 ${W * 0.09}L${W * 0.55} ${W * 0.52}L${W * 0.4} ${W * 0.52}L-9 ${W * 0.26}Z" fill="${lt(0.4)}"/></g><path d="M${W * 0.12} 0H${W * 0.22}L${W * 0.35} ${W * 0.112}L${W * 0.3} ${W * 0.126}Z" fill="${mix(T.paper, '#bcd6f5', T.dark ? 0.35 : 0.7)}"/><path d="M0 ${H - 110 * u}L${W} ${H - 6}V${H}H0Z" fill="${mix(T.paper, T.ink, 0.13)}"/>`; }
      const [ex, ey] = EDGE[M.id].map((v) => v * Math.max(u, 0.5)), Q = q0.map((q) => q.map((v, i) => i % 2 ? Y(v) : v * u));
      const P = (a) => a.map((v) => v.toFixed(1)).join(' '), dk = T.dark ? 1 : 0;
      for (const q of Q) { const s = 34 * u * (ky * 0.5 + 0.5); svg += `<polygon points="${P(q.map((v, i) => v + (i % 2 ? s * 1.35 : s * (M.id === 'B' || M.id === 'F' ? 0.5 : 1))))}" fill="${T.shade}" opacity="${dk ? 0.75 : 0.34}" filter="url(#b1)"/><polygon points="${P(q.map((v, i) => v + (i % 2 ? s * 0.42 : ex * 0.6)))}" fill="${T.shade}" opacity="${dk ? 0.6 : 0.24}" filter="url(#b2)"/>`; }
      for (const q of Q) { const sd = (a) => mix(T.surface, dk ? '#000000' : T.ink, a); if (ex > 0) svg += `<polygon points="${P([q[2], q[3], q[4], q[5], q[4] + ex, q[5] + ey, q[2] + ex, q[3] + ey])}" fill="${sd(0.16)}"/>`; else svg += `<polygon points="${P([q[0], q[1], q[6], q[7], q[6] + ex, q[7] + ey, q[0] + ex, q[1] + ey])}" fill="${sd(0.1)}"/>`; svg += `<polygon points="${P([q[6], q[7], q[4], q[5], q[4] + ex, q[5] + ey, q[6] + ex, q[7] + ey])}" fill="${sd(0.3)}"/>`; }
      if (M.id === 'B') { const f = Math.max(9.5, 17 * u), gx = W * 0.32; [[Q[0], Q[1], 72], [Q[1], Q[2], 96]].forEach(([a, b, v]) => { const ya = a[7] + ey, yb = b[1]; for (const x of [0.11, 0.86]) svg += `<path d="M${W * x} ${ya}V${yb}" stroke="${T.ink}" stroke-dasharray="6 5" opacity=".6"/>`; svg += `<g stroke="${T.accentText}" fill="${T.accentText}"><path d="M${gx - 14 * u} ${ya}h${28 * u}M${gx - 14 * u} ${yb}h${28 * u}M${gx} ${ya}V${yb}" fill="none"/><path stroke="none" d="M${gx} ${ya}l-3 9h6zM${gx} ${yb}l-3 -9h6z"/></g><text x="${gx + 14 * u + 4}" y="${(ya + yb) / 2 + f * 0.35}" font-size="${f}" fill="${T.accentText}" style="font-family:var(--mk-mono)">${v}.00 mm</text>`; }); }
      const cr = (x, y) => `<path d="M${x - 14 * u - 3} ${y}h${28 * u + 6}M${x} ${y - 14 * u - 3}v${28 * u + 6}" stroke="${T.ink}" opacity=".6"/>`; svg += cr(pad, y0 + 12 * u) + cr(W - pad, y0 + 12 * u); back.innerHTML = svg;
      // 年月の軸
      const cur = S.articles[at(S.index)], ms = [...new Set(S.articles.map((a) => a.date.slice(5, 7)))].slice(0, 3), rail = mk('ol', 'mk-rail'); rail.setAttribute('aria-hidden', 'true'); const fr = Math.max(10.5, 29 * u), ry = (k) => Y(415) + k * (H - Y(415)) * 0.245; Object.assign(rail.style, { left: px(Math.max(6, 18 * u)), top: 0, fontSize: px(fr) });
      [cur.date.slice(0, 4), ...ms].forEach((v, k) => { const li = mk('li', '', v, rail); li.style.top = px(ry(k)); li.style.fontSize = px(k ? fr * 1.06 : fr * 0.98); const i = mk('i', '', null, rail); Object.assign(i.style, { left: px(12 * u + 2), top: px(ry(k) + fr * 1.35), height: px((H - Y(415)) * 0.245 - fr * 1.75) }); });
      [0, 2, 1].forEach((slot) => {
        const q = Q[slot], main = slot === 1, i = at(S.index + slot - 1), A = S.articles[i];
        const cw = Math.round((Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(q[4] - q[6], q[5] - q[7])) / 2), ch = Math.round((q[7] - q[1] + q[5] - q[3]) / 2);
        const card = mk('article', 'mk-card'); Object.assign(card.style, { width: px(cw), height: px(ch), zIndex: main ? 4 : 3, transform: matrix(cw, ch, q) });
        if (!M.own) mk('div', 'mk-face', null, card);
        const cv = mk('canvas', '', null, card), ov = main || M.own || M.id === 'F' ? { l: M.over[0] * cw, t: M.over[1] * ch * (main ? 1 : 1.6), r: M.over[2] * cw, b: M.over[3] * ch } : { l: 0, t: 0, r: 0, b: 0 }; cv.setAttribute('aria-hidden', 'true');
        const dpr = Math.min(2, root.devicePixelRatio || 1), VW = cw + ov.l + ov.r, VH = ch + ov.t + ov.b; cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); Object.assign(cv.style, { left: px(-ov.l), top: px(-ov.t), width: px(VW), height: px(VH) });
        const o = { u, main, T, ty, no: A.no, seed: +A.no * 97 + 11, lean: main && (M.id === 'B' || M.id === 'F') ? (q[0] - q[6]) / ch : 0, odd: +A.no % 4 < 2, over: ov, dpr, W };
        text(card, M, A, o, cw, ch, ky, mk);
        const b = mk('button', 'mk-pick', null, card); b.type = 'button'; b.setAttribute('aria-label', main ? `${A.no} ${A.title}（いま手前）` : `${A.no} ${A.title} を手前に出す`); if (main) b.setAttribute('aria-current', 'true'); else b.onclick = () => S.onSelect && S.onSelect(i);
        cards.push({ cv, cw, ch, ov, o, dpr });
      });
      draw();
    }
    function text(card, M, A, o, cw, ch, ky, mk) {
      const { u, main } = o, small = o.W < 620, px = (v) => v + 'px', k = lerp(1.32, 1, smooth((o.W - 420) / 480));
      const f = { meta: Math.max(main ? 11 : 10, (main ? 23 : 19) * u), title: (main ? 116 : 58) * u * k, no: (main ? 96 : 50) * u * k, ja: Math.max(12, 36 * u), br: Math.max(10, (main ? 21 : 18) * u) };
      if (M.id === 'G' && !main) f.title = 34 * u * k * 1.15; if (M.id === 'D' && !main) f.title = 40 * u * k; if ((M.id === 'C' || M.id === 'F') && !main) { f.no = 38 * u * k; f.title = 46 * u * k; } if (M.id === 'A') f.title = (main ? 120 : 66) * u * k; if (M.id === 'F' && main) f.title = 92 * u * k; if (M.id === 'D' && main) f.title = 92 * u * k; if (M.id === 'B' && main) { f.title = 104 * u * k; f.no = 84 * u * k; }
      const x = Math.max(12, (M.bar ? 66 : M.id === 'B' ? 58 : 40) * u) + (M.bar && small ? 4 : 0), box2 = mk('div', 'mk-txt', null, card);
      Object.assign(box2.style, { left: px(x), top: px(main ? Math.max(12, (M.top ? 22 : 38) * u * ky) : 0), bottom: px(main ? 12 : 0), justifyContent: main ? 'flex-start' : 'center', gap: px((main ? 7 : 4) * Math.max(u, 0.5)) });
      const hide = small ? (main ? ['mark2'] : ['brand', 'label', 'rule']) : [];
      const lean = `skewX(${Math.atan(o.lean) * 180 / Math.PI}deg)`;
      const title = (lines) => { const h = mk('h2', 'mk-title', null, box2); h.style.fontSize = px(f.title); lines.forEach((l, i) => { if (i) h.append(document.createElement('br')); const n = mk('span', '', l, h); if (o.lean) Object.assign(n.style, { display: 'inline-block', transform: lean, transformOrigin: '0 50%' }); }); return h; };
      const mono = (t, p = box2, s = 1) => { const n = mk('span', 'mk-mono', t, p); n.style.fontSize = px(f.meta * s); return n; };
      const row = (gap) => { const d = mk('div', '', null, box2); Object.assign(d.style, { display: 'flex', alignItems: 'center', gap: px(gap) }); return d; };
      const sep = (p, h) => { const s = mk('i', '', null, p); Object.assign(s.style, { width: '1px', height: px(h), background: 'var(--mk-ink)', opacity: 0.5 }); };
      const block = (w, h, c) => { const b = mk('i', '', null, box2); Object.assign(b.style, { width: px(w), height: px(h), background: c, display: 'block', margin: `${px(4 * u + 1)} 0` }); };
      const lines = main ? A.lines : [A.title], fit = [];
      for (const key of (main ? M.order : M.side)) {
        if (hide.includes(key)) continue;
        if (key === 'meta') { const d = row(24 * u + 4); mono(A.no, d, 1.15); mono(A.date, d); }
        else if (key === 'metaSplit') { const d = row(22 * u + 4); mono(A.no, d, main ? 1.7 : 1.35); sep(d, f.meta * 1.5); mono(A.date, d); }
        else if (key === 'date') mono(A.date).style.marginTop = px(main && M.id !== 'B' ? 6 * u : 0);
        else if (key === 'rule') block(30 * u, 1, 'var(--mk-ink)');
        else if (key === 'no') { const n = mk('span', 'mk-no', A.no, box2); n.style.fontSize = px(f.no); }
        else if (key === 'title') fit.push(title(lines));
        else if (key === 'inline') { const d = row(34 * u); const n = mk('span', 'mk-no', A.no, d); n.style.fontSize = px(f.title); const h = title(lines); d.append(h); fit.push(d); }
        else if (key === 'inlineSplit') { const d = row(24 * u + 3); const n = mk('span', 'mk-no', A.no, d); n.style.fontSize = px(66 * u * k); sep(d, 54 * u * k); const h = title(A.lines); h.style.fontWeight = 600; h.style.lineHeight = 1; d.append(h); fit.push(d); }
        else if (key === 'ja') { const p = mk('p', 'mk-ja', A.ja, box2); p.lang = 'ja'; p.style.fontSize = px(f.ja); p.style.marginTop = px(4 * u); }
        else if (key === 'mark') block(48 * u + 4, Math.max(3, 8 * u), 'var(--mk-form)');
        else if (key === 'mark2') block(Math.max(3, 7 * u), 34 * u, 'var(--mk-form)');
        else if (key === 'brand') { const b = mk('span', 'mk-brand mk-sm', S.brand, box2); b.style.fontSize = px(f.br); }
        else if (key === 'label') { const d = row(12 * u + 3); if (M.id !== 'G') { const s = mk('i', '', null, d); Object.assign(s.style, { width: px(f.meta * 0.55), height: px(f.meta * 0.55), background: 'var(--mk-accent)' }); } const n = mono(M.name.toUpperCase() + '.', d, small ? 0.86 : 0.76); n.style.letterSpacing = '.06em'; }
      }
      // 決めた幅に入らない題は、文字を縮めて収める（切らない）
      const max = (main ? M.col : M.id === 'A' || M.id === 'B' ? 0.56 : M.id === 'C' ? 0.56 : M.id === 'D' ? 0.3 : 0.4) * cw + (main ? 0 : 0) - x * 0.4;
      for (const n of fit) { const w = n.scrollWidth; if (w > max) { const r = max / w; (n.matches('.mk-title') ? [n] : [...n.children]).forEach((c) => { if (c.style.fontSize) c.style.fontSize = px(parseFloat(c.style.fontSize) * r); }); if (n.matches('.mk-title') === false) n.style.gap = px(parseFloat(n.style.gap) * r); } }
      if (o.lean) for (const n of box2.children) if (!n.matches('.mk-title')) { n.style.transform = lean; n.style.transformOrigin = '0 50%'; }
      const over = box2.scrollHeight - box2.clientHeight; if (main && over > 0) box2.style.gap = px(Math.max(0, parseFloat(box2.style.gap) - over / box2.children.length));
      if (M.bar) { const b = mk('i', 'mk-bar', null, card); Object.assign(b.style, { left: px(x - 24 * u - 5), top: main ? '12%' : '24%', bottom: main ? '14%' : '14%', width: px(Math.max(2, (main ? 7 : 4) * u)), background: main ? 'var(--mk-accent)' : 'var(--mk-form)' }); }
      if (M.seed && !small) { const n = mono('seed: ' + (o.seed * 3571), card, 0.72); Object.assign(n.style, { position: 'absolute', right: px(52 * u), top: px(20 * u * ky) }); }
    }
    function draw() {
      const M = byId(S.motif), t = T_();
      for (const k of cards) { const c = k.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.cv.width, k.cv.height); c.setTransform(k.dpr, 0, 0, k.dpr, k.ov.l * k.dpr, k.ov.t * k.dpr); M.art(c, k.cw, k.ch, k.o, t); }
    }
    const later = (fn) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fn); };
    let lastW = 0; const ro = new ResizeObserver(() => { const w = Math.round(el.clientWidth); if (w !== lastW) { lastW = w; later(build); } }); ro.observe(el); lastW = Math.round(el.clientWidth); build();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => box.isConnected && build());
    return {
      get motif() { return byId(S.motif); }, get t() { return T_(); },
      set(p) { const only = Object.keys(p).every((k) => k === 't'); Object.assign(S, p); only ? draw() : build(); },
      refresh: build, destroy() { ro.disconnect(); cancelAnimationFrame(raf); box.remove(); }
    };
  }
  const API = { version: '0.1.0', list: () => MOTIFS.map(({ id, name, ja, idea, motion, rest }) => ({ id, name, ja, idea, motion, rest })), mount, mix, matrix };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.MotifKit = API;
})(typeof window !== 'undefined' ? window : globalThis);
