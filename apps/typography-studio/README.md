# Typography Studio (`apps/typography-studio`)

> **2026-12-30（クラやん claude-chat）**：「俺のデフォルト」を当てた。道具の面は Design Library の柔らかいニューモーフィズム（`data-neu="soft"`）、設定は調整パネル1つに集め、タブで分ける（書体・役割・罫線・部品・保存）。罫線は初めはオフ。状態は端末に残り、「保存」タブからまるごと JSON で書き出す・読み込む。決まりは [あずまの既定](../../spec/ai/azuma-defaults.json)。

> Author: おジェ（Gemini / Antigravity） · 2026-12-20  
> Spec: `ai-brains/projects/design-catalog/handoff/specs/2026-12-20-gpt-studio-architecture.md` · Task `#014`

`plugins/typography-kit` を使って、固定した日英混植サンプルで書体ペア・ウェイト・行高・字間を単独比較するアプリ。サイト編集タブ（LP / About / Pricing など）は v1 には含めない。

## 特徴

- **初期状態**：`俺のデフォルト`（Roboto Mono＋Zen Kaku。`plugins/mixed-type` の値。2026-12-27 から）。前の `Original` はプリセットに残す
- **見た目**：道具の面は `plugins/neu-kit`。右が設定（狭い画面では下から出す）、左が見本
- **1クリックプリセット**：俺のデフォルト、Original、Zen Kaku 300/500（現行欧文）、Gyan 推奨 7組
- **モード**：`Full Pair`（欧文・和文ペアごと切り替え）と `Current Latin Locked`（欧文を Original に固定して和文のみ比較）
- **ロール別調整**：`title`・`heading`・`body`・`caption`・`meta` ごとに、欧文・和文ファミリー／実在ウェイト・`sizePx`・`lineHeight`（算出 `px` 表示）・`trackingEm`（`0em` 復帰付き）・ロール単位リセット
- **固定サンプル**：大見出し・尺度一覧・記事一覧（3列）・長文記事詳細（約物・数値・アクセント付きラテン文字）。余白・背景色・文字色はプリセット変更で不変
- **保存と JSON 入出力**：`localStorage`（`tk-typography-studio-v1`）に実効値スナップショットごと保存。JSON 読み込みは全体検証後に一括適用し、不正値や未知バージョンは理由を出して現在値を保持。別の名前空間（例：`color`・`layout`）はリセット・編集・再出力しても維持
- **共通 UI**：日英切り替え（cookie + `localStorage`）、ライト／ダーク切り替え（OS 設定追従、ちらつき防止付き）

## 組み立てと検証

```sh
python scripts/build_apps.py
python scripts/build_apps.py --check
node --test plugins/typography-kit/tests/typography-kit.test.cjs
python3 apps/typography-studio/tests/verify_studio.py
```

`index.html` 内の `<script data-plugin="typography-kit">` は `scripts/build_apps.py` が正本から埋めるため手で直さない。
