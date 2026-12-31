// Design Catalog • local layout inspector. Never writes to a server.
(() => {
'use strict';
const script = document.currentScript;
if (!script || document.querySelector('dc-editorial')) return;
const studioURL = new URL('../../apps/editorial-studio/index.html', script.src || location.href); // inlined into a single-file report: no src
const host = document.createElement('dc-editorial');
host.setAttribute('data-focus-hide','');document.body.append(host);
const ui = host.attachShadow({mode:'open'});
// Docked: a page panel with [data-editorial="scope"] holds [data-editorial-slot=grid|parts]. No floating button, Neu Kit parts, grid settings shared by every page of the scope.
const dock = document.querySelector('[data-editorial]'), scope = dock?.dataset.editorial;
const library=scope==='library';
// Design Library ships finished positions in its CSS. There the guides only draw lines: nothing is measured or moved while they are off.
const axes=library?['columns','units']:[], snapping=!library;
const opts = (id,name,list) => `<fieldset class="neu-opts" data-ed="${id}"><legend class="neu-label">${name}</legend>${list.map(([v,t])=>`<button type="button" class="neu-btn" value="${v}" aria-pressed="false">${t}</button>`).join('')}</fieldset>`;
const onoff = [['true','オン'],['false','オフ']];
const btn = (id,icon,text) => `<button type="button" class="neu-btn" data-ed="${id}" data-icon="${icon}">${text}</button>`;
if (dock) {
 const css=document.createElement('style');css.textContent='.ed-knob{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);align-items:center;gap:8px;min-height:44px;margin-bottom:8px}.ed-knob>*{box-sizing:border-box;width:100%;min-width:0;margin:0}.ed-knob [type=color]{height:44px;padding:6px;cursor:pointer;-webkit-appearance:none;appearance:none}.ed-knob [type=color]::-webkit-color-swatch-wrapper{padding:0}.ed-knob [type=color]::-webkit-color-swatch{border:0;border-radius:999px}[data-ed=status]{display:block;margin-bottom:12px;overflow-wrap:anywhere}[data-editorial-slot]>.neu-opts{width:auto}[data-editorial-slot]>.neu-row{margin-bottom:16px}';document.head.append(css);
 dock.querySelector('[data-editorial-slot=grid]').innerHTML = opts('lines','横の罫線',onoff)
  + (library?opts('columns','縦の罫線',onoff)+opts('units','列の青塗り',onoff):'')
  + '<label class="ed-knob"><span class="neu-label">濃さ</span><input class="neu-range" data-ed="alpha" type="range" min="0" max="100"></label><label class="ed-knob"><span class="neu-label">'+(library?'罫線の間隔 px':'本文の行送り px')+'</span><input class="neu-input" data-ed="leading" type="number" min="12" max="96" step=".5"></label>'
  + opts('div','1行の分割',[2,4,8].map(n=>[n,n])) + (!snapping?'':opts('snap','文字を罫線に揃える',onoff)
  + opts('role','揃え方を変える文字',['p','h1','h2','h3','h4','h5','h6'].map(t=>[t,t==='p'?'本文':t.toUpperCase()])) + opts('mode','その文字だけ',[['','上と同じ'],['on','揃える'],['off','揃えない']]));
 dock.querySelector('[data-editorial-slot=parts]').innerHTML = '<output class="neu-label" data-ed="status" aria-live="polite">「部品を選ぶ」を押してから、画面の部品を押す</output>'
  + `<div class="neu-row">${btn('pick','edit','部品を選ぶ')}${btn('undo','undo','戻す')}</div><div data-ed="fields" hidden></div><div class="neu-row">${btn('reset','reset','初期値')}${script.dataset.studio==='none'?'':btn('open','expand','Editorial Studio')}</div>`;
}
ui.innerHTML = `<style>
:host{all:initial;position:fixed;z-index:2147483600;bottom:max(16px,env(safe-area-inset-bottom));left:12px;color:#252531;font:14px/1.5 "Zen Kaku Gothic New",sans-serif}
*{box-sizing:border-box}button,input,select{font:inherit;color:inherit;min-height:36px;max-width:100%;border:0;border-radius:9px;padding:5px 9px;background:#f3f4f7;box-shadow:2px 3px 8px #1113;cursor:pointer}
button[aria-pressed=true],button:active{background:#e4e5ee;color:#37308e;box-shadow:inset 2px 2px 5px #1113}
section{position:absolute;bottom:48px;width:min(312px,calc(100vw - 24px));max-height:calc(100dvh - 92px);overflow:auto;background:#f3f4f7;padding:16px;border-radius:16px;box-shadow:4px 12px 35px #1113}
label,nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}input,select{width:52%;box-shadow:inset 1px 2px 5px #1112}input[type=checkbox]{width:22px;accent-color:#37308e}
output{display:block;overflow-wrap:anywhere}hr{border:0;border-top:1px solid #ccc}dialog{width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;background:#eee}iframe{width:100%;height:calc(100% - 56px);border:none}dialog nav{padding:0 12px;margin:0;height:56px}a{color:#37308e}
</style>
${dock?'':`<button id="toggle" aria-expanded="false" aria-controls="panel">組版</button>
<section id="panel" hidden aria-label="組版とグリッド">
<nav><strong>グリッド</strong><button id="close">閉じる</button></nav>
<label>横罫線<input id="lines" type="checkbox"></label>
<label>濃さ<input id="alpha" type="range" min="0" max="100"></label>
<label>本文の行送り px<input id="leading" type="number" min="12" max="96" step=".5"></label>
<label>分割<select id="div"><option>2</option><option>4</option><option>8</option></select></label>
<label>全行を揃える<input id="snap" type="checkbox"></label>
<label>対象<select id="role"></select></label>
<label>個別の吸着<select id="mode"><option value="">継承</option><option value="on">オン</option><option value="off">オフ</option></select></label>
<hr><nav><button id="pick" aria-pressed="false">部品を選ぶ</button><button id="undo">元に戻す</button></nav>
<output id="status" aria-live="polite">画面上の部品を選んで調整</output>
<div id="fields" hidden></div>
<nav><button id="reset">初期値</button><button id="save">設定を書き出す</button></nav>
<button id="open">Editorial Studio を開く</button></section>`}
<dialog><nav><button id="back">戻る</button><button id="apply">記事の書式を反映</button><a target="_blank" rel="noopener">別窓</a></nav><iframe title="Editorial Studio"></iframe></dialog>`;
const $ = id => dock?.querySelector(`[data-ed="${id}"]`) || ui.getElementById(id), dialog = ui.querySelector('dialog'), frame = ui.querySelector('iframe');
ui.querySelector('a').href = studioURL.href;
const roles = ['p','h1','h2','h3','h4','h5','h6'];
if (!dock) for (const tag of roles) $('role').add(new Option(tag==='p'?'本文':tag.toUpperCase(),tag));
const defaults = () => ({lines:false,columns:false,units:false,alpha:20,autoLeading:true,leading:28,div:4,snap:true,modes:{},styles:{}});
// One reading and one writing path for native controls and Neu Kit option groups.
const put=(el,v)=>{if(el.localName==='fieldset'){for(const b of el.querySelectorAll('button[value]'))b.setAttribute('aria-pressed',String(b.value===String(v)));el.dataset.value=v}else if(el.type==='checkbox')el.checked=v;else el.value=v};
const get=el=>{const v=el.localName==='fieldset'?el.dataset.value:el.value;return el.type==='checkbox'?el.checked:v==='true'||v==='false'?v==='true':Number(v)};
// A folder address and its index.html are the same page.
const key = 'dc.editorial.v1:'+location.pathname.replace(/\/$/,'/index.html'), sharedKey = scope && 'dc.editorial.grid.v2:'+scope;
const SHARED=[...axes,'lines','alpha','autoLeading','leading','div','snap','modes'], grid=()=>Object.fromEntries(SHARED.map(k=>[k,state[k]]));
let state = defaults(), selected, picking=false, raf=0;
try { const saved=JSON.parse(localStorage.getItem(key)||localStorage.getItem('dc.editorial.v1:'+location.pathname)); if(saved?.styles && saved.modes) state={...state,...saved} } catch {}
// Grid settings used to be saved per page, so turning lines off came back on the next page.
function loadShared(){
 if(!sharedKey)return;
 try{
  const saved=JSON.parse(localStorage.getItem(sharedKey));
  if(saved){for(const k of SHARED)if(typeof saved[k]===typeof state[k]&&saved[k]!==null)state[k]=saved[k];return}
  // v1 recorded lines:true without anyone choosing it, so everything but lines carries over. Lines start off.
  const old=JSON.parse(localStorage.getItem('dc.editorial.grid.v1:'+scope))||{};
  for(const k of SHARED)if(k in old)state[k]=old[k];
  state.lines=false;
 }catch{}
}
loadShared();
const history=[], docs=new Map();
const props={'font-size':['文字 px',8,160],'font-weight':['太さ',100,900],'letter-spacing':['字間 px',-5,15],
 'line-height':['行送り px',10,240],'padding-inline':['左右余白 px',0,160],'padding-block':['上下余白 px',0,160],
 'margin-block-start':['上余白 px',0,240],'gap':['間隔 px',0,120],'border-radius':['角丸 px',0,160],
 'color':['文字色'],'background-color':['背景色']};
function path(el){
 const parts=[];
 for(;el&&el.tagName!=='BODY';el=el.parentElement){
  if(el.id && !/\s/.test(el.id)){parts.unshift('#'+CSS.escape(el.id));break}
  if(el.dataset.editId){parts.unshift('[data-edit-id="'+CSS.escape(el.dataset.editId)+'"]');break}
  parts.unshift(el.localName+':nth-child('+(Array.prototype.indexOf.call(el.parentElement.children,el)+1)+')');
 }
 return parts.join(' > ');
}
function css(d,el){return d.defaultView.getComputedStyle(el)}
function styleFor(el){
 const id=docs.get(el.ownerDocument).id;
 return [id,path(el)];
}
function renderFields(){
 if(!selected?.isConnected){$('fields').hidden=true;return}
 $('fields').hidden=false;
 const cs=css(selected.ownerDocument,selected);
 for(const [name,[,min]] of Object.entries(props)){
  const input=$(name);
  if(min!=null) input.value=+(parseFloat(cs.getPropertyValue(name))||0).toFixed(2);
  else input.value='#'+(cs.getPropertyValue(name).match(/\d+/g)||[]).slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('');
 }
}
function change(fn){
 history.push(JSON.stringify(state));if(history.length>40)history.shift();
 fn();sync(true);schedule(); // only a person's change writes the shared grid; opening a page never does
}
const role=()=>dock?$('role')?.dataset.value:$('role').value;
if(dock&&snapping)put($('role'),'p');
function sync(write){
 for(const id of [...axes,'lines','alpha','leading','div',...(snapping?['snap']:[])]) put($(id),state[id]);
 if(snapping)put($('mode'),state.modes[role()]||'');
 $('undo').disabled=!history.length;
 try{localStorage.setItem(key,JSON.stringify(state));if(sharedKey&&write)localStorage.setItem(sharedKey,JSON.stringify(grid()))}catch{$('status').textContent='この画面だけに反映。保存には書き出しを使用'}
}
for(const [name,[title,min,max]] of Object.entries(props)){
 const label=document.createElement('label'),input=document.createElement('input');
 if(dock){label.className='ed-knob';const t=document.createElement('span');t.className='neu-label';t.textContent=title;label.append(t);input.className='neu-input';input.dataset.ed=name}else{label.textContent=title;input.id=name}input.type=min==null?'color':'number';
 if(min!=null)Object.assign(input,{min,max,step:'any'});
 label.append(input);$('fields').append(label);
 input.onchange=()=>{
  if(!selected?.isConnected||!input.value||!input.checkValidity())return;
  const [id,q]=styleFor(selected);
  change(()=>{((state.styles[id]??={})[q]??={})[name]=input.value+(min==null||name==='font-weight'?'':'px')});
 };
}
function pick(on){picking=on;$('pick').setAttribute('aria-pressed',String(on));if(dock)document.documentElement.style.cursor=on?'crosshair':'';else $('pick').textContent=on?'選択を中止':'部品を選ぶ'}
// The page panel opens and closes with its own button.
const opener=dock?.id&&document.querySelector('[aria-controls="'+CSS.escape(dock.id)+'"],[data-neu-panel="'+CSS.escape(dock.id)+'"]');
function reveal(open){if(!dock){$('panel').hidden=!open;return}const now=opener?.hasAttribute('aria-expanded')?opener.getAttribute('aria-expanded')==='true':!dock.hidden;if(now!==open)opener?.click();if(open)window.NeuTabs?.open(dock.querySelector('[data-editorial-slot=parts]').id)}
function attach(d,id){
 if(!d?.body||docs.has(d)||!d.defaultView)return;
 const style=d.createElement('style'),lines=d.createElement('div');
 lines.setAttribute('aria-hidden','true');lines.dataset.dcGuide='';lines.style.cssText='height:0;opacity:0;transition:none!important'; // never flash before the first layout
 d.head.append(style);d.body.append(lines);
 const info={id,style,lines};docs.set(d,info);
 d.addEventListener('click',e=>{
  if(picking&&dock&&(dock.contains(e.target)||opener?.contains(e.target))){if(e.isTrusted&&opener?.contains(e.target))pick(false);return}
  if(!picking||e.target.localName==='html'||e.composedPath().includes(host)||e.target===d.body||!d.body.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();selected=e.target;pick(false);
  $('status').textContent=selected.localName+' · '+selected.textContent.trim().slice(0,25);
  reveal(true);renderFields();
 },true);
 if(!snapping)return;
 const observer=new MutationObserver(records=>{
  // Only content replacement changes typography. Ignore counters, probes and live previews.
  const affected=n=>n.nodeType===1 && (n.matches('h1,h2,h3,h4,h5,h6,p,iframe')||n.querySelector('h1,h2,h3,h4,h5,h6,p,iframe'));
  if(!records.some(r=>r.target.closest?.('h1,h2,h3,h4,h5,h6,p')||[...r.addedNodes,...r.removedNodes].some(affected)))return;
  if(records.some(r=>r.type==="characterData"||r.target!==style&&!r.target.closest?.('dc-editorial')&&
    [...r.addedNodes,...r.removedNodes].some(n=>!n.hasAttribute?.('data-dc-probe')&&!n.hasAttribute?.('data-dc-guide'))))schedule();
 });
 observer.observe(d.body,{childList:true,subtree:true});
 info.observer=observer;
 let lastWidth=d.documentElement.clientWidth;
 const resize=new ResizeObserver(()=>{const w=d.documentElement.clientWidth;if(w!==lastWidth){lastWidth=w;schedule()}});
 resize.observe(d.documentElement);info.resize=resize;
 d.fonts?.ready.then(schedule);
 d.addEventListener('load',e=>{if(e.target.matches?.('iframe,img,link[rel=stylesheet]'))schedule()},true);
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(){
 raf=0;
 if(!snapping){for(const info of docs.values())guides(info);return}
 for(const [d,info] of docs){
  if(d!==document&&(!d.defaultView?.frameElement?.isConnected||d.defaultView.frameElement.contentDocument!==d)){info.observer.disconnect();info.resize.disconnect();docs.delete(d);continue}
  for(const f of d.querySelectorAll('iframe[srcdoc]:not([data-grid-ignore])')){
   try{attach(f.contentDocument,info.id+'/'+path(f))}catch{}
  }
  layout(d,info);
 }
}
function edits(d,id){
 const rules=[];
 for(const [selector,values] of Object.entries(state.styles[id]||{})){
  try{
   if(!selector||/[{}]/.test(selector))continue;
   const list=d.querySelectorAll(selector);
   const declarations=Object.entries(values).filter(([k,v])=>Object.hasOwn(props,k)&&/^(#[\da-f]{6}|-?[\d.]+(px)?|rgba?\([\d., ]+\))$/i.test(v)).map(([k,v])=>k+':'+v+'!important').join(';');
   if(list.length&&declarations)rules.push(selector+'{'+declarations+'}');
  }catch{}
 }
 return rules;
}
// Lines over a page whose positions are already fixed. CSS draws them; script only switches them on.
function guides({style,lines,id}){
 const rules=edits(document,id).join('\n');if(style.textContent!==rules)style.textContent=rules;
 const on=state.lines||state.columns||state.units;
 lines.hidden=!on;
 if(!on){lines.replaceChildren();lines.style.opacity=0;return}
 const cs=css(document,document.querySelector('main.lib-art')),zoom=parseFloat(cs.zoom)||1,line=parseFloat(cs.getPropertyValue('--B'));
 // Rows are counted from the top of the title or the body below the bar. The bar has its own height.
 const top=document.querySelector('body>.lib-hero,body>main.lib-art').getBoundingClientRect().top-document.body.getBoundingClientRect().top;
 const L=(state.autoLeading&&line?line:state.leading)*zoom,first=top+line*.75*zoom;
 if(state.autoLeading&&document.activeElement!==$('leading'))$('leading').value=line;
 lines.style.cssText='transition:none!important;position:absolute;inset:0;pointer-events:none;z-index:19;opacity:'+state.alpha/100;
 const rule=(color,h)=>'repeating-linear-gradient(to bottom,'+color+' 0 1px,transparent 1px '+h+'px)';
 lines.style.background=state.lines?rule('#2979ff',L)+' 0 '+first+'px,'+rule('#2979ff66',L/state.div)+' 0 '+first+'px':'none';
 lines.replaceChildren();
 if(!state.columns&&!state.units)return;
 const cols=document.createElement('div');cols.className='wrap g12';cols.style.cssText='height:100%;zoom:'+zoom;
 for(let i=0;i<Number(cs.getPropertyValue('--cols'));i++){
  const col=document.createElement('div');
  if(state.columns)col.style.boxShadow='inset 1px 0 #1464ff,inset -1px 0 #1464ff';
  if(state.units)col.style.background='rgba(41,121,255,.48)';
  cols.append(col);
 }
 lines.append(cols);
}
function layout(d,{style,lines,id}){
 const nativeSheet=!!d.querySelector('link[href$="/swiss-default.css"]') || d!==document;
 const stepFor=L=>L/state.div;
 const rules=edits(d,id);
 style.textContent=rules.join('\n');
 const sample=d.querySelector('main .prose p:not([data-swiss-role]),main .sheet p,main p:not([data-swiss-role])');
 const bodyLine=sample && parseFloat(css(d,sample).lineHeight);
 const L=state.autoLeading && bodyLine>=12 && bodyLine<=96 ? bodyLine : state.leading;
 const step=stepFor(L);
 if(d===document && state.autoLeading && (dock?document:ui).activeElement!==$('leading'))$('leading').value=L;
 lines.hidden=false;
 lines.style.cssText='transition:none!important;position:absolute;inset:0 0 auto;pointer-events:none;z-index:'+(dock?19:2147483000)+';height:0;opacity:'+(state.lines?state.alpha/100:0);
 const guides=new Map([[d.body,lines]]);
 for(const old of d.querySelectorAll('[data-dc-scroll-guide]'))old.remove();
 function guide(el){
  for(let root=el.parentElement;root&&root!==d.body;root=root.parentElement){
   const st=css(d,root);
   if(!/auto|scroll/.test(st.overflowY))continue;
   if(!guides.has(root)){
    const layer=lines.cloneNode(false);layer.dataset.dcScrollGuide='';
    if(st.position==='static')style.sheet?.insertRule(path(root)+'{position:relative}',style.sheet.cssRules.length);
    root.append(layer);guides.set(root,layer);
   }
   return guides.get(root);
  }
  return lines;
 }
 const items=[];
 for(const el of d.querySelectorAll('h1,h2,h3,h4,h5,h6,p')){
  if(!el.closest('main,article,[data-grid-content]') && !state.modes[el.localName])continue;
  const mode=state.modes[el.localName];
  if(!(mode?mode==='on':state.snap)||el.closest('nav,button,dialog,aside,form,[contenteditable],[data-grid-ignore]')||!el.offsetHeight)continue;
  const cs=css(d,el);
  if(cs.display!=='block'||!['static','relative'].includes(cs.position)||cs.writingMode!=='horizontal-tb')continue;
  const q=path(el),unit=el.localName==='p'&&!el.hasAttribute('data-swiss-role')?L:step;
  const natural=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.3;
  const requested=state.styles[id]?.[q]?.['line-height']?natural:el.localName==='p'?unit:natural;
  const height=Math.max(Math.ceil(parseFloat(cs.fontSize)/unit),Math.round(requested/unit),1)*unit;
  items.push({el,q,unit,pad:parseFloat(cs.paddingTop)||0});
  if(!state.autoLeading || (!nativeSheet && el.closest('main .prose,main.sheet,[data-grid-content]')))rules.push(q+'{line-height:'+height+'px!important}');
 }
 style.textContent=rules.join('\n');
 for(const {el,q,unit,pad} of items){
  const probe=d.createElement('span');probe.dataset.dcProbe='';
  probe.style.cssText='all:initial!important;display:inline-block!important;width:0!important;height:0!important;vertical-align:baseline!important';
  el.prepend(probe);
  let y;try{y=probe.getBoundingClientRect().top-guide(el).getBoundingClientRect().top}finally{probe.remove()}
  const delta=(((-y)%unit)+unit)%unit;
  if(delta>.5&&unit-delta>.5)style.sheet?.insertRule(q+'{padding-top:'+(pad+delta)+'px!important}',style.sheet.cssRules.length);
 }
 for(const [root,layer] of guides){
 layer.style.height=(root===d.body?Math.max(0,d.documentElement.scrollHeight-(layer.getBoundingClientRect().top+d.defaultView.scrollY)):root.scrollHeight)+'px';
  layer.style.background='linear-gradient(#37308e 1px,transparent 1px) 0 0/100% '+L+'px,linear-gradient(#37308e55 1px,transparent 1px) 0 0/100% '+step+'px';
 }
}

for(const id of [...axes,'leading','alpha','div',...(snapping?['snap']:[]),'lines']){
 const input=$(id);
 input.onchange=()=>{if(input.localName!=='fieldset'&&(!input.value||!input.checkValidity())){sync();return}
 change(()=>{if(id==='leading')state.autoLeading=false;state[id]=get(input)})};
}
$('alpha').oninput=()=>{for(const [d,{lines}] of docs)if(state.lines||state.columns||state.units)lines.style.opacity=$('alpha').value/100};
if(snapping)$('mode').onchange=()=>change(()=>state.modes[role()]=dock?$('mode').dataset.value:$('mode').value);
if(snapping)$('role').onchange=()=>sync();
function panel(open){if(dock){if(!open)pick(false);return}$('panel').hidden=!open;$('toggle').setAttribute('aria-expanded',String(open));if(!open)pick(false)}
if(!dock){$('toggle').onclick=()=>panel($('panel').hidden);$('close').onclick=()=>panel(false);$('toggle').addEventListener('click',()=>pick(false))}
$('pick').onclick=()=>{pick(!picking);if(picking)reveal(false)};
$('undo').onclick=()=>{if(history.length){state=JSON.parse(history.pop());sync(true);schedule();requestAnimationFrame(renderFields)}};
$('reset').onclick=()=>{change(()=>state=defaults());requestAnimationFrame(renderFields)};
if($('save'))$('save').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
 a.download='editorial-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
let samples=[],article;
function transfer(){
 try{
  const inner=frame.contentDocument?.getElementById('article-frame');
  const api=inner?.contentWindow?.ArticleEditor;
  if(!api?.ready)return false;
  article=inner.contentDocument;
  const box=document.createElement('div');
  samples.forEach(({el,tag},i)=>{
   const node=document.createElement(tag);node.textContent=el.textContent;node.id='dc-sample-'+i;box.append(node);
  });
  api.loadArticle({title:document.title,description:'選んだ画面の書式を編集',published:new Date().toISOString().slice(0,10),html:box.innerHTML,toc:[]});
  frame.contentDocument.getElementById('apply-article')?.click();
  $('apply').disabled=!samples.length;
  return true;
 }catch{return false}
}
if($('open'))$('open').onclick=()=>{
 samples=(selected?.isConnected?[selected]:[...document.querySelectorAll('main :is(h1,h2,h3,h4,h5,h6,p)')].filter(e=>e.offsetHeight)).map(el=>({el,tag:roles.includes(el.localName)?el.localName:'p'}));
 dialog.showModal();$('apply').disabled=true;
 if(frame.hasAttribute('src')&&transfer())return;
 frame.onload=()=>{let count=0;const id=setInterval(()=>{if(transfer()||++count>80||!dialog.open)clearInterval(id)},150)};
 frame.src=studioURL.href;
};
$('back').onclick=()=>dialog.close();
$('apply').onclick=()=>{
 const edits=[];
 samples.forEach(({el},i)=>{
  const src=article.getElementById('dc-sample-'+i);
  if(!src||!el.isConnected||!docs.has(el.ownerDocument))return;
  const cs=css(article,src),[id,q]=styleFor(el);
  edits.push([id,q,Object.fromEntries(['font-size','font-weight','letter-spacing','line-height','color'].map(k=>[k,cs.getPropertyValue(k)]))]);
 });
 if(edits.length)change(()=>{for(const [id,q,v] of edits)Object.assign((state.styles[id]??={})[q]??={},v)});
 dialog.close();$('status').textContent=edits.length+' 件の書式を反映';requestAnimationFrame(renderFields);
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open){panel(false);pick(false)}});
attach(document,'page');sync();schedule();
window.addEventListener('resize',()=>{if(snapping||state.lines||state.columns||state.units)schedule()});
// page-moves.js asks for the final positions before it animates the page in.
if(snapping)window.addEventListener('pn-settle',()=>draw());
// Pages kept by the browser, or open in another tab, follow the shared grid.
const follow=()=>{loadShared();sync();schedule()};
if(sharedKey){window.addEventListener('pageshow',e=>{if(e.persisted)follow()});window.addEventListener('storage',e=>{if(e.key===sharedKey)follow()})}
})();
