/* Placement v1.0.0 — 選んだ部品を指・マウス・キーで動かす操作と画面（計算は placement-core.js）。クラやん（claude-code）2027-01-01・DC#024
   PlacementKit.mount(host) → {setMode,cancel,reset,refresh,state,dispose}。保存・履歴・DOM の書き換えは全部 host がやる。host の契約は README.md。
   外す（dispose）と、聞いている操作・枠・ハンドル・目印が消える。保存したデータには触らない */
(function(root){'use strict';
const TEXT={free:'自由移動',order:'並べ替え',mode:'動かし方',snap:'線に吸着',on:'オン',off:'オフ',handle:'ハンドル',fine:'微調整',normal:'通常',ratio:'微調整の倍率（仮）',
  resetPosition:'位置を戻す',resetOrder:'並びを戻す',left:'左へ 1px',up:'上へ 1px',down:'下へ 1px',right:'右へ 1px',before:'1つ前へ',after:'1つ後ろへ',enter:'ここに入れる',
  grip:'動かすハンドル。矢印キーで 1px、Shift と矢印で 1目盛り',speed:'ハンドルの速さ',moves:n=>'動かす部品：'+n,only:w=>w+'だけに保存する',handleOnly:'大きい部品・中を送れる部品は、指ではハンドルで動かす（なぞると画面が送れる）',
  outside:'画面の外にはみ出している',overlap:n=>'ほかの部品 '+n+'件と重なっている（ほかの部品は動かさない）',orderHint:'矢印で入れる場所を選び、Enter で確定',cancelled:'動かすのをやめた'};
const THRESHOLD={mouse:4,touch:8,pen:8},LARGE=.6,SWIPE_MIN=4,EDGE=56,RATIOS=[2,4,8];
const ICON={grip:'<path d="M12 3v18M3 12h18M12 3l-3 3m3-3l3 3M12 21l-3-3m3 3l3-3M3 12l3-3m-3 3l3 3M21 12l-3-3m3 3l-3 3"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',up:'<path d="M5 15l7-7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function mount(host){
  const C=root.PlacementCore;if(!C)throw new Error('placement-core.js を先に読み込む');
  const T={...TEXT,...host.text},ui={button:'',segment:'',note:'',label:'',row:'',...host.ui},doc=host.layer.ownerDocument,win=doc.defaultView;
  const st={mode:'free',snap:true,fine:true,ratio:4,...host.settings?.get()};if(!RATIOS.includes(st.ratio))st.ratio=4;if(st.mode!=='order')st.mode='free';
  const ac=new AbortController(),on=(t,n,f,o={})=>t.addEventListener(n,f,{...o,signal:ac.signal});
  let corner=[0,0],sel=null,grab=null,drag=null,pick=null,only=false,frame=0,scroll=0,dead=false;const down=new Set();
  const el=(tag,cls,parent)=>{const e=doc.createElement(tag);if(cls)e.className=cls;parent?.append(e);return e};

  /* ---------- 画面 ---------- */
  const layer=el('div','pl-layer',host.layer),box=el('div','pl-target',layer),lineX=el('div','pl-line pl-x',layer),lineY=el('div','pl-line pl-y',layer),slot=el('div','pl-slot',layer),tip=el('output','pl-tip',layer),grips=el('div','pl-grips',layer);
  const handle=el('button','pl-handle',grips),speed=el('button','pl-speed',grips);handle.type=speed.type='button';handle.innerHTML=svg('grip');handle.setAttribute('aria-label',T.grip);tip.setAttribute('aria-hidden','true');
  for(const e of [box,lineX,lineY,slot,tip,grips])e.hidden=true;
  const panel=el('div','pl-panel'),say=el('p','pl-who '+ui.note),B={};
  const button=(k,label,parent,icon)=>{const b=el('button',ui.button,parent);b.type='button';if(icon){b.innerHTML=svg(icon);b.setAttribute('aria-label',label);b.title=label}else b.textContent=label;B[k]=b;return b};
  const segment=(label,list)=>{const row=el('div','pl-row '+ui.row,panel);const l=el('span',ui.label,row);l.textContent=label;const g=el('div','pl-seg '+ui.segment,row);g.setAttribute('role','group');g.setAttribute('aria-label',label);for(const [k,t] of list){const b=el('button','',g);b.type='button';b.textContent=t;B[k]=b}return row};
  panel.append(say);
  segment(T.mode,[['free',T.free],['order',T.order]]);
  const rowSnap=segment(T.snap,[['snapOn',T.on],['snapOff',T.off]]),rowHandle=segment(T.handle,[['fine',T.fine],['normal',T.normal]]),rowRatio=segment(T.ratio,RATIOS.map(n=>['r'+n,n+':1']));
  const pad=el('div','pl-pad',panel);for(const k of ['left','up','down','right'])button(k,T[k],pad,k);const at=el('output','pl-at',pad);
  const acts=el('div','pl-acts',panel);button('enter',T.enter,acts);button('resetPosition',T.resetPosition,acts);button('resetOrder',T.resetOrder,acts);
  const status=el('p','pl-status '+ui.note,panel);status.setAttribute('role','status');
  host.panel?.append(panel);

  const keep=()=>host.settings?.set({mode:st.mode,snap:st.snap,fine:st.fine,ratio:st.ratio});
  const scroller=n=>[n,...n.querySelectorAll('*')].some(e=>{if(e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)return false;const c=win.getComputedStyle(e);return e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(c.overflowX)||e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(c.overflowY)});
  const part=()=>!sel?null:st.mode==='order'?sel.order:sel;          /* いま動かす相手（並べ替えは章ごとのことがある） */
  const can=()=>{const p=part();return !!p&&!p.reason&&!!p.node};
  function setGrab(n){if(grab===n)return;grab?.removeAttribute('data-pl-grab');grab=n;grab?.setAttribute('data-pl-grab','')}
  function refresh(){
    if(dead)return;
    sel=host.selection();const p=part(),ok=can();
    only=ok&&(p.node.getBoundingClientRect().height>win.innerHeight*LARGE||scroller(p.node));
    setGrab(ok&&!only?p.node:null);
    if(!ok||pick&&(pick.id!==p.id||pick.width!==sel.width))pick=null;
    const press=(k,v)=>B[k].setAttribute('aria-pressed',String(v));
    press('free',st.mode==='free');press('order',st.mode==='order');press('snapOn',st.snap);press('snapOff',!st.snap);press('fine',st.fine);press('normal',!st.fine);for(const n of RATIOS)press('r'+n,st.ratio===n);
    const free=st.mode==='free';rowSnap.hidden=rowHandle.hidden=!free;rowRatio.hidden=!free||!st.fine;
    say.textContent=!sel?'':p?.reason?p.reason:T.moves(p.label)+'。'+T.only(sel.widthLabel||sel.width)+(only&&win.matchMedia('(any-pointer:coarse)').matches?'。'+T.handleOnly:'');
    for(const k of ['left','up','down','right'])B[k].disabled=!ok;
    for(const [k,t] of [['left',free?T.left:T.before],['up',free?T.up:T.before],['down',free?T.down:T.after],['right',free?T.right:T.after]]){B[k].setAttribute('aria-label',t);B[k].title=t}
    B.enter.hidden=free;B.enter.disabled=!pick;
    B.resetPosition.hidden=!free;B.resetPosition.disabled=!ok||!sel.offset.x&&!sel.offset.y;B.resetOrder.hidden=free;B.resetOrder.disabled=!sel?.order?.custom;
    speed.textContent=st.fine?st.ratio+':1':'1:1';speed.setAttribute('aria-label',T.speed+'：'+(st.fine?T.fine+' '+st.ratio+':1':T.normal));speed.setAttribute('aria-pressed',String(st.fine));speed.hidden=!free;
    at.textContent=free&&ok?fmt(sel.offset):'';
    if(!drag)status.textContent=!ok?'':free?warnings():pick?T.orderHint:'';
    draw();
  }
  const fmt=o=>'x '+o.x+' ・ y '+o.y;
  function warnings(){
    if(!sel.offset.x&&!sel.offset.y)return '';
    const r=sel.node.getBoundingClientRect(),W=doc.documentElement.clientWidth,out=[];if(r.left<-.5||r.right>W+.5)out.push(T.outside);
    const n=(sel.siblings||[]).filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1}).length;
    if(n)out.push(T.overlap(n));return out.join('。');
  }
  const place=(e,l,t,w,h)=>{e.hidden=false;Object.assign(e.style,{left:l+'px',top:t+'px',width:w==null?'':w+'px',height:h==null?'':h+'px'})};
  function draw(){
    const ok=can(),p=part();if(!ok){for(const e of [box,lineX,lineY,slot,tip,grips])e.hidden=true;return}
    const r=p.node.getBoundingClientRect(),W=doc.documentElement.clientWidth,H=win.innerHeight;
    if(p.node!==sel.styled||drag)place(box,r.left,r.top,r.width,r.height);else box.hidden=true;
    /* ハンドルは部品の角の外（右下から順に、host の道具に隠れない角）。画面の外に出そうなら、見える所へ寄せる */
    const gw=st.mode==='free'?92:44,seen=r.bottom>0&&r.top<H;
    if(seen&&!drag?.active){
      const fit=(x,y)=>[Math.max(4,Math.min(W-gw-4,x)),Math.max(4,Math.min(H-48,y))],walls=host.avoid?.()||[];
      const spots=[[r.right-gw,r.bottom+4],[r.left,r.bottom+4],[r.right-gw,r.top-48],[r.left,r.top-48],[(r.left+r.right-gw)/2,r.bottom+4],[r.left,r.top+4]].map(q=>fit(...q));
      const free=q=>!walls.some(w=>q[0]<w.right+4&&q[0]+gw>w.left-4&&q[1]<w.bottom+4&&q[1]+44>w.top-4);
      corner=spots.find(free)||spots[0];place(grips,...corner);
    }else if(!seen)grips.hidden=true;
    else if(drag.from)place(grips,drag.from[0]+r.left-drag.from[2],drag.from[1]+r.top-drag.from[3]);
    const g=drag?.line;if(g?.x!=null)place(lineX,g.x-win.scrollX,0,1,H);else lineX.hidden=true;if(g?.y!=null)place(lineY,0,g.y-win.scrollY,W,1);else lineY.hidden=true;
    const s=(drag||pick)?.slot;if(s)place(slot,s.x-win.scrollX,s.y-win.scrollY,s.w,s.h);else slot.hidden=true;
    if(drag?.active&&drag.mode==='free'){tip.textContent=fmt(drag.value);place(tip,Math.max(4,Math.min(W-130,r.left)),Math.max(4,r.top-30))}else tip.hidden=true;
  }
  const later=()=>{if(!frame)frame=win.requestAnimationFrame(()=>{frame=0;if(!dead)draw()})};

  /* ---------- 並べ替えの挿入先 ---------- */
  function slots(o){
    const X=win.scrollX,Y=win.scrollY,up=o.parent.getBoundingClientRect(),R=o.nodes.map(n=>{const r=n.getBoundingClientRect();return {l:r.left+X,t:r.top+Y,r:r.right+X,b:r.bottom+Y,ok:r.width>0&&r.height>0}});
    const seen=R.map((r,i)=>i).filter(i=>R[i].ok),cs=win.getComputedStyle(o.parent),kid=win.getComputedStyle(o.node).display;
    /* 横に並ぶのは、格子・横並び・文のように並ぶ部品だけ。段落の横に浮いた注があっても、積む向きは縦 */
    const stack=!/flex|grid/.test(cs.display)&&!/^inline/.test(kid)||seen.every((i,k)=>!k||R[i].t>=R[seen[k-1]].b-1);
    return {R,seen,stack,up:{l:up.left+X,t:up.top+Y,w:up.width,b:up.bottom+Y}};
  }
  function slotAt(o,G,i){   /* i 番目の前に入れるときの線 */
    const {R,seen,stack,up}=G,next=seen.find(k=>k>=i),prev=[...seen].reverse().find(k=>k<i);
    if(stack){const y=next==null?R[prev].b+2:prev==null?R[next].t-2:R[prev].b<=R[next].t?(R[prev].b+R[next].t)/2:R[next].t-2;return {x:up.l,y:y-1.5,w:up.w,h:3}}
    const k=next??prev,x=next!=null?R[k].l-3:R[k].r;return {x,y:R[k].t,w:3,h:R[k].b-R[k].t};
  }
  function slotFrom(o,G,x,y){
    const {R,seen,stack}=G;let i;
    const near=seen.reduce((a,b)=>{const d=n=>Math.hypot(Math.max(R[n].l-x,0,x-R[n].r),Math.max(R[n].t-y,0,y-R[n].b));return d(b)<d(a)?b:a});i=(stack?y>(R[near].t+R[near].b)/2:x>(R[near].l+R[near].r)/2)?near+1:near;
    return Math.max(o.lock||0,i);
  }
  const listAt=(o,i)=>C.insert(o.list,o.id,o.list.slice(i).find(k=>k!==o.id)??null);

  /* ---------- 確定・取り消し ---------- */
  function commit(type,after,key=''){
    const o=sel.order,before=type==='offset'?{type,width:sel.width,id:sel.id,x:sel.offset.x,y:sel.offset.y}:{type,width:sel.width,parent:o.parentId,list:o.list};
    const a=type==='offset'?{...before,...after}:{...before,list:after};if(same(before,a))return '';
    const why=host.commit(before,a,{key})||'';refresh();if(why)status.textContent=why;return why;
  }
  function stop(){
    if(!drag)return;const d=drag;drag=null;win.cancelAnimationFrame(scroll);scroll=0;doc.documentElement.classList.remove('pl-dragging');
    try{if(d.owner?.hasPointerCapture(d.pointer))d.owner.releasePointerCapture(d.pointer)}catch(e){}
  }
  function cancel(){const was=!!drag?.active||!!pick;stop();pick=null;if(was){host.rollback();refresh();status.textContent=T.cancelled}else draw();return was}

  /* ---------- 指・マウス ---------- */
  function begin(e){
    down.add(e.pointerId);
    if(down.size>1||!e.isPrimary){cancel();return}      /* 2本目の指＝拡大。仮の移動を取り消して任せる */
    if(e.button!==0)return;
    const own=handle.contains(e.target);if(!can())return;
    if(!own){if(e.target.closest?.('.pl-layer')||!part().node.contains(e.target)||host.excluded?.(e.target))return;if(only&&e.pointerType!=='mouse')return}
    pick=null;if(!doc.hasFocus())win.focus();   /* iframe の中でも、続けて矢印キーが使えるように */
    drag={pointer:e.pointerId,type:e.pointerType,x:e.pageX,y:e.pageY,cx:e.clientX,cy:e.clientY,owner:own?handle:part().node,own,mode:st.mode,fine:own&&st.fine&&st.mode==='free',start:{...sel.offset},value:{...sel.offset},active:false};
    if(e.pointerType==='mouse'&&!own){e.preventDefault();if(doc.activeElement!==doc.body)doc.activeElement?.blur?.()}   /* 文字を選ぶ動きにしない。クリックはそのまま届く */
  }
  function move(e){
    if(!drag||e.pointerId!==drag.pointer)return;
    const dx=e.pageX-drag.x,dy=e.pageY-drag.y,far=Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy);
    drag.px=e.clientX;drag.py=e.clientY;
    if(!drag.active){
      if(far<(THRESHOLD[drag.type]||8)){if(far>=SWIPE_MIN&&!drag.told&&drag.type!=='mouse'){drag.told=true;host.claimGesture(e.pointerId,'move')}return}
      host.claimGesture(e.pointerId,'drag');try{drag.owner.setPointerCapture(e.pointerId)}catch(x){}
      const q=part().node.getBoundingClientRect();drag.from=[...corner,q.left,q.top];drag.active=true;doc.documentElement.classList.add('pl-dragging');
      if(drag.mode==='free')drag.geometry=host.geometry();else{drag.slots=slots(sel.order);edge()}
    }
    e.preventDefault();
    if(drag.mode==='order')return hover();
    const g=drag.geometry,to=C.travel(drag.start,{x:dx,y:dy},{scale:g.scale||1,ratio:drag.fine?st.ratio:1}),snapped=st.snap&&!drag.fine?C.snap(to,{...g,start:drag.start}):{...to,line:null};
    drag.value={x:snapped.x,y:snapped.y};drag.line=snapped.line;
    host.preview({type:'offset',width:sel.width,id:sel.id,...drag.value});at.textContent=fmt(drag.value);later();
  }
  function hover(){const o=sel.order,x=drag.px+win.scrollX,y=drag.py+win.scrollY,i=slotFrom(o,drag.slots,x,y);drag.index=i;drag.slot=same(listAt(o,i),o.list)?null:slotAt(o,drag.slots,i);later()}
  /* 画面の端へ持っていくと、ゆっくり送る */
  function edge(){scroll=win.requestAnimationFrame(()=>{if(!drag?.active||drag.mode!=='order')return;const y=drag.py,H=win.innerHeight,v=y<EDGE?y-EDGE:y>H-EDGE?y-H+EDGE:0;if(v){win.scrollBy(0,Math.max(-14,Math.min(14,v/3)));hover()}edge()})}
  function end(e){
    down.delete(e.pointerId);if(!drag||e.pointerId!==drag.pointer)return;
    const d=drag;stop();if(!d.active)return;
    if(d.mode==='free'){if(same(d.value,d.start)){host.rollback();refresh()}else commit('offset',d.value)}
    else{host.rollback();if(d.index!=null)commit('order',listAt(sel.order,d.index));else refresh()}
  }
  on(doc,'pointerdown',begin,{capture:true});on(doc,'pointermove',move,{capture:true,passive:false});on(doc,'pointerup',end,{capture:true});
  on(doc,'pointercancel',e=>{down.delete(e.pointerId);if(drag?.pointer===e.pointerId)cancel()},{capture:true});
  /* 指は最初に触れた中の要素（絵・太字）がつかんでいる。部品へ移したときの知らせでは止めない */
  on(doc,'lostpointercapture',e=>{if(drag?.active&&drag.pointer===e.pointerId&&e.target===drag.owner)cancel()},{capture:true});
  on(win,'blur',()=>{down.clear();cancel()});
  on(doc,'dragstart',e=>{if(grab?.contains(e.target))e.preventDefault()},{capture:true});
  on(doc,'scroll',later,{capture:true,passive:true});on(win,'resize',()=>{if(!drag?.active)later()});

  /* ---------- キー・ボタン ---------- */
  function nudge(dx,dy,grid){
    if(!can()||drag?.active)return;
    if(st.mode==='free'){commit('offset',C.step(sel.offset,host.geometry(),dx,dy,grid),'nudge:'+sel.width+':'+sel.id);return}
    const o=sel.order,G=slots(o),now=pick?pick.index:o.list.indexOf(o.id),from=o.list.indexOf(o.id),lock=o.lock||0;
    let i=now+(dx||dy);if(!pick&&(dx||dy)>0)i=from+2;else if(i===from+1)i+=dx||dy;   /* 自分のすぐ前と後ろは同じ場所 */
    i=Math.max(lock,Math.min(o.list.length,i));const list=listAt(o,i);
    pick={index:i,id:o.id,width:sel.width,slot:same(list,o.list)?null:slotAt(o,G,i)};refresh();
    if(pick.slot){const y=pick.slot.y-win.scrollY;if(y<80||y>win.innerHeight-120)win.scrollBy({top:y-win.innerHeight/2,behavior:'instant'})}
  }
  const settle=()=>{if(!pick)return;const i=pick.index;pick=null;commit('order',listAt(sel.order,i))||refresh()};
  on(doc,'keydown',e=>{
    if(e.key==='Escape'&&(drag?.active||pick)){e.preventDefault();e.stopImmediatePropagation();cancel();return}
    if(!can()||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    const t=e.target,mine=layer.contains(t)||panel.contains(t);if(t.closest?.('input,select,textarea,[contenteditable]')||!mine&&t!==doc.body&&t!==doc.documentElement&&host.excluded?.(t))return;
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(d){e.preventDefault();e.stopPropagation();nudge(d[0],d[1],e.shiftKey)}
    else if(e.key==='Enter'&&pick&&(!mine||t===handle)){e.preventDefault();e.stopPropagation();settle()}
  },{capture:true});
  const set=o=>{cancel();Object.assign(st,o);keep();refresh()};
  B.free.onclick=()=>set({mode:'free'});B.order.onclick=()=>set({mode:'order'});B.snapOn.onclick=()=>set({snap:true});B.snapOff.onclick=()=>set({snap:false});
  B.fine.onclick=()=>set({fine:true});B.normal.onclick=()=>set({fine:false});for(const n of RATIOS)B['r'+n].onclick=()=>set({ratio:n,fine:true});
  speed.onclick=()=>set({fine:!st.fine});
  for(const [k,x,y] of [['left',-1,0],['up',0,-1],['down',0,1],['right',1,0]])B[k].onclick=e=>nudge(x,y,e.shiftKey);
  B.enter.onclick=settle;B.resetPosition.onclick=()=>reset('position');B.resetOrder.onclick=()=>reset('order');
  /* 位置＝いまの部品・いまの幅だけ。並び＝いまの親・いまの幅だけ */
  function reset(what){cancel();if(!sel)return;if(what==='order'){if(sel.order?.custom)commit('order',null)}else commit('offset',{x:0,y:0})}

  const off=host.onChange(why=>{if(dead)return;if(why==='view'){later();return}if(why!=='state'||drag?.active)cancel();refresh()});
  refresh();
  return {setMode:m=>set({mode:m==='order'?'order':'free'}),cancel,reset,refresh,state:()=>({...st,dragging:!!drag?.active,handleOnly:only}),
    dispose(){if(dead)return;cancel();dead=true;off?.();ac.abort();win.cancelAnimationFrame(frame);setGrab(null);layer.remove();panel.remove()}};
}
root.PlacementKit=Object.freeze({VERSION:'1.0.0',mount});
})(window);
