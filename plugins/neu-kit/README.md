# Neu Kit — ニューモーフィズムの共通部品

クラやん（claude-chat）・2026-12-27。あずまの既定（[azuma-defaults.json](../../spec/ai/azuma-defaults.json)）の「操作する部品」「影」「アイコン」の正本。

| ファイル | 中身 | 直す？ |
|---|---|---|
| `neu.css` | 地・光・影・文字・アクセントの値（`--neu-*`）。Studio で使う中立の色 | 正本 |
| `palettes.css` | スイスの6配色から作った `--neu-*`。`<html data-palette="riso-federal">` で選ぶ | 生成物。正本は `../color-kit/swiss/style.json` の `chosen` |
| `palette.py` | 配色 → ニューモーフィズムの色の式。6配色が合わないときも、ここで同じ形の CSS を出す | 正本 |
| `shadow.css` | 紙面の影の3段（`--sh-1`〜`--sh-3`） | 正本 |
| `parts.css` | アプリの骨組み（`neu-app`・`neu-bar`・`neu-work`・`neu-panel`）と部品（`neu-btn`・`neu-opts`・`neu-input`・`neu-field`・`neu-select`・`neu-sheet`・`neu-card`・`neu-dialog`） | 正本 |
| `soft.css`・`soft.js` | 柔らかい版（`<html data-neu="soft">` のときだけ）。丸い出っ張り、へこんだ溝の中を動くつまみ、アクセントで塗ったオン。`parts.css` のあとに読む。**あずまの既定の見た目**（あずま 2026-12-30。新しいアプリ・HTML、Color・Typography・Flow・Website の各 Studio、Design Library）。Editorial Studio と記事エディターは `parts.css` のまま | 正本 |
| `tabs.js`・`tabs.css` | パネルの中のタブ（`data-neu-tabs`）。設定の種類が多いとき、箱を増やさずに分ける（クラやん claude-chat 2026-12-30） | 正本 |
| `relief.css`・`relief.js` | 凹凸の文字とリンク：型押し `.neu-press`・浮き `.neu-raised`・へこみ `.neu-sunk`・見出し用のインク `.neu-ink`・彫ったリンク `a.neu-link`・紙の目 `--rl-grain`（クラやん claude-chat 2026-12-29）。JS は型押し・へこみの文字と、リンクが使う | 正本 |
| `neu-kit.js` | 操作の絵（`data-icon`）と、設定パネルの開閉（`data-neu-panel`） | 正本 |

## 使う

1. [templates/neu-swiss-app/index.html](../../templates/neu-swiss-app/index.html) を写して始める。
2. このリポジトリの中なら、`scripts/build_apps.py` の `APPS` に1行足す。`<style data-plugin="neu">` などの印に、正本が埋まる。
3. 外のリポジトリなら、埋まった後のファイルをそのまま持っていく。版が分かるように、写した日を残す。

```html
<button class="neu-btn" data-icon="close" aria-label="閉じる"></button>
```

- オンは `aria-pressed`・`aria-selected`・`aria-expanded`・`aria-current` で示す。見た目用のクラスを作らない。
- 選ぶ物は、7つまで `<fieldset class="neu-opts">` のタブ。8つ以上は検索つきの一覧。どちらも `<select data-picker>` と書けば [picker](../picker/README.md) が自動で変える。`.neu-select` は前からある画面のために残してある。
- 入力（`.neu-input`）はへこみ。絵を付けるときは `<label class="neu-field" data-icon="search">` で包む。
- 文中のリンクは `<a class="neu-link" href="…">`。色も下線も使わず、字そのものを面に沈める（あずま 2026-12-29）。`relief.js` も読む（無いときは、縁の光だけの簡単な版になる）。あとから足したリンクには `NeuRelief.refresh()`。底の濃さは `<html data-link="pale">`（淡い）・`"dark"`（濃い。明暗差 4.5 以上が要るとき）。字の中には色を入れず、まわりに細い色の枠を付ける（あずま 2026-12-30）：`<html style="--rl-line:#c6213e;--rl-line-a:.8;--rl-line-w:.35px">`（色・濃さ・太さ。太さは 0.1〜0.5px が目安、0 で枠なし）。影の色は `--rl-shade`（0%＝黒、100%＝枠の色）。縁の光の強さは `--rl-lip-a`、光の広がりは `--rl-blur` と `data-link-light`。既定は #c0ffb8・100%・0.3px。
- 題は `<b class="neu-press">`。大事なことを、色の薄い凹凸の字だけで伝えない（`data-ink="0〜1"` で濃くできる）。
- **押した物に、外枠の線を出さない**（あずま 2026-12-31）。へこみと塗りで足りる。線は、Tab キーで動かしている間だけ出る（`neu-kit.js` が `<html data-keys>` を付ける）。Neu Kit の部品を使わない画面（記事エディター・Editorial Studio）は `tap-ring.js` が同じことをする。
- 絵の名前は `NeuKit.names`。足りない絵は `neu-kit.js` に足し、画面ごとに描かない。
- 文字に使うのは `--neu-acc`（地との明暗差 4.5 以上）。`--neu-pop` は元の強い色で、図形と面だけに使う。
- 白い光と影の組（`--neu-up-s`）は押せる物だけ。紙・カード・図には `--sh-*` を使う。

## 使っている所

Color Studio・記事エディター・Editorial Studio は `neu.css` を読む（部品の形は、それぞれの `<style id="neu-ui">`）。Typography Studio・見本・出発点は `parts.css` まで使う。
