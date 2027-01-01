// 配置の計算とデータの試験（画面なし）。実行：node --test plugins/placement/test.mjs
// 要素の同定・並べ替え・入力は、ブラウザで scripts/test_placement.py が見る
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';
const C=createRequire(import.meta.url)('./placement-core.js');
const H='a'.repeat(64),H2='b'.repeat(64);
const node=(path,tag='p',hash=H,x={})=>({root:'article',path,tag,hash,n:1,...x});
const sample=()=>({version:1,documentId:'post-1',sourceHash:H,nodes:{'article-root':node([],'article'),'article-0':node([0]),'article-1':node([1]),'article-2':node([2])},
  widths:{phone:{offsets:{'article-0':{x:12,y:-3}}},tablet:{orders:{'article-root':['article-2','article-0','article-1']}}}});

test('指紋は SHA-256 の標準と同じ',()=>{for(const s of ['','abc','日本語🙂'.repeat(40),...[55,56,63,64,65,5000].map(n=>'x'.repeat(n))])assert.equal(C.sha256(s),createHash('sha256').update(s).digest('hex'))});
test('幅の区分に隙間が無い',()=>{for(const [w,k] of [[320,'phone'],[700,'phone'],[700.01,'tablet'],[700.5,'tablet'],[701,'tablet'],[1100,'tablet'],[1100.5,'desktop'],[1101,'desktop']])assert.equal(C.widthOf(w),k)});
test('正しいデータは通り、往復で変わらない',()=>{
  const p=sample();assert.deepEqual(C.validate(p,{documentId:'post-1',roots:['article']}),{ok:true,errors:[]});
  const a=C.serialize(p);assert.deepEqual(C.serialize(JSON.parse(JSON.stringify(a))),a);assert.ok(C.validate(a).ok);
});
test('使っていない部品と 0 のずれは保存しない',()=>{
  const p=sample();p.widths={desktop:{offsets:{'article-0':{x:0,y:0},'article-1':{x:1.239,y:0}}}};
  const a=C.serialize(p,['article-2']);assert.deepEqual(a.widths,{desktop:{offsets:{'article-1':{x:1.24,y:0}}}});assert.deepEqual(Object.keys(a.nodes),['article-1','article-2']);
  assert.ok(C.isEmpty(C.empty('x',H)));assert.ok(!C.isEmpty(a));
});
test('壊れたデータは全部断る',()=>{
  const bad=(name,f,o)=>{const p=sample(),r=f(p);assert.equal(C.validate(r===undefined?p:r,o).ok,false,name)};
  for(const v of [null,1,'x',[],{}])bad('形 '+JSON.stringify(v),()=>v);
  bad('知らない版',p=>{p.version=2});bad('別の文書',()=>{},{documentId:'post-2'});bad('sourceHash',p=>{p.sourceHash='sha'});
  bad('知らない幅',p=>{p.widths.watch={offsets:{}}});bad('知らない項目',p=>{p.extra=1});
  for(const x of [NaN,Infinity,'1',null,1e9])bad('数 '+x,p=>{p.widths.phone.offsets['article-0'].x=x});
  bad('無い部品',p=>{p.widths.phone.offsets['article-9']={x:1,y:1}});
  bad('ID に CSS',p=>{p.nodes['a"]{}-1']=node([5])});bad('__proto__',()=>JSON.parse(JSON.stringify(sample()).replace('"article-1":','"__proto__":')));
  bad('同じ場所に2つの ID',p=>{p.nodes['article-9']=node([0])});
  bad('並びの重複',p=>{p.widths.tablet.orders['article-root']=['article-0','article-0','article-1']});
  bad('並びの不足',p=>{p.widths.tablet.orders['article-root']=['article-2','article-0']});
  bad('親子が違う',p=>{p.nodes['article-2'].path=[0,2]});bad('知らない root',()=>{},{roots:['page']});
  bad('sel に CSS',p=>{p.nodes['article-0'].sel='p{color:red}'});
});
test('CSS は該当する幅だけ・数字だけ',()=>{
  const css=C.toCSS(sample(),{orders:{tablet:{'article-root':[]}}});
  assert.equal(css,'@media (width <= 700px){\n  [data-edit-id="article-0"]{translate:12px -3px}\n}\n@media (700px < width <= 1100px){\n  [data-edit-id="article-root"]>*{order:0}\n}');
  assert.equal(C.toCSS(sample(),{skip:['article-0']}),'');
});
test('微調整は開始位置からの合計を丸める',()=>{
  assert.deepEqual(C.travel({x:5,y:5},{x:4,y:-8},{ratio:4}),{x:6,y:3});assert.deepEqual(C.travel({x:0,y:0},{x:1,y:1},{ratio:4}),{x:0,y:0});
  let at;for(let i=1;i<=32;i++)at=C.travel({x:0,y:0},{x:i,y:0},{ratio:4});assert.equal(at.x,8);
  assert.deepEqual(C.travel({x:0,y:0},{x:20,y:10},{scale:2}),{x:10,y:5});
});
const g={left:103,top:50,base:64,lines:{x:[0,100,110,200],y:{origin:0,step:14}}};
test('吸着：縦の線と、文字は基準線',()=>{
  assert.deepEqual(C.snap({x:5,y:12},g),{x:7,y:6,line:{x:110,y:70}});
  assert.deepEqual(C.snap({x:-3.2,y:0},g).x,-3);
  assert.deepEqual(C.snap({x:1,y:1},g),{x:0,y:0,line:{x:103,y:64}});
});
test('吸着：横だけ動かすと、線の外に置いた縦の位置は変わらない',()=>{const r=C.snap({x:95,y:3},{...g,start:{x:0,y:3}});assert.equal(r.y,3);assert.equal(r.x,97)});
test('吸着と矢印：拡大した画面でも、見える線に合う',()=>{const z={scale:2,left:60,top:20,base:null,lines:{x:[0,100,200],y:null}};assert.deepEqual(C.snap({x:65,y:0},z),{x:70,y:0,line:{x:200,y:null}});assert.equal(C.step({x:0,y:0},z,1,0,true).x,20)});
test('吸着：グリッドが停止なら動きのまま',()=>{assert.deepEqual(C.snap({x:5,y:5},{left:0,top:0,lines:{x:[],y:null}}),{x:5,y:5,line:{x:null,y:null}})});
test('矢印は 1px、Shift は次の線まで',()=>{
  assert.deepEqual(C.step({x:0,y:0},g,1,0),{x:1,y:0});assert.deepEqual(C.step({x:0,y:0},g,1,0,true),{x:7,y:0});
  assert.deepEqual(C.step({x:7,y:0},g,1,0,true),{x:97,y:0});assert.deepEqual(C.step({x:0,y:0},g,-1,0,true),{x:-3,y:0});
  assert.deepEqual(C.step({x:0,y:0},g,0,1,true),{x:0,y:6});assert.deepEqual(C.step({x:0,y:6},g,0,1,true),{x:0,y:20});assert.deepEqual(C.step({x:0,y:6},g,0,-1,true),{x:0,y:-8});
  assert.deepEqual(C.step({x:200,y:0},g,1,0,true),{x:201,y:0});
});
test('並びへの差し込み',()=>{assert.deepEqual(C.insert(['a','b','c'],'c','a'),['c','a','b']);assert.deepEqual(C.insert(['a','b','c'],'a',null),['b','c','a']);assert.deepEqual(C.insert(['a','b'],'a','b'),['a','b'])});
test('公開用の処理は単体で読める JS・タグを閉じない',()=>{const js=C.runtime({base:{x:['</script>']},widths:{},toc:null});new Function(js);assert.ok(!/<\//.test(js.replace(/\\u003c/g,'')))});

test('余白：検査・往復・CSS',()=>{
  const p=sample();p.nodes['article-3']=node([3],'ul');p.nodes['article-4']=node([4],'dl');
  p.widths={desktop:{spaces:{'article-0':{top:{px:-7.504,grid:true}},'article-3':{top:{px:30,grid:true},gap:{px:9,grid:false}},'article-4':{gap:{px:4,grid:true}}}}};
  assert.deepEqual(C.validate(p).errors,[]);const a=C.serialize(p);assert.deepEqual(a.widths.desktop.spaces['article-0'],{top:{px:-7.5,grid:true}});assert.deepEqual(C.serialize(a),a);assert.ok(!C.isEmpty(a));
  assert.equal(C.toCSS(p),'');const css=C.spaceCSS(p,{skip:['article-4']});
  assert.ok(css.includes('[data-edit-id="article-3"]:not(#_#_)>li~li{margin-top:9px}'));assert.ok(!css.includes('article-4'));
  for(const v of [{},{top:{px:'1',grid:true}},{top:{px:1}},{left:{px:1,grid:true}},{top:{px:1e9,grid:true}},{gap:{px:1,grid:true}}]){const q=sample();q.widths={phone:{spaces:{'article-0':v}}};assert.equal(C.validate(q).ok,false,JSON.stringify(v))}
});
test('余白：相殺を越えてから動く・上はすぐマイナス',()=>{
  const g={zero:100,free:28};assert.equal(C.marginAt(g,100),0);assert.equal(C.marginAt(g,107),35);assert.equal(C.marginAt(g,93),-7);
});
