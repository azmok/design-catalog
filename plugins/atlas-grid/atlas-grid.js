/* Atlas Grid v1.0.0 — Swiss Grid System Atlas の区画と線を計算して、SVG の絵にする部品。クラやん（claude-code）2027-01-01・DC#026 Phase 1
   画面に触らない（DOM を読まない・書かない）。数字を渡すと、区画・線・いちばん近い Baseline とのずれ・絵の文字列を返す。
   単位はぜんぶページの CSS px。丸めるのは描くときだけ。用語は design-systems/visual-design/swiss-design/foundations/README.md の Atlas に合わせる */
(function(root){'use strict';
const VERSION='1.0.0',MIN_X=8,EPS=1e-6;
const ok=(v,min)=>Number.isFinite(v)&&v>=min;
/* 1枚の版面。left・top は Type Area の左上、n は Column の数、gap は Column Gutter、L は Leading、rowLines・gapLines は Row と Row Gutter の高さ（L の数） */
function layout(o){
  const {left,top,bottom,width,n,gap=0,L,rowLines=8,gapLines=1}=o,cw=(width-(n-1)*gap)/n;
  if(!Number.isInteger(n)||n<1||!ok(gap,0)||!ok(cw,EPS)||!ok(L,EPS)||!ok(rowLines,EPS)||!ok(gapLines,0)||!Number.isFinite(left)||!ok(bottom-top,0))return null;
  return Object.freeze({left,top,bottom,width,right:left+width,n,gap,cw,L,H:rowLines*L,RG:gapLines*L});
}
const columns=g=>Array.from({length:g.n},(_,i)=>{const x=g.left+i*(g.cw+g.gap);return {i,x,right:x+g.cw}});
/* 最後の Row は版面の下端で切る。分割は切る前の高さ H で数える */
function rows(g){const out=[],per=g.H+g.RG;for(let i=0,y;(y=g.top+i*per)<g.bottom-EPS;i++)out.push({i,y,bottom:Math.min(y+g.H,g.bottom)});return out}
/* Subdivision Line（0<j<X）。Column Gutter の中には引かない */
const xLines=(g,X)=>columns(g).flatMap(c=>Array.from({length:Math.max(0,X-1)},(_,j)=>({x:c.x+(j+1)*g.cw/X,col:c.i,j:j+1})));
/* Baseline Grid (Row Y)（0<k<Y）。Row Gutter の中には引かない */
const yLines=(g,Y)=>rows(g).flatMap(r=>Array.from({length:Math.max(0,Y-1)},(_,k)=>({y:r.y+(k+1)*g.H/Y,row:r.i,k:k+1})).filter(l=>l.y<r.bottom-EPS));
/* Baseline Grid (Text)：版面の上端から L ごと。Row で数え直さない。through が偽なら、Row Gutter の内側（縁は含めない）の線だけ外す */
function textLines(g,through=true){
  const out=[],per=g.H+g.RG;
  for(let k=0,y;(y=g.top+k*g.L)<=g.bottom+EPS;k++){const at=(y-g.top)%per;if(through||at<=g.H+1e-3||at>=per-1e-3)out.push({y,k})}
  return out;
}
/* いちばん近い Baseline とのずれ。正は下。y は測った基準線 */
function score(g,y){const k=Math.round((y-g.top)/g.L),target=g.top+k*g.L;return {k,target,error:y-target}}
/* いちばん近い Column の左端とのずれ。正は右 */
function startOf(g,x){return columns(g).map(c=>({col:c.i,target:c.x,error:x-c.x})).reduce((a,b)=>Math.abs(b.error)<Math.abs(a.error)?b:a)}
/* X の線の間隔と、細かすぎて隠すか。scale は指の拡大 */
function density(g,X,scale=1,reveal=false){const step=g.cw/X;return {step,hidden:X>1&&!reveal&&step*scale<MIN_X-EPS}}
/* 1/2・1/4・1/3 を強く出す（Atlas の getVLineStyle・getHLineStyle と同じ段） */
function rank(i,n){return n%2===0&&i===n/2?'half':n%4===0&&i%(n/4)===0?'quarter':n===12&&(i===4||i===8)?'third':'other'}
const V={half:['#961028',1.25,'6 3',.95],quarter:['#B51B32',.9,'3 3',.78],third:['#A6142A',.95,'6 2 1.5 2',.85],other:['#CC3A4B',.6,'2 2.5',.55]};
const H={half:['#C92A2A',.95,'',.85],quarter:['#C92A2A',.7,'',.62],third:['#C92A2A',.7,'',.62],other:['#C92A2A',.55,'',.42]};
/* 絵にする。show は {module,columnGutter,rowGutter,x,y,text,through,preview}（x・y は分割の数。0 か 1 なら線なし）。d は画素の密度 */
function svg(g,show,{id='atlas-grid',width,height,d=1,opacity=1}={}){
  const f=v=>+v.toFixed(4),px=v=>Math.round(v*d)/d,out=[];
  const pen=w=>Math.max(1,Math.round(w*d)),at=(v,w)=>f((Math.round(v*d-pen(w)/2)+pen(w)/2)/d);
  const box=(x,y,r,b)=>{const X=px(x),Y=px(y),W=px(r)-X,T=px(b)-Y;return W>0&&T>0?'M'+f(X)+' '+f(Y)+'h'+f(W)+'v'+f(T)+'h-'+f(W)+'z':''};
  const area=(k,p,fill,a,edge=0)=>p&&out.push('<path data-layer="'+k+'" d="'+p+'" fill="'+fill+'" fill-opacity="'+a+'"'+(edge?' stroke="'+fill+'" stroke-opacity="'+edge+'" stroke-width="'+f(1/d)+'"':'')+'/>');
  const line=(k,p,s)=>p&&out.push('<path data-layer="'+k+'" d="'+p+'" fill="none" stroke="'+s[0]+'" stroke-width="'+f(pen(s[1])/d)+'"'+(s[2]?' stroke-dasharray="'+s[2]+'"':'')+' stroke-opacity="'+s[3]+'"/>');
  const C=columns(g),R=rows(g);
  if(show.module)area('module',R.map(r=>C.map(c=>box(c.x,r.y,c.right,r.bottom)).join('')).join(''),'#E5484D',.13,.3);
  if(show.columnGutter)area('column-gutter',C.slice(1).map(c=>box(c.x-g.gap,g.top,c.x,g.bottom)).join(''),'#2F6F8F',.14,.45);
  if(show.rowGutter)area('row-gutter',R.map(r=>box(g.left,r.bottom,g.right,Math.min(r.y+g.H+g.RG,g.bottom))).join(''),'#8A6D1B',.16,.45);
  if(show.y>1){const by={};for(const l of yLines(g,show.y))(by[rank(l.k,show.y)]??=[]).push(l.y);for(const k in by)line('row-y',by[k].map(y=>'M'+f(g.left)+' '+at(y,H[k][1])+'H'+f(g.right)).join(''),H[k])}
  if(show.x>1){const by={};for(const l of xLines(g,show.x))(by[rank(l.j,show.x)]??=[]).push(l.x);for(const k in by)line('sub-x',by[k].map(x=>R.map(r=>'M'+at(x,V[k][1])+' '+f(r.y)+'V'+f(r.bottom)).join('')).join(''),V[k])}
  if(show.text)line('text',textLines(g,show.through!==false).map(l=>'M'+f(g.left)+' '+at(l.y,1)+'H'+f(g.right)).join(''),['#C92A2A',1,'',.9]);
  if(show.preview){
    const p=layout({left:g.left,top:g.top,bottom:g.bottom,width:g.width,n:show.preview,gap:g.gap,L:g.L});
    if(p){line('preview',columns(p).map(c=>box(c.x,p.top,c.right,p.bottom)).join(''),['#6741D9',1.5,'10 6',.9]);
      for(let y=p.top+96;y<p.bottom;y+=720)out.push('<g data-layer="preview-label"><rect x="'+f(p.left)+'" y="'+f(y)+'" width="'+f(Math.min(316,p.width))+'" height="22" fill="#6741D9"/><text x="'+f(p.left+8)+'" y="'+f(y+15)+'" fill="#fff" font-family="ui-monospace,monospace" font-size="12">PREVIEW '+show.preview+' Columns · not this layout</text></g>')}
  }
  return '<svg id="'+id+'" width="'+width+'" height="'+height+'" opacity="'+opacity+'">'+out.join('')+'</svg>';
}
root.AtlasGrid=Object.freeze({VERSION,MIN_X,layout,columns,rows,xLines,yLines,textLines,score,startOf,density,rank,svg});
if(typeof module==='object'&&module.exports)module.exports=root.AtlasGrid;
})(typeof window!=='undefined'?window:globalThis);
