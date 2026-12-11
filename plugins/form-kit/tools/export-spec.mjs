// form-kit.js（正本）から AI 用の spec.json を書き出す。
//   node plugins/form-kit/tools/export-spec.mjs          書き出す
//   node plugins/form-kit/tools/export-spec.mjs --check  ずれていたら 1 で終わる
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const K = require(join(here, '..', 'form-kit.js'));
const out = join(here, '..', '..', '..', 'design-systems', 'visual-design', 'favorite-forms', 'spec.json');

const spec = {
  id: 'favorite-forms',
  name: 'Favorite Forms（あずまの好きな抽象図形）',
  version: K.version,
  generated_from: 'plugins/form-kit/form-kit.js（手で直さない。tools/export-spec.mjs で書き出す）',
  code: { plugin: 'plugins/form-kit/form-kit.js', page: 'plugins/form-kit/index.html', global: 'window.FormKit', render: 'FormKit.render(id, {tokens, seed, image, ...}) -> SVG string', animate: 'FormKit.animate(svgEl, "wave"|"morph") -> stop()' },
  tokens: { keys: ['paper', 'ink', 'primary', 'secondary', 'glowA', 'glowB'], presets: K.PRESETS },
  layers: { geometry: '形', line: '線', material: '材質と光', photo: '写真', type: '文字' },
  relations: {
    poster: 'plugins/poster-kit の型（できあがった構図）',
    fm: 'design-systems/visual-design/form-motion-library の components[].id',
    codrops: '作り方・動き方の元になる記事'
  },
  forms: K.FORMS.map(({ render, ...d }) => d),
  references: K.REFS.map((r) => ({ ...r, image: `references/${r.id}.jpg` })),
  rules: [
    '形・色・材質を分ける：形は FormKit の部品、色はトークン、面のざらつきは plugins/texture-kit を重ねる',
    '1つの画面で「新しい形」（classic:false）は1〜2種まで。残りはクラシックの形と余白で組む',
    '飾りの SVG は aria-hidden。意味のある文字は SVG の外の HTML に書く',
    '動き（wave・morph）は prefers-reduced-motion で止まる。情報の読み取りを邪魔する位置に置かない',
    '参照画像は縮小版と出典だけを置く。構図や文字をそのまま写さない',
    '写真の部品は、あずまが用意した写真を使う。実在の人物の写真を Web から拾って入れない'
  ]
};
const text = JSON.stringify(spec, null, 2) + '\n';
if (process.argv.includes('--check')) {
  const now = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (now !== text) { console.error('spec.json が form-kit.js とずれている。node plugins/form-kit/tools/export-spec.mjs を流す'); process.exit(1); }
  console.log('spec.json は form-kit.js と一致');
} else {
  writeFileSync(out, text);
  console.log('書き出した:', out);
}
