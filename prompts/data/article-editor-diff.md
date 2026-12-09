# 記事エディター：単体版と Color Studio の中の写しの違い

> 2026-12-10 07:45 クラやん（チャット）が作った。比べたもの：design-catalog main `6d1af42` の
> `templates/blog-article-editor/index.html`（単体版・185,961 バイト・1,884 行）と、
> `templates/color-studio/index.html` の `article-frame` の srcdoc を `tools/article_doc.py extract` で取り出したもの（写し・272,066 バイト・2,181 行）。
> 行の番号はこの2つのファイルのもの。扱いの決まりは `spec/ai/modular-apps.md` の 5。

## 扱いの一覧

記号：**正本**＝記事エディターの正本に入れる（あずま「全部残して新しい方に」）／**単体**＝単体版にだけあるので正本に残す／**つなぎ**＝Editorial Studio の `editor-link` へ（正本には差し込み口だけ）。

| # | 中身 | 写しの行 | 単体版の行 | 扱い |
| --- | --- | --- | --- | --- |
| D01 | 書体の太さ 100〜900、和文・欧文の代わりの書体、`--jp` の書体 | 8・16・20 | 8・16・20 | 正本 |
| D02 | Google Fonts の書体ライブラリ（Fonts タブ・パネル・`gf-dialog`・`GF` の処理・`ep-ff`/`ep-fw`・書き出しの `@import` と `gfExport`・`gfBoot`・`gfSyncRules`） | 827・830・836・1068〜1069・1371〜1448・1456〜1457・1462・1469・1478・1506・1602・1792・1857 | 827・830・836・1392〜1393・1401〜1402・1407・1414・1423〜1424・1452・1540・1728・1792 | 正本 |
| D03 | スマホでパネルを動かす・大きさを変える（`unsheet`・`moved`・`saveUI` の `mv`） | 776・1603・1606〜1608・1659・1664〜1665・1677〜1678・1694・1716 | 776・1541・1544・1595・1600〜1601・1613〜1614・1630・1652 | 正本 |
| D04 | 目次・記事内リンクを本番と同じになめらかに送り、`data-heading-active` を付ける | 1576〜1583 | なし | 正本 |
| D05 | 読んだ回数の ± ボタン（`sgcs-number`、つなぎの `bindStudioNumber`） | 540 ほか | 540 | 正本（`num-step` に名前を変え、つなぎから正本へ） |
| D06 | はみ出しチェックをツールバーからヘルプへ、2回タップの説明（つなぎの `sgcsTapGesture`） | 797・943 | 797・951 | 正本（2回タップは `chrome-toggle` に） |
| D07 | 選んだ所の印の色を `--soft` から | 1002 | 1010 | 正本 |
| D08 | 道具の部品の大きさなどの CSS | 689 | 689 | 正本（写しに合わせる） |
| D09 | 図版・動画・画像マップの印 `data-sgcs-art` と説明文 | 387・393・557 | 387・393・557 | 正本（`data-art` に名前を変える） |
| D10 | Noe Shiftica Journal の見た目（ロゴ・フッター・著者・`sgcs-noe-css` の記事の部分） | 57・273・593〜596・2088 | 57・273・593〜596 | 正本（あずま：単体の既定も Noe） |
| D11 | 起動時にドックとオプションを閉じる | 1858 | 1793 | 正本（設定 `startPanels`。単体は開く） |
| D12 | ガラスの道具の見た目（`sgcs-noe-css` の後半） | 2089〜2097 | なし | 正本（`--sgcs-outer-top` の余白だけ設定 `outerTop` に） |
| S01 | ヒーロー画像の読み込み欄（`#hp-file`・`buildHeroPhoto`・`HP`） | なし | 78・906〜913・1233〜1250・1792 | 単体（設定 `heroPhotoPanel`） |
| G01 | 配色の状態（`studioPalette`・`studioDark`・`studioBusy`、`setColor` の中の `studioManual`、履歴・お気に入り・書き出しの `sgcs`） | 1082〜1083・1254・1726・1735・1780・1794・1802・1834 | 1088・1275・1662・1671・1716・1737・1769 | つなぎ（差し込み口 `on('color')`・`addStateField`・`addExportCSS`・`setColors`） |
| G02 | 文字組みを親とやり取り（`sgcs-type-layout`） | 1187・1205 | なし | つなぎ（`on('layout')`・`setLayout`） |
| G03 | SGCS v2 bridge（配色の受け取りと塗り、ポスター、ヒーローの絵、記事の差し替え、親への連絡） | 1863〜2084 | なし | つなぎ。ただし `bindStudioNumber`（D05）・`sgcsTapGesture`（D06）・`sgcsShowArticle`（→`loadArticle`）は正本へ |

