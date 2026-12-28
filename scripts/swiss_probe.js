/* swiss-check がページの中で測る係（クラやん claude-code 2026-12-28・ai-brains #018）。値の良し悪しは決めない。決めるのは swiss_check.py */
(()=>{'use strict';
const num=x=>+(parseFloat(x)||0).toFixed(3),cs=e=>getComputedStyle(e);
const path=e=>{const p=[];for(let n=e;n&&n!==document.documentElement&&p.length<4;n=n.parentElement){if(n.id){p.unshift('#'+n.id);break}p.unshift(n.localName+[...n.classList].slice(0,2).map(c=>'.'+c).join(''))}return p.join('>')};
const shown=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};
const own=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
const SKIP='rt,rp,script,style,svg,math,iframe,canvas,noscript,template,option,[aria-hidden=true],[data-swiss-probe]';
const CORPUS={kana:'ひらがなカタカナの組み',kanji:'漢字組版設計情報',punct:'「組版」、設計。（注）',latin:'Layered Atlas 2026',mixed:'本文はRoboto Monoと漢字123'};
const type=e=>{const c=cs(e);return {size:num(c.fontSize),line:c.lineHeight==='normal'?null:num(c.lineHeight),weight:+c.fontWeight,spacing:num(c.letterSpacing),style:c.fontStyle,family:c.fontFamily.split(',').map(x=>x.trim().replace(/^["']|["']$/g,'')),feature:c.fontFeatureSettings,ls:c.getPropertyValue('--ae-ls')===''?null:num(c.getPropertyValue('--ae-ls')),comp:c.getPropertyValue('--ae-c').trim()}};
/* 同じ文字を、その要素の書体のまま1行で置いて幅を測る */
function advance(e){const out={};for(const [k,t] of Object.entries(CORPUS)){const s=document.createElement('span');s.dataset.swissProbe='';s.style.cssText='position:absolute!important;display:inline!important;white-space:nowrap!important;visibility:hidden;width:auto;max-width:none;padding:0;margin:0;border:0;left:0;top:0;text-transform:none';s.textContent=t;e.append(s);out[k]=num(s.getBoundingClientRect().width);s.remove()}return out}
/* 字の種類ごとに要る面だけ読ませる。読めない面があれば名前を返す */
async function fonts(els){const text=Object.values(CORPUS).join(''),bad=new Set,seen=new Set;for(const e of els){const c=cs(e),f=c.fontWeight+' 16px '+c.fontFamily;if(seen.has(f))continue;seen.add(f);try{for(const x of await document.fonts.load(f,text))if(x.status!=='loaded')bad.add(x.family)}catch{bad.add(c.fontFamily)}}
  await document.fonts.ready;return [...bad]}
/* 色：どの書き方の色でも sRGB にする */
const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
function contrast(e){const layers=[];for(let n=e;n;n=n.parentElement){const c=cs(n);if(c.backgroundImage!=='none'&&!/^linear-gradient/.test(c.backgroundImage))return null;const b=rgba(c.backgroundColor);if(c.backgroundImage!=='none'&&!b[3])return null;if(b[3]){layers.push(b);if(b[3]>.99)break}}
  let bg=[...(cs(document.documentElement).colorScheme.includes('dark')&&matchMedia('(prefers-color-scheme:dark)').matches&&!layers.some(l=>l[3]>.99)?[18,18,18]:[255,255,255]),1];for(const l of layers.reverse())bg=over(l,bg);const fg=over(rgba(cs(e).color),bg),[x,y]=[lum(fg),lum(bg)].sort((a,b)=>b-a);return +((x+.05)/(y+.05)).toFixed(2)}
const scroller=e=>{for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){if(/auto|scroll/.test(cs(n).overflowX))return true}return false};
const root=document.documentElement;
window.SwissProbe={
 state:()=>({ready:root.dataset.faceReady!==undefined,size:root.dataset.faceSize||'',face:root.dataset.face||''}),
 /* 基準：Article Editor の本物を役割ごとに測る */
 async reference(roles){const out={roles:{},sizes:[],lines:[],layout:null},els=Object.values(roles).map(s=>document.querySelector(s)).filter(Boolean);out.failed=await fonts(els);
  for(const [k,s] of Object.entries(roles)){const e=document.querySelector(s);out.roles[k]=e?{...type(e),advance:advance(e),em:num(e.getBoundingClientRect().width)/num(cs(e).fontSize)}:null}
  const z=new Set,l=new Set;for(const e of document.querySelectorAll(':is(.site,.hero,.art,.related,.foot,.spec) *')){if(e.closest('.ui,'+SKIP)||!own(e))continue;const t=type(e);z.add(t.size);if(t.line!==null)l.add(t.line)}
  const probe=document.createElement('i');document.body.append(probe);for(const r of [...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch{return[]}}))for(const p of r.selectorText===':root'?[...r.style]:[])if(p.startsWith('--fz')){probe.style.fontSize='var('+p+')';z.add(num(cs(probe).fontSize))}probe.remove();
  out.sizes=[...z];out.lines=[...l];out.layout=this.layout();return out},
 layout(){const g=document.querySelector('.art')||document.querySelector('.wrap.g12'),r=cs(root),q=num(r.getPropertyValue('--b')),B=num(r.getPropertyValue('--B'));if(!g)return {q,B,grids:[]};
  const m=+(cs(g).getPropertyValue('--m')||0)||35;
  return {q,B,m,grids:[...document.querySelectorAll('.g12')].filter(shown).filter(e=>!e.closest('.ui,.prose')).map(e=>{const c=cs(e),b=e.getBoundingClientRect();return {at:path(e),cols:c.gridTemplateColumns.split(' ').length,gap:num(c.columnGap),left:num(b.left+parseFloat(c.paddingLeft)),width:num(b.width-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight))}})}},
 /* 部品の基準：Neu Kit だけを読んだ見本を測る */
 ui:sel=>Object.fromEntries(Object.entries(sel).map(([k,s])=>{const e=document.querySelector(s);if(!e)return [k,null];const t=type(e);return [k,{size:t.size,line:t.line,family:t.family}]})),
 async candidate(roles,ui,tags,exceptions){
  const all=[...document.querySelectorAll('body *')].filter(e=>!e.closest(SKIP)&&own(e)),vis=all.filter(shown),used=new Map,bad=[],off=e=>e.matches(':disabled,[aria-disabled=true]')||!!e.closest(':disabled,[aria-disabled=true]');
  /* .neu-app の無い .ui は、記事を直す側の道具（Editorial Studio の画面）。紙面の検査には入れない */
  for(const e of vis){if(e.closest('.ui')&&!e.closest('.neu-app')){used.set(e,'ui:editor');continue}const mark=e.closest('[data-swiss-role]'),inUI=e.closest('.ui,.neu-app');let role=null;
   if(inUI&&!(mark&&inUI.contains(mark))&&!(e.closest('.prose')&&inUI.contains(e.closest('.prose')))){role='ui:'+(Object.keys(ui).find(k=>e.matches(ui[k]))||'other');used.set(e,role);continue}
   if(mark===e||(mark&&mark===e.parentElement&&e.matches('li,dt,dd,td,th'))){role=mark.dataset.swissRole;const tag=(mark===e?e:e).localName;if(!roles[role]||!(tags[role]||[]).includes(tag)||/^h[1-6]$/.test(tag)&&!/^(heading|title)/.test(role)){bad.push({at:path(e),role,tag});role=null}}
   else role=Object.keys(roles).filter(k=>e.matches(roles[k])).filter(k=>!(k==='body'&&(e.closest('blockquote,figure,td,th,.note,.lead')||e.matches(roles.description)))&&!(k==='list'&&e.closest('.toc'))).pop()||null;
   /* 見出しや本文の文字が全部1つのリンクの中にあるとき（h2>a など）は、外側の役割で見る */
   if(!role&&!inUI&&e.localName==='a'&&e.parentElement.textContent.trim()===e.textContent.trim())role=Object.keys(roles).filter(k=>/^(title|heading|body)/.test(k)&&e.parentElement.matches(roles[k])).pop()||null;
   used.set(e,role||'other')}
  const failed=await fonts([...used].filter(([,r])=>!r.startsWith('ui:')).slice(0,60).map(([e])=>e)),items=[],count={};
  for(const [e,role] of used){count[role]=(count[role]||0)+1;if(role==='ui:editor')continue;const r=e.getBoundingClientRect(),t=type(e),bold=t.weight>=700;
   items.push({at:path(e),role,...t,advance:!role.startsWith('ui:')&&role!=='other'&&count[role]<=3?advance(e):null,contrast:off(e)||!/[\p{L}\p{N}]/u.test([...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join(''))?null:contrast(e),large:t.size>=24||t.size>=18.66&&bold,
    out:!scroller(e)&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('[hidden]'),
    measure:role==='body'||role==='lead'?+((r.width)/(t.size)).toFixed(2):null,
    ex:exceptions.map((s,i)=>e.matches(s)||e.closest(s)?i:-1).filter(i=>i>=0)})}
  /* 絵だけのボタンは文字が無いので、数だけ足す */
  count['ui:button']=Math.max(count['ui:button']||0,[...document.querySelectorAll(ui.button)].filter(shown).length);
  /* 一覧の行：印の付いた一覧と、表の中で、文字の見えている行 */
  count.rows=new Set([...used.keys()].map(e=>e.closest('[data-swiss-role] li,[data-swiss-role] dd,tbody tr')).filter(Boolean)).size;
  /* 縦のすき間：本文のかたまりの上下の余白。吸着で足した余白を外した、元の余白で見る（表の下では余白が重なって、吸着しても動かないことがある。土台の動きで、紙面のせいではない） */
  const gaps=[];for(const e of document.querySelectorAll('.prose :is(p,h2,h3,h4,ul,ol,dl,blockquote,figure,.tbl,pre,details)')){if(!shown(e)||e.closest('.ui,.neu-app,td,th,'+SKIP))continue;const c=cs(e),y=e.getBoundingClientRect().top+scrollY;const own=e.style.marginTop;let top=num(c.marginTop);if(own){e.style.marginTop='';top=num(cs(e).marginTop);e.style.marginTop=own}gaps.push({at:path(e),top,bottom:num(c.marginBottom),snap:!!e.style.marginTop,y:num(y),ex:exceptions.map((s,i)=>e.matches(s)?i:-1).filter(i=>i>=0)})}
  const clipped=[...document.querySelectorAll('body *')].filter(e=>!e.closest(SKIP)&&shown(e)&&/hidden|clip/.test(cs(e).overflowX)&&e.scrollWidth>e.clientWidth+1&&e.textContent.trim()&&cs(e).textOverflow!=='ellipsis').map(path);
  return {items,count,badMarks:bad,gaps,clipped,failed,hidden:all.length-vis.length,layout:this.layout(),overflow:Math.max(root.scrollWidth,document.body.scrollWidth)-root.clientWidth,hits:exceptions.map(s=>vis.filter(e=>e.matches(s)||e.closest(s)).length),total:vis.length,dark:lum(rgba(cs(document.body).backgroundColor)[3]?rgba(cs(document.body).backgroundColor):rgba(cs(root).backgroundColor)[3]?rgba(cs(root).backgroundColor):[255,255,255,1])<.2,
   css:[...document.querySelectorAll('style')].map(s=>s.textContent),js:[...document.querySelectorAll('script:not([src])')].map(s=>s.textContent)}},
 /* 幅だけ変えたときの はみ出し */
 safe(){return {overflow:Math.max(root.scrollWidth,document.body.scrollWidth)-root.clientWidth,out:[...document.querySelectorAll('body *')].filter(e=>!e.closest(SKIP)&&own(e)&&shown(e)&&!scroller(e)).filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).map(path).slice(0,8)}},
 /* 実際に使われた面を見るための1行（Chromium の CDP） */
 mark(sel){const e=document.querySelector(sel);if(!e)return false;const s=document.createElement('span');s.id='swiss-probe-live';s.dataset.swissProbe='';s.textContent=Object.values(CORPUS).join('');e.append(s);return true},
 unmark(){document.getElementById('swiss-probe-live')?.remove()}};
})();
