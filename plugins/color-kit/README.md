# Color Kit — 配色の道具（core ＋ 流儀ごとのエンジン）

クラやん・2026-12-13。あずまの依頼「スイスデザインの色を主色も数式で出す、主色2〜3色のパレット生成エンジン。Web などのサンプルを抽象化して数式に」「color-kit > swiss style のエンジンにしたい。このフローで今後スイス以外も抽象化できそう」。

**キット × 流儀**（`spec/ai/kits-plan.md` の案）のうち、color-kit を先に作った。流儀に依らない計算は `core/`、流儀ごとの分布は `<流儀>/` に置く。

| 場所 | 中身 | 手で直す？ |
|---|---|---|
| `core/cs-core.js` | Color Studio の「色のエンジン v3」の関数の写し（OKLab・OKLCH・明暗差・`tone`・`scale` など） | 直さない（生成物。正本は `apps/color-studio/index.html`） |
| `core/engine.js` | 流儀に依らない生成エンジン：分布から案を作り、読める条件で足切りし、らしさの点数を付ける | 直す（正本） |
| `swiss/style.json` | スイスの参考（お気に入りの画像の id）・あずまが選んだ配色・先に置いた値（prior）・読める条件・外の参考（`external`）・新しさの重み（`recency`） | 直す（正本） |
| `swiss/sources.json` | 2023年以降の参考 98 件（url・作者・年・受賞・ポスター／印刷物／Web・スイス・スタイルと判断した理由）と、届かず飛ばした所 | 直す（正本） |
| `swiss/_corpus-images/` | 参考の画像（ポスター・作品写真・Web の最初の画面 1440×900）。**コミットしない**（権利。`.gitignore`）。無ければ `build.py` は前の `corpus.json` の数字を使う | 置くだけ |
| `swiss/sets/sets.js`・`sets.json` | 見本の組 10種（図形と文字を組んだ1枚を 600×840 と 1440×900 で）。`sets.json` は AI 用の説明（名前・参考にした作品・役割・面積） | 直す（正本） |
| `swiss/corpus.json` | 参考から抜き出した色・面積・役割（紙・墨・強い色）。画像は持たない | 直さない（生成物） |
| `swiss/model.json` | corpus から数えた分布（AI はこれを読む） | 直さない（生成物） |
| `swiss/index.html` | 見本帳：作る・点数・プレビュー（見本の組 10種・ポスター 10種・図形 18種・記事の文字組み・画面の部品のタブ）・抽象化の中身 | 直さない（生成物。元は `_src/template.html`） |

```sh
# OpenCV が要る（uv で一時的に入れて流す）
uv run --no-project --with opencv-python-headless --with numpy python plugins/color-kit/_src/build.py          # 作り直す
uv run --no-project --with opencv-python-headless --with numpy python plugins/color-kit/_src/build.py --check  # ずれていないか（画像が無くても通る）
```

```js
// 使い方（ブラウザ：core/cs-core.js と core/engine.js を読み込む）
const eng = ColorKit.create(model, CSCore);           // model は swiss/model.json
const [p] = eng.generate({ tension: 15, hue: 25, accents: 1, ink: 'auto', seed: 7, n: 8 }); // 各案に area（紙・墨・主色・副色の面積の割合）も付く
eng.score({ paper: '#F4F1EA', ink: '#2F4472', primary: '#F15060', inkMode: 'colored' }); // → { total: 86, parts }
eng.toColorStudio(p);  // Color Studio のプリセット（JSON読込で入る形）
eng.toFormKit(p);      // Form Kit の tokens
```

## 崩し幅と推奨配分

