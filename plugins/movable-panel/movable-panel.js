/* 動かせるパネル（クラやん claude-chat 2026-12-27）。UI の原則 UI12。動きの元は Editorial Studio のプロパティのパネル。
   使い方：<aside class="neu-panel" id="settings" aria-label="設定" data-movable>…</aside>
   ・見出しの帯：つかんですぐ動く。中身：横・斜めなら動く、縦はスクロール。はじくと、その向きの端まで滑る
   ・四隅：大きさを変える
   ・引っぱれない人のため：点々のボタンを押すと次の隅へ、拡大のボタンで大小、戻すボタンで元の場所。矢印キー＝動かす、Shift＋矢印＝大きさ、Home＝元
   ・場所と大きさは、広い画面（821px 以上）と狭い画面で別々に、この端末に覚える */
(function(root){'use strict';
const MINW=240,MINH=160,M=8,NO='input,select,textarea,[contenteditable],[data-scrub]';
const lim=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b));
function attach(p){
  if(p.classList.contains('mp'))return;
  const name=p.getAttribute('aria-label')||'パネル',key='movable-panel:'+location.pathname+'#'+(p.id||name);
  const el=(t,c,h)=>{const e=document.createElement(t);e.className=c;if(h)e.innerHTML=h;return e};
  const body=el('div','mp-body');body.append(...p.childNodes);
  const head=el('div','mp-head','<button type="button" class="neu-btn mp-grip"></button><b class="mp-name"></b><button type="button" class="neu-btn" data-icon="expand"></button><button type="button" class="neu-btn" data-icon="reset" aria-label="元の場所と大きさに戻す"></button><button type="button" class="neu-btn" data-icon="close" aria-label="閉じる"></button>');
  const [grip,title,big,reset,close]=head.children;title.textContent=name;grip.title=name+'を動かす';grip.setAttribute('aria-label',name+'を動かす（押すと次の隅へ、矢印キーで少しずつ）');
  p.append(head,body);p.classList.add('mp');
  let boxes={};try{boxes=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
  const kind=()=>innerWidth>820?'wide':'narrow',get=()=>boxes[kind()];
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(boxes))}catch{}};
  const maxW=()=>innerWidth-M*2,maxH=()=>innerHeight-M*2,isBig=b=>b&&b.big;
  function icon(){const on=!!isBig(get());big.dataset.icon=on?'shrink':'expand';big.setAttribute('aria-label',on?'小さくする':'大きくする');root.NeuKit?.mount(head)}
  /* 横は画面の中に収める。下は、見出しの帯が残る所まで隠してよい */
  let at;function apply(){let b=get();p.classList.toggle('mp-on',!!b);
    if(!b){for(const k of['left','top','width','height'])p.style[k]='';icon();return}
    const w=lim(b.w,MINW,maxW()),h=lim(b.h,MINH,maxH()),l=lim(b.l,4,innerWidth-w-4),t=lim(b.t,4,innerHeight-56);
    at={l:Math.round(l),t:Math.round(t),w:Math.round(w),h:Math.round(h)};Object.assign(p.style,{left:at.l+'px',top:at.t+'px',width:at.w+'px',height:at.h+'px'});icon()}
  /* 滑っている途中でも、行き先の値を返す */
  const now=()=>{const q=p.getBoundingClientRect(),r=get()&&at||{l:q.left,t:q.top,w:q.width,h:q.height};return{...r,big:isBig(get()),back:get()?.back}};
  const put=(b,fly)=>{p.classList.toggle('mp-fly',!!fly);boxes[kind()]=b;apply()};
  /* つかんで動かす。離すときに速ければ、その向きの端まで滑る */
  let quiet=0;
  const mover=()=>{const s=now();let x0=0,y0=0,tr=[];return{
    go(dx,dy,t){x0=dx;y0=dy;tr.push([dx,dy,t]);tr=tr.filter(a=>t-a[2]<100);put({...s,l:s.l+dx,t:s.t+dy});p.classList.add('mp-drag')},
    end(){p.classList.remove('mp-drag');quiet=performance.now()+400;const b=now(),a=tr[0],z=tr.at(-1),d=z&&z[2]-a[2];
      if(d>10){const vx=(z[0]-a[0])/d,vy=(z[1]-a[1])/d;if(Math.max(Math.abs(vx),Math.abs(vy))>.7){if(Math.abs(vx)>Math.abs(vy))b.l=vx>0?innerWidth-b.w-M:M;else b.t=vy>0?innerHeight-b.h-M:M;put(b,1);save();return}}
      boxes[kind()]=b;save()}}};
  p.addEventListener('click',e=>{if(performance.now()<quiet){e.preventDefault();e.stopImmediatePropagation()}},true);
  let st=null;const wait=(dx,dy,free)=>Math.hypot(dx,dy)<(free?4:10)?'wait':free||Math.abs(dx)>=Math.abs(dy)*.9?'drag':'scroll';
  const step=(x,y,t)=>{const dx=x-st.x,dy=y-st.y;if(!st.m){const w=wait(dx,dy,st.free);if(w==='scroll'){st=null;return false}if(w==='wait')return false;st.m=mover();if(st.id!=null)try{p.setPointerCapture(st.id)}catch{}}st.m.go(dx,dy,t);return true};
  const stop=()=>{st?.m?.end();st=null};
  p.addEventListener('pointerdown',e=>{const h=head.contains(e.target);quiet=0;if(e.button>0||e.target.closest('.mp-c')||(!h&&(e.pointerType==='touch'||e.target.closest(NO)))||(e.target===body&&e.offsetX>body.clientWidth))return;st={id:e.pointerId,x:e.clientX,y:e.clientY,free:h}});
  p.addEventListener('pointermove',e=>{if(st&&st.id===e.pointerId&&step(e.clientX,e.clientY,e.timeStamp))e.preventDefault()});
  p.addEventListener('pointerup',e=>{if(st&&st.id===e.pointerId)stop()});p.addEventListener('pointercancel',e=>{if(st&&st.id===e.pointerId)stop()});
  body.addEventListener('touchstart',e=>{const t=e.touches[0];st=e.touches.length===1&&!e.target.closest(NO)?{x:t.clientX,y:t.clientY}:null},{passive:true});
  body.addEventListener('touchmove',e=>{if(!st||st.id!=null)return;const t=e.touches[0];if(step(t.clientX,t.clientY,e.timeStamp)&&e.cancelable)e.preventDefault()},{passive:false});
  body.addEventListener('touchend',()=>{if(st&&st.id==null)stop()});body.addEventListener('touchcancel',()=>{if(st&&st.id==null)stop()});
  /* 四隅で大きさを変える */
  for(const c of['nw','ne','sw','se']){const g=el('span','mp-c');g.dataset.c=c;g.setAttribute('aria-hidden','true');p.append(g);let s=null;
    g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();s={x:e.clientX,y:e.clientY,b:now()};try{g.setPointerCapture(e.pointerId)}catch{}});
    g.addEventListener('pointermove',e=>{if(!s)return;const b={...s.b,big:false},dx=e.clientX-s.x,dy=e.clientY-s.y,r=b.l+b.w,o=b.t+b.h;
      if(c[1]==='e')b.w=lim(b.w+dx,MINW,innerWidth-b.l-4);else{b.w=lim(b.w-dx,MINW,r-4);b.l=r-b.w}
      if(c[0]==='s')b.h=lim(b.h+dy,MINH,innerHeight-b.t-4);else{b.h=lim(b.h-dy,MINH,o-4);b.t=o-b.h}put(b)});
    const end=()=>{if(s){s=null;save()}};g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)}
  /* 引っぱらずに、押すだけ・キーだけでもできるようにする（WCAG 2.5.7） */
  grip.addEventListener('click',()=>{const b=now(),R=innerWidth-b.w-M,B=innerHeight-b.h-M,right=b.l>R/2,low=b.t>B/2;put({...b,l:low===right?(low?M:R):b.l,t:low===right?b.t:(low?M:B)},1);save()});
  big.addEventListener('click',()=>{const b=now();put(isBig(b)&&b.back?{...b.back}:{l:b.l+b.w/2>innerWidth/2?innerWidth:M,t:M,w:Math.min(640,maxW()),h:maxH(),big:true,back:get()&&!isBig(b)?{l:b.l,t:b.t,w:b.w,h:b.h}:{l:b.l,t:b.t,w:b.w,h:b.h}},1);save()});
  const home=()=>{delete boxes[kind()];p.classList.remove('mp-fly');apply();save()};reset.addEventListener('click',home);
  grip.addEventListener('keydown',e=>{const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(e.key==='Home'){e.preventDefault();home()}if(!d)return;e.preventDefault();const b=now();if(e.shiftKey){b.w+=d[0];b.h+=d[1];b.big=false}else{b.l+=d[0];b.t+=d[1]}put(b);boxes[kind()]=now();save()});
  /* 閉じる：開け閉めのボタン（aria-controls）に任せる。パネルがそのボタンを隠していても閉じられる */
  const opener=()=>p.id&&document.querySelector('[aria-controls="'+CSS.escape(p.id)+'"]');close.hidden=!opener();
  close.addEventListener('click',()=>{const o=opener();if(o){o.click();opener()?.focus()}});
  addEventListener('resize',apply);apply()}
const boot=()=>document.querySelectorAll('[data-movable]').forEach(attach);
root.MovablePanel={attach};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
