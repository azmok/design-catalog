/* 生成物：plugins/color-kit/_src/build.py が apps/color-studio/index.html の「色のエンジン v3」から抜き出す。手で直さない。
 * 式の正本は Color Studio。Color Studio を直したら build.py を流す（--check がずれを止める）。
 * scale(h, bg) は bg を必ず渡す（Color Studio の既定の paper() はここに無い）。 */
(function (root) {
"use strict";
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const rad=h=>h*Math.PI/180;const norm=h=>(h%360+360)%360;
const lin=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;const gam=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16)/255);const hex=a=>'#'+a.map(x=>Math.round(clamp(x)*255).toString(16).padStart(2,'0')).join('').toUpperCase();
function lab(h){const [r,g,b]=rgb(h).map(lin);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function linear([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
const lch=([L,a,b])=>[L,Math.hypot(a,b),norm(Math.atan2(b,a)*180/Math.PI)];const polar=([L,C,H])=>[L,C*Math.cos(rad(H)),C*Math.sin(rad(H))];const inGamut=a=>linear(a).every(v=>v>=-1e-7&&v<=1.0000001);
function mapColor(L,C,H){L=clamp(L);C=Math.max(0,C);let p=polar([L,C,H]);if(!inGamut(p)){let lo=0,hi=C;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(inGamut(polar([L,m,H])))lo=m;else hi=m}p=polar([L,lo,H])}return hex(linear(p).map(v=>gam(clamp(v))))}
const labHex=p=>mapColor(...lch(p));const mix=(a,b,t)=>labHex(lab(a).map((v,i)=>v*(1-t)+lab(b)[i]*t));const dist=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));const lum=h=>rgb(h).map(lin).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
const STEPS=12,targets=[1.05,1.10,1.18,1.28,1.45,1.70,2.2,3.0,4.6,5.8,8.0,13];
function apca(t,b){const Y=h=>{const y=rgb(h).reduce((v,x,i)=>v+x**2.4*[.2126729,.7151522,.072175][i],0);return y>.022?y:y+(.022-y)**1.414};const yt=Y(t),yb=Y(b);if(Math.abs(yb-yt)<.0005)return 0;if(yb>yt){const s=(yb**.56-yt**.57)*1.14;return s<.1?0:(s-.027)*100}const s=(yb**.65-yt**.62)*1.14;return s>-.1?0:-(s+.027)*100}
const lc=(t,b)=>Math.abs(apca(t,b));
const isDarkBg=bg=>lum(bg)<.18;
function toneAt(L,seed){const [Ls,Cs,Hs]=lch(lab(seed));const hill=clamp(4*L*(1-L)/Math.max(.05,4*Ls*(1-Ls)));return mapColor(L,Math.min(.4,Cs*hill),Hs)}
function tone(bg,seed,r,dir){const Lb=lab(bg)[0],d=dir?dir>0:isDarkBg(bg);let lo=d?Lb:0,hi=d?1:Lb;for(let i=0;i<28;i++){const m=(lo+hi)/2,c=contrast(bg,toneAt(m,seed));if(d){if(c>r)hi=m;else lo=m}else{if(c>r)lo=m;else hi=m}}return toneAt(d?hi:lo,seed)}
function scale(h,bg=paper()){const s=targets.map(r=>tone(bg,h,r)),rk=contrast(bg,h);const k=targets.reduce((b,r,i)=>Math.abs(Math.log(r/rk))<Math.abs(Math.log(targets[b]/rk))?i:b,0);s[k]=h;return s}
function foundation(kind,ss){if(kind==='Pure')return ['#FFFFFF','#000000'];const a=ss.length?[0,1,2].map(i=>ss.reduce((v,h)=>v+lab(h)[i],0)/ss.length):[.5,0,0];if(kind==='Warm'||kind==='Cool'){const p=polar([0,.045,kind==='Warm'?70:245]);a[1]+=p[1];a[2]+=p[2]}const [,C,H]=lch(a);return [mapColor(kind==='Warm'?.965:kind==='Cool'?.975:.98,Math.min(.014,.09*C),H),mapColor(kind==='Warm'?.225:kind==='Cool'?.21:.20,Math.min(.018,.12*C),H)]}
const API = { clamp,rad,norm,lin,gam,rgb,hex,lab,lch,polar,mapColor,labHex,mix,dist,lum,contrast,STEPS,targets,apca,lc,isDarkBg,toneAt,tone,scale,foundation };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
root.CSCore = API;
})(typeof window !== "undefined" ? window : globalThis);
