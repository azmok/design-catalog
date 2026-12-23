/* node --test plugins/zen-text/zen-text.test.cjs — 記事エディターの ZEN_SIZE と、このフォントを作ったときの倍率がずれていないか */
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const Z=new Function('window',read('zen-text.js')+';return window.AEZenText')({});
test('太さごとの倍率が ZEN_SIZE と同じ',()=>{
  const m=/ZEN_SIZE=(\{[^}]*\})/.exec(read('../../apps/article-editor/index.html'));assert.ok(m,'ZEN_SIZE が見つからない');
  assert.deepStrictEqual(Z.size,JSON.parse(JSON.stringify(new Function('return '+m[1])())));
});
test('4つの太さとも woff2 で、漢字を含まない',()=>{
  for(const w of [400,500,700,900])assert.strictEqual(Buffer.from(Z.woff2[w],'base64').toString('latin1',0,4),'wOF2');
  for(const r of Z.range.split(',')){const [a,b=a]=r.slice(2).split('-').map(x=>parseInt(x,16));assert.ok(b<0x3400||a>0x9fff,r)}
});
