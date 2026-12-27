/* Design Library：見た目の設定を先に当てるのと、ページの間の動き（クラやん claude-chat 2026-12-28・#018）。
   <head> で先に読む（defer にしない）：設定の色がちらつかないようにするのと、最初の描画の前に pagereveal を受けるため。
   ページの木：入口 → 段 → 分類。window.LIBRARY_PAGES の並びが、同じ段の中の左右の順になる。
   子へ＝押した言葉が次のページの題に広がる。親へ＝その逆。同じ段へ＝横に滑る（あずま 2026-12-28）。
   ページをまたぐ View Transitions の無いブラウザ、file:// で開いたとき、動きを減らす設定のときは、ふつうに切り替わる。 */
(function(){'use strict';
const root=document.documentElement,PAGES=window.LIBRARY_PAGES||[],base=new URL('../',document.currentScript.src).href,own=root.dataset.palette;
const read=(s,k)=>{try{return JSON.parse(window[s].getItem(k)||'null')||{}}catch{return{}}},write=(s,k,v)=>{try{window[s].setItem(k,JSON.stringify(v))}catch{}};
/* 見た目の設定：配色（空＝段ごとの色）・文字の大きさ・動き */
const view={palette:'',size:'',motion:'',...read('localStorage','library-view')};
function show(){if(view.palette)root.dataset.pick='';else delete root.dataset.pick;root.dataset.palette=view.palette||own;
  view.size?root.dataset.size=view.size:delete root.dataset.size;view.motion?root.dataset.motion=view.motion:delete root.dataset.motion}
show();
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
window.LibraryView={get:k=>view[k],set(k,v){view[k]=v;show();write('localStorage','library-view',view)}};
/* 木の上の関係 */
const key=u=>{u=String(u||'').split(/[?#]/)[0];if(!u.startsWith(base))return null;const p=u.slice(base.length),q=!p||p.endsWith('/')?p+'index.html':p;return PAGES.includes(q)?q:null};
const path=p=>p==='index.html'?[p]:p.endsWith('/index.html')?['index.html',p]:['index.html',p.split('/')[0]+'/index.html',p];
function relation(a,b){const A=path(a),B=path(b);if(a===b)return'';if(B.includes(a))return'down';if(A.includes(b))return'up';
  let i=0;while(A[i]===B[i])i++;return PAGES.indexOf(B[i])>PAGES.indexOf(A[i])?'next':'prev'}
const still=()=>view.motion==='off'||(!view.motion&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const seen=e=>{const r=e?.getBoundingClientRect();return!!r&&r.width>0&&r.bottom>0&&r.top<innerHeight};
const link=p=>[...document.querySelectorAll('.lib-hero a,main a')].filter(a=>key(a.href)===p&&!a.closest('.stage')).sort((a,b)=>!!a.hash-!!b.hash).find(seen);
const name=e=>{if(e){e.style.viewTransitionName='title';e.dataset.vt=''}},clear=()=>{for(const e of document.querySelectorAll('[data-vt]')){e.style.viewTransitionName='';delete e.dataset.vt}};
/* 今のページを離れるとき：どこから・何を押して・どこへ */
let hit=null;
function leave(to,a){const from=key(location.href),rel=from&&to?relation(from,to):'',e=rel==='down'?a||link(to):rel==='up'?document.querySelector('.lib-hero h1'):null,on=seen(e)&&!e.closest('.lib-bar'),r=on&&e.getBoundingClientRect();
  write('sessionStorage','library-nav',{from,to,morph:on,x:on?Math.round(r.left+r.width/2):0,y:on?Math.round(r.top+r.height/2):0});return on?e:null}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const to=key(a.href);if(to){hit={to,a:a.closest('.lib-bar')?null:a};leave(to,hit.a)}});
addEventListener('pageswap',e=>{const v=e.viewTransition;if(!v)return;const to=key(e.activation?.entry?.url)||hit?.to;v.ready.catch(()=>{});v.finished.catch(()=>{}).then(clear);
  if(still()){v.skipTransition();return}
  clear();name(leave(to,hit?.to===to?hit.a:null))});
addEventListener('pageshow',e=>{if(e.persisted){hit=null;clear();show()}});
/* 動いている間に押された物を、取りこぼさない。動きの絵が画面に被さって下に届かないので、動きを終わらせてから押し直す */
let moving=null;
document.addEventListener('click',e=>{if(!moving||e.target!==root)return;const v=moving,{clientX:x,clientY:y}=e;v.skipTransition();v.finished.catch(()=>{}).then(()=>document.elementFromPoint(x,y)?.closest('a,button,summary,label,input')?.click())},true);
/* 次のページが最初に描かれる前 */
addEventListener('pagereveal',e=>{const v=e.viewTransition;if(!v)return;const here=key(location.href),s=read('sessionStorage','library-nav'),done=()=>{moving=null;clear();delete root.dataset.nav};moving=v;
  v.ready.catch(()=>{});v.finished.catch(()=>{}).then(done);
  if(still()||!here||s.to!==here||!s.from){v.skipTransition();return}
  const rel=relation(s.from,here);if(!rel){v.skipTransition();return}
  root.dataset.nav=rel;
  let e2=null;if(s.morph&&rel==='down')e2=(location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))?.querySelector('h2'))||document.querySelector('.lib-hero h1');
  if(s.morph&&rel==='up')e2=link(s.from);
  name(e2);
  const r=rel==='down'?s:e2&&(q=>({x:q.left+q.width/2,y:q.top+q.height/2}))(e2.getBoundingClientRect());
  if(r?.x){root.style.setProperty('--vx',r.x+'px');root.style.setProperty('--vy',r.y+'px')}});
})();