- `tension` は 0〜100。旧 Color Studio の Swiss 15 と Avant-garde 85 を起点に、Mix 50 を追加。15 は元の配色生成・得点順。15 未満は強い色の明度と彩度の散らばりを絞る。
- 15 を超えたら、b = (tension − 15) / 85。強い色の明度・彩度の標準偏差を 1 + 0.8b 倍、彩度の平均を 1 + 0.55b 倍にする。色相差は元の標本から 20° または 170° へ b の割合で寄せる。採点は元のまま、表示順位は −|得点 − (100 − 50b)| + 25b × 主色の彩度。点数は目標値と一致するとは限らない。旧 Color Studio と同一の式ではない。
- `eng.textColors(p)` は link・onPrimary・onBand を返す。帯や図形に使う元色は変えず、文字だけ背景との比を4.5以上にする。記事とUIのリンクに適用。Color Studio へは配色を渡す。新しい崩し幅での並び順は引き継がない。
- `eng.areaPercent(p.area)` は参考資料の強い色の数別の分布を基に、4色の比率を最大剰余法で合計100%にする。各案と選択中の帯の幅がこの整数比に一致する。保存した配色や参考の4色はそのデータを正規化。図版や記事全体の実測面積ではない。
- 確認は `node plugins/color-kit/swiss/regression.cjs`。全120条件×3段階は末尾に `--full` を付ける。

## 今の分布から分かったこと（2026-12-13 18:20 作り直し：参考 114 件）

参考は F01〜F10（10）・選んだ配色（6）に、2023年以降の 98 件を足した：100 Beste Plakate 2023〜2025 のポスター 55、Swiss Design Awards 2023・2024 Graphic Design の作品写真 8、受賞スタジオと Raindrop のサイトの最初の画面 35（`swiss/sources.json`）。新しいほど重い（2026＝1.0・2025＝0.9・2024＝0.8・2023＝0.7）。

| 物差し | 前（16 件） | 今（114 件） | 読み方 |
|---|---|---|---|
| 強い色の数（件） | 1色 13・2色 3 | 0色 44・1色 43・2色 19・3色 8 | 白黒だけ（強い色なし）が多い。Web は 35 件中 25 件が強い色なし。色を使うなら1色が中心で、2〜3色は約 4 分の 1 |
| 色付きの墨 | 53% | 20%（prior 込み。画像だけだと 8%） | 最近の作品の墨はほぼ黒（明るさ 0.32 → 0.18・鮮やかさ 0.055 → 0.021）。Riso Federal のような紺の墨は少数派 |
| 主色の明るさ・鮮やかさ | 0.65・0.157 | 0.67・0.182 | 少し鮮やか（蛍光の黄緑・赤・マゼンタが増えた） |
| 紙 | 明るさ 0.963・鮮やかさ 0.008 | 0.964・0.003 | 生成りより白。デジタルの入稿データと Web の白が効く |
| 色相の離れ方（主色と墨・副色） | 120° 39%・150° 31%・0° 19%・90° 8% | 120° 28%・90° 26%・150° 18%・0° 14%・60° 7%・30° 5% | 120° が中心なのは同じ。90° 前後（赤 × 青紫・黄 × 青など）が増えて、離れ方が広がった |

面積と使い方（画像のある 108 件・重み付き。`model.json` の `usage`）：

| 物差し | 値 |
|---|---|
| 面積の平均 | 紙 44%・墨 11%・主色 22%・副色 3%・その他（写真・灰色）20% |
| 強い色 1色の作品 | 紙 35%・墨 6%・主色 42% — 1色なら面で大きく使う |
| 強い色 2色の作品 | 紙 28%・墨 13%・主色 28%・副色 13% — 副色は主色の約半分 |
| 主色の使い方 | 面・太い字 53%・細い字・線 22%・決めない 26% |
| 地 | 紙 86%・色の地 12%（黄色や蛍光の紙に黒い字）・暗い地 2% |

- 同じ物差しで測ると、Riso Federal 86（前 91）・Zürich Vermilion 96（前 86）・Ultramarine Glass 79（前 54）・旧パレット（紫 × 黄）57（前 45）。黒い墨の配色が上がり、旧パレットは今も一番低い。
- **紙の黄ばみの直し**：紙が「明るく色の薄い面」で鮮やかさが 0.02 を超えた 5 件を、全部の色の a・b を同じだけずらして 0.02 にした（明るさは変えない）。F05 0.024・bp-15153 0.031・bp-15136 0.049・bp-14923 0.033・web-babyinktwice-ch 0.043 → どれも 0.020。色の付いた紙（鮮やかさ 0.06 以上）は意図とみなして直さない。

## 参考を足す

