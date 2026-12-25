/* Editorial Studio のつなぎ（Color Studio 側）。クラやん 2026-12-10。設計：spec/ai/modular-apps.md の 4。
   Color Studio の差し込み口（window.ColorStudio）だけを使う。記事エディター（#article-frame と「3台同時」の枠）とは sgcs-* の言葉でやり取りする。
   画面の部品は host-link.html（Color Studio の data-slot に入る）、見た目は host-link.css。中身は元の Color Studio（main 6d1af42）の記事まわりをそのまま移したもの。 */
(()=>{'use strict';
const CS=window.ColorStudio,$=id=>document.getElementById(id);
if(!CS||!$('article-frame'))return;
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const frameWin=()=>$('article-frame').contentWindow;
let ready=false,lastBridge='',chromeHidden=false;
let {tokens,dark,poster}=CS.getState();

// 記事の画面（上のナビの Article Editor）
const view=CS.addView({id:'article',label:'Article Editor',tab:'Article<span class="tab-long"> Editor</span>',el:document.querySelector('.article-host'),splitLabel:'記事',
 onShow(){syncPanelButtons();try{syncFace(frameWin()?.swissTypeState?.()?.face)}catch{}if(!ready)bridge();setTimeout(()=>{if(view.active)postArticle({type:'sgcs-hist-cmd',cmd:'state'})},0)}});
$('studio-tab').addEventListener('click',syncPanelButtons);

// 配色とポスター：Color Studio → 記事
function postArticle(msg){for(const w of [frameWin(),...trioFrames().map(f=>f.contentWindow)])if(w)try{w.postMessage(msg,'*')}catch{}}
CS.on('palette',(t,d,{commit})=>{tokens=t;dark=d;const key=JSON.stringify([t,d]);if(!commit&&key===lastBridge)return;lastBridge=key;postArticle({type:'sgcs-palette',tokens:t,dark:d,commit})});
CS.on('poster',(m,{force})=>{poster=m;syncHeroUI();if(ready||force)postArticle(posterMsg(m))});
// 今の配色とポスターを記事に当て直す（元の bridge(true)）
function bridge(){const st=CS.getState();({tokens,dark,poster}=st);if(tokens){lastBridge=JSON.stringify([tokens,dark]);postArticle({type:'sgcs-palette',tokens,dark,commit:true})}postArticle(posterMsg(poster))}
CS.on('chrome',h=>{chromeHidden=h;if(h)closeFaceMenu();const ai=document.querySelector('.article-info');if(ai)ai.inert=h;frameWin()?.postMessage({type:'sgcs-chrome',hidden:h},'*')});

// 最上部のナビから各パネルを個別に開閉する。
const configToggle=$('config-toggle');
configToggle.classList.remove('floating-config');
configToggle.setAttribute('aria-label','サイドパネルを表示');
configToggle.title='サイドパネルを表示';
// 表示の切り替え3つ（サイドパネル・ツールバー・プロパティ）は隣同士に置く（あずま 2026-12-23）
$('article-toolbar-toggle').before(configToggle);
const panelButtons={toolbar:$('article-toolbar-toggle'),properties:$('article-properties-toggle')};
function syncPanelButtons(){
 for(const button of Object.values(panelButtons))button.hidden=!view.active||device==='trio';
 faceButton.hidden=!view.active;
 if(!view.active)closeFaceMenu();
}
// 記事側の書体プリセットと同期し、履歴・保存を共有する。
// 選ぶ一覧は端末の標準の見た目を使わず、ほかのボタンと同じ見た目で出す（あずま 2026-12-24）。見出しの角や影に切られないよう body の直下に置く
const FACES=[['jetbrains-zen','JetBrains＋Zen','既定・Zen Kaku Gothic New'],['roboto-zen','Atlas','Roboto Mono＋Zen'],['journal','Journal','JetBrains Mono'],['original','Noto','Noto Sans JP'],['zen','Zen','Zen Kaku Gothic New']];
const faceButton=$('article-face-toggle'),faceMenu=document.createElement('div');
faceMenu.id='face-menu';faceMenu.className='neu-menu';faceMenu.hidden=true;faceMenu.setAttribute('role','listbox');faceMenu.setAttribute('aria-label','記事の書体');
faceMenu.innerHTML=FACES.map(([k,n,d])=>'<button type="button" role="option" tabindex="-1" data-face="'+k+'"><b>'+n+'</b><small>'+d+'</small></button>').join('');
document.body.append(faceMenu);
const faceOptions=[...faceMenu.children];
let faceMenuOff=null;
function syncFace(f){
 const face=FACES.find(x=>x[0]===f);if(!face)return;
 faceButton.textContent=face[1];faceButton.title='記事の書体';faceButton.setAttribute('aria-label','記事の書体：'+face[1]);
 for(const o of faceOptions)o.setAttribute('aria-selected',String(o.dataset.face===f));
}
syncFace('jetbrains-zen');
function closeFaceMenu(refocus){
 if(faceMenu.hidden)return;
 faceMenu.hidden=true;faceButton.setAttribute('aria-expanded','false');faceMenuOff?.abort();faceMenuOff=null;if(refocus)faceButton.focus();
}
function openFaceMenu(){
 faceMenu.hidden=false;faceButton.setAttribute('aria-expanded','true');
 const r=faceButton.getBoundingClientRect(),w=faceMenu.offsetWidth;
 faceMenu.style.top=r.bottom+10+'px';faceMenu.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
 (faceOptions.find(o=>o.getAttribute('aria-selected')==='true')||faceOptions[0]).focus({preventScroll:true});
 // 外を押したら閉じる。記事は枠（iframe）の中なので、枠の中の押しも聞く
 faceMenuOff=new AbortController();const on={capture:true,signal:faceMenuOff.signal};
 document.addEventListener('pointerdown',e=>{if(!faceMenu.contains(e.target)&&!faceButton.contains(e.target))closeFaceMenu()},on);
 for(const f of document.querySelectorAll('iframe'))try{f.contentDocument?.addEventListener('pointerdown',()=>closeFaceMenu(),on)}catch{}
 addEventListener('resize',()=>closeFaceMenu(),on);
}
faceButton.onclick=()=>{faceMenu.hidden?openFaceMenu():closeFaceMenu()};
faceButton.onkeydown=e=>{if(faceMenu.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openFaceMenu()}};
faceMenu.onclick=e=>{const o=e.target.closest('[data-face]');if(!o)return;syncFace(o.dataset.face);toFrame({type:'sgcs-face-set',face:o.dataset.face});closeFaceMenu(true)};
faceMenu.onkeydown=e=>{
 const i=faceOptions.indexOf(document.activeElement),n=faceOptions.length,to={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key];
 if(to!==undefined){e.preventDefault();faceOptions[to].focus()}
 else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeFaceMenu(true)}
 else if(e.key==='Tab')closeFaceMenu(true);
};
addEventListener('message',e=>{if(e.source===frameWin()&&e.data?.type==='sgcs-type-layout')syncFace(e.data.layout?.face)});
// 各アイコンは、いつでも自分のパネルだけを開閉する。ほかのパネル（サイドパネル含む）は閉じない（あずま 2026-12-11）
// 送る関数は中括弧で包む。'use strict' で postMessage を末尾で呼ぶ（return や => の直後）と、Safari（WebKit）は送り主を記事側の窓と取り違え、
// 記事側の「親から来たか」の確かめで捨てられる（2026-12-20 クラやん。ツールバーとプロパティが iPad・iPhone で効かなかった原因）
const toFrame=msg=>{const w=frameWin();if(w)w.postMessage(msg,'*')};
for(const [panel,button] of Object.entries(panelButtons))button.onclick=()=>{toFrame({type:'sgcs-panel-toggle',panel})};
addEventListener('message',e=>{
 if(e.source!==frameWin()||e.data?.type!=='sgcs-panels')return;
 for(const [panel,button] of Object.entries(panelButtons))button.setAttribute('aria-pressed',String(!!e.data[panel]));
});

// テーマは1つのボタン：出っ張り＝ライト、へこみ＝ダーク。名前と絵（月）は変えない（あずま 2026-12-23）。
// Color Studio の正本はスイッチ（role=switch・aria-checked）のままなので、ここで aria-pressed に置き換える
const themeButton=$('theme');
function syncTheme(){
 const c=themeButton.getAttribute('aria-checked');
 if(c!==null){themeButton.setAttribute('aria-pressed',c);themeButton.removeAttribute('aria-checked')}
 if(themeButton.title!=='ダークモード')themeButton.title='ダークモード';
}
themeButton.removeAttribute('role');syncTheme();
new MutationObserver(()=>{syncTheme();syncFsTools()}).observe(themeButton,{attributes:true,attributeFilter:['aria-checked','title']});

// 全画面の右上（••• の左）に、ダークモードと「ページごとに表示」。Noe の個別記事と同じ置き方（あずま 2026-12-20）。
// 形と決まりは上の見出し・縦長の道具バーのボタンと同じ（へこみ＝オン）。記事へは sgcs-view-set
const fsTools=document.createElement('div');fsTools.className='fs-tools';
fsTools.innerHTML='<button id="fs-view" class="chrome-restore" type="button" aria-label="ページごとに表示" title="ページごとに表示"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5c2.8-1.2 5.8-1.2 9 .8 3.2-2 6.2-2 9-.8v13c-2.8-1.2-5.8-1.2-9 .8-3.2-2-6.2-2-9-.8z"/><path d="M12 6.3v13"/></svg></button><button id="fs-theme" class="chrome-restore" type="button" aria-label="ダークモード" title="ダークモード"></button>';
document.body.append(fsTools);
$('fs-theme').innerHTML=themeButton.innerHTML;
let articlePaged=false;
function syncFsTools(){
 $('fs-theme').setAttribute('aria-pressed',themeButton.getAttribute('aria-pressed'));
 $('fs-view').setAttribute('aria-pressed',String(articlePaged));
}
$('fs-theme').onclick=()=>themeButton.click();
$('fs-view').onclick=()=>{postArticle({type:'sgcs-view-set',paged:!articlePaged})};
addEventListener('message',e=>{
 if(e.source!==frameWin()||e.data?.type!=='sgcs-view')return;
 articlePaged=!!e.data.paged;syncFsTools();
});
syncFsTools();

// 道具バーとボタン、記事エディターからの知らせ
$('reset').onclick=()=>{if(!ready){$('article-state').textContent='記事の接続を確認して再試行';return}frameWin().postMessage({type:'sgcs-reset-styles',tokens,dark},'*')};
$('apply-article').onclick=()=>{view.show();bridge()};$('reapply').onclick=()=>bridge();$('article-frame').onload=()=>{lastBridge='';syncOuterTop();bridge()};
// 狭い画面では見出しが2段になる分、記事側の道具の上端も下げる（記事が画面いっぱいのときだけ）
function syncOuterTop(){const root=frameWin()?.document?.documentElement;if(root)root.style.setProperty('--outer-top',innerWidth<=680&&device==='full'?'102px':'')}
addEventListener('resize',syncOuterTop);
window.addEventListener('message',e=>{if(e.source!==frameWin())return;if(e.data?.type==='sgcs-ready'){ready=true;$('article-state').textContent='エディター接続済み';lastBridge='';bridge();CS.setChromeHidden(chromeHidden)}else if(e.data?.type==='sgcs-toggle-chrome'){CS.setChromeHidden(!chromeHidden)}else if(e.data?.type==='sgcs-reset-done'){$('article-state').textContent='記事CSSをリセット · テーマと配色は維持'}else if(e.data?.type==='sgcs-applied'){$('article-state').textContent='配色連携済み'}else if(e.data?.type==='sgcs-override'){$('article-state').textContent='記事側で調整中 · Studioの再適用で戻す'}});

// 記事の先頭の絵：型ごとの初期値（置き方・横・縦・大きさ・回転・題の色）。あずまの調整は、ポスターの保存（sgcs-poster-v1）の hero[型] に覚える（ColorStudio.setPosterExtra）
// 横・縦は px。前の % は PC 1280px で横1%＝12.8px・縦1%＝5px として置き換える。
const HERO_DEF={"swiss-grid":{"mode":"cover","x":0,"y":0,"s":100,"r":0,"tone":"auto","nmode":"cover"},"swiss-arcs":{"mode":"place","x":-77,"y":0,"s":160,"r":0,"tone":"auto","nmode":"place"},"swiss-photo":{"mode":"place","x":-51,"y":0,"s":150,"r":0,"tone":"auto","nmode":"place"},"tiles":{"mode":"place","x":-102,"y":0,"s":150,"r":0,"tone":"auto","nmode":"place"},"glass":{"mode":"cover","x":358,"y":50,"s":100,"r":0,"tone":"auto","nmode":"cover"},"reeded":{"mode":"cover","x":0,"y":-475,"s":100,"r":0,"tone":"auto","nmode":"cover"},"collage":{"mode":"place","x":-26,"y":0,"s":115,"r":0,"tone":"auto","nmode":"place"},"duotone":{"mode":"place","x":-77,"y":0,"s":140,"r":0,"tone":"auto","nmode":"place"},"hero-photo":{"mode":"place","x":0,"y":0,"s":100,"r":0,"tone":"auto","nmode":"place"},"plain-photo":{"mode":"place","x":0,"y":0,"s":100,"r":0,"tone":"auto","nmode":"place"}};
let HERO=(()=>{const h=CS.getPosterExtra('hero');return h&&typeof h==='object'?h:{}})();
if(CS.getPosterExtra('heroUnit')!=='px'){for(const v of Object.values(HERO))if(v&&typeof v==='object'){if(Number.isFinite(+v.x))v.x=Math.round(v.x*12.8);if(Number.isFinite(+v.y))v.y=Math.round(v.y*5)}CS.setPosterExtra('hero',HERO);CS.setPosterExtra('heroUnit','px')}
const ptype=()=>poster?.config?.type||'swiss-grid';
// 縦向きと横向きで別々に覚える（あずま 2026-12-20）：HERO[型] が横向き、HERO[型].p が縦向き。縦向きをまだ触っていなければ横向きと同じ。
// 向きは記事の画面（#article-frame）の縦横で決める（端末で見るのスマホ・iPad の枠も、その枠の向き）。
const heroPortrait=()=>{try{const w=frameWin();if(w&&w.innerWidth>40&&w.innerHeight>40)return w.innerHeight>w.innerWidth}catch{}return innerHeight>innerWidth};
// 大きさの基準点（a）：tl・t・tr・l・c・r・bl・b・br。無ければ今までどおり（位置を指定の型は右上、それ以外は中央。editor-link の sgcsArtGeom と同じ決め方）
const HERO_ANCHORS={tl:[0,0,'左上'],t:[.5,0,'上'],tr:[1,0,'右上'],l:[0,.5,'左'],c:[.5,.5,'中央'],r:[1,.5,'右'],bl:[0,1,'左下'],b:[.5,1,'下'],br:[1,1,'右下']};
const heroAnchor=(t,h)=>Object.hasOwn(HERO_ANCHORS,h.a)?h.a:h.mode==='place'&&t!=='hero-photo'?'tr':'c';
const heroClean=(d,src)=>{const v={...d,...(src&&typeof src==='object'?src:{})};delete v.p;if(!Object.hasOwn(HERO_ANCHORS,v.a))delete v.a;for(const k of ['x','y','s','r'])if(!Number.isFinite(+v[k]))v[k]=d[k];if(!['cover','place'].includes(v.mode))v.mode=d.mode;if(!['auto','dark','light'].includes(v.tone))v.tone=d.tone;return v};
const heroOwn=t=>HERO&&typeof HERO[t]==='object'&&HERO[t]?HERO[t]:{};
const heroOf=(t,portrait=heroPortrait())=>{const d=HERO_DEF[t]||HERO_DEF['swiss-grid'],own=heroOwn(t);return heroClean(d,portrait&&own.p&&typeof own.p==='object'?own.p:own)};
for(const type of Object.keys(HERO_DEF))if(Object.hasOwn(HERO,type)){const own=heroOwn(type),d=HERO_DEF[type];HERO[type]={...heroClean(d,own),...(own.p&&typeof own.p==='object'?{p:heroClean(d,own.p)}:{})}}
const posterMsg=m=>({type:'sgcs-poster',svg:m.svg,posterType:m.config.type,heroDefault:HERO_DEF[m.config.type]||HERO_DEF['swiss-grid'],heroSettings:HERO,surface:m.surface});
const heroLabels={x:'横位置',y:'縦位置',s:'大きさ',r:'回転',mode:'置き方',tone:'題の色',a:'大きさの基準点'};
let heroLastPortrait=null;
function syncHeroUI(force=false){
 const t=ptype(),portrait=heroPortrait(),h=heroOf(t,portrait);
 // 向きが変わったら、入力中の欄も含めて今の向きの値に書き換える
 if(portrait!==heroLastPortrait){heroLastPortrait=portrait;force=true}
 $('hero-type').textContent=(window.PosterKit?.TYPES[t]?.label||'')+(portrait?' · 縦向き':' · 横向き');
 const an=heroAnchor(t,h);for(const r of document.querySelectorAll('#hero-set input[type=radio]'))r.checked=(r.name==='hero-mode'?h.mode:r.name==='hero-anchor'?an:h.tone)===r.value;
 $('hero-anchor-name').textContent=HERO_ANCHORS[an][2];
 for(const k of ['x','y','s','r']){
  const el=$('hero-'+k),n=$('hero-'+k+'-num');
  if(force||document.activeElement!==el)el.value=h[k];
  if(force||document.activeElement!==n)n.value=h[k];
 }
}
// 横・縦・大きさは 0.5 刻み、回転は 1 刻み（スライダーの step に合わせて丸める。あずま 2026-12-11）
function heroNum(k,raw){
 const v=parseFloat(raw);
 if(!Number.isFinite(v))return null;
 const el=$('hero-'+k),min=+el.min,max=+el.max,step=+el.step||1;
 return +(min+Math.round((Math.min(max,Math.max(min,v))-min)/step)*step).toFixed(2);
}
// 基準点を変えても絵は動かさない：今の大きさ・回転のまま、基準点の差だけ横・縦をずらす（今の画面の大きさで計算。記事側の sgcsHeroGeom）
function heroKeepPlace(h,from,to){let g=null;try{g=frameWin()?.sgcsHeroGeom?.()}catch{}if(!g||!(g.s!==1))return;
 const A=HERO_ANCHORS[from],B=HERO_ANCHORS[to],dx=(A[0]-B[0])*g.bw*(1-g.s),dy=(A[1]-B[1])*g.bh*(1-g.s),rad=g.r*Math.PI/180,c=Math.cos(rad),n=Math.sin(rad);
 h.x=heroNum('x',(+h.x||0)+c*dx-n*dy);h.y=heroNum('y',(+h.y||0)+n*dx+c*dy)}
function sendHero(label=''){postArticle({type:'sgcs-hero',settings:HERO,label})}
function editHero(e){
 const t=e.target,number=t.dataset.heroNum||t.dataset.hero;
 const k=number||{ 'hero-mode':'mode','hero-tone':'tone','hero-anchor':'a' }[t.name];
 if(!k)return;
 const type=ptype(),portrait=heroPortrait(),h=heroOf(type,portrait),v=number?heroNum(k,t.value):t.value;
 if(k==='a'&&e.type==='input')return;
 if(v!==null&&(k==='a'?v!==heroAnchor(type,h):v!==h[k])){
  const own=heroOwn(type),next={...h,[k]:v};
  if(k==='a')heroKeepPlace(next,heroAnchor(type,h),v);
  HERO[type]=portrait?{...heroClean(HERO_DEF[type]||HERO_DEF['swiss-grid'],own),p:next}:{...next,...(own.p?{p:own.p}:{})};
  CS.setPosterExtra('hero',HERO);
 }
 const commit=e.type==='change';
 syncHeroUI(commit);
 sendHero(commit?'ポスター画像の'+heroLabels[k]+(portrait?'（縦向き）':'（横向き）'):'');
}
$('hero-set').addEventListener('input',editHero);
$('hero-set').addEventListener('change',editHero);
// 横・縦・大きさのスライダーは、トラックの幅に関係なく、ドラッグ 1px を 1 ステップ（0.5）にする。
for(const slider of [$('hero-x'),$('hero-y'),$('hero-s')]){
 const step=+slider.step;
 // タッチのとき、押した位置へ値が飛ぶのを止める。
 slider.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 let drag=null;
 slider.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  slider.focus({preventScroll:true});
  slider.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,offset:0,value:slider.valueAsNumber};
 });
 const move=e=>{
  if(drag?.id!==e.pointerId)return;
  const offset=Math.round(e.clientX-drag.x),previous=slider.valueAsNumber;
  slider.valueAsNumber=previous+(offset-drag.offset)*step;
  drag.offset=offset;
  if(slider.valueAsNumber!==previous)slider.dispatchEvent(new Event('input',{bubbles:true}));
 };
 slider.addEventListener('pointermove',move);
 const finish=e=>{
  if(drag?.id!==e.pointerId)return;
  if(e.type==='pointerup')move(e);
  const changed=slider.valueAsNumber!==drag.value;
  drag=null;
  if(changed)slider.dispatchEvent(new Event('change',{bubbles:true}));
 };
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])slider.addEventListener(ev,finish);
}
$('hero-reset').addEventListener('click',()=>{
 const type=ptype();
 if(!Object.hasOwn(HERO,type))return;
 // 今の向きだけを初期値に戻す。もう片方の向きは残す
 const own=heroOwn(type);
 if(heroPortrait())HERO[type]={...own,p:{...(HERO_DEF[type]||HERO_DEF['swiss-grid'])}};
 else if(own.p)HERO[type]={p:own.p};
 else delete HERO[type];
 CS.setPosterExtra('hero',HERO);
 syncHeroUI(true);
 sendHero('ポスター画像を初期値に戻す');
});
addEventListener('message',e=>{
 if(e.source!==frameWin()||e.data?.type!=='sgcs-hero-restored')return;
 HERO=e.data.settings;
 CS.setPosterExtra('hero',HERO);
 syncHeroUI(true);
 for(const fr of trioFrames())fr.contentWindow?.postMessage({type:'sgcs-hero',settings:HERO},'*');
});

