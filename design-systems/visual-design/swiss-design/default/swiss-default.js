/* 生成物：scripts/build_apps.py（scripts/swiss_default.py）が apps/article-editor/index.html から書き出す。手で直さない。 */
(function(run){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run()})(function(){
/* ===== 1. 既定値と縦の吸着（Article Editor の DEF・snapSections） ===== */
{
const DEF={primary:'#075056',accent:'#FF5B04',gridColor:'#2979FF',pg:{cols:false,cdiv:4,base:false,rows:false,B:14,off:0,L:12,g:4,a:35,snap:true},lay:{m:35,mw:62,al:'right',h:2,type:'balanced',gridSync:true,face:'original'}};
const S=DEF,root=document.documentElement,article=document.querySelector('.prose');
const r2=v=>Math.round(v*1000)/1000;
if(article){
S.lay.m=parseFloat(getComputedStyle(article.parentElement).getPropertyValue('--m'))||S.lay.m; /* 密度：ページの .art{--m:40} を活かす */
root.dataset.mw=S.lay.mw;root.dataset.mal=S.lay.al;
article.parentElement.style.setProperty('--m',S.lay.m);
article.style.setProperty('--fhm',S.lay.h);
}
window.swissTypeState=()=>S.lay;
window.swissTypeGrid=v=>{if(S.lay.gridSync)S.pg.B=v.q};
const snapped=new Map(),disabledGrid=()=>false;
function snapSections(){
  const els=[...document.querySelectorAll('body>header,body>main,body>section,body>footer,.prose h2,.prose h3'+(S.lay.gridSync&&S.lay.type!=='legacy'?',.prose section>p':''))];
  /* 吸着をやり直すあいだ画面が動かないように（クラやん 2026-12-08）：画面の上から3割の所の要素の位置を覚えて戻す。ブラウザのスクロール固定（overflow-anchor）はこの間だけ止める */
  const de=document.documentElement,at=document.elementFromPoint(innerWidth/2,innerHeight*.3),an=at&&scrollY>=1?{el:at,y:at.getBoundingClientRect().top}:null;de.style.overflowAnchor='none';
  for(const e of snapped.keys())e.style.marginTop=snapped.get(e);
  snapped.clear();
  if(S.pg.snap&&!disabledGrid()){const B=S.pg.B,off=S.pg.off;for(const e of els){const top=e.getBoundingClientRect().top+scrollY,rem=((top-off)%B+B)%B;if(rem>.5&&B-rem>.5){const m=parseFloat(getComputedStyle(e).marginTop)||0;snapped.set(e,e.style.marginTop);e.style.marginTop=(m+B-rem)+'px'}}}
  if(an&&an.el.isConnected){const d=an.el.getBoundingClientRect().top-an.y;if(Math.abs(d)>.5)scrollBy(0,d)}requestAnimationFrame(()=>{de.style.overflowAnchor=''});
  
}
const snapLater=()=>{clearTimeout(snapLater.k);snapLater.k=setTimeout(snapSections,90)};
window.swissTypeRefresh=snapLater;
addEventListener('load',snapLater);
}
/* ===== 2. 図の幅（figures） ===== */
/* ---------- figures: room in grid columns → --xl / --xr ---------- */
(()=>{
  const de=document.documentElement,prose=document.querySelector('.prose');if(!prose)return;
  const figs=()=>[...prose.querySelectorAll('figure')].filter(f=>!f.querySelector('audio'));
  function ratio(f){const m=f.querySelector('img,video,svg,canvas,iframe');if(!m)return;
    let w=0,h=0;
    if(m.tagName.toLowerCase()==='svg'){const vb=m.viewBox&&m.viewBox.baseVal;if(vb&&vb.width){w=vb.width;h=vb.height}}
    else{w=+m.getAttribute('width')||m.naturalWidth||m.videoWidth||0;h=+m.getAttribute('height')||m.naturalHeight||m.videoHeight||0}
    if(w&&h)f.style.setProperty('--ar',`${w}/${h}`);
    if(m.tagName==='IMG'&&m.naturalWidth&&!/\.svg|image\/svg/.test(m.currentSrc||m.src))f.style.setProperty('--nat',m.naturalWidth+'px')}
  function layout(){
    const mwp=+(de.dataset.mw??62),al=de.dataset.mal||'right',vw=de.clientWidth;
    const grid=prose.parentElement,gs=getComputedStyle(grid),gr=grid.getBoundingClientRect();
    const gl=gr.left+(parseFloat(gs.paddingLeft)||0),gw=gr.width-(parseFloat(gs.paddingLeft)||0)-(parseFloat(gs.paddingRight)||0);
    const pr=prose.getBoundingClientRect(),rail=document.querySelector('.rail');
    const railLeft=rail&&getComputedStyle(rail).position==='sticky'&&rail.getBoundingClientRect().right<=pr.left+1;
    const tp=[...prose.querySelectorAll('section>p:not(.lead)')].find(p=>p.offsetWidth),fs=parseFloat(getComputedStyle(prose).fontSize)||16,mm=+getComputedStyle(grid).getPropertyValue('--m')||35;
    const tw=Math.min(pr.width,tp?tp.getBoundingClientRect().width:mm*fs);
    const n=+getComputedStyle(de).getPropertyValue('--cols')||12,G=parseFloat(gs.columnGap)||0,step=(gw-(n-1)*G)/n+G;
    const target=Math.max(tw,vw*mwp/100);
    /* 幅と位置を、使ってよい範囲 [L,R] の中で決める */
    const fit=(L,R)=>{
      let W=Math.min(target,Math.max(tw,R-L));if(W<=tw+.5)return [tw,0];
      let left=al==='center'?pr.left+tw/2-W/2:pr.left;left=Math.max(L,Math.min(left,R-W));
      /* 右へ広げるときは、右端をいちばん近い段の端（本文の右端より右）にそろえる。段の外（画面の端）まで出るときはそろえない */
      if(al!=='center'&&left+W<gl+gw-.5){const tr=pr.left+tw,ends=[];for(let i=1;i<=n;i++){const e=gl+i*step-G;if(e>=tr-.5&&e<=gl+gw+.5)ends.push(e)}
        if(ends.length){const want=left+W,e=ends.reduce((p,c)=>Math.abs(c-want)<Math.abs(p-want)?c:p);W=Math.max(tw,e-left)}}
      return [W,left-pr.left]};
    const [mw,mx]=fit(railLeft?pr.left:gl,gl+gw);           /* コード・表: ページの余白の内側 */
    const [fw,fx]=railLeft||target<=gw+.5?[mw,mx]:fit(0,vw); /* 図: ページの余白より広いときだけ画面の端まで（タブレット・スマホ） */
    prose.dataset.mcap=target>(railLeft?gl+gw-pr.left:vw)+.5?'1':'';
    prose.style.setProperty('--tw',Math.floor(tw)+'px');
    prose.style.setProperty('--mw',Math.floor(mw)+'px');prose.style.setProperty('--mx',Math.round(mx)+'px');
    prose.style.setProperty('--fw',Math.floor(fw)+'px');prose.style.setProperty('--fx',Math.round(fx)+'px');
    prose.style.setProperty('--pl',Math.round(pr.left)+'px');de.style.setProperty('--vw',de.clientWidth+'px');
    for(const f of figs())ratio(f);
    /* キャプションはページの余白の内側に（図が画面の端まで出ても文字は端に付けない） */
    for(const f of figs()){const r=f.getBoundingClientRect();f.style.setProperty('--cpl',Math.max(0,Math.round(gl-r.left))+'px');f.style.setProperty('--cpr',Math.max(0,Math.round(r.right-(gl+gw)))+'px')}
  }
  window.swissLayout=layout;
  let t;const later=()=>{clearTimeout(t);t=setTimeout(layout,60)};
  addEventListener('resize',later);addEventListener('orientationchange',later);
  for(const f of figs())for(const m of f.querySelectorAll('img,video'))m.addEventListener(m.tagName==='IMG'?'load':'loadedmetadata',later);
  layout();if(document.fonts)document.fonts.ready.then(layout);
})();
/* ===== 3. 表（plugins/table-fit） ===== */
/*<plugin:table-fit>*/
/* TableLayout — content-aware responsive table widths
 * Canonical implementation for design-systems/information-design/components/table.
 * Browser-only enhancement; semantic HTML table remains the source of truth.
 */
(function (root) {
  "use strict";
  if (root.TableLayout) return;

  const DEFAULTS = {
    mobileBreakpoint: 640, tabletBreakpoint: 1024,
    mobileShortChars: 5, mobileMixedChars: 5,
    mobileMaxWidth: 280, tabletMaxWidth: 420,
    desktopMaxWidth: 560, cellPadding: 24, extraWidth: true
  };
  const PRESETS = {
    id: { min: 56, max: 104, weight: 0.5 },
    number: { min: 72, max: 128, weight: 0.5 },
    date: { min: 104, max: 164, weight: 0.7 },
    status: { min: 88, max: 152, weight: 0.7 },
    text: { min: 144, max: 360, weight: 1 },
    longText: { min: 224, max: 560, weight: 2 }
  };
  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

  function graphemes(value) {
    const text = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
    return segmenter ? Array.from(segmenter.segment(text), p => p.segment) : Array.from(text);
  }
  function cellText(cell) {
    return String(cell && cell.textContent || "").replace(/\s+/g, " ").trim();
  }
  function percentile(values, ratio) {
    if (!values.length) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)];
  }
  function makeMeasurer(table) {
    const doc = table.ownerDocument;
    const canvas = doc.createElement("canvas");
    const ctx = canvas.getContext && canvas.getContext("2d");
    const sample = table.querySelector("tbody td, thead th, td, th");
    const style = sample && doc.defaultView.getComputedStyle(sample);
    const font = style
      ? [style.fontStyle, style.fontVariant, style.fontWeight, style.fontSize, style.fontFamily].join(" ")
      : "14px sans-serif";
    if (ctx) ctx.font = font;
    const size = style ? parseFloat(style.fontSize) || 14 : 14;
    return value => {
      if (ctx) return ctx.measureText(String(value == null ? "" : value)).width;
      return graphemes(value).reduce((sum, char) =>
        sum + (/[^\u0000-\u00ff]/.test(char) ? size : size * 0.56), 0);
    };
  }
  function readColumns(table) {
    const cells = [], lengths = [];
    Array.from(table.rows).forEach(row => {
      const inHead = row.parentElement && row.parentElement.tagName === "THEAD";
      let index = 0;
      Array.from(row.cells).forEach(cell => {
        const span = Math.max(1, cell.colSpan || 1);
        if (span === 1) {
          (cells[index] || (cells[index] = [])).push(cell);
          if (!inHead) (lengths[index] || (lengths[index] = [])).push(graphemes(cellText(cell)).length);
        }
        index += span;
      });
    });
    return { cells, lengths };
  }
  function calculate(table, options) {
    const opts = Object.assign({}, DEFAULTS, options || {});
    const read = readColumns(table);
    const measure = makeMeasurer(table);
    const win = table.ownerDocument.defaultView;
    const viewport = opts.viewportWidth || (win && win.innerWidth) || 1024;
    const device = viewport < opts.mobileBreakpoint ? "mobile"
      : viewport < opts.tabletBreakpoint ? "tablet" : "desktop";
    const columns = [];

    for (let i = 0; i < read.cells.length; i++) {
      const cells = read.cells[i] || [];
      const body = cells.filter(cell => !(cell.parentElement && cell.parentElement.parentElement &&
        cell.parentElement.parentElement.tagName === "THEAD"));
      const values = body.map(cellText);
      const lengths = values.map(value => graphemes(value).length);
      const widths = values.map(measure);
      const headers = cells.filter(cell => cell.parentElement && cell.parentElement.parentElement &&
        cell.parentElement.parentElement.tagName === "THEAD");
      const headerWidth = Math.max(0, ...headers.map(cell => measure(cellText(cell))));
      const maxChars = Math.max(0, ...lengths);
      const minChars = lengths.length ? Math.min(...lengths) : 0;
      const avgWidth = widths.length ? widths.reduce((a, b) => a + b, 0) / widths.length : 0;
      const p90Width = percentile(widths, 0.9);
      const maxContentWidth = Math.max(0, ...widths);
      const column = (opts.columns && opts.columns[i]) || {};
      const type = PRESETS[column.type] ? column.type : "text";
      const preset = PRESETS[type];
      const padding = column.cellPadding == null ? opts.cellPadding : column.cellPadding;
      let width, wrap = column.wrap !== false;

      if (device === "mobile") {
        if (!lengths.length) {
          width = headerWidth + padding;
          wrap = true;
        } else {
        const shortLimit = column.shortChars == null ? opts.mobileShortChars : column.shortChars;
        const mixedLimit = column.mixedChars == null ? opts.mobileMixedChars : column.mixedChars;
        if (maxChars <= shortLimit) {
          width = Math.max(1, maxContentWidth) + padding;
          wrap = false;
        } else if (minChars <= mixedLimit) {
          width = measure("あ".repeat(mixedLimit)) + padding;
          wrap = true;
        } else {
          width = Math.min(maxContentWidth, opts.mobileMaxWidth - padding) + padding;
          wrap = column.wrap !== false;
        }
        }
      } else {
        const min = column.minWidth == null ? preset.min : column.minWidth;
        const max = column.maxWidth == null
          ? Math.min(preset.max, device === "tablet" ? opts.tabletMaxWidth : opts.desktopMaxWidth)
          : column.maxWidth;
        const headerFloor = headerWidth + padding;
        const contentTarget = Math.max(avgWidth * 1.3, p90Width, headerWidth) + padding;
        width = Math.max(min, Math.min(max, contentTarget));
        width = Math.max(width, Math.min(headerFloor, max));
        wrap = column.wrap !== false;
      }
      if (column.width != null) width = column.width;
      if (column.mobileWidth != null && device === "mobile") width = column.mobileWidth;
      if (column.minWidth != null) width = Math.max(width, column.minWidth);
      if (column.maxWidth != null) width = Math.min(width, column.maxWidth);

      columns.push({
        index: i, key: column.key || null, type, width,
        minWidth: column.minWidth || 0,
        maxWidth: column.maxWidth || (device === "tablet" ? Math.min(preset.max, opts.tabletMaxWidth) : device === "desktop" ? Math.min(preset.max, opts.desktopMaxWidth) : Infinity),
        weight: column.weight || preset.weight, wrap,
        maxChars, minChars,
        avgChars: lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0,
        maxContentWidth, headerWidth
      });
    }

    const container = table.parentElement;
    const available = container ? container.clientWidth : viewport;
    let total = columns.reduce((sum, col) => sum + col.width, 0);
    if (opts.extraWidth && device !== "mobile" && available > total) {
      let spare = available - total;
      let active = columns.filter(col => col.width < col.maxWidth);
      while (spare > 1 && active.length) {
        const weightTotal = active.reduce((sum, col) => sum + col.weight, 0);
        let used = 0;
        active.forEach(col => {
          const add = Math.min(spare * col.weight / weightTotal, col.maxWidth - col.width);
          col.width += add;
          used += add;
        });
        if (used < 0.5) break;
        spare -= used;
        active = active.filter(col => col.width + 0.5 < col.maxWidth);
      }
      total = columns.reduce((sum, col) => sum + col.width, 0);
    }
    return { device, viewportWidth: viewport, availableWidth: available, tableWidth: Math.max(total, available), columns };
  }

  function ensureStyle(doc) {
    if (doc.getElementById("table-layout-style")) return;
    const style = doc.createElement("style");
    style.id = "table-layout-style";
    style.textContent = [
      "table[data-table-layout] { border-collapse: collapse; }",
      "table[data-table-layout] th, table[data-table-layout] td { box-sizing: border-box; }",
      "table[data-table-layout] .tl-wrap { white-space: normal !important; overflow-wrap: anywhere; word-break: normal; }",
      "table[data-table-layout] .tl-nowrap { white-space: nowrap !important; }"
    ].join("\n");
    (doc.head || doc.documentElement).appendChild(style);
  }
  function apply(table, layout) {
    if (!table || !layout) return layout;
    const doc = table.ownerDocument;
    ensureStyle(doc);
    table.setAttribute("data-table-layout", layout.device);
    table.style.tableLayout = "fixed";
    table.style.width = layout.tableWidth + "px";
    table.style.minWidth = "100%";

    let group = table.querySelector("colgroup[data-table-layout]");
    if (!group) {
      group = doc.createElement("colgroup");
      group.setAttribute("data-table-layout", "");
      table.insertBefore(group, table.firstChild);
    }
    while (group.children.length < layout.columns.length) group.appendChild(doc.createElement("col"));
    while (group.children.length > layout.columns.length) group.removeChild(group.lastChild);

    layout.columns.forEach((column, index) => {
      group.children[index].style.width = column.width + "px";
      group.children[index].style.minWidth = column.width + "px";
      Array.from(table.rows).forEach(row => {
        let logicalIndex = 0;
        Array.from(row.cells).forEach(cell => {
          if (logicalIndex === index && (cell.colSpan || 1) === 1) {
            const isHeader = row.parentElement && row.parentElement.tagName === "THEAD";
            const shouldWrap = isHeader || column.wrap;
            cell.classList.toggle("tl-wrap", shouldWrap);
            cell.classList.toggle("tl-nowrap", !shouldWrap);
          }
          logicalIndex += Math.max(1, cell.colSpan || 1);
        });
      });
    });
    return layout;
  }
  function fit(table, options) {
    const layout = calculate(table, options);
    apply(table, layout);
    return layout;
  }
  function auto(scope, options) {
    const doc = scope && (scope.ownerDocument || scope) || root.document;
    const selector = options && options.selector || "table";
    const target = scope && scope.querySelectorAll ? scope : doc;
    const tables = Array.from(target.querySelectorAll(selector));
    const cleanups = [];
    tables.forEach(table => {
      let frame = 0, lastSignature = "";
      const run = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = 0;
          const layout = calculate(table, options);
          const signature = layout.device + ":" + layout.columns.map(col => Math.round(col.width)).join(",");
          if (signature !== lastSignature) {
            apply(table, layout);
            lastSignature = signature;
          }
        });
      };
      run();
      const Mutation = doc.defaultView && doc.defaultView.MutationObserver;
      const Resize = doc.defaultView && doc.defaultView.ResizeObserver;
      const mutation = Mutation ? new Mutation(records => {
        const meaningful = records.some(record => {
          if (record.target.closest && record.target.closest("colgroup[data-table-layout]")) return false;
          const changed = [...Array.from(record.addedNodes || []), ...Array.from(record.removedNodes || [])];
          return !changed.length || changed.some(node =>
            !(node.nodeType === 1 && node.matches && node.matches("colgroup[data-table-layout]")));
        });
        if (meaningful) run();
      }) : null;
      if (mutation) mutation.observe(table, { subtree: true, childList: true, characterData: true });
      const resize = Resize ? new Resize(run) : null;
      if (resize && table.parentElement) resize.observe(table.parentElement);
      if (doc.defaultView) doc.defaultView.addEventListener("resize", run, { passive: true });
      cleanups.push(() => {
        if (mutation) mutation.disconnect();
        if (resize) resize.disconnect();
        if (doc.defaultView) doc.defaultView.removeEventListener("resize", run);
        if (frame) cancelAnimationFrame(frame);
      });
    });
    return {
      refit: () => tables.forEach(table => fit(table, options)),
      destroy: () => cleanups.forEach(cleanup => cleanup())
    };
  }
  root.TableLayout = { calculate, apply, fit, auto, version: "2.0.0" };
  root.TableFit = root.TableLayout;
})(typeof window !== "undefined" ? window : globalThis);

