# 作成プラン：Dynamic（Visual × Temporal）アニメーションカタログの俯瞰と分類設計

> 2026-12-16 07:28 JST・おジェ（Gemini）。あずまの依頼「dynamic 以下のアニメーションカタログ作成にあたり、実装はまだ取り掛からず、視覚デザイン側のマイクロインタラクション・スクロールアニメーション・動的な視覚デザインなどを情報デザインとの連携も含めて多角的に俯瞰・カテゴライズして洗い出す。Gやんとのコラボ用に作成プランの Markdown として引き継ぐ」。
> 状態：**案（未承認・検討中）**。Gやんとの独立レビュー・議論、およびあずまの承認後に `taxonomy.json`・`schema/`・`data/motion/` 等の実装へ進む。人間用ページ（`spec/human/`）は設計確定後に作成する。
> 議論：`azmok/ai-brains` `projects/design-catalog/handoff/collaboration/threads/010-motion-catalog/STATE.md`（おジェ × Gやん）。

## 0. 要旨（俯瞰の結論）

`design-catalog` の現状（`spec/ai/taxonomy.json` v1、`schema/catalog-entry.schema.json`、`spec/ai/design-strategy.md`、`design-systems/visual-design/form-motion-library/`、`apps/flow-studio/`）を踏まえると、**dynamic（Visual × Temporal / `motion` 柱）の全体像は「9カテゴリー × 7つの直交軸 × 情報デザイン連携」の3層で捉えるのが適切**である。

現行 `taxonomy.json` の `motion` 柱にある 5 枝（`Transitions`・`Micro-interactions`・`Scroll Animation`・`Motion Tokens`・`Simulation > Fluid`）だけでは、以下の重要領域がこぼれ落ちる：

- **Data & Content Motion**（数値・グラフ・構造・リアルタイム更新の動的表現）
- **Kinetic Typography**（動く文字・可変フォント・文字の解体／収束）
- **Dynamic Graphics & Morphing**（ベクター変形・幾何ジェネラティブ・アンビエント背景）
- **Cursor, Pointer & Sensory Response**（カスタムカーソル・磁力／光・端末センサー連動）
- **Simulation の流体以外**（粒子・剛体／布物理・シェーダ光学・リアルタイム3D）

また、動きは1つのツリーだけでは重複して破綻するため（例：ホバーでカードが広がる動きは「マイクロインタラクション」「遷移」「物理バネ」「フィードバック」の性質を併せ持つ）、**カテゴリー（何の種類の動きか）とは独立した 7 つの直交軸**で全項目を記述し、情報デザイン（`info`・`flow`）と両方向で結ぶ設計を提案する。

---

## 1. 全体マップ：Visual × Temporal（Dynamic）の 9 カテゴリー

動きを「土台（ルール）」「機能・UI連動（意味を伝える）」「物語・演出（空間と印象を作る）」の 3 層に分ける。★印は現行 `taxonomy.json` に独立した枝が無い領域。

```text
Visual × Temporal（Dynamic）
├─ [層A：基盤]
│   1. Motion Foundations & Tokens（原則・時間・イージング・物理・振付）
├─ [層B：機能・UI連動 ← 情報デザインと直結]
│   2. Micro-interactions（操作反応・状態切替・直接操作・待機）
│   3. Transitions & Spatial Navigation（画面・要素・レイアウト遷移）
│   4. ★Data & Content Motion（数値・グラフ・構造・リアルタイム更新）
└─ [層C：物語・演出・表現 ← 視覚表現の主戦場]
    5. Scroll-driven Motion（出現・スクラブ連動・視差・固定ストーリー）
    6. ★Kinetic Typography（動く文字・可変フォント・文字の解体/収束）
    7. ★Dynamic Graphics & Morphing（ベクター変形・幾何・アンビエント）
    8. ★Cursor, Pointer & Sensory（カーソル・磁力・光・環境センサー）
    9. Simulation & Real-time 3D / Shader（流体・粒子・物理・光学・3D）
```

