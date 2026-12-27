/* ページの移動：関係の分かる動き（クラやん claude-chat 2026-12-28。元は Design Library #018）。
   中へ（親→子）＝押した言葉が、次のページの題に広がる。外へ（子→親）＝その逆。隣へ（同じ段）＝並び順の向きに横へ滑る（あずま 2026-12-28）。
   使い方（ページが分かれているとき）：<head> に、defer を付けずに書く。
     <script>window.PAGE_NAV={root:'../',pages:['index.html','work/index.html','work/a.html','notes/index.html']}</script>
     <script src=".../page-moves.js"></script>
   ・root＝入口のあるフォルダへの道（このページから）。pages＝全部のページ。並びが、同じ段の左右の順になる
   ・木は置き場所から作る：index.html → <フォルダ>/index.html → <フォルダ>/<名前>.html
   ・次のページの題には data-page-title を付ける
   使い方（1ページのアプリ）：PageMoves.run('down'|'up'|'next'|'prev', 中身を替える関数, {from:押した要素, to:()=>題の要素})
   動きを止める：<html data-motion="off">。端末が「動きを減らす」のときも止まる（data-motion="slow" を選んだときは動く）。
   ページをまたぐ View Transitions の無いブラウザ、file:// で開いたときは、ふつうに切り替わる。 */
(function(){'use strict';
const root=document.documentElement,C=window.PAGE_NAV||{},PAGES=C.pages||[],base=new URL(C.root||'./',location.href).href;
const read=()=>{try{return JSON.parse(sessionStorage.getItem('page-nav')||'null')||{}}catch{return{}}},write=v=>{try{sessionStorage.setItem('page-nav',JSON.stringify(v))}catch{}};
/* 木の上の関係 */
const key=u=>{u=String(u||'').split(/[?#]/)[0];if(!u.startsWith(base))return null;const p=u.slice(base.length),q=!p||p.endsWith('/')?p+'index.html':p;return PAGES.includes(q)?q:null};
const path=p=>p==='index.html'?[p]:p.endsWith('/index.html')?['index.html',p]:['index.html',p.split('/')[0]+'/index.html',p];
function relation(a,b){const A=path(a),B=path(b);if(a===b)return'';if(B.includes(a))return'down';if(A.includes(b))return'up';
  let i=0;while(A[i]===B[i])i++;return PAGES.indexOf(B[i])>PAGES.indexOf(A[i])?'next':'prev'}
const still=()=>root.dataset.motion==='off'||(!root.dataset.motion&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/* カードのように丸ごと押せるリンクでは、中の題の言葉だけをつなぐ */
const word=a=>a&&(a.querySelector('[data-nav-title],h1,h2,h3,h4,b,strong')||a);
const seen=e=>{const r=e?.getBoundingClientRect();return!!r&&r.width>0&&r.bottom>0&&r.top<innerHeight};
const link=p=>[...document.querySelectorAll('a[href]')].filter(a=>key(a.href)===p&&!a.closest('.pn-bar,[data-page-nav-skip]')).sort((a,b)=>!!a.hash-!!b.hash).find(seen);
const title=()=>document.querySelector('[data-page-title]')||document.querySelector('h1');
/* 途中の節へ飛ぶときは、その節の見出しにつなぐ */
const heading=e=>e&&(e.matches('h1,h2,h3,h4')?e:e.querySelector('h1,h2,h3,h4'));
const name=e=>{if(e){e.style.viewTransitionName='title';e.dataset.vt=''}},clear=()=>{for(const e of document.querySelectorAll('[data-vt]')){e.style.viewTransitionName='';delete e.dataset.vt}};
/* 今のページを離れるとき：どこから・何を押して・どこへ */
let hit=null;
function leave(to,a){const from=key(location.href),rel=from&&to?relation(from,to):'',e=rel==='down'?word(a||link(to)):rel==='up'?title():null,on=seen(e)&&!e.closest('.pn-bar'),r=on&&e.getBoundingClientRect();
  write({from,to,morph:on,x:on?Math.round(r.left+r.width/2):0,y:on?Math.round(r.top+r.height/2):0});return on?e:null}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const to=key(a.href);if(to){hit={to,a:a.closest('.pn-bar')?null:a};leave(to,hit.a)}});
addEventListener('pageswap',e=>{const v=e.viewTransition;if(!v)return;const to=key(e.activation?.entry?.url)||hit?.to;v.ready.catch(()=>{});v.finished.catch(()=>{}).then(clear);
  if(still()){v.skipTransition();return}
  clear();name(leave(to,hit?.to===to?hit.a:null))});
addEventListener('pageshow',e=>{if(e.persisted){hit=null;clear()}});
/* 動いている間に押された物を、取りこぼさない。動きの絵が画面に被さって下に届かないので、動きを終わらせてから押し直す */
let moving=null;
document.addEventListener('click',e=>{if(!moving||e.target!==root)return;const v=moving,{clientX:x,clientY:y}=e;v.skipTransition();v.finished.catch(()=>{}).then(()=>document.elementFromPoint(x,y)?.closest('a,button,summary,label,input')?.click())},true);
/* 次のページが最初に描かれる前 */
addEventListener('pagereveal',e=>{const v=e.viewTransition;if(!v)return;const here=key(location.href),s=read(),done=()=>{if(moving!==v)return;moving=null;clear();delete root.dataset.nav};moving=v;
  v.ready.catch(()=>{});v.finished.catch(()=>{}).then(done);
  if(still()||!here||s.to!==here||!s.from){v.skipTransition();return}
  const rel=relation(s.from,here);if(!rel){v.skipTransition();return}
  root.dataset.nav=rel;
  let e2=null;if(s.morph&&rel==='down')e2=(location.hash&&heading(document.getElementById(decodeURIComponent(location.hash.slice(1)))))||title();
  if(s.morph&&rel==='up')e2=word(link(s.from));
  name(e2);
  const r=rel==='down'?s:e2&&(q=>({x:q.left+q.width/2,y:q.top+q.height/2}))(e2.getBoundingClientRect());
  if(r?.x){root.style.setProperty('--pn-x',r.x+'px');root.style.setProperty('--pn-y',r.y+'px')}});
/* 1ページのアプリ：同じ文書の中で、同じ動きを使う。中身は、動きが無くても必ず替わる */
window.PageMoves={async run(rel,update,{from,to}={}){from=word(from);const on=seen(from)&&(rel==='down'||rel==='up');
  if(!document.startViewTransition||still()||!['down','up','next','prev'].includes(rel)){await update();return}
  moving?.skipTransition();clear();if(on)name(from);if(on){const r=from.getBoundingClientRect();root.style.setProperty('--pn-x',r.left+r.width/2+'px');root.style.setProperty('--pn-y',r.top+r.height/2+'px')}
  root.dataset.nav=rel;const v=moving=document.startViewTransition(async()=>{clear();await update();if(on)name(to?.())});v.ready.catch(()=>{});
  await v.finished.catch(()=>{});if(moving===v){moving=null;clear();delete root.dataset.nav}},relation:(a,b)=>relation(a,b)};
})();
