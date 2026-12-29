/* Design Library：見た目の設定を、最初の描画の前に当てる（クラやん claude-chat 2026-12-28・#018）。<head> で先に読む（defer にしない） */
(function(){'use strict';
const root=document.documentElement,own=root.dataset.palette;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return{}}};
/* 見た目の設定：配色（空＝段ごとの色）・文字の大きさ・動き */
const view={palette:'',size:'',motion:'',link:'',fill:'',alpha:'',blur:'',...read('library-view')};
function show(){if(view.palette)root.dataset.pick='';else delete root.dataset.pick;root.dataset.palette=view.palette||own;
  view.size?root.dataset.size=view.size:delete root.dataset.size;view.motion?root.dataset.motion=view.motion:delete root.dataset.motion;/^(pale|dark)$/.test(view.link)?root.dataset.link=view.link:delete root.dataset.link;
  /* 彫ったリンクの塗り・不透明度・光。空＝Neu Kit の既定のまま */
  const put=(k,v)=>v===''?root.style.removeProperty(k):root.style.setProperty(k,v),num=(v,max)=>v===''||!(+v>=0)?'':Math.min(+v,max);
  put('--rl-fill',/^#[\da-f]{6}$/i.test(view.fill)?view.fill:'');put('--rl-fill-a',num(view.alpha,100)===''?'':num(view.alpha,100)/100);const b=num(view.blur,24);put('--rl-blur',b?b+'px':'');root.toggleAttribute('data-link-light',!!b)}
show();
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
/* 動き：選んでいなければ「ふつう」。端末の「動きを減らす」設定に関係なく動く（あずま 2026-12-28） */
window.LibraryView={get:k=>k==='motion'?view.motion||'on':view[k],set(k,v){view[k]=v;show();try{localStorage.setItem('library-view',JSON.stringify(view))}catch{}}};
/* 設定を変えたまま戻ってきたとき（ブラウザが前のページを取っておいたとき） */
addEventListener('pageshow',e=>{if(e.persisted){Object.assign(view,read('library-view'));show()}});
})();
