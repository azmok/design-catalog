# 情報デザインの柱 フェーズ1（Claude Code 向けの指示）

> 2026-12-04 15:54 クラやん（チャット）が書いた。あずまの依頼「情報デザインの方をクロードコードに頼むから、引き継ぎと実装のプロンプトを作って」。

## 0. 最初に読む（この順番）

1. ai-brains（`azmok/ai-brains`。クラウドでは `../ai-brains`）の `CLAUDE.md` と、そこから読む共通ルール。セッションの始まりと終わりの記録、HTML 報告、HARD STOP はそこに従う。ai-brains が読めないときは、黙って進めずあずまに伝える
2. ai-brains の `projects/design-catalog/handoff/`（`tasks.md`・`decisions.md`・`context.md`・`log/2026-12.md` の末尾）
3. このリポジトリの `AGENTS.md` → `spec/ai/SPEC.md` → `schema/catalog-entry.schema.json`

## 1. 今の状態（引き継ぎ）

- カタログ v0 の骨組みはできている：4本の柱（info・visual・flow・motion）と粒度のタグ、JSON Schema、情報デザインの初期データ36件（`data/info/seed.v0.json`、ai-brains の旧 38 Pattern から移したもの）
- 36件はすべて `draft`。実例（`references`）が0件で、`summary` と `why` も空
- 柱の順番は固定しない。どの柱からでも進められるようにする（あずまの決定 2026-12-04）。今回は情報デザインから入る
- あずまの実例は Raindrop.io にある。claude.ai のコネクタ「Raindrop.io」で読める。動きの実例が多く、文字組みとレイアウトの実例は下の15件

## 2. ゴール（終わったときの状態）

1. 下の15件のスクショと、ページの構成のメモがリポジトリにある
2. 情報デザインの枝「構造（IA）」「レイアウト」「セクション」「UI 要素」に、実例を根拠にした Pattern が入っている
3. 既存の36件のうち実例に当てはまるものに `references` が付き、36件すべての `summary` と `why` が埋まっている
4. `python scripts/validate.py` がエラー0
5. 人間用の説明（`research/info-design-phase-1.md`）がある
6. ai-brains の引き継ぎを更新し、HTML 報告を出している

## 3. やらないこと

- 閲覧用の画面（サイト・UI）は作らない。作るかどうか、何で作るかは決まっていない
- 視覚デザイン・モーション・フローの柱の項目は作らない。気付いたことはメモ（`research/` の「ほかの柱へのメモ」）に残すだけ。文字組み（書体・大きさ・字間）は視覚デザインの柱の話なので、ここに書く
- Raindrop の中身を変えない（読むだけ）
- スキーマの固定語彙を勝手に増やさない。必要ならあずまに聞く

## 4. 実例（Raindrop、2026-12-04 時点）

コネクタが使えれば `has_tags: ["typography"]` と `has_tags: ["Website"]` で最新を取る。使えなければこの一覧を使う。

| Raindrop id | サイト | URL | タグ |
| --- | --- | --- | --- |
| 1955017955 | Rikoutaku（About） | https://www.rikoutaku.work/about | typography・layout・simple・minimalism |
| 1787370724 | Marijana Pavlinić / Digital Stamp Collection | https://marijanapav.com/stamps | appear・effect・typography |
| 1668360679 | Malvah（Studio） | https://www.malvah.co/studio | design・minimalism・typography・UI・UX |
| 1631885941 | Subtract Design Studio（Service） | https://subtract-ds.com/service | 日本・typography・Website |
| 1631882354 | 多摩美術大学 | https://www.tamabi.ac.jp/ | 日本・Website・typography |
| 1631879085 | 塚地建築 | https://tsukaji-kenchiku.com/ | 日本・Website・typography・UI |
| 1631878784 | ium（HERALBONY × JAL） | https://ium.jp/projects/203/ | 日本・Website・typography |
| 1631874701 | DESIGN STUDIO K（About） | https://ds-k.site/about/ | 日本・Website・UI・typography |
| 1652558156 | PARTY | https://prty.jp/ | design・UI・Website・beautiful・minimalism |
| 1652558078 | Whatever Co.（Team） | https://whatever.co/team/ | design・UI・Website・beautiful |
| 1652558022 | Bascule | https://bascule.co.jp/ | UI・Website・design |
| 1631887314 | Tiptap | https://tiptap.dev/ | Website・UI |
| 1631866353 | 県庁通り商店街 | https://f-kenchou-st.com/ | UI・Website・日本 |
| 1631865529 | MUSCAT GROUP | https://muscatgroup.co.jp/ | UI・日本・Website |
| 1631879385 | MUUUUU.ORG | https://muuuuu.org/ | 日本・Website。**ギャラリーサイト**。実例の入口として撮るだけで、Pattern の根拠にはしない |

