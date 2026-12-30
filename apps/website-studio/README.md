# Website Studio（v0.1.0・試作）

> **2026-12-30（クラやん claude-chat）**：「俺のデフォルト」を当てた。道具の面は Design Library の柔らかいニューモーフィズム（`data-neu="soft"`）、設定は調整パネル1つに集め、タブで分ける（造形・配色・文字・動き・罫線・部品・保存。見本のサイトの見た目は変えていない）。罫線は初めはオフ。状態は端末に残り、「保存」タブからまるごと JSON で書き出す・読み込む。決まりは [あずまの既定](../../spec/ai/azuma-defaults.json)。

作成：クラやん（claude-chat）2026-12-26。Kit を1つの画面で組み合わせ、Noe Shiftica のリデザインの実物で確かめる統合アプリ。設計の元：ai-brains `projects/design-catalog/handoff/specs/2026-12-20-gpt-studio-architecture.md` の Website Design Studio。

`index.html` を開くだけで動く。今あるページは Journal の一覧だけ。

| 画面 | できること | 正本 |
|---|---|---|
| 造形 | A〜G の切り替え、7案を並べる、板を押して記事を手前に出す | [`plugins/motif-kit`](../../plugins/motif-kit/README.md) |
| 配色 | 保存済み7つ、8案の生成、主色の固定、ダーク、主色と副色の入れ替え | [`plugins/color-kit`](../../plugins/color-kit/README.md)・`projects/noe-shiftica-redesign/specs/palettes/*.json` |
| 文字 | リデザインの比較案 A・B・C（最初は B） | [`plugins/mixed-type/tokens.json`](../../plugins/mixed-type/README.md) |
| 動き | つまみ・再生・0／50／100。最初は止まっている | motif-kit の `t` |
| 保存 | このブラウザに残す、JSON のコピーと読み込み、Color Studio との行き来 | `website-studio/v1`・`sgcs-presets/v1` |

## 決まっていないこと・まだ無いもの

- 採用する造形・配色・書体は未決定。どれも比較用
- **Layout Kit は無い**。板の配置は motif-kit、下の Index は 12列・28px 単位・最大 1200px をこのアプリに直接書いている。Layout Kit を作ったら移す
- 記事ページ・LP・About・Services・Pricing はまだ無い。Editorial Studio とは未接続（配色の JSON で渡せる）
- iPhone・iPad の実機は未確認

## 直すとき

`index.html` が正本。`<script data-plugin="…">` の中は `python scripts/build_apps.py` が埋めるので手で直さない。
