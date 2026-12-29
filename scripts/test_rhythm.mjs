// Exercise the actual, dependency-free model from the offline HTML.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../apps/article-editor/index.html',import.meta.url),'utf8');
const R=runInNewContext(html.slice(html.indexOf('function rhythmModel()'),html.indexOf('/* End rhythm model */'))+'rhythm');
const v={fs:16,L:28,h2:42,h3:28},r=R.read(),calc=()=>R.compute(v,r,56);
r.ratio=1.75;
assert.equal(calc().step,7);
assert.equal(R.interval(28,calc()),4);
assert.equal(R.offset(3,calc()),3);
r.links.gap={n:2,linked:true};
r.links.media={n:14,linked:false};
assert.equal(calc().values.gap,14);
r.ratio=2;
assert.equal(calc().step,8);
assert.equal(calc().values.gap,16);
assert.equal(calc().values.media,14);
R.mode(calc(),r,'off');r.ratio=1.75;r.size=18;
assert.equal(calc().step,8);
R.mode(calc(),r,'auto');r.origin=-.25;
assert.equal(calc().step,7.875);
// 原点は入れた値のまま（1B で割った余りにすると、1行ごとの線と段の帯の位相が消える）
assert.equal(calc().origin,-.25);
assert.equal(R.offset(7.625+50000*7.875,calc()),0);
for(const value of [0,-1,NaN,Infinity,3.5,500])assert.equal(R.divide(calc(),r,value),false);
assert.equal(r.div,4);
r.size=16;R.mode(calc(),r,'fixed');r.fixed=14;r.ratio=2;
assert.equal(calc().step,14);
r.px=28;r.size=20;assert.equal(calc().L,28);
assert.equal(R.read({gridSync:true},{B:14},true).div,2);
assert.equal(R.read({gridSync:false},{B:12.5},true).fixed,12.5);
assert.equal(R.read({rhythm:JSON.parse(JSON.stringify(r))}).fixed,14);
// 行の高さの自動：既定を通り、大きいほど倍率が下がり、1B は整数 px。手の倍率はそのまま
const at=(size,o={})=>R.compute(v,{...R.read(),size,...o},56);
assert.equal(at(null).L,28);assert.equal(at(16).L,28);
assert.equal(at(25.25).L,40);assert.equal(at(25.25).values.h1,80);
assert.equal(at(12).values.h1,60);
for(let s=8,last=0;s<=96;s+=.25){const m=at(s);assert.ok(m.L>=last&&Number.isInteger(m.step)&&m.L/s>1.25&&m.L/s<2.1,s+' '+m.L);last=m.L}
assert.ok(at(48).L/48<28/16);
assert.equal(at(18,{ratio:1.75}).L,31.5);
assert.equal(at(25.25,{ratio:28/25.25}).L,28);
console.log('Rhythm model OK');
