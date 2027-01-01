/* Design Gallery の動き（クラやん claude-code 2026-12-31・DC#022）。並べ方・絞り込み・見た目・大きさの段・お気に入り・つまむ操作。
   設定の読み書きは gallery-view.js。カードの大きさは CSS が決める（ここでは測らない）。測るのは、見ている所を動かさないための、変えたあとの1回だけ */
(function(){'use strict';
const S=window.GalleryState,root=document.documentElement,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const DATA=JSON.parse($('#gx-data').textContent),NAMES={1:'一覧',2:'小さめ',3:'標準',4:'大きめ',5:'展示'};
const grid=$('.gx-grid'),tiles=$('.gx-tiles'),lib=$('.gx-lib'),nav=$('.gx-nav'),query=$('[data-q]'),panel=$('#view'),opener=$('#view-open'),finder=$('#find'),findBtn=$('[data-act=find]');
const fold=t=>t.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s\u30fb]+/g,' ').trim();
const cards=$$('.gx-card').map(el=>({el,id:el.dataset.fn,cats:el.dataset.cats.split(' '),coll:el.dataset.coll,proj:el.dataset.proj.split(' '),words:fold(el.dataset.words+' '+$('h3',el).textContent),n:$('.gx-head [data-n]',el),looks:$$('[data-look]',el),
  ex:$$('.gx-ex',el).map(x=>({el:x,style:x.dataset.style,v:$$('.gx-v',x).map(f=>({el:f,id:f.dataset.v,gap:f.hasAttribute('data-gap')}))}))}));
const byId=new Map(cards.map(c=>[c.id,c])),tileList=$$('.gx-tile').map(el=>({el,cat:el.dataset.cat,n:$('[data-n]',el)}));
const secs=$$('.gx-sec').map(el=>({el,cat:el.dataset.sec,n:$('.gx-h [data-n]',el),cards:$$('.gx-card',el).map(e=>byId.get(e.dataset.fn))}));
const variants=new Set(cards.flatMap(c=>c.ex.flatMap(x=>x.v.filter(v=>!v.gap).map(v=>v.id))));
const temp={}; /* 前からのリンクで開いたときだけの見た目。覚えない */
/* 無くなった物を指す設定は捨てる */
function prune(){const s=S.now,has=(k,q)=>{if(s[k]&&!$(q.replace('*',CSS.escape(s[k]))))s[k]=''};
  if(s.cat&&!DATA.cats.includes(s.cat))s.cat='';has('style','[data-gx=style] [value="*"]');has('coll','[data-gx=coll] [value="*"]');has('proj','[data-gx=proj] [value="*"]');has('look','[data-gx=look] [value="*"]');has('pal','[data-gx=pal] [value="*"]');
  s.favC=s.favC.filter(i=>byId.has(i));s.favV=s.favV.filter(v=>variants.has(v));for(const k of Object.keys(s.over))if(!byId.get(k)?.ex.some(x=>x.style===s.over[k]))delete s.over[k];S.show()}
/* ---- 1枚のカード：どの見た目の、どの種類を見せるか */
const shown=(x,s)=>x.v.filter(v=>!v.gap||s.gaps!=='hide');
function plan(c,s){
  const avail=c.ex.filter(x=>shown(x,s).length);if(!avail.length)return null;
  const has=k=>avail.find(x=>x.style===k),own=has(temp[c.id])||has(s.over[c.id]);
  let x=own||has(s.look)||avail[0],lv=s.level,list=shown(x,s);
  const mine=s.favV.filter(v=>v.startsWith(c.id+'/'));
  if(s.fav&&mine.length){ /* 星を付けた種類が見えるように、その見た目と、種類の出る段にする */
    if(!list.some(v=>mine.includes(v.id)))x=avail.find(y=>y.v.some(v=>mine.includes(v.id)))||x;
    list=shown(x,s);if(!s.favC.includes(c.id))list=list.filter(v=>mine.includes(v.id));lv=Math.max(3,lv)}
  const all=list.length;
  if(lv===1)list=[list.find(v=>!v.gap)||list[0]];else if(lv===2)list=list.slice(0,+c.el.dataset.min<200?4:2);
  return{x,lv,list,all,avail,own:!!own}}
