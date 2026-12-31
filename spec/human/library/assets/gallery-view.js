/* Design Gallery：覚えた設定を、最初の描画の前に読んで当てる（クラやん claude-code 2026-12-31・DC#022）。<head> で先に読む（defer にしない） */
(function(){'use strict';
const KEY='design-gallery',VERSION=1,root=document.documentElement,dark=matchMedia('(prefers-color-scheme:dark)'),small=matchMedia('(max-width:700px)'),wide=matchMedia('(min-width:1101px)'),roomy=matchMedia('(min-width:901px)');
const START={view:'sections',cat:'',style:'',coll:'',proj:'',fav:'',q:'',level:3,look:'',gaps:'',link:'',theme:'',pal:'',nav:'',pinch:'',over:{},favC:[],favV:[],at:null};
const text=(v,re)=>typeof v==='string'&&re.test(v)?v:null,ID=/^[a-z0-9-]{0,40}$/,REF=/^[a-z0-9-]+\/[a-z]+\/[\w-]+$/;
/* 読んだ物が壊れていても、知らない名前が入っていても、分かる所だけ使う */
function clean(d){const s={...START,over:{},favC:[],favV:[]};if(!d||typeof d!=='object'||d.version>VERSION)return s;
  const one=(k,list)=>{if(list.includes(d[k]))s[k]=d[k]};
  one('view',['sections','categories','all']);one('level',[1,2,3,4,5]);one('gaps',['','hide']);one('link',['','on']);one('theme',['','light','dark']);one('nav',['','side','tabs','float']);one('pinch',['','off']);one('fav',['','1']);
  for(const k of ['cat','style','coll','proj','look','pal'])s[k]=text(d[k],ID)??'';
  if(typeof d.q==='string')s.q=d.q.slice(0,80);
  if(d.over&&typeof d.over==='object')for(const [k,v] of Object.entries(d.over))if(ID.test(k)&&text(v,ID))s.over[k]=v;
  if(Array.isArray(d.favC))s.favC=[...new Set(d.favC.filter(v=>text(v,ID)))];if(Array.isArray(d.favV))s.favV=[...new Set(d.favV.filter(v=>text(v,REF)))];
  if(d.at&&text(d.at.id,ID)&&isFinite(d.at.f)&&isFinite(d.at.y))s.at={id:d.at.id,f:+d.at.f,y:+d.at.y};
  return s}
let raw=null,ok=true;try{raw=localStorage.getItem(KEY)}catch{ok=false}
let state;try{state=clean(JSON.parse(raw||'null'))}catch{state=clean(null)}
/* quiet＝人が押したのではない保存（見ていた場所）。ほかの所（JSON の読み込み・別の窓）が書き換えていたら、上書きしない */
function save(quiet){try{if(quiet&&localStorage.getItem(KEY)!==raw)return;raw=JSON.stringify({version:VERSION,...state});localStorage.setItem(KEY,raw);ok=true}catch{ok=false}}
/* 目次の置き方：自動なら幅で決める。横の列は 901px から */
const nav=()=>{const n=state.nav||(wide.matches?'side':small.matches?'float':'tabs');return n==='side'&&!roomy.matches?'tabs':n};
/* 見本の明るさと配色。「画面に合わせる」の間も、選んだ値は消さない */
function show(){const shell=root.dataset.theme||(dark.matches?'dark':'light'),linked=state.link==='on';
  root.dataset.nav=nav();root.dataset.level=state.level;
  root.dataset.exTheme=linked?shell:state.theme||(dark.matches?'dark':'light');root.dataset.exPalette=linked?root.dataset.palette:state.pal||'riso-federal';
  root.toggleAttribute('data-pinch',state.pinch!=='off')}
show();
for(const m of [dark,small,wide,roomy])m.addEventListener('change',show);
new MutationObserver(show).observe(root,{attributeFilter:['data-theme','data-palette']});
window.GalleryState={START,get now(){return state},get kept(){return ok},show,save,set(patch){Object.assign(state,patch);show();save()},reset(){state=clean(null);show();save()}};
})();
