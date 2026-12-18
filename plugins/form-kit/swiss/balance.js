/*!
 * Swiss Balance — 配色の面積のバランスを測って合わせる（Swiss Form Kit 用）
 * 正本：design-catalog plugins/form-kit/swiss/balance.js
 * 作り：クラやん（Claude Code）2026-12-18
 *
 * 1. PATTERNS：あずまの好きなデザイン 162 枚（平らな図版）を測って出した5つの型。
 *    面積は「順位ごとに一定の比 r で減る」等比の式  share_k = (1 − r) r^(k−1) / (1 − r^4)  に合う（誤差の中央値 2.3 ポイント）。
 *    型ごとに、色の順位（order）と r が決まる。tol は参考の真ん中半分（四分位）の幅の半分。ただし 5〜10 ポイント（5 は Color Kit の「複雑な作品」の許容と同じ）。
 * 2. measure：SVG を絵にした画素を、配色の7色に分ける（OKLab の距離 0.055 未満。Color Kit の distribution.js と同じ）。
 *    境目のぼかし（2〜3色を sRGB のまま混ぜて作れる色で、まわりに違う色がある画素）は、元の色に割って数える。
 *    混ざりの色でも、上下左右が同じ色の「面」（透明度で薄めた灰色など）と、どれでもない色は「配色の外」。
 *    7色は4つの役割にまとめる：紙＝paper＋hair、墨＝ink＋mute、主色＝primary、副色＝secondary＋accent。
 * 3. verdict：配色の外が 1% を超える・文字の明暗差が 4.5 未満 → 制約（constrained）。
 *    全部の役割が tol の中 → 一致（matched）、tol の2倍の中 → 近い（approximate）、それ以外 → ずれ（off）。
 * 4. optimize：色の割り当て（役割の入れ替え）× 形の大きさ（0.8・1・1.2）× 型（auto のときは5つ全部）を試し、
 *    score ＝ Σ(差 / tol)² / 4 ＋ (配色の外 / 1%)² が一番小さいものを選ぶ。元のまま・図形の型のままを少しだけ得にする。
 *    主色（配色で選んだ色）は残す：元の主色が絵から消える割り当ては選ばない。
 */
