const assert = require('node:assert/strict');
const D = require('../core/distribution.js');
const C = require('../core/cs-core.js');
const E = require('../core/engine.js').create(require('./model.json'),C);
const sets = require('./sets/sets.js');
const FK = require('../../form-kit/form-kit.js');
const colors={paper:'#EDEBEB',ink:'#2B2624',primary:'#CE3D29',secondary:'#6E6866'};
const a={paper:.54,ink:.12,primary:.3,secondary:.04}, b={...a,primary:.04,secondary:.3};
const equal={...a,primary:.17,secondary:.17};
assert.equal(D.normalize(null),null);
assert.equal(D.normalize({primary:-1,paper:2}),null);
assert.deepEqual(D.normalize({ink:4}),{paper:0,ink:1,primary:0,secondary:0});
assert.equal(D.plan({area:b}).swap,true);
assert.equal(D.plan({area:equal}).swap,false);
assert.equal(E.articleColors({...colors,area:{...equal,primary:.1699,secondary:.1701}}).role,'secondary');
const rgba=[237,235,235,255,206,61,41,255,0,255,0,255,206,61,41,24];
const sample=D.measure(rgba,colors,C);
assert.equal(sample.transparent,.25);
assert.equal(sample.actual.other,.5);
assert.equal(sample.internal.primary,.5);
assert.equal(D.measure(rgba,{...colors,primary:colors.ink},C),null);
assert.equal(D.validate({target:a,actual:null}),'Unmeasured');
assert.equal(D.validate({target:a,actual:sample.actual,contrast:12}),'Constrained');
assert.equal(D.metrics(a,{...a,other:0}).loss,0);
assert.equal(D.metrics(a,{...a,primary:0,other:.3}).tv,.3);
const roles={...colors,...E.textColors(colors),hair:'#cccccc'};
for (const id of sets.ids) for (const [w,h] of [[600,840],[1440,900]]) {
  const shape=area=>sets.render(id,roles,{w,h,area},C,FK)
    .replace(/#[0-9a-f]{6}/ig,'#').replace(/fill="[^"]+"/g,'');
  assert.notEqual(shape(a),shape(equal),id+' geometry');
  assert.equal(shape(a),shape(a),id+' repeat');
  assert.notEqual(sets.render(id,roles,{w,h,area:a},C,FK),sets.render(id,roles,{w,h,area:b},C,FK));
}
for (const primary of ['#37308E','#FFFF00','#151515','#FFFFFF','#000000']) {
  for (const tension of [0,15,50,85,100]) for (const accents of [1,2]) {
    for (const ink of ['neutral','colored','none']) {
      const [p]=E.generate({primary,tension,accents,ink,n:1,seed:8});
      assert.equal(p.primary,primary);
      assert(C.contrast(p.paper,p.ink)>=7);
      assert(Math.abs(Object.values(p.area).reduce((s,x)=>s+x)-1)<1e-9);
    }
  }
}
console.log('Distribution, 20 geometries and 150 fixed palettes passed');