const SHORT={neu:'ニューモ',swiss:'スイス',native:'ブラウザ',other:'そのほか'};
function draw(c,s){const p=c.plan;if(!p)return;
  c.el.dataset.lv=p.lv;c.el.dataset.k=`${c.id}-${p.x.style}-${p.lv}`;c.el.style.setProperty('--c',p.list.length);
  for(const x of c.ex){x.el.hidden=x!==p.x;if(x===p.x)for(const v of x.v)v.el.hidden=!p.list.includes(v)}
  /* 全体で選んだ見た目がこの機能に無いときは、代わりに出している物の名前を書く */
  c.n.textContent=p.all+(s.look&&!p.own&&p.x.style!==s.look?`・${SHORT[p.x.style]}`:'');
  for(const b of c.looks){const k=b.dataset.look;if(k){b.setAttribute('aria-pressed',String(k===p.x.style));b.hidden=!p.avail.some(x=>x.style===k)}else b.disabled=!p.own}
}
/* ---- 全体 */
function hit(c,s,skipCat){
  if(!skipCat&&s.cat&&!c.cats.includes(s.cat))return false;
  if(s.style&&!c.ex.some(x=>x.style===s.style&&shown(x,s).length))return false;
  if(s.coll&&c.coll!==s.coll||s.proj&&!c.proj.includes(s.proj))return false;
  if(s.fav&&!s.favC.includes(c.id)&&!s.favV.some(v=>v.startsWith(c.id+'/')))return false;
  return!s.q||fold(s.q).split(' ').every(w=>c.words.includes(w))}
const label=(k,v)=>k==='cat'?$(`#gx-cat [value="${v}"]`)?.textContent:$(`[data-gx=${k}] [value="${v}"]`)?.textContent;
function filters(s){const out=[];for(const k of ['cat','style','coll','proj'])if(s[k])out.push(label(k,s[k]));if(s.fav)out.push('お気に入り');if(s.q)out.push(`「${s.q}」`);return out}
function apply(){const s=S.now;
  let n=0,slots=0;const count={};for(const c of cards){const p=c.plan=plan(c,s),base=p&&hit(c,s,true),on=base&&hit(c,s);c.el.hidden=!(c.on=!!on);c.base=!!base;if(base)for(const k of c.cats)count[k]=(count[k]||0)+1;if(on){n++;slots+=p.all;draw(c,s)}}
  const flat=s.view==='all'||!!s.cat,cover=s.view==='categories'&&!s.cat;let base=0;
  grid.toggleAttribute('data-flat',flat);grid.hidden=cover||!n;tiles.hidden=!cover||!n;
  for(const c of cards)base+=c.base;
  for(const x of secs){const m=x.cards.filter(c=>c.on).length;x.el.hidden=!m;x.n.textContent=m}
  for(const t of tileList){t.el.hidden=!count[t.cat];t.n.textContent=count[t.cat]||0;t.el.dataset.lv=s.level;t.el.dataset.k=`cat-${t.cat}-${s.level}`}
  /* 目次の数＝押すと出てくる数。まとまりの並びでは、その節にある枚数 */
  const jump=s.view==='sections'&&!s.cat;
  for(const b of $$('[data-jump]',nav)){const k=b.dataset.jump,m=!k?base:jump?secs.find(x=>x.cat===k).cards.filter(c=>c.on).length:count[k]||0;$('[data-n]',b).textContent=m;b.disabled=!!k&&!m;if(!jump||!k)b.setAttribute('aria-current',String(k===s.cat))}
  const f=filters(s),total=cards.filter(c=>c.plan).length;
  $('[data-total]').textContent=n;$('.gx-empty').hidden=!!n;$('.gx-clear').hidden=!f.length;
  const say=(f.length?`${total} のうち ${n}　${f.join('・')}`:`種類は ${slots}`)+(S.kept?'':'　設定はこの端末に残せない');if($('[data-status]').textContent!==say)$('[data-status]').textContent=say;
  const extra=['cat','style','coll','proj'].filter(k=>s[k]).length;extra?findBtn.dataset.count=extra:delete findBtn.dataset.count;
  $('[data-act=fav]').setAttribute('aria-pressed',String(!!s.fav));$('output[data-level]').textContent=NAMES[s.level];$('[data-act=out]').disabled=s.level===1;$('[data-act=in]').disabled=s.level===5;
  for(const b of $$('[data-set-view]'))b.setAttribute('aria-pressed',String(b.dataset.setView===s.view));
  for(const b of $$('.gx-star'))b.setAttribute('aria-pressed',String((b.dataset.fav.includes('/')?s.favV:s.favC).includes(b.dataset.fav)));
  for(const f of $$('[data-gx]'))NeuKit.pick(f,s[f.dataset.gx]??'');
  const cat=$('#gx-cat');if(cat.value!==s.cat){cat.value=s.cat;cat.dispatchEvent(new Event('change',{bubbles:true}))}
  if(query.value!==s.q&&document.activeElement!==query)query.value=s.q;
  relief();spy()}
