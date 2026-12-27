/* Design Library：見た目の設定を、最初の描画の前に当てる（クラやん claude-chat 2026-12-28・#018）。<head> で先に読む（defer にしない） */
(function(){'use strict';
const root=document.documentElement,own=root.dataset.palette;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return{}}};
/* 見た目の設定：配色（空＝段ごとの色）・文字の大きさ・動き */
const view={palette:'',size:'',motion:'',...read('library-view')};
function show(){if(view.palette)root.dataset.pick='';else delete root.dataset.pick;root.dataset.palette=view.palette||own;
  view.size?root.dataset.size=view.size:delete root.dataset.size;view.motion?root.dataset.motion=view.motion:delete root.dataset.motion}
show();
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
/* 動き：選んでいなければ、端末の設定どおり（減らす＝なし）。ふつう・ゆっくりを選べば、端末の設定より優先して動く */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
window.LibraryView={get:k=>k==='motion'?view.motion||(calm.matches?'off':'on'):view[k],set(k,v){view[k]=v;show();try{localStorage.setItem('library-view',JSON.stringify(view))}catch{}}};
/* 設定を変えたまま戻ってきたとき（ブラウザが前のページを取っておいたとき） */
addEventListener('pageshow',e=>{if(e.persisted){Object.assign(view,read('library-view'));show()}});
})();