// 別の記事でプレビュー：Noe Shiftica の記事（noe-posts）を記事エディターに出す
const NOE_POSTS=(()=>{try{return JSON.parse(document.getElementById('noe-posts')?.textContent||'[]')}catch{return []}})(),ART_KEY='sgcs-article-source-v1';
let articleSource='';try{articleSource=localStorage.getItem(ART_KEY)||''}catch{}if(articleSource&&!NOE_POSTS.some(p=>String(p.id)===articleSource))articleSource='';
$('article-source').innerHTML='<legend>別の記事でプレビュー<small>記事エディタで表示</small></legend>'+[{id:'',title:'見本記事（ブログのためのスイスデザイン）',published:'元のまま'},...NOE_POSTS].map(p=>`<label><input type="radio" name="article-source" value="${esc(String(p.id))}"${String(p.id)===articleSource?' checked':''}><span>${esc(p.title)}<small>${p.id?'Noe Shiftica · '+esc(p.published):esc(p.published)}</small></span></label>`).join('');
function sendArticle(){postArticle({type:'sgcs-article',post:NOE_POSTS.find(p=>String(p.id)===articleSource)||null})}
// 記事のヒーロー画像（クラやん 2026-12-09）：Noe の記事を選ぶと、その画像をポスターの型「記事のヒーロー画像」に入れて切り替える（モノトーン・調整は記事の先頭の絵と同じ）。見本記事に戻すと前の型に戻す
function heroPhotoFor(id,switchType){const post=NOE_POSTS.find(p=>String(p.id)===id),src=post&&post.hero&&post.hero.data,ok=typeof src==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src);
 CS.setPhoto('hero',ok?src:null);
 if(switchType&&window.PosterKit){const t=ptype();if(ok&&t!=='hero-photo'){CS.setPosterExtra('prevType',t);CS.setPosterType('hero-photo')}else if(!ok&&t==='hero-photo'){const pv=CS.getPosterExtra('prevType');CS.setPosterType(typeof pv==='string'&&PosterKit.TYPES[pv]&&pv!=='hero-photo'?pv:'swiss-grid');CS.setPosterExtra('prevType','')}poster=CS.getState().poster;syncHeroUI()}}
