/* Swiss Form Kit v1.1.0 — スイスデザイン SVG 図形・文字レイアウトコレクション（全24種・10配色）
 * おジェ（Antigravity）・2026-12-18
 * 依存ゼロ。すべての部品は純粋な SVG 文字列を返す。
 * - Part A (01–12): 純粋幾何・構造図形（文字なし・背景/ヒーロー/グラフィック素材）
 * - Part B (13–24): 文字×図形レイアウト構図（タイトル・番号・キャプション編集可能）
 * 正本はこの1本。AI 用 spec.json は tools/export-spec.mjs でここから自動生成する。
 */
(function (root) {
  'use strict';

  // ---------- カラープリセット（10種） ----------
  const PRESETS = {
    'zurich-red': {
      name: 'Zürich Red',
      paper: '#F4F2EC',
      ink: '#111111',
      primary: '#D92B2B',
      secondary: '#1C3D8C',
      accent: '#E6A817',
      mute: '#6E6C66',
      hair: '#D4D0C7',
    },
    'international-mono': {
      name: 'International Mono',
      paper: '#F7F6F2',
      ink: '#0E0E0E',
      primary: '#E53924',
      secondary: '#2B2B2B',
      accent: '#E53924',
      mute: '#6A6A6A',
      hair: '#D8D6D0',
    },
    'tonhalle-blue': {
      name: 'Tonhalle Blue',
      paper: '#F2EFE9',
      ink: '#0F1A2E',
      primary: '#0B5698',
      secondary: '#D8432E',
      accent: '#5C90C4',
      mute: '#5D6B7D',
      hair: '#D2D5DC',
    },
    'basel-ochre': {
      name: 'Basel Ochre',
      paper: '#F0C22B',
      ink: '#101010',
      primary: '#101010',
      secondary: '#D63324',
      accent: '#FAF7EE',
      mute: '#4A3E12',
      hair: '#C79F1E',
    },
    'riso-federal': {
      name: 'Riso Federal (Noe)',
      paper: '#F4F1EA',
      ink: '#23365E',
      primary: '#F15060',
      secondary: '#3D5588',
      accent: '#6FA3DC',
      mute: '#68738A',
      hair: '#D3D0C8',
    },
    'bauhaus-triad': {
      name: 'Bauhaus Triad',
      paper: '#EFECE4',
      ink: '#161616',
      primary: '#D72B30',
      secondary: '#1F4E9A',
      accent: '#E8B524',
      mute: '#5E5B54',
      hair: '#CFCBC1',
    },
    'nocturne-swiss': {
      name: 'Nocturne Swiss',
      paper: '#101114',
      ink: '#F2F1EC',
      primary: '#FF4D2E',
      secondary: '#4B7BFF',
      accent: '#F2C94C',
      mute: '#9296A0',
      hair: '#2A2D34',
    },
    'emerald-signal': {
      name: 'Emerald Signal',
      paper: '#F3F1EA',
      ink: '#0B3D32',
      primary: '#FF5B2E',
      secondary: '#146652',
      accent: '#7BB8A6',
      mute: '#566E67',
      hair: '#CFD6D2',
    },
    'cobalt-sphere': {
      name: 'Cobalt Sphere',
      paper: '#F1F2F6',
      ink: '#0F172A',
      primary: '#1E40FF',
      secondary: '#111827',
      accent: '#60A5FA',
      mute: '#5B6478',
      hair: '#D4D8E3',
    },
    'volcanic-acid': {
      name: 'Volcanic Acid',
      paper: '#F2F3EE',
      ink: '#141518',
      primary: '#FB5607',
      secondary: '#7D38EB',
      accent: '#C8F900',
      mute: '#62656E',
      hair: '#D2D4CC',
    },
  };

  // ---------- 共通ユーティリティ ----------
  const FONT_SANS = "'Inter Tight', 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
  const FONT_MONO = "'JetBrains Mono', 'SFMono-Regular', ui-monospace, Menlo, monospace";

  const T = (tok) => Object.assign({}, PRESETS['zurich-red'], tok || {});
  const f = (n) => Math.round(n * 100) / 100;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let CUR = null; // render 中の配色（txt の既定の文字色に使う）
  let uidCounter = 0;
  const uid = (prefix) => `${prefix || 'sf'}${(++uidCounter).toString(36)}`;

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexToRgb(hex) {
    const h = String(hex || '#111111').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [17, 17, 17];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function lum(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const l1 = lum(a);
    const l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // 配色の中だけで文字色を選ぶ：地の色に対して、紙と墨のうち明暗差の大きいほう（配色の外の白・黒は使わない）
  function onT(t, bg) {
    return contrast(bg, t.paper) >= contrast(bg, t.ink) ? t.paper : t.ink;
  }

  // 形の大きさのつまみ（0.6〜1.4。1 が元の大きさ）。配色のバランス合わせ（balance.js）が使う
  function areaOf(o) {
    const a = Number(o && o.area);
    return Number.isFinite(a) && a > 0 ? clamp(a, 0.6, 1.4) : 1;
  }

  function onColor(bg, light, dark) {
    const lt = light || '#F7F6F2';
    const dk = dark || '#111111';
    return contrast(bg, lt) >= contrast(bg, dk) ? lt : dk;
  }

  function mixHex(a, b, ratio) {
    const A = hexToRgb(a);
    const B = hexToRgb(b);
    const k = clamp(ratio, 0, 1);
    const out = A.map((v, i) => Math.round(v + (B[i] - v) * k));
    return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function polar(cx, cy, r, deg) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function annularSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
    const sweep = endDeg - startDeg;
    const large = Math.abs(sweep) > 180 ? 1 : 0;
    const [x1, y1] = polar(cx, cy, rOuter, startDeg);
    const [x2, y2] = polar(cx, cy, rOuter, endDeg);
    const [x3, y3] = polar(cx, cy, rInner, endDeg);
    const [x4, y4] = polar(cx, cy, rInner, startDeg);
    return (
      `M${f(x1)} ${f(y1)}` +
      `A${f(rOuter)} ${f(rOuter)} 0 ${large} 1 ${f(x2)} ${f(y2)}` +
      `L${f(x3)} ${f(y3)}` +
      `A${f(rInner)} ${f(rInner)} 0 ${large} 0 ${f(x4)} ${f(y4)}Z`
    );
  }

  function arcStrokePath(cx, cy, r, startDeg, endDeg) {
    const sweep = endDeg - startDeg;
    const large = Math.abs(sweep) > 180 ? 1 : 0;
    const [x1, y1] = polar(cx, cy, r, startDeg);
    const [x2, y2] = polar(cx, cy, r, endDeg);
    return `M${f(x1)} ${f(y1)}A${f(r)} ${f(r)} 0 ${large} 1 ${f(x2)} ${f(y2)}`;
  }

  function gridOverlaySvg(w, h, color, cols, rows) {
    const c = cols || 6;
    const r = rows || 8;
    const m = Math.min(w, h) * 0.05;
    const iw = w - m * 2;
    const ih = h - m * 2;
    let s = `<g class="sf-grid-overlay" stroke="${color}" stroke-width="0.6" stroke-opacity="0.32" fill="none" pointer-events="none">`;
    s += `<rect x="${f(m)}" y="${f(m)}" width="${f(iw)}" height="${f(ih)}" stroke-dasharray="3 3"/>`;
    for (let i = 1; i < c; i++) {
      const x = m + (iw * i) / c;
      s += `<line x1="${f(x)}" y1="${f(m)}" x2="${f(x)}" y2="${f(h - m)}"/>`;
    }
    for (let j = 1; j < r; j++) {
      const y = m + (ih * j) / r;
      s += `<line x1="${f(m)}" y1="${f(y)}" x2="${f(w - m)}" y2="${f(y)}"/>`;
    }
    s += '</g>';
    return s;
  }

  function wrapSvg(w, h, body, opts) {
    const t = T(opts && opts.tokens);
    const overlay = opts && opts.gridOverlay ? gridOverlaySvg(w, h, t.primary, 6, 8) : '';
    const aria = opts && opts.ariaLabel ? `role="img" aria-label="${esc(opts.ariaLabel)}"` : 'aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${aria} focusable="false">${body}${overlay}</svg>`;
  }

  function txt(x, y, content, size, opt) {
    const o = opt || {};
    const fam = o.mono ? FONT_MONO : FONT_SANS;
    const wt = o.wt || 700;
    const ls = o.ls != null ? ` letter-spacing="${f(o.ls * size)}"` : '';
    const anchor = o.anchor ? ` text-anchor="${o.anchor}"` : '';
    const op = o.opacity != null ? ` opacity="${f(o.opacity)}"` : '';
    const tr = o.transform ? ` transform="${o.transform}"` : '';
    return `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${f(size)}" font-weight="${wt}" fill="${o.fill || (CUR ? CUR.ink : PRESETS['zurich-red'].ink)}"${ls}${anchor}${op}${tr}>${esc(content)}</text>`;
  }

  function fitFont(str, maxW, maxSize, charRatio) {
    const len = Math.max(1, String(str || '').length);
    return Math.min(maxSize, maxW / (len * (charRatio || 0.56)));
  }

  // =========================================================================
  // PART A: 純粋スイス幾何・構造図形（01–10）
  // =========================================================================

  // 01. 等比同心円弧 — Beethoven Ratio 1:2:4:8:16
  function beethovenArcs(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('bv');
    const variant = Math.floor(R() * 4);
    const cx = o.w * (variant % 2 === 0 ? 0.28 : 0.72);
    const cy = o.h * (variant < 2 ? 0.68 : 0.36);
    const unit = Math.min(o.w, o.h) * 0.017 * areaOf(o);

    // 1 : 2 : 4 : 8 : 16 の厳格な幾何級数（帯幅と間隔）
    const bands = [
      { r0: 4.5, w: 1.0, a0: 15, a1: 135, col: t.ink },
      { r0: 6.5, w: 2.0, a0: 33.75, a1: 191.25, col: t.ink },
      { r0: 10.5, w: 4.0, a0: 11.25, a1: 213.75, col: t.primary },
      { r0: 17.5, w: 8.0, a0: 0, a1: 236.25, col: t.ink },
      { r0: 29.0, w: 15.0, a0: -11.25, a1: 202.5, col: t.ink },
      { r0: 49.0, w: 26.0, a0: -22.5, a1: 123.75, col: t.primary },
    ];
    const rotOffset = (o.seed - 1) * 22.5 + (variant % 2 === 1 ? 165 : 0);

    let arcs = '';
    for (const b of bands) {
      const a0 = b.a0 + rotOffset;
      const a1 = b.a1 + rotOffset;
      arcs += `<path d="${annularSectorPath(cx, cy, b.r0 * unit, (b.r0 + b.w) * unit, a0, a1)}" fill="${b.col}"/>`;
    }

    // 極細の11.25°基準線（ほんのり構造を感じさせる）
    let guides = `<g stroke="${t.hair}" stroke-width="0.7">`;
    for (let k = 0; k < 16; k++) {
      const ang = k * 22.5;
      const [x2, y2] = polar(cx, cy, Math.hypot(o.w, o.h), ang);
      guides += `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    }
    guides += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(unit * 2.2)}" fill="${t.primary}" stroke="none"/>`;
    guides += '</g>';

    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}c)">${guides}${arcs}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 02. 斜交ダイナミック・バー — 45° Musica Viva Progression
  function musicaVivaBars(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('mv');
    const angle = R() > 0.5 ? 45 : -45;
    const palette = [t.ink, t.primary, t.secondary, t.accent];

    // 数学的ステップで太さ・長さが階段状に変わる斜交バー
    const tracks = [
      { y: -230, h: 52, x0: -520, segs: [[310, 0], [115, 1], [190, 0]] },
      { y: -158, h: 30, x0: -490, segs: [[260, 2], [170, 3], [210, 1]] },
      { y: -108, h: 64, x0: -540, segs: [[430, 0], [150, 2], [120, 0]] },
      { y: -24, h: 24, x0: -460, segs: [[290, 3], [190, 1], [175, 0]] },
      { y: 20, h: 48, x0: -520, segs: [[390, 0], [140, 1]] },
      { y: 88, h: 34, x0: -470, segs: [[240, 2], [160, 0]] },
      { y: 142, h: 56, x0: -520, segs: [[340, 0]] },
    ];

    const shiftX = (R() - 0.5) * 60;
    const shiftY = (R() - 0.5) * 60;
    let bars = '';
    for (let i = 0; i < tracks.length; i++) {
      const tr = tracks[i];
      let cur = tr.x0 + ((o.seed * 19 * (i + 1)) % 75);
      for (const [len, ci] of tr.segs) {
        const col = palette[(ci + (o.seed - 1)) % palette.length];
        bars += `<rect x="${f(cur)}" y="${f(tr.y)}" width="${f(len)}" height="${f(tr.h * areaOf(o))}" fill="${col}"/>`;
        cur += len;
      }
    }

    const cx = o.w * (angle > 0 ? 0.56 : 0.44) + shiftX;
    const cy = o.h * 0.28 + shiftY;
    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}c)"><g transform="translate(${f(cx)} ${f(cy)}) rotate(${angle})">${bars}</g></g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 03. 満ち欠けモジュラー円弧 — Zero-Gap Arc Matrix
  function lunarPhases(o) {
    o = Object.assign({ w: 600, h: 750, cols: 4, rows: 5, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const pad = o.w * 0.075;
    const innerW = o.w - pad * 2;
    const cols = o.cols;
    const s = innerW / cols;
    const rows = Math.min(o.rows, Math.floor((o.h - pad * 2) / s));
    const startY = (o.h - rows * s) / 2;
    const r = s / 2;
    const slit = s * 0.025; // 極細の呼吸スリット

    // 行ごとに明度または3トーンが美しく推移
    const rowTones = [
      [t.ink, t.secondary, t.primary],
      [t.secondary, t.ink, t.primary],
      [t.ink, t.primary, t.secondary],
      [t.secondary, t.primary, t.ink],
      [t.primary, t.secondary, t.ink],
    ];

    const semi = (cx, cy, rad, dir, fill) => {
      if (dir === 'L') return `<path d="M${f(cx)} ${f(cy - rad)}A${f(rad)} ${f(rad)} 0 0 0 ${f(cx)} ${f(cy + rad)}Z" fill="${fill}"/>`;
      if (dir === 'R') return `<path d="M${f(cx)} ${f(cy - rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(cx)} ${f(cy + rad)}Z" fill="${fill}"/>`;
      if (dir === 'T') return `<path d="M${f(cx - rad)} ${f(cy)}A${f(rad)} ${f(rad)} 0 0 1 ${f(cx + rad)} ${f(cy)}Z" fill="${fill}"/>`;
      return `<path d="M${f(cx - rad)} ${f(cy)}A${f(rad)} ${f(rad)} 0 0 0 ${f(cx + rad)} ${f(cy)}Z" fill="${fill}"/>`;
    };

    let shapes = '';
    const k = Math.min(1, areaOf(o));
    for (let row = 0; row < rows; row++) {
      const tones = rowTones[(row + o.seed) % rowTones.length];
      for (let col = 0; col < cols; col++) {
        const x = pad + col * s;
        const y = startY + row * s;
        const cx = x + r;
        const cy = y + r;
        const pick = (row * 3 + col * 5 + Math.floor(R() * 6)) % 6;
        const c1 = tones[(col + row) % 3];
        const c2 = tones[(col + row + 1) % 3];
        if (k < 1) shapes += `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(k)}) translate(${f(-cx)} ${f(-cy)})">`;

        if (pick === 0) {
          // 正円
          shapes += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${c1}"/>`;
        } else if (pick === 1) {
          // 縦割り2半円（極細スリット）
          shapes += semi(cx - slit, cy, r - slit, 'L', c1) + semi(cx + slit, cy, r - slit, 'R', c2);
        } else if (pick === 2) {
          // 横割り2半円（極細スリット）
          shapes += semi(cx, cy - slit, r - slit, 'T', c1) + semi(cx, cy + slit, r - slit, 'B', c2);
        } else if (pick === 3) {
          // 背中合わせ（左向き2つ並び・満ち欠け）
          shapes += semi(x + r, cy, r, 'L', c1) + semi(x + s, cy, r, 'L', c2);
        } else if (pick === 4) {
          // 上下背中合わせ（鼓・砂時計シルエット）
          shapes += semi(cx, y, r, 'B', c1) + semi(cx, y + s, r, 'T', c2);
        } else {
          // 右向き2半円
          shapes += semi(x, cy, r, 'R', c1) + semi(x + r, cy, r, 'R', c2);
        }
        if (k < 1) shapes += '</g>';
      }
    }

    const body = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>${shapes}`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 04. 多重同心トルシェ・リボン — Polyphonic Weave
  function truchetRibbons(o) {
    o = Object.assign({ w: 600, h: 750, cols: 5, rows: 6, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const pad = o.w * 0.06;
    const cols = o.cols;
    const s = (o.w - pad * 2) / cols;
    const rows = Math.min(o.rows, Math.floor((o.h - pad * 2) / s));
    const oy = (o.h - rows * s) / 2;
    const id = uid('tr');

    // 4重の同心帯（太帯＋極細紙色スリット）
    const radii = [0.22, 0.41, 0.59, 0.78];
    const sw = s * 0.135 * areaOf(o);

    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // 隅は意図的に余白を残して非対称リズムを作る
        if ((r === 0 && c === cols - 1) || (r === rows - 1 && c === 0)) continue;
        const x = pad + c * s;
        const y = oy + r * s;
        const flip = R() > 0.5;
        const cid = `${id}_${r}_${c}`;
        const col = (r + c) % 5 === 0 ? t.primary : t.ink;

        let arcs = '';
        for (const k of radii) {
          const rad = s * k;
          if (!flip) {
            arcs += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}"/>`;
            arcs += `<circle cx="${f(x + s)}" cy="${f(y + s)}" r="${f(rad)}"/>`;
          } else {
            arcs += `<circle cx="${f(x + s)}" cy="${f(y)}" r="${f(rad)}"/>`;
            arcs += `<circle cx="${f(x)}" cy="${f(y + s)}" r="${f(rad)}"/>`;
          }
        }
        cells +=
          `<clipPath id="${cid}"><rect x="${f(x + 1.4)}" y="${f(y + 1.4)}" width="${f(s - 2.8)}" height="${f(s - 2.8)}"/></clipPath>` +
          `<g clip-path="url(#${cid})" fill="none" stroke="${col}" stroke-width="${f(sw)}">${arcs}</g>`;
      }
    }

    const body = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>${cells}`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 05. 系統的回転正方形 — Lohse / Max Bill Vortex
  function lohseVortex(o) {
    o = Object.assign({ w: 600, h: 750, layers: 14, angleStep: 8.5, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const stepDeg = o.angleStep + (o.seed - 1) * 1.3;
    const rad = (Math.abs(stepDeg) * Math.PI) / 180;
    // 内接正方形の厳密な縮小率: 1 / (cos θ + sin θ)
    const scaleStep = 1 / (Math.cos(rad) + Math.sin(rad));
    const cx = o.w * (0.5 + (R() - 0.5) * 0.06);
    const cy = o.h * 0.48;
    const baseSize = Math.min(o.w, o.h) * 0.82 * areaOf(o);
    const dir = o.seed % 2 === 0 ? -1 : 1;

    let squares = '';
    let size = baseSize;
    for (let i = 0; i < o.layers; i++) {
      const ang = i * stepDeg * dir;
      const fill = i % 3 === 0 ? t.ink : i % 3 === 1 ? t.paper : t.primary;
      const stroke = i === 0 ? ` stroke="${t.ink}" stroke-width="1"` : '';
      squares += `<rect x="${f(-size / 2)}" y="${f(-size / 2)}" width="${f(size)}" height="${f(size)}" fill="${fill}"${stroke} transform="translate(${f(cx)} ${f(cy)}) rotate(${f(ang)})"/>`;
      size *= scaleStep;
    }

    const body =
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<line x1="${f(o.w * 0.09)}" y1="${f(o.h * 0.06)}" x2="${f(o.w * 0.91)}" y2="${f(o.h * 0.06)}" stroke="${t.ink}" stroke-width="1.2"/>` +
      `<line x1="${f(o.w * 0.09)}" y1="${f(o.h * 0.94)}" x2="${f(o.w * 0.91)}" y2="${f(o.h * 0.94)}" stroke="${t.ink}" stroke-width="1.2"/>` +
      squares;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 06. ゲシュタルト切欠き円 — Negative Closure (Tristan Cognet 構図)
  function gestaltCutout(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('gc');

    // 画面中央に「見えない黄金比矩形」を置き、4つの円をそれでスパッとくり抜く
    const bx = o.w * (0.2 + (R() - 0.5) * 0.04);
    const by = o.h * (0.21 + (R() - 0.5) * 0.04);
    const bw = o.w * 0.6;
    const bh = o.h * 0.58;

    const ga = areaOf(o);
    const circles = [
      { cx: bx + bw * 0.12, cy: by + bh * 0.1, r: o.w * 0.21 * ga, col: t.ink },
      { cx: bx + bw * 0.88, cy: by + bh * 0.06, r: o.w * 0.14 * ga, col: t.primary },
      { cx: bx + bw * 0.05, cy: by + bh * 0.92, r: o.w * 0.13 * ga, col: t.primary },
      { cx: bx + bw * 0.85, cy: by + bh * 0.88, r: o.w * 0.22 * ga, col: t.ink },
    ];

    const circSvg = circles.map((c) => `<circle cx="${f(c.cx)}" cy="${f(c.cy)}" r="${f(c.r)}" fill="${c.col}"/>`).join('');

    const body =
      `<defs><mask id="${id}m">` +
      `<rect width="${o.w}" height="${o.h}" fill="#fff"/>` +
      `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" fill="#000"/>` +
      `</mask></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g mask="url(#${id}m)">${circSvg}</g>` +
      // 見えない矩形の角を暗示する極小の座標点（1点だけアクセント）
      `<circle cx="${f(bx + bw * 0.5)}" cy="${f(by + bh * 0.5)}" r="3.5" fill="${t.primary}"/>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 07. 境界反転コンポジション — Neo-Swiss Inversion
  function splitInversion(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('si');

    const splitX = o.w * (0.58 + (R() - 0.5) * 0.08);
    const splitY = o.h * (0.6 + (R() - 0.5) * 0.06);
    const vRuleX = o.w * 0.86;
    const hRuleY = o.h * 0.88;

    const midCx = splitX;
    const midCy = o.h * 0.55;
    const midR = o.w * 0.15;

    // 4重の極細1/4同心円弧（紙色余白にクリアに抜ける位置）
    let fineArcs = '';
    for (let i = 0; i < 4; i++) {
      const rr = o.w * (0.31 - i * 0.036);
      fineArcs += `<path d="${arcStrokePath(splitX - o.w * 0.02, hRuleY, rr, 270, 360)}" fill="none" stroke="${t.ink}" stroke-width="1.35"/>`;
    }

    const body =
      `<defs>` +
      `<clipPath id="${id}f"><rect width="${o.w}" height="${o.h}"/></clipPath>` +
      `<clipPath id="${id}L"><rect x="0" y="0" width="${f(splitX)}" height="${o.h}"/></clipPath>` +
      `<clipPath id="${id}R"><rect x="${f(splitX)}" y="0" width="${f(o.w - splitX)}" height="${o.h}"/></clipPath>` +
      `</defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}f)">` +
      // 右上の断ち落とし大円（主色）
      `<circle cx="${f(o.w * 0.88)}" cy="${f(o.h * 0.04)}" r="${f(o.w * 0.42 * areaOf(o))}" fill="${t.primary}"/>` +
      // 左下の断ち落とし大円（主色）
      `<circle cx="${f(o.w * 0.05)}" cy="${f(o.h * 0.96)}" r="${f(o.w * 0.36 * areaOf(o))}" fill="${t.primary}"/>` +
      // 墨の建築L字ブロック
      `<rect x="${f(splitX)}" y="${f(o.h * 0.36)}" width="${f(o.w - splitX)}" height="${f(o.h * 0.38)}" fill="${t.ink}"/>` +
      `<rect x="${f(splitX - o.w * 0.24)}" y="${f(splitY)}" width="${f(o.w * 0.24)}" height="${f(hRuleY - splitY)}" fill="${t.ink}"/>` +
      `<rect x="${f(splitX - o.w * 0.24)}" y="${f(hRuleY)}" width="${f(o.w * 0.16)}" height="${f(o.h - hRuleY)}" fill="${t.ink}"/>` +
      // 極細同心円弧
      fineArcs +
      // 境界線を跨いで色反転する中央円
      `<circle cx="${f(midCx)}" cy="${f(midCy)}" r="${f(midR)}" fill="${t.primary}" clip-path="url(#${id}L)"/>` +
      `<circle cx="${f(midCx)}" cy="${f(midCy)}" r="${f(midR)}" fill="${t.paper}" clip-path="url(#${id}R)"/>` +
      // 画面を貫く1pxの十字構築線（墨ブロック上は紙色に反転）
      `<line x1="${f(vRuleX)}" y1="0" x2="${f(vRuleX)}" y2="${f(o.h)}" stroke="${t.ink}" stroke-width="1.3"/>` +
      `<line x1="${f(vRuleX)}" y1="${f(o.h * 0.36)}" x2="${f(vRuleX)}" y2="${f(o.h * 0.74)}" stroke="${t.paper}" stroke-width="1.3"/>` +
      `<line x1="${f(o.w * 0.06)}" y1="${f(hRuleY)}" x2="${f(o.w * 0.94)}" y2="${f(hRuleY)}" stroke="${t.ink}" stroke-width="1.3"/>` +
      // 右下の小さな黒ドット1点
      `<circle cx="${f(o.w * 0.925)}" cy="${f(o.h * 0.81)}" r="${f(o.w * 0.036)}" fill="${t.ink}"/>` +
      `</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 08. 数理ハーフトーン勾配 — Objective Dot Ramp
  function halftoneField(o) {
    o = Object.assign({ w: 600, h: 750, cols: 14, rows: 18, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const mode = (o.seed - 1) % 3; // 0: diagonal ramp, 1: radial focal, 2: split wave
    const pad = o.w * 0.07;
    const cw = (o.w - pad * 2) / o.cols;
    const ch = (o.h - pad * 2) / o.rows;
    const maxR = Math.min(cw, ch) * 0.47 * areaOf(o);

    let dots = '';
    for (let r = 0; r < o.rows; r++) {
      for (let c = 0; c < o.cols; c++) {
        const u = c / (o.cols - 1);
        const v = r / (o.rows - 1);
        let k;
        if (mode === 0) {
          k = clamp(u * 0.55 + v * 0.65 - 0.1, 0.06, 1);
        } else if (mode === 1) {
          const d = Math.hypot((u - 0.35) * 1.1, (v - 0.4) * 1.25);
          k = clamp(1 - d * 1.05, 0.07, 1);
        } else {
          k = clamp(0.5 + 0.46 * Math.sin((u * 1.5 + v * 0.9) * Math.PI), 0.08, 1);
        }
        const rad = maxR * Math.pow(k, 1.15);
        const cx = pad + (c + 0.5) * cw;
        const cy = pad + (r + 0.5) * ch;
        const fill = k > 0.72 ? t.primary : t.ink;
        dots += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="${fill}"/>`;
      }
    }

    const body = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>${dots}`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 09. 等差スリット波動 — Optical Slit Modulation
  function kineticSlits(o) {
    o = Object.assign({ w: 600, h: 750, bars: 28, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const padX = o.w * 0.08;
    const padY = o.h * 0.09;
    const iw = o.w - padX * 2;
    const ih = o.h - padY * 2;
    const n = o.bars;
    const slot = iw / n;
    const phase = (o.seed - 1) * 0.75;
    const accentIdx = Math.floor(n * 0.68);

    let rects = '';
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      // 2つの波を重ねたスイス・オプアート変調
      const wave = 0.5 + 0.44 * Math.sin(u * Math.PI * 2.2 + phase) * Math.cos(u * Math.PI * 0.7);
      const bw = slot * clamp(wave * areaOf(o), 0.12, 0.96);
      const x = padX + i * slot + (slot - bw) / 2;
      // 上下端もわずかに階段状のオフセット
      const cutTop = ih * 0.08 * Math.max(0, Math.sin(u * Math.PI * 1.5 + phase));
      const fill = Math.abs(i - accentIdx) <= 1 ? t.primary : t.ink;
      rects += `<rect x="${f(x)}" y="${f(padY + cutTop)}" width="${f(bw)}" height="${f(ih - cutTop)}" fill="${fill}"/>`;
    }

    const body =
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<line x1="${f(padX)}" y1="${f(o.h - padY + 14)}" x2="${f(o.w - padX)}" y2="${f(o.h - padY + 14)}" stroke="${t.ink}" stroke-width="1.5"/>` +
      rects;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 10. クォーター・オプティカル格子 — Swiss Quarter Panels
  function quarterOpGrid(o) {
    o = Object.assign({ w: 600, h: 750, cols: 4, rows: 5, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const pad = o.w * 0.07;
    const s = (o.w - pad * 2) / o.cols;
    const rows = Math.min(o.rows, Math.floor((o.h - pad * 2) / s));
    const oy = (o.h - rows * s) / 2;
    const pattern = (o.seed - 1) % 3;

    // 4コーナーの1/4円パス
    const qPath = (x, y, sz, corner) => {
      if (corner === 0) return `M${f(x)} ${f(y)}H${f(x + sz)}A${f(sz)} ${f(sz)} 0 0 1 ${f(x)} ${f(y + sz)}Z`;
      if (corner === 1) return `M${f(x + sz)} ${f(y)}V${f(y + sz)}A${f(sz)} ${f(sz)} 0 0 1 ${f(x)} ${f(y)}Z`;
      if (corner === 2) return `M${f(x + sz)} ${f(y + sz)}H${f(x)}A${f(sz)} ${f(sz)} 0 0 1 ${f(x + sz)} ${f(y)}Z`;
      return `M${f(x)} ${f(y + sz)}V${f(y)}A${f(sz)} ${f(sz)} 0 0 1 ${f(x + sz)} ${f(y + sz)}Z`;
    };

    let grid = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < o.cols; c++) {
        const x = pad + c * s;
        const y = oy + r * s;
        let corner;
        if (pattern === 0) {
          // 対称波紋（隣同士が半円・全円に結合）
          corner = (r % 2 === 0 ? (c % 2 === 0 ? 2 : 3) : c % 2 === 0 ? 1 : 0);
        } else if (pattern === 1) {
          // 螺旋シフト
          corner = (r + c) % 4;
        } else {
          corner = Math.floor(R() * 4);
        }
        const bg = (r + c) % 2 === 0 ? t.ink : t.paper;
        const fg = (r + c) % 3 === 0 ? t.primary : bg === t.ink ? t.paper : t.secondary;
        grid += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${bg}"/>`;
        grid += `<path d="${qPath(x, y, s, corner)}" fill="${fg}"/>`;
      }
    }

    const body = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>${grid}`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 11. スイス・ウェーブ帯場 — Field Sphere Optical Waves (de_abstractgraphic#03)
  function fieldSphereWaves(o) {
    o = Object.assign({ w: 600, h: 750, rows: 28, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const mX = o.w * 0.08;
    const mY = o.h * 0.06;
    const iw = o.w - mX * 2;
    const ih = o.h - mY * 2;
    const rows = o.rows;
    const steps = 44;
    const scaleY = o.h / 750;
    const phase = ((o.seed || 1) - 1) * 0.65;
    const id = uid('fs');

    let bands = '';
    for (let i = 0; i < rows; i++) {
      const v = i / (rows - 1);
      const baseY = mY + v * ih;
      const cxNorm = 0.48 + 0.14 * Math.sin(v * Math.PI * 1.6 + phase);
      const amp = (v < 0.12 ? 3 * (v / 0.12) : 3 + 22 * Math.pow(v, 1.15)) * scaleY;
      const baseThick = (1.6 + 9.9 * Math.pow(v, 0.95)) * scaleY * areaOf(o);

      const topPts = [];
      const botPts = [];
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = mX + u * iw;
        const dist = u - cxNorm;
        const env = Math.exp(-Math.pow(dist * 2.3, 2)) * Math.pow(Math.sin(Math.PI * u), 0.75);
        const dy = amp * Math.sin(dist * Math.PI * 2.1) * env;
        const slopeMod = 1 + 0.18 * Math.abs(Math.cos(dist * Math.PI * 2.1)) * env;
        const halfH = (baseThick * slopeMod) / 2;
        const yc = baseY + dy;
        topPts.push(`${f(x)},${f(yc - halfH)}`);
        botPts.unshift(`${f(x)},${f(yc + halfH)}`);
      }
      bands += `<path d="M${topPts.join(' L')} L${botPts.join(' L')} Z" fill="${t.primary}"/>`;
    }

    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}c)">${bands}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 12. トポロジー・リボンメッシュ — Parametric Ruled Mesh (de_topology#05/#06)
  function topologyRibbonMesh(o) {
    o = Object.assign({ w: 600, h: 750, lines: 42, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const n = o.lines;
    const steps = 64;
    const ph = ((o.seed || 1) - 1) * 0.65;
    const cx = o.w * 0.5;
    const y0 = o.h * 0.14;
    const ySpan = o.h * 0.70;
    const id = uid('tm');

    let curves = '';
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1);
      let d = '';
      for (let s = 0; s <= steps; s++) {
        const tv = s / steps;
        const y = y0 + tv * ySpan;
        const xA = cx + o.w * (0.29 * Math.sin(tv * Math.PI * 2.2 + ph) + 0.08 * Math.cos(tv * Math.PI * 3.8 - ph));
        const xB = cx + o.w * (0.26 * Math.sin(tv * Math.PI * 1.7 + ph + 1.9) - 0.09 * Math.sin(tv * Math.PI * 3.3));
        const x = xA * (1 - u) + xB * u;
        d += (s === 0 ? 'M' : ' L') + `${f(x)} ${f(y)}`;
      }
      const isEdge = k <= 4 || k >= n - 5;
      const isCore = k >= 17 && k <= 24;
      const col = isEdge ? t.primary : isCore ? t.secondary : t.ink;
      const wt = isEdge || isCore ? 1 : 0.5 + 0.45 * Math.sin(u * Math.PI);
      curves += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(0.95 * wt * areaOf(o))}"/>`;
    }

    // 四隅テクニカル装飾（de_topology#06 + dentsulab オマージュ）
    let marks = '';
    // 左上：バツ印付き矩形＋縦極細バー
    marks += `<g stroke="${t.ink}" stroke-width="1.1" fill="none">`;
    marks += `<rect x="36" y="34" width="12" height="12"/><line x1="36" y1="34" x2="48" y2="46"/><line x1="48" y1="34" x2="36" y2="46"/>`;
    marks += `<rect x="54" y="34" width="12" height="12"/><line x1="60" y1="34" x2="60" y2="46"/>`;
    marks += `<line x1="42" y1="56" x2="42" y2="96"/></g>`;
    marks += `<rect x="39" y="56" width="6" height="14" fill="${t.primary}"/>`;

    // 右上：12本放射スリット記号
    const rx = o.w - 46;
    const ry = 46;
    for (let a = 0; a < 12; a++) {
      const deg = a * 30;
      const [x1, y1] = polar(rx, ry, 5, deg);
      const [x2, y2] = polar(rx, ry, 16, deg);
      marks += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${a % 3 === 0 ? t.primary : t.ink}" stroke-width="2.1"/>`;
    }

    // 左下：極小二重リング記号
    marks += `<circle cx="46" cy="${f(o.h - 58)}" r="10" fill="none" stroke="${t.ink}" stroke-width="1.1"/>`;
    marks += `<circle cx="46" cy="${f(o.h - 58)}" r="3.5" fill="${t.primary}"/>`;

    // 下部：マルチカラー・セグメント水平バー
    const barX = 44;
    const barW = o.w - 88;
    const barY = o.h - 32;
    const segs = [
      [0.16, t.secondary],
      [0.12, t.accent],
      [0.26, t.primary],
      [0.14, t.secondary],
      [0.32, t.ink],
    ];
    let curX = barX;
    marks += `<line x1="${f(barX)}" y1="${f(barY - 5)}" x2="${f(barX + barW)}" y2="${f(barY - 5)}" stroke="${t.hair}" stroke-width="0.8"/>`;
    for (const [ratio, col] of segs) {
      const sw = barW * ratio;
      marks += `<rect x="${f(curX)}" y="${f(barY)}" width="${f(sw)}" height="4.5" fill="${col}"/>`;
      curX += sw;
    }

    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}c)">${curves}${marks}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // =========================================================================
  // PART B: 文字×図形レイアウト構図（13–24）
  // =========================================================================

  // 11. チューリッヒ・グリッドポスター — 6-Col Asymmetric (F08)
  function zurichGridPoster(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'Swiss\ngrid',
        subtitle: 'Zürich',
        kicker: 'Internationale\nTypografie\nGestaltung',
        number: '01',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 34;
    const cw = (o.w - m * 2) / 4;
    const x = (col) => m + col * cw;
    const titleLines = String(o.title).split('\n').slice(0, 2);
    const kickLines = String(o.kicker).split('\n').slice(0, 3);
    const onPrim = onT(t, t.primary);

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 上部マイクロヘッダー 3列＋右上巨大番号
    kickLines.forEach((ln, i) => {
      s += txt(x(0), 42 + i * 14, ln, 11, { wt: 500, fill: t.ink });
    });
    ['Zürich', 'Switzerland', '1950s'].forEach((ln, i) => {
      s += txt(x(1), 42 + i * 14, ln, 11, { wt: 500, fill: t.ink });
    });
    ['A systematic grid', 'creates clarity,', 'order, function.'].forEach((ln, i) => {
      s += txt(x(2), 42 + i * 14, ln, 10.5, { wt: 400, fill: t.mute });
    });
    s += txt(o.w - m, 66, o.number, 46, { wt: 800, ls: -0.04, fill: t.primary, anchor: 'end' });

    // 主見出し（左3列・タイト行間）
    const tSize = Math.min(fitFont(titleLines[0], cw * 2.85, 110, 0.56), 108);
    s += txt(x(0) - 4, 212, titleLines[0] || 'Swiss', tSize, { wt: 800, ls: -0.055, fill: t.ink });
    if (titleLines[1]) {
      s += txt(x(0) - 4, 212 + tSize * 0.88, titleLines[1], tSize, { wt: 800, ls: -0.055, fill: t.ink });
    }

    // 右の鮮やかな主色ブロック
    s += `<rect x="${f(x(3) + 6)}" y="96" width="${f(cw - 6)}" height="236" fill="${t.primary}"/>`;
    ['Clarity', 'Order', 'Objectivity'].forEach((wd, i) => {
      s += txt(x(3) + 18, 282 + i * 15, wd, 12.5, { wt: 600, fill: onPrim });
    });

    // 中央：左に箇条書き、中央2列に建築リズム幾何ウィンドウ、右に十字＋ドット行列
    s += txt(x(0), 362, 'Principles', 12, { wt: 700, fill: t.primary });
    ['Clarity', 'Consistency', 'Structure', 'Simplicity', 'Function'].forEach((wd, i) => {
      s += txt(x(0), 380 + i * 15, wd, 11.5, { wt: 500, fill: t.ink });
    });

    // 建築柱列を抽象化したモノトーン幾何フレーム
    const wx = x(1) - 8;
    const wy = 332;
    const ww = cw * 2 + 4;
    const wh = 278;
    s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" fill="${t.ink}"/>`;
    const shade1 = t.mute;
    const shade2 = t.hair;
    for (let i = 0; i < 6; i++) {
      const px = wx + 18 + i * (ww / 6.3);
      const pw = ww * 0.085;
      const topY = wy + 12 + (5 - i) * 14;
      s += `<rect x="${f(px)}" y="${f(topY)}" width="${f(pw)}" height="${f(wy + wh - topY)}" fill="${i % 2 === 0 ? shade2 : shade1}"/>`;
    }
    s += `<polygon points="${f(wx)},${f(wy)} ${f(wx + ww)},${f(wy)} ${f(wx)},${f(wy + 120)}" fill="${t.paper}"/>`;

    // 右カラム：説明＋スイスクロス＋ドット行列
    ['A grid system', 'creates harmony', 'between content', 'and format.'].forEach((ln, i) => {
      s += txt(x(3) + 12, 362 + i * 15, ln, 11, { wt: 500, fill: t.ink });
    });
    const cx = x(3) + 38;
    const cy = 486;
    s += `<path d="M${f(cx - 7)} ${f(cy - 22)}h14v15h15v14h-15v15h-14v-15h-15v-14h15z" fill="${t.ink}"/>`;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 8; c++) {
        s += `<circle cx="${f(x(3) + 14 + c * 15)}" cy="${f(536 + r * 14)}" r="1.4" fill="${t.mute}"/>`;
      }
    }

    // 最下部：左下の赤正方形＋大サブタイトル＋縦罫3段情報
    s += `<rect x="${f(x(0))}" y="610" width="${f(cw - 14)}" height="${f(106 * areaOf(o))}" fill="${t.primary}"/>`;
    s += txt(x(1) - 8, 654, o.subtitle || 'Zürich', 36, { wt: 800, ls: -0.04, fill: t.ink });
    s += `<line x1="${f(x(2) + 8)}" y1="678" x2="${f(x(2) + 8)}" y2="716" stroke="${t.ink}" stroke-width="0.9"/>`;
    s += `<line x1="${f(x(3) + 6)}" y1="678" x2="${f(x(3) + 6)}" y2="716" stroke="${t.ink}" stroke-width="0.9"/>`;
    ['Museum für', 'Gestaltung', 'Ausstellung'].forEach((ln, i) => {
      s += txt(x(1) - 8, 686 + i * 13, ln, 10, { wt: 500, fill: t.ink });
    });
    ['Di–So', '10–17 Uhr'].forEach((ln, i) => {
      s += txt(x(2) + 16, 686 + i * 13, ln, 10, { wt: 500, fill: t.ink });
    });
    ['Ausstellungsstrasse 60', '8005 Zürich', 'Schweiz'].forEach((ln, i) => {
      s += txt(x(3) + 14, 686 + i * 13, ln, 10, { wt: 500, fill: t.ink });
    });

    return wrapSvg(o.w, o.h, s, o);
  }

  // 12. 巨大半円×全幅タイポ — Simplicity Poster (F09)
  function simplicityArcsType(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'Swiss',
        subtitle: 'Clean grids, bold\ntypography, and\nperfect balance.',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 24;
    const iw = o.w - m * 2;
    const gap = 8;
    const rowH = 158 * areaOf(o);
    const leftW = iw * 0.485;
    const rightX = m + leftW + gap;
    const rightW = iw - leftW - gap;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 上段：左に巨大な下向き半円＋右に3連の右向きD形半円
    const y0 = m;
    const rBig = leftW / 2;
    s += `<path d="M${f(m)} ${f(y0)}H${f(m + leftW)}A${f(rBig)} ${f(rowH)} 0 0 1 ${f(m)} ${f(y0)}Z" fill="${t.primary}"/>`;
    const dW = rightW / 3;
    for (let i = 0; i < 3; i++) {
      const dx = rightX + i * dW;
      s += `<path d="M${f(dx)} ${f(y0)}A${f(dW)} ${f(rowH / 2)} 0 0 1 ${f(dx)} ${f(y0 + rowH)}Z" fill="${t.primary}"/>`;
    }

    // 2段目：左に2つ目の下向き半円＋右に2連の左向き大D形半円（フラット辺が右、弧が左）
    const y1 = y0 + rowH + gap;
    s += `<path d="M${f(m)} ${f(y1)}H${f(m + leftW)}A${f(rBig)} ${f(rowH)} 0 0 1 ${f(m)} ${f(y1)}Z" fill="${t.primary}"/>`;
    const dW2 = rightW / 2;
    for (let i = 0; i < 2; i++) {
      const dx = rightX + i * dW2;
      s += `<path d="M${f(dx + dW2)} ${f(y1)}V${f(y1 + rowH)}A${f(dW2)} ${f(rowH / 2)} 0 0 1 ${f(dx + dW2)} ${f(y1)}Z" fill="${t.primary}"/>`;
    }

    // 中央は贅沢なネガティブスペース（約160pxの完全な空白）

    // 下部の細かい3段キャプション
    const cy = 532;
    String(o.subtitle)
      .split('\n')
      .slice(0, 4)
      .forEach((ln, i) => {
        s += txt(m, cy + i * 15, ln, 12, { wt: 500, fill: t.primary });
      });
    s += txt(m + iw * 0.56, cy, 'Swiss', 17, { wt: 700, fill: t.primary });
    s += txt(m + iw * 0.56, cy + 19, 'Design:', 17, { wt: 700, fill: t.primary });
    s += txt(m + iw * 0.56, cy + 40, 'Simplicity', 12, { wt: 500, fill: t.primary });

    s += txt(m + iw * 0.8, cy, 'Swiss', 17, { wt: 700, fill: t.primary });
    s += txt(m + iw * 0.8, cy + 19, 'Design:', 17, { wt: 700, fill: t.primary });
    s += txt(m + iw * 0.8, cy + 40, 'Clean grids', 12, { wt: 500, fill: t.primary });

    // 最下端：巨大な全幅タイポ（比率を崩さず自然に大きく）
    const word = String(o.title || 'Swiss').split('\n')[0];
    const fs = Math.min(fitFont(word, iw, 210, 0.52), 205);
    s += txt(m - 6, o.h - 24, word, fs, { wt: 500, ls: -0.045, fill: t.primary });

    return wrapSvg(o.w, o.h, s, o);
  }

  // 13. 可視ベースライン＆モジュール罫 — Visible Grid (F10)
  function kelmanVisibleGrid(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'typografie\nschweizer',
        subtitle: 'grid system',
        kicker: '297 × 420 mm',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 28;
    const cols = 4;
    const rows = 6;
    const cw = (o.w - m * 2) / cols;
    const rh = (o.h - m * 2) / rows;
    const gx = (c) => m + c * cw;
    const gy = (r) => m + r * rh;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // グリッドに吸い付くL字型の主色フィールド（下2.5段）
    const fy = gy(3.3);
    const fh1 = gy(5) - fy;
    const fh2 = gy(6) - gy(5);
    s += `<rect x="${f(gx(0))}" y="${f(fy)}" width="${f(cw * 4)}" height="${f(fh1)}" fill="${t.primary}"/>`;
    const ka = clamp(2 * areaOf(o), 1, 4);
    s += `<rect x="${f(gx(4) - cw * ka)}" y="${f(gy(5))}" width="${f(cw * ka)}" height="${f(fh2)}" fill="${t.primary}"/>`;

    // 微細なベースライン罫（全面）
    s += `<g stroke="${t.hair}" stroke-width="0.35">`;
    for (let y = m + 8; y < o.h - m; y += 8) {
      s += `<line x1="${f(m)}" y1="${f(y)}" x2="${f(o.w - m)}" y2="${f(y)}"/>`;
    }
    s += '</g>';

    // モジュール枠線（主色で構造を可視化）
    s += `<g stroke="${t.primary}" stroke-width="0.6" fill="none">`;
    s += `<rect x="${f(m)}" y="${f(m)}" width="${f(o.w - m * 2)}" height="${f(o.h - m * 2)}"/>`;
    for (let c = 1; c < cols; c++) s += `<line x1="${f(gx(c))}" y1="${f(m)}" x2="${f(gx(c))}" y2="${f(o.h - m)}"/>`;
    for (let r = 1; r < rows; r++) s += `<line x1="${f(m)}" y1="${f(gy(r))}" x2="${f(o.w - m)}" y2="${f(gy(r))}"/>`;
    s += '</g>';

    // 上段右2列の小文字本文
    const col3 = ['the grid system is an', 'aid, not a guarantee.', 'it permits a number', 'of possible uses and', 'each designer can', 'look for a solution.'];
    const col4 = ['order in typography', 'arises from clarity of', 'proportions, modular', 'intervals and strict', 'alignment to the', 'baseline structure.'];
    col3.forEach((ln, i) => (s += txt(gx(2) + 4, gy(0) + 14 + i * 11.5, ln, 9.2, { wt: 400, fill: t.ink })));
    col4.forEach((ln, i) => (s += txt(gx(3) + 4, gy(0) + 14 + i * 11.5, ln, 9.2, { wt: 400, fill: t.ink })));

    // 2段目：a3 poster / grid system / 297 × 420 mm
    s += txt(gx(0) + 3, gy(1) + 28, 'a3 poster', 28, { wt: 400, ls: -0.03, fill: t.ink });
    s += txt(gx(2) + 3, gy(1) + 28, o.subtitle || 'grid system', 28, { wt: 400, ls: -0.03, fill: t.ink });
    s += txt(gx(2) + 3, gy(1) + 60, o.kicker || '297 × 420 mm', 26, { wt: 400, ls: -0.02, fill: t.primary });

    // 3段目：巨大な小文字2行（赤い面の上辺にピタッと着地）
    const tLines = String(o.title || 'typografie\nschweizer').split('\n');
    const fs = Math.min(fitFont(tLines[0], cw * 3.8, 92, 0.5), 88);
    s += txt(gx(0), gy(2.68), tLines[0] || 'typografie', fs, { wt: 500, ls: -0.05, fill: t.ink });
    if (tLines[1]) {
      s += txt(gx(0), gy(3.26), tLines[1], fs, { wt: 500, ls: -0.05, fill: t.ink });
    }

    // 最下部マイクロフッター
    s += txt(gx(0), o.h - 10, 'swiss.grid.system', 8.5, { wt: 500, fill: t.mute });
    s += txt(gx(1), o.h - 10, '4×6 modular · 8u baseline', 8.5, { wt: 500, fill: t.mute });

    return wrapSvg(o.w, o.h, s, o);
  }

  // 14. 斜交軸タイポグラフィ — Oblique Axis 28° (Strawinsky 1955)
  function strawinskyDiagonal(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'strawinsky\nfortner\nberg',
        subtitle: 'tonhalle grosser saal\ndonnerstag, 20.15 uhr',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('st');
    const bg = o.seed % 2 === 1 ? t.primary : t.ink;
    const fg = onT(t, bg);
    const words = String(o.title).split('\n');
    const w1 = words[0] || 'strawinsky';
    const w2 = words[1] || 'fortner';
    const w3 = words[2] || 'berg';

    let grp = '';
    // 斜交する直交2軸の太帯＋極細構築線
    grp += `<line x1="-220" y1="-160" x2="290" y2="-160" stroke="${fg}" stroke-width="1.6"/>`;
    grp += `<line x1="-180" y1="-115" x2="240" y2="-115" stroke="${fg}" stroke-width="1.6"/>`;
    grp += `<line x1="-220" y1="-72" x2="-40" y2="-72" stroke="${fg}" stroke-width="1.4"/>`;
    grp += `<rect x="-120" y="-142" width="235" height="24" fill="${fg}"/>`;
    grp += `<rect x="195" y="-142" width="95" height="19" fill="${fg}"/>`;
    grp += `<line x1="25" y1="-55" x2="310" y2="-55" stroke="${fg}" stroke-width="1.5"/>`;

    // 直交する縦帯群（右上から左下へ突き抜ける）
    grp += `<rect x="122" y="-330" width="32" height="145" fill="${fg}"/>`;
    grp += `<rect x="172" y="-310" width="12" height="125" fill="${fg}"/>`;
    grp += `<line x1="196" y1="-320" x2="196" y2="-40" stroke="${fg}" stroke-width="1.5"/>`;
    grp += `<rect x="135" y="-175" width="24" height="390" fill="${fg}"/>`;
    grp += `<rect x="85" y="-50" width="14" height="215" fill="${fg}"/>`;
    grp += `<rect x="-35" y="10" width="32" height="420" fill="${fg}"/>`;
    grp += `<rect x="-92" y="18" width="14" height="195" fill="${fg}"/>`;
    grp += `<line x1="-70" y1="68" x2="-70" y2="315" stroke="${fg}" stroke-width="1.5"/>`;
    grp += `<line x1="36" y1="-210" x2="36" y2="-55" stroke="${fg}" stroke-width="1.5"/>`;

    // 軸線に吸着する3つの見出し語
    grp += txt(-218, -168, w1, 36, { wt: 700, ls: -0.025, fill: fg });
    grp += txt(-215, 22, w2, 34, { wt: 700, ls: -0.025, fill: fg });
    grp += txt(168, -64, w3, 36, { wt: 700, ls: -0.025, fill: fg });

    // 右下：同じ角度で整列する極小プログラム表
    const info = [
      'tonhalle grosser saal',
      'donnerstag, 20.15 uhr',
      '12. volkskonzert',
      '',
      'leitung · erich schmid',
      'symphonie d\'instruments',
      'fantasie über bach',
      'lulu-sinfonie',
    ];
    info.forEach((ln, i) => {
      if (ln) grp += txt(192, 92 + i * 16, ln, 11, { wt: i === 0 ? 700 : 400, fill: fg });
    });

    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${bg}"/>` +
      `<g clip-path="url(#${id}c)"><g transform="translate(${f(o.w * 0.49)} ${f(o.h * 0.44)}) rotate(28)">${grp}</g></g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 15. Awwwards 同心軌道タイポ分割 — Content Architecture Split (Awwwards SOTD 2026)
  function orbitTypeSplit(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'The grid\nnever lies.',
        subtitle: 'Modular geometry and kinetic typography\naligned on a single rational axis.',
        kicker: 'SWISS ARCHITECTURE · 2026',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ob');
    const splitY = o.h * clamp(0.47 + (1 - areaOf(o)) * 0.15, 0.44, 0.56);
    const darkBg = lum(t.paper) > 0.35 ? t.ink : t.primary;
    const darkFg = onT(t, darkBg);
    const cx = o.w * 0.64;
    const cy = splitY + (o.h - splitY) * 0.54;
    const ringText = 'SWISS ARCHITECTURE  ·  GRID SYSTEM  ·  OBJECTIVE CLARITY  ·  ';

    let defs = `<clipPath id="${id}b"><rect x="0" y="${f(splitY)}" width="${o.w}" height="${f(o.h - splitY)}"/></clipPath>`;
    let rings = '';
    const radii = [48, 86, 126, 168, 212, 258, 306];
    radii.forEach((r, idx) => {
      const pid = `${id}r${idx}`;
      defs += `<path id="${pid}" d="M ${f(cx)},${f(cy - r)} A ${f(r)},${f(r)} 0 1,1 ${f(cx - 0.1)},${f(cy - r)}"/>`;
      const repeatCount = Math.max(1, Math.ceil((2 * Math.PI * r) / 280));
      const str = ringText.repeat(repeatCount);
      const rot = idx * 37;
      const col = idx === 2 ? t.primary : darkFg;
      rings += `<text font-family="${FONT_MONO}" font-size="${f(idx < 2 ? 8.5 : 10)}" font-weight="${idx === 2 ? 700 : 500}" letter-spacing="2.2" fill="${col}" transform="rotate(${rot} ${f(cx)} ${f(cy)})"><textPath href="#${pid}">${esc(str)}</textPath></text>`;
    });

    const tLines = String(o.title).split('\n').slice(0, 2);
    const sLines = String(o.subtitle).split('\n').slice(0, 2);
    let top = '';
    top += txt(36, 54, o.kicker, 10, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    top += `<line x1="36" y1="70" x2="${o.w - 36}" y2="70" stroke="${t.hair}" stroke-width="1"/>`;
    const oFs = Math.min(62, ...tLines.map((ln) => fitFont(ln || 'The grid', o.w - 72, 62, 0.55)));
    top += txt(36, 148, tLines[0] || 'The grid', oFs, { wt: 800, ls: -0.045, fill: t.ink });
    if (tLines[1]) top += txt(36, 206, tLines[1], oFs, { wt: 800, ls: -0.045, fill: t.ink });
    sLines.forEach((ln, i) => {
      top += txt(36, 248 + i * 19, ln, 12.5, { wt: 400, fill: t.mute });
    });
    // ミニマルCTAピル（角丸なしのシャープなスイスボタン）
    top += `<rect x="36" y="290" width="96" height="30" fill="${t.ink}"/>`;
    top += txt(84, 309, 'EXPLORE', 10, { mono: true, wt: 700, ls: 0.1, fill: t.paper, anchor: 'middle' });
    top += `<rect x="140" y="290" width="96" height="30" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    top += txt(188, 309, 'SPEC · 01', 10, { mono: true, wt: 600, ls: 0.1, fill: t.ink, anchor: 'middle' });
    top += `<circle cx="${o.w - 46}" cy="305" r="7" fill="${t.primary}"/>`;

    const body =
      `<defs>${defs}</defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      top +
      `<rect x="0" y="${f(splitY)}" width="${o.w}" height="${f(o.h - splitY)}" fill="${darkBg}"/>` +
      `<g clip-path="url(#${id}b)">${rings}<circle cx="${f(cx)}" cy="${f(cy)}" r="10" fill="${t.primary}"/></g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 16. 4象限標本シート — Swiss Manifesto Quad (Pinterest pin_06)
  function quadSpecimenSheet(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'SWISS\nINTERNATIONAL\nSTYLE',
        number: '04',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 28;
    const iw = o.w - m * 2;
    const g = 14;
    const bw = (iw - g) / 2;
    const bh = 166;
    const yTop = 186;
    const yMid = yTop + bh + g;
    const yBot = yMid + bh + g;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 上部3行極太ヘッダー
    const lines = String(o.title).split('\n').slice(0, 3);
    lines.forEach((ln, i) => {
      const fs = Math.min(fitFont(ln, iw, 52, 0.62), 52);
      s += txt(m - 2, 62 + i * 48, ln, fs, { wt: 800, ls: -0.04, fill: t.ink });
    });

    // Q1（左上）：黒正方形＋左上＆左下メタ
    s += `<rect x="${f(m)}" y="${f(yTop)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(m + 10, yTop + 20, 'Museum', 9.5, { wt: 600, fill: t.ink });
    s += txt(m + 10, yTop + 31, 'für Gestaltung', 9.5, { wt: 400, fill: t.mute });
    const qa = Math.min(1.1, areaOf(o));
    s += `<rect x="${f(m + bw * 0.43)}" y="${f(yTop + 26)}" width="${f(bw * 0.48 * qa)}" height="${f(bw * 0.48 * qa)}" fill="${t.ink}"/>`;
    s += txt(m + 10, yTop + bh - 12, '12. Mai – 30. Juni', 8.5, { wt: 500, fill: t.mute });

    // Q2（右上）：十字軸＋番号04＋大黒円
    const x2 = m + bw + g;
    s += `<rect x="${f(x2)}" y="${f(yTop)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2 + bw * 0.36)}" y1="${f(yTop)}" x2="${f(x2 + bw * 0.36)}" y2="${f(yTop + bh)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2)}" y1="${f(yTop + bh * 0.62)}" x2="${f(x2 + bw)}" y2="${f(yTop + bh * 0.62)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(x2 + 12, yTop + 42, o.number || '04', 34, { wt: 800, ls: -0.04, fill: t.ink });
    s += `<circle cx="${f(x2 + bw * 0.68)}" cy="${f(yTop + bh * 0.62)}" r="${f(bw * 0.25 * qa)}" fill="${t.ink}"/>`;
    s += txt(x2 + bw - 10, yTop + 20, 'Neue Grafik', 9, { wt: 600, fill: t.ink, anchor: 'end' });

    // Q3（左下）：対角赤スラッシュ＋右揃えタイトル
    const id = uid('qs');
    s += `<defs><clipPath id="${id}q3"><rect x="${f(m)}" y="${f(yMid)}" width="${f(bw)}" height="${f(bh)}"/></clipPath></defs>`;
    s += `<rect x="${f(m)}" y="${f(yMid)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(m + 34)}" y1="${f(yMid + bh - 26)}" x2="${f(m + bw + 4)}" y2="${f(yMid - 4)}" stroke="${t.primary}" stroke-width="${f(16 * areaOf(o))}" clip-path="url(#${id}q3)"/>`;
    s += txt(m + 10, yMid + 20, 'Kunsthalle Bern', 9, { wt: 500, fill: t.ink });
    s += txt(m + bw - 12, yMid + bh - 44, 'Graphik', 20, { wt: 800, ls: -0.03, fill: t.ink, anchor: 'end' });
    s += txt(m + bw - 12, yMid + bh - 24, 'in der Schweiz', 17, { wt: 700, ls: -0.03, fill: t.ink, anchor: 'end' });

    // Q4（右下）：黄金分割＋"Less but better."
    s += `<rect x="${f(x2)}" y="${f(yMid)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2 + bw * 0.7)}" y1="${f(yMid)}" x2="${f(x2 + bw * 0.7)}" y2="${f(yMid + bh)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2)}" y1="${f(yMid + bh * 0.68)}" x2="${f(x2 + bw)}" y2="${f(yMid + bh * 0.68)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<rect x="${f(x2 + bw * 0.7)}" y="${f(yMid + bh * 0.68)}" width="${f(bw * 0.22)}" height="${f(bh * 0.2)}" fill="${t.ink}"/>`;
    ['Less', 'but', 'better.'].forEach((wd, i) => {
      s += txt(x2 + 12, yMid + 34 + i * 24, wd, 24, { wt: 800, ls: -0.04, fill: t.ink });
    });
    s += txt(x2 + bw - 10, yMid + 18, 'Dieter Rams', 8.5, { wt: 500, fill: t.mute, anchor: 'end' });

    // 最下部：4連番号カード（01–04）
    const cardW = (iw - g * 3) / 4;
    const cardH = o.h - yBot - 44;
    const labels = [
      ['01', 'GRID SYSTEM', 'Structure & order'],
      ['02', 'ASYMMETRY', 'Dynamic balance'],
      ['03', 'TYPE DRIVEN', 'Bold hierarchy'],
      ['04', 'RESTRAINT', 'Limited color'],
    ];
    labels.forEach(([num, hd, sub], i) => {
      const cx = m + i * (cardW + g);
      s += `<rect x="${f(cx)}" y="${f(yBot)}" width="${f(cardW)}" height="${f(cardH)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
      s += txt(cx + 10, yBot + 32, num, 24, { wt: 800, ls: -0.04, fill: i === 3 ? t.primary : t.ink });
      s += `<line x1="${f(cx + 10)}" y1="${f(yBot + 42)}" x2="${f(cx + 28)}" y2="${f(yBot + 42)}" stroke="${t.ink}" stroke-width="2"/>`;
      s += txt(cx + 10, yBot + 62, hd, 9.5, { wt: 800, ls: 0.02, fill: t.ink });
      s += txt(cx + 10, yBot + 78, sub, 8.5, { wt: 400, fill: t.mute });
    });

    s += txt(o.w / 2, o.h - 18, 'CLARITY   |   ORDER   |   FUNCTION', 8.5, { mono: true, wt: 600, ls: 0.22, fill: t.ink, anchor: 'middle' });
    return wrapSvg(o.w, o.h, s, o);
  }

  // 17. ネオスイス断ち落とし構図 — Neo-Swiss Bleed & Invert (Pinterest pin_11)
  function stillBleedPoster(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'SHAPE\nTHE WAY\nPEOPLE\nSEE YOU.',
        kicker: 'STILL',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('sb');
    const splitX = o.w * 0.76;
    const hLineY = o.h * 0.905;
    const vLineX = o.w * 0.875;
    const midCx = splitX;
    const midCy = o.h * 0.585;
    const midR = 74;

    let fineArcs = '';
    for (let i = 0; i < 4; i++) {
      fineArcs += `<path d="${arcStrokePath(o.w * 0.52, hLineY, 178 - i * 20, 270, 360)}" fill="none" stroke="${t.ink}" stroke-width="1.35"/>`;
    }

    const lines = String(o.title).split('\n').slice(0, 4);
    let typ = '';
    // 左上ブランドマーク
    typ += txt(36, 54, o.kicker || 'STILL', 26, { wt: 800, ls: -0.04, fill: t.ink });
    typ += `<rect x="112" y="47" width="28" height="5.5" fill="${t.primary}"/>`;

    // 極太4行タイトル（最終行だけ主色強調）
    lines.forEach((ln, i) => {
      const isLast = i === lines.length - 1;
      const fs = Math.min(fitFont(ln, o.w * 0.62, 64, 0.62), 62);
      typ += txt(34, 198 + i * 56, ln, fs, { wt: 800, ls: -0.04, fill: isLast ? t.primary : t.ink });
    });
    typ += `<line x1="36" y1="406" x2="72" y2="406" stroke="${t.ink}" stroke-width="1.6"/>`;
    ['B R A N D', 'C O N T E N T', 'C A M P A I G N', 'D E S I G N'].forEach((wd, i) => {
      typ += txt(36, 434 + i * 18, wd, 10, { wt: 600, ls: 0.14, fill: t.ink });
    });

    const body =
      `<defs>` +
      `<clipPath id="${id}f"><rect width="${o.w}" height="${o.h}"/></clipPath>` +
      `<clipPath id="${id}L"><rect x="0" y="0" width="${f(splitX)}" height="${o.h}"/></clipPath>` +
      `<clipPath id="${id}R"><rect x="${f(splitX)}" y="0" width="${f(o.w - splitX)}" height="${o.h}"/></clipPath>` +
      `</defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}f)">` +
      `<circle cx="${f(o.w * 0.87)}" cy="${f(o.h * 0.02)}" r="${f(o.w * 0.42 * areaOf(o))}" fill="${t.primary}"/>` +
      `<circle cx="${f(o.w * 0.05)}" cy="${f(o.h * 0.96)}" r="${f(o.w * 0.37 * areaOf(o))}" fill="${t.primary}"/>` +
      `<rect x="${f(splitX)}" y="${f(o.h * 0.35)}" width="${f(o.w - splitX)}" height="${f(o.h * 0.39)}" fill="${t.ink}"/>` +
      `<rect x="${f(o.w * 0.515)}" y="${f(o.h * 0.59)}" width="${f(splitX - o.w * 0.515)}" height="${f(hLineY - o.h * 0.59)}" fill="${t.ink}"/>` +
      `<rect x="${f(o.w * 0.515)}" y="${f(hLineY)}" width="${f(o.w * 0.175)}" height="${f(o.h - hLineY)}" fill="${t.ink}"/>` +
      fineArcs +
      `<circle cx="${f(midCx)}" cy="${f(midCy)}" r="${f(midR)}" fill="${t.primary}" clip-path="url(#${id}L)"/>` +
      `<circle cx="${f(midCx)}" cy="${f(midCy)}" r="${f(midR)}" fill="${t.paper}" clip-path="url(#${id}R)"/>` +
      `<line x1="${f(vLineX)}" y1="0" x2="${f(vLineX)}" y2="${f(o.h)}" stroke="${t.ink}" stroke-width="1.35"/>` +
      `<line x1="${f(vLineX)}" y1="${f(o.h * 0.35)}" x2="${f(vLineX)}" y2="${f(o.h * 0.74)}" stroke="${t.paper}" stroke-width="1.35"/>` +
      `<line x1="34" y1="${f(hLineY)}" x2="${f(o.w - 30)}" y2="${f(hLineY)}" stroke="${t.ink}" stroke-width="1.35"/>` +
      `<circle cx="${f(o.w * 0.925)}" cy="${f(o.h * 0.85)}" r="18" fill="${t.ink}"/>` +
      typ +
      `</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 18. 数理幾何学・解析図版 — Geometric Analysis Plate (Pinterest pin_05)
  function beethovenAnalysisPlate(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'Geometric Analysis',
        subtitle: 'Proportional Arcs · 1 : 2 : 4 : 8 : 16',
        kicker: 'MODULAR RATIO · 11.25°',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ba');
    // 内側のポスター枠
    const px = 114;
    const py = 170;
    const pw = 372;
    const ph = 468;
    const cx = px + pw * 0.27;
    const cy = py + ph * 0.72;
    const u = 6.2 * areaOf(o);
    const panel = t.hair;

    let innerArcs = '';
    const spec = [
      { r0: 14, w: 1.8, a0: 45, a1: 146 },
      { r0: 17, w: 3.4, a0: 33.75, a1: 191.25 },
      { r0: 22, w: 6.4, a0: 11.25, a1: 213.75 },
      { r0: 31, w: 11.5, a0: 0, a1: 225 },
      { r0: 46, w: 20.5, a0: -11.25, a1: 180 },
    ];
    for (const b of spec) {
      innerArcs += `<path d="${annularSectorPath(cx, cy, b.r0 * u, (b.r0 + b.w) * u, b.a0, b.a1)}" fill="${t.ink}"/>`;
    }

    // 外側に突き抜ける赤い構築補助線（11.25°刻み＋同心軌道）
    let lines = `<g stroke="${t.primary}" stroke-width="0.6" fill="none">`;
    for (let k = 0; k < 16; k++) {
      const ang = k * 22.5;
      const [x2, y2] = polar(cx, cy, 345, ang);
      lines += `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    }
    [14, 18.8, 25.2, 36.7, 56.2].forEach((r) => {
      lines += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * u)}" stroke-dasharray="3 2.5"/>`;
    });
    lines += `<line x1="20" y1="${f(cy)}" x2="${o.w - 20}" y2="${f(cy)}" stroke-width="1"/>`;
    lines += `<line x1="${f(cx)}" y1="60" x2="${f(cx)}" y2="${o.h - 24}" stroke-width="1"/>`;
    lines += '</g>';

    // 比率ラベル 1 · 2 · 4 · 8 · 16
    const ratios = [
      [14.9, '1'],
      [18.7, '2'],
      [25.2, '4'],
      [36.7, '8'],
      [56.2, '16'],
    ];
    let labels = '';
    for (const [r, lb] of ratios) {
      const inPanel = cx + r * u > px && cx + r * u < px + pw;
      labels += `<rect x="${f(cx + r * u - 8)}" y="${f(cy - 8)}" width="16" height="16" fill="${inPanel ? panel : t.paper}"/>`;
      labels += txt(cx + r * u, cy + 4, lb, 10, { mono: true, wt: 700, fill: t.primary, anchor: 'middle' });
    }

    const body =
      `<defs><clipPath id="${id}p"><rect x="${px}" y="${py}" width="${pw}" height="${ph}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      // 上部タイポ
      txt(36, 60, o.title, fitFont(o.title, o.w * 0.5, 22, 0.56), { wt: 800, ls: -0.03, fill: t.ink }) +
      txt(36, 80, o.subtitle, 11, { mono: true, wt: 500, fill: t.mute }) +
      txt(o.w - 36, 56, o.kicker, 10, { mono: true, wt: 600, fill: t.primary, anchor: 'end' }) +
      txt(o.w - 36, 74, 'Mathematical rhythm built from', 10, { wt: 400, fill: t.mute, anchor: 'end' }) +
      txt(o.w - 36, 88, 'doubling concentric intervals.', 10, { wt: 400, fill: t.mute, anchor: 'end' }) +
      // 内側ポスター地
      `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${panel}"/>` +
      `<g clip-path="url(#${id}p)">${innerArcs}</g>` +
      // 内側タイトル
      txt(px + 20, cy - 30, 'beethoven', 22, { wt: 700, ls: -0.03, fill: t.ink }) +
      lines +
      labels +
      txt(cx + 12, py + 24, '11.25° module', 9.5, { mono: true, wt: 600, fill: t.primary });
    return wrapSvg(o.w, o.h, body, o);
  }

  // 19. 超巨大数字×多段索引 — Macro Numeral Index
  function macroNumeralIndex(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        number: '26',
        title: 'Form &\nProportion',
        kicker: 'INDEX / SWISS ARCHIVE',
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('mn');
    const m = 30;
    const iw = o.w - m * 2;
    const numStr = String(o.number || '26').slice(0, 3);
    const numSize = (numStr.length <= 2 ? 430 : 300) * Math.min(1.08, areaOf(o));

    let s = `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>`;
    s += `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 上部インデックスバー
    s += txt(m, 44, o.kicker, 10, { mono: true, wt: 600, ls: 0.1, fill: t.ink });
    s += txt(o.w - m, 44, 'ZÜRICH · CH', 10, { mono: true, wt: 600, ls: 0.1, fill: t.primary, anchor: 'end' });
    s += `<line x1="${m}" y1="58" x2="${o.w - m}" y2="58" stroke="${t.ink}" stroke-width="2"/>`;

    // 超巨大ナンバー（わずかに右端へ迫る迫力）
    s += `<g clip-path="url(#${id}c)">`;
    s += txt(m - 22, 424, numStr, numSize, { wt: 800, ls: -0.07, fill: t.primary });
    s += '</g>';

    // 水平・垂直の構造ルールと2段の索引ブロック
    const yRule = 452;
    s += `<line x1="${m}" y1="${yRule}" x2="${o.w - m}" y2="${yRule}" stroke="${t.ink}" stroke-width="1.5"/>`;
    s += `<line x1="${f(m + iw * 0.48)}" y1="${yRule}" x2="${f(m + iw * 0.48)}" y2="${o.h - 42}" stroke="${t.ink}" stroke-width="1"/>`;

    const tLines = String(o.title).split('\n').slice(0, 2);
    tLines.forEach((ln, i) => {
      s += txt(m, yRule + 46 + i * 40, ln, fitFont(ln, iw * 0.46, 36, 0.58), { wt: 800, ls: -0.04, fill: t.ink });
    });
    s += txt(m, yRule + 150, 'Scale contrast 12:1', 11, { mono: true, wt: 600, fill: t.mute });
    s += txt(m, yRule + 168, 'Flush left · Strict rules', 11, { mono: true, wt: 400, fill: t.mute });

    // 右カラム：索引テーブル
    const rx = m + iw * 0.52;
    const rows = [
      ['01', 'Modular Grid', '12 col'],
      ['02', 'Optical Ratio', '1 : 1.414'],
      ['03', 'Baseline Unit', '8 pt'],
      ['04', 'Color Limit', '2 + Paper'],
      ['05', 'Alignment', 'Flush Left'],
    ];
    rows.forEach(([k, label, val], i) => {
      const ry = yRule + 34 + i * 44;
      s += txt(rx, ry, k, 10, { mono: true, wt: 700, fill: t.primary });
      s += txt(rx + 28, ry, label, 12.5, { wt: 700, fill: t.ink });
      s += txt(o.w - m, ry, val, 10.5, { mono: true, wt: 500, fill: t.mute, anchor: 'end' });
      s += `<line x1="${f(rx)}" y1="${f(ry + 14)}" x2="${o.w - m}" y2="${f(ry + 14)}" stroke="${t.hair}" stroke-width="1"/>`;
    });

    return wrapSvg(o.w, o.h, s, o);
  }

  // 20. モノグラム格子システム — Crouwel / Vignelli Letter Grid
  function monogramTileSystem(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'SWISSGRID',
        kicker: 'MODULAR TYPE SYSTEM · 3×4',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 56;
    const cols = 3;
    const rows = 4;
    const topY = 66;
    const cell = Math.min((o.w - m * 2) / cols, (o.h - topY - 46) / rows);
    const gridW = cell * cols;
    const gridH = cell * rows;
    const startX = (o.w - gridW) / 2;
    const raw = String(o.title || 'SWISSGRID')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const chars = raw.padEnd(9, ' ').slice(0, 9).split('');

    // 12セルのうち9セルに文字、3セルに純粋な幾何学シンボルを配置
    const layout = [
      { kind: 'char', idx: 0, bg: t.ink },
      { kind: 'char', idx: 1, bg: t.paper },
      { kind: 'sym', sym: 'circle', bg: t.primary },
      { kind: 'char', idx: 2, bg: t.paper },
      { kind: 'char', idx: 3, bg: t.primary },
      { kind: 'char', idx: 4, bg: t.paper },
      { kind: 'sym', sym: 'diag', bg: t.ink },
      { kind: 'char', idx: 5, bg: t.paper },
      { kind: 'char', idx: 6, bg: t.ink },
      { kind: 'char', idx: 7, bg: t.paper },
      { kind: 'char', idx: 8, bg: t.paper },
      { kind: 'sym', sym: 'cross', bg: t.secondary },
    ];
    // seed でロールシフト（系統的変化）
    const shift = ((o.seed - 1) * 2) % layout.length;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;
    s += txt(startX, 40, o.kicker, 10, { mono: true, wt: 600, ls: 0.12, fill: t.ink });
    s += txt(startX + gridW, 40, `SEED 0${o.seed}`, 10, { mono: true, wt: 600, ls: 0.1, fill: t.primary, anchor: 'end' });
    s += `<line x1="${f(startX)}" y1="52" x2="${f(startX + gridW)}" y2="52" stroke="${t.ink}" stroke-width="1.5"/>`;

    let charPtr = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const spec = layout[(i + shift) % layout.length];
        const x = startX + c * cell;
        const y = topY + r * cell;
        const bg = spec.bg;
        const fg = bg === t.paper ? t.ink : onT(t, bg);

        s += `<rect x="${f(x)}" y="${f(y)}" width="${f(cell)}" height="${f(cell)}" fill="${bg}" stroke="${t.ink}" stroke-width="1"/>`;
        if (spec.kind === 'char') {
          const ch = chars[charPtr % chars.length] || '·';
          charPtr++;
          s += txt(x + cell * 0.5, y + cell * 0.72, ch, cell * 0.68, { wt: 800, ls: -0.04, fill: fg, anchor: 'middle' });
        } else if (spec.sym === 'circle') {
          s += `<circle cx="${f(x + cell / 2)}" cy="${f(y + cell / 2)}" r="${f(cell * 0.34 * Math.min(1.3, areaOf(o)))}" fill="${fg}"/>`;
        } else if (spec.sym === 'diag') {
          s += `<polygon points="${f(x)},${f(y + cell)} ${f(x + cell)},${f(y)} ${f(x + cell)},${f(y + cell)}" fill="${t.primary}"/>`;
        } else {
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const arm = cell * 0.28;
          const bar = cell * 0.12;
          s += `<rect x="${f(cx - bar / 2)}" y="${f(cy - arm)}" width="${f(bar)}" height="${f(arm * 2)}" fill="${fg}"/>`;
          s += `<rect x="${f(cx - arm)}" y="${f(cy - bar / 2)}" width="${f(arm * 2)}" height="${f(bar)}" fill="${fg}"/>`;
        }
      }
    }

    const footY = topY + gridH + 26;
    s += txt(startX, footY, 'CROUWEL / VIGNELLI LINEAGE', 9, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    s += txt(startX + gridW, footY, '3 × 4 CELL', 9, { mono: true, wt: 600, ls: 0.1, fill: t.mute, anchor: 'end' });
    return wrapSvg(o.w, o.h, s, o);
  }

  // 23. 段階フェード・スタック組版 — Gradated Editorial Stack (Raindrop 1955017955 / 1668360679 · de_fav#44)
  function fadeStackEditorial(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'Observe\nReframe\nCreate\nGrow',
        number: '02',
        kicker: 'PROCESS / RI.STUDIO',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const m = 34;
    const iw = o.w - m * 2;
    const gridTop = 76;
    const gridH = 408;
    const cw = iw / 4;
    const rh = gridH / 5;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 淡い 4×5 構造グリッド線＋交点ノード円3点
    s += `<g stroke="${t.hair}" stroke-width="0.6" fill="none">`;
    s += `<rect x="${m}" y="${gridTop}" width="${f(iw)}" height="${gridH}"/>`;
    for (let c = 1; c < 4; c++) s += `<line x1="${f(m + c * cw)}" y1="${gridTop}" x2="${f(m + c * cw)}" y2="${gridTop + gridH}"/>`;
    for (let r = 1; r < 5; r++) s += `<line x1="${m}" y1="${f(gridTop + r * rh)}" x2="${o.w - m}" y2="${f(gridTop + r * rh)}"/>`;
    s += '</g>';
    [
      [1, 1],
      [4, 2],
      [1, 4],
    ].forEach(([gc, gr]) => {
      s += `<circle cx="${f(m + gc * cw)}" cy="${f(gridTop + gr * rh)}" r="4.5" fill="${t.primary}"/>`;
    });

    // 上部ユーティリティバー
    s += txt(m, 44, o.kicker || 'PROCESS / RI.STUDIO', 10, { mono: true, wt: 600, ls: 0.1, fill: t.mute });
    s += txt(o.w - m, 44, '01 — 04', 10, { mono: true, wt: 700, ls: 0.08, fill: t.ink, anchor: 'end' });
    s += `<line x1="${m}" y1="60" x2="${o.w - m}" y2="60" stroke="${t.ink}" stroke-width="1.2"/>`;

    // 中段左カラム：番号＋小見出し＋本文3行＋角丸なしミニタグ
    const numLabel = String(o.number || '').trim() || '02';
    s += txt(m + 8, 126, `PHASE ${numLabel}`, 11, { mono: true, wt: 700, ls: 0.08, fill: t.primary });
    s += txt(m + 8, 162, 'Design the', 18, { wt: 800, ls: -0.03, fill: t.ink });
    s += txt(m + 8, 184, 'right question.', 18, { wt: 800, ls: -0.03, fill: t.ink });
    ['Structuring complex', 'systems through clear', 'typographic hierarchy.'].forEach((ln, i) => {
      s += txt(m + 8, 222 + i * 16, ln, 10.5, { wt: 400, fill: t.mute });
    });
    s += `<rect x="${m + 8}" y="286" width="76" height="24" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(m + 46, 302, 'RESEARCH', 9, { mono: true, wt: 600, ls: 0.08, fill: t.ink, anchor: 'middle' });
    s += `<rect x="${m + 92}" y="286" width="68" height="24" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(m + 126, 302, 'SYSTEM', 9, { mono: true, wt: 600, ls: 0.08, fill: t.ink, anchor: 'middle' });

    // 中段右カラム：最大4語の段階フェードスタック
    const rawLines = String(o.title || '')
      .trim()
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 4);
    const lines = rawLines.length ? rawLines : ['Observe', 'Reframe', 'Create', 'Grow'];
    const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
    const fs = Math.min(fitFont(longest, 305, 68, 0.56), 68);
    const lh = fs * 1.14;
    const stackSpan = (lines.length - 1) * lh;
    const startY = 148 + Math.max(0, (250 - stackSpan) * 0.35);
    const activeIdx = ((o.seed || 1) - 1) % lines.length;
    const rx = 242;

    lines.forEach((ln, i) => {
      const dist = Math.abs(i - activeIdx);
      // 濃さは透明度でなく配色の段で落とす（墨 → 中間の灰 → 罫の色）
      const tone = dist === 0 ? t.ink : dist === 1 ? t.mute : t.hair;
      const ly = startY + i * lh;
      if (dist === 0) {
        s += `<rect x="${rx - 14}" y="${f(ly - fs * 0.36)}" width="6" height="6" fill="${t.primary}"/>`;
      }
      s += txt(rx, ly, ln, fs, { wt: 800, ls: -0.045, fill: tone });
    });

    // 下部：1px 横罫インデックス表（malvah.co/studio 着想）
    const rows = [
      ['01', 'Strategy', 'Audit'],
      ['02', 'Architecture', 'Grid'],
      ['03', 'Identity', 'Type'],
      ['04', 'System', 'Motion'],
    ];
    const tY0 = 524;
    const rowH = 44;
    s += `<line x1="${m}" y1="${tY0 - 12}" x2="${o.w - m}" y2="${tY0 - 12}" stroke="${t.ink}" stroke-width="1.2"/>`;
    rows.forEach(([idx, key, val], i) => {
      const ry = tY0 + i * rowH + 18;
      s += txt(m, ry, idx, 10.5, { mono: true, wt: 700, fill: i === activeIdx ? t.primary : t.mute });
      s += txt(m + 42, ry, key, 14, { wt: 700, fill: t.ink });
      s += txt(o.w - m, ry, val, 11, { mono: true, wt: 500, fill: t.mute, anchor: 'end' });
      s += `<line x1="${m}" y1="${f(ry + 16)}" x2="${o.w - m}" y2="${f(ry + 16)}" stroke="${t.hair}" stroke-width="1"/>`;
    });

    return wrapSvg(o.w, o.h, s, o);
  }

  // 24. エッジ計数マニフェスト — Utilitarian Edge Tension (de_fav#26 · Raindrop 1860374754 / 1652559318)
  function utilitarianEdgeGrid(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'Be Irregular.',
        subtitle: 'Answers from errors.\nMaking is thinking.\nThink personal.',
        number: '24',
        kicker: 'ARCHIVE / STATEMENT',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ue');
    const axisX = 84;
    const rx = 122;
    const numStr = (String(o.number || '').trim() || '24').slice(0, 3);
    const numSize = numStr.length <= 2 ? 132 : 104;
    const tLines = (String(o.title || '').trim() || 'Be Irregular.').split('\n').slice(0, 2);
    const sLines = (String(o.subtitle || '').trim() || 'Answers from errors.\nMaking is thinking.\nThink personal.')
      .split('\n')
      .slice(0, 3);
    const accentText = onT(t, t.accent);

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 淡いユーティリティ補助線・座標十字マーク
    s += `<line x1="0" y1="352" x2="${o.w}" y2="352" stroke="${t.hair}" stroke-width="0.8"/>`;
    s += `<line x1="396" y1="352" x2="396" y2="624" stroke="${t.hair}" stroke-width="0.8"/>`;
    [
      [42, 48],
      [396, 352],
      [560, 352],
    ].forEach(([cx, cy]) => {
      s += `<line x1="${cx - 6}" y1="${cy}" x2="${cx + 6}" y2="${cy}" stroke="${t.mute}" stroke-width="1"/>`;
      s += `<line x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 6}" stroke="${t.mute}" stroke-width="1"/>`;
    });
    s += txt(24, 62, '00', 9, { mono: true, wt: 600, fill: t.mute });
    s += txt(24, 342, '01', 9, { mono: true, wt: 600, fill: t.mute });

    // 左端垂直軸線（天から地まで貫通）
    s += `<line x1="${axisX}" y1="0" x2="${axisX}" y2="${o.h}" stroke="${t.ink}" stroke-width="1.2"/>`;

    // 上部右エリア：kicker + 12本放射スリット極小エンブレム
    s += txt(rx, 58, o.kicker || 'ARCHIVE / STATEMENT', 10, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    const ex = o.w - 52;
    const ey = 58;
    for (let a = 0; a < 12; a++) {
      const deg = a * 30 + ((o.seed || 1) - 1) * 15;
      const [x1, y1] = polar(ex, ey, 6, deg);
      const [x2, y2] = polar(ex, ey, 18, deg);
      s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${a % 4 === 0 ? t.primary : t.ink}" stroke-width="2.2"/>`;
    }

    // 主見出し＋サブコピー
    let ty = 148;
    tLines.forEach((ln, i) => {
      const fs = Math.min(fitFont(ln, 430, 56, 0.54), 56);
      s += txt(rx, ty + i * (fs * 1.06), ln, fs, { wt: 800, ls: -0.045, fill: t.ink });
    });
    sLines.forEach((ln, i) => {
      s += txt(rx, 248 + i * 20, ln, 13.5, { wt: 500, fill: t.ink });
    });

    // 中央主役：両端アンカー巨大カウンター（marioroudil.com 着想）
    const cyNum = 472;
    s += txt(16, cyNum, numStr, numSize, { wt: 800, ls: -0.055, fill: t.ink });
    s += txt(o.w - 16, cyNum, `/${numStr}`, numSize, { wt: 800, ls: -0.055, fill: t.primary, anchor: 'end' });
    s += `<line x1="286" y1="434" x2="314" y2="434" stroke="${t.ink}" stroke-width="1.5"/>`;
    s += `<circle cx="300" cy="434" r="3" fill="${t.primary}"/>`;

    // 中段右寄り下部のアクセント区画ブロック（de_fav#26 着想）
    s += `<rect x="396" y="520" width="170" height="${f(74 * areaOf(o))}" fill="${t.accent}"/>`;
    s += txt(410, 544, '1A · GRID', 10, { mono: true, wt: 700, ls: 0.1, fill: accentText });
    s += txt(410, 580, `SEED 0${o.seed || 1}`, 10, { mono: true, wt: 600, ls: 0.08, fill: accentText });
    s += `<path d="M542 536h8v2h-8v8h-2v-8h-8v-2h8v-8h2z" fill="${accentText}"/>`;

    // 最下部：Mission ラベル＋マルチカラー・セグメント水平バー＋マニフェスト
    const bx = rx;
    const bw = o.w - 34 - rx;
    s += txt(bx, 646, 'Mission', 11, { mono: true, wt: 700, ls: 0.06, fill: t.ink });
    const barSegs = [
      [0.14, t.secondary],
      [0.12, t.accent],
      [0.24, t.primary],
      [0.50, t.ink],
    ];
    let curX = bx;
    for (const [r, col] of barSegs) {
      const sw = bw * r;
      s += `<rect x="${f(curX)}" y="658" width="${f(sw)}" height="5" fill="${col}"/>`;
      curX += sw;
    }
    s += txt(bx, 686, 'Clarity through objective mathematical order.', 11.5, { wt: 500, fill: t.mute });

    const body = `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs><g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // ---------- 全24種メタデータ登録 ----------
  const FORMS = [
    // Part A: 純粋幾何・構造図形 (12)
    {
      id: 'beethoven-arcs',
      no: '01',
      name: '等比同心円弧',
      nameEn: 'Beethoven Ratio Arcs',
      category: 'geometry',
      family: 'Mathematical Arc',
      origin: 'Josef Müller-Brockmann (1955) · Pinterest解析図',
      principles: ['等比数列 1:2:4:8:16', '11.25°角度モジュール', '画面外中心オフセット'],
      render: beethovenArcs,
    },
    {
      id: 'musica-viva-bars',
      no: '02',
      name: '斜交ダイナミック・バー',
      nameEn: 'Oblique Rhythm Bars',
      category: 'geometry',
      family: 'Diagonal Progression',
      origin: 'Josef Müller-Brockmann Musica Viva · Pinterest',
      principles: ['45°斜交軸', '階段状カットエッジ', '大余白の緊張感'],
      render: musicaVivaBars,
    },
    {
      id: 'lunar-phases',
      no: '03',
      name: '満ち欠けモジュラー円弧',
      nameEn: 'Zero-Gap Lunar Matrix',
      category: 'geometry',
      family: 'Modular Arc',
      origin: 'Swiss Modular Posters · Pinterest',
      principles: ['直径完全一致', '極細スリット', '位相リズム'],
      render: lunarPhases,
    },
    {
      id: 'truchet-ribbons',
      no: '04',
      name: '多重同心トルシェ・リボン',
      nameEn: 'Polyphonic Truchet Weave',
      category: 'geometry',
      family: 'Serial Weave',
      origin: 'Beethoven Homage · Pinterest / Truchet',
      principles: ['4重同心1/4円弧', '白スリット連結', '非対称の抜け'],
      render: truchetRibbons,
    },
    {
      id: 'lohse-vortex',
      no: '05',
      name: '系統的回転正方形',
      nameEn: 'Lohse Systematic Vortex',
      category: 'geometry',
      family: 'Concrete Art',
      origin: 'Richard Paul Lohse / Max Bill · swissstyleposters',
      principles: ['内接縮小比 1/(cosθ+sinθ)', '一定回転角ステップ', '3色交互反転'],
      render: lohseVortex,
    },
    {
      id: 'gestalt-cutout',
      no: '06',
      name: 'ゲシュタルト切欠き円',
      nameEn: 'Negative Closure Cutout',
      category: 'geometry',
      family: 'Negative Space',
      origin: 'Tristan Cognet · Pinterest (indexlove/de_fav#82)',
      pinterest: ['indexlove/de_fav#82'],
      principles: ['見えない中央黄金矩形', '図と地の反転', '閉合の錯視'],
      render: gestaltCutout,
    },
    {
      id: 'split-inversion',
      no: '07',
      name: '境界反転コンポジション',
      nameEn: 'Neo-Swiss Split Inversion',
      category: 'geometry',
      family: 'Neo-Swiss',
      origin: 'Neo-Swiss / Bauhaus · Pinterest',
      principles: ['フレーム断ち落とし大円', '境界線上での色反転', '1px十字構築線'],
      render: splitInversion,
    },
    {
      id: 'halftone-field',
      no: '08',
      name: '数理ハーフトーン勾配',
      nameEn: 'Objective Halftone Ramp',
      category: 'geometry',
      family: 'Dot Progression',
      origin: 'Swiss Editorial / Maxime Heckel',
      principles: ['客観的ドット成長曲線', '閾値2色切替', '正方形格子吸着'],
      render: halftoneField,
    },
    {
      id: 'kinetic-slits',
      no: '09',
      name: '等差スリット波動',
      nameEn: 'Optical Slit Modulation',
      category: 'geometry',
      family: 'Optical Rhythm',
      origin: 'Armin Hofmann / Poster Atlas 05',
      principles: ['連続バー幅変調', '単色＋1帯アクセント', '静的光学モーション'],
      render: kineticSlits,
    },
    {
      id: 'quarter-op-grid',
      no: '10',
      name: 'クォーター・オプティカル格子',
      nameEn: 'Swiss Quarter Panels',
      category: 'geometry',
      family: 'Modular Tile',
      origin: 'Karl Gerstner / swissstyleposters',
      principles: ['2トーン格子', '1/4円連続結合', '系統的回転ルール'],
      render: quarterOpGrid,
    },
    {
      id: 'field-sphere-waves',
      no: '11',
      name: 'スイス・ウェーブ帯場',
      nameEn: 'Field Sphere Optical Waves',
      category: 'geometry',
      family: 'Optical Wave',
      origin: 'Pinterest indexlove/de_abstractgraphic#03 · Raindrop 1787370724',
      pinterest: ['indexlove/de_abstractgraphic#03'],
      raindrop: ['1787370724'],
      principles: ['28本可変太さポリゴン帯', 'ガウス包絡ウェーブ', '単色高密度リズム'],
      render: fieldSphereWaves,
    },
    {
      id: 'topology-ribbon-mesh',
      no: '12',
      name: 'トポロジー・リボンメッシュ',
      nameEn: 'Parametric Ruled Mesh',
      category: 'geometry',
      family: 'Parametric Topology',
      origin: 'Pinterest indexlove/de_topology#05/#06 · Raindrop 1652559318',
      pinterest: ['indexlove/de_topology#05', 'indexlove/de_topology#06'],
      raindrop: ['1652559318'],
      principles: ['42本媒介変数ルーリング曲面', '3色帯グラデーション', '四隅テクニカル記号'],
      render: topologyRibbonMesh,
    },

    // Part B: 文字×図形レイアウト構図 (12)
    {
      id: 'zurich-grid-poster',
      no: '13',
      name: 'チューリッヒ・グリッドポスター',
      nameEn: 'Zürich 4-Col Grid Poster',
      category: 'layout',
      family: 'Classic Swiss',
      origin: 'F08 (Swiss grid — Zürich) · Pinterest indexlove/de_fav#02',
      pinterest: ['indexlove/de_fav#02'],
      principles: ['4段非対称グリッド', 'タイト行間極太見出し', 'スイスクロス＋ドット行列'],
      render: zurichGridPoster,
    },
    {
      id: 'simplicity-arcs-type',
      no: '14',
      name: '巨大半円×全幅タイポ',
      nameEn: 'Simplicity Arcs & Giant Type',
      category: 'layout',
      family: 'Classic Swiss',
      origin: 'F09 (Swiss Design — Simplicity) · Pinterest indexlove/de_fav#30',
      pinterest: ['indexlove/de_fav#30'],
      principles: ['上部45%半円モジュール', '中央の深い余白', '下端全幅ビッグタイポ'],
      render: simplicityArcsType,
    },
    {
      id: 'kelman-visible-grid',
      no: '15',
      name: '可視ベースライン＆モジュール罫',
      nameEn: 'Visible Baseline Grid System',
      category: 'layout',
      family: 'Grid as Ornament',
      origin: 'F10 (Stephen Kelman — typografie schweizer)',
      principles: ['8uベースライン罫の可視化', '4×6赤モジュール枠', 'L字色面吸着'],
      render: kelmanVisibleGrid,
    },
    {
      id: 'strawinsky-diagonal',
      no: '16',
      name: '斜交軸タイポグラフィ',
      nameEn: 'Oblique Axis Typography (28°)',
      category: 'layout',
      family: 'Dynamic Swiss',
      origin: 'Josef Müller-Brockmann Strawinsky (1955) · Pinterest',
      principles: ['28°斜交直交グリッド', '軸線へ吸着する見出し', '同角度プログラム表'],
      render: strawinskyDiagonal,
    },
    {
      id: 'orbit-type-split',
      no: '17',
      name: '同心軌道タイポ分割',
      nameEn: 'Awwwards Concentric Orbit Split',
      category: 'layout',
      family: 'Contemporary Web',
      origin: 'Awwwards SOTD 2026 · Raindrop 1787362351 (The Content Architecture)',
      raindrop: ['1787362351'],
      principles: ['明暗2分割ヒーロー', '同心円textPath軌道', '等幅マイクロUI'],
      render: orbitTypeSplit,
    },
    {
      id: 'quad-specimen-sheet',
      no: '18',
      name: '4象限標本シート',
      nameEn: 'Swiss Manifesto Quad Sheet',
      category: 'layout',
      family: 'Editorial Index',
      origin: 'Swiss International Style · Pinterest',
      principles: ['1px黒枠の4象限標本', '黄金比・対角スラッシュ', '4連番号カード'],
      render: quadSpecimenSheet,
    },
    {
      id: 'still-bleed-poster',
      no: '19',
      name: 'ネオスイス断ち落とし構図',
      nameEn: 'Neo-Swiss Bleed & Invert Poster',
      category: 'layout',
      family: 'Neo-Swiss',
      origin: 'Neo-Swiss Graphic · Pinterest',
      principles: ['対角断ち落とし大円', '最終行アクセント強調', '境界色反転円＋1px十字'],
      render: stillBleedPoster,
    },
    {
      id: 'beethoven-analysis-plate',
      no: '20',
      name: '数理幾何学・解析図版',
      nameEn: 'Geometric Analysis Plate',
      category: 'layout',
      family: 'Technical Editorial',
      origin: 'Kimberly Elam / Müller-Brockmann · Pinterest',
      principles: ['赤コンストラクション線', '11.25°放射角度目盛り', '比率数値インライン注釈'],
      render: beethovenAnalysisPlate,
    },
    {
      id: 'macro-numeral-index',
      no: '21',
      name: '超巨大数字×多段索引',
      nameEn: 'Macro Numeral & Micro Index',
      category: 'layout',
      family: 'Macro / Micro Type',
      origin: 'Poster Atlas Preset B+C · swissstyleposters',
      principles: ['スケール対比 12:1', '巨大数字クロップ', '2段構造テーブル'],
      render: macroNumeralIndex,
    },
    {
      id: 'monogram-tile-system',
      no: '22',
      name: 'モノグラム格子システム',
      nameEn: 'Crouwel / Vignelli Letter Grid',
      category: 'layout',
      family: 'Modular Typography',
      origin: 'Wim Crouwel / Massimo Vignelli · swissstyleposters',
      principles: ['3×4セル1字構成', '反転塗り＋幾何記号挿入', 'シード系統シフト'],
      render: monogramTileSystem,
    },
    {
      id: 'fade-stack-editorial',
      no: '23',
      name: '段階フェード・スタック組版',
      nameEn: 'Gradated Editorial Stack',
      category: 'layout',
      family: 'Gradated Editorial',
      origin: 'Raindrop 1955017955 (rikoutaku) · 1668360679 (malvah) · Pinterest de_fav#44',
      raindrop: ['1955017955', '1668360679'],
      pinterest: ['indexlove/de_fav#44'],
      principles: ['4×5グリッド＋交点ノード', '4語段階の色の減衰（墨→灰→罫）', '1px横罫インデックス表'],
      render: fadeStackEditorial,
    },
    {
      id: 'utilitarian-edge-grid',
      no: '24',
      name: 'エッジ計数マニフェスト',
      nameEn: 'Utilitarian Edge Tension',
      category: 'layout',
      family: 'Utilitarian Edge',
      origin: 'Pinterest indexlove/de_fav#26 · Raindrop 1860374754 · 1652559318',
      pinterest: ['indexlove/de_fav#26'],
      raindrop: ['1860374754', '1652559318'],
      principles: ['両端アンカー巨大カウンター', '縦軸貫通＋多色セグメントバー', '12放射スリット記号'],
      render: utilitarianEdgeGrid,
    },
  ];

  // 色の割り当て（配色の役割の入れ替え）。キーが新しい役割、値が元の配色のどの色を使うか
  const ARRANGEMENTS = {
    base: {},
    swap: { primary: 'secondary', secondary: 'primary' },
    'ink-primary': { ink: 'primary', primary: 'ink' },
    'ink-secondary': { ink: 'secondary', secondary: 'ink' },
    rotate: { ink: 'primary', primary: 'secondary', secondary: 'ink' },
    'rotate-back': { ink: 'secondary', primary: 'ink', secondary: 'primary' },
    invert: { paper: 'ink', ink: 'paper', mute: 'hair', hair: 'mute' },
    'invert-swap': { paper: 'ink', ink: 'paper', mute: 'hair', hair: 'mute', primary: 'secondary', secondary: 'primary' },
  };

  function arrange(tokens, how) {
    const t = T(tokens);
    const out = Object.assign({}, t);
    for (const [k, src] of Object.entries(ARRANGEMENTS[how] || {})) out[k] = t[src];
    return out;
  }

  // 割り当てが使えるか：墨（文字）と紙の明暗差 4.5 以上（WCAG AA）
  function arrangeOk(tokens) {
    return contrast(tokens.ink, tokens.paper) >= 4.5;
  }

  function cleanOpts(opts) {
    const o = {};
    for (const [k, v] of Object.entries(opts || {})) if (v !== undefined && v !== null) o[k] = v;
    if ('seed' in o) {
      const n = Math.floor(Number(o.seed));
      o.seed = Number.isFinite(n) && n >= 1 ? Math.min(n, 9999) : 1;
    }
    o.tokens = o.arrange ? arrange(o.tokens, o.arrange) : T(o.tokens);
    return o;
  }

  function render(id, opts) {
    const def = FORMS.find((item) => item.id === id);
    if (!def) throw new Error(`SwissFormKit: unknown form id "${id}"`);
    const o = cleanOpts(opts);
    CUR = o.tokens;
    try {
      return def.render(o);
    } finally {
      CUR = null;
    }
  }

  const API = {
    version: '1.2.0',
    PRESETS,
    FORMS,
    ARRANGEMENTS,
    render,
    arrange,
    arrangeOk,
    contrast,
    onColor,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  root.SwissFormKit = API;
})(typeof window !== 'undefined' ? window : globalThis);