/* ---- 見ている所を動かさない。覚えるのはカードの名前と、その中の割合 */
const barEnd=()=>root.dataset.nav==='tabs'?72+nav.offsetHeight:72,middle=()=>[lib.getBoundingClientRect().left+lib.offsetWidth/2,barEnd()+(innerHeight-barEnd())*.3];
const boxes=()=>tiles.hidden?cards.filter(c=>c.on).map(c=>c.el):tileList.filter(t=>!t.el.hidden).map(t=>t.el);
/* 点の下にある物。すき間なら、縦に近いカード */
function grab(x,y){const at=document.elementsFromPoint(x,y).map(e=>e.closest?.('.gx-card,.gx-tile')).find(Boolean);let el=at;
  if(!el){let best=1e9;for(const b of boxes()){const r=b.getBoundingClientRect(),d=r.bottom<y?y-r.bottom:r.top>y?r.top-y:0,e=d*4+Math.abs((r.left+r.right)/2-x);if(e<best){best=e;el=b}}}
  if(!el)return null;const part=at&&document.elementsFromPoint(x,y).map(e=>e.closest?.('.gx-v')).find(v=>v&&el.contains(v)),of=e=>{const r=e.getBoundingClientRect();return{el:e,fx:(x-r.left)/r.width,fy:Math.min(1,Math.max(0,(y-r.top)/r.height))}};
  return{card:of(el),part:part&&of(part),x,y}}
/* 変えたあと、同じ点が (x,y) に来るように送る。ずれの記録は、試験が読む */
function hold(a,x=a?.x,y=a?.y){if(!a)return;
  const home=a.card.el.offsetParent===null&&a.card.el.dataset.fn?tileList.find(t=>t.cat===byId.get(a.card.el.dataset.fn).cats[0])?.el:a.card.el.dataset.cat&&a.card.el.offsetParent===null?secs.find(s=>s.cat===a.card.el.dataset.cat)?.cards.find(c=>c.on)?.el:null;
  const p=home?{el:home,fx:.5,fy:0}:a.part&&a.part.el.offsetParent!==null?a.part:a.card;if(p.el.offsetParent===null)return;
  const at=()=>{const r=p.el.getBoundingClientRect();return[r.left+p.fx*r.width-x,r.top+p.fy*r.height-y]},before=at();scrollBy({top:before[1],behavior:'instant'});
  if(window.GalleryLog){const z=at();GalleryLog.push({level:S.now.level,id:p.el.dataset.v||p.el.dataset.fn||p.el.dataset.cat,before:before.map(Math.round),after:z.map(v=>Math.round(v*10)/10),scrollY:Math.round(scrollY),max:Math.round(document.documentElement.scrollHeight-innerHeight)})}}
function change(patch,a){const from=a===undefined?grab(...middle()):a,on=document.activeElement;for(const k of Object.keys(temp))if('look' in patch||'over' in patch)delete temp[k];
  S.set(patch);apply();hold(from);
  if(on&&on!==document.body&&lib.contains(on)&&on.offsetParent===null){const c=on.closest('.gx-card');if(c&&!c.hidden){const h=$('h3',c);h.tabIndex=-1;h.focus({preventScroll:true})}}
  remember()}