heroPhotoFor(articleSource,false);
$('article-source').addEventListener('change',e=>{if(e.target.name!=='article-source')return;articleSource=e.target.value;try{localStorage.setItem(ART_KEY,articleSource)}catch{}heroPhotoFor(articleSource,true);sendArticle()});
window.addEventListener('message',e=>{if(e.source===frameWin()&&e.data?.type==='sgcs-ready')setTimeout(sendArticle,60)});

// 端末で見る：スマホ・iPad・PC は編集用の枠をその幅で縮小表示、3台同時は見るだけの枠を3つ並べる
const DEVICES={phone:{w:390,h:664,label:'スマホ'},tablet:{w:820,h:1106,label:'iPad'},pc:{w:1440,h:790,label:'PC'}},DEV_KEY='sgcs-device-v1';
let device='full';try{device=localStorage.getItem(DEV_KEY)||'full'}catch{}if(!['full','phone','tablet','pc','trio'].includes(device))device='full';
function trioFrames(){return [...document.querySelectorAll('#device-trio iframe')]}
window.addEventListener('message',e=>{if(e.source===frameWin()&&e.data?.type==='sgcs-type-layout')for(const fr of trioFrames())fr.contentWindow?.postMessage(e.data,'*')});
function sendAllTo(w){const st=CS.getState();if(!w||!st.tokens)return;try{const layout=frameWin()?.swissTypeState?.();if(layout)w.postMessage({type:'sgcs-type-layout',layout},'*')}catch{}w.postMessage({type:'sgcs-palette',tokens:st.tokens,dark:st.dark,commit:false},'*');w.postMessage(posterMsg(st.poster),'*');w.postMessage({type:'sgcs-article',post:NOE_POSTS.find(p=>String(p.id)===articleSource)||null},'*');w.postMessage({type:'sgcs-chrome',hidden:true},'*')}
function buildTrio(){const box=$('device-trio');if(box.querySelector('iframe'))return;const src=$('article-frame').getAttribute('srcdoc');
 box.innerHTML=['phone','tablet','pc'].map(k=>`<div class="device-pane" data-k="${k}"><small></small><div class="vp"><iframe title="${DEVICES[k].label}の表示（見るだけ）" width="${DEVICES[k].w}" height="${DEVICES[k].h}"></iframe></div></div>`).join('');
 for(const f of box.querySelectorAll('iframe'))f.srcdoc=src}