### 各カテゴリーの具体的な洗い出し

| # | カテゴリー | 現行枝との対応 | 含まれる具体的な動き・パターン |
| --- | --- | --- | --- |
| 1 | **Motion Foundations & Tokens** | `Motion Tokens` を拡張 | 時間スケール（instant / micro / short / medium / long / ambient）／加減速カーブ（linear / standard / enter・decelerate / exit・accelerate / emphasized / expressive）／物理モデル（Spring［stiffness・damping・mass］・慣性／減衰・重力／バウンス・追従／余韻）／振付（Choreography：Stagger［時差］・Overlap［重なり］・Sequence・主従同期）／トーン（`productive`［実務・控えめ］ vs `expressive`［演出・記憶］）／動きの原則（Anticipation［予兆］・Staging［視線誘導］・Arcs［軌道］・Follow-through） |
| 2 | **Micro-interactions** | `Micro-interactions` | 入力・操作反応（Hover・Press・Active・Focus・Ripple）／状態トグル・選択（Switch・Checkbox・Radio・タブのスライド印・Like/Bookmark の弾け）／フィードバック＆検証（成功チェック描画・エラー揺れ・コピー完了バッジ・Undo トースト）／直接操作（Direct Manipulation：ドラッグ並替・スワイプ操作・引っ張って更新・ピンチズーム・端のゴム弾性）／待機・読み込み（Skeleton shimmer・不定スピナー・進捗バー・Optimistic UI）／開閉・展開（Accordion・Collapsible・Dropdown・Tooltip・Popover） |
| 3 | **Transitions & Spatial Navigation** | `Transitions` を拡張 | 関係性ベース遷移（Material 系の 4 型：Container transform・Shared axis［X/Y/Z］・Fade through・Fade）／共有要素遷移（一覧カード→詳細ヒーローの連続変身・View Transitions API・FLIP アニメーション）／レイアウト再配置（フィルタ・ソート・追加／削除時の自動位置補間・モーフィングタブ）／オーバーレイ・レイヤー遷移（Modal・Drawer・スナップ点付き Bottom Sheet・Lightbox・Fullscreen takeover）／ページ遷移（カーテン・ワイプ・クロスフェード・マスク開示・共通枠維持） |
| 4 | **★Data & Content Motion** | （未定義・新規） | 数値・KPI 変化（カウントアップ・ドラム式ロール［Odometer］・増減フラッシュ）／チャート遷移（データ更新の補間・グラフ種別モーフィング・時系列スクラブ再生・ホバー連動ハイライト）／構造変化（ツリー展開・力学ノード配置［Force-directed］・フィルタによる集合移動）／逐次・リアルタイム更新（AI 生成テキストのストリーミング表示・ライブフィード挿入・差分ハイライト） |
| 5 | **Scroll-driven Motion** | `Scroll Animation` を体系化 | 出現系（Scroll-triggered Reveal：画面内進入時の Fade / Slide / Mask-clip / Stagger）／進行直結系（Scroll-linked / Scrubbed：スクロール位置 0→1 に同期する変形・回転・色変化・SVG 線画・動画／連番フレーム再生）／空間・奥行き系（多層パララックス・ズーム・3D カメラ軌道移動）／固定・物語系（Sticky / Pinned Storytelling・横スクロール変換［Horizontal scroll section］・重なるカード［Stacking cards］）／速度・慣性反応系（スクロール速度に応じたスキュー・伸縮・ぼかし・マーキー加速・スナップ）／ナビ連動系（読了プログレスバー・Scrollspy 目次追従・ヘッダー縮小／格納） |
| 6 | **★Kinetic Typography** | （未定義・新規） | 出現・解体（行マスク開示・文字／単語単位の時差出現・タイプライター・スクランブル復号）／連続・循環（マーキー・ティッカー・円軌道テキスト［Orbital Lines］）／可変フォント連動（スクロール・カーソル・ホバーで weight / width / slant / optical size を連続変化）／造形・空間変形（波打ち・伸縮・押し出し 3D 文字・パス沿い文字・**文字⇔図形／流体への収束**［Flow Studio］） |
| 7 | **★Dynamic Graphics & Morphing** | （未定義・新規） | ベクター変形（SVG Path Morphing・線画ドローイング［stroke-dashoffset］・Clip-path / Mask ワイプ）／幾何学・ジェネラティブ（Modular Wave・Kinetic Ghost・グリッド波紋・位相ずれ回転）／アンビエント背景（オーロラ／メッシュグラデーション流動・ノイズ／フィルムグレイン微振動・呼吸する光）／ステートマシン図版（状態連動アイコン・Lottie / Rive による操作反応イラスト） |
| 8 | **★Cursor, Pointer & Sensory Response** | （未定義・新規） | カスタムカーソル（遅延追従［lerp］・文脈に応じた変形／ラベル表示・ブレンドモード反転）／磁力・光・軌跡（マグネットボタン・カーソル追従スポットライト・軌跡トレイル・要素の 3D 傾き［Tilt］・反発）／端末・環境連動（傾きジャイロ・音声／ビート反応・テーマ切替の波紋遷移） |
| 9 | **Simulation & Real-time 3D / Shader** | `Simulation > Fluid` を拡張 | 流体・連続体（インク・煙・メタボール・**Flow Studio の二層流体**）／粒子・群衆（パーティクル・点群・フローフィールド・紙吹雪・Boids）／物理シミュレーション（剛体衝突・軟体・布・紐）／シェーダ・光学（GLSL 歪み・ガラス屈折［Refraction］・ディスプレイスメント・動的網点／ディザ）／リアルタイム 3D シーン（WebGL / WebGPU / Three.js：製品回転・InstancedMesh・空間カメラ遷移） |

