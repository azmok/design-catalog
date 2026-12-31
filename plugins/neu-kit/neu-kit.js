/* Neu Kit — 操作の絵と、パネルの開閉（クラやん 2026-12-27）。
   1. 絵：同じ操作には、どの画面でも同じ絵を使う（UI02・UI11）。
   使い方：<button class="neu-btn" data-icon="close" aria-label="閉じる"></button>
   aria-label は必ず書く（無いと絵を入れない）。マウス用の title は aria-label から付ける。
   2. パネル：<button class="neu-btn" data-icon="settings" data-neu-panel="パネルの id" aria-label="設定"></button>
   広い画面では最初から開き、狭い画面では閉じておいて、下から出す（Editorial Studio と同じ）。Esc で閉じる。
   3. 1つだけ選ぶ：<fieldset class="neu-opts"> の中の button[value]。押すと1つだけ aria-pressed="true" になり、fieldset に change が飛ぶ。
      今の値は fieldset.dataset.value、変えるのは NeuKit.pick(fieldset, 値)。 */
(function(root){'use strict';
/* いまキーボードで動かしているか。Tab で立て、指・マウスで押したら消す。parts.css が、外枠の線を出すかどうかに使う */
if(typeof document!=='undefined'){const h=document.documentElement;
 addEventListener('keydown',e=>{if(e.key==='Tab')h.setAttribute('data-keys','')},true);
 for(const k of ['pointerdown','mousedown','touchstart'])addEventListener(k,()=>h.removeAttribute('data-keys'),{capture:true,passive:true})}
const P={
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 expand:'<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
 shrink:'<path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',
 redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
 reset:'<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>',
 reload:'<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M19 3v4.5h-4.5M5 21v-4.5h4.5"/>',
 dark:'<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/>',
 language:'<path d="M3 6h10M8 3.5V6M11 6c-.8 3.6-3.4 6.2-7 7.8M5.2 8.8c1.2 2.2 3 3.8 5.4 4.8"/><path d="M12.5 20.5l4-9.5 4 9.5M13.9 17.3h5.2"/>',
 settings:'<path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h9M19 18h1"/><circle cx="15" cy="6" r="2.4"/><circle cx="9" cy="12" r="2.4"/><circle cx="16" cy="18" r="2.4"/>',
 panel:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M14.5 4v16"/>',
 search:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
 copy:'<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
 download:'<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
 upload:'<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
 edit:'<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 play:'<path d="M8 5l11 7-11 7z"/>',
 pause:'<path d="M8.5 5v14M15.5 5v14"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 forward:'<path d="M9 5l7 7-7 7"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 014.8.9c0 1.7-2.4 2-2.4 3.6M12 17.2v.1"/>'
};
const svg=n=>P[n]?'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+P[n]+'</svg>':'';
/* data-icon の部品に絵を入れる。文字のある部品では、文字の前に置く */
function mount(scope){for(const e of (scope||document).querySelectorAll('[data-icon]')){
  const n=e.dataset.icon,label=e.getAttribute('aria-label'),text=e.textContent.trim();
  if(!P[n]||!(label||text)){console.warn('NeuKit: 絵か名前（aria-label）が無い',n,e);continue}
  e.querySelector(':scope>svg')?.remove();e.insertAdjacentHTML('afterbegin',svg(n));if(label)e.title=label}}
function panel(b){const p=document.getElementById(b.dataset.neuPanel),work=p&&p.closest('.neu-work'),wide=matchMedia('(min-width:821px)');if(!p)return;
  const set=on=>{p.hidden=!on;b.setAttribute('aria-expanded',String(on));work&&work.toggleAttribute('data-panel-closed',!on)};
  b.setAttribute('aria-controls',p.id);set(wide.matches);wide.addEventListener('change',e=>set(e.matches));
  b.addEventListener('click',()=>set(p.hidden));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden&&!wide.matches&&!document.querySelector('dialog[open]')){set(false);b.focus()}})}
/* 1つだけ選ぶ組 */
function pick(set,v,tell){for(const b of set.querySelectorAll('button[value]'))b.setAttribute('aria-pressed',String(b.value===String(v)));set.dataset.value=v;if(tell)set.dispatchEvent(new Event('change',{bubbles:true}))}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest?.('.neu-opts button[value]');if(b)pick(b.closest('.neu-opts'),b.value,true)});
const boot=()=>{mount();for(const s of document.querySelectorAll('.neu-opts'))s.dataset.value??=s.querySelector('[aria-pressed=true]')?.value??'';document.querySelectorAll('[data-neu-panel]').forEach(panel)};
root.NeuKit={names:Object.keys(P),svg,mount,pick};
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()}
if(typeof module==='object'&&module.exports)module.exports=root.NeuKit;
})(typeof window!=='undefined'?window:globalThis);
