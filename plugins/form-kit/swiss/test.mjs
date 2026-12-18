import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const K = require('./swiss-forms.js');

test('has exactly 24 forms split 12 geometry + 12 layout (v1.1.0)', () => {
  assert.equal(K.version, '1.2.0');
  assert.equal(K.FORMS.length, 24);
  assert.equal(K.FORMS.filter((f) => f.category === 'geometry').length, 12);
  assert.equal(K.FORMS.filter((f) => f.category === 'layout').length, 12);
  const ids = new Set(K.FORMS.map((f) => f.id));
  assert.equal(ids.size, 24);
  assert.equal(Object.keys(K.PRESETS).length, 10);
  for (const reqId of [
    'field-sphere-waves',
    'topology-ribbon-mesh',
    'fade-stack-editorial',
    'utilitarian-edge-grid',
  ]) {
    assert.ok(ids.has(reqId), `Missing expected v1.1.0 form: ${reqId}`);
  }
  const azumaTagged = K.FORMS.filter((f) => f.raindrop || f.pinterest);
  assert.equal(azumaTagged.length, 8);
});

test('all 24 forms render valid well-formed SVG across all 10 presets and seeds', () => {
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

test('handles empty/blank custom strings and XSS-like input safely', () => {
  for (const def of K.FORMS) {
    const emptySvg = K.render(def.id, { title: '', subtitle: '', kicker: '', number: '' });
    assert.match(emptySvg, /^<svg /, `${def.id} empty input`);
    assert.ok(!emptySvg.includes('NaN'), `${def.id} empty input NaN`);

    const xssSvg = K.render(def.id, { title: '<script>alert(1)</script>', number: '"&<' });
    assert.ok(!xssSvg.includes('<script>'), `${def.id} must escape script tags`);
  }
});

test('throws on unknown form id', () => {
  assert.throws(() => K.render('does-not-exist'), /unknown form id/);
});

// ---------- v1.2.0：配色の外の色を出さない・入力の守り・配色の比率（クラやん 2026-12-18） ----------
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