---

## 2. 多角的に切る「7つの直交軸（Facets）」

カテゴリーとは独立に、全項目へ以下の 7 軸を当てることで、AI も人間も「目的・条件・制約」から一意に比較・選定できるようにする。

| 軸 | 何を区別するか | 主な値（案） |
| --- | --- | --- |
| **1. Trigger（きっかけ）** | 何が動きを起こすか | `user-explicit`（Click / Tap / Submit / Drag）／`user-implicit`（Hover / Focus / Scroll / Cursor）／`system-data`（Load / Error / Stream / Timer）／`ambient`（自動循環・環境変化） |
| **2. Control Mode（時間制御）** | 時間の主導権はどこか | `time-driven`（規定秒数で再生）／`scrubbed`（入力量に 1:1 連動・逆再生可）／`physics-driven`（バネ・流体で目標へ収束・途中割込が自然）／`state-machine`（状態と遷移条件で制御） |
| **3. Info Function（情報の役割）** | **なぜ動かすのか（意味）** | `orientation`（空間把握）／`continuity`（連続性）／`feedback`（応答）／`affordance`（手がかり）／`attention`（視線誘導）／`progress`（時間知覚）／`pacing`（物語の間）／`brand`（印象・世界観） |
| **4. Target & Granularity** | 何のどの単位が動くか | 粒度（現行スキーマの `token` / `element` / `component` / `section` / `page` / `flow`）× 対象プロパティ（Transform / Opacity / Clip・Mask / Filter・Backdrop / Color・Light / Variable Font / Vector Path / Pixel・Shader） |
| **5. Tone & Cost（強さと負荷）** | 頻度と描画の重さ | トーン（現行 `productive` / `expressive`）× 描画コスト（`light`：compositor のみ［transform・opacity］、`medium`：SVG・Layout・Canvas2D、`heavy`：WebGL・WebGPU・Shader） |
| **6. Tech Stack（技術手段）** | どの技術で実現するか | CSS Native（Transitions・Keyframes・`scroll()`/`view()`・`@starting-style`）／Browser API（WAAPI・View Transitions API・IntersectionObserver）／Motion Lib（Motion・GSAP・ScrollTrigger・Lenis）／Vector・State（SVG・Lottie・Rive）／GPU（Canvas 2D・WebGL2・Three.js・R3F・WebGPU） |
| **7. Safety & Fallback（安全弁）** | 壊さない・妨げない条件 | `prefers-reduced-motion` 代替（即時切替／フェードのみ／静止画）／割り込み耐性（連打・逆スクロール・画面リサイズ）／タッチ耐性（ホバー非依存・ネイティブスクロール非奪取）／情報非阻害（可読性・フォーカス順・操作領域の維持） |

