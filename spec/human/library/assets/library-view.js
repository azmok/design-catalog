/* Design Library：見た目の設定を、最初の描画の前に当てる（クラやん claude-chat 2026-12-28・#018）。<head> で先に読む（defer にしない） */
(function(){'use strict';
const root=document.documentElement,own=root.dataset.palette;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return{}}};
/* 見た目の設定：配色（空＝段ごとの色）・文字の大きさ・動き */
const view={palette:'',size:'',motion:'',link:'',...read('library-view')};
/* 彫ったリンクの塗り・不透明度・光は、ライトとダークで別々に持つ（あずま 2026-12-29 23:37）。空＝Neu Kit の既定のまま */
const TUNE=['fill','alpha','shade','edge','blur'],mq=matchMedia('(prefers-color-scheme:dark)');
const mode=()=>root.dataset.theme==='dark'||(!root.dataset.theme&&mq.matches)?'dark':'light';
/* 前の版は1組だけだった。同じ値を両方に入れて引き継ぐ */
function fix(){view.tune=Object.fromEntries(['light','dark'].map(m=>[m,Object.fromEntries(TUNE.map(k=>[k,view.tune?.[m]?.[k]??view[k]??'']))]));for(const k of TUNE)delete view[k]}
fix();
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
function show(){if(view.palette)root.dataset.pick='';else delete root.dataset.pick;root.dataset.palette=view.palette||own;
  view.size?root.dataset.size=view.size:delete root.dataset.size;view.motion?root.dataset.motion=view.motion:delete root.dataset.motion;/^(pale|dark)$/.test(view.link)?root.dataset.link=view.link:delete root.dataset.link;
  const now=view.tune[mode()],put=(k,v)=>v===''?root.style.removeProperty(k):root.style.setProperty(k,v),num=(v,max)=>v===''||!(+v>=0)?'':Math.min(+v,max);
  put('--rl-fill',/^#[\da-f]{6}$/i.test(now.fill)?now.fill:'');put('--rl-fill-a',num(now.alpha,100)===''?'':num(now.alpha,100)/100);put('--rl-lip-a',num(now.edge,100)===''?'':num(now.edge,100)/100);put('--rl-shade',num(now.shade,100)===''?'':num(now.shade,100)+'%');const b=num(now.blur,24);put('--rl-blur',b?b+'px':'');root.toggleAttribute('data-link-light',!!b)}
show();mq.addEventListener('change',show);
/* 動き：選んでいなければ「ふつう」。端末の「動きを減らす」設定に関係なく動く（あずま 2026-12-28） */
const save=()=>{show();try{localStorage.setItem('library-view',JSON.stringify(view))}catch{}};
window.LibraryView={mode,show,get:k=>TUNE.includes(k)?view.tune[mode()][k]:k==='motion'?view.motion||'on':view[k],
  set(k,v){if(TUNE.includes(k))view.tune[mode()][k]=v;else view[k]=v;save()},
  /* いまの設定を、そのまま渡せる形にする。null＝既定のまま */
  preset(){const n=v=>v===''||v==null?null:+v,s=v=>v||null;return{type:'design-library-preset',version:1,palette:s(view.palette),size:s(view.size),motion:s(view.motion),theme:mode(),
    link:{strength:s(view.link),...Object.fromEntries(['light','dark'].map(m=>[m,{fill:s(view.tune[m].fill),opacity:n(view.tune[m].alpha),shade:n(view.tune[m].shade),edge:n(view.tune[m].edge),blur:n(view.tune[m].blur)}]))}}}};
/* 設定を変えたまま戻ってきたとき（ブラウザが前のページを取っておいたとき） */
addEventListener('pageshow',e=>{if(e.persisted){delete view.tune;Object.assign(view,read('library-view'));fix();show()}});
})();