(function (root) {
  'use strict';

  const ROLES = ['paper', 'ink', 'primary', 'secondary'];
  const TOKENS = ['paper', 'ink', 'primary', 'secondary', 'accent', 'mute', 'hair'];
  const FOLD = { paper: 'paper', hair: 'paper', ink: 'ink', mute: 'ink', primary: 'primary', secondary: 'secondary', accent: 'secondary' };

  // 参考：Pinterest 55・Google ドライブ 24・Raindrop 6・Color Kit の参考 77（その他の色が 30% 以下の平らなもの）
  const PATTERNS = [
    { id: 'airy', name: 'Airy', ja: '余白', n: 48, r: 0.05, order: ['paper', 'ink', 'primary', 'secondary'],
      note: '紙が9割。墨の字と細い線だけ。色は点で少し',
      tol: { paper: 0.0508, ink: 0.05, primary: 0.05, secondary: 0.05 } },
    { id: 'block', name: 'Block', ja: '色の面', n: 51, r: 0.39, order: ['paper', 'primary', 'ink', 'secondary'],
      note: '紙が6割、主色の面が2〜3割。墨は字',
      tol: { paper: 0.0832, ink: 0.05, primary: 0.0767, secondary: 0.05 } },
    { id: 'tritone', name: 'Tri-tone', ja: '三色', n: 26, r: 0.485, order: ['primary', 'paper', 'ink', 'secondary'],
      note: '主色が半分。紙・墨・副色が順に減る',
      tol: { paper: 0.1, ink: 0.1, primary: 0.1, secondary: 0.0847 } },
    { id: 'field', name: 'Color field', ja: '色の地', n: 20, r: 0.17, order: ['primary', 'paper', 'ink', 'secondary'],
      note: '主色が地（8割）。紙と墨は字と小さな形',
      tol: { paper: 0.05, ink: 0.05, primary: 0.0658, secondary: 0.0502 } },
    { id: 'ink', name: 'Ink field', ja: '墨の地', n: 17, r: 0.35, order: ['ink', 'paper', 'primary', 'secondary'],
      note: '墨が地（2/3）。紙の字と主色の点',
      tol: { paper: 0.1, ink: 0.1, primary: 0.1, secondary: 0.0666 } },
  ];

  function law(r, n) {
    const k = n || 4;
    const out = [];
    for (let i = 0; i < k; i++) out.push(((1 - r) * Math.pow(r, i)) / (1 - Math.pow(r, k)));
    return out;
  }
  for (const p of PATTERNS) {
    const g = law(p.r);
    p.target = {};
    p.order.forEach((role, i) => (p.target[role] = g[i]));
  }
  const byId = (id) => PATTERNS.find((p) => p.id === id);

  // 各図形の型：10配色・割り当てなしで測り、一番近い型の多数決（2026-12-18 クラやん）
  const FORM_PATTERN = {
    'beethoven-arcs': 'ink', 'musica-viva-bars': 'airy', 'lunar-phases': 'block', 'truchet-ribbons': 'block',
    'lohse-vortex': 'block', 'gestalt-cutout': 'airy', 'split-inversion': 'block', 'halftone-field': 'airy',
    'kinetic-slits': 'block', 'quarter-op-grid': 'block', 'field-sphere-waves': 'block', 'topology-ribbon-mesh': 'airy',
    'zurich-grid-poster': 'block', 'simplicity-arcs-type': 'block', 'kelman-visible-grid': 'block', 'strawinsky-diagonal': 'field',
    'orbit-type-split': 'ink', 'quad-specimen-sheet': 'airy', 'still-bleed-poster': 'block', 'beethoven-analysis-plate': 'airy',
    'macro-numeral-index': 'block', 'monogram-tile-system': 'block', 'fade-stack-editorial': 'airy', 'utilitarian-edge-grid': 'airy',
    // v1.2.0 の特選10種（おジェ）：12配色で測って一番近かった型
    'neural-halftone-aura': 'airy', 'topographic-contour-field': 'airy', 'cosmos-orbital-particles': 'ink',
    'illusion-diagonal-capsules': 'ink', 'isometric-prism-lattice': 'airy', 'duotone-inline-poster': 'tritone',
    'tokyo-mag-editorial': 'block', 'isometric-kinetic-poster': 'ink', 'edge-crop-manifesto': 'airy', 'studio-spec-sheet': 'airy',
  };

  // ---------- 色の計算（sRGB → OKLab） ----------
  function hexRgb(hex) {
    const h = String(hex).replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lab(r, g, b) {
    const lin = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const R = lin(r), G = lin(g), B = lin(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  }
  const labHex = (hex) => lab(...hexRgb(hex));
  function lum(hex) {
    const [r, g, b] = hexRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  // 同じ色が2つの役割にあるとき（例：Basel Ochre は主色＝墨）、先の役割にまとめる
  function roleMap(tokens) {
    const seen = new Map();
    const map = {};
    for (const k of TOKENS) {
      const hex = String(tokens[k]).toLowerCase();
      const role = FOLD[k];
      if (!seen.has(hex)) seen.set(hex, role);
      map[k] = seen.get(hex);
    }
    return map;
  }

  function targetFor(pattern, tokens) {
    const p = typeof pattern === 'string' ? byId(pattern) : pattern;
    const map = roleMap(tokens);
    const tgt = { paper: 0, ink: 0, primary: 0, secondary: 0 };
    // 役割の代表の色（paper・ink・primary・secondary）が別の役割にまとめられたら、目標もそちらへ足す
    for (const role of ROLES) tgt[map[role]] += p.target[role];
    const merged = ROLES.filter((r) => map[r] !== r);
    return { target: tgt, merged };
  }

  // ---------- 測る ----------
  const NEAR = 0.055; // 配色の色とみなす OKLab の距離（distribution.js と同じ）
  const EDGE = 0.03; // 2〜3色の混ざりで作った色との OKLab の差がこれ未満なら「境目のぼかし」

  // img：canvas の ImageData（data と width）か、RGBA の配列（そのときは境目の確かめを飛ばす）
  // 境目のぼかしか：ブラウザは sRGB のまま色を混ぜるので、2色（線分）か3色（三角形）の sRGB の混ざりで
  // その画素を作れて、作った色との OKLab の差が EDGE 未満なら、境目として元の色に分ける
  function mixOf(r, g, b, L, uniq) {
    const P = [r / 255, g / 255, b / 255];
    const C = uniq.map((u) => hexRgb(u.hex).map((v) => v / 255));
    const n = C.length;
    const err = (m) => {
      const M = lab(m[0] * 255, m[1] * 255, m[2] * 255);
      return Math.hypot(L[0] - M[0], L[1] - M[1], L[2] - M[2]);
    };
    let best = null;
    for (let a = 0; a < n; a++)
      for (let b2 = a + 1; b2 < n; b2++) {
        const A = C[a], B = C[b2];
        const v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
        const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
        if (!vv) continue;
        const tt = ((P[0] - A[0]) * v[0] + (P[1] - A[1]) * v[1] + (P[2] - A[2]) * v[2]) / vv;
        if (tt <= 0 || tt >= 1) continue;
        const d = err([A[0] + tt * v[0], A[1] + tt * v[1], A[2] + tt * v[2]]);
        if (d < EDGE && (!best || d < best.d)) best = { k: [a, b2], w: [1 - tt, tt], d };
      }
    if (best) return [best.k, best.w];
    for (let a = 0; a < n; a++)
      for (let b2 = a + 1; b2 < n; b2++)
        for (let c = b2 + 1; c < n; c++) {
          const A = C[a], B = C[b2], Z = C[c];
          const u = [A[0] - Z[0], A[1] - Z[1], A[2] - Z[2]];
          const v = [B[0] - Z[0], B[1] - Z[1], B[2] - Z[2]];
          const q = [P[0] - Z[0], P[1] - Z[1], P[2] - Z[2]];
          const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
          const uu = dot(u, u), uv = dot(u, v), vv = dot(v, v), det = uu * vv - uv * uv;
          if (Math.abs(det) < 1e-9) continue;
          const wa = (dot(q, u) * vv - dot(q, v) * uv) / det;
          const wb = (dot(q, v) * uu - dot(q, u) * uv) / det;
          const wc = 1 - wa - wb;
          if (wa <= 0 || wb <= 0 || wc <= 0) continue;
          const d = err([Z[0] + wa * u[0] + wb * v[0], Z[1] + wa * u[1] + wb * v[1], Z[2] + wa * u[2] + wb * v[2]]);
          if (d < EDGE && (!best || d < best.d)) best = { k: [a, b2, c], w: [wa, wb, wc], d };
        }
    return best ? [best.k, best.w] : null;
  }

  function measure(img, tokens) {
    const rgba = img && img.data ? img.data : img;
    const W = img && img.data ? img.width : 0;
    const map = roleMap(tokens);
    const uniq = [];
    for (const k of TOKENS) {
      const hex = String(tokens[k]).toLowerCase();
      if (!uniq.some((u) => u.hex === hex)) uniq.push({ hex, key: k, role: map[k], lab: labHex(hex) });
    }
    const n = uniq.length;
    const tokenCount = new Array(n).fill(0);
    let off = 0, edge = 0, total = 0;
    const offCols = new Map();
    const cache = new Map();
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i + 3] < 250) continue;
      total++;
      const id = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
      let hit = cache.get(id);
      if (hit === undefined) {
        const L = lab(rgba[i], rgba[i + 1], rgba[i + 2]);
        let best = -1, bd = Infinity;
        for (let j = 0; j < n; j++) {
          const u = uniq[j].lab;
          const d = Math.hypot(L[0] - u[0], L[1] - u[1], L[2] - u[2]);
          if (d < bd) (bd = d), (best = j);
        }
        if (bd < NEAR) hit = [[best], [1]];
        else hit = mixOf(rgba[i], rgba[i + 1], rgba[i + 2], L, uniq);
        cache.set(id, hit);
      }
      if (!hit || (hit[0].length > 1 && W && flat(rgba, i, W, id))) {
        // 配色の外。2〜3色の間の色でも、まわりが全部同じ色なら「面」：透明度で薄めた色など
        off++;
        const q = ((rgba[i] >> 4) << 8) | ((rgba[i + 1] >> 4) << 4) | (rgba[i + 2] >> 4);
        offCols.set(q, (offCols.get(q) || 0) + 1);
      } else {
        if (hit[0].length > 1) edge++;
        hit[0].forEach((j, k) => (tokenCount[j] += hit[1][k]));
      }
    }
    const T = total || 1;
    const share = { paper: 0, ink: 0, primary: 0, secondary: 0 };
    const tokenShare = {};
    uniq.forEach((u, j) => {
      share[u.role] += tokenCount[j] / T;
      tokenShare[u.key] = tokenCount[j] / T;
    });
    const offTop = [...offCols.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([q, c]) => ({ hex: '#' + [q >> 8, (q >> 4) & 15, q & 15].map((v) => (v * 17).toString(16).padStart(2, '0')).join(''), share: c / T }));
    return { share, tokenShare, edge: edge / T, off: off / T, offTop, pixels: total };
  }

  // 上下左右の4画素が全部同じ色か（端の画素は面とみなさない）
  function flat(rgba, i, W, id) {
    const p = i / 4, x = p % W, H = rgba.length / 4 / W, y = (p - x) / W;
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1) return false;
    for (const j of [i - 4, i + 4, i - W * 4, i + W * 4]) {
      if (((rgba[j] << 16) | (rgba[j + 1] << 8) | rgba[j + 2]) !== id) return false;
    }
    return true;
  }

  // ---------- 比べる ----------
  function compare(m, pattern, tokens) {
    const p = typeof pattern === 'string' ? byId(pattern) : pattern;
    const { target, merged } = targetFor(p, tokens);
    const delta = {};
    let loss = m.off * m.off, worst = 0;
    for (const r of ROLES) {
      delta[r] = m.share[r] - target[r];
      loss += delta[r] * delta[r];
      worst = Math.max(worst, Math.abs(delta[r]) / p.tol[r]);
    }
    let score = (m.off / 0.01) ** 2;
    for (const r of ROLES) score += (delta[r] / p.tol[r]) ** 2 / 4;
    const readable = contrast(tokens.ink, tokens.paper) >= 4.5;
    let verdict;
    if (m.off > 0.01 || !readable) verdict = 'constrained';
    else if (worst <= 1) verdict = 'matched';
    else if (worst <= 2) verdict = 'approximate';
    else verdict = 'off';
    return { pattern: p.id, target, merged, delta, loss, score, worst, verdict, readable };
  }

  function nearest(m, tokens) {
    let best = null;
    for (const p of PATTERNS) {
      const c = compare(m, p, tokens);
      if (!best || c.score < best.score) best = c;
    }
    return best;
  }

  // ---------- 合わせる ----------
  const AREAS = [0.8, 1, 1.2];
  // 変えるほど少しだけ損にする（同じくらいなら元のまま）。score の単位（1 ＝ 1つの役割が tol の端）
  const NUDGE = { arrange: 0.15, area: 0.05, pattern: 0.3 };

  function candidates(kit, tokens) {
    const out = [];
    for (const how of Object.keys(kit.ARRANGEMENTS)) {
      const t = kit.arrange(tokens, how);
      if (!kit.arrangeOk(t)) continue;
      for (const area of AREAS) out.push({ arrange: how, area, tokens: t });
    }
    return out;
  }

  // raster(svg, side) → Promise<Uint8ClampedArray>（RGBA）。ブラウザでは canvas、テストでは Playwright
  async function optimize(kit, formId, opts, raster, patternId) {
    const home = FORM_PATTERN[formId] || 'block';
    const pats = !patternId || patternId === 'auto' ? PATTERNS.map((p) => p.id) : [patternId];
    const seen = new Set();
    // 主色を残す（Color Kit の preservePrimary と同じ）：元の主色の面積が元の絵より減って 1% を切る割り当ては使わない
    const lead = String(kit.arrange(opts.tokens, 'base').primary).toLowerCase();
    const leadShare = (m, tokens) =>
      Object.entries(m.tokenShare).reduce((a, [k, v]) => a + (String(tokens[k]).toLowerCase() === lead ? v : 0), 0);
    const base0 = measure(await raster(kit.render(formId, Object.assign({}, opts, { gridOverlay: false })), 120), kit.arrange(opts.tokens, 'base'));
    const needLead = Math.min(0.01, leadShare(base0, kit.arrange(opts.tokens, 'base')));
    let best = null;
    for (const c of candidates(kit, opts.tokens)) {
      const svg = kit.render(formId, Object.assign({}, opts, { tokens: c.tokens, area: c.area, gridOverlay: false }));
      const key = svg.replace(/id="[^"]*"|url\(#[^)]*\)|href="#[^"]*"/g, '');
      if (seen.has(key)) continue;
      seen.add(key);
      const m = measure(await raster(svg, 120), c.tokens);
      if (leadShare(m, c.tokens) < needLead) continue;
      for (const pid of pats) {
        const cmp = compare(m, pid, c.tokens);
        const cost = cmp.score + (c.arrange !== 'base' ? NUDGE.arrange : 0) + (c.area !== 1 ? NUDGE.area : 0) + (pid !== home ? NUDGE.pattern : 0);
        if (!best || cost < best.cost) best = { pattern: pid, arrange: c.arrange, area: c.area, tokens: c.tokens, cost };
      }
    }
    return best;
  }

  const API = { version: '1.1.0', ROLES, TOKENS, FOLD, PATTERNS, FORM_PATTERN, AREAS, law, roleMap, targetFor, measure, compare, nearest, candidates, optimize, contrast, labHex };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.SwissBalance = API;
})(typeof window !== 'undefined' ? window : globalThis);
