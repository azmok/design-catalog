// Design Catalog • local layout inspector. Never writes to a server.
(() => {
'use strict';
const script = document.currentScript;
if (!script || document.querySelector('dc-editorial')) return;
const studioURL = new URL('../../apps/editorial-studio/index.html', script.src);
const host = document.createElement('dc-editorial');
host.setAttribute('data-focus-hide','');document.body.append(host);
const ui = host.attachShadow({mode:'open'});
ui.innerHTML = `<style>
:host{all:initial;position:fixed;z-index:2147483600;bottom:max(16px,env(safe-area-inset-bottom));left:12px;color:#252531;font:14px/1.5 "Zen Kaku Gothic New",sans-serif}
*{box-sizing:border-box}button,input,select{font:inherit;color:inherit;min-height:36px;max-width:100%;border:0;border-radius:9px;padding:5px 9px;background:#f3f4f7;box-shadow:2px 3px 8px #1113;cursor:pointer}
button[aria-pressed=true],button:active{background:#e4e5ee;color:#37308e;box-shadow:inset 2px 2px 5px #1113}
section{position:absolute;bottom:48px;width:min(312px,calc(100vw - 24px));max-height:calc(100dvh - 92px);overflow:auto;background:#f3f4f7;padding:16px;border-radius:16px;box-shadow:4px 12px 35px #1113}
label,nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}input,select{width:52%;box-shadow:inset 1px 2px 5px #1112}input[type=checkbox]{width:22px;accent-color:#37308e}
output{display:block;overflow-wrap:anywhere}hr{border:0;border-top:1px solid #ccc}dialog{width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;background:#eee}iframe{width:100%;height:calc(100% - 56px);border:none}dialog nav{padding:0 12px;margin:0;height:56px}a{color:#37308e}
</style>
<button id="toggle" aria-expanded="false" aria-controls="panel">組版</button>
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
<button id="open">Editorial Studio を開く</button></section>
<dialog><nav><button id="back">戻る</button><button id="apply">記事の書式を反映</button><a target="_blank" rel="noopener">別窓</a></nav><iframe title="Editorial Studio"></iframe></dialog>`;
const $ = id => ui.getElementById(id), dialog = ui.querySelector('dialog'), frame = ui.querySelector('iframe');
ui.querySelector('a').href = studioURL.href;
const roles = ['p','h1','h2','h3','h4','h5','h6'];
for (const tag of roles) $('role').add(new Option(tag==='p'?'本文':tag.toUpperCase(),tag));
const defaults = () => ({lines:true,alpha:20,autoLeading:true,leading:28,div:4,snap:true,modes:{},styles:{}});
const key = 'dc.editorial.v1:'+location.pathname;
let state = defaults(), selected, picking=false, raf=0;
try { const saved=JSON.parse(localStorage.getItem(key)); if(saved?.styles && saved.modes) state={...state,...saved} } catch {}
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
  if(min!=null) input.value=parseFloat(cs.getPropertyValue(name))||0;
  else input.value='#'+(cs.getPropertyValue(name).match(/\d+/g)||[]).slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('');
 }
}
function change(fn){
 history.push(JSON.stringify(state));if(history.length>40)history.shift();
 fn();sync();schedule();
}
function sync(){
 for(const id of ['lines','alpha','leading','div','snap']) $(id)[typeof state[id]==='boolean'?'checked':'value']=state[id];
 $('mode').value=state.modes[$('role').value]||'';
 $('undo').disabled=!history.length;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{$('status').textContent='この画面だけに反映。保存には書き出しを使用'}
}
for(const [name,[title,min,max]] of Object.entries(props)){
 const label=document.createElement('label'),input=document.createElement('input');
 label.textContent=title;input.id=name;input.type=min==null?'color':'number';
 if(min!=null)Object.assign(input,{min,max,step:'any'});
 label.append(input);$('fields').append(label);
 input.onchange=()=>{
  if(!selected?.isConnected||!input.value||!input.checkValidity())return;
  const [id,q]=styleFor(selected);
  change(()=>{((state.styles[id]??={})[q]??={})[name]=input.value+(min==null||name==='font-weight'?'':'px')});
 };
}
function pick(on){picking=on;$('pick').setAttribute('aria-pressed',String(on));$('pick').textContent=on?'選択を中止':'部品を選ぶ'}
function attach(d,id){
 if(!d?.body||docs.has(d)||!d.defaultView)return;
 const style=d.createElement('style'),lines=d.createElement('div');
 lines.setAttribute('aria-hidden','true');lines.dataset.dcGuide='';
 d.head.append(style);d.body.append(lines);
 const info={id,style,lines};docs.set(d,info);
 d.addEventListener('click',e=>{
  if(!picking||e.target.localName==='html'||e.composedPath().includes(host)||e.target===d.body||!d.body.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();selected=e.target;pick(false);
  $('status').textContent=selected.localName+' · '+selected.textContent.trim().slice(0,25);
  $('panel').hidden=false;renderFields();
 },true);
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
 for(const [d,info] of docs){
  if(d!==document&&(!d.defaultView?.frameElement?.isConnected||d.defaultView.frameElement.contentDocument!==d)){info.observer.disconnect();info.resize.disconnect();docs.delete(d);continue}
  for(const f of d.querySelectorAll('iframe[srcdoc]:not([data-grid-ignore])')){
   try{attach(f.contentDocument,info.id+'/'+path(f))}catch{}
  }
  layout(d,info);
 }
}
function layout(d,{style,lines,id}){
 const nativeSheet=!!d.querySelector('link[href$="/swiss-default.css"]') || d!==document;
 const stepFor=L=>L/state.div;
 const rules=[];
 for(const [selector,values] of Object.entries(state.styles[id]||{})){
  try{
   if(!selector||/[{}]/.test(selector))continue;
   const list=d.querySelectorAll(selector);
   const declarations=Object.entries(values).filter(([k,v])=>Object.hasOwn(props,k)&&/^(#[\da-f]{6}|-?[\d.]+(px)?|rgba?\([\d., ]+\))$/i.test(v)).map(([k,v])=>k+':'+v+'!important').join(';');
   if(list.length&&declarations)rules.push(selector+'{'+declarations+'}');
  }catch{}
 }
 style.textContent=rules.join('\n');
 const sample=d.querySelector('main .prose p:not([data-swiss-role]),main .sheet p,main p:not([data-swiss-role])');
 const bodyLine=sample && parseFloat(css(d,sample).lineHeight);
 const L=state.autoLeading && bodyLine>=12 && bodyLine<=96 ? bodyLine : state.leading;
 const step=stepFor(L);
 if(d===document && state.autoLeading && ui.activeElement!==$('leading'))$('leading').value=L;
 lines.hidden=false;
 lines.style.cssText='position:absolute;inset:0 0 auto;pointer-events:none;z-index:2147483000;height:0;opacity:'+(state.lines?state.alpha/100:0);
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

for(const id of ['leading','alpha','div','snap','lines']){
 const input=$(id);
 input.onchange=()=>{if(!input.value||!input.checkValidity()){sync();return}
 change(()=>{if(id==='leading')state.autoLeading=false;state[id]=input.type==='checkbox'?input.checked:Number(input.value)})};
}
$('mode').onchange=()=>change(()=>state.modes[$('role').value]=$('mode').value);
$('role').onchange=sync;
function panel(open){$('panel').hidden=!open;$('toggle').setAttribute('aria-expanded',String(open));if(!open)pick(false)}
$('toggle').onclick=()=>panel($('panel').hidden);
$('close').onclick=()=>panel(false);
$('pick').onclick=()=>{pick(!picking);if(picking)$('panel').hidden=true};
$('toggle').addEventListener('click',()=>pick(false));
$('undo').onclick=()=>{if(history.length){state=JSON.parse(history.pop());sync();schedule();requestAnimationFrame(renderFields)}};
$('reset').onclick=()=>{change(()=>state=defaults());requestAnimationFrame(renderFields)};
$('save').onclick=()=>{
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
$('open').onclick=()=>{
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
window.addEventListener('resize',schedule);
})();
