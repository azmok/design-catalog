/* ページの移動：関係の分かる動き（クラやん claude-chat 2026-12-28。元は Design Library #018）。
   中へ（親→子）＝押した言葉が、次のページの題に広がる。外へ（子→親）＝その逆。隣へ（同じ段）＝並び順の向きに横へ滑る（あずま 2026-12-28）。
   使い方（ページが分かれているとき）：<head> に、defer を付けずに書く。
     <script>window.PAGE_NAV={root:'../',pages:['index.html','work/index.html','work/a.html','notes/index.html']}</script>
     <script src=".../page-moves.js"></script>
   ・root＝入口のあるフォルダへの道（このページから）。pages＝全部のページ。並びが、同じ段の左右の順になる
   ・木は置き場所から作る。何段でもよい：index.html → a/index.html → a/b/index.html → a/b/c.html。about.html のような平らなページは、同じフォルダの index.html の子
   ・置き場所と木が違うときは parents:{'x.html':'a/index.html'} で親を書く。木が分からないページへは、動かさずに切り替える
   ・次のページの題には data-page-title を付ける
   使い方（1ページのアプリ）：PageMoves.run('down'|'up'|'next'|'prev', 中身を替える関数, {from:押した要素, to:()=>題の要素})
   動きを止める：<html data-motion="off">。端末の「動きを減らす」設定に関係なく、最初から動く（あずま 2026-12-28 19:25。あずま用のアプリ・HTML の既定）。
   お客さん向けのサイトでは <html data-motion="device"> を付ける。端末が「動きを減らす」のときは止まる。
   ページをまたぐ View Transitions が使えない所（古いブラウザ、アプリの中の表示など）では、着いたページだけで同じ向きの動きを見せる（予備の動き）。 */