## 行ごとの違い（機械で出したもの）

`=== replace single 8-8 | copy 8-8` は「単体版の 8 行目が、写しの 8 行目に変わった」。`[insert] -'' +'…'` は足された文字。長い行は途中で切ってある。全部を見るときは、上の2つのファイルを `diff` で比べる。

```
=== replace single 8-8 | copy 8-8
   [insert] -''  +'100;200;300;'
   [insert] -''  +'600;'
   [insert] -''  +'00;9'
   [insert] -''  +'100;200;300;'
   [insert] -''  +'600;'
   [insert] -''  +'00;8'
=== replace single 16-16 | copy 16-16
   [insert] -''  +'"Yu Gothic",Meiryo,system-ui,'
   [insert] -''  +',"Hiragino Sans",Arial,system-ui'
=== replace single 20-20 | copy 20-20
   [insert] -''  +'font-family:var(--jp);'
=== insert single 35-34 | copy 35-35
  + 
=== replace single 57-57 | copy 58-58
   [replace] -'R'  +'Noe Shiftic'
   [delete] -'ster'  +''
=== delete single 78-78 | copy 79-78
  - #hp-file{display:block;width:100%;font-size:12px;margin:0 0 8px}
=== replace single 273-273 | copy 273-273
   [replace] -'R'  +'Noe Shiftic'
   [delete] -'ster'  +''
   [delete] -'<br>デザインとタイポグラフィの記録'  +''
=== replace single 387-387 | copy 387-387
   [insert] -''  +'data-sgcs-art="picture"'
   [replace] -'灰'  +'パレットの'
   [delete] -'の地に橙の円と、黒と緑の帯'  +''
   [replace] -'組んだ'  +'構成した'
=== replace single 393-393 | copy 393-393
   [insert] -''  +'data-sgcs-art="video"'
=== replace single 540-540 | copy 540-540
   [insert] -''  +'div class="sgcs-number"><button type="button" data-sgcs-step="-1" aria-label="読んだ回数を減らす">−</button><'
   [insert] -''  +'button type="button" data-sgcs-step="1" aria-label="読んだ回数を増やす">+</button><'
   [insert] -''  +'</div>'
=== replace single 557-557 | copy 557-557
   [insert] -''  +'data-sgcs-art="map"'
   [replace] -'左が緑、右が橙'  +'2色'
=== replace single 593-594 | copy 593-594
  - <a class="mark" href="#top">Raster<small style="color:rgba(255,255,255,.7)">Journal</small></a>
  - <address>Raster Journal 編集部<br>連絡先は見本のため省略</address>
  + <a class="mark" href="#top">Noe Shiftica<small style="color:var(--sgcs-on-band,#fff)">Journal</small></a>
  + <address>Noe Shiftica Journal 編集部</address>
=== replace single 596-596 | copy 596-596
   [replace] -'R'  +'Noe Shiftic'
   [delete] -'ster'  +''
   [delete] -'（見本）'  +''
=== replace single 689-689 | copy 689-689
   [insert] -''  +'wi'
   [insert] -''  +'th:30px;he'
   [replace] -'s'  +'ght:30'
   [replace] -'lay:none'  +'x'
=== replace single 776-776 | copy 776-776
   [insert] -''  +':not(.moved)'
=== replace single 797-797 | copy 797-797
   [delete] -'<button class="ib" id="tg-ovf" data-tip="はみ出しチェック" data-key="" aria-label="はみ出しチェック"><svg viewBox="0 0 24 24"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></sv…(+11)'  +''
=== replace single 827-827 | copy 827-827
   [insert] -''  +'<button role="tab" data-t="fonts">Fonts</button>'
=== replace single 830-830 | copy 830-830
   [insert] -''  +'<div class="pn" data-p="fonts" hidden><b>FONT / LIBRARY</b><p class="msg">書体・ウェイトを選んでWebフォントを読み込む。</p><button class="sb pri" id="font-library-open">フォントを探す</button><p class="msg" id="font-installed"></p><div id="font-loaded-list"></div></div>'
=== replace single 836-836 | copy 836-836
   [insert] -''  +'<div class="fontbar">'
   [insert] -''  +'/select><button type="button" class="sb" id="font-'
   [insert] -''  +'en">Google Fon'
   [replace] -'i'  +'s ＋</butt'
   [insert] -''  +'</div><p class="msg" id="font-status" role="status">既定：Noto Sans JP /'
   [delete] -'o'  +''
   [delete] -'tion'  +''
   [delete] -'<option>Noto Sans JP</option><option>Helvetica Neue</option><option>Georgia</option></select>'  +''
=== delete single 906-913 | copy 906-905
  - <details class="grp" open><summary>ヒーロー画像<span class="sp"></span><button class="sb" id="hp-reset" type="button">戻す</button></summary>
  - <input id="hp-file" type="file" accept="image/*" aria-label="ヒーロー画像を読み込む">
  - <div class="g2"><label class="fld"><span class="fl" data-scrub="hp-x">横</span><input id="hp-x" inputmode="decimal" autocomplete="off"><em>%</em></label>
  - <label class="fld"><span class="fl" data-scrub="hp-y">縦</span><input id="hp-y" inputmode="decimal" autocomplete="off"><em>%</em></label></div>
  - ...8 lines
=== replace single 951-951 | copy 943-943
   [insert] -''  +'<p>タッチ画面：記事の操作部品以外を2回タップするとツールバーを表示／非表示。</p><button class="sb" id="tg-ovf" type="button">はみ出しチェック</button>'
=== replace single 1010-1010 | copy 1002-1002
   [insert] -''  +'getComputedStyle(document.documentElement).getPropertyValue('
   [insert] -''  +"--soft').t"
   [replace] -'gb'  +"im()||'tr"
   [replace] -'(255,91,4,.25)'  +'nsparent'
=== insert single 1076-1075 | copy 1068-1069
  + <dialog id="gf-dialog" class="ui gf-dialog"><div class="gf-head"><div><small>TYPE / LIBRARY</small><h2>Google Fonts</h2></div><button type="button" class="sb" id="gf-close">閉じる</button></div><div id="gf-catalog-view"><di…(+3039)
  + <style>.fontbar{display:flex;align-items:center;gap:6px}.fontbar select{flex:1}.fontbar button{flex:none;white-space:nowrap}.gf-dialog{width:min(850px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padd…(+2047)
=== replace single 1088-1088 | copy 1082-1083
  - const S=clone(DEF);S.view='scroll';
  + const S=clone(DEF);
  + let studioPalette=null,studioDark=false,studioBusy=false;S.view='scroll';
=== insert single 1192-1191 | copy 1187-1187
  + addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='sgcs-type-layout'&&okLay(e.data.layout)){readLay(e.data.layout);applyLay();syncNums()}});
=== insert single 1209-1208 | copy 1205-1205
  + if(window.parent!==window)parent.postMessage({type:'sgcs-type-layout',layout:{...L}},'*');
=== delete single 1233-1250 | copy 1230-1229
  - /* ヒーロー画像（クラやん 2026-12-09）：Color Studio のポスターで画像を読み込んだ時と同じく、モノトーンにしてポスターの位置に置き、横・縦・大きさ・回転を調整する。画像はメモリだけに持つ */
  - const HP={src:'',x:0,y:0,s:100,r:0},HP0={x:0,y:0,s:100,r:0};
  - function heroPhoto(){const fig=document.querySelector('.hero .poster');if(!fig)return;if(!heroPhoto.orig)heroPhoto.orig=fig.innerHTML;
  - if(!HP.src){fig.innerHTML=heroPhoto.orig;return}
  - ...18 lines
=== replace single 1275-1275 | copy 1254-1254
   [insert] -''  +');studioManual(k,h'
   [insert] -''  +'&&!studioBusy'
=== replace single 1392-1393 | copy 1371-1448
  - const FAMS=['Inter Tight','Noto Sans JP','Helvetica Neue','Georgia'];
  - const famCSS=f=>f==='Noto Sans JP'?'"Noto Sans JP", "Hiragino Sans", sans-serif':f==='Georgia'?'Georgia, serif':`"${f}", "Helvetica Neue", Arial, sans-serif`;
  + 
  + const GF=new Map([["Noto Sans JP","sans-serif",1,"123456789"],["Noto Serif JP","serif",1,"23456789"],["Zen Kaku Gothic New","sans-serif",1,"34579"],["Zen Kaku Gothic Antique","sans-serif",1,"34579"],["M PLUS 1","sans-ser…(+1799)
  + const GF_LOADED=new Map(),GF_PENDING=new Map(),GF_LOCAL=['Helvetica Neue','Georgia'];
  + let gfCurrent='Noto Sans JP',gfLimit=24,gfBusy=false,gfPreviewRequest=0;const GF_REGISTERED=new Map();let gfActionID=0,gfListID=0;const GF_SAVED=new Set();
  + ...78 lines
=== replace single 1401-1402 | copy 1456-1457
  - $('ep-ff').onchange=e=>{setProp('font-family',e.target.value?famCSS(e.target.value):'');commit('書体')};
  - $('ep-fw').onchange=e=>{setProp('font-weight',e.target.value);commit('ウェイト')};
  + $('ep-ff').onchange=e=>{const f=e.target.value,weights=gfWeights(f),w=+(rules[selector]?.['font-weight']||getComputedStyle(first()).fontWeight||400);gfApplyProperty(f,weights.includes(w)?w:weights.includes(400)?400:weigh…(+17)
  + $('ep-fw').onchange=e=>gfApplyWeight(e.target.value,selector);
=== replace single 1407-1407 | copy 1462-1462
   [insert] -''  +'++gfChangeID;++gfActionID;const d=rules[selector];if(d){'
   [insert] -''  +'delete d[p];if(b.data'
   [insert] -''  +".reset.includes('font-family'))delete d.font;if(!Object.keys(d).length)delete rules[selector]}applyRules();show"
   [insert] -''  +'s'
   [delete] -"p,''"  +''
=== replace single 1414-1414 | copy 1469-1469
   [insert] -''  +'++gfChangeID;++gfChangeID;++gfActionID;'
=== replace single 1423-1424 | copy 1478-1478
  - $('ep-ff').value=d['font-family']?(FAMS.find(f=>d['font-family'].includes(f))||''):'';
  - $('ep-fw').value=d['font-weight']||'';
  + gfOptions(gfFamily(d['font-family']),d['font-weight']);
=== replace single 1452-1452 | copy 1506-1506
   [insert] -''  +'gfSyncRules();'
=== insert single 1522-1521 | copy 1576-1583
  + /* 目次・記事内のリンク：本番（noe-shiftica の HeadingAnchorBehavior）と同じく、なめらかにその見出しへ送り、URL の # を書き換え、見出しに data-heading-active を付ける */
  + {const mark=t=>{document.querySelectorAll('[data-heading-active]').forEach(x=>{if(x!==t)x.removeAttribute('data-heading-active')});t.setAttribute('data-heading-active','')};
  + const go=(id,smooth)=>{const t=id&&document.getElementById(id);if(!t)return false;t.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'});mark(t);return true};
  + document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||inUI(a)||tool!=='browse')retu…(+3)
  + ...8 lines
=== replace single 1540-1541 | copy 1602-1603
  - const TT={props:'プロパティ',swatch:'スウォッチ',lay:'レイアウト',lib:'ライブラリ',hist:'履歴'};
  - function saveUI(){try{localStorage.setItem(UK,JSON.stringify({rx:rail.classList.contains('placed')?rail.style.left:'',ry:rail.classList.contains('placed')?rail.style.top:'',x:dock.style.left,y:dock.style.top,dw:dock.clas…(+229)
  + const TT={props:'プロパティ',swatch:'スウォッチ',lay:'レイアウト',lib:'ライブラリ',hist:'履歴',fonts:'Fonts'};
  + function saveUI(){try{localStorage.setItem(UK,JSON.stringify({rx:rail.classList.contains('placed')?rail.style.left:'',ry:rail.classList.contains('placed')?rail.style.top:'',x:dock.style.left,y:dock.style.top,dw:dock.clas…(+265)
=== replace single 1544-1544 | copy 1606-1608
  - function clampDock(){if(!dock.style.left||dock.hidden||small())return;const r=dock.getBoundingClientRect();dock.style.left=Math.round(Math.min(Math.max(0,r.left),Math.max(0,innerWidth-r.width)))+'px';dock.style.top=Math.…(+67)
  + /* スマホでは最初は画面の下に置く。動かす・大きさを変えると、その位置と大きさで置く（moved。あずま 2026-12-09） */
  + function unsheet(){if(dock.classList.contains('moved'))return;const r=dock.getBoundingClientRect();dock.classList.add('moved');Object.assign(dock.style,{left:Math.round(r.left)+'px',top:Math.round(r.top)+'px',right:'auto…(+49)
  + function clampDock(){if(!dock.style.left||dock.hidden||(small()&&!dock.classList.contains('moved')))return;const r=dock.getBoundingClientRect();dock.style.left=Math.round(Math.min(Math.max(0,r.left),Math.max(0,innerWidth…(+104)
=== replace single 1595-1595 | copy 1659-1659
   [insert] -''  +'bottom=dock.style.'
   [insert] -''  +",'moved'"
=== replace single 1600-1601 | copy 1664-1665
  - dragBar(dock,{area:t=>!!t.closest('.dh'),enabled:()=>!small(),vis:40,
  - start(){dock.style.right='auto'},move(l,t){dock.style.left=l+'px';dock.style.top=Math.max(topSafe(),t)+'px'},end:saveUI});
  + dragBar(dock,{area:t=>!!t.closest('.dh'),enabled:()=>true,vis:40,
  + start(){unsheet();dock.style.right='auto'},move(l,t){dock.style.left=l+'px';dock.style.top=Math.max(topSafe(),t)+'px'},end:saveUI});
=== replace single 1613-1614 | copy 1677-1678
  - const place=(l,t)=>{const r=dock.getBoundingClientRect();dock.style.right='auto';dock.style.left=Math.round(Math.min(Math.max(4,l),Math.max(4,innerWidth-r.width-4)))+'px';dock.style.top=Math.round(Math.min(Math.max(4,t),…(+35)
  - let st=null;const begin=(x,y,tg)=>{if(small()||dock.hidden||tg.closest(NO))return null;const r=dock.getBoundingClientRect();return {x,y,l:r.left,t:r.top,mode:'wait',top:dock.querySelector('.dbody')?.scrollTop||0}};
  + const place=(l,t)=>{unsheet();const r=dock.getBoundingClientRect();dock.style.right='auto';dock.style.left=Math.round(Math.min(Math.max(4,l),Math.max(4,innerWidth-r.width-4)))+'px';dock.style.top=Math.round(Math.min(Math…(+61)
  + let st=null;const begin=(x,y,tg)=>{if(dock.hidden||tg.closest(NO))return null;const r=dock.getBoundingClientRect();return {x,y,l:r.left,t:r.top,mode:'wait',top:dock.querySelector('.dbody')?.scrollTop||0}};
=== replace single 1630-1630 | copy 1694-1694
   [delete] -'if(small())return;'  +''
   [insert] -''  +'();unsheet'
=== replace single 1652-1652 | copy 1716-1716
   [insert] -''  +'const mv=!small()||s.mv===true;'
   [delete] -'!s'  +''
   [replace] -'all()'  +'v'
   [insert] -''  +";if(s.mv){dock.classList.add('moved');dock.style.bottom='auto';if(!s.dw)dock.style.width=''}"
   [delete] -'!s'  +''
   [replace] -'all()'  +'v'
=== replace single 1662-1662 | copy 1726-1726
   [insert] -''  +'sgcs:clone(studioPalette),sgcsDark:studioDark,'
=== replace single 1671-1671 | copy 1735-1735
   [insert] -''  +'studioBusy=true;try{'
   [insert] -''  +");restoreStudio(s.sgcs,s.sgcsDark)}finally{studioBusy=false}if(xsrc==='cur')showCode("
=== replace single 1716-1716 | copy 1780-1780
   [insert] -''  +'sgcs:clone(studioPalette),sgcsDark:studioDark,'
=== replace single 1728-1728 | copy 1792-1792
   [insert] -''  +'\'@import url("https://fonts.googleapis.com/css2?family=Inter+Tight:wght@100;200;300;400;500;600;700;800;900&family=Noto+Sans+JP:wght@100;200;300;400;500;600;700;800;900&display=swap");\',gfExport(st.rules),'
=== insert single 1730-1729 | copy 1794-1794
  + if(validStudio(st.sgcs))L.push('', '/* SGCS generated palette */',studioCss(st.sgcs,st.sgcsDark));
=== replace single 1737-1737 | copy 1802-1802
   [insert] -''  +',sgcs:st.sgcs||null,sgcsDark:!!st.sgcsDark'
=== replace single 1769-1769 | copy 1834-1834
   [insert] -''  +'studioBusy=true;try{'
   [insert] -''  +"restoreStudio(f.sgcs,f.sgcsDark)}finally{studioBusy=false}if(xsrc==='cur')showCode();"
=== replace single 1792-1793 | copy 1857-1858
  - buildPG();buildColors();buildSelColor();buildProps();buildLay();buildHeroPhoto();buildDock();buildHist();buildExport();buildFavs();
  - initUI();initBars();addGrips();applyLay();for(const k of Object.keys(KL))setColor(k,S[k],true);renderFavs();note();applyRules();showProps();syncNums();setTool('browse');
  + gfBoot();buildPG();buildColors();buildSelColor();buildProps();buildLay();buildDock();buildHist();buildExport();buildFavs();
  + initUI();initBars();addGrips();applyLay();for(const k of Object.keys(KL))setColor(k,S[k],true);renderFavs();note();applyRules();showProps();syncNums();setTool('browse');showDock(false);$('opt').hidden=true;
=== insert single 1798-1797 | copy 1863-2084
  + 
  + /* SGCS v2 bridge. Keeps the original editor's inspector, layout, grid, history and library. */
  + const studioKeys=['background','foreground','muted','border','notice','link','band','onBand','accent','heroAccent','primary','secondary','tertiary','fourth','white','black','button','onButton','noticeEdge','onNotice'];
  + function validStudio(p){return !!p&&typeof p==='object'&&studioKeys.every(k=>isHex(p[k]))}
  + ...222 lines
=== insert single 1801-1800 | copy 2088-2097
  + <style id="sgcs-noe-css">.site nav,.site search,.hero .crumb,.hero .sample{display:none!important}.prose figure img{display:block;max-width:100%;height:auto}.prose figure video{display:block;width:100%;height:auto}.noe-t…(+8046)
  + /* Embedded preview chrome: compact glass, with article content unchanged. */
  + :root{--sgcs-outer-top:58px;--g-bg:rgba(250,250,252,.68);--g-bd:rgba(120,120,120,.2);--g-hi:rgba(255,255,255,.5);--g-ink:#1d1d1f;--g-mute:#59595e;--g-fill:rgba(0,0,0,.06);--g-fill2:rgba(0,0,0,.1);--g-sep:rgba(0,0,0,.12)}
  + :root[data-theme=dark]{--g-bg:rgba(30,30,34,.7);--g-bd:rgba(255,255,255,.16);--g-hi:rgba(255,255,255,.08);--g-ink:#f5f5f7;--g-mute:#c1c1c6;--g-fill:rgba(255,255,255,.08);--g-fill2:rgba(255,255,255,.14);--g-sep:rgba(255,2…(+12)
  + ...10 lines
```