/* 絞り込み：見ていたカードが残るなら、そこに。残らないなら、並びの頭へ */
function refine(patch){const a=grab(...middle()),far=lib.getBoundingClientRect().top<0;S.set(patch);apply();
  if(a&&a.card.el.offsetParent!==null)hold(a);else if(far)top();remember()}
const top=()=>scrollTo({top:scrollY+lib.getBoundingClientRect().top-barEnd(),behavior:'instant'});
let timer;function remember(){clearTimeout(timer);timer=setTimeout(keep,180)}
function keep(){const a=grab(...middle());S.now.at=a&&scrollY>4?{id:a.card.el.dataset.fn||'cat-'+a.card.el.dataset.cat,f:Math.round(a.card.fy*1e4)/1e4,y:Math.round(a.y)}:null;S.save(true)}
function restore(){const at=S.now.at;if(!at)return;const el=at.id.startsWith('cat-')?tileList.find(t=>t.cat===at.id.slice(4))?.el:byId.get(at.id)?.el;if(!el||el.offsetParent===null)return;const r=el.getBoundingClientRect();scrollTo({top:scrollY+r.top+at.f*r.height-at.y,behavior:'instant'})}
/* ---- 大きさの段 */
function level(to,a){to=Math.min(5,Math.max(1,to));if(to===S.now.level)return false;const move=a===undefined&&slides()?first():null;change({level:to},a);if(move)glide(move);return true}
/* 並べ替わる動き：ボタンとキーのときだけ、見えているカードを前の場所から滑らせる。端末が「動きを減らす」なら動かさない */
const slides=()=>root.dataset.motion!=='off'&&(!matchMedia('(prefers-reduced-motion:reduce)').matches||!!root.dataset.motion);
const near=r=>r.bottom>-200&&r.top<innerHeight+200,first=()=>new Map(boxes().map(e=>[e,e.getBoundingClientRect()]).filter(([,r])=>near(r)));
function glide(was){for(const e of boxes()){const a=was.get(e),b=e.getBoundingClientRect();if(!near(b))continue;e.animate(a?[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}]:[{opacity:0},{opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.25,1)'})}}
/* ---- 押す物 */
/* 絞り込みと調整は、別のパネル（あずま 2027-01-01）。狭い画面では重なるので、片方を開くともう片方を閉じる */
const narrow=matchMedia('(max-width:820px)');
findBtn.addEventListener('click',()=>{finder.hidden=!finder.hidden});
finder.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){finder.hidden=true;findBtn.focus()}});
new MutationObserver(()=>{findBtn.setAttribute('aria-expanded',String(!finder.hidden));if(!finder.hidden&&!panel.hidden&&narrow.matches)opener.click()}).observe(finder,{attributeFilter:['hidden']});
new MutationObserver(()=>{if(!panel.hidden&&narrow.matches)finder.hidden=true}).observe(panel,{attributeFilter:['hidden']});
const none={cat:'',style:'',coll:'',proj:'',fav:'',q:''};
function jump(cat){const s=S.now;nav.removeAttribute('data-open');$('.gx-navbtn').setAttribute('aria-expanded','false');
  if(s.view==='sections'&&!s.cat&&cat){const x=secs.find(x=>x.cat===cat);scrollTo({top:scrollY+$('.gx-h',x.el).getBoundingClientRect().top-barEnd(),behavior:slides()?'smooth':'instant'});mark(cat);return}
  S.set({cat});apply();top();remember()}
document.addEventListener('click',e=>{const t=e.target.closest?.('button');if(!t)return;const d=t.dataset;
  if(d.setView!==undefined){if(d.setView!==S.now.view)change({view:d.setView});return}
  if(d.jump!==undefined)return jump(d.jump);
  if(d.go){S.set({cat:d.go});apply();top();return remember()}
  if(d.look!==undefined){const id=t.closest('.gx-card').dataset.fn,over={...S.now.over};delete temp[id];d.look?over[id]=d.look:delete over[id];change({over});return}
  if(d.fav){const k=d.fav.includes('/')?'favV':'favC',list=S.now[k];const next={[k]:list.includes(d.fav)?list.filter(v=>v!==d.fav):[...list,d.fav]};if(S.now.fav)refine(next);else{S.set(next);t.setAttribute('aria-pressed',String(next[k].includes(d.fav)))}return}
  if(t.classList.contains('gx-shield')){const w=t.parentElement;wake(w);w.dataset.on='';$('iframe',w).focus();return}
  if(t.classList.contains('gx-navbtn')){const on=nav.toggleAttribute('data-open');t.setAttribute('aria-expanded',String(on));return}
  switch(d.act){case'in':level(S.now.level+1);break;case'out':level(S.now.level-1);break;case'fav':refine({fav:S.now.fav?'':'1'});break;case'clear':query.value='';refine({...none});break;case'reset':{const s=S.now,keep={favC:s.favC,favV:s.favV};S.reset();change({...keep});break}}});
