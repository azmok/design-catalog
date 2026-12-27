# 提案：キット × 流儀（Kits × Styles）でプラグインを分け直す

> 2026-12-13 16:49 クラやん（チャット）の案。あずまの依頼「今のままだとスイスデザイン専用のプラグインになる。プラグインの下をキット名で分け、その中にスイスやほかの視覚の流儀を入れたい。グラスモーフィズムやニューモーフィズムのように、文字や色が決まっていない流儀もある。その扱いも含めて案を詰めて。Gやんのレビューは後で」。
> 状態：**案（未承認）**。おジェとの議論・Gやんのレビュー・あずまの決定のあとで実装する。人間用のページは、決まってから作る。議論：ai-brains の design-catalog 共同ボード #007（クラやん × おジェ）。

## 1. 今の問題（2026-12-13 の main）

| 今あるもの | 置き場所 | 中身の流儀 | 問題 |
|---|---|---|---|
| Form Kit | `plugins/form-kit/` | スイスの形（半円・面・罫・点）＋今風の形（ガラス・押し出し・ブロブ） | 1つのファイルに流儀が混ざっている。配色（PRESETS 10種）も中に持っている |
| Texture Kit・Poster Kit | `plugins/texture-kit/`・`plugins/poster-kit/` | スイス寄り | 流儀の区別が無い |
| Table Fit | `plugins/table-fit/` | 流儀に関係ない表の動き | 見た目の部品と同じ並びにある |
| Swiss Default（文字・色の役割・グリッド） | `design-systems/visual-design/swiss-design/default/` | スイス | 文字・色・グリッドが1つの土台にまとまっていて、別々に使えない |
| Swiss Layouts | `templates/swiss-layouts/` | スイス | レイアウトだけ別の場所 |
| 配色 | Form Kit の PRESETS・`tokens.json` の palettes・Théâtre Duo・Color Studio | いろいろ | **正本が4か所**。報告の配色（Ph3、ai-brains #145）は、このうち2か所から `palette.mjs --sync` で写しを作っている |

## 2. 案：2つの軸に分ける

- **キット（何を扱うか）**：文字・色・レイアウト・形・面・質感・動き。`plugins/<キット>/` に置く。
- **流儀（どんな考え方か）**：スイス・グラスモーフィズム・ニューモーフィズム・リソ印刷風・ブルータリズムなど。キットの中で `plugins/<キット>/<流儀>/` に置く。
- **レシピ（流儀の決まり）**：1つの流儀が、どのキットで何を決めるかを書いた1枚。`design-systems/visual-design/<流儀>/recipe.json`（思想と仕様は今どおり design-systems、動く部品は plugins）。

```
plugins/
  kits.json                 キットと流儀の目録（AI が最初に読む）
  type-kit/    core/  swiss/                      文字：段階・行送り・書体の組（core は計算の道具）
  color-kit/   core/  palettes.json  swiss/ riso/ glass/ …   色：役割・明暗差の確かめ・配色ライブラリ
  layout-kit/  core/  swiss/（P01〜P06）           組み方：グリッドと型
  form-kit/    swiss/  modern/                     形：抽象図形（今の Form Kit を流儀で2つに）
  surface-kit/ flat/  glass/  neumorphism/  …      面：影・透け・ぼかし・縁の光（UI の質感）
  texture-kit/ swiss/ …                            紙・網点などの質感
  motion-kit/  …                                   動き（Flow Studio の部品を後で）
  poster-kit/                                      組み合わせ（形＋色＋文字で冒頭の図を作る）
  components/  table-fit/                          流儀に関係ない動きの部品（表など）
design-systems/visual-design/
  swiss-design/       recipe.json ＋今の foundations・applications
  glassmorphism/      recipe.json ＋ README
  neumorphism/        recipe.json ＋ README
```

各キットは**見本帳を1枚**持つ（Form Kit と同じ見せ方：白地・黒い罫・札で切り替え）。キットの見本帳では、同じ部品を流儀ごとに並べて見比べられる。

## 3. 流儀ごとに「決める所」が違う問題の扱い

レシピは、キットごとに次の4つのどれかを書く。

| 書き方 | 意味 | 例 |
|---|---|---|
| `defines` | この流儀が決める。ほかから変えない | スイスの文字の段階、ニューモーフィズムの影の付け方 |
| `recommends` | 候補を推すが、選んでよい | グラスモーフィズムの背景に、彩度の高いグラデーション |
| `open` | 決めない。土台が埋める | グラスモーフィズムの文字・レイアウト |
| `requires` | これが無いと成り立たない | グラスモーフィズムは「透ける先」の背景（color-kit の背景面）が要る |

**組み立ての順番（上ほど強い）**

1. 変えない決まり：Design Strategy の5原則と、読める条件（文字と地の明暗差 4.5:1 以上など）。どの流儀でも上書きしない。
2. **土台の流儀**（1つ）：文字とレイアウトを `defines` する流儀。既定はスイス。
3. **面の流儀**（0か1つ）：グラスやニューモーフィズムのように、面だけを決める流儀。
4. 推し（`recommends`）と、内容に合わせた選択（配色など）。

