/* 見た目の調整のパネル */
(function(){'use strict';
const panel=document.getElementById('view'),b=document.getElementById('set');
b.addEventListener('click',()=>{panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden))});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){b.click();b.focus()}});
for(const s of document.querySelectorAll('[data-view]')){NeuKit.pick(s,SiteView.get(s.dataset.view));s.addEventListener('change',()=>SiteView.set(s.dataset.view,s.dataset.value))}
})();
