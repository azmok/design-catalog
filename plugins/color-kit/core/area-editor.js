// Color Kit: editable area budgets. All shares are integer percentages, keyed by
// immutable swatch IDs (not display roles). Rendering and UI are consumer concerns.
(function (root) {
  'use strict';
  const idsFor = count => ['white','black',...['primary','secondary'].slice(0,count)];
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  function normalize(values, ids) {
    const a=ids.map(id=>Number(values?.[id]));
    if (!a.length || a.some(v=>!Number.isFinite(v)||v<0) || !a.some(v=>v>0)) return null;
    const total=a.reduce((s,v)=>s+v,0);if(!Number.isFinite(total))return null;const exact=a.map(v=>v*100/total), whole=exact.map(Math.floor);
    const order=ids.map((_,i)=>i).sort((i,j)=>(exact[j]-whole[j])-(exact[i]-whole[i])||i-j);
    for(let i=0,n=100-whole.reduce((s,v)=>s+v,0);i<n;i++) whole[order[i]]++;
    return Object.fromEntries(ids.map((id,i)=>[id,whole[i]]));
  }
  function boundary(values,ids,index,delta) {
    const a=ids[index],b=ids[index+1], out={...values};
    if (!a||!b||!Number.isFinite(delta)) return out;
    const d=clamp(Math.round(delta),-out[a],out[b]);
    out[a]+=d; out[b]-=d; return out;
  }
  function setShare(values,ids,id,value) {
    if(!ids.includes(id)||!Number.isFinite(value)) return {...values};
    const n=clamp(Math.round(value),0,100),rest=ids.filter(k=>k!==id);
    if(!rest.length) return {[id]:100};
    const sum=rest.reduce((s,k)=>s+values[k],0), exact=rest.map(k=>(100-n)*(sum?values[k]/sum:1/rest.length)), whole=exact.map(Math.floor);
    const order=rest.map((_,i)=>i).sort((i,j)=>(exact[j]-whole[j])-(exact[i]-whole[i])||i-j);
    for(let i=0,r=100-n-whole.reduce((s,v)=>s+v,0);i<r;i++) whole[order[i]]++;
    return Object.fromEntries(ids.map(k=>[k,k===id?n:whole[rest.indexOf(k)]]));
  }
  function settings(value,count) {
    const ids=idsFor(count), p=value&&typeof value==='object'?value:{};
    const profile=['studio','swiss','personal'].includes(p.profile)?p.profile:'studio';
    const target=p.count===count?normalize(p.target,ids):null;
    return {profile,count,target,background:ids.includes(p.background)?p.background:null,foreground:ids.includes(p.foreground)?p.foreground:null};
  }
  function plan(swatches,target,locks,C) {
    const ids=Object.keys(swatches), weights=normalize(target,ids);
    if(!weights) throw Error('Invalid area target');
    const ranked=[...ids].sort((a,b)=>weights[b]-weights[a]||ids.indexOf(a)-ids.indexOf(b));
    const background=ids.includes(locks?.background)?locks.background:ranked[0];
    const cr=id=>C.contrast(swatches[background],swatches[id]);
    const remaining=ranked.filter(id=>id!==background);
    const neutral=remaining.filter(id=>['white','black'].includes(id)&&weights[id]>0&&cr(id)>=4.5).sort((a,b)=>cr(b)-cr(a));
    const readable=remaining.filter(id=>weights[id]>0&&cr(id)>=4.5);
    const foreground=ids.includes(locks?.foreground)?locks.foreground:neutral[0]||readable[0]||[...remaining].sort((a,b)=>cr(b)-cr(a))[0]||background;
    const accents=ranked.filter(id=>id!==background&&id!==foreground&&weights[id]>0);
    return {swatches:{...swatches},target:weights,background,foreground,accents,contrast:cr(foreground),warnings:[
      ...(cr(foreground)<4.5?['文字と背景のコントラストが4.5:1未満']:[]),
      ...(weights[background]===0||weights[foreground]===0?['0%の色が背景または文字に必要']:[])
    ]};
  }
  function tokens(p,original={}) {
    const c=id=>p.swatches[id], bg=c(p.background), fg=c(p.foreground), a=c(p.accents[0])||bg, b=c(p.accents[1])||a;
    return {...original,background:bg,foreground:fg,primary:a,secondary:b,tertiary:b,fourth:b,muted:fg};
  }
  function measure(rgba,p,C) {
    if(!rgba?.length) return null;
    const groups=[];
    for(const [id,hex] of Object.entries(p.swatches)){
      const h=hex.toUpperCase(), g=groups.find(x=>x.hex===h);
      if(g){g.ids.push(id);g.target+=p.target[id]}else groups.push({hex:h,ids:[id],target:p.target[id],ref:C.lab(h),n:0});
    }
    let other=0;const cache=new Map(),n=rgba.length/4;
    for(let i=0;i<rgba.length;i+=4){
      if(rgba[i+3]<250){other++;continue}
      const key=(rgba[i]<<16)+(rgba[i+1]<<8)+rgba[i+2];
      let k=cache.get(key);
      if(k===undefined){
        const v=C.lab('#'+key.toString(16).padStart(6,'0'));
        const ds=groups.map(g=>Math.hypot(...v.map((a,j)=>a-g.ref[j])));
        const min=Math.min(...ds);k=min<.055&&ds.indexOf(min)===ds.lastIndexOf(min)?ds.indexOf(min):-1;cache.set(key,k);
      }
      if(k<0)other++;else groups[k].n++;
    }
    const result=groups.map(({hex,ids,target,n:count})=>({hex,ids,target,actual:count/n*100,delta:count/n*100-target}));
    return {groups:result,other:other/n*100,error:(result.reduce((s,g)=>s+Math.abs(g.delta),0)+other/n*100)/2};
  }
  // Profiles keep reference statistics distinct from design recommendations.
  // Swiss: color-kit/swiss/model.json, usage.areaByAccents (n=44/38/18).
  // Personal: form-kit/swiss/research/color-patterns-data.json, flat=true,
  // sources pinterest/drive/raindrop, one or two accents >=2% (n=18/30/37).
  const profiles={
    swiss:[[.6114,.1587,0,0,44,.23],[.3524,.0625,.4183,0,38,.1668],[.278,.1288,.2825,.1253,18,.1855]],
    personal:[[.676628,.178950,0,0,18,.144422],[.481873,.069087,.278640,0,30,.170400],[.360773,.100249,.261895,.127527,37,.149557]]
  };
  function recommend(profile,count,dark=false) {
    const a=profiles[profile]?.[count];if(!a)return null;
    const values={white:a[dark?1:0],black:a[dark?0:1],primary:a[2],secondary:a[3]};
    return {target:normalize(values,idsFor(count)),samples:a[4],excludedOther:a[5]*100};
  }
  const API={idsFor,normalize,boundary,setShare,settings,plan,tokens,measure,recommend};
  if(typeof module!=='undefined'&&module.exports)module.exports=API;
  root.ColorArea=Object.freeze(API);
})(typeof window!=='undefined'?window:globalThis);