(function(){'use strict';
const root=document.documentElement,C=window.PAGE_NAV||{},PAGES=C.pages||[],base=new URL(C.root||'./',location.href).href;
/* 前のページの控え。sessionStorage が使えない所では、タブの名前（window.name）を使う */
const TAG='page-nav:',read=()=>{try{const v=sessionStorage.getItem('page-nav');if(v)return JSON.parse(v)||{}}catch{}try{return name0().startsWith(TAG)?JSON.parse(name0().slice(TAG.length)):{}}catch{return{}}};
const name0=()=>String(window.name||''),write=v=>{v=JSON.stringify({...v,t:Date.now()});try{sessionStorage.setItem('page-nav',v);if(name0().startsWith(TAG))window.name='';return}catch{}if(!name0()||name0().startsWith(TAG))window.name=TAG+v};
/* 木の上の関係 */
const key=u=>{u=String(u||'').split(/[?#]/)[0];if(!u.startsWith(base))return null;const p=u.slice(base.length),q=!p||p.endsWith('/')?p+'index.html':p;return PAGES.includes(q)?q:null};
/* 親：書いてあればそれ。無ければ、上のフォルダへ順にたどって、最初に見つかった index.html */
function parent(p){const w=C.parents?.[p];if(w)return PAGES.includes(w)?w:null;let d=p.split('/').slice(0,p.endsWith('index.html')?-2:-1);if(p==='index.html')return null;
  for(;;){const q=[...d,'index.html'].join('/');if(q!==p&&PAGES.includes(q))return q;if(!d.length)return null;d=d.slice(0,-1)}}
const path=p=>{const a=[];for(;p&&!a.includes(p);p=parent(p))a.unshift(p);return a};
function relation(a,b){if(a===b||!PAGES.includes(a)||!PAGES.includes(b))return'';const A=path(a),B=path(b);if(A[0]!==B[0])return'';if(B.includes(a))return'down';if(A.includes(b))return'up';
  let i=0;while(A[i]===B[i])i++;return PAGES.indexOf(B[i])>PAGES.indexOf(A[i])?'next':'prev'}
const still=()=>root.dataset.motion==='off'||(root.dataset.motion==='device'&&matchMedia('(prefers-reduced-motion:reduce)').matches);
/* カードのように丸ごと押せるリンクでは、中の題の言葉だけをつなぐ */
const word=a=>a&&(a.querySelector('[data-nav-title],h1,h2,h3,h4,b,strong')||a);
const seen=e=>{const r=e?.getBoundingClientRect();return!!r&&r.width>0&&r.bottom>0&&r.top<innerHeight};
const link=(p,h='')=>[...document.querySelectorAll('a[href]')].filter(a=>key(a.href)===p&&!a.closest('.pn-bar,[data-page-nav-skip]')).sort((a,b)=>h?(b.hash===h)-(a.hash===h):!!a.hash-!!b.hash).find(seen);
const title=()=>document.querySelector('[data-page-title]')||document.querySelector('h1');
/* 途中の節へ飛ぶときは、その節の見出しにつなぐ */
const heading=e=>e&&(e.matches('h1,h2,h3,h4')?e:e.querySelector('h1,h2,h3,h4'));
/* 節の id。壊れた % の並びでも止まらない */
const spot=()=>{try{return document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return null}};
/* 開いているパネルは、1枚ずつ別の名前で残す（同じ名前が2つあると、動きが丸ごと止まる） */
const panels=()=>document.querySelectorAll('.neu-panel[data-movable]:not([hidden])').forEach((p,i)=>{p.style.viewTransitionName='pn-panel-'+((p.dataset.movable||p.id).replace(/[^\w-]/g,'')||i)+(p.id&&p.dataset.movable?'-'+p.id.replace(/[^\w-]/g,''):'')});
const name=e=>{if(e){e.style.viewTransitionName='title';e.dataset.vt=''}},clear=()=>{for(const e of document.querySelectorAll('[data-vt]')){e.style.viewTransitionName='';delete e.dataset.vt}};
/* 外へ出るときに、つなぐ言葉。題が見えていなければ、いまいる節の見出し */
const out=()=>{const t=title(),h=heading(spot());return seen(t)||!seen(h)?t:h};
/* 今のページを離れるとき：どこから・何を押して・どこへ */
let hit=null,swapped=false,revealed=false;
const spotOf=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return{x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),box:[r.left,r.top,r.width,r.height,parseFloat(c.fontSize),c.color]}};
function leave(to,a){const from=key(location.href),rel=from&&to?relation(from,to):'',e=rel==='down'?word(a||link(to)):rel==='up'?out():null,on=seen(e)&&!e.closest('.pn-bar');
  write({from,to,hash:on&&rel==='up'&&e!==title()?location.hash:'',morph:on,...(on?spotOf(e):{x:0,y:0,box:null})});return on?e:null}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(a.target&&a.target!=='_self'))return;const to=key(a.href);
  /* いまいるページをもう一度：読み直さず、先頭へ戻る（読み直すと、飾りの付く前の姿が一瞬見える。あずま 2026-12-30 18:59） */
  if(to&&to===key(location.href)&&!a.hash){e.preventDefault();scrollTo({top:0,behavior:still()?'instant':'smooth'});return}
  if(to&&to!==key(location.href)){hit={to,a:a.closest('.pn-bar')?null:a};keepLink(hit.a);leave(to,hit.a);if(!still())press(hit.a)}});
addEventListener('pageswap',e=>{const v=e.viewTransition;if(!v)return;swapped=true;const to=key(e.activation?.entry?.url)||hit?.to;v.ready.catch(()=>{});v.finished.catch(()=>{}).then(clear);
  if(still()){v.skipTransition();return}
  clear();panels();name(leave(to,hit?.to===to?hit.a:null))});
