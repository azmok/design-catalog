// Swiss-specific adapters. The palette itself stays immutable.
(function(root) {
  const D=ColorDistribution, C=CSCore;
  const names=['紙','墨','主色','副色'];
  const pct=n=>(n*100).toFixed(1)+'%';
  function report(el,state,reason,complex,method) {
    const {colors,target,actual}=state;
    state.contrast=C.contrast(colors.paper,colors.ink);
    const status=D.validate(state,complex);
    const bar=a=>a?'<div class="area-bar">'+D.keys.map(k=>
      `<i style="background:${colors[k]};width:${a[k]*100}%"></i>`).join('')+'</div>':'—';
    const m=D.metrics(target,actual);
    const rows=D.keys.map((k,i)=>`<tr><th>${names[i]}</th><td>${target?pct(target[k]):'—'}</td><td>${actual?pct(actual[k]):'—'}</td><td>${m?(100*m.delta[k]).toFixed(1):'—'}</td></tr>`).join('');
    const note=!actual?'同色の役割または画像の読込・画素取得制限で判別できません。':
      !target?'推奨なし。最適化の対象外です。':status==='Matched'?'面積の目標範囲内です。':reason;
    el.dataset.status=status;
    el.innerHTML=`<summary>面積　${status}</summary>推奨${bar(target)}推定${bar(actual)}
      <table><thead><tr><th>色</th><th>推奨</th><th>推定</th><th>差 pt</th></tr></thead><tbody>${rows}</tbody></table>
      その他 ${actual?pct(actual.other):'—'}　紙と墨 ${state.contrast.toFixed(2)} ∶ 1
      <br>${method}・OKLab<br>${note}${state.contrast<7?' 紙と墨が本文の基準未満です。':''}`;
    el.result=state;
    if (state.internal) {
      const extra=document.createElement('div');
      extra.textContent='4色内の比　'+D.keys.map(k=>pct(state.internal[k])).join(' / ');
      if (state.design) extra.textContent+='　帯の矩形 '+pct(state.design[state.lead]);
      el.append(extra);
    }
  }
  async function gallery(panel,tab,p,sets,E,photo,active) {
    const {target,swap,lead}=D.plan(p);
    const area=swap?{...target,primary:target.secondary,secondary:target.primary}:target;
    const mapped=swap?{...p,primary:p.secondary,secondary:p.primary,tintP:p.tintS,tintS:p.tintP}:p;
    const tk={background:p.paper,foreground:p.ink,primary:mapped.primary,secondary:mapped.secondary,
      tertiary:mapped.tintP,fourth:mapped.tintS,muted:p.mute};
    const jobs=[];
    const tile=(id,w,h,label)=>{
      jobs.push({id,w,h});
      return `<figure style="margin:0" class="${tab==='sets'?'sv':'tile'}"><div class="work" ${tab==='poster'?'data-t="'+id+'"':''} style="aspect-ratio:${w}/${h}"></div><figcaption>${label}</figcaption><details class="areas"></details></figure>`;
    };
    panel.innerHTML=tab==='sets'?`<div class="sets">${sets.map(x=>
      `<section class="set"><h3><span>${String(x.no).padStart(2,'0')}</span>${x.name}</h3><p>${x.what}</p><div class="two">${tile(x.id,600,840,'600 × 840')}${tile(x.id,1440,900,'1440 × 900')}</div></section>`).join('')}</div>`:
      `<div class="grid3">${tab==='poster'?Object.entries(PosterKit.TYPES).map(([id,t])=>tile(id,600,840,id==='plain-photo'?'原画像（見本）':t.label)).join(''):
        FormKit.FORMS.map(f=>tile(f.id,600,600,f.name)).join('')}</div>`;
    const nodes=panel.querySelectorAll('.work');
    await document.fonts.ready;
    for (const [i,{id,w,h}] of jobs.entries()) {
      if (!active()) return;
      const el=nodes[i], output=el.parentNode.querySelector('details');
      el.style.background=p.paper;
      const render=step=>{
        if (tab==='sets') return SwissSets.render(id,p,{area:target,w,h,step},C,FormKit);
        if (tab==='form') {
          const tokens=E.toFormKit(mapped);
          if (id==='edge-text' && C.contrast(p.paper,tokens.primary)>=4.5) tokens.ink=tokens.primary;
          if (['type-interleave','giant-type'].includes(id) && C.contrast(p.paper,tokens.primary)<3) tokens.primary=p.ink;
          return FormKit.render(id,{tokens,area,step});
        }
        const reverse=step<0, tokens=reverse?{...tk,primary:tk.secondary,secondary:tk.primary,tertiary:tk.fourth,fourth:tk.tertiary}:tk;
        const readable=C.contrast(tokens.primary,p.paper)>=4.5?tokens.primary:p.ink;
        return PosterKit.render(id,tokens,{three:false,noise:id.startsWith('swiss-')?'none':undefined,
          readable,surface:tokens.primary,photo:{plain:photo},original:true,
          amount:target?Math.min(.65,target[lead]*Math.abs(step)):undefined});
      };
      const complex=tab==='poster'||/glass|pixel|reeded|extruded|overlap|duotone|mask|interleave/.test(id);
      try {
        const result=await D.optimize(render,p,C,active,
          tab==='poster' && id!=='plain-photo' ? [1,.7,1.35,-1] :
          tab==='form' && ['color-field','module-grid'].includes(id) ? [1] : [1,.7,1.35]);
        if (!active()) return;
        el.style.aspectRatio=result.w+'/'+result.h;
        el.innerHTML=result.svg;
        const {svg,...stats}=result;
        report(output,stats,id==='plain-photo'?'写真の原色と縦横比を保持。画像の大きさだけを調整。':
          complex?'素材・濃淡・重なりと構図を保持。中間色はその他に含みます。':
          '字の大きさ・余白や線の密度に上限があります。',complex,'縮小 SVG');
      } catch {
        if (active()) { el.textContent='描画できません'; report(output,D.plan(p),'',complex,'SVG'); }
      }
    }
  }
  function watch(panel,p,active) {
    const el=panel.querySelector('.doc,.ui'), hero=el.querySelector('.hero');
    const state=D.plan(p), a=state.target, k=state.lead;
    const output=document.createElement('details');
    output.className='areas';
    el.after(output);
    let frame=0, revision=0;
    const update=async()=>{
      if (!active()) return;
      const current=++revision;
      panel.dataset.pending='true';
      if (hero && a) {
        const body=el.offsetHeight-hero.offsetHeight;
        const r=Math.min(.48,a[k]);
        hero.style.minHeight=Math.round(body*r/(1-r))+'px';
      }
      let measured=await D.html(el,p,C);
      if (!active() || current!==revision) return;
      if (hero && a && measured && measured.actual[k]<a[k]-.005 && a[k]<.48) {
        const missing=Math.min(.05,a[k]-measured.actual[k]);
        const h=hero.offsetHeight+Math.round(el.offsetHeight*missing/(1-a[k]));
        hero.style.minHeight=Math.min(h,.95*(el.offsetHeight-hero.offsetHeight))+'px';
        measured=await D.html(el,p,C);
      }
      if (!active() || current!==revision) return;
      report(output,{...state,...measured,design:hero?{[k]:hero.offsetHeight/el.offsetHeight}:null},
        hero?'本文の組みと題の高さを優先。':'部品の役割と操作領域を優先。',true,'HTML 複製の画像');
      panel.dataset.pending='false';
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
    document.fonts.ready.then(schedule);
    if (!window.ResizeObserver) {
      window.addEventListener('resize',schedule);
      return {disconnect:()=>window.removeEventListener('resize',schedule)};
    }
    const observer=new ResizeObserver(schedule);
    observer.observe(hero?el.querySelector('main'):el);
    if (hero) observer.observe(hero.firstElementChild);
    return observer;
  }
  root.SwissPreview={gallery,watch};
})(globalThis);
