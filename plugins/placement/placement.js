/* Placement v1.2.0 — 選んだ部品を指・マウス・キーで動かす操作と画面（計算は placement-core.js）。クラやん（claude-code）2027-01-01・DC#024
   PlacementKit.mount(host) → {setMode,cancel,reset,refresh,state,dispose}。保存・履歴・DOM の書き換えは全部 host がやる。host の契約は README.md。
   外す（dispose）と、聞いている操作・枠・ハンドル・目印が消える。保存したデータには触らない */
(function(root){'use strict';
const TEXT={free:'自由移動',order:'並べ替え',space:'余白',mode:'動かし方',snap:'線に吸着',on:'オン',off:'オフ',handle:'ハンドル',fine:'微調整',normal:'通常',ratio:'微調整の倍率（仮）',
  resetPosition:'位置を戻す',resetOrder:'並びを戻す',left:'左へ 1px',up:'上へ 1px',down:'下へ 1px',right:'右へ 1px',before:'1つ前へ',after:'1つ後ろへ',enter:'ここに入れる',
  grip:'動かすハンドル。矢印キーで 1px、Shift と矢印で 1目盛り',speed:'ハンドルの速さ',moves:n=>'動かす部品：'+n,only:w=>w+'だけに保存する',handleOnly:'大きい部品・中を送れる部品は、指ではハンドルで動かす（なぞると画面が送れる）',
  outside:'画面の外にはみ出している',overlap:n=>'ほかの部品 '+n+'件と重なっている（ほかの部品は動かさない）',orderHint:'矢印で入れる場所を選び、Enter で確定',cancelled:'動かすのをやめた',resetSpace:'余白を戻す',spaceUp:'余白を 1px 減らす',spaceDown:'余白を 1px 増やす',spaceHint:'上へ動かすと余白が減り（マイナスにもなる）、下へ動かすと増える。後ろの文も一緒に動く',
  hidden:n=>'前の部品の余白 '+n+'px と重なっているので、'+n+'px を越えるまで見た目は変わらない'};
const THRESHOLD={mouse:4,touch:8,pen:8},LARGE=.6,SWIPE_MIN=4,EDGE=56,RATIOS=[2,4,8],MODES=['free','order','space'];
const ICON={grip:'<path d="M12 3v18M3 12h18M12 3l-3 3m3-3l3 3M12 21l-3-3m3 3l3-3M3 12l3-3m-3 3l3 3M21 12l-3-3m3 3l-3 3"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',up:'<path d="M5 15l7-7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function mount(host){
  const C=root.PlacementCore;if(!C)throw new Error('placement-core.js を先に読み込む');
  const T={...TEXT,...host.text},ui={button:'',segment:'',note:'',label:'',row:'',...host.ui},doc=host.layer.ownerDocument,win=doc.defaultView;
  const st={mode:'free',snap:true,fine:true,ratio:4,...host.settings?.get()};if(!RATIOS.includes(st.ratio))st.ratio=4;if(!MODES.includes(st.mode))st.mode='free';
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
  segment(T.mode,[['free',T.free],['order',T.order],['space',T.space]]);
  const rowSnap=segment(T.snap,[['snapOn',T.on],['snapOff',T.off]]),rowHandle=segment(T.handle,[['fine',T.fine],['normal',T.normal]]),rowRatio=segment(T.ratio,RATIOS.map(n=>['r'+n,n+':1']));
  const pad=el('div','pl-pad',panel);for(const k of ['left','up','down','right'])button(k,T[k],pad,k);const at=el('output','pl-at',pad);
  const fields=el('div','pl-fields',panel);
  const acts=el('div','pl-acts',panel);button('enter',T.enter,acts);button('resetPosition',T.resetPosition,acts);button('resetOrder',T.resetOrder,acts);button('resetSpace',T.resetSpace,acts);
  const status=el('p','pl-status '+ui.note,panel);status.setAttribute('role','status');
  host.panel?.append(panel);

  const keep=()=>host.settings?.set({mode:st.mode,snap:st.snap,fine:st.fine,ratio:st.ratio});
  const scroller=n=>[n,...n.querySelectorAll('*')].some(e=>{if(e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)return false;const c=win.getComputedStyle(e);return e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(c.overflowX)||e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(c.overflowY)});
  const part=()=>!sel?null:st.mode==='order'?sel.order:st.mode==='space'?sel.space||{reason:sel.reason}:sel;          /* いま動かす相手（並べ替えは章ごと、余白はリストごとのことがある） */
  const hold=()=>part().grab||part().node;          /* つかむ所。リスト全体を動かすときも、つかむのは選んだ1つ目の項目 */
  const can=()=>{const p=part();return !!p&&!p.reason&&!!p.node};
  function setGrab(n){if(grab===n)return;grab?.removeAttribute('data-pl-grab');grab=n;grab?.setAttribute('data-pl-grab','')}
  function refresh(){
    if(dead)return;
    sel=host.selection();const p=part(),ok=can();
    only=ok&&(hold().getBoundingClientRect().height>win.innerHeight*LARGE||scroller(hold()));
    setGrab(ok&&!only?hold():null);
    if(!ok||pick&&(pick.id!==p.id||pick.width!==sel.width))pick=null;
    const press=(k,v)=>B[k].setAttribute('aria-pressed',String(v));
    press('free',st.mode==='free');press('order',st.mode==='order');press('space',st.mode==='space');press('snapOn',st.snap);press('snapOff',!st.snap);press('fine',st.fine);press('normal',!st.fine);for(const n of RATIOS)press('r'+n,st.ratio===n);
    const free=st.mode==='free',space=st.mode==='space',order=st.mode==='order';rowSnap.hidden=rowHandle.hidden=order;rowRatio.hidden=order||!st.fine;
    say.textContent=!sel?'':p?.reason?p.reason:T.moves(p.label)+'。'+T.only(sel.widthLabel||sel.width)+(only&&win.matchMedia('(any-pointer:coarse)').matches?'。'+T.handleOnly:'');
    for(const k of ['left','up','down','right'])B[k].disabled=!ok;B.left.hidden=B.right.hidden=space;
    for(const [k,t] of [['left',free?T.left:T.before],['up',free?T.up:space?T.spaceUp:T.before],['down',free?T.down:space?T.spaceDown:T.after],['right',free?T.right:T.after]]){B[k].setAttribute('aria-label',t);B[k].title=t}
    B.enter.hidden=!order;B.enter.disabled=!pick;
    B.resetPosition.hidden=!free;B.resetPosition.disabled=!ok||!sel.offset.x&&!sel.offset.y;B.resetOrder.hidden=!order;B.resetSpace.hidden=!space;B.resetSpace.disabled=!ok||!p.custom;B.resetOrder.disabled=!sel?.order?.custom;
    speed.textContent=st.fine?st.ratio+':1':'1:1';speed.setAttribute('aria-label',T.speed+'：'+(st.fine?T.fine+' '+st.ratio+':1':T.normal));speed.setAttribute('aria-pressed',String(st.fine));speed.hidden=order;
    at.textContent=free&&ok?fmt(sel.offset):'';drawFields(space&&ok?p:null);
    if(!drag)status.textContent=!ok?'':free?warnings():space?spaceNote():pick?T.orderHint:'';
    draw();
  }
  const fmt=o=>'x '+o.x+' ・ y '+o.y;
  /* 余白の数字。リストなら「全体の上」と「項目の間」を並べ、ドラッグに合わせて動く。数字を直しても同じ所が動く */
  let shown='';const inputs=new Map();
  function drawFields(p){
    fields.hidden=!p;if(!p){shown='';return}
    const key=JSON.stringify([sel.width,p.fields.map(f=>[f.id,f.key,f.label])]);
    if(shown!==key){shown=key;fields.replaceChildren();inputs.clear();
      for(const f of p.fields){
        const row=el('label','pl-row '+ui.row,fields),name=el('span',ui.label,row),i=el('input','pl-num '+(ui.input||''),row),px=el('span','pl-px',row);name.textContent=f.label;px.textContent='px';
        i.type='number';i.step='1';i.inputMode='decimal';
        i.onchange=()=>{const now=part()?.fields?.find(q=>q.id===f.id&&q.key===f.key),v=i.valueAsNumber;if(!now)return;if(!Number.isFinite(v)||Math.abs(v)>2000){i.value=now.value;return}commitSpace(now,{px:v,grid:false})};
        inputs.set(f.id+f.key,i)}}
    for(const f of p.fields){const i=inputs.get(f.id+f.key);i.value=f.value;i.toggleAttribute('data-on',f.key===p.key&&f.id===p.id)}
  }
  function spaceNote(){const p=part(),g=p.custom&&p.value>0?host.geometry('space'):null;if(g&&p.value<g.free-.05)return T.hidden(Math.round(g.free*10)/10);return warnings(p)||T.spaceHint}
  function commitSpace(f,after,key=''){
    const before={type:'space',width:sel.width,id:f.id,key:f.key,value:f.custom?{px:f.value,grid:!!f.grid}:null},a={...before,value:after};if(same(before,a))return '';
    const why=host.commit(before,a,{key})||'';refresh();if(why)status.textContent=why;return why;
  }
  /* 指の動き → 余白。k 番目の項目をつかんだら、間 1つあたり 1/k ずつ変えて、つかんだ項目が指に付いてくるようにする */
  function spaceTo(g,dy,snapped){const y=Math.max(g.min-g.top,dy);return {px:C.marginAt(g,g.top+y),grid:snapped&&y===dy,still:Math.abs(y)<.05}}
  function warnings(q=sel){
    if(q===sel&&!sel.offset.x&&!sel.offset.y)return '';
    const r=q.node.getBoundingClientRect(),W=doc.documentElement.clientWidth,out=[];if(r.left<-.5||r.right>W+.5)out.push(T.outside);
    const n=(q.siblings||[]).filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1}).length;
    if(n)out.push(T.overlap(n));return out.join('。');
  }
  const place=(e,l,t,w,h)=>{e.hidden=false;Object.assign(e.style,{left:l+'px',top:t+'px',width:w==null?'':w+'px',height:h==null?'':h+'px'})};
  function draw(){
    const ok=can(),p=part();if(!ok){for(const e of [box,lineX,lineY,slot,tip,grips])e.hidden=true;return}
    const r=p.node.getBoundingClientRect(),W=doc.documentElement.clientWidth,H=win.innerHeight;
    if(p.node!==sel.styled||drag)place(box,r.left,r.top,r.width,r.height);else box.hidden=true;
    /* ハンドルは部品の角の外（右下から順に、host の道具に隠れない角）。画面の外に出そうなら、見える所へ寄せる */
    const gw=st.mode!=='order'?92:44,seen=r.bottom>0&&r.top<H;
    if(seen&&!drag?.active){
      const fit=(x,y)=>[Math.max(4,Math.min(W-gw-4,x)),Math.max(4,Math.min(H-48,y))],walls=host.avoid?.()||[];
      const spots=[[r.right-gw,r.bottom+4],[r.left,r.bottom+4],[r.right-gw,r.top-48],[r.left,r.top-48],[(r.left+r.right-gw)/2,r.bottom+4],[r.left,r.top+4]].map(q=>fit(...q));
      const free=q=>!walls.some(w=>q[0]<w.right+4&&q[0]+gw>w.left-4&&q[1]<w.bottom+4&&q[1]+44>w.top-4);
      corner=spots.find(free)||spots[0];place(grips,...corner);
    }else if(!seen)grips.hidden=true;
    else if(drag.from)place(grips,drag.from[0]+r.left-drag.from[2],drag.from[1]+r.top-drag.from[3]);
    const g=drag?.line;if(g?.x!=null)place(lineX,g.x-win.scrollX,0,1,H);else lineX.hidden=true;if(g?.y!=null)place(lineY,0,g.y-win.scrollY,W,1);else lineY.hidden=true;
    const s=(drag||pick)?.slot;if(s)place(slot,s.x-win.scrollX,s.y-win.scrollY,s.w,s.h);else slot.hidden=true;
    if(drag?.active&&drag.mode!=='order'){tip.textContent=drag.mode==='space'?p.short+' '+drag.value.px+'px':fmt(drag.value)+(drag.hint?' → '+drag.hint:'');place(tip,Math.max(4,Math.min(W-130,r.left)),Math.max(4,r.top-30))}else tip.hidden=true;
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
    if(!own){if(e.target.closest?.('.pl-layer')||!hold().contains(e.target)||host.excluded?.(e.target))return;if(only&&e.pointerType!=='mouse')return}
    pick=null;if(!doc.hasFocus())win.focus();   /* iframe の中でも、続けて矢印キーが使えるように */
    drag={pointer:e.pointerId,type:e.pointerType,x:e.pageX,y:e.pageY,cx:e.clientX,cy:e.clientY,owner:own?handle:hold(),own,mode:st.mode,fine:own&&st.fine&&st.mode!=='order',start:{...sel.offset},value:{...sel.offset},active:false};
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
      if(drag.mode==='free')drag.geometry=host.geometry();else if(drag.mode==='space')drag.geometry=host.geometry('space');else{drag.slots=slots(sel.order);edge()}
    }
    e.preventDefault();
    if(drag.mode==='order')return hover();
    if(drag.mode==='space'){
      const p=part(),g=drag.geometry,n=p.factor||1,to=C.travel({x:0,y:0},{x:0,y:dy},{scale:g.scale||1,ratio:(drag.fine?st.ratio:1)*n}),on=st.snap&&!drag.fine&&!!g.lines.y,s=on?C.snap(to,{...g,start:{x:0,y:0}}):to;
      drag.value=spaceTo(g,s.y,on);drag.line=on&&n===1?{x:null,y:s.line.y}:null;
      host.preview({type:'space',width:sel.width,id:p.id,key:p.key,px:drag.value.px});const i=inputs.get(p.id+p.key);if(i)i.value=drag.value.px;return later();
    }
    const g=drag.geometry,to=C.travel(drag.start,{x:dx,y:dy},{scale:g.scale||1,ratio:drag.fine?st.ratio:1}),snapped=st.snap&&!drag.fine?C.snap(to,{...g,start:drag.start}):{...to,line:null};
    drag.value={x:snapped.x,y:snapped.y};drag.line=snapped.line;
    host.preview({type:'offset',width:sel.width,id:sel.id,...drag.value});at.textContent=fmt(drag.value);drag.hint=snapped.line&&g.name?[['x',snapped.line.x],['y',snapped.line.y]].map(([k,v])=>v==null?'':g.name(k,v)).filter(Boolean).join(' / '):'';later();
  }
  function hover(){const o=sel.order,x=drag.px+win.scrollX,y=drag.py+win.scrollY,i=slotFrom(o,drag.slots,x,y);drag.index=i;drag.slot=same(listAt(o,i),o.list)?null:slotAt(o,drag.slots,i);later()}
  /* 画面の端へ持っていくと、ゆっくり送る */
  function edge(){scroll=win.requestAnimationFrame(()=>{if(!drag?.active||drag.mode!=='order')return;const y=drag.py,H=win.innerHeight,v=y<EDGE?y-EDGE:y>H-EDGE?y-H+EDGE:0;if(v){win.scrollBy(0,Math.max(-14,Math.min(14,v/3)));hover()}edge()})}
  function end(e){
    down.delete(e.pointerId);if(!drag||e.pointerId!==drag.pointer)return;
    const d=drag;stop();if(!d.active)return;
    if(d.mode==='free'){if(same(d.value,d.start)){host.rollback();refresh()}else commit('offset',d.value)}
    else if(d.mode==='space'){const {still,...v}=d.value;if(still||v.px===undefined){host.rollback();refresh()}else commitSpace(part(),v)||refresh()}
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
    if(st.mode==='space'){if(!dy)return;const p=part(),g=host.geometry('space'),on=grid&&!!g.lines.y,{still,...v}=spaceTo(g,C.step({x:0,y:0},g,0,dy,grid).y,on);if(!still)commitSpace(p,v,'nudge:'+sel.width+':'+p.id+':'+p.key);return}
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
  B.free.onclick=()=>set({mode:'free'});B.order.onclick=()=>set({mode:'order'});B.space.onclick=()=>set({mode:'space'});B.snapOn.onclick=()=>set({snap:true});B.snapOff.onclick=()=>set({snap:false});
  B.fine.onclick=()=>set({fine:true});B.normal.onclick=()=>set({fine:false});for(const n of RATIOS)B['r'+n].onclick=()=>set({ratio:n,fine:true});
  speed.onclick=()=>set({fine:!st.fine});
  for(const [k,x,y] of [['left',-1,0],['up',0,-1],['down',0,1],['right',1,0]])B[k].onclick=e=>nudge(x,y,e.shiftKey);
  B.enter.onclick=settle;B.resetPosition.onclick=()=>reset('position');B.resetOrder.onclick=()=>reset('order');B.resetSpace.onclick=()=>reset('space');
  /* 位置＝いまの部品・いまの幅だけ。並び＝いまの親・いまの幅だけ */
  function reset(what){cancel();if(!sel)return;if(what==='space'){if(sel.space?.custom)commitSpace(sel.space,null);return}if(what==='order'){if(sel.order?.custom)commit('order',null)}else commit('offset',{x:0,y:0})}

  const off=host.onChange(why=>{if(dead)return;if(why==='view'){later();return}if(why!=='state'||drag?.active)cancel();refresh()});
  refresh();
  return {setMode:m=>set({mode:MODES.includes(m)?m:'free'}),cancel,reset,refresh,state:()=>({...st,dragging:!!drag?.active,handleOnly:only}),
    dispose(){if(dead)return;cancel();dead=true;off?.();ac.abort();win.cancelAnimationFrame(frame);setGrab(null);layer.remove();panel.remove()}};
}
root.PlacementKit=Object.freeze({VERSION:'1.2.0',mount});
})(window);
