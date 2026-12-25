/* Mixed Type v1 — 欧文（等幅）＋和文 Zen Kaku Gothic New の混植。画面は持たない。
   クラやん（claude-code）2026-12-26・ai-brains #007。mixed-type.js は build.py が作る（この .core.js と tokens.json が正本） */
(function(root){'use strict';
const TOKENS=/*@tokens*/null,FONTS=/*@fonts*/null;
const J=TOKENS.japanese,q=s=>/^(system-ui|sans-serif|monospace)$/.test(s)?s:'"'+s+'"';
const preset=id=>TOKENS.presets[id]||Object.values(TOKENS.presets).find(p=>p.face===id)||null;
/* 欧文 → 仮名・約物 → 漢字 → 控え、の順 */
const family=id=>[TOKENS.latin[preset(id).latin].alias,J.aliases.text,J.aliases.kanji,...J.fallback].map(q).join(',');
/* 埋め込みの欧文の @font-face（通信なし） */
const latinCSS=(id,weights)=>{const k=preset(id).latin,f=FONTS[k];return (weights||Object.keys(f.woff2)).map(w=>'@font-face{font-family:"'+TOKENS.latin[k].alias+'";font-style:normal;font-weight:'+w+';font-display:swap;src:url(data:font/woff2;base64,'+f.woff2[w]+") format('woff2');unicode-range:"+f.range+'}').join('\n')};
/* 太さ → 用意した4つの太さ → 字間から引く em。CSS の書体選びと同じ寄せ方 */
const slot=w=>w>=800?900:w>=600?700:w>=450?500:400;
const comp=w=>J.compensationEm[slot(+w||400)];
/* 字間は「本来の字間（--ae-ls）− 太さごとの補正（--ae-c）」。--ae-ls は長さとして登録し、letter-spacing と同じ受け継ぎ方にする */
const PROPERTY='@property --ae-ls{syntax:"<length>";inherits:true;initial-value:0px}';
const LS='calc(var(--ae-ls) - var(--ae-c)*1em)';
/* 要素ごとの編集（宣言の組）を混植用に読み替える：字間は本来の値のまま、書体を替えた要素では補正を外す */
function edit(decls){const out=[];let own=false;for(const [p,v] of decls){if(p==='letter-spacing')out.push(['--ae-ls',v==='normal'?'0px':v]);else out.push([p,v]);if(p==='font-weight'&&+v)out.push(['--ae-c',String(comp(v))]);if(p==='font-family'||p==='font')own=true}
  return {decls:own?[...out.filter(d=>d[0]!=='--ae-c'),['--ae-c','0']]:out,own}}
root.MixedType={version:TOKENS.version,tokens:TOKENS,fonts:FONTS,preset,family,latinCSS,slot,comp,PROPERTY,LS,edit};
if(typeof module==='object'&&module.exports)module.exports=root.MixedType;
})(typeof window!=='undefined'?window:globalThis);
