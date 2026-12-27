/* このページの目次（クラやん claude-chat 2026-12-28）：<nav class="pn-toc"><i aria-hidden="true"></i><a href="#節の id">…</a></nav>。defer で読む。JS が無くても、目次のリンクとして使える */
(function(){'use strict';
const root=document.documentElement;
/* 目次：見出しが来たら、下線が移る。横に隠れている項目は、見える所まで送る */
const bar=document.querySelector('.pn-bar'),toc=document.querySelector('.pn-toc'),line=toc?.querySelector('i'),links=[...toc?.querySelectorAll('a')||[]],still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let last;
function mark(){const y=bar.getBoundingClientRect().bottom+innerHeight*.2,spot=a=>document.getElementById(a.hash.slice(1));
  let on=links.filter(a=>spot(a)?.getBoundingClientRect().top<=y).pop()||links[0];if(scrollY>8&&innerHeight+scrollY>=root.scrollHeight-4)on=links.at(-1);
  line.style.width=on.offsetWidth+'px';line.style.transform=`translateX(${on.offsetLeft}px)`;if(on===last)return;last=on;
  for(const a of links)a===on?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current');
  toc.scrollTo({left:on.offsetLeft-(toc.clientWidth-on.offsetWidth)/2,behavior:still()?'instant':'smooth'})}
if(links.length){addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);document.fonts?.ready.then(mark);mark()}
})();
