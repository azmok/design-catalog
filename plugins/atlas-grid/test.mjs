// node --test plugins/atlas-grid/test.mjs — 正解は Atlas の図（atlas-of-swiss-grid-system.html）の座標を手で写した物
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const G=createRequire(import.meta.url)('./atlas-grid.js');
const near=(a,b,m)=>{assert.equal(a.length,b.length,m);a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-6,`${m} ${v} ${b[i]}`))};
/* 本文の Row：Column 120・間 12・高さ 120（L=15 なら 8L）・Row Gutter 12 */
const body=G.layout({left:160,top:324,bottom:708,width:780,n:6,gap:12,L:15,rowLines:8,gapLines:.8});
const head=G.layout({left:160,top:216,bottom:312,width:780,n:6,gap:12,L:12,rowLines:8,gapLines:1});

test('Atlas の区画',()=>{
  near(G.columns(body).map(c=>c.x),[160,292,424,556,688,820],'Column');
  near(G.columns(body).map(c=>c.right-c.x),Array(6).fill(120),'幅');
  near(G.rows(body).map(r=>r.y),[324,456,588],'Row');near(G.rows(body).map(r=>r.bottom),[444,576,708],'Row の下');
});
test('X4・Y8・X12',()=>{
  near(G.xLines(body,4).slice(0,3).map(l=>l.x),[190,220,250],'X4');
  near(G.yLines(body,8).slice(0,7).map(l=>l.y),[339,354,369,384,399,414,429],'Y8');
  assert.equal(G.yLines(head,8)[0].y,228);
  const t=G.xLines(body,12).slice(0,11);near([t[3].x,t[7].x],[200,240],'1/3');assert.deepEqual([t[3],t[7]].map(l=>G.rank(l.j,12)),['third','third']);
  assert.equal(G.rank(6,12),'half');assert.equal(G.rank(3,12),'quarter');assert.equal(G.rank(1,8),'other');
  for(const n of [0,1])assert.equal(G.xLines(body,n).length+G.yLines(body,n).length,0);
});
test('Gutter の中に分割の線は無い・間 0 も可',()=>{
  for(const X of [2,4,8,12])for(const l of G.xLines(body,X))assert.ok(G.columns(body).some(c=>l.x>c.x&&l.x<c.right));
  for(const Y of [4,8,12])for(const l of G.yLines(body,Y))assert.ok(G.rows(body).some(r=>l.y>r.y&&l.y<r.bottom));
  const z=G.layout({left:0,top:0,bottom:100,width:100,n:4,gap:0,L:10});near(G.columns(z).map(c=>c.x),[0,25,50,75],'間 0');
});
test('本文の Baseline は Row をまたいで続く',()=>{
  const g=G.layout({left:0,top:10,bottom:10+28*20,width:600,n:4,gap:20,L:28,rowLines:8,gapLines:1}),t=G.textLines(g).map(l=>l.y);
  t.forEach((y,k)=>assert.equal(y,10+28*k));
  for(const l of G.yLines(g,8))assert.ok(t.some(y=>Math.abs(y-l.y)<1e-6),'8L ÷ 8 は本文と重なる');
  const y12=G.yLines(g,12).slice(0,2).map(l=>l.y-10);near(y12,[28*2/3,28*4/3],'Y12 は 2L/3');
  /* Row Gutter が 1L なら縁しか無いので変わらない。2L なら内側の1本だけ減る */
  assert.equal(G.textLines(g,false).length,t.length);
  const w=G.layout({left:0,top:0,bottom:28*20,width:600,n:4,gap:20,L:28,rowLines:8,gapLines:2});
  assert.deepEqual(G.textLines(w).filter(l=>!G.textLines(w,false).some(m=>m.k===l.k)).map(l=>l.k),[9,19]);
});
test('ずれは符号つき。細かい線に寄せない',()=>{
  const g=G.layout({left:0,top:0,bottom:1000,width:600,n:4,gap:20,L:28});
  assert.deepEqual(G.score(g,31),{k:1,target:28,error:3});assert.deepEqual(G.score(g,25),{k:1,target:28,error:-3});
  assert.equal(G.score(g,35).error,7);assert.equal(G.startOf(g,158).error,3);assert.equal(G.startOf(g,158).col,1);
});
test('8px より細かい X は隠す',()=>{
  const g=G.layout({left:0,top:0,bottom:10,width:74*12+28*11,n:12,gap:28,L:28});
  assert.equal(G.density(g,8).hidden,false);assert.equal(G.density(g,12).hidden,true);assert.equal(G.density(g,12,1.5).hidden,false);assert.equal(G.density(g,12,1,true).hidden,false);assert.equal(G.density(g,1).hidden,false);
});
test('おかしな数字は断る',()=>{
  const a={left:0,top:0,bottom:100,width:100,n:4,gap:10,L:10};assert.ok(G.layout(a));
  for(const b of [{n:0},{n:2.5},{gap:-1},{gap:40},{L:0},{L:NaN},{bottom:-1},{rowLines:0},{gapLines:-1},{left:undefined}])assert.equal(G.layout({...a,...b}),null,JSON.stringify(b));
});
test('絵：層ごとに独立',()=>{
  const layers=s=>[...new Set([...G.svg(body,s,{width:1,height:1}).matchAll(/data-layer="([^"]+)"/g)].map(m=>m[1]))];
  assert.deepEqual(layers({}),[]);assert.deepEqual(layers({module:true}),['module']);assert.deepEqual(layers({x:4}),['sub-x']);assert.deepEqual(layers({y:8}),['row-y']);
  assert.deepEqual(layers({text:true}),['text']);assert.deepEqual(layers({columnGutter:true,rowGutter:true}),['column-gutter','row-gutter']);assert.deepEqual(layers({preview:6}),['preview','preview-label']);
});