## 5. 手順

### 5-1. スクショを撮る

- `scripts/capture_references.py` を作る。Python は uv で動かす（pip は使わない）。ブラウザは Playwright
- 1件につき2枚：デスクトップ（幅1440、ページ全体）とスマホ（幅390、ページ全体）
- 保存先：`references/<Raindrop id>/desktop.webp`・`mobile.webp`。1枚 500KB 以下を目安に縮める
- 同じ場所に `meta.json`：URL、撮った日時（`node ../ai-brains/tools/now.mjs`）、見出しと本文の `font-family`・`font-size`（`getComputedStyle` で h1・h2・p）、背景色と文字色、ページの高さ
- 開けない・撮れないページは一覧にして報告に書く。同じ失敗を2回したら止める（Two-strike rule）
- スクショはリポジトリが非公開である前提で置く。公開にする話が出たら、扱いをあずまに相談する

### 5-2. 1件ずつ読む

スクショを画像として見て（`Read`）、`meta.json` と合わせて、次を `research/info-design-phase-1.md` に書く。

- ページの構成：上から何のセクションがどの順に並ぶか
- レイアウト：段組み、グリッド、余白での区切り方、スマホでの組み替え
- ナビゲーション：場所、開き方、ページ内の移動
- 既存の36件、または新しい Pattern の、どれの実例になっているか
- 文字組みの気付き（ほかの柱へのメモへ）

見えないものは推測で書かない。「不明」と書く。

### 5-3. Pattern にする

- 枝ごとにファイルを分ける：`data/info/ia.v0.json`・`layout.v0.json`・`section.v0.json`・`ui.v0.json`
- id は SPEC の決まりに従う。`info-ui-001` と `info-ui-002` は seed にもうあるので、UI 要素は `info-ui-003` から
- 新しく作るのは、2件以上の実例に出てくるもの、またはよく使われる定番だけ。1件にしか無い珍しいものはメモに残す
- 各項目に `summary`・`when`・`why`・`avoid` を書き、`references` に実例を入れる（`capture` はスクショのパス、`note` は何が見どころか）
- 新しい項目の `status` は `draft` か `review`。`stable` にするのはあずまが見て OK を出してから
- 似た Pattern を作る前に、`variants` に入れられないか確かめる

### 5-4. 既存の36件を埋める

- 36件すべての `summary` と `why` を書く
- 実例に当てはまるものには `references` を付ける

### 5-5. 確かめる

- `python scripts/validate.py` → エラー0
- 足した Pattern がほかと重なっていないか、一覧で見直す

### 5-6. 仕様を変えたくなったら

- スキーマや SPEC を変えたくなったら、先にあずまに聞く
- 変えたら `spec/ai/` を直し、人間用の変更点を `spec/human/changes.md` に書く（人間用の正本は claude.ai の Docs なので、そちらはチャットのクラやんが直す）

### 5-7. Git

- ブランチ `info-design/phase-1` で作業し、`main` 宛ての PR を出す。本文に、変えたこと・理由・確かめたことを書く
- 自分の PR はマージしてよい（ai-brains の決まり）。マージしたら `main` に入ったことを確かめる

### 5-8. 全体像・引き継ぎ・報告

- 始めるときに `spec/ai/progress.json` の「情報デザイン フェーズ1」を `doing` に、終わったら `done` にする。枝の下のまとまりを足したら `spec/ai/taxonomy.json` も直す。そのたびに `python scripts/build_overview.py` で全体像を作り直す
- ai-brains の `projects/design-catalog/handoff/` を更新する（`tasks.md`・`log/2026-12.md`。あずまが何か決めたら `decisions.md`）
- 報告は ai-brains の `tools/report` で HTML にする。最後の「確認」で、新しい Pattern を `stable` にしてよいか、あずまに聞く

## 6. 迷ったら

要件の不明点は、決める前にあずまに聞く（ai-brains の HARD STOP）。聞く候補になりそうなもの：

- スクショの合計が大きくなりすぎるとき（目安：50MB を超える）
- 新しい Pattern が、どの枝にも収まらないとき
- スキーマに項目を足したくなったとき
