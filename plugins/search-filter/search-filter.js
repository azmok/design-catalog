/* 検索と絞り込み（クラやん claude-code 2026-12-27・#018）。並んだ項目を、言葉と選択欄で絞る。見た目は Neu Kit の部品をそのまま使う。
   印：data-search-filter（全体）／data-sf-query（言葉）・data-sf-filter="名前"（選択欄。値が空なら全部）・data-sf-clear・data-sf-reset・data-sf-count（件数）
       data-sf-item（項目。data-名前="値"。値は空白区切りで複数可。data-sf-text で探す文字を足せる）・data-sf-group（中が空なら隠す）・data-sf-empty（合う物が無いとき）
   JS が動かないときは、全部の項目がそのまま見える。 */
(function(root){'use strict';
const norm=s=>String(s||'').normalize('NFKC').toLowerCase();
/* 空白で区切った言葉を全部含むか */
const hit=(text,query)=>norm(query).split(/\s+/).filter(Boolean).every(w=>text.includes(w));
function setup(box){
  const $=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)];
  const q=$('[data-sf-query]'),filters=$$('[data-sf-filter]'),clear=$('[data-sf-clear]'),reset=$('[data-sf-reset]'),count=$('[data-sf-count]'),empty=$('[data-sf-empty]');
  const items=$$('[data-sf-item]').map(el=>({el,text:norm(el.textContent+' '+(el.dataset.sfText||''))})),groups=$$('[data-sf-group]');
  if(!q||!items.length)return;
  function apply(){
    let n=0;
    for(const it of items){
      const on=hit(it.text,q.value)&&filters.every(f=>!f.value||(it.el.getAttribute('data-'+f.dataset.sfFilter)||'').split(' ').includes(f.value));
      it.el.hidden=!on;n+=on}
    for(const g of groups)g.hidden=!g.querySelector('[data-sf-item]:not([hidden])');
    if(count)count.textContent=n+' / '+items.length+' 件';
    if(empty)empty.hidden=n>0;
    if(clear)clear.disabled=!q.value;
    if(reset)reset.disabled=!q.value&&filters.every(f=>!f.value);
  }
  q.addEventListener('input',apply);
  q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value&&!e.isComposing){e.preventDefault();q.value='';apply()}});
  for(const f of filters)f.addEventListener('change',apply);
  clear?.addEventListener('click',()=>{q.value='';apply();q.focus()});
  reset?.addEventListener('click',()=>{q.value='';for(const f of filters)f.value='';apply();q.focus()});
  addEventListener('pageshow',apply); /* 戻ってきたとき、ブラウザが戻した文字に合わせる */
  apply();
}
const boot=()=>document.querySelectorAll('[data-search-filter]').forEach(setup);
root.SearchFilter={setup,hit:(text,query)=>hit(norm(text),query)};
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()}
if(typeof module==='object'&&module.exports)module.exports=root.SearchFilter;
})(typeof window!=='undefined'?window:globalThis);