/* 押さずに離れるとき（履歴で戻る・進む）も、どこから来たかを残す。pageswap が行き先まで書いたあとは、上書きしない（上書きすると、戻るときの動きが消える。2026-12-29） */
addEventListener('pagehide',()=>{revealed=false;settled=false;kept=true;keepSpot();const from=key(location.href),e=out();if(!from||hit||swapped)return;const on=seen(e);write({from,to:null,hash:on&&e!==title()?location.hash:'',morph:on,...(on?spotOf(e):{x:0,y:0,box:null})})});
/* 動きが始まる前に、着く場所までスクロールしておく。ブラウザに任せると、動きの途中で飛び、上の段が消える（WebKit。あずまの動画 2026-12-30 18:58） */
const entry=()=>'page-nav-y:'+(window.navigation?.currentEntry?.key||location.href);
function keepSpot(){try{sessionStorage.setItem(entry(),String(Math.round(scrollY)))}catch{}}
/* kept＝一度離れた画面。離れたあとにこの続きが動くのは、取っておいた画面に戻ったときだけ（pagereveal が pageshow より先に来るブラウザがあるので、離れるときに立てておく） */
/* 押したリンクも覚えておき、戻ったときは同じリンクへ言葉を返す（同じ行き先のリンクが何本もあるため） */
const links=()=>[...document.querySelectorAll('a[href]')];
function keepLink(a){try{a?sessionStorage.setItem(entry()+':a',links().indexOf(a)):sessionStorage.removeItem(entry()+':a')}catch{}}
function lastLink(p){let i=null;try{i=sessionStorage.getItem(entry()+':a')}catch{}const a=i===null?null:links()[+i];return a&&key(a.href)===p&&seen(a)?a:null}
let settled=false,hashed=false,kept=false;
function settle(){if(settled)return;settled=true;dispatchEvent(new Event('pn-settle')); /* 位置を後から直す部品（罫線に揃える）は、ここで先に済ませる */
  /* 取っておいた画面（kept）に戻るときも同じ。iPad では、ブラウザが元の位置に戻すのが動きの始まりより遅く、押した言葉が「画面の外」と見なされて、言葉の戻る動きが消えていた（あずまの動画 2026-12-31 20:55） */
  if(kept||performance.getEntriesByType?.('navigation')[0]?.type==='back_forward'){let y=null;try{y=sessionStorage.getItem(entry())}catch{}if(y!==null){if(Math.abs(scrollY-y)>1)scrollTo({top:+y,behavior:'instant'});return}}
  if(location.hash&&spot()){hashed=true;spot().scrollIntoView({behavior:'instant'})}}
addEventListener('load',()=>{settled=true});
/* 取っておいた画面に戻ったとき。pagereveal が来ないブラウザでは、予備の動きで見せる */
addEventListener('pageshow',e=>{if(!e.persisted)return;hit=null;swapped=false;clear();if('onpagereveal'in window)requestAnimationFrame(()=>{if(!revealed)enter()});else enter()});
/* 動いている間に押された物を、取りこぼさない。動きの絵が画面に被さって下に届かないので、動きを終わらせてから押し直す */
let moving=null;const stopped=new WeakSet();
document.addEventListener('click',e=>{if(!moving||e.target!==root)return;const v=moving,{clientX:x,clientY:y}=e;stopped.add(v);v.skipTransition();v.finished.catch(()=>{}).then(()=>document.elementFromPoint(x,y)?.closest('a,button,summary,label,input,select,[role=button],[role=tab],[role=option]')).then(t=>{
  if(!t||t.matches(':disabled,[type=submit],[type=reset],[data-no-replay]'))return;t.focus?.({preventScroll:true});t.click()})},true);