document.addEventListener('change',e=>{const f=e.target;if(f.matches?.('[data-gx]')){const k=f.dataset.gx,v=f.dataset.value;if(S.now[k]===v)return;['style','coll','proj','fav','gaps'].includes(k)?refine({[k]:v}):change({[k]:v})}
  else if(f.id==='gx-cat'&&f.value!==S.now.cat){S.set({cat:f.value});apply();top();remember()}});
query.value=S.now.q;let typing;query.addEventListener('input',()=>{clearTimeout(typing);typing=setTimeout(()=>refine({q:query.value.slice(0,80).trim()}),120)});
query.closest('search').addEventListener('keydown',e=>{if(e.key==='Escape'&&query.value){query.value='';refine({q:''})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.hasAttribute('data-open')){nav.removeAttribute('data-open');$('.gx-navbtn').setAttribute('aria-expanded','false');$('.gx-navbtn').focus()}
  if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable],[role=slider],.lib-panel,.pk-pop,dialog'))return;
  if(e.key==='+'||e.key==='=')level(S.now.level+1);else if(e.key==='-')level(S.now.level-1);else return;e.preventDefault()});
document.addEventListener('pointerdown',e=>{if(nav.hasAttribute('data-open')&&!nav.contains(e.target)){nav.removeAttribute('data-open');$('.gx-navbtn').setAttribute('aria-expanded','false')}
  for(const w of $$('.gx-window[data-on]'))if(!w.contains(e.target))delete w.dataset.on});
/* ---- 見本を閉じ込める：送信・移動・入力の記憶は、ギャラリーの外に出さない */
lib.addEventListener('submit',e=>{if(e.target.closest('.gx-stage')&&(e.submitter?.formMethod||e.target.method)!=='dialog')e.preventDefault()},true);
lib.addEventListener('click',e=>{if(e.target.closest?.('.gx-stage a[href]'))e.preventDefault()},true);
for(const i of $$('.gx-stage :is(input,textarea,select)'))i.autocomplete='off';
/* 見本から出る一覧（検索して選ぶ）にも、見本の色を掛ける */
let from=null;lib.addEventListener('pointerdown',e=>{from=e.target.closest('.gx-ex')},true);lib.addEventListener('keydown',e=>{from=e.target.closest('.gx-ex')},true);for(const p of [panel,finder])for(const k of ['pointerdown','keydown'])p.addEventListener(k,()=>{from=null},true);
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains('pk-pop')&&from)n.classList.add('gx-scope')}).observe(document.body,{childList:true});
/* 枠の中（ブラウザ標準の見本・実物のページ）の明るさも、画面と同じにする。実物のページが覚えた設定は書き換えない。ファイルで直接開いたときは、実物のページの中に触れない（ブラウザの決まり） */
const tone=f=>{try{const d=f.contentDocument;if(!d?.body?.childElementCount)return;const h=d.documentElement,t=root.dataset.exTheme;h.style.colorScheme=t;if(!f.matches('.gx-embed'))return;if(h.dataset.theme!==t)h.dataset.theme=t;
  /* 端末の明るさだけを見ているページ：その条件を、画面の明るさで読み替える */
  for(const s of d.styleSheets){let r;try{r=s.cssRules}catch{continue}for(const m of r){if(!m.media)continue;const q=asked.get(m)||/^\(prefers-color-scheme:\s*(dark|light)\)$/.exec(m.media.mediaText)?.[1];if(!q)continue;asked.set(m,q);m.media.mediaText=q===t?'all':'not all'}}}catch{}},asked=new WeakMap(),frames=$$('.gx-native,.gx-embed');