/*</plugin:table-fit>*/
/* ===== 3b. 表を当てる ===== */
/* 表：plugins/table-fit（TableLayout 2.0。古い TableFit の呼び方も使える） */TableFit.auto(document, { selector: '.tbl table, .noe-table table' });
/* ===== 4. 画面幅からの文字と行送り（swiss-type） ===== */
/* Responsive Type/Grid profile. 2026-12-06: Gyan, from Type/Grid Lab.
   35 / 40 em are measure caps, not guaranteed glyph counts. Geometry is CSS px, not physical screen size. */
function swissTypeCompute(vw,available,m=35,mode='balanced'){
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),A=Math.min(560,Math.max(0,available)),t=clamp((A-280)/280),desk=clamp((vw-1200)/240),legacy=mode==='legacy';
 let fs,ls,L;
 if(legacy){fs=clamp(14.5+1.5*(vw-360)/408,14.5,16);ls=.01+.02*(16/fs-1);const cpl=Math.min(available,m*fs)/fs;L=2*Math.round(fs*(1.55+.25*clamp((cpl-20)/16))/2)}
 else{fs=Math.round(4*((mode==='readable'?16:14+2*t)+2*desk))/4;ls=.01*clamp((A-350)/210);const N=Math.min(available,m*fs)/(fs*(1+ls)),extra=2*clamp((m-35)/5)*clamp((N-30)/9);L=2*Math.round(((mode==='readable'?26+2*t:22+6*t)+4*desk+extra)/2)}
 const q=L/2,measure=Math.min(available,m*fs);
 return {fs,ls,L,q,measure,cpl:measure/(fs*(1+ls)),h2:legacy?42:Math.max(Math.ceil(36/q),Math.round(42/q))*q,h3:legacy?28:Math.max(Math.ceil(24/q),Math.round(28/q))*q};
}
(function(){const de=document.documentElement;let tm;
function swissType(){
 const vw=de.clientWidth||innerWidth,pr=document.querySelector('.prose'),grid=pr?.parentElement,rs=getComputedStyle(de),gs=grid?getComputedStyle(grid):rs;
 const state=window.swissTypeState?.(),m=state?.m||parseFloat(gs.getPropertyValue('--m'))||35,mode=state?.type||rs.getPropertyValue('--type-profile').trim()||'balanced';
 const n=+rs.getPropertyValue('--cols')||12,q=rs.getPropertyValue('--rail').trim(),rail=q===''?3:+q,G=parseFloat(gs.columnGap)||0,inner=grid?.clientWidth||Math.min(1200,vw-2*Math.max(20,vw*.04));
 const available=Math.max(1,vw>1100?inner-rail*(inner+G)/n:inner);
 const v=swissTypeCompute(vw,available,m,mode);
 for(const [k,val] of Object.entries({'--fs':v.fs+'px','--B':v.L+'px','--b':v.q+'px','--ls':v.ls.toFixed(4)+'em','--h2-line':v.h2+'px','--h3-line':v.h3+'px'}))de.style.setProperty(k,val);
 de.dataset.cpl=v.cpl.toFixed(1);de.dataset.typeProfile=mode;window.swissTypeMetrics=v;
 window.swissTypeGrid?.(v);
 return v;
}
window.swissTypeCompute=swissTypeCompute;window.swissType=swissType;
function refresh(){swissType();window.swissLayout?.();window.swissTypeRefresh?.()}
function later(){clearTimeout(tm);tm=setTimeout(refresh,80)}
addEventListener('resize',later);addEventListener('orientationchange',later);document.fonts?.ready.then(later);refresh();
})();
});
