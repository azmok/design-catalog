const test = require('node:test'), assert = require('node:assert/strict'), M = require('./motif-kit.js');
test('造形は A〜G の7つで、記号が重ならず、最初の位置が 0〜1', () => {
  const l = M.list(); assert.equal(l.map((x) => x.id).join(''), 'ABCDEFG');
  for (const x of l) { assert.ok(x.rest >= 0 && x.rest <= 1); for (const k of ['name', 'ja', 'idea', 'motion']) assert.ok(x[k]); }
});
test('matrix は矩形の四隅を、渡した四隅へ正しく写す', () => {
  const q = [73, 719, 986, 583, 980, 1167, 60, 1116], w = 913, h = 490, m = M.matrix(w, h, q).slice(9, -1).split(',').map(Number);
  [[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y], i) => { const d = m[3] * x + m[7] * y + m[15]; assert.ok(Math.abs((m[0] * x + m[4] * y + m[12]) / d - q[i * 2]) < 0.1); assert.ok(Math.abs((m[1] * x + m[5] * y + m[13]) / d - q[i * 2 + 1]) < 0.1); });
});
test('mix は両端の色をそのまま返す', () => { assert.equal(M.mix('#37308e', '#ffffff', 0), '#37308e'); assert.equal(M.mix('#37308e', '#ffffff', 1), '#ffffff'); });