/* 予備の動き：着いたページだけで見せる。紙面が、中へ＝押した所から育つ／外へ＝手前から落ち着く／隣へ＝横から入る。題は、押した言葉の場所と大きさから広がる */
function play(rel,s,e2){root.dataset.nav=rel;const css=getComputedStyle(root),ms=parseFloat(css.getPropertyValue('--pn-time'))*(/[^m]s$/.test(css.getPropertyValue('--pn-time').trim())?1000:1)||420,o={duration:ms,easing:css.getPropertyValue('--pn-ease').trim()||'ease-out'};
  const r=seen(e2)&&e2.getBoundingClientRect();
  const x=rel==='down'&&s.x?s.x:r?r.left+r.width/2:innerWidth/2,y=rel==='down'&&s.y?s.y:r?r.top+r.height/2:innerHeight*.4;
  const own=[],start=(e,k)=>{const a=e.animate(k,o);own.push(a);return a};const from={down:'scale(.86)',up:'scale(1.18)',next:'translateX(38%)',prev:'translateX(-38%)'}[rel],runs=[];
  for(const e of document.body.children){const c=getComputedStyle(e);if(e.matches('.pn-bar,script,style,[data-dc-guide]')||c.position==='fixed'||c.display==='none')continue;const q=e.getBoundingClientRect();e.style.transformOrigin=(x-q.left)+'px '+(y-q.top)+'px';
    runs.push(start(e,[{transform:from,opacity:0},{transform:'none',opacity:1}]).finished.catch(()=>{}).then(()=>{e.style.transformOrigin=''}))}
  if(r&&s.box){const [bl,bt,,bh,bf,bc]=s.box,c=getComputedStyle(e2),k=bf/parseFloat(c.fontSize),g=document.createElement('div');g.textContent=e2.textContent;g.setAttribute('aria-hidden','true');g.className='pn-ghost';
    g.style.cssText=`position:fixed;z-index:15;left:${r.left}px;top:${r.top}px;width:${r.width+2}px;margin:0;pointer-events:none;transform-origin:0 0;font-family:${c.fontFamily.replace(/"/g,"'")};font-size:${c.fontSize};font-weight:${c.fontWeight};line-height:${c.lineHeight};letter-spacing:${c.letterSpacing};color:${c.color}`;document.body.append(g);e2.style.visibility='hidden';
    runs.push(start(g,[{transform:`translate(${bl-r.left}px,${bt-r.top}px) scale(${k})`,color:bc},{transform:'none',color:c.color}]).finished.catch(()=>{}).then(()=>{g.remove();e2.style.visibility=''}))}
  /* ブラウザが、動いている途中の場所へ節を合わせてしまうことがある。人が動かしていなければ、着く場所に戻す */
  hold({ready:Promise.resolve()},own);
  let used=false;const at=scrollY,mine=()=>{used=true},stay=()=>{if(!used&&hashed&&Math.abs(scrollY-at)>1)scrollTo({top:at,behavior:'instant'})},ev=['wheel','touchmove','keydown','pointerdown'];ev.forEach(k=>addEventListener(k,mine,{passive:true}));addEventListener('scroll',stay);
  return Promise.all(runs).then(()=>{delete root.dataset.nav;ev.forEach(k=>removeEventListener(k,mine));removeEventListener('scroll',stay);if(!used&&hashed)spot()?.scrollIntoView({behavior:'instant'})})}
function enter(){const s=read(),here=key(location.href);if(still()||!here||!s.from||(s.to&&s.to!==here)||Date.now()-s.t>8000||!document.body?.animate)return;const rel=relation(s.from,here);if(!rel)return;
  write({});settle();if(rel!=='up'&&!s.to)s.morph=false;play(rel,s.morph||s.to?s:{},!s.morph?null:rel==='down'?(location.hash&&heading(spot()))||title():rel==='up'?word(lastLink(s.from)||link(s.from,s.hash)):null)}
if(!('onpagereveal'in window)){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enter);else enter()}
/* 時計は、最初のコマが画面に出てから動かす。WebKit（iPad・iPhone）は、重い最初のコマを描いている間も時計を進めるので、動きの前半が飛んで「いきなり着く」ように見える（あずまの動画 2026-12-30 21:48。420ms のうち 90〜240ms が飛んでいた） */
function hold(v,own){v.ready.then(()=>{const all=own||document.getAnimations().filter(a=>a.effect?.pseudoElement?.startsWith('::view-transition'));if(!all.length)return;
  for(const a of all){a.pause();a.currentTime=0}
  let go=()=>{go=()=>{};for(const a of all)if(a.playState==='paused')a.play()},n=0,last=0;setTimeout(()=>go(),400);
  const beat=t=>{if(++n>2&&(t-last<34||n>8)){go();return}last=t;requestAnimationFrame(beat)};requestAnimationFrame(beat)}).catch(()=>{})}