function layoutDevices(){const host=document.querySelector('.article-host');if(!host)return;host.dataset.device=device;if(document.body.dataset.view!=='studio'&&host.clientWidth>40){host.style.setProperty('--park-w',host.offsetWidth+'px');host.style.setProperty('--park-h',host.offsetHeight+'px')}const fr=$('article-frame'),box=$('frame-box'),trio=$('device-trio');
 if(device==='trio'&&host.clientWidth>40){buildTrio();trio.hidden=false;const W=trio.clientWidth-32-32,H=trio.clientHeight-80-24,ks=['phone','tablet','pc'],ratio=ks.reduce((a,k)=>a+DEVICES[k].w/DEVICES[k].h,0),dh=Math.max(120,Math.min(H,W/ratio));
  for(const pane of trio.querySelectorAll('.device-pane')){const d=DEVICES[pane.dataset.k],k=dh/d.h,vp=pane.querySelector('.vp'),f=pane.querySelector('iframe');vp.style.width=Math.round(d.w*k)+'px';vp.style.height=Math.round(dh)+'px';f.style.width=d.w+'px';f.style.height=d.h+'px';f.style.transform=`scale(${k})`;pane.querySelector('small').textContent=`${d.label} ${d.w}×${d.h}・${Math.round(k*100)}%`}}
 else if(device!=='trio'){trio.hidden=true;trio.innerHTML=''}
 if(DEVICES[device]&&box.clientWidth>40){const d=DEVICES[device],k=Math.max(.1,Math.min(1,(box.clientWidth-32)/d.w,(box.clientHeight-80)/d.h));fr.style.width=d.w+'px';fr.style.height=d.h+'px';fr.style.transform=`scale(${k})`;fr.style.marginRight=`${d.w*(k-1)}px`;fr.style.marginBottom=`${d.h*(k-1)}px`}
 else if(!DEVICES[device]){for(const p of ['width','height','transform','marginRight','marginBottom'])fr.style[p]=''}
 for(const r of document.querySelectorAll('#device-set input'))r.checked=r.value===device;syncPanelButtons();syncHeroUI()}
