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

test('has exactly 34 forms split 17 geometry + 17 layout (v1.2.0)', () => {
  assert.equal(K.version, '1.2.0');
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
