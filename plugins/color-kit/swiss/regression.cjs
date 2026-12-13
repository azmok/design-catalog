/* Run with node plugins/color-kit/swiss/regression.cjs */
const assert = require('node:assert/strict');
const C = require('../core/cs-core.js');
const engine = require('../core/engine.js').create(require('./model.json'), C);
assert.deepEqual(engine.generate({ n: 0 }), []);
const check = p => {
  const t = engine.textColors(p);
  assert.equal(engine.score(p).total, p.score);
  for (const [a,b,min] of [[p.paper,t.link,4.5],[p.primary,t.onPrimary,4.5],
    [p.secondary,t.onBand,4.5],[p.paper,p.ink,7],[p.paper,p.primary,3],[p.paper,p.secondary,3]]) {
    assert(C.contrast(a,b) >= min, [a,b,min].join(' '));
  }
  const sum = obj => Object.values(obj).reduce((a,b)=>a+b,0);
  assert(Math.abs(sum(p.area)-1)<1e-12);
  assert.equal(sum(engine.areaPercent(p.area)),100);
  assert(p.relations.every(r => r.d>=0 && r.d<=180));
};
const baseline = engine.generate({hue:25, accents:2});
assert.equal(baseline[0].secondary, '#6B7AF9');
assert.equal(engine.textColors(baseline[0]).link,'#525CD9');
assert.equal(baseline[0].score,98);
const avg = ps => ps.reduce((s,p)=>s+p.score,0)/ps.length;
const full = process.argv.includes('--full');
let count=0;
for(const hue of full ? [25,null,0,30,60,90,120,150,180,210,240,270,300,330,359] : [25]) {
  if (process.env.HUE_CASE && String(hue) !== process.env.HUE_CASE) continue;
  for(const accents of [1,2]) for(const ink of full ? ['auto','neutral','colored','none'] : ['auto']) {
    const means = [15,50,85].map(tension => {
      const ps = engine.generate({hue,accents,ink,tension,seed:1});
      assert.equal(ps.length,8,JSON.stringify({hue,accents,ink,tension}));
      ps.forEach(check);
      count+=ps.length;
      return avg(ps);
    });
    assert(means[0]>means[1] && means[1]>means[2],JSON.stringify({hue,accents,ink,means}));
  }
}
console.log(count,'palettes passed');
