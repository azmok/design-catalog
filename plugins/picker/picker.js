/* 選ぶ（クラやん claude-chat 2026-12-28）：<select data-picker> を、数に合った形に変える（あずま 2026-12-27：端末の選択欄は使わない）。
   ・7つまで＝タブの組（Neu Kit の .neu-opts）。8つ以上＝検索つきの一覧。中身が増減したら、形も自動で変わる
   ・元の select は隠して残す。値・フォームの送信・change はそのまま使える。JS が動かないときは select のまま使える
   ・値をプログラムから変えたら Picker.sync(select)。名前は label か aria-label を必ず付ける
   検索つきの一覧：言葉で絞る（空白で区切ると全部を含む物）／↑↓・PageUp・PageDown で動く／Enter で決める／Esc で閉じる。決めるまで値は変わらない */
(function(root){'use strict';
const MANY=7,norm=s=>String(s||'').normalize('NFKC').toLowerCase(),hit=(t,q)=>root.SearchFilter?root.SearchFilter.hit(t,q):norm(q).split(/\s+/).filter(Boolean).every(w=>norm(t).includes(w));
const el=(t,c,h)=>{const e=document.createElement(t);e.className=c||'';if(h)e.innerHTML=h;return e};
const all=new WeakMap();let uid=0,open=null;
function attach(s){
  if(all.has(s))return;const id=s.id||('pk'+ ++uid),label=s.labels?.[0],name=()=>s.getAttribute('aria-label')||label?.textContent.trim()||'選ぶ';
  const box=el('span','pk');box.style.display='contents';s.after(box);s.hidden=true;s.style.display='none';let form='',draw;
  const commit=v=>{if(s.value===v)return;s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));draw()};
  /* 7つまで：タブの組 */
  function tabs(){const f=el('fieldset','neu-opts');f.setAttribute('aria-label',name());for(const o of s.options){const b=el('button','neu-btn');b.type='button';b.value=o.value;b.textContent=o.textContent;f.append(b)}
    f.addEventListener('change',e=>{e.stopPropagation();commit(f.dataset.value)});box.replaceChildren(f);
    draw=()=>{for(const [i,b] of [...f.querySelectorAll('button')].entries()){b.setAttribute('aria-pressed',String(s.selectedIndex===i));b.disabled=s.disabled||s.options[i]?.disabled}f.dataset.value=s.value};draw()}
  /* 8つ以上：検索つきの一覧 */
  function list(){const b=el('button','neu-btn pk-btn','<span></span>');b.type='button';b.id=id+'-pick';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');box.replaceChildren(b);
    draw=()=>{const t=s.selectedOptions[0]?.textContent.trim()||'選ぶ';b.firstChild.textContent=t;b.setAttribute('aria-label',name()+'：'+t);b.title=t;b.disabled=s.disabled};draw();
    b.addEventListener('click',()=>{if(open?.button===b){open.close(true);return}open?.close();show(b)})}
  function show(b){const p=el('div','neu-app pk-pop');p.id=id+'-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label',name()+'を選ぶ');p.dataset.focusSkip='';
    p.innerHTML='<div class="pk-top"><label class="neu-field" data-icon="search"><span class="neu-label"></span><input class="neu-input" type="text" inputmode="search" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-autocomplete="list"></label><button type="button" class="neu-btn" data-icon="close" aria-label="閉じる"></button></div><p class="pk-count" role="status"></p><ul class="pk-list" role="listbox"></ul>';
    const q=p.querySelector('input'),ul=p.querySelector('ul'),count=p.querySelector('.pk-count');p.querySelector('.neu-label').textContent=name()+'を探す';ul.id=id+'-list';ul.setAttribute('aria-label',name());q.setAttribute('aria-controls',ul.id);
    let rows=[],on=-1;
    for(const [i,o] of [...s.options].entries()){const g=o.parentNode.matches('optgroup')?o.parentNode:null;if(g&&g!==s.options[i-1]?.parentNode){const h=el('li');h.setAttribute('role','presentation');h.textContent=g.label;h.group=g;ul.append(h)}
      const li=el('li');li.id=id+'-o'+i;li.setAttribute('role','option');li.setAttribute('aria-selected',String(i===s.selectedIndex));li.textContent=o.textContent;if(o.disabled||g?.disabled)li.setAttribute('aria-disabled','true');li.style.fontFamily=o.style.fontFamily;ul.append(li);rows.push({li,o,g,text:o.textContent+' '+o.value+' '+(g?.label||'')+' '+(o.dataset.search||'')})}
    const live=()=>rows.filter(r=>!r.li.hidden&&!r.li.hasAttribute('aria-disabled'));
    const move=r=>{for(const x of rows)delete x.li.dataset.active;on=rows.indexOf(r);if(r){r.li.dataset.active='';q.setAttribute('aria-activedescendant',r.li.id);r.li.scrollIntoView({block:'nearest'})}else q.removeAttribute('aria-activedescendant')};
    const filter=()=>{let n=0;for(const r of rows){r.li.hidden=!hit(r.text,q.value);n+=!r.li.hidden}for(const h of ul.querySelectorAll('[role=presentation]'))h.hidden=!rows.some(r=>r.g===h.group&&!r.li.hidden);
      count.textContent=n?n+' / '+rows.length+' 件':'見つからない。言葉を短くする';move(q.value?live()[0]:rows[s.selectedIndex]&&!rows[s.selectedIndex].li.hidden?rows[s.selectedIndex]:live()[0])};
    const choose=r=>{if(!r||r.li.hasAttribute('aria-disabled'))return;const v=r.o.value;close(true);commit(v)};
    /* 場所：ボタンの下。入らなければ上。狭い画面では上に置き、画面のキーボードに隠れないようにする */
    const place=()=>{const V=window.visualViewport,vh=V?V.height:innerHeight,vt=V?V.offsetTop:0;if(innerWidth<=820){p.style.top=vt+8+'px';p.style.maxHeight=Math.min(440,vh-16)+'px';return}
      const r=b.getBoundingClientRect(),h=Math.min(440,p.scrollHeight),below=innerHeight-r.bottom-16,up=below<Math.min(h,260)&&r.top>below;p.style.maxHeight=Math.min(440,Math.max(160,up?r.top-16:below))+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px';p.style.top=(up?Math.max(8,r.top-8-Math.min(h,r.top-16)):r.bottom+8)+'px'};
    let shut=false;const out=e=>{if(!p.contains(e.target)&&!b.contains(e.target))close()};
    function close(back){if(shut)return;shut=true;open=null;removeEventListener('resize',place);removeEventListener('scroll',place,true);window.visualViewport?.removeEventListener('resize',place);document.removeEventListener('pointerdown',out,true);p.remove();b.setAttribute('aria-expanded','false');b.removeAttribute('aria-controls');if(back)b.focus({preventScroll:true})}
    q.addEventListener('input',filter);
    p.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;const L=live(),i=L.indexOf(rows[on]),go={ArrowDown:i+1,ArrowUp:i<0?L.length-1:i-1,PageDown:i+8,PageUp:i-8}[e.key];
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
      else if(e.target===q&&go!==undefined){e.preventDefault();if(L.length)move(L[/Page/.test(e.key)?Math.max(0,Math.min(L.length-1,go)):(go+L.length)%L.length])}
      else if(e.target===q&&e.key==='Enter'){e.preventDefault();choose(rows[on])}
      else if(e.key==='Tab'){const f=[q,p.querySelector('button')],k=f.indexOf(document.activeElement);e.preventDefault();f[(k+1)%2].focus()}});
    ul.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});ul.addEventListener('click',e=>choose(rows.find(r=>r.li===e.target.closest('[role=option]'))));
    p.querySelector('button').addEventListener('click',()=>close(true));
    /* 動くパネルの中で切れないように、いちばん上の層に出す */
    document.body.append(p);root.NeuKit?.mount(p);if(p.showPopover){p.popover='manual';p.showPopover()}else p.dataset.open='';
    b.setAttribute('aria-expanded','true');b.setAttribute('aria-controls',p.id);open={button:b,close};filter();place();q.focus({preventScroll:true});move(rows[on]);
    addEventListener('resize',place);addEventListener('scroll',place,true);window.visualViewport?.addEventListener('resize',place);document.addEventListener('pointerdown',out,true)}
  const build=()=>{const had=box.contains(document.activeElement);if(open?.button&&box.contains(open.button))open.close();form=s.options.length>MANY?'list':'tabs';box.dataset.form=form;form==='list'?list():tabs();if(had)box.querySelector('[aria-pressed=true],button')?.focus({preventScroll:true})};
  build();all.set(s,{sync:()=>draw(),build});
  s.addEventListener('change',()=>draw());s.form?.addEventListener('reset',()=>setTimeout(()=>draw()));
  label?.addEventListener('click',e=>{e.preventDefault();box.querySelector('[aria-pressed=true],button')?.focus()});
  new MutationObserver(m=>{m.some(x=>x.type==='childList')?build():draw()}).observe(s,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','label']})}
const boot=()=>document.querySelectorAll('select[data-picker]').forEach(attach);
root.Picker={attach,sync:s=>all.get(s)?.sync()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