- **お気に入りの画像**：`design-systems/visual-design/favorite-forms/references/F11.jpg` のように置き、`plugins/form-kit/form-kit.js` の `REFS` に1行、`swiss/style.json` の `refs` に id を足して `build.py` を流す。
- **選んだ配色**：`swiss/style.json` の `chosen` に1件（紙・墨・強い色・重み）。
- **最近の作品で作り直す・見本の組を作る**：[`prompts/color-kit-swiss-recent.md`](../../prompts/color-kit-swiss-recent.md) を CLI で流す（2023年以降の受賞作・最新のスイス・スタイル。チャットの作業場所は外のサイトにつながらない）。前の `color-kit-swiss-corpus.md` は使わない。

## ほかの流儀を足す

`<流儀>/style.json`（参考・prior・読める条件）を作り、`_src/build.py` の `STYLES` に名前を足す。`core/` はそのまま使える。

## 限り

- Awwwards・Weltformat・Swiss Design Awards 2025／2026 はこの環境から届かず（502）、使っていない。European Design Awards・TDC は届くが今回は集めていない（`sources.json` の `skipped`）。
- Web の年は撮った年（2026）。サイトそのものの制作年ではない。Swiss Design Awards は作品写真なので、台や背景の色が少し混ざる。
- 主色の使い方は太さだけで分けた（距離変換で太さ 12px 以上の画素が半分以上なら面、15% 以下なら細い字・線。長い辺 400px のとき）。その間・写真で散らばるものは決めない（unknown）。
- 画像から抜くと、細い字は縮めたときに消えるので「墨なし」になることがある（F07・F09）。写真の照明で紙が黄ばむ。
- 点数は「今の参考にどれだけ近いか」で、良し悪しそのものではない。

## プレビュー（2026-12-13 17:30 クラやん）

配色の札を押すと、その配色で下のプレビューが描き直される。部品は今あるキットを読むだけ（直さない）。

- **参考の配色で見る**（2026-12-13 18:59 あずまの希望）：「抽象化した中身」の各参考の「この配色で見る」を押すと、その参考の紙・墨・強い色でプレビューが描き直される。強い色が無い参考（白黒）は主色＝墨。墨が無い参考は、紙との比 4.5 以上で一番暗い色（無ければ黒か白）。面積は参考の `usage.area`
- **保存した配色**：プレビューの「この配色を保存」で、作った案も参考の配色も、このブラウザの localStorage（`color-kit:swiss:favorites:v1`）に残る。ほかの端末・ほかのブラウザには出ない。「保存した配色」の札を押すとプレビューに出る。× で1件外す、「全部消す」は2回押し（ダイアログが使えない画面があるため）

| タブ | 使う部品 | 色の当て方 |
|---|---|---|
| 見本の組 10種（左端・最初に開く） | `swiss/sets/sets.js`。図形は Form Kit の arcModule・dotMatrix を枠に入れる。字は Swiss Default の --lat。大きな題と色の面・グリッドの段と細い罫・見出しだけ・記事のヒーロー・Web の最初の画面・表と数字・半円のモジュール・点の行列と日付・色の地に墨の字・縦に積む語。主色の面の大きさは `area` から | 本文＝墨、大きい字と印＝主色（紙との比 3 未満なら墨）、帯＝広い色、リンク＝本文用の色 |
| ポスター 10種 | Poster Kit（`../poster-kit/poster.js`＋`../texture-kit/texture.js`）。原画像のみの型にも既存の見本画像を表示。立体タイルは three.js を読まず SVG で描く | background＝紙・foreground＝墨・primary/secondary＝面積で割り当て・tertiary/fourth＝対応する淡い段・muted＝墨の段 |
| 図形 18種 | Form Kit（`../form-kit/form-kit.js`） | `toFormKit` と area・step |
| 記事の文字組み | Swiss Default の題の帯・本文・表・引用・注 | 帯＝推奨面積の広い色、文字は帯との比4.5以上。句点は他方の色、対比3未満なら見出しと同色 |
| 画面の部品 | ボタン・リンク・札・お知らせ・入力・カード | 主色のボタンの字は、比の高いもの（墨・紙・白・黒） |

