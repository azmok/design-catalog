// swiss-forms.js（正本）から AI 用の spec.json を書き出す。
//   node plugins/form-kit/swiss/tools/export-spec.mjs          書き出す
//   node plugins/form-kit/swiss/tools/export-spec.mjs --check  ずれていたら 1 で終わる
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const K = require(join(here, '..', 'swiss-forms.js'));
const B = require(join(here, '..', 'balance.js'));
const out = join(here, '..', 'spec.json');

const spec = {
  id: 'swiss-form-kit',
  name: 'Swiss Form Kit（スイスデザイン＆あずま特選 SVG コレクション 34種）',
  version: K.version,
  authored_by: 'おジェ (Antigravity)',
  authored_date: '2026-12-18',
  color_balance_by: 'クラやん (Claude Code) 2026-12-18（v1.3.0：配色の外の色をなくす・比率の型・バランス合わせ）',
  generated_from: 'plugins/form-kit/swiss/swiss-forms.js（手で直さない。tools/export-spec.mjs で書き出す）',
  code: {
    plugin: 'plugins/form-kit/swiss/swiss-forms.js',
    page: 'plugins/form-kit/swiss/index.html',
    global: 'window.SwissFormKit',
    render: 'SwissFormKit.render(id, { w, h, tokens, seed, title, subtitle, kicker, number, gridOverlay, area, arrange }) -> SVG string',
    balance: 'plugins/form-kit/swiss/balance.js（window.SwissBalance：measure・compare・optimize）',
    options: {
      area: '形の大きさのつまみ 0.6〜1.4（既定 1）。主な形の大きさだけを変える',
      arrange: 'Object.keys(ARRANGEMENTS) のどれか。配色の役割を入れ替える（文字と紙の明暗差 4.5 未満は arrangeOk が弾く）',
      seed: '1 以上の整数に直す（数でない・0 以下は 1）',
      null_undefined: '既定値を上書きしない',
    },
  },
  color_balance: {
    doc: 'spec/ai/color-patterns.md',
    formula: 'share_k = (1 - r) * r^(k - 1) / (1 - r^4)（k は面積の順位 1〜4。役割の順は型の order）',
    roles: B.FOLD,
    patterns: B.PATTERNS,
    form_pattern: B.FORM_PATTERN,
    areas: B.AREAS,
    arrangements: K.ARRANGEMENTS,
    verdicts: {
      constrained: '配色の外が 1% 超、または墨と紙の明暗差 4.5 未満',
      matched: '4つの役割すべてで |実際 − 目標| ≤ tol',
      approximate: 'すべて ≤ 2 × tol',
      off: 'それ以外',
    },
    palette_purity: 'fill・stroke は配色の7色だけ。opacity での薄め・#fff などの固定色は使わない（mask の白黒とグリッド補助線は除く）',
  },
  counts: {
    total: K.FORMS.length,
    geometry: K.FORMS.filter((x) => x.category === 'geometry').length,
    layout: K.FORMS.filter((x) => x.category === 'layout').length,
    curated: K.FORMS.filter((x) => x.curated).length,
    presets: Object.keys(K.PRESETS).length,
    from_azuma_refs: K.FORMS.filter((x) => x.raindrop || x.pinterest).length,
  },
  tokens: {
    keys: ['paper', 'ink', 'primary', 'secondary', 'accent', 'mute', 'hair'],
    presets: K.PRESETS,
  },
  sources_researched: [
    'Raindrop MCP (api.raindrop.io/rest/v2/ai/mcp): 57 bookmarks / 43 tags reviewed (16 key design references attached below)',
    'Pinterest public design boards (jp.pinterest.com/indexlove/_profile/): de_swiss, de_abstractgraphic, de_topology, de_duo, de_ja_mag, de_fav',
    'Pinterest MCP (sunkimk/pinterest-mcp): Josef Müller-Brockmann Beethoven/Strawinsky/Musica Viva, Tristan Cognet, Lunar Opulence, STILL Neo-Swiss, Swiss Manifesto Quad, Bauhaus Elements',
    'Awwwards MCP (INSANE0777/Awwwards-mcp): The Content Architecture (SOTD Dec 2026), booleanSequence, Brutalism/Minimal collections',
    'Web / History: swissstyleposters.com Composition Library, Poster House The Swiss Grid, Richard Paul Lohse, Armin Hofmann, Karl Gerstner, Wim Crouwel',
    'Repository references: design-systems/visual-design/favorite-forms/references/F07-F10, Poster Atlas taxonomy',
  ],
  raindrop_refs: [
    { id: '1955017955', ref: 'rikoutaku.work/about' },
    { id: '1860376057', ref: 'astrocartography.asknovaastrology.com/where-should-i-live' },
    { id: '1860374754', ref: 'marioroudil.com' },
    { id: '1860374067', ref: 'teletech.events/archive' },
    { id: '1787371006', ref: 'sanrita.ca/en' },
    { id: '1787370724', ref: 'marijanapav.com/stamps' },
    { id: '1787362351', ref: 'contentarchitecture.dev' },
    { id: '1787361263', ref: 'tympanus.net/codrops/2026/07/09/building-an-interactive-wave-propagation-cube-grid-with-three-js/' },
    { id: '1668360679', ref: 'malvah.co/studio' },
    { id: '1652559318', ref: 'dentsulab.tokyo/en/about/' },
    { id: '1652558156', ref: 'prty.jp' },
    { id: '1652558022', ref: 'bascule.co.jp' },
    { id: '1639179006', ref: 'payloadcms.com' },
    { id: '1631885941', ref: 'subtract-ds.com/service' },
    { id: '1631878784', ref: 'ium.jp/projects/203/' },
    { id: '1631874701', ref: 'ds-k.site/about/' },
  ],
  pinterest_boards: [
    { board: 'de_swiss', url: 'https://www.pinterest.com/indexlove/de_swiss/' },
    { board: 'de_abstractgraphic', url: 'https://www.pinterest.com/indexlove/de_abstractgraphic/' },
    { board: 'de_topology', url: 'https://www.pinterest.com/indexlove/de_topology/' },
    { board: 'de_duo', url: 'https://www.pinterest.com/indexlove/de_duo/' },
    { board: 'de_ja_mag', url: 'https://www.pinterest.com/indexlove/de_ja_mag/' },
    { board: 'de_fav', url: 'https://www.pinterest.com/indexlove/de_fav/' },
  ],
  forms: K.FORMS.map(({ render, ...meta }) => meta),
  rules: [
    '既存の plugins/form-kit/form-kit.js とは分離し、後方互換を壊さない',
    '偶然のランダム配置ではなく、等比数列・内接比・斜交軸・隙間ゼロ円弧など数理秩序で構成する',
    '文字は textLength で引き伸ばさず、タイトな字間と行間・グリッド軸線への吸着で組む',
    '装飾用途の SVG は aria-hidden="true"。見本帳では日英切替とライト/ダーク両対応を保つ',
    '色は配色の7色だけで塗る。地の上の文字色は onT（紙と墨のうち明暗差の大きいほう）で選ぶ（v1.3.0）',
  ],
};

const text = JSON.stringify(spec, null, 2) + '\n';
if (process.argv.includes('--check')) {
  const cur = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (cur !== text) {
    console.error('spec.json が swiss-forms.js とずれている。node plugins/form-kit/swiss/tools/export-spec.mjs を流す');
    process.exit(1);
  }
  console.log('spec.json は swiss-forms.js と一致');
} else {
  writeFileSync(out, text, 'utf8');
  console.log('書き出した:', out);
}