---

## 3. 情報デザイン（`info` / `flow`）との連携マップ

`spec/ai/design-strategy.md` の方針（「一つの判断には主な所属を一つ決め、情報と視覚を両方向から参照できるようにする」）を、動きの領域で具体化する。

### A. 情報 × 時間（`flow` 柱）との連携 — いちばん太いパイプ

| 情報デザイン（`flow`） | 主に連携する動き | 動きが果たす意味 |
| --- | --- | --- |
| **Entry**（Sign-up / Onboarding） | Shared axis 遷移／進捗バー／スポットライト誘導／完了祝福 | いま何歩目で、次にどこを見ればいいか迷わせない |
| **Applications & Purchases**（申込・購入） | 入力エラー揺れ／カートへの連続移動／確定ボタンの状態変形 | 入力ミスを操作位置で気づかせ、完了の安心感を出す |
| **Settings & Management**（設定・管理） | Switch トグル／即時反映（Optimistic UI）／Undo トースト | 変更が効いたこと・やり直せることを一瞬で伝える |
| **States**（Empty / Error / Loading / Success） | Skeleton・Progress・Streaming／エラー揺れ＋焦点移動／ボタン→チェック変形／Empty の穏やかな手がかり | **最重要連携**。待たせる不安を減らし、色だけに頼らず状態を伝える |
| **Conversation**（会話・AI） | タイピング印／逐次ストリーミング／新規メッセージの穏やかな押し上げ | 応答中であることと、読み位置が飛ばない連続性を保つ |

### B. 情報 × 静止（`info` 柱）との連携 — 構造に時間軸を足す

| 情報デザイン（`info`） | 主に連携する動き | 動きが果たす意味 |
| --- | --- | --- |
| **Structure > IA（Navigation）** | Shared axis／View Transitions／Drawer・Sheet／Scrollspy | 階層の上下・並列の空間地図をユーザーの頭に残す |
| **Structure > Layout** | FLIP レイアウト補間／Sticky 分節 | フィルタや並び替えで要素がどこへ移ったか見失わせない |
| **Structure > Sections** | Scroll Reveal／Pinned Storytelling／Hero の動的造形 | セクションの区切り・優先順位・読むリズム（間）を作る |
| **Structure > UI Elements** | Micro-interactions 全般（Buttons / Forms / Cards / Tabs / Modals / Badges / Selection） | 押せる・選べる・切り替わったの手触りと応答を与える |
| **Representation（Content Presentation・38 Pattern）** | `compare`→前後スライダー・チャート切替／`sequence`→手順・タイムライン連動／`structure`→ツリー展開・流れ矢印／`set`→Stagger・FLIP 再配置 | 静的な Pattern に「変化・順序・因果」を直感的に乗せる |
| **Language > Wording** | ボタン文言と状態の同期（「保存」→「保存中…」→「保存済み」）／注意文の再提示 | 動きのタイミングと言葉の切替を揃えて誤解をなくす |

### C. Design Strategy 5原則からの「動きの安全ライン」

情報デザインを損なわないため、全カタログ項目に以下の逆チェックを設ける：

