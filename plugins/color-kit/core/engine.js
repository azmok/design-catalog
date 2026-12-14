/* Color Kit — 配色の生成エンジン（流儀に依らない core）。クラやん 2026-12-13
 * 流儀ごとの model.json（<流儀>/model.json。参考画像から数えた分布）を渡すと、その流儀らしい配色を作って点数を付ける。
 * 色の計算は core/cs-core.js（Color Studio の色のエンジン v3 の写し）だけを使う。ここで式を書き足さない。
 *
 *   const eng = ColorKit.create(model, CSCore);
 *   eng.generate({ hue: 25, accents: 1, ink: 'auto', seed: 7, n: 8 })  // → [{ paper, ink, primary, secondary, accent2?, inkMode, relations, score, parts, scales, area }]
 *   accents：強い色の数（1 か 2）。1 のとき secondary は墨を明るくした段（2色刷りの型）
 *   tension：0–100 (Swiss 15, Mix 50, Avant-garde 85). Score stays on the Swiss scale.
 *   area：紙・墨・主色・副色の面積の割合（合計 1）。参考の面積の分布（model.usage.areaByAccents。強い色の数ごと）から作る。
 *         accents 1 の参考は副色の面が無いので、副色は帯・リンクに使う分だけ（主色の 1/8）を置く
 *   eng.score(palette)        // → 0〜100 の「らしさ」と内訳
 *   eng.toColorStudio(p)      // → Color Studio のプリセット（sgcs-presets/v1 の1件）
 *   eng.toFormKit(p)          // → Form Kit の tokens
 */