for(const f of frames)f.addEventListener('load',()=>tone(f));
/* 実物のページは、近づいたら開く */
const wake=w=>{const f=$('iframe[data-src]',w);if(!f)return;f.src=f.dataset.src;f.removeAttribute('data-src');
  /* 絵や字の読み込みを待たずに、中身が来たらすぐ明るさを合わせる */
  let n=0;const wait=setInterval(()=>{tone(f);let d;try{d=f.contentDocument}catch{}if(++n>100||!d||d.URL!=='about:blank'&&d.readyState==='complete')clearInterval(wait)},60)};
const io=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting){wake(x.target);io.unobserve(x.target)}},{rootMargin:'300px 0px'});for(const w of $$('.gx-window'))io.observe(w);
/* 彫った字のフィルターは、見本の明るさの色で塗った写しを使う（元は relief.js） */
let copies;function relief(){if(!window.NeuRelief)return;NeuRelief.refresh(lib);
  if(!copies){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','gx-scope');s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0';copies=s.appendChild(document.createElementNS(s.namespaceURI,'defs'));document.body.append(s)}
  for(const e of $$('.gx-ex :is(.neu-press,.neu-sunk,a.neu-link)')){const id=/#(rl-[\w-]+)/.exec(e.style.filter)?.[1];if(!id)continue;const f=document.getElementById(id);if(f&&!document.getElementById('ex-'+id)){const c=f.cloneNode(true);c.id='ex-'+id;copies.append(c)}
    const v=e.style.filter.replace('#'+id,'#ex-'+id);if(e.style.getPropertyValue('--exf')!==v)e.style.setProperty('--exf',v)}}
