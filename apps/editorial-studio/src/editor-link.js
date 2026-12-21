/* Editorial Studio のつなぎ（記事エディター側）。クラやん 2026-12-10。設計：spec/ai/modular-apps.md の 3・5。
   記事エディターの正本（apps/article-editor）には触らず、差し込み口 window.ArticleEditor だけを使う。
   親（Color Studio＋host-link）との言葉 sgcs-* はここだけに置く。build_apps.py が記事の最後に足す。 */
(()=>{
const AE=window.ArticleEditor;if(!AE)return;
const clone=o=>JSON.parse(JSON.stringify(o));
const isHex=h=>/^#[0-9a-f]{6}$/i.test(h);
let studioPalette=null,studioDark=false;
/* 配色の塗り（studioOverrides）は記事の CSS より後ろに置く（.hero の --sgcs-on-band を効かせるため） */
{const st=document.createElement('style');st.id='sgcs-article-colors';(document.body||document.head).append(st);queueMicrotask(()=>{st.textContent=studioOverrides})}
/* SGCS v2 bridge. Keeps the original editor's inspector, layout, grid, history and library. */
const studioKeys=['background','foreground','muted','border','notice','link','band','onBand','accent','heroAccent','primary','secondary','tertiary','fourth','white','black','button','onButton','noticeEdge','onNotice'];
function validStudio(p){return !!p&&typeof p==='object'&&studioKeys.every(k=>isHex(p[k]))}
function studioVars(p,dark){const chrome=dark?'#1E1E22':'#FAFAFC',ui=[p.link,p.button,p.primary,p.secondary,p.foreground,p.black,p.white].find(h=>studioCR(chrome,h)>=4.5)||studioText(chrome,p.link);return {'--bg':p.background,'--ink':p.foreground,'--mute':p.muted,'--hair':p.border,'--soft':p.notice,'--gr':p.link,'--band':p.band,'--or':p.accent,'--sgcs-on-band':p.onBand,'--sgcs-hero-accent':p.heroAccent,'--sgcs-secondary':p.secondary,'--sgcs-tertiary':p.tertiary,'--sgcs-fourth':p.fourth,'--sgcs-button':p.button,'--sgcs-on-button':p.onButton,'--ui':ui,'--sgcs-on-ui':studioText(ui,p.background),'--sgcs-on-soft':p.onNotice,'--sgcs-muted-on-soft':studioText(p.notice,p.muted),'--sgcs-link-on-soft':studioText(p.notice,p.link)}}
const studioOverrides=".hero,.foot{color:var(--sgcs-on-band,#fff)}.hero .crumb a,.hero .hmeta dd,.hero hgroup p,.foot .mark,.foot a,.foot small{color:var(--sgcs-on-band,#fff)}.hero .crumb a{opacity:1}.hero h1 span{color:var(--sgcs-hero-accent,var(--or))}.hero .poster svg [fill=\"#fff\"]{fill:var(--sgcs-on-band,#fff)}.hero .poster svg [stroke=\"#fff\"]{stroke:var(--sgcs-on-band,#fff)}.hero .poster svg circle{fill:var(--sgcs-secondary,var(--or))}.site search button,.btns button.b.pri{background:var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg));border-color:var(--sgcs-button,var(--gr))}.btns button.b:not(.pri):not(:disabled),button.b:not(.pri):not(:disabled){border-color:var(--sgcs-button,var(--gr));color:var(--gr)}button.b:not(:disabled):hover,.site search button:hover{background:var(--sgcs-button,var(--gr));border-color:var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg))}.btns button.b:disabled{border-color:var(--mute);color:var(--mute)}:where(.art,.spec,.site,dialog:not(.ui)){accent-color:var(--sgcs-button,var(--gr))}#cform input:is([type=radio],[type=checkbox]){appearance:none;-webkit-appearance:none;display:inline-grid;place-content:center;background:var(--bg);border:1.5px solid var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg));cursor:pointer}#cform input[type=radio]{border-radius:50%}#cform input[type=radio]:checked{background:radial-gradient(circle,var(--sgcs-button,var(--gr)) 0 45%,var(--bg) 48% 100%)}#cform input[type=checkbox]{border-radius:2px}#cform input[type=checkbox]:checked{background:var(--sgcs-button,var(--gr))}#cform input[type=checkbox]:checked::after{content:\"\";width:10px;height:8px;background:var(--sgcs-on-button,var(--bg));clip-path:polygon(0 45%,18% 25%,40% 58%,83% 0,100% 20%,40% 100%)}#cform input[type=range]{appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer;--sgcs-fill-pct:33.333%}#cform input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to right,var(--sgcs-button,var(--gr)) 0 var(--sgcs-fill-pct),var(--hair) var(--sgcs-fill-pct) 100%)}#cform input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border:2px solid var(--bg);border-radius:50%;background:var(--sgcs-button,var(--gr));box-shadow:0 0 0 1px var(--sgcs-button,var(--gr))}#cform input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:var(--hair)}#cform input[type=range]::-moz-range-progress{height:6px;background:var(--sgcs-button,var(--gr));border-radius:3px}#cform input[type=range]::-moz-range-thumb{width:16px;height:16px;border:2px solid var(--bg);border-radius:50%;background:var(--sgcs-button,var(--gr));box-shadow:0 0 0 1px var(--sgcs-button,var(--gr))}#cform input[type=color]{border-color:var(--sgcs-button,var(--gr))}#cform input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file]),#cform select,#cform textarea{border-color:var(--hair)}#cform input:user-invalid,#cform textarea:user-invalid{border-color:var(--or)}#cform input:focus-visible,#cform select:focus-visible,#cform textarea:focus-visible{outline-color:var(--sgcs-button,var(--gr))}#cform input[type=file]::file-selector-button{border-color:var(--sgcs-button,var(--gr));color:var(--gr)}#cform progress.p::-webkit-progress-value{background:var(--sgcs-button,var(--gr))}#cform progress.p::-moz-progress-bar{background:var(--sgcs-button,var(--gr))}#cform meter::-webkit-meter-optimum-value,#cform meter::-webkit-meter-suboptimum-value,#cform meter::-webkit-meter-even-less-good-value{background:var(--sgcs-button,var(--gr))}#cform meter::-moz-meter-bar{background:var(--sgcs-button,var(--gr))}#cform meter{accent-color:var(--sgcs-button,var(--gr))}.ib[aria-pressed=true],.sb.pri,.sb[aria-pressed=true]{color:var(--sgcs-on-ui,#fff)}figure:has(>audio)>audio{background:var(--soft)}@media(forced-colors:active){#cform input:is([type=checkbox],[type=radio],[type=range]){appearance:auto;-webkit-appearance:auto;forced-color-adjust:auto}#cform input[type=checkbox]:checked::after{content:none}}.hero .hmeta dt,.hero .sample,.foot address{opacity:1}code:not(.ui *),pre:not(.ui *){color:var(--sgcs-on-soft,var(--ink))}pre:not(.ui *) .c{color:var(--sgcs-muted-on-soft,var(--mute))}pre:not(.ui *) .k{color:var(--sgcs-link-on-soft,var(--gr))}::selection{background:var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg))}#cform input[type=number]{border-color:var(--sgcs-button,var(--gr))}#cform input[type=number]::-webkit-inner-spin-button{opacity:1}.btns button.b:not(.pri):not(:disabled):hover,.btns button.b:not(.pri):not(:disabled):focus-visible{background:var(--sgcs-button,var(--gr));border-color:var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg))}#cform .sgcs-number{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;align-items:stretch}#cform .sgcs-number input{appearance:textfield;-moz-appearance:textfield;text-align:center;padding:0 5px;border-inline:0}#cform .sgcs-number input::-webkit-inner-spin-button,#cform .sgcs-number input::-webkit-outer-spin-button{appearance:none;-webkit-appearance:none;margin:0}#cform .sgcs-number button{font:700 20px/1 var(--lat);min-height:42px;padding:0;color:var(--sgcs-link-on-soft,var(--gr));border:1.5px solid var(--sgcs-button,var(--gr));border-radius:0;background:var(--soft);touch-action:manipulation;cursor:pointer}#cform .sgcs-number button:not(:disabled):hover{background:var(--sgcs-button,var(--gr));color:var(--sgcs-on-button,var(--bg))}#cform .sgcs-number button:disabled{opacity:.45;cursor:default}#cform .sgcs-number button:focus-visible{outline:2px solid var(--sgcs-button,var(--gr));outline-offset:2px}#cform .sgcs-number input:focus{position:relative;z-index:1}";
function studioCss(p,dark){if(!validStudio(p))return '';return ':root{color-scheme:'+(dark?'dark':'light')+';'+Object.entries(studioVars(p,dark)).map(([k,v])=>k+':'+v+';').join('')+'}\n'+studioOverrides}

const studioOriginalMedia=new WeakMap();
let studioLastFavorite=null;

/* Original SGCS compositions, shared by live preview, article cover and media. */
const SGCS_PATTERNS=['01 / Overlap — 重なり','02 / Modular — モジュール','03 / Diagonal — 斜線','04 / Orbit — 円の秩序','05 / Counterpoint — 対位','06 / Grid — グリッド','07 / Rhythm — リズム','08 / Cutout — 余白','09 / Axis — 軸','10 / Asymmetry — 非対称'];
SGCS_PATTERNS.push('11 / Soft Matrix','12 / Raised Grid','13 / Chromatic Flow','14 / Modular Depth','15 / Glass Matrix','16 / Editorial Blocks','17 / Soft Columns','18 / Layer Stack','19 / Orbit Glass','20 / Rounded Grid','21 / Graphic Portrait','22 / Editorial Portrait','23 / Chromatic Portrait','24 / Future Portrait');

const SGCS_CLASSIC=10,SGCS_MODERN=20;
const SGCS_TEXTURES=['Dot grid','Staggered dots','Halftone wave','Micro squares','Horizontal lines','Vertical lines','Crosshatch','Diagonal hatch','Diamond mesh','Ring grid','Paper grain','Film grain'];
const SGCS_VARIANTS=['Fine','Soft','Open','Dense','Bold','Airy','Angled','Raw'];
/* NASA photograph via scikit-image.data.astronaut(); public-domain sample, background removed and reduced to grayscale WebP. https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut */
const SGCS_PORTRAIT="data:image/webp;base64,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";
const sgNum=(x,lo,hi,f)=>typeof x==='number'&&Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):f;
function sgVisual(v){v=v&&typeof v==='object'?v:{};return {size:sgNum(v.size,20,180,100),x:sgNum(v.x,-300,300,0),y:sgNum(v.y,-180,180,0),rotation:sgNum(v.rotation,-180,180,0),shadow:sgNum(v.shadow,0,100,0),depth:sgNum(v.depth,0,60,0),texture:Number.isInteger(v.texture)&&v.texture>=-1&&v.texture<96?v.texture:-1,spacing:sgNum(v.spacing,3,48,12),dot:sgNum(v.dot,.3,8,1.3),opacity:sgNum(v.opacity,0,100,18),intensity:sgNum(v.intensity,0,100,45),angle:sgNum(v.angle,-180,180,0),soft:sgNum(v.soft,0,5,0),source:['auto','primary','secondary','fourth','foreground','white','black'].includes(v.source)?v.source:'auto',blend:['normal','multiply','screen','soft-light'].includes(v.blend)?v.blend:'normal',photo:['mono','duotone','halftone','original'].includes(v.photo)?v.photo:'duotone',mask:['alpha','oval','rect'].includes(v.mask)?v.mask:'alpha'}}
function sgTexturePreset(id){const j=id%8;return {texture:id,spacing:[6,9,20,5,14,30,12,8][j],dot:[.7,1,1.3,1.2,3,1,1.7,2.5][j],opacity:[12,16,20,27,32,10,25,40][j],intensity:[20,30,40,55,65,15,50,85][j],angle:j===6?35:0,soft:j===1?1:0}}
function sgTexture(g,v,id){if(v.texture<0||!v.opacity)return '';const type=Math.floor(v.texture/8),s=v.spacing,d=Math.min(v.dot,s*.45),col=v.source==='auto'?g.foreground:g[v.source],op=v.opacity/100,blur=v.soft?'<filter id="'+id+'b"><feGaussianBlur stdDeviation="'+v.soft+'"/></filter>':'',stroke=' stroke="'+col+'" stroke-width="'+Math.max(.3,d*.65)+'" fill="none"',dot=(x,y,r=d)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>',line=(x,y,X,Y)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'"'+stroke+'/>',rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>',blend=' style="mix-blend-mode:'+v.blend+'"';
if(type>=10){const seed=17+v.texture,freq=(type===10?.08:.42)*(18/s),amp=v.intensity/100;return '<defs><filter id="'+id+'n" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="'+freq.toFixed(3)+'" numOctaves="'+(type===10?3:2)+'" seed="'+seed+'" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 '+parseInt(col.slice(1,3),16)/255+' 0 0 0 0 '+parseInt(col.slice(3,5),16)/255+' 0 0 0 0 '+parseInt(col.slice(5,7),16)/255+' '+amp+' 0 0 0 0"/></filter></defs><rect width="600" height="360" filter="url(#'+id+'n)" opacity="'+op+'"'+blend+'/>'}
let body='',w=s,H=s;switch(type){case 0:body=dot(s/2,s/2);break;case 1:w=H=s*2;body=dot(s/2,s/2)+dot(s*1.5,s*1.5);break;case 2:w=H=s*4;for(let y=0;y<4;y++)for(let x=0;x<4;x++)body+=dot((x+.5)*s,(y+.5)*s,d*(.25+.75*(1+Math.sin(x*1.7+y))/2));break;case 3:body=rect(s/2-d,s/2-d,d*2,d*2);break;case 4:body=line(0,s/2,s,s/2);break;case 5:body=line(s/2,0,s/2,s);break;case 6:body=line(0,s/2,s,s/2)+line(s/2,0,s/2,s);break;case 7:body=line(-s,0,s,2*s)+line(0,0,s,s)+line(s,-s,2*s,0);break;case 8:body='<path d="M0 '+s/2+' L'+s/2+' 0 L'+s+' '+s/2+' L'+s/2+' '+s+'Z"'+stroke+'/>';break;case 9:body='<circle cx="'+s/2+'" cy="'+s/2+'" r="'+Math.min(s*.44,d*1.8)+'"'+stroke+'/>';break}
return '<defs>'+blur+'<pattern id="'+id+'p" width="'+w+'" height="'+H+'" patternUnits="userSpaceOnUse" patternTransform="rotate('+v.angle+')">'+body+'</pattern></defs><rect width="600" height="360" fill="url(#'+id+'p)" opacity="'+op+'"'+(v.soft?' filter="url(#'+id+'b)"':'')+blend+'/>'}
function sgModern(i,g,v,id,photo){const P=g.primary,S=g.secondary,F=g.fourth,T=g.tertiary,B=g.background,I=g.foreground,grad=id+'g',glow=id+'l',shade=id+'s',mask=id+'m',hal=id+'h',duo=id+'d';const R=(x,y,w,h,f,rx=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" '+extra+'/>',C=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>',G='url(#'+grad+')',L='url(#'+glow+')',sh='filter="url(#'+shade+')"',text=(x,y,t,n,f=I,weight=700)=>'<text x="'+x+'" y="'+y+'" fill="'+f+'" font-family="Arial, Helvetica, sans-serif" font-size="'+n+'" font-weight="'+weight+'" letter-spacing="-1">'+t+'</text>';
let defs='<linearGradient id="'+grad+'" x2="1" y2="1"><stop stop-color="'+P+'"/><stop offset="1" stop-color="'+S+'"/></linearGradient><radialGradient id="'+glow+'"><stop stop-color="'+S+'"/><stop offset=".54" stop-color="'+F+'"/><stop offset="1" stop-color="'+B+'" stop-opacity=".1"/></radialGradient><filter id="'+shade+'" x="-80%" y="-80%" width="260%" height="260%"><feDropShadow dx="'+(4+v.depth/5)+'" dy="'+(8+v.depth/3)+'" stdDeviation="'+(4+v.shadow/8)+'" flood-color="'+I+'" flood-opacity="'+(.13+v.shadow/180)+'"/></filter>';
let a='';if(i===10){for(let y=0;y<4;y++)for(let x=0;x<7;x++){const z=Math.hypot(x-4,y-1.5);a+=R(14+x*82,14+y*82,78,78,z<1.3?G:z<2.7?L:T,14,'stroke="'+B+'" stroke-width="1" '+(z<2?sh:''))}a+=text(25,338,'SOFT MATRIX',24)}
else if(i===11){for(let y=0;y<4;y++)for(let x=0;x<7;x++){const z=(x*7+y*11)%5;a+=R(x*86,y*90,86,90,z<2?S:B,0,'stroke="'+F+'" stroke-opacity=".4"');if(z===0||z===3)a+=R(x*86+7,y*90+7,72,72,z===0?P:T,2,sh)}}
else if(i===12){a+=R(0,0,600,360,G);for(let x=0;x<12;x++)a+=R(x*50,0,47,360,L,0,'opacity=".36"');a+=text(30,87,'PURE',65,g.onBand,400)+text(30,151,'MOMENTUM.',65,g.onBand,400)}
else if(i===13){for(let x=0;x<5;x++){const z=65+x*12;a+=R(60+x*96,70+Math.sin(x)*30,z,z*1.7,x%2?F:P,14,sh)}a+=C(475,230,78,S)+text(30,330,'MODULAR DEPTH',28)}
else if(i===14){a+=R(20,20,560,320,L,24);for(let y=0;y<3;y++)for(let x=0;x<5;x++)a+=R(90+x*83,50+y*83,79,79,x+y>4?G:T,17,'opacity="'+(.42+(x+y)*.06)+'" stroke="'+B+'" stroke-width="1" '+sh)}
else if(i===15){a+=R(0,0,600,360,T);a+=R(320,0,280,360,P);a+=C(335,180,150,S);a+=R(28,33,210,294,B,0,sh)+text(43,100,'FORM',57)+text(43,160,'FOLLOWS',34)+text(43,214,'COLOR.',48)}
else if(i===16){a+=R(0,0,600,360,G);for(let j=0;j<8;j++)a+=R(30+j*71,32+j%2*70,55,210,F,28,'opacity=".65" '+sh);a+=C(300,180,85,S)}
else if(i===17){for(let j=0;j<6;j++)a+=R(50+j*69,44+j*25,180-j*12,200-j*20,j%2?P:F,14,sh);a+=C(440,110,65,S)+text(30,330,'STACK / 08',28)}
else if(i===18){a+=R(0,0,600,360,L);for(let j=0;j<4;j++)a+=C(335+j*55,180,115-j*11,j%2?F:P);a+=R(30,35,235,285,B,18,'opacity=".83" '+sh)+text(48,130,'ORDER',53)+text(48,184,'& FLOW',45)}
else if(i===19){a+=R(0,0,600,360,T);for(let y=0;y<3;y++)for(let x=0;x<5;x++)if((x+y)%2===0)a+=R(x*120+8,y*120+8,104,104,(x+y)%3?P:F,Math.min(52,12+x*10),sh);a+=C(300,180,74,S)}
else{const src=typeof photo==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)&&photo.length<450000?photo:SGCS_PORTRAIT;const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16)/255),lo=rgb(v.photo==='mono'||v.photo==='halftone'?g.black:P),hi=rgb(g.white),filt=v.photo==='original'?'':' filter="url(#'+duo+')"';defs+='<filter id="'+duo+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>'+['R','G','B'].map((k,j)=>'<feFunc'+k+' type="linear" slope="'+(hi[j]-lo[j])+'" intercept="'+lo[j]+'"/>').join('')+'</feComponentTransfer></filter><clipPath id="'+mask+'"><ellipse cx="385" cy="180" rx="164" ry="178"/></clipPath><pattern id="'+hal+'" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.8" fill="#FFFFFF"/></pattern><mask id="'+hal+'m"><rect width="600" height="360" fill="url(#'+hal+')"/></mask>';
if(i===20)a+=R(20,20,560,320,S,15)+text(32,163,'FORM',124,B)+text(34,275,'01',100,B);
if(i===21)a+=R(0,0,600,360,B)+R(0,0,190,360,P)+text(210,80,'SEASON',58,I)+text(210,144,'26/27',65,S)+C(440,230,120,F);
if(i===22)a+=C(380,185,168,S)+C(240,110,95,F)+R(0,250,600,110,T)+text(25,90,'COLOR',70,I);
if(i===23)a+=R(0,0,600,360,G)+R(20,20,560,320,B,0,'opacity=".18"')+text(25,90,'FUTURE',64,g.onBand)+text(25,145,'FORMS',64,g.onBand);
a+='<image href="'+src+'" x="220" y="4" width="350" height="350" preserveAspectRatio="xMidYMid meet"'+filt+(v.mask==='oval'?' clip-path="url(#'+mask+')"':'')+(v.photo==='halftone'?' mask="url(#'+hal+'m)"':'')+'/>';a+=text(30,328,i===20?'VISUAL STUDY':i===21?'EDITORIAL / 02':i===22?'CHROMATIC / 03':'EDITION / 04',19,i===21?g.onBand:I)}
return '<defs>'+defs+'</defs>'+a}
function sgArtwork(i,g,id='art',photo){i=sgcsPatternIndex(i);const v=sgVisual(g.visual),base='<rect width="600" height="360" fill="'+g.background+'"/>',transform='translate('+(300+v.x)+' '+(180+v.y)+') rotate('+v.rotation+') scale('+v.size/100+') translate(-300 -180)',body=i<10?sgcsParts(i).slice(1).map(s=>sgcsShape(s,g)).join(''):sgModern(i,g,v,id,photo),effect=v.shadow&&i<10?' filter="url(#'+id+'shadow)"':'',defs='<defs><clipPath id="'+id+'clip"><rect width="600" height="360"/></clipPath><filter id="'+id+'shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="'+v.depth/4+'" dy="'+(3+v.depth/3)+'" stdDeviation="'+(v.shadow/8)+'" flood-opacity="'+v.shadow/140+'"/></filter></defs>';return defs+base+sgTexture(g,v,id+'tex')+'<g clip-path="url(#'+id+'clip)"><g transform="'+transform+'"'+effect+'>'+body+'</g></g>'}