役割の決まり：本文の文字は墨。記事の帯とポスターは推奨面積を参照。本文リンクは副色を基に紙との比を4.5以上に補正。


### 面積の確認と再現

作品下の「面積」を開くと、推奨・推定・差・その他・紙と墨の対比を確認できる。画像の同色や読み込み制限は未測定。Matched は面積のみ。[全型の比較](../../spec/human/color-distribution.html) ／ [計算式・型別の制約とAPI](../../spec/ai/color-distribution.md)

共通処理は core/distribution.js、Swiss 固有の描画は swiss/preview.js と sets/sets.js。Textastic ではリポジトリの相対パスを保って swiss/index.html を開く。既存の画像とJSを参照する。単体ファイルには `python3 plugins/color-kit/_src/standalone.py /tmp/swiss.html` でJSと参考画像を埋め込む。外部フォントはオフラインでは端末の代替書体になる。

リポジトリ直下で実行。ブラウザ試験は Playwright、NumPy、Pillow と各ブラウザが必要。BROWSER に chromium / webkit / firefox、システム版を使う場合は EXECUTABLE に実行パス。FONT は Noto Sans JP の 400 と 700 を用意して 400 の woff パスを指定。OFFLINE=1 は外部フォントを使わない。旧版 ee42f85 のサーバーには COUNT=49 で現行 audit.py を実行。

```sh
python3 plugins/color-kit/_src/build.py --check
node plugins/color-kit/swiss/regression.cjs --full
node plugins/color-kit/swiss/distribution.cjs
python3 -m http.server 8000 --bind 127.0.0.1
# 別端末
ROTATE=1 python3 plugins/color-kit/swiss/audit.py /tmp/swiss
python3 plugins/color-kit/swiss/interaction.py /tmp/controls
```

### 主色の指定と表示テーマ

- ピッカーまたは HEX 入力（3桁・6桁、# 省略可）で主色を固定。Enter またはフォーカスを外して確定。Esc で入力を戻す。「作り直す」や崩し幅の変更でも固定を維持。「固定を解除」、色相変更、「任せる」で従来の生成に戻る。
- `eng.generate({primary:'#37308E'})` は指定値を優先。OKLCH の色相から残りの色を生成し、指定色を含めて採点する。無彩色の基準角は0°。紙との対比が3未満でも指定色を補正せず、該当案に警告する。本文・帯の文字・リンクの判定は継続。
- 操作画面の自動／ライト／ダークを切り替える。自動は端末設定に追従。保存可能な場合は localStorage の color-kit.theme に選択を記録。生成色とプレビューの色には影響しない。

## 面積編集コア（2026-12-18）

`core/area-editor.js` は Color Studio・Editorial Studio のポスター用面積編集エンジン。UI/描画に依存しない。ブラウザでは `ColorArea`、Node では CommonJS。

- `idsFor(count)` は white / black / primary / secondary の不変IDを返す。
- `normalize(values,ids)` は合計100の整数へ最大剰余法で正規化。 `boundary(values,ids,index,delta)` は隣接2色で移譲、`setShare(values,ids,id,value)` は残りを比例配分。
- `plan(swatches,target,locks,CSCore)` は固定可能な背景・文字・アクセントの役割とコントラスト警告を返す。色の値はそのまま。 `tokens(plan,original)` で描画側へ渡す一時トークンに変換。
- `measure(rgba,plan,CSCore)` は OKLab 距離0.055未満の最寄りの色を分類し、同色はグループ化する。未分類・透明をその他として含め、各色の目標との差と合計誤差（L1/2）を返す。
- `recommend(profile,count,dark)`：Swiss は既存 `swiss/model.json` の重み付き観測 n=44/38/18（0/1/2有彩色）。My collection は Form Kit の `swiss/research/color-patterns-data.json` 全237件のうち Pinterest・Drive・Raindrop から抽出された平坦色かつ明るい地の85件 n=18/30/37。各有彩色が2%以上を判定閾値として分類。他の色を除外して100%に再正規化した参考値で、美しさの保証や新規分析ではない。
- 既存の `distribution.js`、Swiss 見本帳・Form Kit の既存APIは未変更。次段階で adapter を共有し、各描画形式に面積実測を展開する。
