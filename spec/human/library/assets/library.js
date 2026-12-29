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
if(tune){const el=n=>tune.querySelector(`[name="${n}"]`),fill=el('fill'),names=['alpha','shade','edge','blur'],unit={alpha:'%',shade:'%',edge:'%',blur:'px'};
  /* 触っていない値は、Neu Kit の既定を読んで見せる */
  const base=n=>n==='blur'?0:Math.round(parseFloat(getComputedStyle(root).getPropertyValue({alpha:'--rl-fill-a',shade:'--rl-shade',edge:'--rl-lip-a'}[n]))*(n==='shade'?1:100));
  /* 色を選んでいないときは、いまの底の色を見せる */
  const now=()=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=getComputedStyle(tune.querySelector('a')).color;c.fillRect(0,0,1,1);return '#'+[...c.getImageData(0,0,1,1).data].slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')};
  const show=()=>{fill.value=LibraryView.get('fill')||now();for(const n of names){const v=LibraryView.get(n);el(n).value=v===''?base(n):v;tune.querySelector(`[data-out=${n}]`).textContent=el(n).value+unit[n]}tune.querySelector('[data-mode]').textContent=LibraryView.mode()==='dark'?'ダークの値':'ライトの値'};
  tune.addEventListener('input',e=>{const n=e.target.name;if(!n)return;LibraryView.set(n,n==='blur'&&!+e.target.value?'':e.target.value);show()});
  tune.querySelector('[data-icon=reset]').addEventListener('click',()=>{for(const n of ['fill',...names])LibraryView.set(n,'');setTimeout(show,200)});
  /* いまの設定を JSON で写す。写せない環境では、選んだ状態で見せる */
  const box=tune.querySelector('textarea'),said=tune.querySelector('[data-said]');
  tune.querySelector('[data-icon=copy]').addEventListener('click',async()=>{const t=JSON.stringify(LibraryView.preset(),null,1);box.value=t;box.hidden=false;let ok=true;try{await navigator.clipboard.writeText(t)}catch{ok=false;box.focus();box.select()}
    said.textContent=ok?'JSON を写した':'下を写す';setTimeout(()=>said.textContent='',4000)});
  document.getElementById('view-open')?.addEventListener('click',show);theme?.addEventListener('click',()=>setTimeout(show,200));mq.addEventListener('change',()=>setTimeout(show,200));view.addEventListener('change',()=>setTimeout(show,200));show()}
sync();
})();
