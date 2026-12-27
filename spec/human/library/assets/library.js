/* Design Library のページの動き（クラやん claude-code 2026-12-27・#018）。動かなくても、見本と説明は全部読める */
(function(){'use strict';
const root=document.documentElement,theme=document.getElementById('theme');
/* 明るい・暗い。覚えた設定は library-nav.js が先に当てる */
const mq=matchMedia('(prefers-color-scheme:dark)'),dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
const frames=()=>[...document.querySelectorAll('iframe.native')];
function sync(){theme?.setAttribute('aria-pressed',String(dark()));for(const f of frames())fit(f)}
theme?.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('library-theme',root.dataset.theme)}catch{}sync()});
mq.addEventListener('change',sync);
/* 「ブラウザそのまま」の見本：明るさと高さを合わせる。中を読めない環境では、決めた高さのまま中で送る */
function fit(f){try{const d=f.contentDocument;if(!d||!d.body||!d.body.childElementCount)return;
  d.documentElement.style.colorScheme=dark()?'dark':'light';
  f.style.height=Math.max(+f.dataset.min||0,Math.ceil(d.documentElement.getBoundingClientRect().height)+2)+'px'}catch{}}
for(const f of frames()){f.addEventListener('load',()=>fit(f));fit(f)}
addEventListener('resize',()=>frames().forEach(fit));
/* 目次：見出しが来たら、下線が移る。横に隠れている項目は、見える所まで送る */
const bar=document.querySelector('.lib-bar'),toc=document.querySelector('.lib-toc'),line=toc?.querySelector('i'),links=[...toc?.querySelectorAll('a')||[]],still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let last;
function mark(){const y=bar.getBoundingClientRect().bottom+innerHeight*.2,spot=a=>document.getElementById(a.hash.slice(1));
  let on=links.filter(a=>spot(a)?.getBoundingClientRect().top<=y).pop()||links[0];if(scrollY>8&&innerHeight+scrollY>=root.scrollHeight-4)on=links.at(-1);
  line.style.width=on.offsetWidth+'px';line.style.transform=`translateX(${on.offsetLeft}px)`;if(on===last)return;last=on;
  for(const a of links)a===on?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current');
  toc.scrollTo({left:on.offsetLeft-(toc.clientWidth-on.offsetWidth)/2,behavior:still()?'instant':'smooth'})}
if(links.length){addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);document.fonts?.ready.then(mark);mark()}
/* 見た目の調整 */
const view=document.getElementById('view'),opener=document.getElementById('view-open');
opener?.addEventListener('click',()=>{view.hidden=!view.hidden;opener.setAttribute('aria-expanded',String(!view.hidden))});
view?.addEventListener('keydown',e=>{if(e.key==='Escape'){opener.click();opener.focus()}});
for(const set of document.querySelectorAll('[data-view]')){const k=set.dataset.view;NeuKit.pick(set,LibraryView.get(k)||'');set.addEventListener('change',()=>{LibraryView.set(k,set.dataset.value);mark()})}
sync();
})();
