/* Design Library のページの動き（クラやん claude-code 2026-12-27・#018）。動かなくても、見本と説明は全部読める */
(function(){'use strict';
const root=document.documentElement,theme=document.getElementById('theme');
/* 明るい・暗い。覚えた設定は library-nav.js が先に当てる */
const mq=matchMedia('(prefers-color-scheme:dark)'),dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
const frames=()=>[...document.querySelectorAll('iframe.native')];
function sync(){theme?.setAttribute('aria-pressed',String(dark()));for(const f of frames())fit(f)}
theme?.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('library-theme',root.dataset.theme)}catch{}LibraryView.show();sync()});
mq.addEventListener('change',sync);
/* 「ブラウザそのまま」の見本：明るさと高さを合わせる。中を読めない環境では、決めた高さのまま中で送る */
function fit(f){try{const d=f.contentDocument;if(!d||!d.body||!d.body.childElementCount)return;
  d.documentElement.style.colorScheme=dark()?'dark':'light';
  const h=Math.max(+f.dataset.min||0,Math.ceil(d.documentElement.getBoundingClientRect().height)+2)+'px';
  /* 高さが変わると、下の見出しが行の格子からずれる。並べ直してもらう */
  if(f.style.height!==h){f.style.height=h;window.swissTypeRefresh?.()}}catch{}}
for(const f of frames()){f.addEventListener('load',()=>fit(f));fit(f)}
addEventListener('resize',()=>frames().forEach(fit));
/* 調整パネル */
const view=document.getElementById('view'),opener=document.getElementById('view-open');
opener?.addEventListener('click',()=>{view.hidden=!view.hidden;opener.setAttribute('aria-expanded',String(!view.hidden))});
view?.addEventListener('keydown',e=>{if(e.key==='Escape'){opener.click();opener.focus()}});
for(const set of document.querySelectorAll('[data-view]')){const k=set.dataset.view;NeuKit.pick(set,LibraryView.get(k)||'');set.addEventListener('change',()=>{LibraryView.set(k,set.dataset.value);dispatchEvent(new Event('resize'))})}
/* 彫ったリンクの調整：塗りの色・不透明度・光の広がり。値を写して、既定にする値として渡せる */
const tune=document.querySelector('.lib-tune');
if(tune){const el=n=>tune.querySelector(`[name="${n}"]`),line=el('line'),names=['lineW','lineA','shade','edge','blur'],unit={lineW:'px',lineA:'%',shade:'%',edge:'%',blur:'px'};
  /* 触っていない値は、Neu Kit の既定を読んで見せる */
  const base=n=>n==='blur'?0:(v=>n==='lineW'?v:Math.round(v*(n==='shade'?1:100)))(parseFloat(getComputedStyle(root).getPropertyValue({lineW:'--rl-line-w',lineA:'--rl-line-a',shade:'--rl-shade',edge:'--rl-lip-a'}[n])));
  const show=()=>{line.value=LibraryView.get('line')||getComputedStyle(root).getPropertyValue('--rl-line').trim();for(const n of names){const v=LibraryView.get(n);el(n).value=v===''?base(n):v;tune.querySelector(`[data-out=${n}]`).textContent=(n==='lineW'?(+el(n).value).toFixed(2):el(n).value)+unit[n]}tune.querySelector('[data-mode]').textContent=LibraryView.mode()==='dark'?'ダークの値':'ライトの値'};
  tune.addEventListener('input',e=>{const n=e.target.name;if(!n)return;LibraryView.set(n,n==='blur'&&!+e.target.value?'':e.target.value);show()});
  tune.querySelector('[data-icon=reset]').addEventListener('click',()=>{for(const n of ['line',...names])LibraryView.set(n,'');setTimeout(show,200)});
  document.getElementById('view-open')?.addEventListener('click',show);theme?.addEventListener('click',()=>setTimeout(show,200));mq.addEventListener('change',()=>setTimeout(show,200));view.addEventListener('change',()=>setTimeout(show,200));show()}
/* 状態をまるごと JSON に（あずま 2026-12-30 15:12）。覚える設定を足したら、ここにも名前を足す */
const store=document.getElementById('vp-state'),home=new URL(window.PAGE_NAV?.root||'./',location.href).pathname;
if(store)StateJSON.attach(store,{type:'design-library-state',version:1,file:'design-library-state',root:home,list:PAGE_NAV.pages,
  keys:['library-view','library-theme','movable-panel:'+view.dataset.movable,'neu-tabs:library-view'],
  editorial:'library',
  now:()=>({...LibraryView.preset(),type:undefined,version:undefined,tab:document.querySelector('[data-neu-tabs] [aria-selected=true]')?.textContent}),
  adopt:d=>{const v=LibraryView.adopt(d);return v&&{type:'design-library-state',version:1,settings:{...StateJSON.make({keys:['library-theme'],editorial:'library'}).read().settings,'library-view':v}}},
  reveal(){if(view.hidden)opener.click();NeuTabs.open('vp-state')}});
sync();
})();