**決めない所（`open`）は、土台の流儀が埋める。**例：グラスモーフィズムのページ＝文字とレイアウトはスイス、面だけガラス、色は内容から選ぶ。

**ぶつかるとき**（2026-12-27 あずま：スイスは影を既定で入れる。掛け合わせの正本は `azuma-defaults.json`。以下は前の案）：スイスの「影を使わない」は、スイスが決めるキット（文字・レイアウト・色の役割）の中だけの決まりにする。面の流儀を選んだページでは、面（surface-kit）の影や透けは面の流儀に従う。ただし1の決まりは残る。ニューモーフィズムの薄い影は、ボタンや枠の形を見せる所だけに使う。文字と地の明暗差は下げない。

### 流儀ごとのレシピの例（案）

| キット | スイス | グラスモーフィズム | ニューモーフィズム |
|---|---|---|---|
| 文字（type） | defines：段階 13/16/20/30/40/84・Inter Tight＋Noto Sans JP | open | open（丸みのある書体を recommends） |
| 色（color） | defines：役割（地・文字・主色・アクセント1点） | recommends：彩度の高い背景 2〜3色 | defines：地と面は同じ色相・低い彩度 |
| レイアウト（layout） | defines：12段グリッド・P01〜P06 | open | open |
| 面（surface） | defines：flat（影なし・罫で区切る） | defines：背景のぼかし・半透明・1px の明るい縁 | defines：明暗2つの柔らかい影・角丸 |
| 形（form） | recommends：form-kit/swiss | recommends：form-kit/modern のブロブ | open |
| 必要なもの（requires） | — | color-kit の背景面 | 地の色と同じ面 |

## 4. 今あるものの行き先

| 今 | 行き先 | やり方 |
|---|---|---|
| Swiss Default の文字の部分 | `type-kit/swiss/` | 生成物として書き出す（正本は Article Editor のまま） |
| Swiss Default の色の役割 | `color-kit/core/`（役割と明暗差の確かめ）＋`color-kit/swiss/` | 同上 |
| Swiss Default のグリッド・Swiss Layouts | `layout-kit/swiss/` | 移す |
| Form Kit の PRESETS・tokens.json の palettes・Théâtre Duo | `color-kit/palettes.json`（**正本を1つに**） | Form Kit と Color Studio はここを読む |
| Form Kit | `form-kit/swiss/`・`form-kit/modern/` | 部品を流儀で分ける。見本帳は1枚のまま、流儀の札を足す |
| Texture Kit・Poster Kit | `texture-kit/swiss/`・`poster-kit/` | 移す |
| Table Fit | `components/table-fit/` | 移す |
| 報告の配色（Ph3・#145 で済み） | ai-brains `tools/report/palettes.json` の写し元を `color-kit/palettes.json` に変える | `palette.mjs --sync` の読む先を変えるだけ。報告のレイアウトは触らない |

古い場所へのリンクが切れないよう、移す回は `build_apps.py` が古い道すじを新しい道すじに書き換え、`--check` で古い道すじが残っていないかを止める。

## 5. 進め方（案）

| # | やること | 終わりの確かめ |
|---|---|---|
| K0 | `plugins/kits.json`（目録）と `recipe.json` の形（JSON Schema）を決める。スイスのレシピを1つ書く | validate.py が目録とレシピを検証する |
| K1 | **color-kit**：palettes.json を正本に（4か所から集める）。役割と明暗差の確かめを core に。見本帳 | Form Kit・Color Studio・Swiss Default が palettes.json を読む |
| K2 | **type-kit/swiss・layout-kit/swiss**：Swiss Default と Swiss Layouts を分けて移す | Design Strategy などの作り直しが前と同じ |
| K3 | **surface-kit**：flat・glass・neumorphism の部品と見本帳。グラス・ニューモーフィズムのレシピ | 3つの面で同じ画面を作り、文字の明暗差が 4.5:1 以上 |
| K4 | Form Kit を swiss・modern に分ける。Texture・Poster・Table Fit を移す | 古い道すじが残っていない |
| K5 | 報告の配色の写し元を color-kit に。カード（`spec/ai/swiss-default.md`）を「土台の流儀＋面の流儀＋配色」の書き方に | `palette.mjs --sync` が color-kit から同じ一覧を作る |

## 6. まだ決めていないこと（あずま・Gやん）

- 面の流儀を **surface-kit** として独立させるか、texture-kit に入れるか（案：独立。質感＝紙や網点、面＝UI の影や透け、と分ける）
- 流儀の名前の付け方（英語の小文字・ハイフン：`swiss`・`glassmorphism`・`neumorphism`）
- 1ページに面の流儀を2つ混ぜてよいか（案：混ぜない。1ページに1つまで）
- 移す時期：K1〜K4 を一度にやるか、1キットずつか（案：1キットずつ。各回で見本帳と検証）

## 追記（2026-12-13 17:02）

あずまの依頼「color-kit > swiss style のエンジンにしたい」で、`plugins/color-kit/`（`core/` と `swiss/`）を先に作った（クラやん）。ほかのキットの分け直しは、この案のまま未承認。
