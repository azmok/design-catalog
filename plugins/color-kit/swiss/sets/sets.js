/* Swiss の「見本の組」— 配色を、図形と文字を組んだ1枚で見る。クラやん 2026-12-13
 * 1枚を縦（600×840）と横（1440×900）の両方で描く。中身の説明（名前・参考にした作品・役割・面積）は sets.json（AI 用）。
 * 参考は構図の型だけ（写さない）。文言は仮。会社名・人名・ロゴは使わない。
 *
 *   SwissSets.render(id, roles, { w, h, area }, CSCore, FormKit?)  // → SVG の文字列
 *   roles：{ paper, ink, primary, secondary, onPrimary, onBand, mute, hair }
 *   area ：{ paper, ink, primary, secondary }（engine.generate の area。無ければ既定）
 *
 * 役割の決まり：本文の字は墨。大きい字と印は主色（紙との比が 3 以上のときだけ。足りなければ墨）。帯とリンクは副色。
 * 字は Swiss Default（head-lite）の --lat（欧文）・--jp（和文）。 */
(function (root) {
  'use strict';
  const f = (x) => Math.round(x * 10) / 10;
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));

  function ctx(r, o, C) {
    const w = o.w, h = o.h, L = w > h, u = Math.min(w, h) / 100;
    const m = u * 6, cols = L ? 12 : 6, g = u * 2.4;
    const cw = (w - 2 * m - g * (cols - 1)) / cols;
    const x = (i) => m + i * (cw + g);                       // i 段目の左
    const span = (n) => n * cw + (n - 1) * g;                // n 段ぶんの幅
    const ratio = (a, b) => (C && C.contrast ? C.contrast(a, b) : 4.5);
    const mark = ratio(r.primary, r.paper) >= 3 ? r.primary : r.ink; // 大きい字と印
    const area = Object.assign({ paper: 0.55, ink: 0.1, primary: 0.3, secondary: 0.05 }, o.area || {});
    const T = (tx, ty, s, size, opt) => {
      opt = opt || {};
      const fam = opt.jp ? 'var(--jp, sans-serif)' : 'var(--lat, Arial)';
      return `<text x="${f(tx)}" y="${f(ty)}" font-size="${f(size)}" fill="${opt.fill || r.ink}"${opt.anchor ? ` text-anchor="${opt.anchor}"` : ''}${opt.deco ? ` text-decoration="${opt.deco}"` : ''} style="font-family:${fam};font-weight:${opt.wt || 400};letter-spacing:${opt.ls == null ? 0 : opt.ls}em">${s}</text>`;
    };
    const fit = (s, maxW, maxSize, k) => Math.min(maxSize, maxW / (String(s).length * (k || 0.56)));
    const R = (rx, ry, rw, rh, fill) => `<rect x="${f(rx)}" y="${f(ry)}" width="${f(Math.max(0, rw))}" height="${f(Math.max(0, rh))}" fill="${fill}"/>`;
    const H = (x1, y1, x2, stroke, sw) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y1)}" stroke="${stroke}" stroke-width="${sw || 1}"/>`;
    const V = (x1, y1, y2, stroke, sw) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x1)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${sw || 1}"/>`;
    return { r, w, h, L, u, m, cols, g, cw, x, span, ratio, mark, area, T, fit, R, H, V };
  }
  // Form Kit の図形（1枚の SVG）を、決めた枠に入れる。背景の紙の面は外す
  function nest(svg, x, y, w, h) {
    return String(svg).replace(/<rect width="100%" height="100%" fill="[^"]*"\/>/, '')
      .replace(/ width="[\d.]+" height="[\d.]+"/, ` x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMid slice"`);
  }
  const body = 'Das Raster ordnet die Fläche. Text steht links, die Zeilen folgen dem Grundlinienraster.';
  // 本文の行：語の切れ目で折る（1字の幅は字の大きさの 0.52 倍と見積もる）
  const lines = (c, x0, y0, wdt, n, size, fill) => {
    const per = Math.max(8, Math.floor(wdt / (size * 0.52)));
    const words = (body + ' ').repeat(8).trim().split(' ');
    const rows = [];
    let cur = '';
    for (const wd of words) {
      if ((cur + ' ' + wd).trim().length > per) { rows.push(cur); cur = wd; if (rows.length >= n) break; } else cur = (cur + ' ' + wd).trim();
    }
    return rows.slice(0, n).map((t, i) => c.T(x0, y0 + i * size * 1.45, t, size, { fill: fill || c.r.ink })).join('');
  };

  const SETS = {
    // 1. 大きな題と色の面
    'title-field'(c) {
      const { r, w, h, L, u, m, x, span, T, R, fit, mark, area } = c;
      const a = cl(c.amount * 1.12, 0.18, L ? .58 : .53);
      let s = '';
      if (L) {
        const fw = w * a;
        s += R(0, 0, fw, h, r.primary) + T(m, h - m * 2, '26', fit('26', fw - 2 * m, h * 0.42, 0.6), { fill: r.onPrimary, wt: 800, ls: -0.05 });
        const tx = fw + m, tw = w - tx - m;
        s += T(tx, m + u * 24, 'Form', fit('Form', tw, u * 22, .66), { wt: 800, ls: -0.05, fill: mark });
        s += T(tx, m + u * 47, 'und Farbe', fit('und Farbe', tw, u * 26), { wt: 800, ls: -0.05 });
      } else {
        const fh = h * a;
        s += R(0, 0, w, fh, r.primary) + T(m, fh - m * 0.6, '26', fit('26', w * 0.5, fh * 0.68, 0.6), { fill: r.onPrimary, wt: 800, ls: -0.05 });
        s += T(m, fh + u * 22, 'Form', fit('Form', w - 2 * m, u * 30), { wt: 800, ls: -0.05, fill: mark });
        s += T(m, fh + u * 44, 'und Farbe', fit('und Farbe', w - 2 * m, u * 30), { wt: 800, ls: -0.05 });
      }
      const y = h - m - u * 6, n = L ? 3 : 2, step = L ? 2 : 3, x0 = L ? c.cols - 6 : 0;
      ['14.03.—27.04.2026', 'Halle Nord, Ebene 2', 'Eintritt frei'].slice(0, n + (L ? 0 : 1)).forEach((t, i) => {
        const col = x0 + (i % (L ? 3 : 2)) * step, row = L ? 0 : Math.floor(i / 2);
        s += T(x(col), y + row * u * 4.5, t, u * 2.6, { wt: 500 });
      });
      return s;
    },
    // 2. グリッドの段と細い罫
    'grid-rules'(c) {
      const { r, w, h, L, u, m, cols, x, span, cw, T, H, V, R, mark } = c;
      let s = '';
      for (let i = 0; i <= cols; i++) { const xx = i === cols ? w - m : x(i); s += V(xx, m, h - m, r.hair, 1); }
      const rows = L ? 6 : 8, rh = (h - 2 * m) / rows;
      for (let j = 0; j <= rows; j++) s += H(m, m + j * rh, w - m, j === 0 || j === rows ? r.ink : r.hair, j === 0 ? 2 : 1);
      s += T(x(0), m + rh * 0.62, 'Raster 05', u * (L ? 5 : 6.4), { wt: 700, ls: -0.03 });
      s += R(x(L ? 4 : 2), m + rh * 1.2, span(L ? 7 : 4), rh * cl(c.amount * 2.5, .12, .78), r.primary);
      const blocks = L ? [[0, 2], [4, 2], [8, 2]] : [[0, 2], [3, 4], [0, 6]];
      blocks.forEach(([col, row], i) => {
        s += T(x(col), m + rh * row + u * 3.6, ['Modul', 'Spalte', 'Zeile'][i], u * 2.8, { wt: 700 });
        s += lines(c, x(col), m + rh * row + u * 7.4, span(L ? 3 : 3), L ? 4 : 3, u * 2.1);
      });
      s += T(x(L ? 8 : 3), h - m - rh * 0.4, 'Mehr lesen →', u * 2.4, { fill: r.link || r.ink, wt: 600, deco: 'underline' });
      return s;
    },
    // 3. 見出しだけ
    headline(c) {
      const { r, w, h, L, u, m, T, fit, mark, H } = c;
      const words = ['Raster', 'Kontrast', 'Rhythmus'];
      let s = T(m, m + u * 3, 'Vortragsreihe — Herbst 2026', u * 2.6, { wt: 500 }) + H(m, m + u * 6, w - m, r.ink, 1.5);
      const top = m + u * 10, avail = h - top - m - u * 6, lh = avail / words.length;
      words.forEach((wd, i) => {
        const size = Math.min(fit(wd, w - 2 * m, lh * 1.08, 0.58), lh * 1.08) * cl(.89+c.amount*.4,.89,1);
        s += T(m - size * 0.04, top + lh * (i + 1) - lh * 0.14, wd, size, { wt: 800, ls: -0.055, fill: i === 1 || c.amount > .24 && i === 0 ? mark : r.ink });
      });
      s += T(m, h - m, '19.00 Uhr · Saal 3', u * 2.6, { wt: 500 }) + T(w - m, h - m, 'Nr. 03', u * 2.6, { wt: 500, anchor: 'end' });
      return s;
    },
    // 4. 記事のヒーロー（帯は副色、題は帯の上の字の色）
    'article-hero'(c) {
      const { r, w, h, L, u, m, x, span, T, R, fit, mark } = c;
      const bh = h * cl(c.area.secondary * 1.1 * c.step, L ? .42 : .32, L ? .5 : .48);
      let s = R(0, 0, w, bh, r.secondary);
      s += T(x(0), m + u * 2, 'Journal / Typografie', u * 2.4, { fill: r.onBand, wt: 600 });
      const tw = span(L ? 8 : 6), ts = fit('Die Ordnung', tw, u * 13);
      s += T(x(0), bh - m - ts * 0.98, 'Die Ordnung', ts, { fill: r.onBand, wt: 800, ls: -0.04 });
      s += T(x(0), bh - m, 'der Fläche', ts, { fill: r.onBand, wt: 800, ls: -0.04 });
      const by = bh + m + u * (1 + 5*c.area.primary);
      s += T(x(0), by + u * 12, '01', u * 16, { fill: mark, wt: 800, ls: -0.05 });
      const bx = L ? 3 : 2, bw = span(L ? 5 : 4);
      s += T(x(bx), by + u * 1, 'Einleitung', u * 3, { wt: 700 });
      s += lines(c, x(bx), by + u * 6, bw, L ? 7 : 12, u * 2.2);
      if (L) { s += T(x(9), by + u * 1, 'Siehe auch', u * 2.4, { wt: 700 }); ['Raster im Netz', 'Linksbündig', 'Grotesk'].forEach((t, i) => { s += T(x(9), by + u * (6 + i * 4), t, u * 2.2, { fill: r.link || r.ink, deco: 'underline' }); }); }
      else s += T(x(bx), h - m, 'Weiterlesen →', u * 2.4, { fill: r.link || r.ink, deco: 'underline', wt: 600 });
      return s;
    },
    // 5. Web の最初の画面（ナビ・題・ボタン）
    'web-first'(c, FK) {
      const { r, w, h, L, u, m, x, span, T, R, H, fit, mark } = c;
      let s = T(m, m + u * 2, 'Atelier Raster', u * 2.8, { wt: 800, ls: -0.02 });
      const nav = ['Arbeiten', 'Studio', 'Journal', 'Kontakt'];
      if (L) nav.forEach((t, i) => { s += T(w - m - (3 - i) * u * 11, m + u * 2, t, u * 2.2, { wt: 500, anchor: 'end', fill: i === 2 ? r.secondary : r.ink }); });
      else s += T(w - m, m + u * 2, 'Menü', u * 2.4, { wt: 600, anchor: 'end' });
      s += H(m, m + u * 5, w - m, r.ink, 1);
      const tw = span(L ? 7 : 6), ty = m + u * (L ? 22 : 24);
      const size = fit('Gestaltung', tw, u * (L ? 15 : 16));
      s += T(m, ty, 'Gestaltung', size, { wt: 800, ls: -0.05 }) + T(m, ty + size * 0.95, `mit System<tspan fill="${mark}">.</tspan>`, size, { wt: 800, ls: -0.05 });
      const py = ty + size * 1.6;
      s += lines(c, m, py, span(L ? 5 : 6), 2, u * 2.3);
      const bty = py + u * 8, bw = u * 26, bh = u * 7;
      s += R(m, bty, bw, bh, r.primary) + T(m + bw / 2, bty + bh * 0.64, 'Projekt anfragen', u * 2.4, { fill: r.onPrimary, wt: 600, anchor: 'middle' });
      s += T(m + bw + u * 4, bty + bh * 0.64, 'Arbeiten ansehen →', u * 2.4, { fill: r.link || r.ink, wt: 600, deco: 'underline' });
      const fx = L ? x(8) : m, fy = L ? m + u * 10 : bty + bh + u * 6, fw = L ? span(4) : w - 2 * m, fh = L ? h - fy - m : h - fy - m;
      if (FK && fh > u * 8) s += nest(FK.arcModule({ w: 600, h: 600 * fh / fw, cols: L ? 3 : 4, rows: L ? 4 : 2, gap: cl(24 - c.amount*60, 4, 24), empty:cl(.42-c.amount,0,.42), seed: 11, tokens: { paper: r.paper, ink: r.ink, primary: r.primary, secondary: r.secondary } }), fx, fy, fw, fh);
      return s;
    },
    // 6. 表と数字
    'data-table'(c) {
      const { r, w, h, L, u, m, x, span, T, R, H, mark } = c;
      let s = T(m, m + u * 3, 'Jahresbericht 2026 — Kennzahlen', u * 2.8, { wt: 700 }) + H(m, m + u * 6, w - m, r.ink, 1.5);
      s += T(m - u, m + u * (L ? 30 : 28), '72%', u * (L ? 30 : 26), { wt: 800, ls: -0.06, fill: mark });
      s += T(m, m + u * (L ? 36 : 34), 'Anteil der Drucksachen auf Recyclingpapier', u * 2.3, {});
      const tx = L ? x(6) : m, tw = L ? span(6) : w - 2 * m, ty0 = L ? m + u * 12 : m + u * 42;
      const rows = [['Quartal', 'Auflage', 'Anteil'], ['Q1', '12 400', '64%'], ['Q2', '15 100', '69%'], ['Q3', '13 800', '74%'], ['Q4', '16 900', '81%']];
      const rh = u * 5.6;
      rows.forEach((row, i) => {
        const y = ty0 + i * rh;
        row.forEach((cell, j) => { s += T(j === 0 ? tx : tx + tw * (j === 1 ? 0.62 : 1), y + rh * 0.62, cell, u * 2.3, { wt: i === 0 ? 700 : 400, anchor: j === 0 ? null : 'end' }); });
        s += H(tx, y + rh, tx + tw, i === 0 ? r.ink : r.hair, i === 0 ? 1.5 + 5*c.amount : 1);
      });
      const cy = ty0 + rows.length * rh + u * 6, ch = h - cy - m - u * 4, bw = tw * cl(.075 + c.amount * .43,.075,.22);
      if (ch > u * 6) [0.64, 0.69, 0.74, 0.81].forEach((v, i) => {
        const bh = ch * v;
        s += R(tx + i * tw * .255, cy + ch - bh, bw, bh, i === 3 || i < 4*c.share-1 ? r.primary : r.secondary);
        s += T(tx + i * tw * .255, cy + ch + u * 3.2, 'Q' + (i + 1), u * 2, {});
      });
      return s;
    },
    // 7. 半円のモジュールと題（Form Kit の arc-module）
    'arc-grid'(c, FK) {
      const { r, w, h, L, u, m, x, span, T, R, fit, mark, area } = c;
      const a = cl(c.amount * 2, 0.3, L ? .66 : .54);
      const gw = L ? (w - 2 * m) * a : w - 2 * m, gh = L ? h - 2 * m : (h - 2 * m) * a;
      let s = FK ? nest(FK.arcModule({ w: 600, h: 600 * gh / gw, cols: L ? 4 : 3, rows: L ? 3 : 3, gap: 8, seed: 4, empty: 0.18, tokens: { paper: r.paper, ink: r.ink, primary: r.primary, secondary: r.secondary } }), m, m, gw, gh) : R(m, m, gw, gh, mark);
      const tx = L ? m + gw + u * 5 : m, ty = L ? m + u * 16 : m + gh + u * 13, tw = L ? w - tx - m : w - 2 * m;
      s += T(tx, ty, 'Bogen', fit('Bogen', tw, u * 16), { wt: 800, ls: -0.05 });
      if (tw < u*56) {
        s += T(tx, ty + u*7, 'Module aus Halbkreisen,', u*2.3);
        s += T(tx, ty + u*10, 'auf das Raster gesetzt.', u*2.3);
      } else s += T(tx, ty + u*7, 'Module aus Halbkreisen, auf das Raster gesetzt.', u*2.3);
      s += T(tx, h - m, '08.05.2026 · Werkstatt 4', u * 2.4, { wt: 600 });
      return s;
    },
    // 8. 点の行列と日付（Form Kit の dot-matrix）
    'dot-dates'(c, FK) {
      const { r, w, h, L, u, m, x, span, T, H, fit, mark } = c;
      const dh = L ? h * 0.5 : h * 0.42;
      let s = FK ? nest(FK.dotMatrix({ w: 600, h: 600 * dh / (w - 2 * m), cols: L ? 32 : 16, rows: L ? 10 : 12, r: (L ? 8 : 16) * Math.sqrt(cl(c.amount/.3,.1,1)), fade: c.amount < .12 ? 'right' : 'none', tokens: { paper: r.paper, ink: r.ink }, color: r.primary }), m, m, w - 2 * m, dh) : '';
      const ty = m + dh + u * 4;
      s += H(m, ty, w - m, r.secondary, u * 0.8);
      const dates = [['12', 'Juni'], ['13', 'Juni'], ['14', 'Juni']];
      const colW = (w - 2 * m) / 3;
      dates.forEach(([d, mo], i) => {
        const size = fit('00', colW * 0.92, (h - ty - m) * 0.7, 0.6);
        s += T(m + i * colW, ty + size * 0.95, d, size, { wt: 800, ls: -0.05 });
        s += T(m + i * colW, ty + size * 0.95 + u * 5, mo + ' 2026', u * 2.5, { wt: 500 });
      });
      return s;
    },
    // 9. 色の地に墨の字（参考の 1 割強は地が色）
    'color-ground'(c) {
      const { r, w, h, L, u, m, x, span, T, R, H, fit, ratio } = c;
      const on = ratio(r.ink, r.primary) >= 4.5 ? r.ink : r.onPrimary;
      const field = cl(c.amount + .06, L ? .5 : .39, .71);
      let s = R(0, 0, w, h * field, r.primary);
      s += T(m, m + u * 3, 'Sommerprogramm', u * 2.8, { wt: 700, fill: on }) + H(m, m + u * 6, w - m, on, 1.5);
      const tw = span(L ? 8 : 6), size = fit('Licht', tw, u * (L ? 34 : 40), 0.55);
      s += T(m - size * 0.04, m + u * 8 + size * 0.85, 'Licht', size, { wt: 800, ls: -0.06, fill: on });
      const sq = Math.min(u*32, Math.sqrt(w*h*c.area.secondary));
      s += R(w - m - sq, h - m - sq, sq, sq, r.secondary);
      s += T(m, h - m - u * 5, '21.06.—23.08.2026', u * 3, { wt: 700 }) + T(m, h - m, 'Freitags ab 18 Uhr', u * 2.4, {});
      return s;
    },
    // 10. 縦に積む語の一覧
    'word-stack'(c) {
      const { r, w, h, L, u, m, x, span, T, H, fit, mark } = c;
      const words = ['Befragen', 'Bewerten', 'Bewegen', 'Bereichern', 'Bewahren', 'Beginnen'];
      const top = m + u * 8, lh = (h - top - m - u * 2) / words.length;
      let s = T(m, m + u * 3, 'Sechs Verben', u * 2.8, { wt: 700 }) + T(w - m, m + u * 3, '2026', u * 2.8, { wt: 700, anchor: 'end' });
      const size = Math.min(lh * cl(.7+c.amount*.5,.7,.86), fit('Bereichern', (L ? span(9) : w - 2 * m - u * 8), lh, 0.56));
      words.forEach((wd, i) => {
        const y = top + lh * (i + 1);
        s += H(m, top + lh * i, w - m, i === 0 ? r.ink : r.hair, i === 0 ? 1.5 + 5*c.amount : 1);
        s += T(m, y - lh * 0.18, wd, size, { wt: i === 3 ? 800 : 600, ls: -0.04, fill: Math.abs(i-3) <= Math.round(c.amount*6) ? mark : r.ink });
        s += T(w - m, y - lh * 0.18, String(i + 1).padStart(2, '0'), u * 2.4, { anchor: 'end', fill: i === 3 ? r.link || r.ink : r.ink, wt: 600 });
      });
      return s;
    }
  };

  function render(id, roles, o, C, FK) {
    const fn = SETS[id];
    if (!fn) throw new Error('SwissSets: 無い組 ' + id);
    o = Object.assign({ w: 600, h: 840 }, o);
    // Reassign the large surface and its paired foreground together.
    const a = o.area;
    const swap = a && (id === 'article-hero' ? a.primary > a.secondary : a.secondary > a.primary);
    const mapped = swap ? { ...roles, primary:roles.secondary, secondary:roles.primary,
      onPrimary:roles.onBand, onBand:roles.onPrimary } : roles;
    const c = ctx(mapped, swap ? {...o, area:{...a, primary:a.secondary, secondary:a.primary}} : o, C);
    c.step = o.step || 1;
    c.amount = cl(c.area.primary * c.step, 0, .65);
    c.share = c.area.primary / (c.area.primary + c.area.secondary || 1);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}" role="img" aria-label="${id}"><rect width="100%" height="100%" fill="${roles.paper}"/>${fn(c, FK || null)}</svg>`;
  }

  const API = { version: '0.1.0', ids: Object.keys(SETS), render };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.SwissSets = API;
})(typeof window !== 'undefined' ? window : globalThis);
