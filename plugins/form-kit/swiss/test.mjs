import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const K = require('./swiss-forms.js');

const CURATED_IDS = [
  'neural-halftone-aura',
  'topographic-contour-field',
  'cosmos-orbital-particles',
  'illusion-diagonal-capsules',
  'isometric-prism-lattice',
  'duotone-inline-poster',
  'tokyo-mag-editorial',
  'isometric-kinetic-poster',
  'edge-crop-manifesto',
  'studio-spec-sheet',
];

test('has exactly 34 forms split 17 geometry + 17 layout (v1.3.0)', () => {
  assert.equal(K.version, '1.3.0');
  assert.equal(K.FORMS.length, 34);
  assert.equal(K.FORMS.filter((f) => f.category === 'geometry').length, 17);
  assert.equal(K.FORMS.filter((f) => f.category === 'layout').length, 17);
  const ids = new Set(K.FORMS.map((f) => f.id));
  assert.equal(ids.size, 34);
  assert.equal(Object.keys(K.PRESETS).length, 12);
  for (const reqId of CURATED_IDS) {
    assert.ok(ids.has(reqId), `Missing curated v1.2.0 form: ${reqId}`);
  }
  assert.equal(K.FORMS.filter((f) => f.curated).length, 10);
  assert.equal(K.FORMS.filter((f) => f.raindrop || f.pinterest).length, 18);
});

