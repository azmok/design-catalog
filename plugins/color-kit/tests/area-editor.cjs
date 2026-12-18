const assert=require('node:assert/strict');
const A=require('../core/area-editor.js'), C=require('../core/cs-core.js');
const ids=A.idsFor(2), colors={white:'#FFFFFF',black:'#000000',primary:'#E82936',secondary:'#168947'};
const sum=x=>Object.values(x).reduce((s,a)=>s+a,0);
let v={white:65,black:10,primary:15,secondary:10};
let p=A.plan(colors,v,{},C);
assert.equal(p.background,'white');assert.equal(p.foreground,'black');assert.deepEqual(p.accents,['primary','secondary']);
v={white:5,black:5,primary:10,secondary:80};
p=A.plan(colors,v,{},C);assert.equal(p.background,'secondary');assert.deepEqual(p.swatches,colors);
p=A.plan(colors,v,{background:'white',foreground:'black'},C);assert.equal(p.background,'white');assert.equal(p.foreground,'black');
assert.equal(A.plan(colors,v,{background:'white',foreground:'white'},C).warnings.length,1);
assert.deepEqual(A.boundary({white:20,black:10,primary:40,secondary:30},ids,2,50),{white:20,black:10,primary:70,secondary:0});
assert.equal(A.setShare({white:100,black:0,primary:0,secondary:0},ids,'white',30).white,30);
for(let count=0;count<=2;count++){
 const keys=A.idsFor(count);
 for(const profile of ['swiss','personal'])for(const dark of [true,false]){
  const a=A.recommend(profile,count,dark);assert.equal(sum(a.target),100);assert.ok(a.samples>0);
  for(let i=0;i<100;i++){
   const changed=A.setShare(a.target,keys,keys[i%keys.length],i);
   assert.equal(sum(changed),100);assert.ok(Object.values(changed).every(x=>Number.isInteger(x)&&x>=0));
   const moved=A.boundary(changed,keys,i%(keys.length-1),i-50);
   assert.equal(sum(moved),100);assert.ok(Object.values(moved).every(x=>Number.isInteger(x)&&x>=0));
  }
 }
}
const data=Uint8ClampedArray.from([255,255,255,255, 0,0,0,255, 232,41,54,255, 22,137,71,255, 100,100,100,255]);
const m=A.measure(data,A.plan(colors,{white:20,black:20,primary:20,secondary:40},{},C),C);
assert.equal(m.other,20);assert.equal(m.groups[0].actual,20);assert.equal(m.error,20);
const dup={...colors,primary:colors.white};
const d=A.measure(data,A.plan(dup,{white:20,black:20,primary:20,secondary:40},{},C),C);
assert.deepEqual(d.groups[0].ids,['white','primary']);assert.equal(d.groups[0].target,40);
assert.equal(A.settings({count:2,target:v,background:'secondary'},1).target,null);
assert.equal(A.settings({count:2,target:v,background:'secondary'},1).background,null);
console.log('PASS: 1,200 distribution/boundary cases, auto/locked roles, duplicates, actual/other, count changes, profiles');
