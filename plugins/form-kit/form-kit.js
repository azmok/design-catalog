/* Form Kit — あずまの好きな抽象図形の部品（クラやん・2026-12-12）
 * 依存なし。各部品は SVG の文字列を返す。色はトークン（paper / ink / primary / secondary / glowA / glowB）で変わる。
 * 正本はこの1本。AI 用の spec.json は tools/export-spec.mjs でここから書き出す（二重管理しない）。
 * 動き（FormKit.animate）は Codrops の記事の考え方を 2D に移したもの。prefers-reduced-motion では動かさない。
 */
(function (root) {
  'use strict';

  // ---------- 共通 ----------
  const PRESETS = {
    editorial: { paper: '#FFFFFF', ink: '#111111', primary: '#FF5B04', secondary: '#075056', glowA: '#FF9A5C', glowB: '#2F8F89' },
    swiss: { paper: '#F3F1EC', ink: '#111111', primary: '#E5402A', secondary: '#1F2A7A', glowA: '#F08A6E', glowB: '#5866C8' },
    'violet-glass': { paper: '#F7F7FA', ink: '#1F2A33', primary: '#7B5CFF', secondary: '#4C6FFF', glowA: '#B98CFF', glowB: '#4F74FF' },
    'orange-block': { paper: '#EFEDE9', ink: '#2A2A2A', primary: '#F0892A', secondary: '#FFFFFF', glowA: '#FFB066', glowB: '#F0892A' },
    'duo-blue-red': { paper: '#F4F1EA', ink: '#2E3192', primary: '#F0573F', secondary: '#3C3FA0', glowA: '#F48A78', glowB: '#5A5DC0' },
    // Noe Shiftica リデザインの配色（Théâtre Duo のバリエーション。正本は projects/noe-shiftica-redesign/specs/palettes/duo-variations.json）。riso-federal がサイトの配色（あずま 2026-12-12）
    'riso-federal': { paper: '#F4F1EA', ink: '#2F4472', primary: '#F15060', secondary: '#3D5588', glowA: '#F48A94', glowB: '#3D5588' },
    'teal-fluoro': { paper: '#F3F1EC', ink: '#004F54', primary: '#FF48B0', secondary: '#00838A', glowA: '#FF8FCB', glowB: '#00838A' },
    'emerald-coral': { paper: '#F4F0E8', ink: '#0B4D3C', primary: '#FF6F5E', secondary: '#0B4D3C', glowA: '#FF9A8C', glowB: '#0B4D3C' },
    'bordeaux-cornflower': { paper: '#F5F0EA', ink: '#5A1F3D', primary: '#62A8E5', secondary: '#914E72', glowA: '#9CC8EF', glowB: '#914E72' },
    'mono-bleu': { paper: '#F4F2EE', ink: '#24288A', primary: '#5A5FD6', secondary: '#24288A', glowA: '#ABADE2', glowB: '#5A5FD6' }
  };
  const T = (t) => Object.assign({}, PRESETS.editorial, t || {});
  let uidN = 0;
  const uid = (p) => `${p || 'fk'}${(++uidN).toString(36)}`;
  // 決まった種から同じ乱数列（mulberry32）
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (n) => Math.round(n * 100) / 100;
  const svg = (w, h, body, attrs) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${attrs || ''} aria-hidden="true" focusable="false">${body}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function hexToRgb(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // 閉じた滑らかな線（Catmull-Rom → 3次ベジェ）
  function smoothClosed(pts) {
    const n = pts.length;
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + 'Z';
  }
  function blobPoints(cx, cy, r, n, irregular, seed) {
    const R = rng(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 - irregular / 2 + R() * irregular);
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return pts;
  }

  // ---------- 1. 形（geometry） ----------

  // 半円・四分円・D 形・しずく形のモジュール（F09）
  function arcModule(o) {
    o = Object.assign({ w: 600, h: 600, cols: 3, rows: 3, gap: 8, seed: 3, empty: 0.12, tokens: null }, o);
    const t = T(o.tokens), R = rng(o.seed);
    const cw = (o.w - o.gap * (o.cols - 1)) / o.cols, ch = (o.h - o.gap * (o.rows - 1)) / o.rows;
    const kinds = ['halfDown', 'halfUp', 'halfLeft', 'halfRight', 'dRight', 'dLeft', 'drop', 'quarter', 'circle'];
    let body = '';
    for (let r = 0; r < o.rows; r++) for (let c = 0; c < o.cols; c++) {
      if (R() < o.empty) continue;
      const x = c * (cw + o.gap), y = r * (ch + o.gap), k = kinds[Math.floor(R() * kinds.length)];
      const rx = cw / 2, ry = ch / 2, col = R() < 0.82 ? t.primary : t.ink;
      let d;
      switch (k) {
        case 'halfDown': d = `M${x} ${y}H${x + cw}V${y + ry}A${rx} ${ry} 0 0 1 ${x} ${y + ry}Z`; break;
        case 'halfUp': d = `M${x} ${y + ch}H${x + cw}V${y + ry}A${rx} ${ry} 0 0 0 ${x} ${y + ry}Z`; break;
        case 'halfLeft': d = `M${x + cw} ${y}V${y + ch}H${x + rx}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`; break;
        case 'halfRight': d = `M${x} ${y}V${y + ch}H${x + rx}A${rx} ${ry} 0 0 0 ${x + rx} ${y}Z`; break;
        case 'dRight': d = `M${x} ${y}H${x + rx}A${rx} ${ry} 0 0 1 ${x + rx} ${y + ch}H${x}Z`; break;
        case 'dLeft': d = `M${x + cw} ${y}H${x + rx}A${rx} ${ry} 0 0 0 ${x + rx} ${y + ch}H${x + cw}Z`; break;
        case 'drop': d = `M${x + rx} ${y}H${x + cw}V${y + ch}H${x + rx}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`; break;
        case 'quarter': d = `M${x} ${y}H${x + cw}A${cw} ${ch} 0 0 1 ${x} ${y + ch}Z`; break;
        default: d = `M${x} ${y + ry}A${rx} ${ry} 0 1 0 ${x + cw} ${y + ry}A${rx} ${ry} 0 1 0 ${x} ${y + ry}Z`;
      }
      body += `<path d="${d}" fill="${col}"/>`;
    }
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/>${body}`);
  }

  // グリッドに吸い付く色の面（F08・F10）
  function colorField(o) {
    o = Object.assign({ w: 600, h: 600, cols: 6, rows: 8, seed: 5, blocks: 3, lines: true, tokens: null }, o);
    const t = T(o.tokens), R = rng(o.seed), cw = o.w / o.cols, ch = o.h / o.rows;
    let body = `<rect width="100%" height="100%" fill="${t.paper}"/>`;
    if (o.area) {
      // Pack whole modules from opposite corners. Round cumulative boundaries once.
      const n = o.cols * o.rows, a = o.area;
      const first = Math.round(a.primary*n), last = Math.round((a.primary+a.ink)*n);
      for (let i=0; i<n; i++) {
        const x = Math.floor(i/o.rows)*cw, y = (o.rows-1-i%o.rows)*ch;
        const fill = i<first ? t.primary : i<last ? t.ink :
          i>=n-Math.round(a.secondary*n) ? t.secondary : t.paper;
        body += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${fill}"/>`;
      }
    } else for (let i = 0; i < o.blocks; i++) {
      const sc = 1 + Math.floor(R() * (o.cols / 2)), sr = 1 + Math.floor(R() * (o.rows / 2.5));
      const c = Math.floor(R() * (o.cols - sc + 1)), r = Math.floor(R() * (o.rows - sr + 1));
      body += `<rect x="${f(c * cw)}" y="${f(r * ch)}" width="${f(sc * cw)}" height="${f(sr * ch)}" fill="${i === 0 ? t.primary : i === 1 ? t.ink : t.secondary}"/>`;
    }
    if (o.lines) body += moduleGridLines(o.w, o.h, o.cols, o.rows, t.primary, 0.55, 0);
    return svg(o.w, o.h, body);
  }

  // 有機的な形（ブロブ）。種で形が変わる（F03・F04）
  function blob(o) {
    o = Object.assign({ w: 600, h: 600, seed: 7, points: 7, irregular: 0.55, layers: 2, tokens: null }, o);
    const t = T(o.tokens), cx = o.w / 2, cy = o.h / 2, r = Math.min(o.w, o.h) * (o.radius ?? 0.36);
    let body = `<rect width="100%" height="100%" fill="${t.paper}"/>`;
    const cols = o.area ? [t.primary,t.secondary,t.ink] : [t.secondary, t.primary, t.glowA];
    for (let i = o.layers - 1; i >= 0; i--) {
      const d = smoothClosed(blobPoints(cx + i * r * 0.18, cy - i * r * 0.12, r * (1 - i * 0.18), o.points, o.irregular, o.seed + i * 31));
      body += `<path class="fk-blob" data-layer="${i}" d="${d}" fill="${cols[i % 3]}" ${i ? 'opacity="0.9"' : ''}/>`;
    }
    return svg(o.w, o.h, body);
  }

  // 斜線で塗った形（F04 の縞の円）
  function hatch(o) {
    o = Object.assign({ w: 600, h: 600, shape: 'circle', angle: -45, gap: 14, stroke: 5, tokens: null }, o);
    const t = T(o.tokens), id = uid('h'), cx = o.w / 2, cy = o.h / 2, r = Math.min(o.w, o.h) * 0.34;
    const clip = o.shape === 'square' ? `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}"/>` : `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
    let lines = '';
    const L = Math.hypot(o.w, o.h);
    for (let x = -L; x < L; x += o.gap) lines += `<line x1="${x}" y1="${-L}" x2="${x}" y2="${L}"/>`;
    const body = `<rect width="100%" height="100%" fill="${t.paper}"/><defs><clipPath id="${id}">${clip}</clipPath></defs>` +
      `<g clip-path="url(#${id})"><g stroke="${t.primary}" stroke-width="${o.stroke}" transform="translate(${cx} ${cy}) rotate(${o.angle})">${lines}</g></g>` +
      `<circle cx="${cx + r * 0.9}" cy="${cy + r * 0.95}" r="${r * 0.16}" fill="${t.primary}"/><circle cx="${cx - r * 1.05}" cy="${cy + r * 0.55}" r="${r * 0.08}" fill="${t.primary}"/>`;
    return svg(o.w, o.h, body);
  }

  // 記号：プラス・十字のトンボ・山形の矢印・照準の箱（F07・F08）
  function marks(o) {
    o = Object.assign({ w: 600, h: 300, tokens: null }, o);
    const t = T(o.tokens), u = o.h / 6;
    const plus = `<path d="M${u * 1.5} ${u * 1}h${u}v${u * 1.5}h${u * 1.5}v${u}h${-u * 1.5}v${u * 1.5}h${-u}v${-u * 1.5}h${-u * 1.5}v${-u}h${u * 1.5}z" fill="${t.ink}"/>`;
    const cx = o.w * 0.5, cy = o.h * 0.5;
    const crop = `<g stroke="${t.ink}" stroke-width="1.5"><line x1="${cx - u}" y1="${cy}" x2="${cx + u}" y2="${cy}"/><line x1="${cx}" y1="${cy - u}" x2="${cx}" y2="${cy + u}"/><circle cx="${cx}" cy="${cy}" r="${u * 0.45}" fill="none"/></g>`;
    let chev = '';
    for (let i = 0; i < 4; i++) {
      const x = o.w * 0.7 + i * u * 0.55;
      chev += `<path d="M${x} ${cy - u * 0.6}l${u * 0.45} ${u * 0.6}l${-u * 0.45} ${u * 0.6}" fill="none" stroke="${t.primary}" stroke-width="${u * 0.22}" opacity="${0.35 + i * 0.2}"/>`;
    }
    const bx = o.w * 0.92, box = `<g stroke="${t.primary}" stroke-width="1.5" fill="none"><rect x="${bx - u * 0.4}" y="${cy - u * 0.4}" width="${u * 0.8}" height="${u * 0.8}"/><line x1="${bx - u * 0.4}" y1="${cy - u * 0.4}" x2="${bx + u * 0.4}" y2="${cy + u * 0.4}"/><line x1="${bx + u * 0.4}" y1="${cy - u * 0.4}" x2="${bx - u * 0.4}" y2="${cy + u * 0.4}"/></g>`;
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/>${plus}${crop}${chev}${box}`);
  }

  // ---------- 2. 線（lines） ----------

  function moduleGridLines(w, h, cols, rows, color, sw, baseline) {
    let s = `<g stroke="${color}" stroke-width="${sw}" fill="none" shape-rendering="crispEdges">`;
    for (let c = 1; c < cols; c++) s += `<line x1="${f(c * w / cols)}" y1="0" x2="${f(c * w / cols)}" y2="${h}"/>`;
    for (let r = 1; r < rows; r++) s += `<line x1="0" y1="${f(r * h / rows)}" x2="${w}" y2="${f(r * h / rows)}"/>`;
    s += `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}"/></g>`;
    if (baseline) {
      s += `<g stroke="${color}" stroke-width="0.35" opacity="0.45" shape-rendering="crispEdges">`;
      for (let y = baseline; y < h; y += baseline) s += `<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`;
      s += '</g>';
    }
    return s;
  }
  // 見えるモジュールの線と行送りの罫（F10）。罫を飾りとして見せる
  function moduleGrid(o) {
    o = Object.assign({ w: 600, h: 840, cols: 4, rows: 5, baseline: 7, fill: [2, 3, 3, 4], tokens: null }, o);
    const t = T(o.tokens), cw = o.w / o.cols, ch = o.h / o.rows;
    let body = `<rect width="100%" height="100%" fill="${t.paper}"/>`;
    if (o.area) {
      const a = o.area;
      const width = Math.max(a.primary,Math.min(.5,1-a.secondary-a.ink));
      const h = o.h*a.primary/(width||1), y = (o.h-h)*.5;
      const strip = o.w*(a.ink+a.secondary);
      body += `<rect y="${y}" width="${o.w*width}" height="${h}" fill="${t.primary}"/>`;
      if (strip) {
        const side = Math.min(o.w*(1-width),strip*2);
        if (side) body += `<rect x="${o.w-side}" y="${o.h*a.secondary*o.w/side}" width="${side}" height="${o.h*a.ink*o.w/side}" fill="${t.ink}"/><rect x="${o.w-side}" width="${side}" height="${o.h*a.secondary*o.w/side}" fill="${t.secondary}"/>`;
      }
    } else if (o.fill) {
      const [c0, r0, c1, r1] = o.fill;
      body += `<path d="M0 ${r0 * ch}H${o.w}V${r1 * ch}H${c0 * cw}V${(r1 + 0.75) * ch}H0Z" fill="${t.primary}" opacity="0.92"/>`;
    }
    body += moduleGridLines(o.w, o.h, o.cols, o.rows, t.primary, 0.6, o.baseline);
    return svg(o.w, o.h, body);
  }

  // 点の行列（F07・F08）。fade で片側に向かって消える
  function dotMatrix(o) {
    o = Object.assign({ w: 600, h: 300, cols: 18, rows: 9, r: 2.2, fade: 'none', tokens: null, color: null }, o);
    const t = T(o.tokens), gx = o.w / o.cols, gy = o.h / o.rows;
    let dots = '';
    for (let y = 0; y < o.rows; y++) for (let x = 0; x < o.cols; x++) {
      let a = 1;
      if (o.fade === 'right') a = 1 - x / o.cols;
      if (o.fade === 'radial') a = Math.max(0, 1 - Math.hypot(x - o.cols / 2, y - o.rows / 2) / (o.cols / 2));
      if (a <= 0.02) continue;
      const rank = (x*o.rows+y+.5)/(o.cols*o.rows);
      const a0 = o.area, fill = !a0 ? '' : `fill="${rank<a0.primary/(1-a0.paper)?t.primary:rank<(a0.primary+a0.ink)/(1-a0.paper)?t.ink:t.secondary}" `;
      dots += `<circle ${fill}cx="${f(gx * (x + 0.5))}" cy="${f(gy * (y + 0.5))}" r="${o.r}" opacity="${f(a)}"/>`;
    }
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/><g fill="${o.color || t.ink}">${dots}</g>`);
  }

  // 角丸の枠だけのタイル方眼（F06 の背景）
  function tileOutline(o) {
    o = Object.assign({ w: 600, h: 360, size: 60, gap: 0, radius: 12, tokens: null }, o);
    const t = T(o.tokens);
    let s = '';
    for (let y = 0; y < o.h; y += o.size) for (let x = 0; x < o.w; x += o.size)
      s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${o.size - 1}" height="${o.size - 1}" rx="${o.radius}"/>`;
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/><g fill="none" stroke="${o.line || t.ink}" stroke-opacity="${o.line ? .8 : .12}">${s}</g>`);
  }

  // ---------- 3. 材質と光（material） ----------

  function glowDefs(id, t, cx, cy, rx, ry, blur) {
    return `<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>` +
      `<radialGradient id="${id}g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${t.glowB}"/><stop offset="0.55" stop-color="${t.glowA}"/><stop offset="1" stop-color="${t.glowA}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#fff" stop-opacity="0.25"/></linearGradient>`;
  }

  // すりガラスの角丸タイル＋奥の光（F01・F06）。lit で光るマスの形を決める
  function glassTiles(o) {
    o = Object.assign({ w: 600, h: 600, cols: 7, rows: 7, gap: 8, radius: 16, glow: [0.55, 0.78], spread: 0.62, lit: null, tokens: null }, o);
    const t = T(o.tokens), id = uid('g');
    const cw = (o.w - o.gap * (o.cols + 1)) / o.cols, ch = (o.h - o.gap * (o.rows + 1)) / o.rows;
    const gx = o.glow[0] * o.w, gy = o.glow[1] * o.h, rr = Math.max(o.w, o.h) * o.spread;
    let defs = glowDefs(id, t, gx, gy, rr, rr * 0.8, Math.min(o.w, o.h) * 0.06);
    let holes = '', tiles = '';
    const litSet = o.lit ? new Set(o.lit.map((p) => p.join(','))) : null;
    for (let r = 0; r < o.rows; r++) for (let c = 0; c < o.cols; c++) {
      const x = o.gap + c * (cw + o.gap), y = o.gap + r * (ch + o.gap);
      const R = o.radius;
      holes += `M${f(x + R)} ${f(y)}H${f(x + cw - R)}A${R} ${R} 0 0 1 ${f(x + cw)} ${f(y + R)}V${f(y + ch - R)}A${R} ${R} 0 0 1 ${f(x + cw - R)} ${f(y + ch)}H${f(x + R)}A${R} ${R} 0 0 1 ${f(x)} ${f(y + ch - R)}V${f(y + R)}A${R} ${R} 0 0 1 ${f(x + R)} ${f(y)}Z`;
      const dim = litSet ? (litSet.has(`${c},${r}`) ? 0 : 0.86) : 0;
      tiles += `<rect class="fk-tile" data-cx="${f(x + cw / 2)}" data-cy="${f(y + ch / 2)}" x="${f(x)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" rx="${R}" fill="${t.paper}" fill-opacity="${dim}"/>` +
        `<rect x="${f(x)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" rx="${R}" fill="url(#${id}s)" stroke="#fff" stroke-opacity="0.75" stroke-width="1.2"/>`;
    }
    // 光 → タイルの隙間を紙の色で埋める（隙間は白く、タイルの中だけ光が透ける）
    const body = `<defs>${defs}</defs><rect width="100%" height="100%" fill="${t.paper}"/>` +
      `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(rr)}" ry="${f(rr * 0.8)}" fill="url(#${id}g)" filter="url(#${id}b)"/>` +
      `<path d="M0 0H${o.w}V${o.h}H0Z${holes}" fill="${t.paper}" fill-opacity="0.82" fill-rule="evenodd"/>${tiles}`;
    return svg(o.w, o.h, body);
  }

  // ピクセルの形（F06：十字の形に光るマス）
  function pixelFigure(o) {
    o = Object.assign({ w: 600, h: 400, cols: 9, rows: 6, figure: 'plus', tokens: null }, o);
    const figs = {
      plus: [[5, 0], [4, 1], [5, 1], [6, 1], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [4, 3], [5, 3], [6, 3], [5, 4]],
      arrow: [[3, 1], [4, 2], [5, 3], [4, 4], [3, 5], [5, 1], [6, 2], [7, 3], [6, 4], [5, 5]],
      block: [[3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [5, 2], [6, 2], [4, 3], [5, 3], [6, 3]]
    };
    const lit = figs[o.figure] || figs.plus;
    const cx = lit.reduce((s, p) => s + p[0], 0) / lit.length, cy = lit.reduce((s, p) => s + p[1], 0) / lit.length;
    return glassTiles(Object.assign({}, o, { lit, glow: [(cx + 0.5) / o.cols, (cy + 0.5) / o.rows], spread: o.spread ?? 0.34, radius: 12, gap: 6 }));
  }

  // 縦縞ガラス（リーデッドガラス）。帯ごとに奥の景色を横に縮めて映す（F05）
  function reeded(o) {
    o = Object.assign({ w: 600, h: 400, stripes: 22, squeeze: 0.55, seed: 2, tokens: null }, o);
    const t = T(o.tokens), id = uid('r'), R = rng(o.seed), sw = o.w / o.stripes;
    let scene = `<rect width="${o.w}" height="${o.h}" fill="${t.secondary}"/>`;
    for (let i = 0; i < 5; i++) {
      const c = [t.glowA, t.glowB, t.paper, t.primary, t.glowB][i];
      scene += `<ellipse cx="${f(R() * o.w)}" cy="${f(R() * o.h)}" rx="${f(o.w * (0.18 + R() * 0.22))}" ry="${f(o.h * (0.25 + R() * 0.3))}" fill="${c}" opacity="${i === 2 ? 0.55 : 0.9}"/>`;
    }
    let defs = `<filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(o.w * 0.06)}"/></filter>` +
      `<g id="${id}sc" filter="url(#${id}b)">${scene}</g>` +
      `<linearGradient id="${id}e"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/><stop offset="0.12" stop-color="#fff" stop-opacity="0"/><stop offset="0.85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>`;
    let body = '';
    for (let i = 0; i < o.stripes; i++) {
      const x = i * sw, cx = x + sw / 2;
      defs += `<clipPath id="${id}c${i}"><rect x="${f(x)}" y="0" width="${f(sw + 0.5)}" height="${o.h}"/></clipPath>`;
      body += `<g clip-path="url(#${id}c${i})"><use href="#${id}sc" transform="translate(${f(cx)} 0) scale(${o.squeeze} 1) translate(${f(-cx)} 0)"/></g>` +
        `<rect x="${f(x)}" y="0" width="${f(sw)}" height="${o.h}" fill="url(#${id}e)"/>`;
    }
    return svg(o.w, o.h, `<defs>${defs}</defs>${body}`);
  }

  // 押し出したブロックと柔らかい影（F07）。地は斜めの境目で2色
  function extruded(o) {
    o = Object.assign({ w: 600, h: 600, cols: 6, rows: 6, seed: 9, density: 0.32, depth: 26, split: true, tokens: null }, o);
    const t = T(o.tokens), id = uid('e'), R = rng(o.seed), cw = o.w / o.cols, ch = o.h / o.rows;
    const dx = -0.55, dy = -0.75; // 上面がずれる向き（光は左上から）
    let ground = `<rect width="100%" height="100%" fill="${t.secondary === '#FFFFFF' ? '#F3F1EE' : t.paper}"/>`;
    if (o.split) ground += `<path d="M0 ${o.h * 0.62}L${o.w} ${o.h * 0.38}V${o.h}H0Z" fill="${t.primary}"/>`;
    ground += moduleGridLines(o.w, o.h, o.cols, o.rows, t.ink, 0.4, 0).replace('<g ', '<g opacity="0.18" ');
    let blocks = '';
    for (let r = 0; r < o.rows; r++) for (let c = 0; c < o.cols; c++) {
      if (R() > o.density) continue;
      const x = c * cw, y = r * ch, h = o.depth * (0.5 + R());
      const below = y + ch / 2 > o.h * 0.62 - (x + cw / 2) / o.w * o.h * 0.24;
      const top = o.split ? (below ? '#FFFFFF' : t.primary) : (R() < 0.5 ? t.primary : '#FFFFFF');
      blocks += `<g class="fk-block" data-cx="${f(x + cw / 2)}" data-cy="${f(y + ch / 2)}" data-h="${f(h)}">` +
        `<rect class="fk-shadow" x="${f(x + h * 0.2)}" y="${f(y + h * 0.35)}" width="${f(cw)}" height="${f(ch)}" fill="#000" opacity="0.28" filter="url(#${id}s)"/>` +
        `<g class="fk-lift" transform="translate(${f(dx * h)} ${f(dy * h)})">` +
        `<polygon points="${f(x + cw)},${f(y)} ${f(x + cw - dx * h)},${f(y - dy * h)} ${f(x + cw - dx * h)},${f(y + ch - dy * h)} ${f(x + cw)},${f(y + ch)}" fill="${top}" style="filter:brightness(0.82)"/>` +
        `<polygon points="${f(x)},${f(y + ch)} ${f(x + cw)},${f(y + ch)} ${f(x + cw - dx * h)},${f(y + ch - dy * h)} ${f(x - dx * h)},${f(y + ch - dy * h)}" fill="${top}" style="filter:brightness(0.7)"/>` +
        `<rect x="${f(x)}" y="${f(y)}" width="${f(cw)}" height="${f(ch)}" fill="${top}"/></g></g>`;
    }
    const defs = `<filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(o.depth * 0.45)}"/></filter>`;
    return svg(o.w, o.h, `<defs>${defs}</defs>${ground}${blocks}`);
  }

  // 半透明の面の重なり（F04：乗算で色が混ざる）
  function overlap(o) {
    o = Object.assign({ w: 600, h: 600, tokens: null }, o);
    const t = T(o.tokens), u = o.w / 10;
    const body = `<rect width="100%" height="100%" fill="${t.paper}"/>` +
      `<path d="${smoothClosed(blobPoints(o.w * 0.5, o.h * 0.62, o.w * (o.radius ?? 0.34), 7, 0.4, 11))}" fill="${t.primary}"/>` +
      `<g style="mix-blend-mode:multiply"><rect x="${u * 2}" y="${u * 1.4}" width="${u * 3.2}" height="${u * 4.6}" fill="${t.glowB}" opacity="0.45"/>` +
      `<rect x="${u * 4.4}" y="${u * 4.6}" width="${u * 3}" height="${u * 2.4}" fill="${t.glowB}" opacity="0.45"/></g>`;
    return svg(o.w, o.h, body);
  }

  // ---------- 4. 写真の扱い（photo） ----------

  // 2色刷りのフィルター：白黒にして、暗い所 dark → 明るい所 light に置き換える（F02・F03）
  function duotoneFilter(id, dark, light) {
    const a = hexToRgb(dark).map((v) => v / 255), b = hexToRgb(light).map((v) => v / 255);
    const tv = (i) => `${f(a[i])} ${f(b[i])}`;
    return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/>` +
      `<feComponentTransfer><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/><feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer></filter>`;
  }
  function photoOrSample(o, w, h) {
    return o.image ? `<image href="${esc(o.image)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : samplePhoto(w, h);
  }
  // 写真が無いときの見本（建物の外壁を思わせる縦の柱。実在の人物は使わない）
  function samplePhoto(w, h) {
    const id = uid('p');
    let cols = '';
    for (let i = 0; i < 9; i++) cols += `<rect x="${f(w * 0.08 + i * w * 0.1)}" y="${f(h * 0.12 + i * h * 0.03)}" width="${f(w * 0.045)}" height="${f(h * 0.8)}" fill="url(#${id}c)"/>`;
    return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d8d8"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>` +
      `<linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset="0.6" stop-color="#9a9a9a"/><stop offset="1" stop-color="#2a2a2a"/></linearGradient></defs>` +
      `<rect width="${w}" height="${h}" fill="url(#${id}s)"/><g transform="skewY(-8) translate(0 ${f(h * 0.08)})">${cols}</g>`;
  }
  function duotone(o) {
    o = Object.assign({ w: 600, h: 600, image: null, tokens: null }, o);
    const t = T(o.tokens), id = uid('d');
    return svg(o.w, o.h, `<defs>${duotoneFilter(id, o.dark || t.secondary, o.light || t.paper)}</defs><g filter="url(#${id})">${photoOrSample(o, o.w, o.h)}</g>`);
  }
  // 形の中だけ色を乗せる：写真は2色、ブロブの中だけ別の色（F03）
  function shapeMask(o) {
    o = Object.assign({ w: 600, h: 600, image: null, seed: 4, tokens: null }, o);
    const t = T(o.tokens), id = uid('m');
    const d = smoothClosed(blobPoints(o.w * 0.52, o.h * 0.55, o.w * (o.radius ?? 0.3), 6, 0.6, o.seed));
    return svg(o.w, o.h, `<defs>${duotoneFilter(id + 'f', t.secondary, t.paper)}<clipPath id="${id}c"><path d="${d}"/></clipPath></defs>` +
      `<g filter="url(#${id}f)">${photoOrSample(o, o.w, o.h)}</g>` +
      `<g clip-path="url(#${id}c)"><rect width="100%" height="100%" fill="${t.glowA}" style="mix-blend-mode:multiply"/></g>` +
      `<circle cx="${o.w * 0.8}" cy="${o.h * 0.22}" r="${o.w * 0.1}" fill="${t.glowA}"/>`);
  }
  // 文字と人物（形）の前後の差し込み：奥の文字 → 形 → 手前の文字（下半分だけ）（F02）
  function typeInterleave(o) {
    o = Object.assign({ w: 600, h: 800, text: ['SAI', 'SON', '17'], image: null, tokens: null }, o);
    const t = T(o.tokens), id = uid('i'), fs = o.h * (o.fontRatio ?? .24);
    const lines = o.text.map((s, i) => `<text x="${o.w * 0.04}" y="${fs * (i + 1) * 0.96}" font-size="${fs}" font-weight="700" font-family="Inter, Helvetica Neue, Arial, sans-serif" letter-spacing="${-fs * 0.02}">${esc(s)}</text>`).join('');
    const fig = `M${o.w * 0.3} ${o.h}C${o.w * 0.3} ${o.h * 0.62} ${o.w * 0.36} ${o.h * 0.5} ${o.w * 0.5} ${o.h * 0.46}C${o.w * 0.42} ${o.h * 0.38} ${o.w * 0.42} ${o.h * 0.2} ${o.w * 0.55} ${o.h * 0.18}C${o.w * 0.7} ${o.h * 0.17} ${o.w * 0.72} ${o.h * 0.38} ${o.w * 0.62} ${o.h * 0.46}C${o.w * 0.78} ${o.h * 0.5} ${o.w * 0.84} ${o.h * 0.62} ${o.w * 0.86} ${o.h}Z`;
    return svg(o.w, o.h, `<defs>${duotoneFilter(id + 'f', t.secondary, t.paper)}<clipPath id="${id}c"><path d="${fig}"/></clipPath><clipPath id="${id}h"><rect y="${o.h * 0.5}" width="${o.w}" height="${o.h * 0.5}"/></clipPath></defs>` +
      `<rect width="100%" height="100%" fill="${t.paper}"/><g fill="${t.primary}">${lines}</g>` +
      `<g clip-path="url(#${id}c)"><g filter="url(#${id}f)">${photoOrSample(o, o.w, o.h)}</g></g>` +
      `<g fill="${t.primary}" clip-path="url(#${id}h)">${lines}</g>`);
  }

  // ---------- 5. 形としての文字（type） ----------

  // 紙面からはみ出す大きな字（F09・F05）。textLength で幅に合わせる
  function giantType(o) {
    o = Object.assign({ w: 600, h: 300, text: 'Swiss', crop: 0.12, weight: 400, tokens: null }, o);
    const t = T(o.tokens), fs = o.h * 1.05;
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/><text x="${o.w * 0.02}" y="${o.h * (1 + o.crop) - o.h * 0.08}" font-size="${fs}" font-weight="${o.weight}" font-family="Inter, Helvetica Neue, Arial, sans-serif" textLength="${o.w * 0.96}" lengthAdjust="spacingAndGlyphs" fill="${t.primary}">${esc(o.text)}</text>`);
  }
  // 縁に沿って縦に置く小さな字（F03・F04）
  function edgeText(o) {
    o = Object.assign({ w: 600, h: 600, left: 'WWW.EXAMPLE.COM', right: 'WWW.EXAMPLE.COM', top: 'INSTAGRAM', corner: '01', tokens: null }, o);
    const t = T(o.tokens), s = o.w * (o.fontRatio ?? .026), fam = 'font-family="Inter, Helvetica Neue, Arial, sans-serif" font-weight="700"';
    return svg(o.w, o.h, `<rect width="100%" height="100%" fill="${t.paper}"/><g fill="${t.ink}" font-size="${s}" ${fam} letter-spacing="${s * 0.12}">` +
      `<text transform="translate(${s * 1.6} ${o.h / 2}) rotate(-90)" text-anchor="middle">${esc(o.left)}</text>` +
      `<text transform="translate(${o.w - s * 1.6} ${o.h / 2}) rotate(90)" text-anchor="middle">${esc(o.right)}</text>` +
      `<text x="${s}" y="${s * 1.8}">${esc(o.top)}</text><text x="${o.w - s}" y="${o.h - s}" text-anchor="end" font-size="${s * 1.6}">${esc(o.corner)}</text></g>`);
  }

  // ---------- 登録（名前・層・参照・つながり）----------
  // refs = このライブラリの参照画像（references.json の F01〜F10）
  // poster = Poster Kit の型 / fm = FORM / MOTION Library の部品 / codrops = 動きや作りの元になる記事
  const CD = 'https://tympanus.net/codrops/';
  const FORMS = [
    { id: 'arc-module', name: '半円のモジュール', layer: 'geometry', classic: true, refs: ['F09'], render: arcModule, poster: 'swiss-arcs', fm: 'arc', motion: 'morph', codrops: [CD + '2017/09/19/organic-shape-morph-ideas'] },
    { id: 'color-field', name: 'グリッドに吸い付く色の面', layer: 'geometry', classic: true, refs: ['F08', 'F10'], render: colorField, poster: 'swiss-grid', fm: 'blocks', motion: null, codrops: [] },
    { id: 'blob', name: '有機的な形（ブロブ）', layer: 'geometry', classic: false, refs: ['F03', 'F04'], render: blob, poster: 'collage', fm: 'morph', motion: 'morph', codrops: [CD + '2017/06/28/organic-shape-animations-with-svg-clippath/', CD + '2017/05/23/on-scroll-morphing-background-shapes/'] },
    { id: 'hatch', name: '斜線で塗った形', layer: 'geometry', classic: true, refs: ['F04'], render: hatch, poster: null, fm: 'hatch', motion: null, codrops: [] },
    { id: 'marks', name: '記号（プラス・トンボ・山形・照準）', layer: 'geometry', classic: true, refs: ['F07', 'F08'], render: marks, poster: 'swiss-photo', fm: null, motion: null, codrops: [] },
    { id: 'module-grid', name: '見えるモジュールの線と罫', layer: 'line', classic: true, refs: ['F10'], render: moduleGrid, poster: 'swiss-grid', fm: 'lines', motion: null, codrops: [] },
    { id: 'dot-matrix', name: '点の行列', layer: 'line', classic: true, refs: ['F07', 'F08'], render: dotMatrix, poster: 'swiss-photo', fm: null, motion: null, codrops: [CD + '2024/10/31/how-to-code-a-subtle-shader-background-effect-with-react-three-fiber/'] },
    { id: 'tile-outline', name: '枠だけのタイル方眼', layer: 'line', classic: false, refs: ['F06'], render: tileOutline, poster: null, fm: 'tiles', motion: null, codrops: [] },
    { id: 'glass-tiles', name: 'すりガラスのタイルと奥の光', layer: 'material', classic: false, refs: ['F01', 'F06'], render: glassTiles, poster: 'glass', fm: 'tiles', motion: 'wave', codrops: [CD + '2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/', CD + '2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/'] },
    { id: 'pixel-figure', name: '光るマスで描く形', layer: 'material', classic: false, refs: ['F06'], render: pixelFigure, poster: 'glass', fm: 'tiles', motion: 'wave', codrops: [CD + '2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/'] },
    { id: 'reeded', name: '縦縞ガラス（リーデッド）', layer: 'material', classic: false, refs: ['F05'], render: reeded, poster: 'reeded', fm: null, motion: null, codrops: [CD + '2025/10/25/dissecting-a-wavy-shader-sine-refraction-and-serendipity/'] },
    { id: 'extruded', name: '押し出したブロックと柔らかい影', layer: 'material', classic: false, refs: ['F07'], render: extruded, poster: 'tiles', fm: 'wave', motion: 'wave', codrops: [CD + '2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/', CD + '2025/11/10/crafting-generative-css-worlds/', CD + '2016/05/25/isometric-and-3d-grids/'] },
    { id: 'overlap', name: '半透明の面の重なり', layer: 'material', classic: false, refs: ['F04'], render: overlap, poster: 'collage', fm: 'blocks', motion: null, codrops: [] },
    { id: 'duotone', name: '2色刷りの写真', layer: 'photo', classic: true, refs: ['F02', 'F03'], render: duotone, poster: 'duotone', fm: null, motion: null, codrops: [CD + '?p=95318'] },
    { id: 'shape-mask', name: '形の中だけ色を乗せた写真', layer: 'photo', classic: false, refs: ['F03'], render: shapeMask, poster: 'collage', fm: null, motion: 'morph', codrops: [CD + '2017/06/28/organic-shape-animations-with-svg-clippath/'] },
    { id: 'type-interleave', name: '文字と形の前後の差し込み', layer: 'photo', classic: false, refs: ['F02'], render: typeInterleave, poster: 'duotone', fm: 'crop', motion: null, codrops: [CD + '2026/11/10/kinetic-typography-gsap/'] },
    { id: 'giant-type', name: 'はみ出す大きな字', layer: 'type', classic: true, refs: ['F09', 'F05', 'F02'], render: giantType, poster: 'swiss-arcs', fm: 'crop', motion: null, codrops: [CD + '2026/11/10/kinetic-typography-gsap/'] },
    { id: 'edge-text', name: '縁に沿った縦の字', layer: 'type', classic: true, refs: ['F03', 'F04'], render: edgeText, poster: null, fm: null, motion: null, codrops: [CD + '2025/02/03/building-an-on-scroll-3d-circle-text-animation-with-three-js-and-shaders/'] }
  ];

  // 参照画像の分析（縮小版は design-systems/visual-design/favorite-forms/references/）
  const REFS = [
    { id: 'F01', title: 'Modern Branding（ブランドのテンプレート）', credit: '不明（テンプレート。画像内の名前は仮の文字）', source: null, forms: ['glass-tiles', 'giant-type'], notes: '白い地に角丸タイルの方眼。下中央から紫→青の光がにじみ、タイルの中だけ色が透けて、隙間は白く残る。右上の縦のタブも同じグラデーション。白いピル型のラベルを縦に3つ。' },
    { id: 'F02', title: 'Centre du Théâtre d’Aujourd’hui — Saison 17/18', credit: 'Gauthier（デザイン）・Christian Blais（写真）', source: 'https://theadcc.ca/?p=160366', forms: ['type-interleave', 'duotone', 'giant-type', 'color-field'], notes: '人物を青の2色刷りで切り抜き、赤橙の巨大な文字を人物の奥と手前に通す。右下と左上に青の正方形の情報ブロック。色は2色だけ。' },
    { id: 'F03', title: 'ZEKA DESIGN — Music 01', credit: 'ZEKA Design（画像内の表記：zekagraphic.com・@zeka_design。未確認）', source: null, forms: ['blob', 'shape-mask', 'duotone', 'edge-text'], notes: '紫のブロブを2〜3枚重ね、人物は紫の2色刷り。黄色の円と、ブロブの形の中だけ黄色が乗った服。左右の縁に縦の URL、四隅にラベルと番号。' },
    { id: 'F04', title: 'ZEKA DESIGN — Color 04', credit: 'ZEKA Design（画像内の表記：zekagraphic.com・@zeka_design。未確認）', source: null, forms: ['blob', 'hatch', 'overlap', 'edge-text'], notes: '白黒の人物の後ろに赤のブロブ。水色の半透明の長方形が人物に重なり、乗算で色が混ざる。赤の縞の円と小さな赤い円。' },
    { id: 'F05', title: 'Refine Your Daily Pulse（Web のヒーロー）', credit: '不明', source: null, forms: ['reeded', 'giant-type'], notes: '青と紫のにじんだ色の上に縦縞ガラス。細い大文字のグロテスクを左上に大きく、下に角丸のナビ。' },
    { id: 'F06', title: 'Senses — HR の LP', credit: '不明', source: null, forms: ['tile-outline', 'pixel-figure', 'glass-tiles'], notes: '背景いっぱいに枠だけの角丸タイル。右側の一部のマスだけが紫→青に光り、十字のような形を作る。光は中心ほど濃い。' },
    { id: 'F07', title: 'KEY CHAIN — Visual recognition system', credit: '不明（画像内に GUANGZHOU・TIANHE・COMPASS の文字）', source: null, forms: ['extruded', 'dot-matrix', 'marks', 'module-grid'], notes: '方眼の上でブロックが押し出され、左上からの光で柔らかい影が落ちる。地は斜めの境目でオレンジと白。点の行列・山形の矢印・照準の箱・細い罫。' },
    { id: 'F08', title: 'Swiss grid — Zürich', credit: '不明', source: null, forms: ['color-field', 'giant-type', 'marks', 'dot-matrix', 'duotone'], notes: '太く詰めたグロテスクの2行、右に赤い面、中央に白黒の建物写真。太いプラスと点の行列、下に罫で区切った3段の情報。' },
    { id: 'F09', title: 'Swiss Design — Simplicity', credit: '不明', source: null, forms: ['arc-module', 'giant-type'], notes: '半円・D 形・しずく形を2行のモジュールで並べる。下に画面幅いっぱいの細い大きな字。色は朱1色と生成り。' },
    { id: 'F10', title: 'typografie schweizer — a3 poster grid system', credit: 'Stephen Kelman（stephenkelman.co.uk）', source: 'https://www.behance.net/stephenkelman', forms: ['module-grid', 'color-field'], notes: '赤い細線でモジュールの枠と行送りの罫を見せ、それ自体を飾りにする。赤い面がモジュールの数マスを埋める。小文字の大きな字。' }
  ];

  // ---------- 動き ----------
  const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // wave：Codrops「Wave Propagation Cube Grid」の式を 2D に移したもの。
  // ポインターの軌跡の各点から広がる波面（速さ × 経過時間）との距離に、ガウスの山を掛ける。
  // 重なった波は足さずに重み付き平均（荒れない）。動かないときは3秒後から自動で点を足す（スマホ向け）。
  function animateWave(el, opt) {
    opt = Object.assign({ speed: 260, width: 70, fade: 0.9, freq: 0.02, max: 64 }, opt);
    const items = [...el.querySelectorAll('.fk-tile, .fk-block')];
    if (!items.length) return () => {};
    const box = el.viewBox.baseVal, trail = [];
    let last = null, idle = 0, raf = 0, prev = performance.now();
    const toLocal = (e) => {
      const r = el.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * box.width, (e.clientY - r.top) / r.height * box.height];
    };
    const add = (p) => {
      const dd = last ? Math.hypot(p[0] - last[0], p[1] - last[1]) : 0;
      if (last && dd < 12) return;
      trail.push({ x: p[0], y: p[1], age: 0, d: Math.min(1, (dd || 30) / 40) });
      if (trail.length > opt.max) trail.shift();
      last = p; idle = 0;
    };
    const onMove = (e) => add(toLocal(e));
    el.addEventListener('pointermove', onMove);
    function frame(now) {
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now; idle += dt;
      if (idle > 3) { add([Math.random() * box.width, Math.random() * box.height]); idle = 2.2; }
      for (let i = trail.length - 1; i >= 0; i--) { trail[i].age += dt; if (trail[i].age > opt.fade * 4) trail.splice(i, 1); }
      for (const it of items) {
        const x = +it.dataset.cx, y = +it.dataset.cy;
        let hgt = 0, tw = 0;
        for (const p of trail) {
          const dist = Math.hypot(x - p.x, y - p.y), rel = dist - opt.speed * p.age;
          const w = Math.exp(-p.age / opt.fade) * Math.exp(-(rel * rel) / (opt.width * opt.width)) / (1 + dist * 0.004) * p.d;
          hgt += w * Math.cos(opt.freq * rel); tw += w;
        }
        hgt /= Math.max(tw, 1);
        if (it.classList.contains('fk-tile')) {
          it.style.fillOpacity = String(Math.max(0, (+it.getAttribute('fill-opacity')) - hgt * 1.2));
        } else {
          const h = +it.dataset.h * (1 + hgt * 1.6);
          it.querySelector('.fk-lift').setAttribute('transform', `translate(${f(-0.55 * (h - +it.dataset.h))} ${f(-0.75 * (h - +it.dataset.h))})`);
          it.querySelector('.fk-shadow').setAttribute('opacity', f(0.28 + hgt * 0.25));
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', onMove); };
  }

  // morph：同じ点の数の2つの形の間を行き来する（Codrops「Organic Shape Morph」の考え方。点の数をそろえるのが条件）
  function animateMorph(el, opt) {
    opt = Object.assign({ period: 6 }, opt);
    const paths = [...el.querySelectorAll('.fk-blob')];
    if (!paths.length) return () => {};
    const box = el.viewBox.baseVal, r = Math.min(box.width, box.height) * 0.36;
    const sets = paths.map((p, i) => [blobPoints(box.width / 2 + i * r * 0.18, box.height / 2 - i * r * 0.12, r * (1 - i * 0.18), 7, 0.55, 100 + i), blobPoints(box.width / 2 + i * r * 0.18, box.height / 2 - i * r * 0.12, r * (1 - i * 0.18), 7, 0.55, 200 + i)]);
    let raf = 0;
    const t0 = performance.now();
    function frame(now) {
      const k = (1 - Math.cos(((now - t0) / 1000) / opt.period * Math.PI * 2)) / 2;
      paths.forEach((p, i) => {
        const [a, b] = sets[i];
        p.setAttribute('d', smoothClosed(a.map((q, j) => [q[0] + (b[j][0] - q[0]) * k, q[1] + (b[j][1] - q[1]) * k])));
      });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  function animate(el, kind, opt) {
    if (!el || reduced()) return () => {};
    if (kind === 'wave') return animateWave(el, opt);
    if (kind === 'morph') return animateMorph(el, opt);
    return () => {};
  }

  function render(id, opts) {
    const def = FORMS.find((x) => x.id === id);
    if (!def) throw new Error(`FormKit: 無い形 ${id}`);
    if (!opts?.area) return def.render(opts || {});
    const a = opts.area, t = T(opts.tokens);
    // Color Kit supplies mapped roles, still in fractions. Keep original defaults for other clients.
    const amount = Math.min(.65, Math.max(0, a.primary * (opts.step || 1)));
    const radius = Math.sqrt(amount / Math.PI);
    const options = {
      'arc-module': {gap:Math.max(4,65-amount*60), empty:.15},
      'color-field': {cols:10,rows:10,lines:false},
      blob: {radius:Math.min(.41,Math.max(.14,radius))},
      hatch: {stroke:Math.min(11, Math.max(1,14*amount/(Math.PI*.34**2)))},
      marks: {weight:1+amount*2},
      'module-grid': {baseline:0},
      'dot-matrix': {r:Math.min(16,Math.max(1,Math.sqrt(600*300*(1-a.paper)*(opts.step||1)/(162*Math.PI)))),color:t.primary},
      'tile-outline': {size:Math.max(32,80-100*amount),line:t.primary},
      'glass-tiles': {spread:.38+amount},
      'pixel-figure': {spread:.22+amount*.7},
      reeded: {stripes:Math.round(14+36*amount),squeeze:.4+amount*.6},
      extruded: {split:false,density:.3+amount,depth:8+amount*30},
      overlap: {radius:Math.min(.4,Math.max(.16,radius))},
      duotone: {dark:t.primary,scale:.52+.62*amount},
      'shape-mask': {radius:.2+amount*.3},
      'type-interleave': {fontRatio:.2+amount*.09},
      'giant-type': {weight:amount>.24?800:500,crop:Math.min(.12,amount*.25)},
      'edge-text': {fontRatio:.023+amount*.032}
    };
    const svg = def.render({...opts,...options[id]});
    if (id==='marks') return svg.replace(/stroke-width="([\d.]+)"/g, (_,w)=>`stroke-width="${w*options.marks.weight}"`);
    if (['duotone','shape-mask','reeded','glass-tiles','pixel-figure'].includes(id)) {
      const z = id==='duotone' ? options.duotone.scale : Math.min(1,.55+amount);
      const [,w,h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      return svg.replace(/^(<svg[^>]+>)(.*)<\/svg>$/s, `$1<rect width="${w}" height="${h}" fill="${t.paper}"/><g transform="translate(${w*(1-z)/2} ${h*(1-z)/2}) scale(${z})">$2</g></svg>`);
    }
    return svg;
  }

  const API = { version: '0.2.0', PRESETS, FORMS, REFS, render, animate, duotoneFilter, smoothClosed, blobPoints, rng,
    arcModule, colorField, blob, hatch, marks, moduleGrid, dotMatrix, tileOutline, glassTiles, pixelFigure, reeded, extruded, overlap, duotone, shapeMask, typeInterleave, giantType, edgeText };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.FormKit = API;
})(typeof window !== 'undefined' ? window : globalThis);