test('all 34 forms render valid well-formed SVG across all 12 presets (408 renders)', () => {
  for (const def of K.FORMS) {
    for (const [presetName, tokens] of Object.entries(K.PRESETS)) {
      const svg = K.render(def.id, { tokens, seed: 3, gridOverlay: true });
      assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${def.id}/${presetName}`);
      assert.match(svg, /<\/svg>$/, `${def.id}/${presetName}`);
      assert.ok(!svg.includes('NaN'), `${def.id}/${presetName} must not contain NaN`);
      assert.ok(!svg.includes('undefined'), `${def.id}/${presetName} must not contain undefined`);
    }
  }
});

test('repeated SVG renders emit unique internal defs ids to avoid DOM collisions', () => {
  const seen = new Set();
  for (const def of K.FORMS) {
    const a = K.render(def.id, { seed: 1 });
    const b = K.render(def.id, { seed: 2 });
    const idsA = [...a.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    const idsB = [...b.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    for (const id of [...idsA, ...idsB]) {
      assert.ok(!seen.has(id), `Duplicate internal SVG id "${id}" in ${def.id}`);
      seen.add(id);
    }
  }
});

test('handles empty/blank custom strings and XSS-like input safely across all 34 forms', () => {
  for (const def of K.FORMS) {
    const emptySvg = K.render(def.id, { title: '', subtitle: '', kicker: '', number: '' });
    assert.match(emptySvg, /^<svg /, `${def.id} empty input`);
    assert.ok(!emptySvg.includes('NaN'), `${def.id} empty input NaN`);

    const xssSvg = K.render(def.id, { title: '<script>alert(1)</script>', subtitle: '"&<', number: '"&<' });
    assert.ok(!xssSvg.includes('<script>'), `${def.id} must escape script tags`);
  }
});

test('throws on unknown form id', () => {
  assert.throws(() => K.render('does-not-exist'), /unknown form id/);
});

// ---------- v1.3.0：配色の外の色を出さない・入力の守り・配色の比率（クラやん 2026-12-18） ----------
const B = require('./balance.js');

function paletteColors(svg) {
  const body = svg.replace(/<mask[\s\S]*?<\/mask>/g, '').replace(/<g class="sf-grid-overlay"[\s\S]*?<\/g>/g, '');
  return { cols: [...body.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)].map((m) => m[1].toLowerCase()), body };
}

test('every form uses only the palette colors (no hard-coded colors, no opacity tints) in all roles and sizes', () => {
  for (const def of K.FORMS) {
    for (const [presetName, base] of Object.entries(K.PRESETS)) {
      for (const how of Object.keys(K.ARRANGEMENTS)) {
        for (const area of [0.8, 1, 1.2]) {
          const tokens = K.arrange(base, how);
          const { cols, body } = paletteColors(K.render(def.id, { tokens: base, arrange: how, seed: 2, area }));
          const ok = new Set(['paper', 'ink', 'primary', 'secondary', 'accent', 'mute', 'hair'].map((k) => tokens[k].toLowerCase()));
          for (const c of cols) assert.ok(ok.has(c), `${def.id}/${presetName}/${how}/${area}: ${c} is not in the palette`);
          assert.ok(!/opacity=/.test(body), `${def.id}/${presetName}/${how}: opacity tint`);
        }
      }
    }
  }
});

test('bad seeds and null/undefined options fall back to defaults', () => {
  for (const def of K.FORMS) {
    for (const seed of ['x', -3, 0, 2.7, Infinity, null, undefined, '4']) {
      const svg = K.render(def.id, { seed });
      assert.ok(!/NaN|undefined|Infinity/.test(svg), `${def.id} seed=${String(seed)}`);
    }
    const a = K.render(def.id, { title: null, tokens: undefined, w: null, seed: 1 });
    const b = K.render(def.id, { seed: 1 });
    const norm = (s) => s.replace(/(id|href|clip-path|mask)="[^"]*"/g, '');
    assert.equal(norm(a), norm(b), `${def.id}: null/undefined must not override defaults`);
  }
});

test('long titles are fitted (orbit, macro numeral, analysis plate)', () => {
  const long = 'Internationale Typografie Gestaltung';
  const size = (svg, text) => Number((svg.match(new RegExp(`font-size="([\\d.]+)"[^>]*>${text}<`)) || [])[1]);
  assert.ok(size(K.render('orbit-type-split', { title: long }), long) < 62);
  assert.ok(size(K.render('macro-numeral-index', { title: long }), long) < 36);
  assert.ok(size(K.render('beethoven-analysis-plate', { title: long }), long) < 22);
});

test('arrangements keep text readable or are rejected', () => {
  for (const base of Object.values(K.PRESETS)) {
    assert.ok(K.arrangeOk(K.arrange(base, 'base')));
    const inv = K.arrange(base, 'invert');
    assert.equal(inv.paper, base.ink);
    assert.equal(inv.ink, base.paper);
  }
});

test('balance: the geometric law and the 5 patterns', () => {
  for (const r of [0.05, 0.39, 0.9]) {
    const g = B.law(r);
    assert.ok(Math.abs(g.reduce((a, b) => a + b, 0) - 1) < 1e-9);
    for (let i = 1; i < 4; i++) assert.ok(Math.abs(g[i] / g[i - 1] - r) < 1e-9);
  }
  assert.equal(B.PATTERNS.length, 5);
  for (const p of B.PATTERNS) {
    const sum = Object.values(p.target).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, p.id);
    for (const r of B.ROLES) assert.ok(p.tol[r] >= 0.05 && p.tol[r] <= 0.1, `${p.id}.${r}`);
  }
  for (const def of K.FORMS) assert.ok(B.PATTERNS.some((p) => p.id === B.FORM_PATTERN[def.id]), def.id);
});

test('balance: measure splits pixels into roles, edges and off-palette', () => {
  const t = K.PRESETS['zurich-red'];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const px = (list) => new Uint8ClampedArray(list.flatMap((c) => [...c, 255]));
  const P = rgb(t.paper), I = rgb(t.ink), R = rgb(t.primary);
  const mid = P.map((v, i) => Math.round((v + I[i]) / 2));
  const m = B.measure(px([P, P, I, R, mid, [0, 255, 0]]), t);
  assert.ok(Math.abs(m.share.paper - 2.5 / 6) < 0.02);
  assert.ok(Math.abs(m.share.ink - 1.5 / 6) < 0.02);
  assert.ok(Math.abs(m.share.primary - 1 / 6) < 1e-9);
  assert.ok(Math.abs(m.edge - 1 / 6) < 1e-9);
  assert.ok(Math.abs(m.off - 1 / 6) < 1e-9);
  const empty = B.measure(new Uint8ClampedArray(0), t);
  assert.equal(empty.pixels, 0);
  // 同じ色の役割はまとめる（Basel Ochre：主色＝墨）
  const basel = K.PRESETS['basel-ochre'];
  assert.equal(B.roleMap(basel).primary, 'ink');
  const tg = B.targetFor('block', basel);
  assert.ok(Math.abs(tg.target.ink - (B.PATTERNS[1].target.ink + B.PATTERNS[1].target.primary)) < 1e-9);
  assert.equal(tg.target.primary, 0);
});

test('balance: edges are sRGB blends of 2 or 3 palette colors; a flat blend is still off-palette', () => {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const blend = (cs, ws) => [0, 1, 2].map((k) => Math.round(cs.reduce((a, c, j) => a + c[k] * ws[j], 0)));
  // 鮮やかな青（Neural Aurora）と紙の sRGB の混ざりは境目
  const na = K.PRESETS['neural-aurora'];
  const nb = blend([rgb(na.primary), rgb(na.paper)], [0.5, 0.5]);
  const m1 = B.measure(new Uint8ClampedArray([...nb, 255]), na);
  assert.equal(m1.off, 0);
  assert.equal(m1.edge, 1);
  // 2つの面の境に乗る細い線：3色の混ざりも境目（Zürich Red：accent・ink・paper）
  const z = K.PRESETS['zurich-red'];
  const tri = blend([rgb(z.accent), rgb(z.ink), rgb(z.paper)], [0.4, 0.25, 0.35]);
  const W = 3, img = { width: W, data: new Uint8ClampedArray(9 * 4) };
  const put = (x, y, c) => img.data.set([...c, 255], (y * W + x) * 4);
  for (let y = 0; y < 3; y++) { put(0, y, rgb(z.accent)); put(1, y, tri); put(2, y, rgb(z.paper)); }
  const m2 = B.measure(img, z);
  assert.equal(m2.off, 0);
  assert.ok(Math.abs(m2.edge - 3 / 9) < 1e-9);
  // 同じ混ざりでも、まわりが全部同じなら面（透明度で薄めた色）＝配色の外
  const flatImg = { width: W, data: new Uint8ClampedArray(9 * 4) };
  for (let i = 0; i < 9; i++) flatImg.data.set([...tri, 255], i * 4);
  const m3 = B.measure(flatImg, z);
  assert.ok(m3.off > 0);
});

test('balance: verdicts', () => {
  const t = K.PRESETS['zurich-red'];
  const p = B.PATTERNS.find((x) => x.id === 'block');
  const at = (share, off = 0) => B.compare({ share, off }, 'block', t).verdict;
  assert.equal(at(p.target), 'matched');
  assert.equal(at(p.target, 0.02), 'constrained');
  assert.equal(at({ paper: p.target.paper - 0.12, ink: p.target.ink, primary: p.target.primary + 0.12, secondary: p.target.secondary }), 'approximate');
  assert.equal(at({ paper: 0.2, ink: 0.1, primary: 0.6, secondary: 0.1 }), 'off');
  assert.equal(B.compare({ share: p.target, off: 0 }, 'block', Object.assign({}, t, { ink: t.paper })).verdict, 'constrained');
});

test('balance: a flat area of a mixed color (opacity tint) is off-palette, a thin edge is not', () => {
  const t = K.PRESETS['zurich-red'];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const P = rgb(t.paper), I = rgb(t.ink);
  const mid = P.map((v, i) => Math.round((v + I[i]) / 2));
  const img = (rows) => ({ width: rows[0].length, data: new Uint8ClampedArray(rows.flat().flatMap((c) => [...c, 255])) });
  const tint = B.measure(img([[mid, mid, mid], [mid, mid, mid], [mid, mid, mid]]), t);
  assert.ok(Math.abs(tint.off - 1 / 9) < 1e-9, 'the centre pixel of a flat grey is off-palette');
  const edge = B.measure(img([[P, P, P], [P, mid, I], [I, I, I]]), t);
  assert.equal(edge.off, 0);
  assert.ok(edge.edge > 0);
});