/* 絵の置き場所を確かめる。iPad では、動きの直前にスクロールすると、貼り付いた上の段の場所が古いまま測られ、画面の外（上）に置かれて、動いている間だけ消える（あずまの動画 2026-12-31 20:55）。外れているときだけ、正しい場所に置き直す */
function place(n,e,stuck){if(!e)return;const q=e.getBoundingClientRect(),y=stuck?Math.max(0,q.top):q.top,m=new DOMMatrixReadOnly(getComputedStyle(root,`::view-transition-group(${n})`).transform);
  if(m.f>=y-1&&m.f<=y+150)return;root.style.setProperty(`--${n}-at`,`translate(${q.left}px,${y}px)`);root.setAttribute(`data-at-${n}`,'')}
const unplace=()=>{for(const n of['pn-bar','title'])root.removeAttribute(`data-at-${n}`)};
/* 押したカードは、次の画面が出るまで押した姿のまま。待つ間に元へ戻ると、押せていないように見える */
const press=a=>{unpress();a?.setAttribute('data-going','')},unpress=()=>document.querySelectorAll('[data-going]').forEach(a=>a.removeAttribute('data-going'));
addEventListener('pageshow',unpress);
/* 次のページが最初に描かれる前 */
addEventListener('pagereveal',e=>{revealed=true;const v=e.viewTransition;if(!v){enter();return}const here=key(location.href),s=read(),done=()=>{if(moving!==v)return;moving=null;clear();delete root.dataset.nav;delete root.dataset.navTitle;unplace();if(broke&&!stopped.has(v))enter()};let broke=false;moving=v;
  v.ready.catch(()=>{broke=true});v.finished.catch(()=>{}).then(done);
  if(still()||!here||s.to!==here||!s.from){stopped.add(v);v.skipTransition();return}
  const rel=relation(s.from,here);if(!rel){stopped.add(v);v.skipTransition();return}
  /* 準備が終わる前に呼ばれたら（script の blocking="render" が効かないブラウザ）、途中の姿で動かさない。準備ができてから、予備の動きで見せる */
  if(document.readyState==='loading'){stopped.add(v);v.skipTransition();root.style.visibility='hidden';const show=()=>{if(!root.style.visibility)return;root.style.visibility='';enter()};document.addEventListener('DOMContentLoaded',show,{once:true});setTimeout(show,1500);return}
  settle();
  root.dataset.nav=rel;panels();hold(v);
  let e2=null;if(s.morph&&rel==='down')e2=(location.hash&&heading(spot()))||title();
  if(s.morph&&rel==='up')e2=word(lastLink(s.from)||link(s.from,s.hash));
  name(e2);
  if(e2&&s.box){const q=e2.getBoundingClientRect(),[x,y,,,f]=s.box;root.style.setProperty('--pn-title',`translate(${x-q.left}px,${y-q.top}px) scale(${f/parseFloat(getComputedStyle(e2).fontSize)})`);root.dataset.navTitle=''}
  v.ready.then(()=>{place('pn-bar',document.querySelector('.pn-bar'),true);if(e2&&s.box)place('title',e2)}).catch(()=>{});
  const r=rel==='down'?s:e2&&(q=>({x:q.left+q.width/2,y:q.top+q.height/2}))(e2.getBoundingClientRect());
  if(r?.x){root.style.setProperty('--pn-x',r.x+'px');root.style.setProperty('--pn-y',r.y+'px')}});
/* 1ページのアプリ：同じ文書の中で、同じ動きを使う。中身は、動きが無くても必ず替わる */
window.PageMoves={async run(rel,update,{from,to}={}){from=word(from);const on=seen(from)&&(rel==='down'||rel==='up');
  if(still()||!['down','up','next','prev'].includes(rel)){await update();return}
  if(!document.startViewTransition){const s=on?spotOf(from):{};await update();await play(rel,s,on?word(to?.()):null);return}
  moving?.skipTransition();clear();if(on)name(from);if(on){const r=from.getBoundingClientRect();root.style.setProperty('--pn-x',r.left+r.width/2+'px');root.style.setProperty('--pn-y',r.top+r.height/2+'px')}
  root.dataset.nav=rel;panels();const v=moving=document.startViewTransition(async()=>{clear();await update();if(on)name(to?.())});hold(v);v.ready.catch(()=>{});
  await v.finished.catch(()=>{});if(moving===v){moving=null;clear();delete root.dataset.nav}},relation:(a,b)=>relation(a,b)};
})();
