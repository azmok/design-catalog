/* 柔らかい版の、選ぶ組のつまみ（クラやん claude-code 2026-12-28・ai-brains #018）。aria-pressed を見て、つまみの場所と大きさを決めるだけ。
   選ぶ・覚える・値を変えるのは neu-kit.js のまま。このファイルが無くても、選んだ物はその場で浮いて見える */
(function(){'use strict';
const root=document.documentElement;if(root.dataset.neu!=='soft')return;
/* 選び直したときだけ滑らせる。字の読み込みや画面の幅で大きさが変わったときは、すぐ合わせる（ずれて見える間を作らない） */
const chosen=new WeakMap;
function place(s,resized){const b=s.querySelector(':scope>.neu-btn[aria-pressed=true]');if(!b||!b.offsetWidth){delete s.dataset.thumb;return}
  const last=chosen.get(s),now=performance.now();if(last?.b!==b)chosen.set(s,{b,at:now});else if(resized&&now-last.at>400&&s.dataset.thumb==='on')delete s.dataset.thumb;
  for(const [k,v] of [['--tx',b.offsetLeft],['--ty',b.offsetTop],['--tw',b.offsetWidth],['--th',b.offsetHeight]])s.style.setProperty(k,v+'px');
  /* 最初の1回は、動かさずに置く */
  if(s.dataset.thumb===undefined){s.dataset.thumb='';requestAnimationFrame(()=>requestAnimationFrame(()=>{if(s.dataset.thumb==='')s.dataset.thumb='on'}))}}
const size=new ResizeObserver(list=>{for(const s of new Set(list.map(x=>x.target.closest('.neu-opts'))))if(s)place(s,true)}),known=new WeakSet;
function watch(scope){for(const s of scope.querySelectorAll('.neu-opts'))if(!known.has(s)){known.add(s);size.observe(s);for(const b of s.children)size.observe(b);place(s)}}
const boot=()=>{watch(document);new MutationObserver(list=>{for(const m of list){if(m.type==='attributes'){const s=m.target.closest('.neu-opts');if(s)place(s)}else for(const n of m.addedNodes)if(n.nodeType===1){watch(n.parentElement||n);const s=n.closest('.neu-opts');if(s){size.observe(n);place(s)}}}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
