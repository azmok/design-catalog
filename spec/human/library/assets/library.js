/* Design Library のページの動き（クラやん claude-code 2026-12-27・#018）。動かなくても、見本と説明は全部読める */
(function(){'use strict';
const root=document.documentElement,theme=document.getElementById('theme');
/* 明るい・暗い。覚えられない環境では、端末の設定に合わせる */
try{const t=localStorage.getItem('library-theme');if(t==='dark'||t==='light')root.dataset.theme=t}catch{}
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
/* 目次：いま読んでいる所 */
const links=[...document.querySelectorAll('.rail .toc a[href^="#"]')];
function mark(){const on=links.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=innerHeight*.3).pop();
  for(const a of links){a.classList.toggle('on',a===on);if(a===on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
if(links.length){addEventListener('scroll',mark,{passive:true});mark()}
sync();
})();
