/* 調整パネルの動かし方の案内（クラやん claude-chat 2026-12-28）。お客さん向けのページと、Design Library で使う。Neu Kit と movable-panel が要る。
   使い方：<aside data-movable data-guide>…</aside>。movable-panel のあとに読む。
   ・指で使う端末で、そのパネルを初めて開いたときに1回だけ、真ん中のカードで見せる。閉じたら、この端末ではもう出ない
   ・パネルの中身の最後の「動かし方」で、いつでも見直せる。AdjustGuide.show() でも出せる
   ・端末が「動きを減らす」でも動く。動きが説明そのものだから（あずま 2026-12-06）。画面の設定で「なし」（data-motion="off"）を選んだときだけ止まる */
(function(root){'use strict';
const KEY='adjust-guide',doc=document;let box=null,live=false;
const seen=()=>{if(live)return true;try{return localStorage.getItem(KEY)==='1'}catch{return false}},done=()=>{live=true;try{localStorage.setItem(KEY,'1')}catch{}};
/* 指の絵：Noe Shiftica の shared/GuidePanel.tsx の GuideHand と同じ形 */
const hand=n=>`<span class="ag-f ag-f${n}"><i></i><svg viewBox="0 0 48 58"><defs><linearGradient id="ag-ink${n}" x1="1" x2="0" y2="1"><stop stop-color="#858998"/><stop offset="1" stop-color="#292d39"/></linearGradient></defs><path fill="url(#ag-ink${n})" d="M13 30V6a4 4 0 0 1 8 0v16h1.6v-3a3.8 3.8 0 0 1 7.6 0v5h1.5v-3a3.6 3.6 0 0 1 7.2 0v6h1.4v-2a3.3 3.3 0 0 1 6.6 0v12c0 6-5 11-5 16q0 3-3 3H22q-3 0-4-3c-2-6-9-12-16-23-2-4 2-8 6-5Z"/></svg></span>`;
function show(){if(box)return;const back=doc.activeElement;box=doc.createElement('dialog');box.className='ui ag';box.setAttribute('aria-labelledby','ag-title');
  box.innerHTML='<div class="ag-art" aria-hidden="true"><span class="ag-page"><i></i><i></i><i></i><i></i><i></i><span class="ag-panel"><i></i><i></i><i></i><b></b><b></b><b></b><b></b></span>'+hand(1)+hand(2)+'</span></div><h2 id="ag-title">パネルは動かせます</h2><ul><li>上の帯をつかんで動かす</li><li>角を引いて大きさを変える</li></ul><button type="button" class="neu-btn primary ag-ok" autofocus>はじめる</button>';
  const close=()=>{done();box?.close()};
  box.querySelector('.ag-ok').addEventListener('click',close);
  /* カードの外を押しても閉じる */
  box.addEventListener('click',e=>{if(e.target!==box)return;const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
  box.addEventListener('close',()=>{done();box.remove();box=null;back?.focus?.({preventScroll:true})});
  doc.body.append(box);box.showModal()}
function attach(p){if(p.dataset.guide==='on')return;p.dataset.guide='on';
  const b=doc.createElement('button');b.type='button';b.className='ag-again';b.textContent='動かし方';b.addEventListener('click',show);(p.querySelector('.mp-body')||p).append(b);
  /* 隠れていたパネルが見えたら（大きさが 0 でなくなったら）「開いた」とみなす */
  new ResizeObserver((_,o)=>{if(!p.getClientRects().length)return;if(seen()){o.disconnect();return}if(matchMedia('(pointer:coarse)').matches){o.disconnect();show()}}).observe(p)}
const boot=()=>doc.querySelectorAll('[data-guide]').forEach(attach);
root.AdjustGuide={show,attach};
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
