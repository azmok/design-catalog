/* Design Library：見た目の設定を、最初の描画の前に当てる（クラやん claude-chat 2026-12-28・#018）。<head> で先に読む（defer にしない） */
(function(){'use strict';
const root=document.documentElement,own=root.dataset.palette;
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return{}}};
/* 見た目の設定：配色（空＝段ごとの色）・文字の大きさ・動き */
const view={palette:'',size:'',motion:'',link:'',...read('library-view')};
/* 彫ったリンクの枠・影・光は、ライトとダークで別々に持つ（あずま 2026-12-29 23:37）。空＝Neu Kit の既定のまま */
const TUNE=['line','lineA','lineW','shade','edge','blur'],mq=matchMedia('(prefers-color-scheme:dark)');
const mode=()=>root.dataset.theme==='dark'||(!root.dataset.theme&&mq.matches)?'dark':'light';
/* 前の版の「塗りの色」は、枠の色として引き継ぐ。塗りの不透明度は、枠と意味が違うので引き継がない（あずま 2026-12-30） */
function fix(){view.tune=Object.fromEntries(['light','dark'].map(m=>[m,Object.fromEntries(TUNE.map(k=>[k,view.tune?.[m]?.[k]??(k==='line'?view.tune?.[m]?.fill??view.fill:null)??'']))]));for(const k of ['fill','alpha','shade','edge','blur'])delete view[k]}
fix();
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
function show(){if(view.palette)root.dataset.pick='';else delete root.dataset.pick;root.dataset.palette=view.palette||own;
  view.size?root.dataset.size=view.size:delete root.dataset.size;view.motion?root.dataset.motion=view.motion:delete root.dataset.motion;/^(pale|dark)$/.test(view.link)?root.dataset.link=view.link:delete root.dataset.link;
  const now=view.tune[mode()],put=(k,v)=>v===''?root.style.removeProperty(k):root.style.setProperty(k,v),num=(v,max)=>v===''||!(+v>=0)?'':Math.min(+v,max);
  put('--rl-line',/^#[\da-f]{6}$/i.test(now.line)?now.line:'');put('--rl-line-a',num(now.lineA,100)===''?'':num(now.lineA,100)/100);put('--rl-line-w',num(now.lineW,1)===''?'':num(now.lineW,1)+'px');put('--rl-lip-a',num(now.edge,100)===''?'':num(now.edge,100)/100);put('--rl-shade',num(now.shade,100)===''?'':num(now.shade,100)+'%');const b=num(now.blur,24);put('--rl-blur',b?b+'px':'');root.toggleAttribute('data-link-light',!!b)}
show();mq.addEventListener('change',show);
/* 動き：選んでいなければ「ふつう」。端末の「動きを減らす」設定に関係なく動く（あずま 2026-12-28） */
const save=()=>{show();try{localStorage.setItem('library-view',JSON.stringify(view))}catch{}};
window.LibraryView={mode,show,get:k=>TUNE.includes(k)?view.tune[mode()][k]:k==='motion'?view.motion||'on':view[k],
  set(k,v){if(TUNE.includes(k))view.tune[mode()][k]=v;else view[k]=v;save()},
  /* 前の形の JSON（リンクのタブの「JSON」で写した物）を、今の覚え方に直す */
  adopt(d){if(d.type!=='design-library-preset'||!d.link)return null;const t=v=>v==null?'':String(v),one=(o={})=>({line:t(o?.color??o?.fill),lineA:d.version>1?t(o?.opacity):'',lineW:t(o?.width),shade:t(o?.shade),edge:t(o?.edge),blur:t(o?.blur)});
    return{palette:t(d.palette),size:t(d.size),motion:t(d.motion),link:t(d.link.strength),tune:{light:one(d.link.light),dark:one(d.link.dark)}}},
  /* いまの設定を、読んで分かる形にする。null＝既定のまま */
  preset(){const n=v=>v===''||v==null?null:+v,s=v=>v||null;return{type:'design-library-preset',version:2,palette:s(view.palette),size:s(view.size),motion:s(view.motion),theme:mode(),
    link:{strength:s(view.link),...Object.fromEntries(['light','dark'].map(m=>[m,{color:s(view.tune[m].line),opacity:n(view.tune[m].lineA),width:n(view.tune[m].lineW),shade:n(view.tune[m].shade),edge:n(view.tune[m].edge),blur:n(view.tune[m].blur)}]))}}}};
/* 設定を変えたまま戻ってきたとき（ブラウザが前のページを取っておいたとき） */
addEventListener('pageshow',e=>{if(e.persisted){delete view.tune;Object.assign(view,read('library-view'));fix();show()}});
})();