let late;addEventListener('resize',()=>{clearTimeout(late);late=setTimeout(()=>{relief();remember()},160)});
new MutationObserver(()=>frames.forEach(tone)).observe(root,{attributeFilter:['data-ex-theme']});
/* ---- 目次の「いまここ」 */
let now='';function mark(k){if(k===now)return;now=k;for(const b of $$('[data-jump]',nav)){const on=b.dataset.jump===k;b.setAttribute('aria-current',String(on));if(on&&root.dataset.nav==='tabs')nav.scrollTo({left:b.offsetLeft-nav.clientWidth/2+b.offsetWidth/2,behavior:slides()?'smooth':'instant'})}}
function spy(){const s=S.now;if(s.view!=='sections'||s.cat){now='';return}const y=barEnd()+60;let k='';for(const x of secs){if(x.el.hidden)continue;if($('.gx-h',x.el).getBoundingClientRect().top<=y)k=x.cat;else break}mark(k)}
let tick=0;addEventListener('scroll',()=>{remember();if(!tick)tick=requestAnimationFrame(()=>{tick=0;spy()})},{passive:true});
/* ---- つまむ：見本の並びの上だけ。1.28 倍ごとに1段。指の下の点を動かさない */
const STEP=1.28;let pinch=null,quiet=0;
const spread=t=>[Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
const zoomed=()=>{root.toggleAttribute('data-zoomed',(window.visualViewport?.scale||1)>1.01)};window.visualViewport?.addEventListener('resize',zoomed);
function start(e){if(pinch){if(e.touches.length>2)stop(true);return}
  if(e.touches.length!==2||!e.cancelable||S.now.pinch==='off'||root.hasAttribute('data-zoomed')||[...e.touches].some(t=>!lib.contains(t.target)||t.target.closest?.('input,textarea,select,[role=slider],[contenteditable]')))return;
  e.preventDefault();const [d,x,y]=spread(e.touches);pinch={base:d,last:[d,x,y],level:S.now.level,a:grab(x,y),frame:0};
  addEventListener('touchmove',move,{passive:false});addEventListener('touchend',end);addEventListener('touchcancel',cancel)}
function move(e){if(!pinch)return;if(e.cancelable)e.preventDefault();if(e.touches.length<2)return;pinch.last=spread(e.touches);pinch.frame||=requestAnimationFrame(step)}
function step(){if(!pinch)return;pinch.frame=0;const [d,x,y]=pinch.last,r=d/pinch.base,to=r>=STEP?1:r<=1/STEP?-1:0;if(!to)return;
  pinch.base=d;const l=Math.min(5,Math.max(1,S.now.level+to));if(l!==S.now.level){S.now.level=l;S.show();apply();hold(pinch.a,x,y)}}
function stop(back){if(!pinch)return;cancelAnimationFrame(pinch.frame);const p=pinch;if(!back&&p.frame)step();pinch=null;removeEventListener('touchmove',move);removeEventListener('touchend',end);removeEventListener('touchcancel',cancel);quiet=performance.now()+450;
  if(back&&p.level!==S.now.level){S.now.level=p.level;S.show();apply();hold(p.a)}S.save();remember()}
const end=e=>{if(e.touches.length<2)stop(false)},cancel=()=>stop(true);
grid.addEventListener('touchstart',start,{passive:false});tiles.addEventListener('touchstart',start,{passive:false});
lib.addEventListener('click',e=>{if(performance.now()<quiet){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('orientationchange',()=>stop(true));
/* トラックパッドのつまみは Ctrl つきの wheel で来る。Ctrl キーを本当に押しているときは、ブラウザの拡大に任せる */
let ctrl=false,sum=0,rest;addEventListener('keydown',e=>{if(e.key==='Control')ctrl=true},true);addEventListener('keyup',e=>{if(e.key==='Control')ctrl=false},true);addEventListener('blur',()=>{ctrl=false});
const wheel=e=>{if(!e.ctrlKey||ctrl||S.now.pinch==='off')return;e.preventDefault();clearTimeout(rest);rest=setTimeout(()=>{sum=0},250);sum+=e.deltaY;if(Math.abs(sum)<25)return;const to=S.now.level+(sum<0?1:-1);sum=0;level(to,grab(e.clientX,e.clientY))};
for(const g of [grid,tiles])g.addEventListener('wheel',wheel,{passive:false});
/* Mac の Safari のトラックパッド。指で触る端末は上の touch で受ける */
if('ongesturestart' in window&&!navigator.maxTouchPoints){let g=null;for(const b of [grid,tiles]){b.addEventListener('gesturestart',e=>{if(S.now.pinch==='off')return;e.preventDefault();g={base:1,a:grab(e.clientX,e.clientY)}});
  b.addEventListener('gesturechange',e=>{if(!g)return;e.preventDefault();const r=e.scale/g.base;if(r>=STEP||r<=1/STEP){g.base=e.scale;level(S.now.level+(r>1?1:-1),g.a)}});b.addEventListener('gestureend',()=>{g=null})}}
/* ---- 前からのリンク：#component-button・#cat-button・#fn-button など */
function open(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}if(!h)return false;
  const [id,style]=h.startsWith('fn-')?[h.slice(3)]:DATA.anchors[h]||[],cat=h.startsWith('cat-')?h.slice(4):DATA.groups[h],c=byId.get(id);
  if(c){if(style)temp[id]=style;const s=S.now,p=plan(c,s);if(!p||!hit(c,s))S.set({...none,gaps:p?s.gaps:''});if(s.view==='categories'&&!s.cat)S.set({view:'sections'});apply();
    scrollTo({top:scrollY+c.el.getBoundingClientRect().top-barEnd()-8,behavior:'instant'});return true}
  if(DATA.cats.includes(cat)){S.set({...none,view:'sections'});apply();scrollTo({top:scrollY+$('.gx-h',secs.find(x=>x.cat===cat).el).getBoundingClientRect().top-barEnd(),behavior:'instant'});return true}
  if(h==='find'){S.set({...none});apply();query.focus({preventScroll:true});return true}
  return false}
addEventListener('hashchange',open);
prune();history.scrollRestoration='manual';apply();
const again=performance.getEntriesByType?.('navigation')[0]?.type;if(!((again!=='reload'&&again!=='back_forward')&&open()))restore();
addEventListener('pagehide',()=>{clearTimeout(timer);keep()});
/* 高さを測る道具（scripts/library_heights.py）と試験が使う */
window.Gallery={level,apply,cards,open,wake};
})();
