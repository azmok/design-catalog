/* Placement Core v1.2.0 — 配置のデータと計算（画面を持たない）。クラやん（claude-code）2027-01-01・DC#024
   何の仕組みか：部品をどれだけずらしたか（offsets）と、どの順に並べるか（orders）を、画面幅ごとに JSON で持つ。
   ここは入力も画面も知らない。アプリ固有のセレクタ・グローバル変数は読まない。契約は README.md と spec.json。 */
(function(root){'use strict';
const VERSION='1.2.0',FORMAT=1,ATTR='data-edit-id';
/* 幅の区分。CSS と JS で同じ条件を使い、700.5px のような小数の幅にも隙間を作らない */
const WIDTHS={phone:'(width <= 700px)',tablet:'(700px < width <= 1100px)',desktop:'(width > 1100px)'};
const widthOf=w=>w<=700?'phone':w<=1100?'tablet':'desktop';
const LIMIT=20000;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const ID=/^[a-z][a-z0-9]*(-[a-z0-9]+)+$/i,HASH=/^[0-9a-f]{64}$/,TAG=/^[a-z][a-z0-9-]*$/;
const sel=id=>'['+ATTR+'="'+id+'"]';
const round=v=>Math.round(v*100)/100||0;
const copy=o=>JSON.parse(JSON.stringify(o));

/* SHA-256。crypto.subtle は非同期で、読み込みの途中で使えないので持つ */
const K=[],H0=[];
{let n=2;const frac=x=>(x-Math.floor(x))*0x100000000|0,prime=p=>{for(let i=2;i*i<=p;i++)if(p%i===0)return false;return true};
 while(K.length<64){if(prime(n)){if(H0.length<8)H0.push(frac(Math.sqrt(n)));K.push(frac(Math.cbrt(n)))}n++}}
function sha256(text){
  const b=new TextEncoder().encode(text),n=b.length,len=((n+8>>6)+1)*64,d=new DataView(new ArrayBuffer(len)),h=H0.slice(),w=new Int32Array(64);
  for(let i=0;i<n;i++)d.setUint8(i,b[i]);
  d.setUint8(n,128);d.setUint32(len-8,Math.floor(n/0x20000000));d.setUint32(len-4,n<<3);
  const r=(x,k)=>x>>>k|x<<32-k;
  for(let o=0;o<len;o+=64){
    for(let i=0;i<16;i++)w[i]=d.getInt32(o+i*4);
    for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=w[i-16]+(r(a,7)^r(a,18)^a>>>3)+w[i-7]+(r(c,17)^r(c,19)^c>>>10)|0}
    let [A,B,C,D,E,F,G,I]=h;
    for(let i=0;i<64;i++){
      const t=I+(r(E,6)^r(E,11)^r(E,25))+(E&F^~E&G)+K[i]+w[i]|0,u=(r(A,2)^r(A,13)^r(A,22))+(A&B^A&C^B&C)|0;
      I=G;G=F;F=E;E=D+t|0;D=C;C=B;B=A;A=t+u|0;
    }
    [A,B,C,D,E,F,G,I].forEach((v,i)=>h[i]=h[i]+v|0);
  }
  return h.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
}

/* ---------- 部品の同定 ----------
   原文の木を1回たどり、要素ごとに「どこに（root と path）・何が（tag と指紋）」を控える。指紋は構造・属性・文字から作る。
   style・class・data-*・aria の状態など、画面が後から足す物は入れない。skip＝数えない要素、opaque＝中を見ない要素、attr＝その属性を使うか */
const UNSTABLE=/^(style|class|data-.*|open|hidden|inert|tabindex|contenteditable|value|checked|selected|aria-(current|selected|expanded|pressed|hidden))$/;
function index(el,name,o={}){
  const byPath=new Map(),byEl=new Map(),count=new Map();
  const walk=(e,path,parent)=>{
    const rec={el:e,root:name,path,tag:e.localName,parent,kids:[]};
    byPath.set(path.join('.'),rec);byEl.set(e,rec);
    const attrs=[...e.attributes].filter(a=>!UNSTABLE.test(a.name)&&(!o.attr||o.attr(e,a.name))).map(a=>a.name+'='+a.value).sort(),parts=[];
    if(!o.opaque||!o.opaque(e)){
      let i=0;
      for(const n of e.childNodes){
        if(n.nodeType===3){const t=n.data.replace(/\s+/g,' ');if(t.trim())parts.push('t'+t.trim())}
        else if(n.nodeType===1&&!(o.skip&&o.skip(n))){const k=walk(n,[...path,i++],rec);rec.kids.push(k);parts.push('e'+k.hash)}
      }
    }
    rec.hash=sha256(JSON.stringify([rec.tag,attrs,parts]));
    const key=rec.tag+rec.hash;count.set(key,(count.get(key)||0)+1);
    return rec;
  };
  const top=walk(el,[],null);
  return {name,top,hash:top.hash,byPath,byEl,count:r=>count.get(r.tag+r.hash)||0};
}
const idFor=rec=>rec.root+'-'+(rec.path.length?rec.path.join('-'):'root');
/* 保存する1件。n・up・upN は、原文が変わったときに「同じ物だ」と言い切れるかを見るための手がかり。
   source は、その root の指紋が文書の sourceHash と違うとき（表紙・フッターなど）だけ付ける */
function describe(ix,rec,sourceHash){
  const d={root:rec.root,path:rec.path.slice(),tag:rec.tag,hash:rec.hash,n:ix.count(rec)};
  if(rec.parent){d.up=rec.parent.hash;d.upN=ix.count(rec.parent)}
  if(ix.hash!==sourceHash)d.source=ix.hash;
  return d;
}
/* 保存した ID を、いまの原文の要素へ結び直す。indexes は root の名前 → index() の結果。
   原文の指紋が保存したときと同じなら位置を信じる。違うときは「その指紋の要素が、前も今も1つだけ」のときだけ結び、
   言い切れない物は推測せず保留（held）にする */
function resolve(p,indexes){
  const nodes=new Map(),held=[],hold=(id,reason)=>held.push({id,reason,node:p.nodes[id]});
  const taken=new Map();
  for(const [id,d] of Object.entries(p.nodes||{})){
    const ix=indexes[d.root];if(!ix){hold(id,'missing');continue}
    const rec=ix.byPath.get(d.path.join('.'));if(!rec){hold(id,'missing');continue}
    if(!d.path.length){nodes.set(id,rec);continue}   /* root 自身は文書 ID で決まる */
    if(rec.tag!==d.tag||rec.hash!==d.hash){hold(id,'changed');continue}
    const same=(d.source||p.sourceHash)===ix.hash;
    const unique=d.n===1&&ix.count(rec)===1,inside=d.upN===1&&rec.parent&&rec.parent.hash===d.up&&ix.count(rec.parent)===1;
    if(!same&&!unique&&!inside){hold(id,'ambiguous');continue}
    if(taken.has(rec)){hold(id,'ambiguous');continue}
    taken.set(rec,id);nodes.set(id,rec);
  }
  /* 並べ替えは、親と全部の兄弟がそろったときだけ使う */
  const orders={};
  for(const [w,v] of Object.entries(p.widths||{}))for(const [pid,list] of Object.entries(v.orders||{})){
    const up=nodes.get(pid),kids=up&&list.map(id=>nodes.get(id));
    const ok=up&&kids.every(k=>k&&k.parent===up)&&new Set(kids).size===up.kids.length;
    if(ok)(orders[w]??={})[pid]=list.slice();
    else held.push({id:pid,reason:'order',width:w,node:p.nodes[pid]});
  }
  return {nodes,held,orders};
}

/* ---------- データ ---------- */
const SPACES=['top','gap'];
const empty=(documentId,sourceHash)=>({version:FORMAT,documentId,sourceHash,nodes:{},widths:{}});
const isEmpty=p=>!p||!Object.values(p.widths||{}).some(v=>Object.keys(v.offsets||{}).length||Object.keys(v.orders||{}).length||Object.keys(v.spaces||{}).length);
/* 並びをそろえ、使っていない物を落とした写し。keep は、ほかの保存（要素の編集など）が指している ID */
function serialize(p,keep=[]){
  const out={version:FORMAT,documentId:p.documentId,sourceHash:p.sourceHash,nodes:{},widths:{}},use=new Set(keep);
  for(const w of Object.keys(WIDTHS)){
    const v=(p.widths||{})[w];if(!v)continue;const offsets={},orders={},spaces={};
    for(const id of Object.keys(v.offsets||{}).sort()){const {x,y}=v.offsets[id];if(round(x)||round(y)){offsets[id]={x:round(x),y:round(y)};use.add(id)}}
    for(const id of Object.keys(v.orders||{}).sort()){orders[id]=v.orders[id].slice();use.add(id);orders[id].forEach(k=>use.add(k))}
    for(const id of Object.keys(v.spaces||{}).sort()){const a={};for(const k of SPACES){const q=v.spaces[id][k];if(q)a[k]={px:round(q.px),grid:!!q.grid}}if(Object.keys(a).length){spaces[id]=a;use.add(id)}}
    const o={};if(Object.keys(offsets).length)o.offsets=offsets;if(Object.keys(orders).length)o.orders=orders;if(Object.keys(spaces).length)o.spaces=spaces;if(Object.keys(o).length)out.widths[w]=o;
  }
  for(const id of [...use].sort())if(own(p.nodes,id))out.nodes[id]=copy(p.nodes[id]);
  if(p.held&&(Object.keys(p.held.rules||{}).length||Object.keys(p.held.ov||{}).length))out.held=copy(p.held);
  return out;
}
/* 読み込む前の検査。1つでも合わなければ全部断る（一部だけ入れない）。documentId を渡すと、違う文書も断る */
function validate(p,o={}){
  const errors=[],bad=m=>{if(errors.length<20)errors.push(m)};
  if(!isObj(p))return {ok:false,errors:['placement がオブジェクトではない']};
  if(p.version!==FORMAT)return {ok:false,errors:['知らない版：'+String(p.version).slice(0,20)]};
  if(typeof p.documentId!=='string'||!p.documentId||p.documentId.length>200)bad('documentId が無い');
  else if(o.documentId!=null&&p.documentId!==o.documentId)bad('別の文書の配置：'+p.documentId.slice(0,60));
  if(!HASH.test(p.sourceHash))bad('sourceHash の形が違う');
  if(!isObj(p.nodes))bad('nodes が無い');
  if(!isObj(p.widths))bad('widths が無い');
  for(const k of Object.keys(p))if(!['version','documentId','sourceHash','nodes','widths','held'].includes(k))bad('知らない項目：'+k.slice(0,40));
  if(errors.length)return {ok:false,errors};
  const at=new Map();
  for(const [id,d] of Object.entries(p.nodes)){
    if(!ID.test(id)||id.length>120){bad('部品の ID の形が違う：'+id.slice(0,40));continue}
    if(!isObj(d)||typeof d.root!=='string'||!/^[a-z]+$/.test(d.root)||!Array.isArray(d.path)||d.path.length>64||!d.path.every(n=>Number.isInteger(n)&&n>=0)||!TAG.test(d.tag)||!HASH.test(d.hash)){bad('部品の記録の形が違う：'+id);continue}
    if(o.roots&&!o.roots.includes(d.root)){bad('知らない場所：'+d.root);continue}
    if(d.source!==undefined&&!HASH.test(d.source)||d.up!==undefined&&!HASH.test(d.up)||['n','upN'].some(k=>d[k]!==undefined&&!(Number.isInteger(d[k])&&d[k]>0))||d.sel!==undefined&&(typeof d.sel!=='string'||d.sel.length>600||/[{};<]/.test(d.sel))){bad('部品の記録の形が違う：'+id);continue}
    const key=(d.source||p.sourceHash)+d.root+d.path.join('.');
    if(at.has(key))bad('同じ場所を2つの ID が指す：'+at.get(key)+'・'+id);at.set(key,id);
  }
  for(const [w,v] of Object.entries(p.widths)){
    if(!own(WIDTHS,w)){bad('知らない幅：'+w.slice(0,20));continue}
    if(!isObj(v)||v.offsets!==undefined&&!isObj(v.offsets)||v.orders!==undefined&&!isObj(v.orders)||v.spaces!==undefined&&!isObj(v.spaces)){bad(w+' の形が違う');continue}
    for(const k of Object.keys(v))if(!['offsets','orders','spaces'].includes(k))bad('知らない項目：'+w+'.'+k.slice(0,20));
    for(const [id,q] of Object.entries(v.offsets||{})){
      if(!own(p.nodes,id))bad('nodes に無い部品：'+id.slice(0,40));
      if(!isObj(q)||!['x','y'].every(k=>typeof q[k]==='number'&&Number.isFinite(q[k])&&Math.abs(q[k])<=LIMIT))bad('ずらす量が数ではない：'+id.slice(0,40));
    }
    for(const [id,a] of Object.entries(v.spaces||{})){
      if(!own(p.nodes,id)){bad('nodes に無い部品：'+id.slice(0,40));continue}
      if(!isObj(a)||!Object.keys(a).length||!Object.entries(a).every(([k,q])=>SPACES.includes(k)&&isObj(q)&&typeof q.px==='number'&&Number.isFinite(q.px)&&Math.abs(q.px)<=LIMIT&&typeof q.grid==='boolean'&&Object.keys(q).length===2))bad('余白の形が違う：'+id.slice(0,40));
      else if(a.gap&&!/^(ul|ol|dl)$/.test(p.nodes[id]?.tag))bad('項目の間を決められるのはリストだけ：'+id.slice(0,40));
    }
    for(const [pid,list] of Object.entries(v.orders||{})){
      if(!own(p.nodes,pid)){bad('nodes に無い親：'+pid.slice(0,40));continue}
      if(!Array.isArray(list)||list.length<2||!list.every(id=>typeof id==='string'&&own(p.nodes,id))){bad('並びの中に知らない部品：'+pid);continue}
      if(new Set(list).size!==list.length){bad('並びに同じ部品が2回：'+pid);continue}
      const up=p.nodes[pid],kids=list.map(id=>p.nodes[id]);if(!isObj(up)||!Array.isArray(up.path)||!kids.every(k=>isObj(k)&&Array.isArray(k.path)))continue;
      if(!kids.every(k=>k.root===up.root&&k.path.length===up.path.length+1&&k.path.slice(0,-1).join('.')===up.path.join('.'))){bad('親子が合わない並び：'+pid);continue}
      if(new Set(kids.map(k=>k.source||'')).size===1&&kids.map(k=>k.path.at(-1)).sort((a,b)=>a-b).some((n,i)=>n!==i))bad('兄弟が全部そろっていない並び：'+pid);
    }
  }
  if(p.held!==undefined&&(!isObj(p.held)||Object.entries(p.held).some(([k,v])=>!['rules','ov'].includes(k)||!isObj(v)||!Object.values(v).every(isObj))))bad('held の形が違う');
  return {ok:!errors.length,errors};
}

/* ---------- CSS ----------
   ずらした分だけを、その幅の条件の中に translate で書く。元の transform は消さない。
   skip＝保留などで出さない ID、orders＝いま使える並べ替え（resolve の結果）。flex・grid の親でも DOM の順に並ぶよう、子の order を 0 にそろえる */
function toCSS(p,o={}){
  const skip=new Set(o.skip||[]),orders=o.orders||{},imp=o.important?'!important':'',out=[];
  for(const [w,media] of Object.entries(WIDTHS)){
    const v=(p.widths||{})[w]||{},L=[];
    for(const [id,q] of Object.entries(v.offsets||{}))if(!skip.has(id)&&(round(q.x)||round(q.y)))L.push('  '+sel(id)+'{translate:'+round(q.x)+'px '+round(q.y)+'px'+imp+'}');
    for(const id of Object.keys(orders[w]||{}).sort())L.push('  '+sel(id)+'>*{order:0'+imp+'}');
    if(L.length)out.push('@media '+media+'{',...L,'}');
  }
  return out.join('\n');
}

/* 余白（margin-top）。top＝部品の上、gap＝リストの2つ目から後ろの項目の上。translate と違って、後ろの文も一緒に動く。
   :not(#_#_) は何も除かない。ID 2つ分の強さを足して、ページや要素ごとの指定に勝つための書き方 */
const gapOf=tag=>tag==='dl'?':is(dt~dt,dt~dt~dd,div~div)':'li~li';
function spaceCSS(p,o={}){
  const skip=new Set(o.skip||[]),imp=o.important?'!important':'',out=[];
  for(const [w,media] of Object.entries(WIDTHS)){
    const L=[];
    for(const [id,a] of Object.entries(((p.widths||{})[w]||{}).spaces||{})){if(skip.has(id))continue;const s='  '+sel(id)+':not(#_#_)';
      if(a.top)L.push(s+'{margin-top:'+round(a.top.px)+'px'+imp+'}');if(a.gap)L.push(s+'>'+gapOf(p.nodes[id].tag)+'{margin-top:'+round(a.gap.px)+'px'+imp+'}')}
    if(L.length)out.push('@media '+media+'{',...L,'}');
  }
  return out.join('\n');
}
/* 上端を to（ページの位置）に置く margin-top。g.zero＝margin-top が 0 のときの上端、g.free＝前の部品の余白と重なって（相殺）、足しても動かない分。
   上へは 0 からすぐマイナスになり、下へは重なる分を越えた値になる */
const marginAt=(g,to)=>{const d=to-g.zero;return round(Math.abs(d)<.05?0:d<0?d:d+Math.max(0,g.free))};

/* ---------- 動かす計算 ---------- */
/* 指の動き（画面の px）→ ずらす量（CSS px）。scale はアプリが自分で掛けた拡大だけ。ratio は微調整の倍率（4 なら 4px で 1px） */
const travel=(start,d,o={})=>{const k=(o.scale||1)*(o.ratio||1);return {x:round(start.x+Math.round(d.x/k)),y:round(start.y+Math.round(d.y/k))}};
const nearest=(v,list)=>list.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
/* 線への吸着。g.left・g.top は動かす前の位置、g.base は1行目の基準線（無ければ上端で合わせる）。
   元の位置（0）と、つかんだときの位置（g.start）も候補に入れる。横だけ動かしたつもりで縦の位置まで変わらないように */
const flat=g=>{const k=g.scale||1,y=g.lines.y;if(k===1)return g;   /* 拡大した画面の位置（画面の px）→ 部品の CSS px */
  return {...g,left:g.left/k,top:g.top/k,base:g.base==null?null:g.base/k,lines:{x:(g.lines.x||[]).map(v=>v/k),y:Array.isArray(y)?y.map(v=>v/k):y&&{origin:y.origin/k,step:y.step/k}}}};
function snap(at,g){
  const zoom=g.scale||1;g=flat(g);
  const s=g.lines.y,from=g.base??g.top,pick=(v,k,line,edge)=>{
    const c=[[0,edge]];if(g.start)c.push([g.start[k],edge+g.start[k]]);if(line!=null)c.push([line-edge,line]);
    return c.reduce((a,b)=>Math.abs(b[0]-v)<Math.abs(a[0]-v)?b:a)};
  const x=g.lines.x&&g.lines.x.length?pick(at.x,'x',nearest(g.left+at.x,g.lines.x),g.left):null;
  const row=Array.isArray(s)?s.length?nearest(from+at.y,s):null:s&&s.step>0?s.origin+Math.round((from+at.y-s.origin)/s.step)*s.step:null;   /* 横の線は、等間隔なら {origin,step}、そうでなければ位置の一覧 */
  const y=row==null?null:pick(at.y,'y',row,from);
  return {x:round(x?x[0]:at.x),y:round(y?y[0]:at.y),line:{x:x&&x[1]*zoom,y:y&&y[1]*zoom}};
}
/* 矢印1回分。grid なら、その向きの次の線まで（線が無ければ 1px） */
function step(at,g,dx,dy,grid){
  g=flat(g);let {x,y}=at;const e=.05,s=g.lines.y;
  if(dx){const now=g.left+x,to=grid&&(g.lines.x||[]).filter(v=>dx>0?v>now+e:v<now-e).sort((a,b)=>dx*(a-b))[0];x=to==null||to===false?x+dx:to-g.left}
  if(dy&&Array.isArray(s)){const from=g.base??g.top,now=from+y,to=grid?s.filter(v=>dy>0?v>now+e:v<now-e).sort((a,b)=>dy*(a-b))[0]:null;y=to==null?y+dy:to-from}
  else if(dy){const from=g.base??g.top;if(grid&&s&&s.step>0){const n=(from+y-s.origin)/s.step,k=e/s.step;y=s.origin+(dy>0?Math.floor(n+k)+1:Math.ceil(n-k)-1)*s.step-from}else y+=dy}
  return {x:round(x),y:round(y)};
}
/* 並びの中で id を before の前へ（null なら最後へ） */
function insert(list,id,before){const a=list.filter(k=>k!==id),i=before==null?a.length:a.indexOf(before);a.splice(i<0?a.length:i,0,id);return a}

/* ---------- 並べ替えを DOM に当てる ----------
   公開ページにもこの関数をそのまま入れる（外の変数を使わない）。cfg.base＝元の並び、cfg.widths[幅]＝その幅の並び、cfg.toc＝{sel,base}：目次と、元の順の href。
   知らない要素は元の場所に残し、無い ID は飛ばす。動かすのは必要な物だけ（動かさない物を最長の並びで選ぶ） */
function applyOrder(root,cfg,width){
  const at=id=>[...root.querySelectorAll('[data-edit-id]')].find(e=>e.getAttribute('data-edit-id')===id);
  const put=(parent,want)=>{
    const kids=[...parent.children],known=new Set(want);let i=0;
    const target=kids.map(k=>known.has(k)?want[i++]:k),pos=new Map(kids.map((k,n)=>[k,n])),seq=target.map(k=>pos.get(k));
    if(seq.every((n,k)=>n===k))return false;
    const best=[],prev=[];let end=-1;
    seq.forEach((n,k)=>{best[k]=1;prev[k]=-1;for(let j=0;j<k;j++)if(seq[j]<n&&best[j]+1>best[k]){best[k]=best[j]+1;prev[k]=j}if(end<0||best[k]>best[end])end=k});
    const stay=new Set();for(let k=end;k>=0;k=prev[k])stay.add(k);
    const doc=parent.ownerDocument,focus=doc.activeElement;let next=null;
    for(let k=target.length-1;k>=0;k--){
      if(!stay.has(k)){
        try{if(!parent.moveBefore||!parent.isConnected)throw 0;parent.moveBefore(target[k],next)}catch(e){parent.insertBefore(target[k],next)}
      }
      next=target[k];
    }
    if(focus&&focus!==doc.body&&doc.activeElement!==focus&&parent.contains(focus))focus.focus({preventScroll:true});
    return true;
  };
  let moved=false;const now=cfg.widths[width]||{};
  for(const pid in cfg.base){
    const parent=at(pid);if(!parent)continue;
    const byId=new Map([...parent.children].map(e=>[e.getAttribute('data-edit-id'),e]));
    const list=now[pid]||cfg.base[pid],want=list.concat(cfg.base[pid].filter(id=>!list.includes(id))).map(id=>byId.get(id)).filter(Boolean);
    if(put(parent,want))moved=true;
  }
  const toc=cfg.toc&&root.querySelector(cfg.toc.sel);
  if(toc){
    const ids=new Map([...root.querySelectorAll('[id]')].reverse().map(e=>[e.id,e]));
    const rows=[...toc.children].map(li=>{const a=li.querySelector('a[href^="#"]'),href=a?a.getAttribute('href'):'';let id='';try{id=decodeURIComponent(href.slice(1))}catch(e){}return [li,ids.get(id),cfg.toc.base.indexOf(href)]}).filter(r=>r[1]&&r[2]>=0);
    const custom=Object.keys(now).length;
    rows.sort((a,b)=>custom?a[1]===b[1]?0:a[1].compareDocumentPosition(b[1])&4?-1:1:a[2]-b[2]);
    if(put(toc,rows.map(r=>r[0])))moved=true;
  }
  return moved;
}
/* 公開ページに付ける小さな処理。編集の画面は入らない */
function runtime(cfg){
  return '/* 画面幅ごとの並び（placement '+VERSION+'）。読む順・Tab の順も一緒に変わる */\n(()=>{const applyOrder='+applyOrder.toString()+',cfg='+JSON.stringify(cfg).replace(/</g,'\\u003c')+',media='+JSON.stringify(WIDTHS)+
    ';\nconst run=()=>{for(const k in media)if(matchMedia(media[k]).matches)applyOrder(document,cfg,k)};\nrun();for(const k in media)matchMedia(media[k]).addEventListener("change",run)})();\n';
}

const api={VERSION,FORMAT,ATTR,WIDTHS,widthOf,sel,sha256,index,idFor,describe,resolve,empty,isEmpty,serialize,validate,toCSS,spaceCSS,gapOf,marginAt,travel,snap,step,insert,applyOrder,runtime};
root.PlacementCore=Object.freeze(api);
if(typeof module==='object'&&module.exports)module.exports=root.PlacementCore;
})(typeof window!=='undefined'?window:globalThis);