$('device-set').addEventListener('change',e=>{if(e.target.name!=='device')return;device=e.target.value;try{localStorage.setItem(DEV_KEY,device)}catch{}if(device!=='trio'&&!view.active)view.show();layoutDevices();syncOuterTop()});
window.addEventListener('message',e=>{if(e.data?.type!=='sgcs-ready')return;const f=trioFrames().find(x=>x.contentWindow===e.source);if(f)setTimeout(()=>sendAllTo(f.contentWindow),60)});
{let t,lastView=document.body.dataset.view;const relay=()=>{clearTimeout(t);t=setTimeout(layoutDevices,60)};addEventListener('resize',relay);new MutationObserver(()=>{const v=document.body.dataset.view;if(v===lastView)return;lastView=v;const host=document.querySelector('.article-host');if(host)host.inert=v==='studio';layoutDevices()}).observe(document.body,{attributes:true,attributeFilter:['data-view','data-config']});document.querySelector('.article-host').inert=lastView==='studio';if(window.ResizeObserver)new ResizeObserver(relay).observe(document.querySelector('.article-host'))}
layoutDevices();
syncHeroUI();

// 見出しの取り消し・やり直し（クラやん 2026-12-07）：Color Studio の画面では配色の履歴、記事の画面では記事エディタの履歴（数値の変更も含む）を動かす
let articleHist={canUndo:false,canRedo:false};
const histTarget=()=>view.active?{canUndo:articleHist.canUndo,canRedo:articleHist.canRedo,undo:()=>{toFrame({type:'sgcs-hist-cmd',cmd:'undo'})},redo:()=>{toFrame({type:'sgcs-hist-cmd',cmd:'redo'})}}:null;
CS.setHistoryTarget(histTarget);
addEventListener('message',e=>{if(e.source!==frameWin()||e.data?.type!=='sgcs-hist')return;articleHist={canUndo:!!e.data.canUndo,canRedo:!!e.data.canRedo};CS.setHistoryTarget(histTarget)});
})();