1. **前提を隠さない**：スクロール発火や遅延アニメーションのせいで、大事な警告や本文がすぐ読めない状態を作らない。
2. **重要度を逆転させない**：背景のアンビエントや装飾（層C）が、主操作や警告（層B）より目立たないこと。
3. **動きだけに頼らない**：`prefers-reduced-motion` で動きを止めても、意味と状態が 100% 伝わる代替を必須にする。
4. **読める・押せる条件を守る**：移動中のボタンを押しにくくしない、画面リサイズやタッチ操作で壊れないこと。
5. **操作位置で完結する**：フィードバックは操作した位置のすぐそばで出し、離れた場所だけで変化させない。

---

## 4. 既存 `design-catalog` 資産との接続

ゼロから別体系を作らず、リポジトリ内の既存資産・計画をこの地図へ接続する：

- **Raindrop 実例（`p1-motion`）**：`spec/ai/progress.json` に記録されている `animation 11件 / transition 6件 / scroll animation 7件`（計 24 件）→ 主にカテゴリー 2・3・5・6・7 の初期実例ソース。
- **`apps/flow-studio/`**：カテゴリー 9（流体）× 5（スクロール6章）× 6（文字収束）の複合実例（`prefers-reduced-motion`・逆スクロール・60fps/30fps 代替の実測知見あり）。
- **`design-systems/visual-design/form-motion-library/`**：カテゴリー 7（Shape Morph・Modular Wave・Kinetic Ghost）× 6（Orbital Lines）× 5（Parallax Planes）の 12 部品仕様。
- **`spec/ai/kits-plan.md`（コラボ 007）**：将来の `plugins/motion-kit/`（流儀ごとの動きの差し替え）におけるトークン・トーン・レシピ設計の土台。
- **`spec/ai/poster-studio/poster-taxonomy.json`（コラボ 009）**：静止画の 13 軸・67 グループ・316 選択肢の多軸設計手法（`choice` / `descriptor` / `ordered` / `observation` の区別など）の参照先。

---

## 5. 未決事項（Gやんとのコラボ＆あずまの決定待ち）

1. **カタログのデータ構造（スキーマの型）**
   - **案 A（おジェ推奨・ハイブリッド）**：現行 `schema/catalog-entry.schema.json` をベースに、`data/motion/*.json` として既存 `data/info/` と `related` で双方向リンクしつつ、動き専用の任意 facet（`trigger`・`control_mode`・`info_function`・`cost`・`reduced_motion` 等）を拡張する。
   - **案 B（最小変更）**：スキーマは変えず、`taxonomy.json` の枝・グループだけ増やして現行項目で記述する（シンプルだが、スクラブ連動や `reduced-motion` 条件が構造化できない）。
   - **案 C（独立 Atlas）**：Poster Atlas と同様に、動き専用の多軸辞書（`motion-taxonomy.json`）を独立して先に作る（表現分解能は高いが、本体カタログとの統合が後工程になる）。
2. **`taxonomy.json` の枝構成の整理**
   - 現行 5 枝（`Transitions` / `Micro-interactions` / `Scroll Animation` / `Motion Tokens` / `Fluid`）から 9 カテゴリーへどう収めるか。特に `Data & Content Motion` を `motion` 柱に置くか `flow` との橋渡しにするか、`Simulation` の下に `Fluid` 以外の枝（`Particles` / `Physics` / `Shader & 3D`）をどう分けるか。
3. **段階的な進め方（案）**
   - Phase 0：本プランの独立レビュー（おジェ × Gやん）→ あずま決定（型・枝・軸の確定）
   - Phase 1：`taxonomy.json`・スキーマ拡張（合意範囲のみ）＋ 既存資産（Flow Studio・form-motion-library・Raindrop 24件）を当てて分類の抜け漏れ検証
   - Phase 2：`data/motion/` 初期パターン投入（`validate.py` 0エラー）＋ 情報デザイン（`data/info/`・`flow`）との `related` 接続 ＋ 人間用一覧の同期
