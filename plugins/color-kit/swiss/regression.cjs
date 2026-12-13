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

const red=engine.generate({hue:25})[4];
const a=engine.articleColors(red,24);
assert.equal(a.band,'#CE3D29');
assert.equal(a.on,'#FFFFFF');
assert.equal(a.link,'#6E6866');
assert(C.contrast(a.dot,a.band)>=3);
assert.deepEqual(a.target,{paper:54,ink:12,primary:30,secondary:4});
const reverse={...red,area:{paper:54,ink:12,primary:4,secondary:30}};
assert.equal(engine.articleColors(reverse,24).band,red.secondary);
const raw=[206,61,41,255,110,104,102,255,206,61,41,255,0,0,255,255];
const normal=engine.coverage(red,raw);
assert.deepEqual(normal,{paper:0,ink:0,primary:50,secondary:25,other:25});
assert.equal(engine.coverage({...red,primary:red.ink},raw),null);
const flipped={primary:25,secondary:50};
assert(engine.mapping(red,flipped,normal).swap);
assert(engine.mapping(reverse,normal,flipped).swap);
assert(!engine.mapping(red,normal,normal).swap);
assert(!engine.mapping({...red,area:null},normal,flipped).swap);
assert(engine.mapping(reverse,null,null).swap);
console.log('Color mapping OK',C.contrast(a.band,a.on),C.contrast(a.link,red.paper));

assert.equal(engine.parseHex(' f60 '),'#FF6600');
assert.equal(engine.parseHex('37308e'),'#37308E');
for (const bad of ['#FFFF','oops','#12345678','']) {
  assert.throws(()=>engine.generate({primary:bad}),TypeError);
}
for (const primary of ['#37308E','#F0524B','#FFFFFF','#000000','#242424','#FFFF00']) {
  for (const accents of [1,2]) {
    const fixed=engine.generate({primary,accents,seed:accents,tension:accents===1?15:85});
    assert.equal(fixed.length,8);
    for (const p of fixed) {
      assert.equal(p.primary,primary);
      assert.equal(engine.score(p).total,p.score);
      assert.equal(engine.toFormKit(p).primary,primary);
      assert.equal(engine.toColorStudio(p).config.primary,primary);
      assert(C.contrast(p.ink,p.paper)>=7);
      assert(C.contrast(primary,engine.textColors(p).onPrimary)>=4.5);
      assert(C.contrast(p.paper,engine.textColors(p).link)>=4.5);
    }
  }
}
console.log('96 exact primary palettes passed');
