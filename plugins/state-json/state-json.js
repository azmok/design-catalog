/* 画面の状態をまるごと JSON にする（クラやん claude-chat 2026-12-30）。書き出す・写す・読み込む・元に戻す。
   ふだんの保存は、それぞれの部品が localStorage に自動でしている。ここは、その中から決めた名前の物だけを集めて1つの JSON にし、逆に戻す。
   使い方：StateJSON.attach(置き場所の要素, {
     type:'design-library-state', version:1, file:'design-library-state',
     keys:['library-view','movable-panel:library-view'],     // この画面の設定の名前（全部）
     editorial:'範囲の名前',                                  // <aside data-editorial="…"> と同じ名前。罫線と部品の設定が全部入る
     pages:{名前:k=>'前置き:'+k},                             // ほかに、ページごとの設定があるとき。JSON にはページの道だけを書くので、別の置き場所でも読める
     root:'/…/library/', list:['index.html',…],              // ページの一覧。1画面のアプリは省く
     trim:{名前:v=>変えた分だけ, 無ければ null},              // 省ける物を省く
     now:()=>({…}),                                          // 読む人のための「いまの見た目」。読み込みには使わない
     adopt:data=>前の形の JSON を今の形へ。分からなければ null
   })
   ・書いてある名前だけを読み書きする。知らない名前は捨てる
   ・読み込むと、書いていない設定は初期値に戻る（＝書き出したときと同じ状態になる）。読み込む前の状態は1回分だけ取っておく */
(function(root){'use strict';
const LIMIT=2e6,get=k=>{const v=localStorage.getItem(k);if(v===null)return null;try{return JSON.parse(v)}catch{return v}},put=(k,v)=>v==null?localStorage.removeItem(k):localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v)),plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function full(c){const here=location.pathname.replace(/\/$/,'/index.html'),cut=here.lastIndexOf('/')+1;c={root:here.slice(0,cut),list:[here.slice(cut)],...c,keys:[...c.keys],pages:{...c.pages},trim:{...c.trim}};
  if(c.editorial){c.keys.push('dc.editorial.grid.v2:'+c.editorial);c.pages['editorial-page']=k=>'dc.editorial.v1:'+k;c.trim['editorial-page']=v=>Object.keys(v?.styles||{}).length?{modes:{},styles:v.styles}:null}
  return c}
function make(c){c=full(c);
  const at=(n,p)=>c.pages[n](c.root+p),each=f=>{for(const n of Object.keys(c.pages))for(const p of c.list)f(n,p,at(n,p))};
  const read=()=>{const settings={},pages={};for(const k of c.keys){const v=get(k);if(v!==null)settings[k]=v}
    each((n,p,k)=>{let v=get(k);if(v!==null&&c.trim[n])v=c.trim[n](v);if(v!==null)(pages[n]??={})[p]=v});return{settings,pages}};
  const write=d=>{for(const k of c.keys)put(k,Object.hasOwn(d.settings,k)?d.settings[k]:null);each((n,p,k)=>put(k,plain(d.pages?.[n])&&Object.hasOwn(d.pages[n],p)?d.pages[n][p]:null))};
  return{read,write,data:()=>({type:c.type,version:c.version,savedAt:new Date().toISOString(),now:c.now?.(),...read()}),
    parse(text){if(text.length>LIMIT)throw Error('大きすぎる');let d;try{d=JSON.parse(text)}catch{throw Error('JSON として読めない')}
      if(plain(d)&&d.type!==c.type)d=c.adopt?.(d);if(!plain(d)||!plain(d.settings))throw Error('この画面の設定ではない');if(d.version>c.version)throw Error('新しい版の JSON なので読めない');return d}}}
function attach(box,c){
  const s=make(c),before=c.type+':before',done=c.type+':done',b=(n,icon,t)=>`<button type="button" class="neu-btn" data-do="${n}" data-icon="${icon}">${t}</button>`;
  box.classList.add('sj');
  box.innerHTML=`<p class="neu-label">変えた設定は、この端末に自動で残る</p><output class="neu-label" aria-live="polite"></output><div class="neu-row">${b('save','download','書き出す')}${b('copy','copy','コピー')}</div><div class="neu-row">${b('load','upload','ファイルを読み込む')}<input type="file" accept=".json,application/json,text/plain" hidden></div>
<label class="neu-label">JSON を貼って読み込む<textarea class="neu-input" rows="5" spellcheck="false" autocapitalize="off" placeholder='{"type":"${c.type}",…}'></textarea></label><div class="neu-row">${b('paste','upload','貼った JSON を読み込む')}</div><div class="neu-row">${b('back','undo','読み込む前に戻す')}${b('clear','reset','全部を初期値に')}</div>`;
  root.NeuKit?.mount(box);
  const q=n=>box.querySelector(`[data-do=${n}]`),area=box.querySelector('textarea'),file=box.querySelector('input'),say=t=>{box.querySelector('output').textContent=t};
  const text=()=>JSON.stringify(s.data(),null,1),fits=()=>{q('paste').disabled=!area.value.trim()};
  /* 開き直して当てる。どの部品も、開いたときに自分の設定を読むので、これがいちばん確か */
  const apply=(d,msg,keep=true)=>{const old=s.read();try{if(keep)put(before,old);else put(before,null);s.write(d);sessionStorage.setItem(done,msg)}catch{try{s.write(old)}catch{}say('この環境では保存できない');return}location.reload()};
  const load=t=>{try{apply(s.parse(t),'読み込んだ')}catch(e){say(e.message)}};
  q('save').onclick=()=>{const a=document.createElement('a'),d=new Date(),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(new Blob([text()],{type:'application/json'}));a.download=`${c.file}-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('書き出した。保存の画面が出ないときは「コピー」')};
  q('copy').onclick=async()=>{const t=text();try{await navigator.clipboard.writeText(t);say('いまの状態をコピーした')}catch{area.value=t;fits();area.focus();area.select();say('下の欄の JSON を写す')}};
  q('load').onclick=()=>file.click();file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;if(f.size>LIMIT)return say('大きすぎる');load(await f.text())};
  area.oninput=fits;q('paste').onclick=()=>load(area.value);
  q('back').hidden=!get(before);q('back').onclick=()=>{const d=get(before);if(plain(d)&&plain(d.settings))apply(d,'前の状態に戻した',false)};
  q('clear').onclick=()=>apply({settings:{},pages:{}},'全部を初期値にした');
  fits();
  /* 当てたあとの知らせ。パネルを開いて見せる */
  let msg='';try{msg=sessionStorage.getItem(done)||'';sessionStorage.removeItem(done)}catch{}
  if(msg){say(msg);const show=()=>setTimeout(()=>c.reveal?.());document.readyState==='loading'?document.addEventListener('DOMContentLoaded',show):show()} /* パネルの開け閉めの準備が終わってから */
  return s}
root.StateJSON={attach,make};
})(window);
