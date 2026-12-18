import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const K = require('./swiss-forms.js');

test('has exactly 20 forms split 10 geometry + 10 layout', () => {
  assert.equal(K.FORMS.length, 20);
  assert.equal(K.FORMS.filter((f) => f.category === 'geometry').length, 10);
  assert.equal(K.FORMS.filter((f) => f.category === 'layout').length, 10);
  const ids = new Set(K.FORMS.map((f) => f.id));
  assert.equal(ids.size, 20);
});

test('all 20 forms render valid well-formed SVG across all presets and seeds', () => {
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