function sgcsPatternIndex(i){return Number.isInteger(i)&&i>=0&&i<SGCS_PATTERNS.length?i:0}
function sgcsParts(i){const r=(k,x,y,w,h)=>({k,t:'r',x,y,w,h}),c=(k,x,y,r)=>({k,t:'c',x,y,r}),p=(k,...xy)=>({k,t:'p',xy}),P='primary',S='secondary',T='tertiary',F='fourth',B='background',I='foreground';
const base=r(B,0,0,600,360);
const designs=[
[r(P,0,0,335,360),c(S,335,180,180),r(F,545,0,55,360),r(T,0,330,95,30)],
[r(P,0,0,290,170),r(F,310,0,290,170),r(T,0,190,290,170),c(S,455,275,85),r(I,290,0,10,360)],
[p(P,0,0,390,0,210,360,0,360),p(F,390,0,600,0,600,125,210,360),p(T,360,360,600,120,600,360),c(S,305,175,80)],
[c(F,300,180,174),c(P,300,180,129),c(T,300,180,80),c(S,300,180,38),r(I,0,174,106,12),r(I,494,174,106,12)],
[r(T,0,0,600,360),r(P,34,36,212,288),c(S,360,184,112),r(F,450,0,150,360),r(I,34,308,212,16)],
[r(P,0,0,200,180),r(F,200,0,200,180),r(T,400,0,200,180),r(F,0,180,200,180),r(P,200,180,200,180),r(S,400,180,200,180),r(B,190,0,10,360),r(B,390,0,10,360),r(B,0,175,600,10)],
[r(P,0,0,600,50),r(F,0,76,500,50),r(P,0,152,400,50),r(T,0,228,300,50),r(S,0,304,200,56),r(I,570,0,30,360)],
[r(P,0,0,600,360),r(F,0,0,160,360),c(B,285,180,144),c(S,285,180,72),r(T,480,0,120,360),r(I,0,334,160,26)],
[r(F,0,0,600,360),r(P,0,146,600,68),r(T,270,0,60,360),c(S,300,180,78),r(I,0,0,25,360),r(B,575,0,25,360)],
[r(T,0,0,600,360),p(P,0,0,460,0,280,360,0,360),p(F,460,0,600,0,600,360,280,360),c(S,440,250,94),r(I,30,310,110,15),r(B,30,335,70,8)]
];return [base,...designs[sgcsPatternIndex(i)]]}
function sgcsShape(s,g){const f=g[s.k],style=' style="fill:'+f+'"';if(s.t==='r')return '<rect x="'+s.x+'" y="'+s.y+'" width="'+s.w+'" height="'+s.h+'" fill="'+f+'"'+style+'/>';if(s.t==='c')return '<circle cx="'+s.x+'" cy="'+s.y+'" r="'+s.r+'" fill="'+f+'"'+style+'/>';return '<polygon points="'+s.xy.reduce((a,v,i)=>a+(i?(i%2?',':' '):'')+v,'')+'" fill="'+f+'"'+style+'/>'}
function sgcsArtwork(i,g,id='art'){return sgArtwork(i,g,id,g.portrait)}
function sgcsInside(s,x,y){if(s.t==='r')return x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h;if(s.t==='c')return (x-s.x)**2+(y-s.y)**2<=s.r**2;let inside=false;for(let i=0,j=s.xy.length-2;i<s.xy.length;j=i,i+=2){const xi=s.xy[i],yi=s.xy[i+1],xj=s.xy[j],yj=s.xy[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside}return inside}
const sgcsAreaCache=new Map();
function sgcsArtAreas(i,g){i=sgcsPatternIndex(i);if(i>=10)return [];let counts=sgcsAreaCache.get(i);if(!counts){const shapes=sgcsParts(i);counts={};for(let y=0;y<60;y++)for(let x=0;x<100;x++){const px=(x+.5)*6,py=(y+.5)*6;let k='background';for(let j=shapes.length-1;j>=0;j--){if(sgcsInside(shapes[j],px,py)){k=shapes[j].k;break}}counts[k]=(counts[k]||0)+1}sgcsAreaCache.set(i,counts)}return Object.entries(counts).map(([k,v])=>({k,h:g[k],v:v/6000*100}))}

function studioArt(kind,p){const map=kind==='map';if(!map&&sgcsPosterSVG)return 'data:image/svg+xml,'+encodeURIComponent(sgcsPosterSVG);const body=map?'<rect width="150" height="150" fill="'+p.primary+'"/><rect x="150" width="150" height="150" fill="'+p.secondary+'"/>':sgcsArtwork(p.pattern,p,'media');return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(map?'0 0 300 150':'0 0 600 360')+'">'+body+'</svg>')}
let studioCoverOriginal=null,studioCoverKey='';
function updateStudioCover(p){const svg=document.querySelector('.hero .poster svg');if(!svg)return;if(!studioCoverOriginal)studioCoverOriginal={html:svg.innerHTML,view:svg.getAttribute('viewBox'),aspect:svg.getAttribute('preserveAspectRatio')};if(p){const key=sgcsArtwork(p.pattern,p,'cover');if(key===studioCoverKey)return;studioCoverKey=key;svg.setAttribute('viewBox','0 0 600 360');svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.innerHTML=key}else{studioCoverKey='';svg.setAttribute('viewBox',studioCoverOriginal.view);svg.setAttribute('preserveAspectRatio',studioCoverOriginal.aspect);svg.innerHTML=studioCoverOriginal.html}}
function refreshStudioMedia(p){sgcsLastP=p;
  if(!sgcsPosterSVG)updateStudioCover(p);
  sgcsHeroArt();
  for(const el of document.querySelectorAll('[data-art]')){
    const kind=el.dataset.art,attrs=kind==='picture'?[[el,'src'],...Array.from(el.parentElement.querySelectorAll('source')).map(x=>[x,'srcset'])]:[[el,kind==='video'?'poster':'src']];
    for(const [node,attr] of attrs){if(!studioOriginalMedia.has(node))studioOriginalMedia.set(node,node.getAttribute(attr));const val=p?studioArt(kind,p):studioOriginalMedia.get(node);if(val!=null&&node.getAttribute(attr)!==val)node.setAttribute(attr,val)}
  }
  const col=document.getElementById('f-col');if(col){const h=p?p.primary:'#075056';if(h!==studioLastFavorite){col.defaultValue=h;col.value=h;studioLastFavorite=h}}
}
function restoreStudio(p,dark){
  const root=document.documentElement,st=root.style;
  studioPalette=validStudio(p)?clone(p):null;studioDark=!!dark;
  if(studioPalette){
    for(const [k,v] of Object.entries(studioVars(studioPalette,studioDark)))st.setProperty(k,v);
    st.setProperty('color-scheme',studioDark?'dark':'light');root.dataset.theme=studioDark?'dark':'light';
  }else{
    for(const k of ['--bg','--ink','--mute','--hair','--soft','--sgcs-on-band','--sgcs-hero-accent','--sgcs-secondary','--sgcs-tertiary','--sgcs-fourth','--sgcs-button','--sgcs-on-button','--ui','--sgcs-on-ui','--sgcs-on-soft','--sgcs-muted-on-soft','--sgcs-link-on-soft','color-scheme'])st.removeProperty(k);
    root.removeAttribute('data-theme');
  }
  AE.setPalette(studioPalette);refreshStudioMedia(studioPalette);const hero=document.querySelector('.hero');if(hero){const v=sgVisual(studioPalette?.visual);hero.style.backgroundImage=studioPalette&&v.texture>=0?'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360">'+sgTexture({...studioPalette,foreground:studioPalette.onBand},v,'herotex')+'</svg>')+'")':'';hero.style.backgroundSize='600px 360px'}
}
function studioLum(h){return h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)}
function studioCR(a,b){const x=studioLum(a),y=studioLum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function studioText(bg,prefer){return [prefer,'#000000','#FFFFFF'].find(h=>studioCR(bg,h)>=4.5)||'#000000'}
function studioManual(k,h){
  if(!studioPalette||k==='gridColor')return;
  const p=clone(studioPalette);
  if(k==='primary'){p.band=h;p.primary=h;p.button=studioCR(p.background,h)>=3?h:studioText(p.background,h);p.onButton=studioText(p.button,p.onButton);p.link=studioText(p.background,h);p.onBand=studioText(h,p.onBand);p.heroAccent=studioText(h,p.secondary)}
  if(k==='accent'){p.accent=h;p.secondary=h;p.heroAccent=studioText(p.band,h)}
  restoreStudio(p,studioDark);
  parent.postMessage({type:'sgcs-override'},'*');
}
function receiveStudio(e){
  if(e.source!==parent||!validStudio(e.data?.tokens)||!['sgcs-palette','sgcs-reset-styles'].includes(e.data?.type))return;
  const p=e.data.tokens,dark=!!e.data.dark;
  const reset=e.data.type==='sgcs-reset-styles';
  /* 記事の色を先に合わせ（履歴にはまだ積まない）、配色の状態を入れてから積む。塗りは setColor のあと（--gr を配色の link にする） */
  studioPalette=clone(p);studioDark=dark;
  AE.setColors({primary:p.band,accent:p.accent},{silent:true,commit:!reset&&e.data.commit?'Color Studio':''});
  restoreStudio(p,dark);
  if(reset){AE.resetStyles();parent.postMessage({type:'sgcs-reset-done'},'*');return}
  parent.postMessage({type:'sgcs-applied'},'*');
}

addEventListener('message',receiveStudio);
let sgcsPosterSVG='',sgcsLastP=null;
function receivePoster(e){
 if(e.source!==parent||e.data?.type!=='sgcs-poster')return;
 const d=e.data;
 document.getElementById('sgcs-poster')?.remove();
 sgcsPosterSVG=typeof d.svg==='string'&&d.svg.startsWith('<svg')?d.svg:'';
 document.documentElement.classList.toggle('sgcs-poster-media',!!sgcsPosterSVG);
 heroType=d.posterType;
 heroDefault=d.heroDefault;
 if(!initialHeroSettings)initialHeroSettings=committedHeroSettings=heroSettings=d.heroSettings;
 syncHero();
 if(sgcsLastP)refreshStudioMedia(sgcsLastP);
 const sf=d.surface||{},b=document.body.style;
 b.backgroundImage=typeof sf.image==='string'&&sgcsSafeBg(sf.image)?sf.image:'';
 b.backgroundSize=b.backgroundImage?String(sf.size||''):'';
 b.backgroundRepeat=b.backgroundImage?'repeat':'';
}
addEventListener('message',receivePoster);
/* 記事の先頭の絵（クラやん 2026-12-06）：Color Studio と同じポスターを先頭の背景に敷く。
   狭い画面（1000px 未満）は題の下に余白を足し、絵を大きな題の後ろまで伸ばす。
   題の色の「自動」は2色刷り：絵の暗い所の上の文字は白、明るい所の上は黒（文字に絵から作った2色の画像を background-clip:text で敷く） */
let sgcsHero=null,sgcsArtKey='',sgcsToneSVG='',sgcsToneURL='';
let heroType='',heroDefault=null,initialHeroSettings=null,heroSettings={},committedHeroSettings;
// 縦向き（この画面が縦長）のときは heroSettings[型].p を使う。まだ無ければ横向きと同じ（あずま 2026-12-20）
function syncHero(){if(!heroDefault){sgcsHero=null;return}const own=heroSettings&&typeof heroSettings[heroType]==='object'&&heroSettings[heroType]?heroSettings[heroType]:{},src=innerHeight>innerWidth&&own.p&&typeof own.p==='object'?own.p:own,v={...heroDefault,...src};delete v.p;sgcsHero={...v,def:heroDefault}}
const sgcsSafeBg=v=>/^(url\("data:image\/svg\+xml,|(?:repeating-)?(?:linear|radial)-gradient\()/.test(v)&&!/[<>]|javascript:|expression\(/i.test(v);
const SGCS_TEXT=':scope>.wrap .crumb ol,:scope>.wrap hgroup h1,:scope>.wrap hgroup p,:scope>.wrap .hmeta,:scope>.wrap .sample';
(()=>{const st=document.createElement('style');st.id='sgcs-hero-css';st.textContent='.hero.sgcs-art{background:transparent!important;position:relative;overflow:hidden;isolation:isolate;padding-bottom:calc(var(--B)*3 + var(--sgcs-art-zone,0px))}.hero.sgcs-art>.wrap{position:relative;z-index:1}.hero.sgcs-art .poster{display:none!important}.hero.sgcs-art .crumb,.hero.sgcs-art .crumb ol{background:transparent}.sgcs-hero-art{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}.sgcs-art-in{position:absolute;transform-origin:50% 50%}.sgcs-art-in>svg{display:block;width:100%!important;height:100%!important;max-height:none!important}.hero.sgcs-two .crumb ol,.hero.sgcs-two hgroup h1,.hero.sgcs-two hgroup p,.hero.sgcs-two .hmeta,.hero.sgcs-two .sample{-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;background-repeat:no-repeat;caret-color:var(--ink)}.hero.sgcs-two h1 span{-webkit-text-fill-color:var(--sgcs-hero-accent,var(--or))}.sgcs-poster-media img[data-art=picture]{aspect-ratio:3/2;object-fit:contain;width:100%}.sgcs-poster-media video[data-art]{object-fit:contain}';document.head.append(st)})();
// 横長の写真の型：「位置を指定」の既定は、題と説明の下に本文の幅いっぱい・この縦横比の枠で置き、画像は枠の中で縦横とも中央（あずま 2026-12-20）
const SGCS_WIDE={'hero-photo':9/16};
const SGCS_ANCHORS={tl:[0,0],t:[.5,0],tr:[1,0],l:[0,.5],c:[.5,.5],r:[1,.5],bl:[0,1],b:[.5,1],br:[1,1]};
let sgcsLastGeom=null;window.sgcsHeroGeom=()=>sgcsLastGeom&&{...sgcsLastGeom};
function sgcsArtGeom(hero){
 const W=hero.clientWidth;if(!W||!sgcsHero)return null;
 const h=sgcsHero,d=h.def||{},narrow=W<1000,place=h.mode==='place',wide=place&&SGCS_WIDE[heroType];
 hero.classList.toggle('sgcs-art-placed',place);
 hero.classList.toggle('sgcs-art-stacked',place&&(narrow||!!wide));
 let bw,bh,left,top,tx,ty,scale;
 if(wide){
  const hr=hero.getBoundingClientRect(),wrap=hero.querySelector(':scope>.wrap').getBoundingClientRect(),gap=narrow?14:24;
  bw=wrap.width;bh=bw*wide;left=wrap.left-hr.left;top=wrap.bottom-hr.top+gap;
  hero.style.setProperty('--sgcs-art-zone',Math.ceil(bh+gap)+'px');
  tx=(+h.x||0)-(+d.x||0);ty=(+h.y||0)-(+d.y||0);
  scale=(+h.s||100)/(+d.s||100);
 }else if(place){
  const hr=hero.getBoundingClientRect(),wrap=hero.querySelector(':scope>.wrap').getBoundingClientRect();
  const gap=narrow?14:0;
  const width=narrow?Math.min(wrap.width,460):wrap.width*.38;
  const height=width*840/600;
  const baseScale=(+d.s||100)/100;
  bw=width/baseScale;bh=height/baseScale;
  left=(narrow?wrap.left+(wrap.width+width)/2:wrap.right)-hr.left-bw;
  top=(narrow?wrap.bottom:wrap.top)-hr.top+gap;
  hero.style.setProperty('--sgcs-art-zone',Math.ceil(narrow?height+gap:Math.max(0,height-wrap.height))+'px');
  tx=(+h.x||0)-(+d.x||0);ty=(+h.y||0)-(+d.y||0);
  scale=(+h.s||100)/100;
 }else{
  const zone=narrow?Math.round(Math.min(W*.75,460)):0;
  hero.style.setProperty('--sgcs-art-zone',zone+'px');
  const H=hero.clientHeight;
  bw=Math.max(W,H*600/840);bh=bw*840/600;left=(W-bw)/2;top=(H-bh)/2;
  tx=narrow?(+h.x||0)-(+d.x||0):(+h.x||0);
  ty=narrow?(+h.y||0)-(+d.y||0):(+h.y||0);
  scale=narrow?(+h.s||100)/(+d.s||100):(+h.s||100)/100;
 }
 const oc=!place||!!wide,A=SGCS_ANCHORS[h.a]||(oc?SGCS_ANCHORS.c:SGCS_ANCHORS.tr);
 // 回転の中心（ox,oy）は今までどおり。大きさの基準点（ax,ay）は選べる（あずま 2026-12-21）
 return {W,H:hero.clientHeight,bw,bh,left,top,tx,ty,r:+h.r||0,s:scale,place,oc,ox:oc?bw/2:bw,oy:oc?bh/2:0,ax:A[0]*bw,ay:A[1]*bh,par:wide?'xMidYMid slice':'xMidYMid meet'};
}
function sgcsHeroArt(){const hero=document.querySelector('header.hero');if(!hero)return;let box=hero.querySelector(':scope>.sgcs-hero-art');const on=!!(sgcsPosterSVG&&sgcsLastP&&sgcsHero);hero.classList.toggle('sgcs-art',on);
 if(!on){box?.remove();sgcsArtKey='';hero.classList.remove('sgcs-two','sgcs-art-placed','sgcs-art-stacked');for(const k of ['--sgcs-art-zone','--sgcs-on-band'])hero.style.removeProperty(k);for(const el of hero.querySelectorAll(SGCS_TEXT))for(const k of ['backgroundImage','backgroundSize','backgroundPosition'])el.style[k]='';return}
 if(!box){box=document.createElement('div');box.className='sgcs-hero-art';box.setAttribute('aria-hidden','true');box.innerHTML='<div class="sgcs-art-in"></div>';hero.prepend(box)}
 const inn=box.firstElementChild;if(sgcsArtKey!==sgcsPosterSVG){sgcsArtKey=sgcsPosterSVG;inn.innerHTML=sgcsPosterSVG;const sv=inn.querySelector('svg');if(sv){sv.removeAttribute('width');sv.removeAttribute('height');sv.removeAttribute('role');sv.removeAttribute('aria-label');sv.setAttribute('aria-hidden','true');}}
 const g=sgcsArtGeom(hero);if(!g)return;inn.querySelector('svg')?.setAttribute('preserveAspectRatio',g.par);sgcsLastGeom=g;Object.assign(inn.style,{left:g.left+'px',top:g.top+'px',width:g.bw+'px',height:g.bh+'px',transformOrigin:'0 0',transform:'translate('+(g.tx+g.ox)+'px,'+(g.ty+g.oy)+'px) rotate('+g.r+'deg) translate('+(g.ax-g.ox)+'px,'+(g.ay-g.oy)+'px) scale('+g.s+') translate('+(-g.ax)+'px,'+(-g.ay)+'px)'});sgcsTone(hero,g)}
// 2色の画像：紙の上に絵を同じ位置で描き、明るさで白（暗い所）と黒（明るい所）に分ける
function sgcsToneImage(g,paper,ink){const v=parseInt(ink.slice(1),16),ic=[v>>16&255,v>>8&255,v&255].map(x=>(x/255).toFixed(3)),tab=i=>Array.from({length:20},(_,k)=>k<10?'1':ic[i]).join(' ');
 const inner=sgcsArtKey.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+g.W+'" height="'+g.H+'" viewBox="0 0 '+g.W+' '+g.H+'"><defs><filter id="sgtone" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 0 1"/><feComponentTransfer><feFuncR type="discrete" tableValues="'+tab(0)+'"/><feFuncG type="discrete" tableValues="'+tab(1)+'"/><feFuncB type="discrete" tableValues="'+tab(2)+'"/></feComponentTransfer></filter></defs>'+
  '<g filter="url(#sgtone)"><rect width="'+g.W+'" height="'+g.H+'" fill="'+paper+'"/><g transform="translate('+(g.left+g.ox+g.tx)+' '+(g.top+g.oy+g.ty)+') rotate('+g.r+') translate('+(g.ax-g.ox)+' '+(g.ay-g.oy)+') scale('+g.s+') translate('+(g.ox-g.ax)+' '+(g.oy-g.ay)+')"><svg x="'+(-g.ox)+'" y="'+(-g.oy)+'" width="'+g.bw+'" height="'+g.bh+'" viewBox="0 0 600 840" preserveAspectRatio="'+(g.oc&&g.place?'xMidYMid slice':'none')+'" overflow="hidden">'+inner+'</svg></g></g></svg>'}
function sgcsTone(hero,g){const p=sgcsLastP,h=sgcsHero,els=[...hero.querySelectorAll(SGCS_TEXT)];
 if(h.tone==='dark'||h.tone==='light'){hero.classList.remove('sgcs-two');hero.style.setProperty('--sgcs-on-band',h.tone==='dark'?p.foreground:'#FFFFFF');for(const el of els)for(const k of ['backgroundImage','backgroundSize','backgroundPosition'])el.style[k]='';return}
 hero.style.setProperty('--sgcs-on-band',p.foreground);const svg=sgcsToneImage(g,p.background,p.foreground);
 if(svg!==sgcsToneSVG){sgcsToneSVG=svg;if(sgcsToneURL)URL.revokeObjectURL(sgcsToneURL);sgcsToneURL=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))}
 const hr=hero.getBoundingClientRect();for(const el of els){const r=el.getBoundingClientRect();el.style.backgroundImage='url("'+sgcsToneURL+'")';el.style.backgroundSize=g.W+'px '+g.H+'px';el.style.backgroundPosition=(hr.left-r.left)+'px '+(hr.top-r.top)+'px'}
 hero.classList.add('sgcs-two')}
addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='sgcs-hero')return;
 const {settings,label}=e.data;
 heroSettings=settings;
 syncHero();sgcsHeroArt();
 if(label&&JSON.stringify(settings)!==JSON.stringify(committedHeroSettings)){
  committedHeroSettings=settings;
  AE.commit(label);
 }
});
AE.on('page',i=>{if(i===0)sgcsHeroArt()});
{let t;const relay=()=>{clearTimeout(t);t=setTimeout(()=>{syncHero();sgcsHeroArt()},60)};addEventListener('resize',relay);const hh=document.querySelector('header.hero');if(hh&&window.ResizeObserver)new ResizeObserver(relay).observe(hh)}


