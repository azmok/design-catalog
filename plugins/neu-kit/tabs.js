/* Neu Kit — パネルの中のタブ（クラやん claude-chat 2026-12-30）。設定の種類が多いパネルを、1つの箱のまま分ける。
   使い方：<div class="neu-row neu-tabs" role="tablist" aria-label="設定の種類" data-neu-tabs="覚える名前">
     <button type="button" class="neu-btn" role="tab" id="t-a" aria-controls="p-a" aria-selected="true">見た目</button> …</div>
   <div role="tabpanel" id="p-a" aria-labelledby="t-a">…</div>
   ・押す、左右の矢印、Home・End で切り替わる。最後に見ていたタブを、この端末に覚える
   ・ほかの部品から開くときは NeuTabs.open('p-a') */
(function(root){'use strict';
const tabs=l=>[...l.querySelectorAll('[role=tab]')],pane=t=>document.getElementById(t.getAttribute('aria-controls'));
function choose(l,t,focus){for(const x of tabs(l)){const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;const p=pane(x);if(p)p.hidden=!on}
  if(focus)t.focus();const box=l.closest('.mp-body');if(box)box.scrollTop=0;
  if(l.dataset.neuTabs)try{localStorage.setItem('neu-tabs:'+l.dataset.neuTabs,t.id)}catch{}
  dispatchEvent(new Event('resize'))} /* 隠れていた部品（選ぶ組のつまみなど）が、大きさを測り直せるように */
function attach(l){let id='';try{id=localStorage.getItem('neu-tabs:'+l.dataset.neuTabs)||''}catch{}
  const all=tabs(l);choose(l,all.find(t=>t.id===id)||all.find(t=>t.getAttribute('aria-selected')==='true')||all[0]);
  l.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(t)choose(l,t)});
  l.addEventListener('keydown',e=>{const a=tabs(l),i=a.indexOf(e.target),to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:a.length-1}[e.key];if(i<0||to===undefined)return;e.preventDefault();choose(l,a[(to+a.length)%a.length],true)})}
root.NeuTabs={attach,open(id){const t=document.querySelector('[data-neu-tabs] [aria-controls="'+CSS.escape(id)+'"]');if(t)choose(t.closest('[role=tablist]'),t)}};
const boot=()=>document.querySelectorAll('[data-neu-tabs]').forEach(attach);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
