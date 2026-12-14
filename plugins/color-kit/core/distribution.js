// Shared fractions. A missing observation never substitutes the design target.
(function(root) {
  'use strict';
  const keys = ['paper','ink','primary','secondary'];
  const record = fn => Object.fromEntries(keys.map((k,i)=>[k,fn(k,i)]));
  function normalize(area) {
    const a = record(k => Number(area?.[k] ?? 0));
    const sum = keys.reduce((s,k)=>s+a[k],0);
    return Number.isFinite(sum) && sum>0 && keys.every(k=>a[k]>=0) ? record(k=>a[k]/sum) : null;
  }
  function plan(p) {
    const colors = record(k=>p[k]), target = normalize(p.area);
    const swap = target?.secondary > target?.primary;
    return {colors,target,swap,lead:swap?'secondary':'primary',actual:null,
      constraints:{preservePrimary:true,preserveTypography:true,preserveAccessibility:true}};
  }
  function measure(rgba,colors,C,derived={}) {
    if (!rgba.length || new Set(keys.map(k=>colors[k].toLowerCase())).size!==4) return null;
    const refs = keys.map(k=>C.lab(colors[k]));
    const variants = Object.entries(derived).map(([k,color])=>[keys.indexOf(k),C.lab(color)]);
    const counts = [0,0,0,0,0], cache = new Map();
    let tinted=0, transparent=0;
    for (let i=0;i<rgba.length;i+=4) {
      if (rgba[i+3]<250) { counts[4]++; transparent++; continue; }
      const id=(rgba[i]<<16)+(rgba[i+1]<<8)+rgba[i+2];
      let index=cache.get(id);
      if (index===undefined) {
        const [l,a,b]=C.lab('#'+id.toString(16).padStart(6,'0'));
        const dist=([x,y,z])=>(l-x)**2+(a-y)**2+(b-z)**2;
        const ds=refs.map(dist), min=Math.min(...ds);
        index=min<.055**2 && ds.indexOf(min)===ds.lastIndexOf(min) ? ds.indexOf(min) : 4;
        // Keep derivatives in a separate tally. Paper-like tints must not inflate accent coverage.
        if (index===4 && variants.some(([,lab])=>dist(lab)<.012**2)) index=5;
        cache.set(id,index);
      }
      if (index===5) tinted++;
      counts[Math.min(index,4)]++;
    }
    const n=rgba.length/4, classified=n-counts[4];
    return {actual:{...record((k,i)=>counts[i]/n),other:counts[4]/n},
      internal:classified?record((k,i)=>counts[i]/classified):null,
      derived:tinted/n,transparent:transparent/n};
  }
  function metrics(target,actual) {
    if (!target || !actual) return null;
    const delta=record(k=>actual[k]-target[k]), abs=Object.values(delta).map(Math.abs);
    const sum=abs.reduce((s,x)=>s+x,0);
    return {delta,mae:sum/4,max:Math.max(...abs),tv:(sum+actual.other)/2,
      loss:abs.reduce((s,x)=>s+x*x,actual.other**2)};
  }
  function validate(result,complex) {
    const m=metrics(result.target,result.actual);
    if (!result.actual) return 'Unmeasured';
    if (!m || result.actual.other>.05 || result.contrast<7) return 'Constrained';
    if (keys.every(k=>Math.abs(m.delta[k])<=(complex ? .05 : k==='secondary' ? .02 : .03))) return 'Matched';
    return m.max<=.08?'Approximate':'Constrained';
  }
  async function raster(svg,w,h,p,C,resolution) {
    try {
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=resolution;
      canvas.height=Math.max(1,Math.round(resolution*h/w));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return measure(ctx.getImageData(0,0,canvas.width,canvas.height).data,p,C,
        {primary:p.tintP,secondary:p.tintS});
    } catch { return null; }
  }
  // Clone computed styles into an isolated image. No controls or captions outside the work.
  async function html(el,p,C) {
    const copy=el.cloneNode(true), source=[el,...el.querySelectorAll('*')];
    [copy,...copy.querySelectorAll('*')].forEach((node,i)=>{
      const s=getComputedStyle(source[i]);
      node.style.cssText=Array.from(s,k=>k+':'+s.getPropertyValue(k)).join(';');
    });
    copy.style.margin='0';
    copy.style.outline='none';
    const {width:w,height:h}=el.getBoundingClientRect();
    const body=new XMLSerializer().serializeToString(copy);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${body}</foreignObject></svg>`;
    return raster(svg,w,h,p,C,Math.min(720,Math.ceil(w)));
  }
  // Deterministic bounded search, then remeasure only the winner.
  async function optimize(render,p,C,active,steps) {
    const state=plan(p);
    let best=null,initialLoss=null;
    for (const step of state.target?steps:[1]) {
      if (!active()) return null;
      const svg=await render(step);
      const [,w,h]=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      const sample=await raster(svg,w,h,p,C,108);
      const loss=metrics(state.target,sample?.actual)?.loss;
      if (!best) initialLoss=loss;
      if (!best || (loss!=null && (best.loss==null || loss<best.loss))) best={svg,w,h,step,loss};
      if (loss==null || loss<.0004) break;
    }
    if (!active()) return null;
    const final=await raster(best.svg,best.w,best.h,p,C,300);
    return {...state,...best,initialLoss,...final};
  }
  const api={keys,normalize,plan,measure,metrics,validate,raster,html,optimize};
  if (typeof module!=='undefined') module.exports=api;
  root.ColorDistribution=api;
})(globalThis);
