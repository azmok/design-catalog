/* Swiss Form Kit v1.2.0 — スイスデザイン＆あずま特選 SVG コレクション（全34種・12配色）
 * おジェ（Antigravity）・2026-12-18
 * 依存ゼロ。すべての部品は純粋な SVG 文字列を返す。
 * - Part A (01–17): 純粋幾何・構造・ジェネラティブ図形（文字なし・背景/ヒーロー/グラフィック素材）
 * - Part B (18–34): 文字×図形レイアウト構図（タイトル・番号・キャプション編集可能）
 * 正本はこの1本。AI 用 spec.json は tools/export-spec.mjs でここから自動生成する。
 */
(function (root) {
  'use strict';

  // ---------- カラープリセット（12種） ----------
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
    'neural-aurora': {
      name: 'Neural Aurora',
      paper: '#EFEAE4',
      ink: '#12131A',
      primary: '#3B28FF',
      secondary: '#FF4F8B',
      accent: '#00B8B0',
      mute: '#67646E',
      hair: '#D6D0C8',
    },
    'electric-mag': {
      name: 'Electric Mag',
      paper: '#F5F4EE',
      ink: '#121216',
      primary: '#E61C5D',
      secondary: '#1B36D1',
      accent: '#F2E205',
      mute: '#5F5D66',
      hair: '#D5D3CA',
    },
  };

  // ---------- 共通ユーティリティ ----------
  const FONT_SANS = "'Inter Tight', 'Inter', 'Noto Sans JP', 'Noto Sans CJK JP', 'Helvetica Neue', Helvetica, Arial, sans-serif";
  const FONT_MONO = "'JetBrains Mono', 'SFMono-Regular', ui-monospace, Menlo, monospace";

  const T = (tok) => Object.assign({}, PRESETS['zurich-red'], tok || {});
  const f = (n) => Math.round(n * 100) / 100;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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
    return `<text x="${f(x)}" y="${f(y)}" font-family="${fam}" font-size="${f(size)}" font-weight="${wt}" fill="${o.fill || '#111111'}"${ls}${anchor}${op}${tr}>${esc(content)}</text>`;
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
    const unit = Math.min(o.w, o.h) * 0.017;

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
    let guides = `<g stroke="${t.hair}" stroke-width="0.7" opacity="0.75">`;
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
        bars += `<rect x="${f(cur)}" y="${f(tr.y)}" width="${f(len)}" height="${f(tr.h)}" fill="${col}"/>`;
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
    const sw = s * 0.135;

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
    const baseSize = Math.min(o.w, o.h) * 0.82;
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

    const circles = [
      { cx: bx + bw * 0.12, cy: by + bh * 0.1, r: o.w * 0.21, col: t.ink },
      { cx: bx + bw * 0.88, cy: by + bh * 0.06, r: o.w * 0.14, col: t.primary },
      { cx: bx + bw * 0.05, cy: by + bh * 0.92, r: o.w * 0.13, col: t.primary },
      { cx: bx + bw * 0.85, cy: by + bh * 0.88, r: o.w * 0.22, col: t.ink },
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
      `<circle cx="${f(o.w * 0.88)}" cy="${f(o.h * 0.04)}" r="${f(o.w * 0.42)}" fill="${t.primary}"/>` +
      // 左下の断ち落とし大円（主色）
      `<circle cx="${f(o.w * 0.05)}" cy="${f(o.h * 0.96)}" r="${f(o.w * 0.36)}" fill="${t.primary}"/>` +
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
    const maxR = Math.min(cw, ch) * 0.47;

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
      const bw = slot * clamp(wave, 0.12, 0.9);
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
      const baseThick = (1.6 + 9.9 * Math.pow(v, 0.95)) * scaleY;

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
      const op = isEdge ? 0.88 : isCore ? 0.72 : 0.45 + 0.4 * Math.sin(u * Math.PI);
      curves += `<path d="${d}" fill="none" stroke="${col}" stroke-width="0.95" stroke-opacity="${f(op)}"/>`;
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

  // 13. ニューラル発光オーラ — Neural Glow & Halftone Field (de_abstractgraphic#01, Raindrop 1860376057)
  function neuralHalftoneAura(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('na');
    const fx = o.w * (0.48 + (R() - 0.5) * 0.14);
    const fy = o.h * (0.50 + (R() - 0.5) * 0.14);
    const sx = fx - 44 + (R() - 0.5) * 32;
    const sy = fy - 128 + (R() - 0.5) * 28;
    const ax = fx + 46 + (R() - 0.5) * 30;
    const ay = fy + 64 + (R() - 0.5) * 28;

    const defs =
      `<defs>` +
      `<clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath>` +
      `<filter id="${id}f" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="30"/></filter>` +
      `<radialGradient id="${id}g1" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0%" stop-color="${t.primary}" stop-opacity="0.92"/>` +
      `<stop offset="52%" stop-color="${t.primary}" stop-opacity="0.38"/>` +
      `<stop offset="100%" stop-color="${t.primary}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="${id}g2" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0%" stop-color="${t.secondary}" stop-opacity="0.88"/>` +
      `<stop offset="55%" stop-color="${t.secondary}" stop-opacity="0.32"/>` +
      `<stop offset="100%" stop-color="${t.secondary}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="${id}g3" cx="50%" cy="50%" r="50%">` +
      `<stop offset="0%" stop-color="${t.accent}" stop-opacity="0.82"/>` +
      `<stop offset="55%" stop-color="${t.accent}" stop-opacity="0.22"/>` +
      `<stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>` +
      `</defs>`;

    let aura = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;
    // 構造計測円と軸線
    aura += `<g stroke="${t.hair}" stroke-width="0.9" fill="none">`;
    [118, 192, 268].forEach((r) => {
      aura += `<circle cx="${f(fx)}" cy="${f(fy)}" r="${r}"/>`;
    });
    aura += `<line x1="${f(fx)}" y1="48" x2="${f(fx)}" y2="${o.h - 48}"/>`;
    aura += `<line x1="48" y1="${f(fy)}" x2="${o.w - 48}" y2="${f(fy)}"/>`;
    aura += `</g>`;

    // ぼかし発光オーラ3層
    aura += `<g filter="url(#${id}f)">`;
    aura += `<ellipse cx="${f(fx)}" cy="${f(fy)}" rx="158" ry="188" fill="url(#${id}g1)"/>`;
    aura += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="110" ry="118" fill="url(#${id}g2)"/>`;
    aura += `<ellipse cx="${f(ax)}" cy="${f(ay)}" rx="116" ry="112" fill="url(#${id}g3)"/>`;
    aura += `<circle cx="${f(fx - 8)}" cy="${f(fy + 10)}" r="34" fill="${mixHex(t.paper, '#FFFFFF', 0.65)}" opacity="0.65"/>`;
    aura += `</g>`;

    // 精密ハーフトーン格子（中心に向かって指数的にドット径が成長）
    let dots = '';
    const cols = 21;
    const rows = 25;
    const x0 = 64;
    const y0 = 96;
    const dx = (o.w - 128) / (cols - 1);
    const dy = (o.h - 192) / (rows - 1);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const gx = x0 + c * dx;
        const gy = y0 + r * dy;
        const d = Math.hypot((gx - fx) / 145, (gy - fy) / 172);
        if (d > 1.38) continue;
        const amp = Math.exp(-d * d * 1.48);
        const rad = 0.65 + amp * 4.8;
        const col = d < 0.42 ? mixHex(t.paper, '#FFFFFF', 0.4) : d < 0.88 ? t.primary : t.ink;
        const op = clamp(0.22 + amp * 0.78, 0.22, 0.96);
        dots += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(rad)}" fill="${col}" opacity="${f(op)}"/>`;
      }
    }

    // 計測ノード円＋四隅登録マーク
    let ticks = `<circle cx="${f(fx)}" cy="${f(fy - 118)}" r="3.2" fill="${t.ink}"/><circle cx="${f(fx)}" cy="${f(fy + 192)}" r="3.2" fill="${t.ink}"/>`;
    const m = 34;
    ticks += `<g stroke="${t.mute}" stroke-width="1" fill="none">`;
    [
      [m, m, 1, 1],
      [o.w - m, m, -1, 1],
      [m, o.h - m, 1, -1],
      [o.w - m, o.h - m, -1, -1],
    ].forEach(([tx, ty, kx, ky]) => {
      ticks += `<path d="M${tx} ${ty + ky * 12}V${ty}H${tx + kx * 12}"/>`;
    });
    ticks += `</g>`;

    const body = `${defs}<g clip-path="url(#${id}c)">${aura}${dots}${ticks}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 等高線マーチングスクエアズ共通抽出ヘルパ（チェーン連結してSVG軽量化）
  function contourPaths(grid, cols, rows, x0, y0, cw, rh, level) {
    const segs = [];
    const interp = (ax, ay, av, bx, by, bv) => {
      if (Math.abs(bv - av) < 1e-9) return [ax, ay];
      const k = clamp((level - av) / (bv - av), 0, 1);
      return [ax + (bx - ax) * k, ay + (by - ay) * k];
    };
    const TABLE = {
      0: [],
      1: [[3, 2]],
      2: [[2, 1]],
      3: [[3, 1]],
      4: [[1, 0]],
      5: [[3, 0], [1, 2]],
      6: [[2, 0]],
      7: [[3, 0]],
      8: [[0, 3]],
      9: [[0, 2]],
      10: [[0, 1], [2, 3]],
      11: [[0, 1]],
      12: [[1, 3]],
      13: [[1, 2]],
      14: [[2, 3]],
      15: [],
    };
    const w1 = cols + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v0 = grid[r * w1 + c];
        const v1 = grid[r * w1 + c + 1];
        const v2 = grid[(r + 1) * w1 + c + 1];
        const v3 = grid[(r + 1) * w1 + c];
        let code = (v0 >= level ? 8 : 0) | (v1 >= level ? 4 : 0) | (v2 >= level ? 2 : 0) | (v3 >= level ? 1 : 0);
        if (code === 0 || code === 15) continue;
        let pairs = TABLE[code];
        if (code === 5 || code === 10) {
          const avg = (v0 + v1 + v2 + v3) * 0.25;
          if (avg < level) pairs = code === 5 ? [[3, 2], [1, 0]] : [[0, 3], [2, 1]];
        }
        const px = x0 + c * cw;
        const py = y0 + r * rh;
        const edgePt = (e) => {
          if (e === 0) return interp(px, py, v0, px + cw, py, v1);
          if (e === 1) return interp(px + cw, py, v1, px + cw, py + rh, v2);
          if (e === 2) return interp(px + cw, py + rh, v2, px, py + rh, v3);
          return interp(px, py + rh, v3, px, py, v0);
        };
        for (const [eA, eB] of pairs) {
          segs.push([edgePt(eA), edgePt(eB)]);
        }
      }
    }
    if (!segs.length) return '';
    const keyOf = (pt) => `${Math.round(pt[0] * 10)},${Math.round(pt[1] * 10)}`;
    const adj = new Map();
    segs.forEach(([a, b], i) => {
      const ka = keyOf(a);
      const kb = keyOf(b);
      if (!adj.has(ka)) adj.set(ka, []);
      if (!adj.has(kb)) adj.set(kb, []);
      adj.get(ka).push({ i, p: a, q: b, kq: kb });
      adj.get(kb).push({ i, p: b, q: a, kq: ka });
    });
    const used = new Uint8Array(segs.length);
    let dAll = '';
    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      const chain = [segs[i][0], segs[i][1]];
      let curKey = keyOf(segs[i][1]);
      while (true) {
        const list = adj.get(curKey) || [];
        const nxt = list.find((e) => !used[e.i]);
        if (!nxt) break;
        used[nxt.i] = 1;
        chain.push(nxt.q);
        curKey = nxt.kq;
      }
      curKey = keyOf(segs[i][0]);
      while (true) {
        const list = adj.get(curKey) || [];
        const nxt = list.find((e) => !used[e.i]);
        if (!nxt) break;
        used[nxt.i] = 1;
        chain.unshift(nxt.q);
        curKey = nxt.kq;
      }
      dAll += `M${f(chain[0][0])} ${f(chain[0][1])}`;
      for (let k = 1; k < chain.length; k++) {
        dAll += `L${f(chain[k][0])} ${f(chain[k][1])}`;
      }
    }
    return dAll;
  }

  // 14. 流体トポグラフィ等高線 — Topographic Contour Field (de_abstractgraphic#02, Raindrop 1787361263)
  function topographicContourField(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('tp');
    const m = 32;
    const iw = o.w - m * 2;
    const ih = o.h - m * 2;
    const cols = 42;
    const rows = 52;
    const cw = iw / cols;
    const rh = ih / rows;

    const peaks = [
      [0.28 + (R() - 0.5) * 0.08, 0.30 + (R() - 0.5) * 0.08, 1.15, 0.16, 0.15],
      [0.72 + (R() - 0.5) * 0.08, 0.68 + (R() - 0.5) * 0.08, 1.05, 0.17, 0.16],
      [0.74 + (R() - 0.5) * 0.08, 0.24 + (R() - 0.5) * 0.08, 0.68, 0.18, 0.16],
      [0.32 + (R() - 0.5) * 0.08, 0.76 + (R() - 0.5) * 0.08, -0.52, 0.18, 0.17],
    ];
    const phase = R() * Math.PI * 2;
    const grid = new Float32Array((cols + 1) * (rows + 1));
    let mn = Infinity;
    let mx = -Infinity;
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        let val = 0.08 * Math.sin(u * 5.2 + v * 3.4 + phase);
        for (const [pu, pv, amp, sx, sy] of peaks) {
          const du = (u - pu) / sx;
          const dv = (v - pv) / sy;
          val += amp * Math.exp(-0.5 * (du * du + dv * dv));
        }
        grid[r * (cols + 1) + c] = val;
        if (val < mn) mn = val;
        if (val > mx) mx = val;
      }
    }
    const span = mx - mn || 1;
    for (let i = 0; i < grid.length; i++) grid[i] = (grid[i] - mn) / span;

    let paths = '';
    const levels = 18;
    for (let li = 0; li < levels; li++) {
      const lv = 0.08 + (li / (levels - 1)) * 0.84;
      const d = contourPaths(grid, cols, rows, m, m, cw, rh, lv);
      if (!d) continue;
      const major = li % 4 === 0;
      const col = major ? t.primary : li % 2 === 0 ? t.ink : t.mute;
      const sw = major ? 1.6 : 0.75;
      const op = major ? 0.92 : 0.58;
      paths += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
    }

    // サミット十字マーカー
    let markers = '';
    peaks.slice(0, 2).forEach(([pu, pv]) => {
      const px = m + pu * iw;
      const py = m + pv * ih;
      markers += `<path d="M${f(px - 6)} ${f(py)}H${f(px + 6)}M${f(px)} ${f(py - 6)}V${f(py + 6)}" stroke="${t.primary}" stroke-width="1.2"/>`;
    });

    const wash =
      `<defs>` +
      `<clipPath id="${id}c"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath>` +
      `<radialGradient id="${id}w" cx="48%" cy="48%" r="60%">` +
      `<stop offset="0%" stop-color="${t.primary}" stop-opacity="0.11"/>` +
      `<stop offset="100%" stop-color="${t.paper}" stop-opacity="0"/></radialGradient>` +
      `</defs>`;
    const body =
      `${wash}<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#${id}w)"/>` +
      `<g clip-path="url(#${id}c)">${paths}${markers}</g>` +
      `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="none" stroke="${t.ink}" stroke-width="1.1"/>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 15. コスモス軌道粒子場 — Cosmos Orbital Particles (de_topology#01/#02/#03, Raindrop 1652558156)
  function cosmosOrbitalParticles(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('co');
    const isDarkPaper = lum(t.paper) < 0.25;
    const m = isDarkPaper ? 0 : 20;
    const iw = o.w - m * 2;
    const ih = o.h - m * 2;
    const bg = isDarkPaper ? t.paper : t.ink;
    const fgLight = onColor(bg, '#F5F4EE', t.paper);
    const cx = o.w * 0.5;
    const cy = o.h * 0.49;
    const rad = 136;

    const defs =
      `<defs>` +
      `<clipPath id="${id}c"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath>` +
      `<radialGradient id="${id}g1" cx="72%" cy="28%" r="48%">` +
      `<stop offset="0%" stop-color="${t.accent}" stop-opacity="0.28"/>` +
      `<stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="${id}g2" cx="28%" cy="74%" r="48%">` +
      `<stop offset="0%" stop-color="${t.primary}" stop-opacity="0.28"/>` +
      `<stop offset="100%" stop-color="${t.primary}" stop-opacity="0"/></radialGradient>` +
      `</defs>`;

    let g = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;
    g += `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="${bg}"/>`;
    g += `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#${id}g1)"/>`;
    g += `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#${id}g2)"/>`;

    // 軌道ガイド円環
    g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${rad}" fill="none" stroke="${fgLight}" stroke-width="0.9" opacity="0.34"/>`;
    g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${rad + 14}" fill="none" stroke="${t.accent}" stroke-width="0.6" stroke-dasharray="3 5" opacity="0.45"/>`;

    // リング周辺粒子 135点
    const cols = [fgLight, t.accent, t.primary, t.secondary];
    for (let i = 0; i < 135; i++) {
      const a = (i / 135) * Math.PI * 2 + (R() - 0.5) * 0.08;
      const spread = (R() + R() - 1) * 20;
      const rr = rad + spread;
      const px = cx + rr * Math.cos(a);
      const py = cy + rr * Math.sin(a);
      const pr = 0.8 + R() * 1.9;
      const col = i % 5 === 0 ? t.accent : i % 7 === 0 ? t.primary : fgLight;
      const op = clamp(0.92 - Math.abs(spread) / 26, 0.2, 0.95);
      g += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${col}" opacity="${f(op)}"/>`;
    }

    // 対角スパイラル潮流粒子 190点
    const tilt = ((o.seed % 2 === 0 ? 1 : -1) * Math.PI) / 4.2;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    for (let i = 0; i < 190; i++) {
      const u = -1 + (2 * i) / 189;
      const lx = u * 268;
      const ly = Math.sin(u * 2.75) * 86 + (R() + R() - 1) * (14 + Math.abs(u) * 44);
      const px = cx + lx * cosT - ly * sinT;
      const py = cy + lx * sinT + ly * cosT;
      const pr = 0.85 + R() * 2.25;
      const col = cols[Math.floor(R() * cols.length)];
      const op = clamp(0.88 - Math.abs(u) * 0.42, 0.18, 0.9);
      g += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="${col}" opacity="${f(op)}"/>`;
    }

    // ステージ内コーナートリム
    const tm = m + 16;
    g += `<g stroke="${fgLight}" stroke-width="0.9" opacity="0.45" fill="none">`;
    g += `<path d="M${tm} ${tm + 10}V${tm}H${tm + 10}"/>`;
    g += `<path d="M${o.w - tm - 10} ${tm}H${o.w - tm}V${tm + 10}"/>`;
    g += `<path d="M${tm} ${o.h - tm - 10}V${o.h - tm}H${tm + 10}"/>`;
    g += `<path d="M${o.w - tm - 10} ${o.h - tm}H${o.w - tm}V${o.h - tm - 10}"/>`;
    g += `</g>`;

    const body = `${defs}<g clip-path="url(#${id}c)">${g}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 16. 斜交グラデーション・カプセル — Illusion Diagonal Capsules (de_fav#45/#38, Raindrop 1860374067)
  function illusionDiagonalCapsules(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('ic');
    const isDarkPaper = lum(t.paper) < 0.25;
    const m = isDarkPaper ? 0 : 22;
    const iw = o.w - m * 2;
    const ih = o.h - m * 2;
    const bg = isDarkPaper ? t.paper : t.ink;
    const fg = onColor(bg, '#F5F4EE', t.paper);
    const ang = o.seed % 2 === 0 ? 45 : -45;
    const cx = o.w * 0.5;
    const cy = o.h * 0.5;

    const specs = [
      { y: -210, x: -250, len: 310, h: 46, c: t.primary },
      { y: -152, x: -90, len: 350, h: 46, c: t.secondary },
      { y: -94, x: -280, len: 380, h: 50, c: t.primary },
      { y: -32, x: -120, len: 390, h: 48, c: t.accent },
      { y: 28, x: -260, len: 410, h: 50, c: t.primary },
      { y: 90, x: -70, len: 340, h: 46, c: t.secondary },
      { y: 148, x: -230, len: 350, h: 48, c: t.primary },
      { y: 206, x: -140, len: 290, h: 44, c: t.accent },
    ];

    let defs = `<defs><clipPath id="${id}c"><rect x="${m}" y="${m}" width="${iw}" height="${ih}"/></clipPath>`;
    specs.forEach((sp, i) => {
      const tip = mixHex(sp.c, '#FFFFFF', 0.22);
      defs +=
        `<linearGradient id="${id}g${i}" x1="0%" y1="0%" x2="100%" y2="0%">` +
        `<stop offset="0%" stop-color="${sp.c}" stop-opacity="0"/>` +
        `<stop offset="68%" stop-color="${sp.c}" stop-opacity="0.88"/>` +
        `<stop offset="100%" stop-color="${tip}" stop-opacity="0.98"/>` +
        `</linearGradient>`;
    });
    const crossCol = mixHex(t.primary, t.secondary, 0.45);
    defs +=
      `<linearGradient id="${id}gx" x1="0%" y1="0%" x2="100%" y2="0%">` +
      `<stop offset="0%" stop-color="${crossCol}" stop-opacity="0"/>` +
      `<stop offset="72%" stop-color="${crossCol}" stop-opacity="0.62"/>` +
      `<stop offset="100%" stop-color="${fg}" stop-opacity="0.72"/>` +
      `</linearGradient></defs>`;

    let inner = '';
    // 細ガイド線
    for (let i = -4; i <= 4; i++) {
      const gy = cy + i * 58;
      inner += `<line x1="${cx - 460}" y1="${gy}" x2="${cx + 460}" y2="${gy}" stroke="${fg}" stroke-width="0.6" opacity="0.14"/>`;
    }
    specs.forEach((sp, i) => {
      const shift = Math.round((R() - 0.5) * 40);
      inner += `<rect x="${cx + sp.x + shift}" y="${cy + sp.y - sp.h / 2}" width="${sp.len}" height="${sp.h}" rx="${sp.h / 2}" ry="${sp.h / 2}" fill="url(#${id}g${i})"/>`;
    });

    // 直交カプセル（光学的奥行き）
    let cross = '';
    [-92, 0, 92].forEach((oy, idx) => {
      const len = 280 + idx * 36;
      cross += `<rect x="${cx - len / 2}" y="${cy + oy - 22}" width="${len}" height="44" rx="22" ry="22" fill="url(#${id}gx)" opacity="0.68"/>`;
    });

    const stage =
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="${bg}"/>` +
      `<g clip-path="url(#${id}c)">` +
      `<g transform="rotate(${ang} ${f(cx)} ${f(cy)})">${inner}</g>` +
      `<g transform="rotate(${ang + 90} ${f(cx)} ${f(cy)})">${cross}</g>` +
      `</g>`;
    return wrapSvg(o.w, o.h, `${defs}${stage}`, o);
  }

  // 17. 等角プリズム立体格子 — Isometric Prism Lattice (de_fav#54/#58, de_swiss#02, Raindrop 1787361263)
  function isometricPrismLattice(o) {
    o = Object.assign({ w: 600, h: 750, seed: 1, tokens: null }, o);
    const t = T(o.tokens);
    const R = rng(o.seed);
    const id = uid('ip');
    const cos30 = 0.8660254;
    const sin30 = 0.5;
    const u = 42;
    const ox = o.w * 0.5;
    const oy = o.h * 0.62;
    const pt = (gx, gy, gz) => [ox + (gx - gy) * u * cos30, oy + (gx + gy) * u * sin30 - gz * u];

    // 5x5 建築的階段ハイトマップ
    const mode = (o.seed || 1) % 3;
    const heights = [];
    for (let gx = 0; gx < 5; gx++) {
      heights[gx] = [];
      for (let gy = 0; gy < 5; gy++) {
        let hv = 1.0;
        if (mode === 1) {
          hv = 0.9 + (4 - gx) * 0.65 + (4 - gy) * 0.55;
        } else if (mode === 2) {
          const dist = Math.abs(gx - 2) + Math.abs(gy - 2);
          hv = 4.6 - dist * 0.82;
        } else {
          hv = (gx === 1 || gy === 1) ? 4.2 - Math.abs(gx - gy) * 0.45 : 1.2 + ((gx + gy) % 2) * 0.9;
        }
        heights[gx][gy] = f(clamp(hv + (R() - 0.5) * 0.45, 0.7, 5.2));
      }
    }

    // 外周ワイヤーフレーム境界立方体
    let wire = `<g stroke="${t.hair}" stroke-width="0.9" stroke-dasharray="4 4" fill="none">`;
    const corners = [
      [-2.3, -2.3, 0], [2.7, -2.3, 0], [2.7, 2.7, 0], [-2.3, 2.7, 0],
      [-2.3, -2.3, 5.6], [2.7, -2.3, 5.6], [2.7, 2.7, 5.6], [-2.3, 2.7, 5.6],
    ].map(([x, y, z]) => pt(x, y, z));
    [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ].forEach(([a, b]) => {
      wire += `<line x1="${f(corners[a][0])}" y1="${f(corners[a][1])}" x2="${f(corners[b][0])}" y2="${f(corners[b][1])}"/>`;
    });
    wire += `</g>`;

    const poly = (pts) => pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
    const colTopHi = t.accent;
    const colTopLo = mixHex(t.paper, '#FFFFFF', 0.35);
    const colLeftHi = t.primary;
    const colLeftLo = t.secondary;
    const colRight = t.ink;

    let cubes = '';
    for (let sum = 0; sum <= 8; sum++) {
      for (let gx = 0; gx <= 4; gx++) {
        const gy = sum - gx;
        if (gy < 0 || gy > 4) continue;
        const h = heights[gx][gy];
        const x0 = gx - 2.2;
        const x1 = x0 + 0.92;
        const y0 = gy - 2.2;
        const y1 = y0 + 0.92;
        const tCol = h > 3.6 ? colTopHi : colTopLo;
        const lCol = (gx + gy) % 3 === 0 ? colLeftHi : colLeftLo;
        const rCol = colRight;

        // Top face (z = h)
        const fTop = [pt(x0, y0, h), pt(x1, y0, h), pt(x1, y1, h), pt(x0, y1, h)];
        // Left face (y = y1)
        const fLeft = [pt(x0, y1, h), pt(x1, y1, h), pt(x1, y1, 0), pt(x0, y1, 0)];
        // Right face (x = x1)
        const fRight = [pt(x1, y0, h), pt(x1, y1, h), pt(x1, y1, 0), pt(x1, y0, 0)];

        cubes += `<polygon points="${poly(fLeft)}" fill="${lCol}" stroke="${t.ink}" stroke-width="0.9" stroke-linejoin="round"/>`;
        cubes += `<polygon points="${poly(fRight)}" fill="${rCol}" stroke="${t.ink}" stroke-width="0.9" stroke-linejoin="round"/>`;
        cubes += `<polygon points="${poly(fTop)}" fill="${tCol}" stroke="${t.ink}" stroke-width="0.9" stroke-linejoin="round"/>`;
      }
    }

    const body =
      `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      `<g clip-path="url(#${id}c)">${wire}${cubes}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // =========================================================================
  // PART B: 文字×図形レイアウト構図（18–34）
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
    const onPrim = onColor(t.primary, '#FFFFFF', '#111111');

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
    const shade1 = mixHex(t.ink, t.paper, 0.28);
    const shade2 = mixHex(t.ink, t.paper, 0.62);
    for (let i = 0; i < 6; i++) {
      const px = wx + 18 + i * (ww / 6.3);
      const pw = ww * 0.085;
      const topY = wy + 12 + (5 - i) * 14;
      s += `<rect x="${f(px)}" y="${f(topY)}" width="${f(pw)}" height="${f(wy + wh - topY)}" fill="${i % 2 === 0 ? shade2 : shade1}"/>`;
    }
    s += `<polygon points="${f(wx)},${f(wy)} ${f(wx + ww)},${f(wy)} ${f(wx)},${f(wy + 120)}" fill="${mixHex(t.ink, t.paper, 0.78)}" opacity="0.85"/>`;

    // 右カラム：説明＋スイスクロス＋ドット行列
    ['A grid system', 'creates harmony', 'between content', 'and format.'].forEach((ln, i) => {
      s += txt(x(3) + 12, 362 + i * 15, ln, 11, { wt: 500, fill: t.ink });
    });
    const cx = x(3) + 38;
    const cy = 486;
    s += `<path d="M${f(cx - 7)} ${f(cy - 22)}h14v15h15v14h-15v15h-14v-15h-15v-14h15z" fill="${t.ink}"/>`;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 8; c++) {
        s += `<circle cx="${f(x(3) + 14 + c * 15)}" cy="${f(536 + r * 14)}" r="1.4" fill="${t.ink}" opacity="0.65"/>`;
      }
    }

    // 最下部：左下の赤正方形＋大サブタイトル＋縦罫3段情報
    s += `<rect x="${f(x(0))}" y="610" width="${f(cw - 14)}" height="106" fill="${t.primary}"/>`;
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
    const rowH = 158;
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
    s += `<rect x="${f(gx(2))}" y="${f(gy(5))}" width="${f(cw * 2)}" height="${f(fh2)}" fill="${t.primary}"/>`;

    // 微細なベースライン罫（全面）
    s += `<g stroke="${t.primary}" stroke-width="0.35" opacity="0.26">`;
    for (let y = m + 8; y < o.h - m; y += 8) {
      s += `<line x1="${f(m)}" y1="${f(y)}" x2="${f(o.w - m)}" y2="${f(y)}"/>`;
    }
    s += '</g>';

    // モジュール枠線（主色で構造を可視化）
    s += `<g stroke="${t.primary}" stroke-width="0.7" fill="none" opacity="0.65">`;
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
    const fg = onColor(bg, '#F5F4EE', '#111111');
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
    const splitY = o.h * 0.47;
    const darkBg = lum(t.paper) > 0.35 ? t.ink : t.primary;
    const darkFg = onColor(darkBg, '#F4F3EE', '#111111');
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
      rings += `<text font-family="${FONT_MONO}" font-size="${f(idx < 2 ? 8.5 : 10)}" font-weight="600" letter-spacing="2.2" fill="${col}" opacity="${f(idx === 2 ? 0.95 : 0.72)}" transform="rotate(${rot} ${f(cx)} ${f(cy)})"><textPath href="#${pid}">${esc(str)}</textPath></text>`;
    });

    const tLines = String(o.title).split('\n').slice(0, 2);
    const sLines = String(o.subtitle).split('\n').slice(0, 2);
    let top = '';
    top += txt(36, 54, o.kicker, 10, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    top += `<line x1="36" y1="70" x2="${o.w - 36}" y2="70" stroke="${t.hair}" stroke-width="1"/>`;
    top += txt(36, 148, tLines[0] || 'The grid', 62, { wt: 800, ls: -0.045, fill: t.ink });
    if (tLines[1]) top += txt(36, 206, tLines[1], 62, { wt: 800, ls: -0.045, fill: t.ink });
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
    s += `<rect x="${f(m + bw * 0.43)}" y="${f(yTop + 26)}" width="${f(bw * 0.48)}" height="${f(bw * 0.48)}" fill="${t.ink}"/>`;
    s += txt(m + 10, yTop + bh - 12, '12. Mai – 30. Juni', 8.5, { wt: 500, fill: t.mute });

    // Q2（右上）：十字軸＋番号04＋大黒円
    const x2 = m + bw + g;
    s += `<rect x="${f(x2)}" y="${f(yTop)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2 + bw * 0.36)}" y1="${f(yTop)}" x2="${f(x2 + bw * 0.36)}" y2="${f(yTop + bh)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(x2)}" y1="${f(yTop + bh * 0.62)}" x2="${f(x2 + bw)}" y2="${f(yTop + bh * 0.62)}" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(x2 + 12, yTop + 42, o.number || '04', 34, { wt: 800, ls: -0.04, fill: t.ink });
    s += `<circle cx="${f(x2 + bw * 0.68)}" cy="${f(yTop + bh * 0.62)}" r="${f(bw * 0.25)}" fill="${t.ink}"/>`;
    s += txt(x2 + bw - 10, yTop + 20, 'Neue Grafik', 9, { wt: 600, fill: t.ink, anchor: 'end' });

    // Q3（左下）：対角赤スラッシュ＋右揃えタイトル
    const id = uid('qs');
    s += `<defs><clipPath id="${id}q3"><rect x="${f(m)}" y="${f(yMid)}" width="${f(bw)}" height="${f(bh)}"/></clipPath></defs>`;
    s += `<rect x="${f(m)}" y="${f(yMid)}" width="${f(bw)}" height="${f(bh)}" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += `<line x1="${f(m + 34)}" y1="${f(yMid + bh - 26)}" x2="${f(m + bw + 4)}" y2="${f(yMid - 4)}" stroke="${t.primary}" stroke-width="16" clip-path="url(#${id}q3)"/>`;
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
      `<circle cx="${f(o.w * 0.87)}" cy="${f(o.h * 0.02)}" r="${f(o.w * 0.42)}" fill="${t.primary}"/>` +
      `<circle cx="${f(o.w * 0.05)}" cy="${f(o.h * 0.96)}" r="${f(o.w * 0.37)}" fill="${t.primary}"/>` +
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
    const u = 6.2;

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
    let lines = `<g stroke="${t.primary}" stroke-width="0.7" fill="none" opacity="0.78">`;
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
      labels += `<rect x="${f(cx + r * u - 8)}" y="${f(cy - 8)}" width="16" height="16" fill="${t.paper}" opacity="0.88"/>`;
      labels += txt(cx + r * u, cy + 4, lb, 10, { mono: true, wt: 700, fill: t.primary, anchor: 'middle' });
    }

    const body =
      `<defs><clipPath id="${id}p"><rect x="${px}" y="${py}" width="${pw}" height="${ph}"/></clipPath></defs>` +
      `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>` +
      // 上部タイポ
      txt(36, 60, o.title, 22, { wt: 800, ls: -0.03, fill: t.ink }) +
      txt(36, 80, o.subtitle, 11, { mono: true, wt: 500, fill: t.mute }) +
      txt(o.w - 36, 56, o.kicker, 10, { mono: true, wt: 600, fill: t.primary, anchor: 'end' }) +
      txt(o.w - 36, 74, 'Mathematical rhythm built from', 10, { wt: 400, fill: t.mute, anchor: 'end' }) +
      txt(o.w - 36, 88, 'doubling concentric intervals.', 10, { wt: 400, fill: t.mute, anchor: 'end' }) +
      // 内側ポスター地
      `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${mixHex(t.paper, t.ink, 0.08)}"/>` +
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
    const numSize = numStr.length <= 2 ? 430 : 300;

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
      s += txt(m, yRule + 46 + i * 40, ln, 36, { wt: 800, ls: -0.04, fill: t.ink });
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
        const fg = bg === t.paper ? t.ink : onColor(bg, '#F7F6F2', '#111111');

        s += `<rect x="${f(x)}" y="${f(y)}" width="${f(cell)}" height="${f(cell)}" fill="${bg}" stroke="${t.ink}" stroke-width="1"/>`;
        if (spec.kind === 'char') {
          const ch = chars[charPtr % chars.length] || '·';
          charPtr++;
          s += txt(x + cell * 0.5, y + cell * 0.72, ch, cell * 0.68, { wt: 800, ls: -0.04, fill: fg, anchor: 'middle' });
        } else if (spec.sym === 'circle') {
          s += `<circle cx="${f(x + cell / 2)}" cy="${f(y + cell / 2)}" r="${f(cell * 0.34)}" fill="${fg}"/>`;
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
    s += `<g stroke="${t.hair}" stroke-width="0.6" opacity="0.65" fill="none">`;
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
      const op = dist === 0 ? 1 : dist === 1 ? 0.38 : dist === 2 ? 0.17 : 0.09;
      const ly = startY + i * lh;
      if (dist === 0) {
        s += `<rect x="${rx - 14}" y="${f(ly - fs * 0.36)}" width="6" height="6" fill="${t.primary}"/>`;
      }
      s += txt(rx, ly, ln, fs, { wt: 800, ls: -0.045, fill: t.ink, opacity: op });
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
    const accentText = onColor(t.accent, '#FFFFFF', '#111111');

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
    s += `<rect x="396" y="520" width="170" height="74" fill="${t.accent}"/>`;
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

  // 30. デュオトーン多重線タイポ — Duotone Inline Split Poster (de_duo#06, de_fav#38/#62, Raindrop 1860374754)
  function duotoneInlinePoster(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'DUO\nTONE',
        subtitle: 'LIMITED COLOUR SCHEMES IN GRAPHIC DESIGN',
        kicker: 'CURATED SERIES',
        number: '30',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('dt');
    const stageH = 626;
    const midCol = mixHex(t.primary, t.secondary, 0.45);
    const onMid = onColor(midCol, '#F8F7F2', '#111111');
    const onTop = onColor(t.primary, '#F8F7F2', '#111111');
    const shift = ((o.seed || 1) % 3) * 24 - 24;

    const defs =
      `<defs>` +
      `<clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath>` +
      `<linearGradient id="${id}g1" x1="0%" y1="0%" x2="100%" y2="100%">` +
      `<stop offset="0%" stop-color="${t.primary}"/>` +
      `<stop offset="100%" stop-color="${mixHex(t.primary, t.ink, 0.16)}"/></linearGradient>` +
      `<linearGradient id="${id}g2" x1="100%" y1="100%" x2="0%" y2="0%">` +
      `<stop offset="0%" stop-color="${t.secondary}"/>` +
      `<stop offset="100%" stop-color="${mixHex(t.secondary, t.ink, 0.18)}"/></linearGradient>` +
      `</defs>`;

    // 上部斜交デュオトーン分割面＋中央重なりウェッジ
    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;
    s += `<polygon points="0,0 ${o.w},0 ${o.w},${268 + shift} 0,${520 + shift}" fill="url(#${id}g1)"/>`;
    s += `<polygon points="0,${460 - shift} ${o.w},${195 - shift} ${o.w},${stageH} 0,${stageH}" fill="url(#${id}g2)"/>`;
    s += `<polygon points="0,${460 - shift} ${o.w},${195 - shift} ${o.w},${268 + shift} 0,${520 + shift}" fill="${midCol}" opacity="0.88"/>`;

    // 上部右メタテキスト
    s += txt(o.w - 32, 42, o.kicker || 'CURATED SERIES', 9.5, { mono: true, wt: 700, ls: 0.08, fill: onTop, anchor: 'end' });
    s += txt(32, 42, `NO. ${String(o.number || '').trim() || '30'}`, 9.5, { mono: true, wt: 700, ls: 0.08, fill: onTop });

    // 多重アウトライン（インライン）見出し文字
    const raw = (o.title != null && String(o.title).trim()) ? String(o.title).trim() : 'DUO\nTONE';
    let lines = raw.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3);
    if (lines.length === 1 && lines[0].includes(' ') && lines[0].length > 6) {
      const parts = lines[0].split(/\s+/);
      const half = Math.ceil(parts.length / 2);
      lines = [parts.slice(0, half).join(' '), parts.slice(half).join(' ')];
    }
    const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
    const fs = Math.min(fitFont(longest, 450, 146, 0.65), 146);
    const lh = fs * 0.96;
    const totalH = (lines.length - 1) * lh;
    const y0 = stageH * 0.54 - totalH * 0.5 + fs * 0.34;
    const cx = o.w * 0.5;

    lines.forEach((ln, i) => {
      const ly = y0 + i * lh;
      const up = esc(ln.toUpperCase());
      s += `<text x="${f(cx + 5)}" y="${f(ly + 5)}" font-family="${FONT_SANS}" font-size="${f(fs)}" font-weight="900" letter-spacing="${f(-0.04 * fs)}" text-anchor="middle" fill="${t.ink}" opacity="0.28">${up}</text>`;
      s += `<text x="${f(cx)}" y="${f(ly)}" font-family="${FONT_SANS}" font-size="${f(fs)}" font-weight="900" letter-spacing="${f(-0.04 * fs)}" text-anchor="middle" fill="none" stroke="${onMid}" stroke-width="5.2" stroke-linejoin="round">${up}</text>`;
      s += `<text x="${f(cx)}" y="${f(ly)}" font-family="${FONT_SANS}" font-size="${f(fs)}" font-weight="900" letter-spacing="${f(-0.04 * fs)}" text-anchor="middle" fill="none" stroke="${t.secondary}" stroke-width="2.3" stroke-linejoin="round">${up}</text>`;
      s += `<text x="${f(cx)}" y="${f(ly)}" font-family="${FONT_SANS}" font-size="${f(fs)}" font-weight="900" letter-spacing="${f(-0.04 * fs)}" text-anchor="middle" fill="none" stroke="${onMid}" stroke-width="0.95">${up}</text>`;
    });

    // 対角スラッシュ線＋ホローリング2点
    s += `<line x1="490" y1="150" x2="112" y2="548" stroke="${onMid}" stroke-width="1.3" opacity="0.92"/>`;
    s += `<circle cx="132" cy="186" r="7" fill="none" stroke="${onMid}" stroke-width="1.4"/>`;
    s += `<circle cx="468" cy="498" r="7" fill="none" stroke="${onMid}" stroke-width="1.4"/>`;

    // 下部紙面エキシビション・インデックス（2連幾何見本サムネ＋本文）
    s += `<line x1="28" y1="${stageH}" x2="${o.w - 28}" y2="${stageH}" stroke="${t.ink}" stroke-width="1.5"/>`;
    const cards = [
      [32, t.primary, t.secondary],
      [o.w - 116, t.secondary, t.accent],
    ];
    cards.forEach(([bx, c1, c2]) => {
      s += `<rect x="${bx}" y="${stageH + 18}" width="84" height="88" fill="${c1}" stroke="${t.ink}" stroke-width="1"/>`;
      s += `<polygon points="${bx},${stageH + 68} ${bx + 84},${stageH + 40} ${bx + 84},${stageH + 106} ${bx},${stageH + 106}" fill="${c2}"/>`;
      s += `<circle cx="${bx + 42}" cy="${stageH + 62}" r="14" fill="none" stroke="${onColor(c1, '#F8F7F2', '#111111')}" stroke-width="1.5"/>`;
    });
    const sub = String(o.subtitle || 'LIMITED COLOUR SCHEMES IN GRAPHIC DESIGN').trim();
    const br = sub.lastIndexOf(' ', 28);
    const s1 = sub.length > 28 && br > 10 ? sub.slice(0, br) : sub.slice(0, 28);
    const s2 = sub.length > 28 && br > 10 ? sub.slice(br + 1, 60) : sub.slice(28, 60);
    s += txt(o.w * 0.5, stageH + 44, s1, 10, { mono: true, wt: 700, ls: 0.04, fill: t.ink, anchor: 'middle' });
    if (s2) s += txt(o.w * 0.5, stageH + 62, s2, 10, { mono: true, wt: 600, ls: 0.04, fill: t.mute, anchor: 'middle' });
    s += txt(o.w * 0.5, stageH + 92, 'SWISS / DUOTONE SYSTEM SPECIMEN', 8.5, { mono: true, wt: 500, ls: 0.08, fill: t.mute, anchor: 'middle' });

    const body = `${defs}<g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 31. 和文マガジン縦横グリッド — Tokyo Magazine Editorial Grid (de_ja_mag#02/#04/#05, de_fav#14/#69, Raindrop 1631885941)
  function tokyoMagEditorial(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'TOKYO GRID',
        subtitle: '空間と構造の設計',
        kicker: 'VISUAL ARCHITECTURE · VOL.02',
        number: '02',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('tm');
    const bdr = 16;
    const m = 34;
    const iw = o.w - m * 2;
    const numLabel = String(o.number || '').trim() || '02';

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.accent}"/>`;
    s += `<rect x="${bdr}" y="${bdr}" width="${o.w - bdr * 2}" height="${o.h - bdr * 2}" fill="${t.paper}" stroke="${t.ink}" stroke-width="1.2"/>`;

    // シアン/セカンダリのマガジン構造罫線（6列×8行）
    s += `<g stroke="${t.secondary}" stroke-width="0.6" opacity="0.26" fill="none">`;
    for (let c = 0; c <= 6; c++) {
      const gx = m + (iw * c) / 6;
      s += `<line x1="${f(gx)}" y1="${bdr}" x2="${f(gx)}" y2="${o.h - bdr}"/>`;
    }
    for (let r = 1; r < 9; r++) {
      const gy = bdr + ((o.h - bdr * 2) * r) / 9;
      s += `<line x1="${bdr}" y1="${f(gy)}" x2="${o.w - bdr}" y2="${f(gy)}"/>`;
    }
    s += `</g>`;

    // 上部英字マストヘッド
    s += txt(m, 44, o.kicker || 'VISUAL ARCHITECTURE', 9.5, { mono: true, wt: 700, ls: 0.08, fill: t.mute });
    s += txt(o.w - m, 44, `NO.${numLabel} · 2026`, 9.5, { mono: true, wt: 700, ls: 0.08, fill: t.ink, anchor: 'end' });
    const rawTitle = (o.title != null && String(o.title).trim()) ? String(o.title).trim() : 'TOKYO GRID';
    const mastLine = rawTitle.split('\n')[0];
    const mFs = Math.min(fitFont(mastLine, iw, 62, 0.56), 62);
    s += txt(m, 110, mastLine, mFs, { wt: 900, ls: -0.045, fill: t.ink });
    s += `<line x1="${m}" y1="126" x2="${o.w - m}" y2="126" stroke="${t.ink}" stroke-width="1.5"/>`;

    // 中段左：建築的ビジュアルウィンドウ2枚
    const winX = m;
    const winW = 336;
    // Window 1（幾何グラフィック風景）
    s += `<rect x="${winX}" y="142" width="${winW}" height="194" fill="${t.secondary}" stroke="${t.ink}" stroke-width="1.2"/>`;
    s += `<circle cx="${winX + 210}" cy="220" r="64" fill="${t.primary}"/>`;
    s += `<circle cx="${winX + 210}" cy="220" r="36" fill="${t.accent}"/>`;
    s += `<rect x="${winX}" y="274" width="${winW}" height="62" fill="${t.ink}" opacity="0.88"/>`;
    s += `<line x1="${winX + 16}" y1="292" x2="${winX + winW - 16}" y2="292" stroke="${t.paper}" stroke-width="0.9" opacity="0.5"/>`;
    s += `<rect x="${winX + 12}" y="152" width="66" height="18" fill="${t.accent}"/>`;
    s += txt(winX + 18, 165, 'FIG. A', 9, { mono: true, wt: 700, fill: onColor(t.accent, '#FAF9F4', '#111111') });

    // Window 2（段階建築モジュール）
    s += `<rect x="${winX}" y="352" width="${winW}" height="132" fill="${mixHex(t.paper, t.ink, 0.08)}" stroke="${t.ink}" stroke-width="1.2"/>`;
    for (let i = 0; i < 6; i++) {
      const bw = 42;
      const bh = 32 + ((i + (o.seed || 1)) % 4) * 20;
      const col = i === 4 ? t.primary : i % 2 === 0 ? t.ink : t.mute;
      s += `<rect x="${winX + 20 + i * 50}" y="${484 - bh}" width="${bw}" height="${bh}" fill="${col}"/>`;
    }
    s += txt(winX + 14, 372, 'MODULAR ELEVATION', 9, { mono: true, wt: 700, ls: 0.06, fill: t.ink });

    // 中段右：和文縦書き見出しカラム（手動1文字積上げで環境非依存）
    const subRaw = (o.subtitle != null && String(o.subtitle).trim()) ? String(o.subtitle).trim() : '空間と構造の設計';
    const hasJp = /[^\x00-\x7F]/.test(subRaw);
    const vText = (hasJp ? subRaw.replace(/\s+/g, '') : '空間と構造の設計').slice(0, 8);
    const vX = o.w - m - 34;
    const vY0 = 170;
    const vStep = 38;
    s += `<rect x="${vX - 88}" y="144" width="6" height="336" fill="${t.primary}"/>`;
    for (let i = 0; i < vText.length; i++) {
      s += txt(vX, vY0 + i * vStep, vText[i], 26, { wt: 800, fill: t.ink, anchor: 'middle' });
    }
    const subCol = '現代造形特集';
    for (let i = 0; i < subCol.length; i++) {
      s += txt(vX - 50, 174 + i * 26, subCol[i], 14, { wt: 700, fill: t.mute, anchor: 'middle' });
    }

    // 下部：ハイライター帯付き特集リスト＋VOLバッジ＋8放射アスタリスク
    s += `<line x1="${m}" y1="504" x2="${o.w - m}" y2="504" stroke="${t.ink}" stroke-width="1.5"/>`;
    const listItems = [
      ['01', hasJp ? '縦横グリッドと現代建築造形' : subRaw.slice(0, 26)],
      ['02', '構造から立ち上がるタイポグラフィ'],
      ['03', '情報設計と誌面のリズム'],
    ];
    listItems.forEach(([idx, label], i) => {
      const ry = 538 + i * 54;
      const hiW = Math.min(340, 120 + label.length * 10);
      s += `<rect x="${m + 34}" y="${ry - 12}" width="${hiW}" height="14" fill="${t.accent}" opacity="0.88"/>`;
      s += txt(m, ry, idx, 12, { mono: true, wt: 700, fill: t.primary });
      s += txt(m + 36, ry, label, 15, { wt: 800, fill: t.ink });
    });

    // 右下巨大アスタリスク＋VOL.番号
    const ax = o.w - m - 46;
    const ay = 656;
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 4;
      const dx = Math.cos(ang) * 28;
      const dy = Math.sin(ang) * 28;
      s += `<line x1="${f(ax - dx)}" y1="${f(ay - dy)}" x2="${f(ax + dx)}" y2="${f(ay + dy)}" stroke="${t.primary}" stroke-width="6.5"/>`;
    }
    s += txt(o.w - m, 560, `VOL.${numLabel}`, 34, { wt: 900, ls: -0.04, fill: t.ink, anchor: 'end' });
    s += txt(o.w - m, 582, 'EDITORIAL SPECIMEN', 8.5, { mono: true, wt: 600, ls: 0.08, fill: t.mute, anchor: 'end' });

    const body = `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs><g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 32. 立体斜交タイポポスター — Isometric Kinetic Poster (de_fav#54/#58, Raindrop 1787361263/1652558022)
  function isometricKineticPoster(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'FURETU\nSYSTEM',
        subtitle: 'SPATIAL KINETIC TYPE SPECIMEN',
        kicker: 'AXONOMETRIC TYPE · 32',
        number: '32',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ik');
    const isDarkPaper = lum(t.paper) < 0.25;
    const bg = isDarkPaper ? t.paper : t.ink;
    const fg = onColor(bg, '#F5F4EE', t.paper);
    const slabCol = isDarkPaper ? '#F2F0EA' : t.paper;
    const slabInk = onColor(slabCol, '#F5F4EE', '#111111');
    const numLabel = String(o.number || '').trim() || '32';

    const defs =
      `<defs>` +
      `<clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath>` +
      `<clipPath id="${id}s"><polygon points="186,246 484,97 484,502 186,651"/></clipPath>` +
      `</defs>`;

    let s = `<rect width="${o.w}" height="${o.h}" fill="${bg}"/>`;

    // 背景 等角ワイヤーフレームキューブ網
    s += `<g stroke="${t.mute}" stroke-width="0.7" opacity="0.34" fill="none">`;
    for (let i = -2; i <= 6; i++) {
      const y0 = 120 + i * 96;
      s += `<line x1="0" y1="${y0}" x2="${o.w}" y2="${y0 - 300}"/>`;
      s += `<line x1="0" y1="${y0 - 120}" x2="${o.w}" y2="${y0 + 180}"/>`;
    }
    s += `</g>`;

    // 3Dモノリススラブ本体（左側面・天面・前面）
    s += `<polygon points="154,230 186,246 186,651 154,635" fill="${t.primary}"/>`;
    s += `<polygon points="154,230 452,81 484,97 186,246" fill="${t.accent}"/>`;
    s += `<polygon points="186,246 484,97 484,502 186,651" fill="${slabCol}"/>`;

    // スラブ面上に斜交射影された巨大タイポグラフィ（外クリップ×内skewYで安全分離）
    const raw = (o.title != null && String(o.title).trim()) ? String(o.title).trim() : 'FURETU\nSYSTEM';
    const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3);
    const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
    const fs = Math.min(fitFont(longest, 248, 78, 0.6), 78);
    const lh = fs * 0.96;

    let face = '';
    face += `<line x1="20" y1="36" x2="278" y2="36" stroke="${slabInk}" stroke-width="1.2"/>`;
    face += txt(20, 26, `2026 / ${numLabel}`, 10, { mono: true, wt: 700, ls: 0.08, fill: t.primary });
    lines.forEach((ln, i) => {
      face += txt(20, 128 + i * lh, ln.toUpperCase(), fs, {
        wt: 900,
        ls: -0.045,
        fill: i === lines.length - 1 && lines.length > 1 ? t.primary : slabInk,
      });
    });
    face += `<rect x="20" y="346" width="120" height="8" fill="${t.primary}"/>`;
    face += txt(298 - 20, 354, 'GRID 30°', 9.5, { mono: true, wt: 700, fill: t.mute, anchor: 'end' });

    s += `<g clip-path="url(#${id}s)"><g transform="translate(186, 246) skewY(-26.565)">${face}</g></g>`;

    // 外周ダークスペースの水平マイクロタイポ
    s += txt(32, 46, o.kicker || 'AXONOMETRIC TYPE · 32', 10, { mono: true, wt: 700, ls: 0.08, fill: fg });
    s += txt(o.w - 32, 46, `SPEC / ${numLabel}`, 10, { mono: true, wt: 700, ls: 0.08, fill: t.accent, anchor: 'end' });
    s += `<line x1="32" y1="62" x2="170" y2="62" stroke="${t.primary}" stroke-width="2"/>`;
    s += txt(32, 96, String(o.seed || 1).padStart(2, '0'), 42, { wt: 900, ls: -0.04, fill: fg });

    // 左下アイソメトリック・小アイコン＋キャプション
    s += `<polygon points="32,642 48,634 64,642 48,650" fill="${t.accent}"/>`;
    s += `<polygon points="32,642 48,650 48,668 32,660" fill="${t.primary}"/>`;
    s += `<polygon points="48,650 64,642 64,660 48,668" fill="${fg}" opacity="0.75"/>`;
    s += txt(32, 702, String(o.subtitle || 'SPATIAL KINETIC TYPE SPECIMEN').trim().slice(0, 42), 10, { mono: true, wt: 600, ls: 0.05, fill: fg });

    const body = `${defs}<g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 33. 四辺クロップ実験タイポ — Edge-Crop Experimental Type (de_fav#40/#15/#28/#72, Raindrop 1787370724)
  function edgeCropManifesto(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'GRAPHIC',
        subtitle: 'graphic discourse:\na tale of two forms',
        kicker: 'JOURNAL FOR GRAPHIC DESIGN',
        number: '18',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ec');
    const numLabel = String(o.number || '').trim() || '18';
    const raw = (o.title != null && String(o.title).trim()) ? String(o.title).trim() : 'GRAPHIC';
    const letters = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'GRAPHIC';
    const shift = (o.seed || 1) - 1;
    const ch = (i) => letters[(i + shift) % letters.length];

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 四辺端に食い込む巨大クロップ活字（中央 [145..455] x [200..535] は完全保護）
    s += txt(-28, 128, ch(0), 245, { wt: 900, fill: t.ink });
    s += txt(o.w + 28, 124, ch(1), 232, { wt: 900, fill: t.primary, anchor: 'end' });
    s += txt(-26, 790, ch(2), 248, { wt: 900, fill: t.ink });
    s += txt(o.w + 26, 790, ch(3), 248, { wt: 900, fill: t.primary, anchor: 'end' });

    // 左辺中段のタイポグラフィック・バー＆スラッシュ（x < 126 の安全圏）
    s += `<rect x="0" y="302" width="102" height="22" fill="${t.ink}"/>`;
    s += `<rect x="0" y="336" width="76" height="22" fill="${t.primary}"/>`;
    s += `<polygon points="18,488 78,402 104,402 44,488" fill="${t.ink}"/>`;

    // 右辺垂直マイクロ見出し（回転は内gのみ）
    s += `<g transform="rotate(90 ${o.w - 22} 225)">${txt(o.w - 22, 225, o.kicker || 'JOURNAL FOR GRAPHIC DESIGN', 8.5, { mono: true, wt: 600, ls: 0.14, fill: t.mute })}</g>`;

    // 中央静寂サンクチュアリ内の精密スイス組版（x: 158..454, y: 205..525）
    const cx0 = 158;
    const cxMid = 310;
    s += `<line x1="${cx0}" y1="204" x2="454" y2="204" stroke="${t.ink}" stroke-width="1.2"/>`;
    s += txt(cx0, 232, 'IN THIS', 10, { mono: true, wt: 700, ls: 0.08, fill: t.ink });
    s += txt(cx0, 248, 'ISSUE', 10, { mono: true, wt: 700, ls: 0.08, fill: t.ink });

    s += txt(cxMid, 228, 'JAN', 9.5, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    s += txt(cxMid, 244, 'FEB', 9.5, { mono: true, wt: 600, ls: 0.12, fill: t.mute });
    s += txt(cxMid, 260, `'${numLabel}`, 10.5, { mono: true, wt: 700, ls: 0.12, fill: t.primary });

    // センターピース本文
    const subLines = String(o.subtitle || 'graphic discourse:\na tale of two forms')
      .trim()
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 3);
    const subSafe = subLines.length ? subLines : ['graphic discourse:', 'a tale of two forms'];
    subSafe.forEach((ln, i) => {
      const fSize = Math.min(fitFont(ln, 286, 20, 0.54), 20);
      s += txt(cx0, 326 + i * 26, ln, fSize, { wt: 800, ls: -0.025, fill: t.ink });
    });
    s += `<rect x="${cx0}" y="402" width="132" height="3.5" fill="${t.primary}"/>`;

    // 下段2列インデックス表
    s += `<line x1="${cx0}" y1="436" x2="454" y2="436" stroke="${t.hair}" stroke-width="1"/>`;
    s += txt(cx0, 456, 'FEATURES', 9, { mono: true, wt: 700, ls: 0.08, fill: t.ink });
    const leftSpec = ['Müller-Brockmann', 'Armin Hofmann', 'Richard Paul Lohse'];
    const rightSpec = ['Wim Crouwel', 'Massimo Vignelli', 'Karl Gerstner'];
    leftSpec.forEach((nm, i) => {
      s += txt(cx0, 476 + i * 15, nm, 9, { wt: 500, fill: t.mute });
    });
    rightSpec.forEach((nm, i) => {
      s += txt(cxMid, 476 + i * 15, nm, 9, { wt: 500, fill: t.mute });
    });
    s += `<line x1="${cx0}" y1="528" x2="454" y2="528" stroke="${t.ink}" stroke-width="1.2"/>`;

    const body = `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs><g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // 34. デジタルスタジオ仕様グリッド — Digital Studio Spec Sheet (de_swiss#07/#08, de_fav#11/#12, Raindrop 1631874701/1639179006)
  function studioSpecSheet(o) {
    o = Object.assign(
      {
        w: 600,
        h: 750,
        title: 'DESIGN\nSTUDIO',
        subtitle: 'Digital systems uniting Swiss clarity with kinetic precision.',
        kicker: 'DESIGN SYSTEM SPEC',
        number: '04',
        seed: 1,
        tokens: null,
      },
      o
    );
    const t = T(o.tokens);
    const id = uid('ds');
    const m = 28;
    const iw = o.w - m * 2;
    const numLabel = String(o.number || '').trim() || '04';
    const isDarkPaper = lum(t.paper) < 0.25;
    const cardBg = mixHex(t.paper, '#FFFFFF', isDarkPaper ? 0.08 : 0.62);

    let s = `<rect width="${o.w}" height="${o.h}" fill="${t.paper}"/>`;

    // 上部ユーティリティバー
    s += txt(m, 44, `• ${o.kicker || 'DESIGN SYSTEM SPEC'}`, 10, { mono: true, wt: 700, ls: 0.06, fill: t.ink });
    s += `<rect x="${o.w - m - 122}" y="28" width="52" height="22" fill="none" stroke="${t.ink}" stroke-width="1"/>`;
    s += txt(o.w - m - 96, 43, 'GRID', 9, { mono: true, wt: 700, fill: t.ink, anchor: 'middle' });
    s += `<rect x="${o.w - m - 64}" y="28" width="64" height="22" fill="${t.ink}"/>`;
    s += txt(o.w - m - 32, 43, `SPEC ${numLabel}`, 9, { mono: true, wt: 700, fill: onColor(t.ink, '#F8F7F2', '#111111'), anchor: 'middle' });
    s += `<line x1="${m}" y1="62" x2="${o.w - m}" y2="62" stroke="${t.ink}" stroke-width="1.2"/>`;

    // ライブ配色スウォッチバー 4連（現在プリセットの実HEX＋Aa/Bb）
    const swGap = 8;
    const swW = (iw - swGap * 3) / 4;
    const swatches = [
      ['INK', t.ink, 'Aa'],
      ['PRIMARY', t.primary, 'Bb'],
      ['SECOND', t.secondary, 'Aa'],
      ['ACCENT', t.accent, 'Bb'],
    ];
    swatches.forEach(([role, col, glyph], i) => {
      const sx = m + i * (swW + swGap);
      const sy = 76;
      const fgSw = onColor(col, '#F8F7F2', '#111111');
      s += `<rect x="${f(sx)}" y="${sy}" width="${f(swW)}" height="82" fill="${col}" stroke="${t.ink}" stroke-width="1"/>`;
      s += txt(sx + 10, sy + 20, role, 8.5, { mono: true, wt: 600, ls: 0.08, fill: fgSw, opacity: 0.72 });
      s += txt(sx + 10, sy + 36, col.toUpperCase(), 11, { mono: true, wt: 700, fill: fgSw });
      s += txt(sx + swW - 10, sy + 70, glyph, 22, { wt: 800, ls: -0.03, fill: fgSw, anchor: 'end' });
    });

    // 中段リード文＋2x2 ベントー・アローカード
    s += txt(m, 188, '• SYSTEM OVERVIEW', 9.5, { mono: true, wt: 700, ls: 0.06, fill: t.primary });
    const subStr = String(o.subtitle || 'Digital systems uniting Swiss clarity with kinetic precision.').trim();
    const midBreak = subStr.lastIndexOf(' ', 44);
    const sub1 = subStr.length > 44 && midBreak > 18 ? subStr.slice(0, midBreak) : subStr.slice(0, 44);
    const sub2 = subStr.length > 44 && midBreak > 18 ? subStr.slice(midBreak + 1, 90) : subStr.slice(44, 90);
    s += txt(m, 212, sub1, 14.5, { wt: 700, ls: -0.02, fill: t.ink });
    if (sub2) s += txt(m, 232, sub2, 14.5, { wt: 700, ls: -0.02, fill: t.ink });

    const cards = [
      ['01 · CONCEPT', 'Modular Grid'],
      ['02 · TYPE', 'Objective Scale'],
      ['03 · FORM', 'Kinetic Surface'],
      ['04 · TOKENS', 'Palette Matrix'],
    ];
    const cw = (iw - 12) / 2;
    const ch = 104;
    const cy0 = 258;
    cards.forEach(([eyebrow, heading], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = m + col * (cw + 12);
      const by = cy0 + row * (ch + 12);
      s += `<rect x="${f(bx)}" y="${by}" width="${f(cw)}" height="${ch}" fill="${cardBg}" stroke="${t.hair}" stroke-width="1"/>`;
      s += txt(bx + 16, by + 26, eyebrow, 9, { mono: true, wt: 600, ls: 0.06, fill: t.mute });
      s += txt(bx + 16, by + 54, heading, 18, { wt: 800, ls: -0.03, fill: t.ink });
      // 右下スクエア矢印バッジ
      const ax = bx + cw - 38;
      const ay = by + ch - 36;
      const onArrow = onColor(t.ink, '#F8F7F2', '#111111');
      s += `<rect x="${f(ax)}" y="${ay}" width="24" height="24" fill="${i === 1 ? t.primary : t.ink}"/>`;
      const arrowStroke = i === 1 ? onColor(t.primary, '#F8F7F2', '#111111') : onArrow;
      s += `<path d="M${f(ax + 6)} ${ay + 12}H${f(ax + 17)}M${f(ax + 13)} ${ay + 8}L${f(ax + 18)} ${ay + 12}L${f(ax + 13)} ${ay + 16}" fill="none" stroke="${arrowStroke}" stroke-width="1.6" stroke-linecap="square"/>`;
    });

    // 下段：端から端まで張る巨大スタジオワードマーク
    s += `<line x1="${m}" y1="504" x2="${o.w - m}" y2="504" stroke="${t.ink}" stroke-width="1.5"/>`;
    const rawTitle = (o.title != null && String(o.title).trim()) ? String(o.title).trim() : 'DESIGN\nSTUDIO';
    let tLines = rawTitle.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 2);
    if (tLines.length === 1 && tLines[0].includes(' ') && tLines[0].length > 9) {
      const words = tLines[0].split(/\s+/);
      const half = Math.ceil(words.length / 2);
      tLines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];
    }
    const longest = tLines.reduce((a, b) => (b.length > a.length ? b : a), '');
    const tFs = Math.min(fitFont(longest, iw - 28, tLines.length === 1 ? 102 : 84, 0.58), tLines.length === 1 ? 102 : 84);
    const tLh = tFs * 0.92;
    const baseStartY = tLines.length === 1 ? 662 : 602;
    tLines.forEach((ln, i) => {
      s += txt(m, baseStartY + i * tLh, ln.toUpperCase(), tFs, { wt: 900, ls: -0.05, fill: t.ink });
    });
    s += `<rect x="${o.w - m - 22}" y="518" width="22" height="22" fill="${t.primary}"/>`;

    const body = `<defs><clipPath id="${id}c"><rect width="${o.w}" height="${o.h}"/></clipPath></defs><g clip-path="url(#${id}c)">${s}</g>`;
    return wrapSvg(o.w, o.h, body, o);
  }

  // ---------- 全34種メタデータ登録 ----------
  const FORMS = [
    // Part A: 純粋幾何・構造・ジェネラティブ図形 (17)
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
    {
      id: 'neural-halftone-aura',
      no: '13',
      name: 'ニューラル発光オーラ',
      nameEn: 'Neural Halftone Aura',
      category: 'geometry',
      family: 'Generative Aura',
      curated: true,
      origin: 'Pinterest indexlove/de_abstractgraphic#01, de_fav#37 · Raindrop 1860376057',
      pinterest: ['indexlove/de_abstractgraphic#01', 'indexlove/de_fav#37'],
      raindrop: ['1860376057'],
      principles: ['3層放射グラデーションぼかし', '指数関数ハーフトーン網点', '同心計測円と四隅トリム'],
      render: neuralHalftoneAura,
    },
    {
      id: 'topographic-contour-field',
      no: '14',
      name: '流体トポグラフィ等高線',
      nameEn: 'Topographic Contour Field',
      category: 'geometry',
      family: 'Topographic Field',
      curated: true,
      origin: 'Pinterest indexlove/de_abstractgraphic#02 · Raindrop 1787361263',
      pinterest: ['indexlove/de_abstractgraphic#02'],
      raindrop: ['1787361263'],
      principles: ['スカラー場マーチングスクエアズ等高線', '主・従線幅リズム', 'サミット標高十字'],
      render: topographicContourField,
    },
    {
      id: 'cosmos-orbital-particles',
      no: '15',
      name: 'コスモス軌道粒子場',
      nameEn: 'Cosmos Orbital Particles',
      category: 'geometry',
      family: 'Particle Topology',
      curated: true,
      origin: 'Pinterest indexlove/de_topology#01/#02/#03 · Raindrop 1652558156',
      pinterest: ['indexlove/de_topology#01', 'indexlove/de_topology#02', 'indexlove/de_topology#03'],
      raindrop: ['1652558156'],
      principles: ['軌道リング＋対角潮流325粒子', '三角分布ラジアル散布', '放射光雲ステージ'],
      render: cosmosOrbitalParticles,
    },
    {
      id: 'illusion-diagonal-capsules',
      no: '16',
      name: '斜交グラデーション・カプセル',
      nameEn: 'Illusion Diagonal Capsules',
      category: 'geometry',
      family: 'Optical Gradient',
      curated: true,
      origin: 'Pinterest indexlove/de_fav#45/#38, de_duo#01 · Raindrop 1860374067',
      pinterest: ['indexlove/de_fav#45', 'indexlove/de_fav#38', 'indexlove/de_duo#01'],
      raindrop: ['1860374067'],
      principles: ['45°斜交フェードカプセル', '直交透過層の重なり', '発光エッジグラデーション'],
      render: illusionDiagonalCapsules,
    },
    {
      id: 'isometric-prism-lattice',
      no: '17',
      name: '等角プリズム立体格子',
      nameEn: 'Isometric Prism Lattice',
      category: 'geometry',
      family: 'Isometric Geometry',
      curated: true,
      origin: 'Pinterest indexlove/de_fav#54/#58, de_swiss#02 · Raindrop 1787361263',
      pinterest: ['indexlove/de_fav#54', 'indexlove/de_fav#58', 'indexlove/de_swiss#02'],
      raindrop: ['1787361263'],
      principles: ['30°真等角投影3面陰影', '画家アルゴリズム奥行き描画', '破線境界バウンディング'],
      render: isometricPrismLattice,
    },

    // Part B: 文字×図形レイアウト構図 (17)
    {
      id: 'zurich-grid-poster',
      no: '18',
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
      no: '19',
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
      no: '20',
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
      no: '21',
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
      no: '22',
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
      no: '23',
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
      no: '24',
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
      no: '25',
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
      no: '26',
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
      no: '27',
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
      no: '28',
      name: '段階フェード・スタック組版',
      nameEn: 'Gradated Editorial Stack',
      category: 'layout',
      family: 'Gradated Editorial',
      origin: 'Raindrop 1955017955 (rikoutaku) · 1668360679 (malvah) · Pinterest de_fav#44',
      raindrop: ['1955017955', '1668360679'],
      pinterest: ['indexlove/de_fav#44'],
      principles: ['4×5グリッド＋交点ノード', '4語段階opacity減衰', '1px横罫インデックス表'],
      render: fadeStackEditorial,
    },
    {
      id: 'utilitarian-edge-grid',
      no: '29',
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
    {
      id: 'duotone-inline-poster',
      no: '30',
      name: 'デュオトーン多重線タイポ',
      nameEn: 'Duotone Inline Split Poster',
      category: 'layout',
      family: 'Duotone Editorial',
      curated: true,
      origin: 'Pinterest indexlove/de_duo#06, de_fav#38/#62 · Raindrop 1860374754',
      pinterest: ['indexlove/de_duo#06', 'indexlove/de_fav#38', 'indexlove/de_fav#62'],
      raindrop: ['1860374754'],
      principles: ['斜交2色分割と中間透かし面', '多重ワイヤーライン活字', '対角スラッシュ＋下部2連見本'],
      render: duotoneInlinePoster,
    },
    {
      id: 'tokyo-mag-editorial',
      no: '31',
      name: '和文マガジン縦横グリッド',
      nameEn: 'Tokyo Magazine Editorial Grid',
      category: 'layout',
      family: 'Japanese Magazine',
      curated: true,
      origin: 'Pinterest indexlove/de_ja_mag#02/#04/#05, de_fav#14/#69 · Raindrop 1631885941, 1631878784',
      pinterest: ['indexlove/de_ja_mag#02', 'indexlove/de_ja_mag#04', 'indexlove/de_ja_mag#05', 'indexlove/de_fav#14', 'indexlove/de_fav#69'],
      raindrop: ['1631885941', '1631878784'],
      principles: ['外周アクセント枠＋可視6列罫', '環境非依存の和文縦組み柱', '蛍光帯見出し＋特集窓2連'],
      render: tokyoMagEditorial,
    },
    {
      id: 'isometric-kinetic-poster',
      no: '32',
      name: '立体斜交タイポポスター',
      nameEn: 'Isometric Kinetic Poster',
      category: 'layout',
      family: 'Isometric Type',
      curated: true,
      origin: 'Pinterest indexlove/de_fav#54/#58 · Raindrop 1787361263, 1652558022',
      pinterest: ['indexlove/de_fav#54', 'indexlove/de_fav#58'],
      raindrop: ['1787361263', '1652558022'],
      principles: ['30°浮遊モノリススラブ', '面内クリップ＋斜交歪みタイポ', '暗背景マイクロ索引対比'],
      render: isometricKineticPoster,
    },
    {
      id: 'edge-crop-manifesto',
      no: '33',
      name: '四辺クロップ実験タイポ',
      nameEn: 'Edge-Crop Experimental Type',
      category: 'layout',
      family: 'Experimental Swiss',
      curated: true,
      origin: 'Pinterest indexlove/de_fav#40/#15/#28/#72 · Raindrop 1787370724',
      pinterest: ['indexlove/de_fav#40', 'indexlove/de_fav#15', 'indexlove/de_fav#28', 'indexlove/de_fav#72'],
      raindrop: ['1787370724'],
      principles: ['四隅端裁ち巨大活字フレーム', '中央静寂サンクチュアリ保護', '2段マイクロ索引組版'],
      render: edgeCropManifesto,
    },
    {
      id: 'studio-spec-sheet',
      no: '34',
      name: 'デジタルスタジオ仕様グリッド',
      nameEn: 'Digital Studio Spec Sheet',
      category: 'layout',
      family: 'Studio System',
      curated: true,
      origin: 'Pinterest indexlove/de_swiss#07/#08, de_fav#11/#12 · Raindrop 1631874701, 1639179006, 1631885941',
      pinterest: ['indexlove/de_swiss#07', 'indexlove/de_swiss#08', 'indexlove/de_fav#11', 'indexlove/de_fav#12'],
      raindrop: ['1631874701', '1639179006', '1631885941'],
      principles: ['実色HEX連動4連スウォッチ', '2×2ベントー矢印カード', '下端全幅ビッグスタジオロゴ'],
      render: studioSpecSheet,
    },
  ];

  function render(id, opts) {
    const def = FORMS.find((item) => item.id === id);
    if (!def) throw new Error(`SwissFormKit: unknown form id "${id}"`);
    return def.render(opts || {});
  }

  const API = {
    version: '1.2.0',
    PRESETS,
    FORMS,
    render,
    contrast,
    onColor,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  root.SwissFormKit = API;
})(typeof window !== 'undefined' ? window : globalThis);