/* 差し込み口につなぐ */
AE.addStateField('sgcs',{save:()=>clone(studioPalette),restore:(v,st)=>restoreStudio(v,st.sgcsDark),json:v=>v||null});
AE.addStateField('sgcsDark',{save:()=>studioDark,restore:()=>{},json:v=>!!v});
AE.addStateField('posterHero',{
 historyOnly:true,
 save:()=>committedHeroSettings,
 restore(settings){
  const restored=settings??initialHeroSettings;
  if(!restored)return;
  committedHeroSettings=restored;
  if(JSON.stringify(restored)===JSON.stringify(heroSettings))return;
  heroSettings=restored;
  syncHero();sgcsHeroArt();
  parent.postMessage({type:'sgcs-hero-restored',settings:restored},'*');
 }
});
const sendPanels=()=>parent.postMessage({type:'sgcs-panels',...AE.panelState()},'*');
AE.on('panels',sendPanels);
addEventListener('message',e=>{
 if(e.source===parent&&e.data?.type==='sgcs-panel-toggle')AE.togglePanel(e.data.panel);
});
AE.addExportCSS(st=>validStudio(st.sgcs)?['', '/* SGCS generated palette */',studioCss(st.sgcs,st.sgcsDark)]:null);
AE.on('color',(k,h)=>studioManual(k,h));
AE.on('layout',L=>{if(window.parent!==window)parent.postMessage({type:'sgcs-type-layout',layout:L},'*')});
addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='sgcs-type-layout')AE.setLayout(e.data.layout)});
AE.on('history',h=>{if(parent!==window)parent.postMessage({type:'sgcs-hist',...h},'*')});
addEventListener('message',e=>{if(e.source!==parent||parent===window||e.data?.type!=='sgcs-hist-cmd')return;if(e.data.cmd==='undo')AE.undo();else if(e.data.cmd==='redo')AE.redo();else if(e.data.cmd==='state')parent.postMessage({type:'sgcs-hist',...AE.historyState()},'*')});
addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='sgcs-chrome')AE.setChromeHidden(e.data.hidden)});
// 上の見出しの「Noto | Zen」（あずま 2026-12-21）：記事側の書体プリセットのボタンを押す（履歴・保存・お気に入りと同じ道）
addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='sgcs-face-set')return;const f=e.data.face;if(!['journal','zen','original'].includes(f))return;document.querySelector('#ly-face [data-face="'+f+'"]')?.click()});
AE.on('chrome-toggle',()=>{let main=false;try{main=window.frameElement?.id==='article-frame'}catch{}if(main)AE.setChromeHidden(!document.documentElement.classList.contains('chrome-hidden'));parent.postMessage({type:'sgcs-toggle-chrome'},'*')});
addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='sgcs-article')AE.loadArticle(e.data.post&&typeof e.data.post==='object'?e.data.post:null)});
// 全画面の右上の「縦に全部／ページごと」（あずま 2026-12-20）：親の sgcs-view-set で、縦長の道具バーの閲覧ボタン（縦長のページ／本）を押すのと同じことをする
// （閲覧ツールでなければ、1回目は閲覧ツールにするだけなので2回押す）。今の表示は sgcs-view で親に知らせる（html の paged の印を見る）
let viewSent=null;
const sendView=()=>{const p=document.documentElement.classList.contains('paged');if(p===viewSent)return;viewSent=p;if(parent!==window)parent.postMessage({type:'sgcs-view',paged:p},'*')};
new MutationObserver(sendView).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='sgcs-view-set')return;const b=document.querySelector('#rail [data-tool="browse"]');
 if(!b||document.documentElement.classList.contains('paged')===!!e.data.paged)return;if(b.getAttribute('aria-pressed')!=='true')b.click();b.click()});
AE.on('ready',()=>{parent.postMessage({type:'sgcs-ready'},'*');sendPanels();viewSent=null;sendView()});
})();
