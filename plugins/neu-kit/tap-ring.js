/* 押した物に外枠の線を出さない（クラやん claude-chat 2026-12-31。あずま 2026-12-31 22:07）。
   parts.css・neu-kit.js を使わない画面（記事エディター・Editorial Studio）用。使う画面には、同じ決まりがもう入っているので要らない。
   線は Tab キーで動かしている間（<html data-keys>）だけ出す。文字を打つ欄は、いままでどおり。
   中の画面（iframe）と外の画面は、片方で押した Tab がもう片方でも効くように、印をそろえる。 */
(()=>{'use strict';
const root=document.documentElement;
const near=()=>{const a=[root];try{for(let w=self;w!==w.parent;){w=w.parent;a.push(w.document.documentElement)}}catch{}
  for(const f of document.querySelectorAll('iframe'))try{a.push(f.contentDocument.documentElement)}catch{}return a.filter(Boolean)};
addEventListener('keydown',e=>{if(e.key==='Tab')near().forEach(r=>r.setAttribute('data-keys',''))},true);
for(const k of['pointerdown','mousedown','touchstart'])addEventListener(k,()=>near().forEach(r=>r.removeAttribute('data-keys')),{capture:true,passive:true});
/* <style> を足さない：記事を書き出したとき、線を消す決まりだけが残らないように */
const s=new CSSStyleSheet();s.replaceSync(`:root:not([data-keys]) :focus-visible:not(textarea,[contenteditable],input:not([type=range],[type=checkbox],[type=radio],[type=button])),
:root:not([data-keys]) input:is([type=checkbox],[type=radio]):focus-visible+*{outline:none!important}`);
document.adoptedStyleSheets=[...document.adoptedStyleSheets,s];
})();
