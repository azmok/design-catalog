/* 調整パネル */
(function(){'use strict';
const panel=document.getElementById('view'),b=document.getElementById('set');
b.addEventListener('click',()=>{panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden))});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){b.click();b.focus()}});
for(const s of document.querySelectorAll('[data-view]')){NeuKit.pick(s,SiteView.get(s.dataset.view));s.addEventListener('change',()=>SiteView.set(s.dataset.view,s.dataset.value))}
/* 状態は端末に自動で残し、JSON で書き出す・読み込む。写したら「site-view」を全部このサイトの名前に替える。覚える設定を足したら keys にも足す（あずま 2026-12-30） */
StateJSON.attach(document.getElementById('sp-state'),{type:'site-state',version:1,file:'site-state',root:new URL(PAGE_NAV.root,location.href).pathname,list:PAGE_NAV.pages,keys:['site-view','movable-panel:site-view','neu-tabs:site-view'],editorial:'site-view',
  now:()=>({palette:SiteView.get('palette'),theme:SiteView.get('theme')||'端末'}),reveal(){if(panel.hidden)b.click();NeuTabs.open('sp-state')}});
})();
