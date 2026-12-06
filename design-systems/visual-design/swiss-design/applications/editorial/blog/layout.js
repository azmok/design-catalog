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
    const tp=[...prose.querySelectorAll('section>p')].find(p=>p.offsetWidth),fs=parseFloat(getComputedStyle(prose).fontSize)||16,mm=+getComputedStyle(grid).getPropertyValue('--m')||35;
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

/* Optional baseline snapping adapted from the article editor. No editor state or overlays. */
(()=> {
  const root=document.documentElement;
  if(root.dataset.snap==='off')return;
  let timer;
  function snap(){
    const unit=14;
    const nodes=[...document.querySelectorAll('body>header,body>main,body>section,body>footer,.prose h2,.prose h3')];
    for(const el of nodes)el.style.marginTop='';
    for(const el of nodes){
      const top=el.getBoundingClientRect().top+scrollY;
      const rem=((top%unit)+unit)%unit;
      if(rem>.5&&unit-rem>.5)el.style.marginTop=(Math.round(((parseFloat(getComputedStyle(el).marginTop)||0)+unit-rem)*100)/100)+'px';
    }
  }
  const later=()=>{clearTimeout(timer);timer=setTimeout(snap,100)};
  addEventListener('resize',later);addEventListener('load',later);
  document.fonts?.ready.then(later);
  document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',later));
  later();
})();