(function (root) {
  'use strict';

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(model, C) {
    if (!C) throw new Error('ColorKit: CSCore（core/cs-core.js）が要る');
    const g = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) * ((x - m) / s));
    const hd = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
    const L_C_H = (h) => C.lch(C.lab(h));
    const rel = model.relation;
    const relMax = Math.max(...rel.bins);

    function normal(R, m, s) { // Box–Muller
      const u = Math.max(1e-9, R()), v = R();
      return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    function pick(R, weights) {
      const t = weights.reduce((a, b) => a + b, 0) * R();
      let s = 0;
      for (let i = 0; i < weights.length; i++) { s += weights[i]; if (t <= s) return i; }
      return weights.length - 1;
    }
    function sampleHue(R) {
      const hs = model.hues;
      if (!hs.length) return R() * 360;
      return C.norm(hs[pick(R, hs.map((x) => x.w))].h + normal(R, 0, 18));
    }
    function sampleRelation(R) {
      const i = pick(R, rel.bins);
      return Math.max(0, rel.centers[i] + (R() - 0.5) * 30);
    }

    // 1案を作る
    function one(R, o) {
      // 15 reproduces the original distribution. Higher tension explores chroma and hue gaps.
      const bend = (o.tension - 15) / 85;
      const spread = 1 + bend * 0.8;
      const distance = () => {
        const d = sampleRelation(R);
        if (bend <= 0) return d;
        const edge = R() < 0.5 ? 20 : 170;
        return d + bend * (edge - d);
      };
      const P = model.paper, I = model.ink, A = model.accent;
      const pH = normal(R, P.warmHue[0], P.warmHue[1]);
      const paper = C.mapColor(Math.min(0.99, Math.max(0.9, normal(R, P.L.mean, P.L.sd))), Math.min(0.03, Math.abs(normal(R, P.C.mean, P.C.sd))), pH);
      const accent = (h) => C.mapColor(Math.min(0.85, Math.max(0.4, normal(R, A.L.mean, A.L.sd * spread))), Math.max(0.07, normal(R, A.C.mean * (1 + 0.55 * bend), A.C.sd * spread)), h);
      const h1 = o.primary ? o.hue : o.hue == null ? sampleHue(R) : C.norm(o.hue + normal(R, 0, 6));
      const out = { paper, primary: o.primary || accent(h1), relations: [] };
      const sign = R() < 0.5 ? -1 : 1;
      if (o.accents >= 2) { // 2つ目の強い色：色相の離れ方の分布から
        const d = distance();
        out.accent2 = accent(C.norm(h1 + sign * d));
        out.relations.push({ with: 'accent' });
      }
      // 墨：色の付いた墨（主色から分布どおりに色相を離す）か、色の薄い墨か、主色を深くした墨（1色刷り）
      let mode = o.ink;
      if (mode === 'auto') mode = R() < I.coloredShare ? 'colored' : 'neutral';
      let inkH = pH;
      if (mode === 'colored') { const d = distance(); inkH = C.norm(h1 - sign * d); out.relations.push({ with: 'ink' }); }
      if (mode === 'none') inkH = h1;
      const inkC = mode === 'neutral' ? Math.min(0.015, Math.abs(normal(R, 0.008, 0.005))) : Math.max(0.05, normal(R, Math.max(I.C.mean, 0.07), 0.03));
      out.ink = C.mapColor(Math.min(0.45, Math.max(0.12, normal(R, I.L.mean, I.L.sd))), inkC, inkH);
      out.inkMode = mode;
      // 読める条件：墨と紙は 7 以上、強い色と紙は 3 以上（足りなければ Color Studio の tone で明るさだけ動かす）
      const rules = model.rules;
      if (C.contrast(paper, out.ink) < rules.inkOnPaper) out.ink = C.tone(paper, out.ink, rules.inkOnPaper + 0.2);
      for (const k of (o.primary ? ['accent2'] : ['primary', 'accent2'])) if (out[k] && C.contrast(paper, out[k]) < rules.accentOnPaper) out[k] = C.tone(paper, out[k], rules.accentOnPaper + 0.1);
      // Keep a dark user swatch intact. Move a colliding ink away from it.
      if (o.primary && C.dist(out.ink,o.primary) < rules.minAccentGap) {
        const lightness = L_C_H(o.primary)[0] < 0.27 ? 0.43 : 0.105;
        out.ink = C.mapColor(lightness,inkC,inkH);
        if (C.contrast(paper,out.ink) < rules.inkOnPaper) return null;
      }
      for (const rel of out.relations) {
        const other = rel.with === 'ink' ? out.ink : out.accent2;
        rel.d = Math.round(hd(L_C_H(out.primary)[2], L_C_H(other)[2]));
      }
      const cols = ['primary', 'accent2', 'ink'].map((k) => out[k]).filter(Boolean);
      for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) if (C.dist(cols[i], cols[j]) < rules.minAccentGap) return null;
      // 副色：2つ目の強い色があればそれ。無ければ墨を明るくした段（紙との比 4.6。Color Studio の scale の 9 段目）
      out.secondary = out.accent2 || C.scale(out.ink, paper)[8];
      return out;
    }

    function score(p) {
      const P = model.paper, I = model.ink, A = model.accent;
      const [pl, pc] = L_C_H(p.paper), [il, ic] = L_C_H(p.ink);
      const parts = {
        紙: g(pl, P.L.mean, P.L.sd * 1.5) * g(pc, P.C.mean, P.C.sd * 2 + 0.005),
        墨: g(il, I.L.mean, I.L.sd * 1.5) * (p.inkMode === 'neutral' ? 1 : g(ic, Math.max(I.C.mean, 0.07), 0.05))
      };
      const acc = ['primary', 'accent2'].filter((k) => p[k]);
      parts['強い色'] = acc.reduce((v, k) => { const [l, c] = L_C_H(p[k]); return v * g(l, A.L.mean, A.L.sd * 1.5) * g(c, A.C.mean, A.C.sd * 1.5); }, 1) ** (1 / acc.length);
      const h1 = L_C_H(p.primary)[2];
      const pairs = [];
      if (p.accent2) pairs.push(L_C_H(p.accent2)[2]);
      if (p.inkMode === 'colored') pairs.push(L_C_H(p.ink)[2]);
      if (pairs.length) parts['色相の離れ方'] = pairs.reduce((v, h) => {
        const d = hd(h1, h);
        const w = rel.centers.reduce((s, c, i) => s + rel.bins[i] * g(d, c, 14), 0);
        return v * Math.min(1, w / relMax);
      }, 1) ** (1 / pairs.length);
      parts['読みやすさ'] = Math.min(1, C.contrast(p.paper, p.ink) / 10);
      const vals = Object.values(parts);
      const total = Math.round(100 * Math.exp(vals.reduce((s, v) => s + Math.log(Math.max(v, 1e-4)), 0) / vals.length));
      return { total, parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, Math.round(v * 100)])) };
    }

    // 面積の割合：参考の平均（強い色の数ごと）のまわりで少しゆらす。「その他」（写真・灰色など）は紙に足して、4つで合計 1 にする
    function area(R, nAcc) {
      const U = model.usage;
      if (!U) return null;
      const by = U.areaByAccents || {}, base = by[String(nAcc)] || {};
      const sd = (k) => (U.area[k] ? U.area[k].sd : 0.05) * 0.35;
      const v = {};
      for (const k of ['paper', 'ink', 'primary', 'secondary']) v[k] = Math.max(0, normal(R, base[k] != null ? base[k] : U.area[k].mean, sd(k)));

      v.paper += Math.max(0, base.other != null ? base.other : U.area.other.mean);
      v.ink = Math.max(v.ink, 0.04); v.primary = Math.max(v.primary, 0.05); // 字と印が読める分は残す
      if (nAcc < 2) v.secondary = v.primary / 8;
      const t = v.paper + v.ink + v.primary + v.secondary;
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / t]));
    }

    // Largest remainders, as in Color Studio. Round once across all roles.
    function areaPercent(area) {
      if (!area) return null;
      const keys = ['paper','ink','primary','secondary'];
      const weights = keys.map(k => Math.max(0, Number(area[k]) || 0));
      const total = weights.reduce((a,b) => a+b,0);
      if (!Number.isFinite(total) || !total) return null;
      const exact = weights.map(v => v * 100 / total);
      const units = exact.map(Math.floor);
      const order = keys.map((_,i) => i).sort((a,b) => (exact[b]-units[b])-(exact[a]-units[a]));
      const left = 100 - units.reduce((a,b) => a+b,0);
      for (let i=0; i<left; i++) units[order[i]]++;
      return Object.fromEntries(keys.map((k,i) => [k,units[i]]));
    }

    function parseHex(value) {
      const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(value).trim());
      if (!match) return null;
      const h = match[1].toUpperCase();
      return '#' + (h.length === 3 ? h.replace(/./g, x => x+x) : h);
    }

    function generate(opts) {
      const o = Object.assign({ hue: null, accents: 1, ink: 'auto', seed: 1, n: 8, tries: 500 }, opts);
      if (!Number.isFinite(o.n) || o.n < 1) return [];
      if (o.primary != null) {
        o.primary = parseHex(o.primary);
        if (!o.primary) throw new TypeError('Invalid primary HEX');
        const [,chroma,h] = L_C_H(o.primary);
        o.hue = chroma < 0.0001 ? 0 : h;
      }
      o.n = Math.floor(o.n);
      o.tension = Number.isFinite(o.tension) ? Math.max(0, Math.min(100, o.tension)) : 15;
      const bend = Math.max(0, (o.tension - 15) / 85);
      const R = rng(o.seed);
      const pool = [];
      for (let i = 0; i < o.tries; i++) {
        const p = one(R, o);
        if (!p) continue;
        const s = score(p);
        pool.push(Object.assign(p, { score: s.total, parts: s.parts }));
      }
      // Keep the Swiss score intact. Rank by proximity to a lower score, with a chroma preference.
      if (!bend) pool.sort((a, b) => b.score - a.score);
      else {
        const target = 100 - 50 * bend;
        const rank = p => -Math.abs(p.score - target) + bend * 25 * L_C_H(p.primary)[1];
        const ranks = new Map(pool.map(p => [p, rank(p)]));
        pool.sort((a, b) => ranks.get(b) - ranks.get(a));
      }
      const out = [];
      // In tight hue ranges relax only cross-candidate similarity, never contrast or within-palette constraints.
      for (const gap of [0.08, 0.06, 0.04, 0.02, 0.001]) {
        for (const p of pool) {
          if (out.some(q => C.dist(q.primary, p.primary) < gap && C.dist(q.ink, p.ink) < gap && (!o.primary || (C.dist(q.paper,p.paper)<gap && C.dist(q.secondary,p.secondary)<gap)))) continue;
          out.push(p);
          if (out.length >= o.n) break;
        }
        if (out.length >= o.n) break;
      }
      out.sort((a,b) => pool.indexOf(a) - pool.indexOf(b));
      for (const p of out) p.scales = Object.fromEntries(['primary', 'secondary', 'ink'].filter((k) => p[k]).map((k) => [k, C.scale(p[k], p.paper)]));
      const RA = rng(o.seed * 7 + 3);
      for (const p of out) p.area = area(RA, p.accent2 ? 2 : 1);
      for (const p of out) p.tension = o.tension;
      return out;
    }

    // Derive UI colors without changing the source, scores, saved swatches or Form Kit tokens.
    function textColors(p) {
      const foreground = (bg, candidates) => {
        const pick = list => list.reduce((a,b) => C.contrast(bg,a) >= C.contrast(bg,b) ? a : b);
        const preferred = pick(candidates);
        return C.contrast(bg, preferred) >= 4.5 ? preferred : pick(['#000000', '#FFFFFF']);
      };
      let link = p.secondary;
      if (C.contrast(p.paper, link) < 4.5) link = C.tone(p.paper, link, 4.6);
      return {
        link: foreground(p.paper, [link]),
        onPrimary: foreground(p.primary, [p.ink, p.paper, '#FFFFFF', '#111111']),
        onBand: foreground(p.secondary, [p.paper, p.ink, '#FFFFFF'])
      };
    }

    // Compare the two assignments using percentage points in the ORIGINAL palette.
    function mapping(p, normal, reversed) {
      const target = areaPercent(p.area);
      const error = a => (target.primary-a.primary)**2 + (target.secondary-a.secondary)**2;
      const swap = target && normal && reversed ? error(reversed) < error(normal)
        : !!target && target.secondary > target.primary;
      return { target, swap, actual: (swap ? reversed : normal) || null };
    }

    function articleColors(p, bandPercent = 1) {
      const plan = mapping(p, {primary:bandPercent, secondary:0}, {primary:0, secondary:bandPercent});
      // Choose from raw fractions even when both integer labels round to the same number.
      if (plan.target) plan.swap = Number(p.area.secondary) > Number(p.area.primary);
      const role = plan.swap ? 'secondary' : 'primary';
      const t = textColors(p), band = p[role], on = plan.swap ? t.onBand : t.onPrimary;
      const mark = plan.swap ? p.primary : p.secondary;
      return { ...plan, role, band, on, dot: C.contrast(mark,band) >= 3 ? mark : on, link:t.link };
    }

    // Sample the final RGBA raster. Do not force tinted or photographic pixels into a role.
    function coverage(p, rgba) {
      const keys = ['paper','ink','primary','secondary'];
      const colors = keys.map(k => [1,3,5].map(i => parseInt(p[k].slice(i,i+2),16)));
      if (!rgba.length || new Set(keys.map(k=>p[k].toLowerCase())).size !== 4) return null;
      const counts = [0,0,0,0,0];
      for (let i=0;i<rgba.length;i+=4) {
        let best=40**2, idx=4;
        if (rgba[i+3] >= 250) for (let j=0;j<4;j++) {
          const c=colors[j], d=(rgba[i]-c[0])**2+(rgba[i+1]-c[1])**2+(rgba[i+2]-c[2])**2;
          if (d<best) { best=d; idx=j; }
        }
        counts[idx]++;
      }
      return Object.fromEntries([...keys,'other'].map((k,j)=>[k,counts[j]*400/rgba.length]));
    }

    function toColorStudio(p, name) {
      return { name: name || 'Engine ' + p.primary, config: { count: 2, primary: p.primary, secondary: p.secondary, strategy: p.tension >= 85 ? 'Avant-garde' : 'Complementary', t: p.tension == null || p.tension === 15 ? 45 : p.tension, neutral: 'Warm', neutralCustom: [p.paper, p.ink], mode: 'neutral', dark: false, pattern: 0, visual: null, slots: [8, 1, 6], manual: [false, false, false] } };
    }
    function toFormKit(p) {
      return { paper: p.paper, ink: p.ink, primary: p.primary, secondary: p.secondary, glowA: p.secondary, glowB: p.primary };
    }
    return { generate, parseHex, score, areaPercent, textColors, mapping, articleColors, coverage, toColorStudio, toFormKit, model };
  }

  const API = { create, rng, version: '0.3.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.ColorKit = API;
})(typeof window !== 'undefined' ? window : globalThis);
