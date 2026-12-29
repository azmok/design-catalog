/* Neu Kit — 型押し（.neu-press）とへこみ（.neu-sunk）の文字、彫ったリンク（a.neu-link）（クラやん claude-chat 2026-12-29）。
   字の大きさに合う SVG フィルターを作って付けるだけ。文字は本物のまま（選べる・読み上げられる）。色は relief.css の .rl-wall・.rl-hi が決めるので、配色や明るさを変えても作り直さない。
   このファイルが無ければ、ふつうの色の字になる。濃く残す割合は data-ink="0〜1"（書かなければ relief.css の --rl-keep） */
(function(){'use strict';
const NS='http://www.w3.org/2000/svg',made=new Map;let defs;
function filter(kind,size,ink){
  const key=[kind,size,ink].join('-').replace(/\./g,'_'),id='rl-'+key;if(made.has(key))return id;
  if(!defs){const s=document.createElementNS(NS,'svg');s.setAttribute('width',0);s.setAttribute('height',0);s.setAttribute('aria-hidden','true');s.style.cssText='position:absolute;width:0;height:0';defs=s.appendChild(document.createElementNS(NS,'defs'));document.body.append(s)}
  if(kind==='link')return link(key,id,size);
  const soft=kind==='sunk',thin=size<56,e=Math.min(2.4,Math.max(.6,size*(thin?.014:.017))),w=soft?1.7:1;  /* e＝壁の幅（px）。へこみは壁をなだらかに */
  const off=(k,b,out)=>`<feOffset in="a" dx="${(.7*e*k).toFixed(2)}" dy="${(.75*e*k).toFixed(2)}"/><feGaussianBlur stdDeviation="${b.toFixed(2)}" result="${out}"/>`;
  const cut=(a,b,c,o,out)=>`<feComposite in="${a}" in2="${b}" operator="out" result="m"/><feFlood class="rl-${c}" flood-opacity="${o}"/><feComposite in2="m" operator="in" result="${out}"/>`;
  const f=defs.appendChild(document.createElementNS(NS,'filter'));f.id=id;
  for(const [k,v] of Object.entries({x:'-5%',y:'-25%',width:'110%',height:'150%','color-interpolation-filters':'sRGB'}))f.setAttribute(k,v);
  f.innerHTML='<feOffset in="SourceAlpha" result="a"/>'
    +off(1.1*w,e*.32*w,'o1')+cut('a','o1','wall',soft?.5:.62,'wall')   /* 影の壁：くっきり */
    +off(2.8*w,e*1.7*w,'o2')+cut('a','o2','wall',soft?.32:.24,'fall')  /* 底に落ちる影：やわらかい */
    +off((thin?-1:-2.2)*w,e*.7*w,'o3')+cut('a','o3','hi',thin?.5:.95,'lit')  /* 光の壁：内側 */
    +off(1.4,e*.4,'o4')+cut('o4','a','hi',1,'rim')                     /* 縁の光：外側 */
    +off(-1.1,e*.8,'o5')+cut('o5','a','wall',.14,'lip')                /* 押されて沈む手前 */
    +`<feFlood class="rl-ink"${ink===''?'':` style="flood-opacity:${ink}"`}/><feComposite in2="a" operator="in" result="ink"/><feMerge>${['lip','rim','ink','lit','fall','wall'].map(n=>`<feMergeNode in="${n}"/>`).join('')}</feMerge>`;
  made.set(key,f);return id}
/* 文中のリンク：細い字なので、字の形は1画素も太らせず、内側に壁と影、外側の右下に縁の光だけを足す。大きさは字に比例 */
function link(key,id,size){
  const u=Math.min(2.2,size/16),n=v=>(v*u).toFixed(2),f=defs.appendChild(document.createElementNS(NS,'filter'));f.id=id;
  for(const [k,v] of Object.entries({x:'-15%',y:'-20%',width:'130%',height:'140%','color-interpolation-filters':'sRGB'}))f.setAttribute(k,v);
  const move=(x,y,b,out)=>`<feOffset in="SourceAlpha" dx="${n(x)}" dy="${n(y)}"/><feGaussianBlur stdDeviation="${n(b)}" result="${out}"/>`,inside=(o,c,a,out)=>`<feComposite in="SourceAlpha" in2="${o}" operator="out" result="m"/><feFlood class="rl-${c}" flood-opacity="${a}"/><feComposite in2="m" operator="in" result="${out}"/>`;
  f.innerHTML=move(.58,.65,.25,'o1')+inside('o1','deep',.97,'wall')+move(1.65,1.85,.75,'o2')+inside('o2','deep',.17,'fall')
    +move(.8,.9,.18,'o3')+'<feFlood class="rl-lip"/><feComposite in2="o3" operator="in"/><feComposite in2="SourceAlpha" operator="out" result="rim"/><feFlood class="rl-fill" result="k"/><feComposite in="SourceGraphic" in2="k" operator="in" result="fill"/><feMerge><feMergeNode in="rim"/><feMergeNode in="fill"/><feMergeNode in="fall"/><feMergeNode in="wall"/></feMerge>';
  made.set(key,f);return id}
function dress(el){const a=el.matches('a'),id=filter(a?'link':el.classList.contains('neu-sunk')?'sunk':'press',Math.round(parseFloat(getComputedStyle(el).fontSize)),el.dataset.ink??''),v=`url("#${id}")`+(a?' var(--rl-light,)':'');if(el.style.filter!==v)el.style.filter=v}
const all=(root=document)=>root.querySelectorAll('.neu-press,.neu-sunk,a.neu-link').forEach(dress);
window.NeuRelief={dress,refresh:all};
const boot=()=>{all();let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(all,80)})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
