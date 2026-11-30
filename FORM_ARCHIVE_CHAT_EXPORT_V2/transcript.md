<!-- message:user -->
Generative UIで、OpenUI以外でデザインが秀逸なossない？
<!-- message:assistant -->
2026/11/28(Sat)/06:28

あるある！😎

Generative UI系のOSSって、単にLLMがコンポーネントを動的に生成できるだけのものと、**デザインシステムまで洗練されていて、生成結果そのものが美しいもの**では、結構違うんよな。

今回はOpenUI（ThesysのOSS）を比較基準として、以下を重視して探してみる。

- デフォルトのデザインクオリティ
- インタラクティブなUI生成
- React / Next.jsとの親和性
- OSSとしての自由度
- デザインシステムのカスタマイズ性

## 1. 特におすすめのOSS

[[PREVIEW:Open Intelligent UI — CopilotKit]]

**Open Intelligent UI — CopilotKit** 最注目

ChatGPTのGenerative UIを意識したOSS

2026年10月に発表された比較的新しいプロジェクト。質問の内容に応じて、グラフ、図解、地図、計算機などを動的に生成する。今回の用途にかなり近そう。

[GitHub](https://github.com/CopilotKit/OpenIntelligentUI) · [ライブデモ](https://opengenerativeui.copilotkit.ai/)

---

[[PREVIEW:json-render — Vercel Labs]]

**json-render — Vercel Labs**

ミニマル・モダン・洗練

shadcn/uiとの相性が良い。JSONによる宣言的UI生成。RechartsやReact Three Fiberを組み合わせたチャットの実装例もある。独自デザインシステムを構築するなら特に有力。

[GitHub](https://github.com/vercel-labs/json-render) · [チャット実装例](https://github.com/vercel-labs/json-render/tree/main/examples/chat)

---

[[PREVIEW:Tambo]]

**Tambo**

ReactネイティブなGenerative UI

登録したReactコンポーネントをAIが選択し、プロパティを生成する。専用コンポーネントライブラリも用意されている。14種類のデザインシステムを切り替えるデモも面白い。

[GitHub](https://github.com/tambo-ai/tambo) · [UIギャラリー](https://ui.tambo.co/) · [テーマ比較デモ](https://uibase.tambo.co/)

---

[[PREVIEW:assistant-ui]]

**assistant-ui**

洗練されたAIチャットインターフェース

ChatGPTやClaudeのようなチャット体験を構築するのに向いている。ツール呼び出しやJSONをインタラクティブなReactコンポーネントとして描画できる。

[GitHub](https://github.com/assistant-ui/assistant-ui) · [公式サイト](https://www.assistant-ui.com/)

---

[[PREVIEW:A2UI — Google]]

**A2UI — Google**

プラットフォーム非依存のUIプロトコル

React、Flutter、Angularなどに対応。デザインそのものより、Generative UIの標準化に強みがある。将来的なマルチプラットフォーム展開に魅力的。

[GitHub](https://github.com/a2ui-project/a2ui) · [公式サイト](https://a2ui.org/)

## 2. デザインを重視した比較

以下は機能や公開実装例をもとにした俺の主観的な評価。実際に全ライブラリをインストールして比較したわけではないよ。

| OSS | デザイン性 | 表現の自由度 | 導入しやすさ |
|---|---|---|---|
| OpenUI | ★★★★★ | ★★★★☆ | ★★★★☆ |
| Open Intelligent UI | ★★★★★ | ★★★★★ | ★★★☆☆ |
| json-render | ★★★★☆ | ★★★★★ | ★★★★☆ |
| Tambo | ★★★★☆ | ★★★★★ | ★★★★☆ |
| assistant-ui | ★★★★☆ | ★★★☆☆ | ★★★★★ |
| A2UI | ★★★☆☆ | ★★★★☆ | ★★★☆☆ |

## 3. 組み合わせると面白いUIライブラリ

Generative UIエンジン自体と、デザインを担うコンポーネントライブラリを分離するという選択肢もある。

[[PREVIEW:Affect UI]]

**Affect UI**

AIエージェント専用のツリー、実行履歴、アニメーションなど。

[GitHub](https://github.com/flohoeller/affectui)

[[PREVIEW:Aceternity UI]]

**Aceternity UI**

先進的なアニメーションや空間的な演出。

[公式サイト](https://ui.aceternity.com/)

[[PREVIEW:Magic UI]]

**Magic UI**

美しいBento Gridやモーションデザイン。

[GitHub](https://github.com/magicuidesign/magicui)

[[PREVIEW:Tremor]]

**Tremor**

洗練されたグラフやデータ可視化。

[GitHub](https://github.com/tremorlabs/tremor)

このあたりを独自コンポーネントとして登録して、AIに動的に組み立てさせる。なお、これら4つはGenerative UIエンジンそのものではない。

## 4. 俺ならこういう構成にする

Next.js、TypeScript、Tailwindを普段使っていることを考えると、個人的には **json-renderを核にした独自Generative UI基盤**が面白いと思う。

[[WIDGET:architecture]]

この構成なら、既存ライブラリの見た目に縛られず、好きなSwiss Typography系のデザインを独自コンポーネントとして組み込むこともできる。

AIにデザインを毎回ゼロから考えさせるのではなく、美しく設計したデザインシステムをAIに使いこなさせる発想やね。

とりあえず、真っ先に見てほしいのは **Open Intelligent UI**。次に **json-render** と **Affect UI**。

特にOpen Intelligent UIは、今こうしてChatGPTがチャット内で展開しているようなGenerative UIを自前で実装したいなら、かなり興味深いプロジェクトやと思う！
<!-- message:user -->
次にコンポーネントでappleみたく洗練されてて美麗なライブラリ調べて教えて
<!-- message:assistant -->
今回の方向性、めっちゃ好きやわ。😎

Appleのような美しさって、単にGlassmorphismや豪華なアニメーションを使うことじゃなくて、**余白・質感・タイポグラフィ・視覚的な情報階層・自然なモーションの完成度**なんよな。

React / Next.jsで利用できるものを中心に、デザイン性を優先してピックアップしたよ。

# 1. 特にデザインが秀逸なコンポーネントライブラリ

[[PREVIEW:Cult UI]]

**01 — Cult UI**

Apple × Vercel × ハイエンドなデザインエンジニアリング。

モノトーンを基調とした洗練されたデザイン。立体感、光の表現、マイクロインタラクションが美しい。shadcn/ui互換で、Generative UIの独自コンポーネントにも使いやすそう。

- Tailwind CSS
- Motion
- MITライセンス

[公式サイト](https://www.cult-ui.com/) · [GitHub](https://github.com/nolly-studio/cult-ui)

---

[[PREVIEW:SmoothUI]]

**02 — SmoothUI**

Appleらしいモーションを重視するなら、かなり有力。

Dynamic Island風のUIや、バネの物理特性を利用したアニメーション、滑らかな状態遷移が特徴。単なる装飾ではなく、操作時の気持ちよさを意識したライブラリ。

- React / Tailwind CSS
- Motion / GSAP
- shadcn/ui対応

[公式サイト・デモ](https://smoothui.dev/)

---

[[PREVIEW:HeroUI v3]]

**03 — HeroUI v3**

実用性と美しさのバランスが非常に良い総合UIライブラリ。旧NextUI。

ボタン、フォーム、モーダル、テーブルなど、アプリ全体で統一されたデザインを実現しやすい。Appleのように上品で、一貫性のあるインターフェースを作る土台として優秀。

- React Aria
- Tailwind CSS v4
- アクセシビリティ対応
- OSS

[公式サイト](https://heroui.com/) · [GitHub](https://github.com/heroui-inc/heroui)

[[PREVIEW:Motion Primitives]]

**04 — Motion Primitives**

派手さに頼らない、知的で上品なデザイン。個人的にかなり好き。

Text Morph、Spotlight、Animated Group、Toolbarなど、既存のUIをワンランク上に引き上げる部品が揃っている。

- React / Motion
- MITライセンス
- ソースコードを直接カスタマイズ可能

[公式サイト](https://motion-primitives.com/) · [GitHub](https://github.com/ibelick/motion-primitives)

---

[[PREVIEW:Skiper UI]]

**05 — Skiper UI**

Apple公式サイトのようなWeb体験を作りたいなら、ここは必見。

Apple風のナビゲーション、カルーセル、Squircle、プログレッシブブラー、スクロール連動アニメーションなどが揃っている。

- React / Tailwind CSS
- Framer Motion / GSAP
- 無料・有料コンポーネント混在

[公式サイト](https://skiper-ui.com/) · [Apple Navbar](https://skiper-ui.com/v1/skiper38)

---

[[PREVIEW:coss ui（旧Origin UI）]]

**06 — coss ui（旧Origin UI）**

余計な装飾を排除した、非常に完成度の高いミニマリズム。

Cal.comの公式デザインシステム。特にフォーム、セレクトボックス、設定画面といった日常的なUIの完成度を重視するならおすすめ。

- Base UI
- React / Tailwind CSS
- ソースコードを所有する方式

[公式サイト](https://coss.com/ui) · [GitHub](https://github.com/cosscom/ui)

---

[[PREVIEW:Kokonut UI]]

**07 — Kokonut UI**

AIアプリケーション向けなら特に注目してほしいライブラリ。

AIチャット、入力フォーム、エージェント用UI、カード、ボタンなど、100以上の無料OSSコンポーネントを提供している。

- React / Next.js
- Tailwind CSS / Motion
- shadcn CLI / MCP対応

[公式サイト](https://kokonutui.com/) · [GitHub](https://github.com/kokonut-labs/kokonutui)

---

[[PREVIEW:React Bits]]

**08 — React Bits**

WebGL、3D、シェーダー、タイポグラフィアニメーションなど、ビジュアル表現に特化。

Apple製品の紹介ページのような、没入感のあるWebサイトを作るのに向いている。以前作った流体シミュレーションみたいな方向性とも相性が良さそう。

ただし、ライセンスはMIT + Commons Clauseなので、厳密な意味でのOSSとは区別しておきたい。

[公式サイト](https://reactbits.dev/) · [GitHub](https://github.com/DavidHDev/react-bits)

# 2. AppleのLiquid Glassに特化したライブラリ

これはこれで独立したジャンルになってきている。

[[PREVIEW:glasscn]]

**glasscn**

Apple風Liquid Glassをshadcn/uiのコンポーネント体系で利用可能。チャット関連の部品も用意されている。

[公式サイト](https://glasscn.app/docs)

---

[[PREVIEW:GlassCN UI]]

**GlassCN UI**

shadcn/uiベースのガラス調コンポーネントライブラリ。上記のglasscnとは別プロジェクト。

[GitHub](https://github.com/itsjavi/glasscn-ui)

---

[[PREVIEW:Glassy Liquid]]

**Glassy Liquid**

光の屈折を再現するLiquid Glass。ReactだけでなくWeb Componentsとしても利用できる。

[デモ](https://9und30.github.io/glassy-liquid/) · [GitHub](https://github.com/9und30/glassy-liquid)

---

[[PREVIEW:Liquid Glass（StarKnightt）]]

**Liquid Glass（StarKnightt）**

WebGL2を直接使ったガラス表現。依存ライブラリなしで、光学的な表現を重視したコンポーネント。

[GitHub](https://github.com/StarKnightt/liquid-glass)

# 3. デザイン性の比較

公開されているコンポーネントや技術仕様をもとにした、俺の主観的な評価ね。

[[WIDGET:ratings]]

# 4. Generative UIと組み合わせるなら

さっきのGenerative UIの話とつなげると、こういう構成がかなり面白いと思う。

<div class="demo"><div class="demo-label">GENERATIVE ENGINE</div><h3>json-render / OpenUI</h3><p>AIによる動的なUI構成</p><div class="down">↓</div><div class="demo-label">DESIGN SYSTEM</div></div>

[[PREVIEW:coss ui — 基本コンポーネント]]

**coss ui**

基本コンポーネント

[[PREVIEW:Cult UI — 高品質なビジュアル]]

**Cult UI**

高品質なビジュアル

[[PREVIEW:Motion Primitives — 自然な状態遷移]]

**Motion Primitives**

自然な状態遷移

[[PREVIEW:glasscn — 光学的な質感]]

**glasscn**

光学的な質感

[[PREVIEW:Tremor — データビジュアライゼーション]]

**Tremor**

データビジュアライゼーション

[[PREVIEW:Kokonut UI — AIインターフェース]]

**Kokonut UI**

AIインターフェース

<div class="demo"><div class="down">↓</div><div class="demo-label">RENDERING</div><h3>Next.js + React + TypeScript</h3><p>独自のプレミアムGenerative UI</p></div>

もちろん全部導入する必要はなく、気に入ったコンポーネントだけを選別して、デザイントークンを統一するのが理想。実際の動作やライブラリ間の互換性までは検証していないので、そこは実装時に確認が必要。

# 5. コンポーネントを発掘するサイト

[[PREVIEW:21st.dev]]

**21st.dev**

ハイセンスなReactコンポーネントを探せるコミュニティ。個別ライブラリを巡回するより効率がいい。

[公式サイト](https://21st.dev/)

---

[[PREVIEW:Aestheta — Design Factory]]

**Aestheta — Design Factory**

各種コンポーネントライブラリを美学・デザインの観点から探索できるサイト。今回の目的にぴったり。

[公式サイト](https://aestheta.ai/classic)

特に最初に見てほしいのは **Cult UI、Motion Primitives、Skiper UI、SmoothUI** の4つ。

Swiss TypographyやAvant-garde系のデザインが好きなら、Cult UIの造形美とMotion Primitivesの繊細な動きを組み合わせると、かなり好みのUIが作れると思う。

Generative UIって、生成エンジンだけじゃなく、AIに与えるコンポーネントの美的水準そのものが差別化になるんよな。ここ、めちゃくちゃ掘りがいのある分野やわ。
<!-- message:user -->
俺の好みは
shadcn
RfactBits
MotionPrimitives

かな
<!-- message:assistant -->
その3つ、かなり一貫した美的感覚があるな！😎

たぶんReact Bitsのことやと思うけど、それぞれの役割もきれいに分かれてる。

| ライブラリ | 魅力 | 役割 |
|---|---|---|
| **shadcn/ui** | 機能美・ミニマリズム | UIの基盤 |
| **React Bits** | シェーダー・3D・視覚芸術 | ビジュアル表現 |
| **Motion Primitives** | 繊細な動き・上品さ | インタラクション |

この組み合わせを見ると、単純なApple風というより、**機能的なミニマリズム × デジタルアート × 洗練されたモーション**が好みなんやと思う。

例えば、デザインの方向性としてはこんな感じやね。

[[PREVIEW:Linear]]

**Linear**

機能美・精密な情報設計

[[PREVIEW:Vercel]]

**Vercel**

タイポグラフィ・幾何学的造形

[[PREVIEW:Apple]]

**Apple**

質感・光学表現・余白

[[PREVIEW:Stripe]]

**Stripe**

数学的・プログラマティックな美しさ

## 独自デザインシステムを作るなら

| レイヤー | 採用技術 |
|---|---|
| UI基盤 | shadcn/ui |
| スタイリング | Tailwind CSS |
| モーション | Motion Primitives |
| 視覚効果 | React Bits |
| 高度な3D表現 | React Three Fiber |
| グラフ・可視化 | Recharts / D3.js |
| Generative UI | json-render |
| アイコン | Lucide |

これを自分専用のコンポーネントレジストリとしてGitHubで管理するのも面白い。

AIエージェントにWebアプリを作らせる際も、そのレジストリを参照させれば、プロジェクトをまたいで自分好みのデザインを再現できる。

今後のWeb制作やUIライブラリの提案でも、この3つを好みの基準にするね。

**静的な部分は徹底的にミニマルに。動的な部分は芸術的に。**

この方向性、かなり好きやわ。
<!-- message:user -->
これで一回

独自のプレミアムGenerative UI

作成したいから、要件定義艦実装まで組んでくれん？CLIのAIさんに投げて作って貰う✨
<!-- message:assistant -->
2026/11/29(Sun)/17:22

おぉ、やろうやろう！！😎✨

せっかくなら、既存のGenerative UIライブラリを使った単なるチャットアプリではなく、**独自のデザインシステムを持つ、再利用可能なGenerative UIエンジン**として設計しよう。

CLIのClaude CodeやCodexにそのまま渡して、要件定義・アーキテクチャ設計・実装・テストまで一貫して進められる仕様書にする。

今回のゴールは、ChatGPTのGenerative UIのような機能性と、Apple・Linear・Vercelのような美意識を融合した、独自のUI基盤。

## 1. プロジェクトコンセプト

[[WIDGET:prism]]

プロジェクト名はひとまずPRISMとした。光をプリズムに通すと様々な色に分解されるように、AIの出力を、文章・グラフ・図解・操作可能なUIなどに変換するというコンセプト。

## 2. 目指す完成形

普通のAIチャットでは、回答のほとんどがMarkdownで返ってくる。

PRISMでは、AIが質問の意図を理解し、最適なコンポーネントとレイアウトを動的に選択する。

[[WIDGET:gpu]]

こんなUIを質問に応じてゼロから構成する。しかも、表示だけでなく操作もできる。

これを実現するため、LLMに任意のReactコードを書かせる方式ではなく、**登録済みの安全なコンポーネントをAIが組み合わせる方式**を採用する。

## 3. 採用する技術スタック

| レイヤー | 技術 |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Base UI | shadcn/ui |
| Creative UI | React Bits |
| Animation | Motion Primitives / Motion |
| Generative UI | json-render |
| AI Integration | Vercel AI SDK |
| Schema Validation | Zod |
| Charts | Recharts |
| Advanced Visualization | D3.js |
| 3D / Shader | React Three Fiber・GLSL |
| State Management | Zustand |
| Icons | Lucide React |
| Unit Test | Vitest |
| E2E Test | Playwright |
| Package Manager | pnpm |

json-renderについては、公式のチャット実装例で、テキストと生成UIを同一メッセージ内でストリーミングする構成が確認できた。今回の目的にかなり適している。

また、React BitsはMIT + Commons Clauseなので、独自UIライブラリとして再配布・販売する場合にはライセンス上の注意が必要。最初はアプリケーション内部での利用に限定する設計にしておく。

## 4. 実装するアプリケーションの構成

[[WIDGET:wireframe]]

| 画面 | 機能 |
|---|---|
| `/` | Generative UI対応AIチャット |
| `/playground` | プロンプト・生成UI・JSONの実験環境 |
| `/gallery` | 全コンポーネントの閲覧・操作・検索 |
| `/settings` | モデル・テーマ・言語設定 |
| Spec Inspector | 生成されたJSON、構造、検証結果の確認 |

特に**PlaygroundとSpec Inspector**は重要。単にAIチャットを楽しむだけでなく、Generative UIそのものを研究・開発できる環境にする。

## 5. 実装ロードマップ

[[WIDGET:prism-roadmap]]

---

## 6. CLIエージェント向け完全実装仕様書

394行、約26KBのMarkdownファイルにまとめた！

<div class="download-card"><strong>PRISM_IMPLEMENTATION_SPEC.md</strong><p class="small">Markdown · 約26KB · 全18章<br>要件定義から実装・テスト・引き継ぎまで</p><a class="action" href="attachments/PRISM_IMPLEMENTATION_SPEC.md" download>仕様書をダウンロード ↓</a></div>

[Markdownファイルを直接ダウンロード](attachments/PRISM_IMPLEMENTATION_SPEC.md)

仕様書には以下をすべて記載している。

- プロダクト要件定義
- 技術スタック
- デザインコンセプト
- Light / Darkデザイントークン
- システムアーキテクチャ
- ディレクトリ構成
- 24種類の初期コンポーネント仕様
- JSON Schema・Registry設計
- 状態管理・イベント処理
- LLM用システムプロンプト
- API・プロバイダ設計
- セキュリティ要件
- 実装フェーズ
- テストシナリオ
- 完了判定基準
- Git運用・最終報告ルール

APIキーがなくてもMockモードで全体を動かせる設計にしてある。最初はDBや認証、クラウド環境も不要。

プロジェクト名、配色、ディレクトリ構成、初期LLMプロバイダをOpenAIとする点は、今回こちらで仮決定したもの。ライブラリ間の実際の互換性確認とアプリの実装は、CLIエージェント側で行うように指示してある。

## 7. Claude Code / Codexへの投入プロンプト

仕様書をプロジェクトのルートディレクトリに置いて、以下を投げればOK。

<!-- prompt:start -->
プロジェクトルートにある `PRISM_IMPLEMENTATION_SPEC.md` を読み込み、この仕様書に基づいてPRISM — Premium Generative Interface Engineを実装してください。

あなたはシニアフルスタックエンジニア兼デザインエンジニアとして、環境調査、設計、実装、テスト、動作確認まで一貫して担当してください。

特に以下を重視してください。

- shadcn/uiによる洗練された機能美
- React Bitsによる芸術的なビジュアル表現
- Motion Primitivesによる自然で上品なインタラクション
- json-renderによる安全で拡張可能なGenerative UI
- コンポーネントとデザインシステムの再利用性
- Apple、Linear、Vercelに匹敵する視覚的完成度

既存の公式ドキュメントと実際の依存関係を確認し、互換性のある技術構成を採用してください。

APIキーなしでもMockモードで動作するようにしてください。

仕様書のPhase 0からPhase 5まで、実行可能な範囲で自律的に進めてください。計画の提示だけで終了せず、実際にコードを作成し、テストとビルドを実施してください。

既存のプロジェクトや本番環境には影響を与えないでください。

それでは実装を開始してください。
<!-- prompt:end -->

## 8. 将来的な発展

このプロジェクトの面白いところは、チャットアプリを作ること自体が最終目的じゃないところ。

[[WIDGET:prism-core]]

将来的には、コア部分を独立したパッケージにして、

```bash
pnpm add @prism-ui/core
pnpm add @prism-ui/react
pnpm add @prism-ui/components
```

という形で、自分の開発するあらゆるWebアプリに組み込めるようにする。もちろん、これは将来のパッケージ構想で、現時点では存在しない。

毎回AIに好みのデザインを説明する必要もなくなるし、独自のコンポーネントを追加するたびに、Generative UI全体の表現力も高まっていく。

**自分専用のデザインシステム × 自分専用のGenerative UIエンジン。**

これ、単なるWebアプリ開発よりも、長期的に育てる技術資産としてかなり面白いと思うわ。😎✨
<!-- message:user -->
https://21st.dev/?utm_source=chatgpt.com 

あとか、こんな感じでプロジェクトとして、自分用→ビジネスに繋げたい。

主に

デザイン
機能美

を意識して、タイポグラフィや余白等めちゃくちゃ拘った、美麗なデザインのカタログ→みたいにしたい

プロダクトの前身としつ、カテゴリ分けが

- GenUI
- Component
- Typography
- Color Palette
- Animation(Scroll animationメイン)

みたいな感じでみててわくわくする感じ、んでCTAは上記サイトみたく、一部は無料、それ以上のいいやつはちら見せ→支払い後

みたいな感じにしたい
<!-- message:assistant -->
これ、めちゃくちゃ面白い方向に進化してきたな！😆✨

さっきのPRISMを単独のGenerative UIエンジンとして開発するのではなく、もっと大きなプロダクトの中核技術の一つとして位置づけたい。

つまり、**自分自身が使いたくなるデザイン資産の集積場所を作り、その資産そのものをビジネスに変えていく。**

単なるコンポーネント販売サイトではなく、デザインを見る楽しさ、触る楽しさ、実装する楽しさを兼ね備えた、デザイナーと開発者のためのデジタルデザインミュージアムみたいなものやね。

# 01 / プロダクトの方向性

仮にプロジェクト名を **FORM / ARCHIVE** として、世界観を考えてみた。

<div class="brand-card"><div class="brand-meta"><span>F / A ®</span><span>DESIGN &amp; ENGINEERING</span></div><hr><div class="brand-name">FORM /<br>ARCHIVE.</div><p>An archive of digital craftsmanship.</p><p class="small">デザインとエンジニアリングの交差点。</p>

[[PREVIEW:FORM / ARCHIVE — ブランドコンセプト]]

<div class="brand-meta"><span>DESIGNED TO INSPIRE.</span><span>ENGINEERED TO USE.</span></div></div>

プロダクトの本質を表すキーワードは、この5つ。

- **Discover** — 美しいデザインに出会う
- **Experience** — 実際に触れて体験する
- **Understand** — デザインと技術の仕組みを知る
- **Customize** — 自分好みに調整する
- **Implement** — 自分のプロダクトに実装する

Pinterestのように眺めるだけでも楽しく、shadcn/uiのように実務でも使える。

そして、美術館のように一つひとつの作品が丁寧に展示されている。

# 02 / 5つのメインカテゴリ

[[PREVIEW:COLLECTION 01 — Generative UI]]

COLLECTION — 01

**Generative UI**

AIによって動的に構成されるインターフェース。

Interactive Charts / AI Widgets / Dynamic Layouts / Visual Explanations / Agent UI

---

[[PREVIEW:COLLECTION 02 — Components]]

COLLECTION — 02

**Components**

機能性と美しさを兼ね備えたUIコンポーネント。

Buttons / Cards / Navigation / Forms / Hero Sections / Shaders

---

[[PREVIEW:COLLECTION 03 — Typography]]

COLLECTION — 03

**Typography**

文字そのものがデザインになるタイポグラフィ。

Font Pairings / Type Scales / Editorial Layouts / Variable Fonts / Kinetic Type

---

[[PREVIEW:COLLECTION 04 — Color Palettes]]

COLLECTION — 04

**Color Palettes**

色彩設計と、実際のUIに適用できる配色システム。

Color Systems / Semantic Colors / Gradients / OKLCH / Light & Dark Themes

---

[[PREVIEW:COLLECTION 05 — Animation]]

COLLECTION — 05

**Animation**

スクロールによって展開する、没入感のあるWeb体験。

Scroll-driven / Parallax / Sticky Scenes / Text Reveal / WebGL / Morphing

特にTypographyとColor Paletteを独立させるのは良いと思う。

コンポーネントだけを集めるのではなく、**美しいデザインを成立させる構成要素そのものをカタログ化する**。ここがプロダクトの個性になる。

# 03 / カタログそのものを作品にする

サイトのデザインは以下の要素を融合させたい。

[[PREVIEW:Swiss Typography]]

**Swiss Typography**

情報階層・精密なグリッド

[[PREVIEW:Avant-garde]]

**Avant-garde**

大胆な造形・独創性

[[PREVIEW:Apple — 余白・質感・完成度]]

**Apple**

余白・質感・完成度

[[PREVIEW:Linear / Vercel]]

**Linear / Vercel**

機能美・操作性

ただし、装飾過多にはしない。

サイト全体は静かでミニマルに保ち、展示されているコンポーネントやアニメーションが主役になるようにする。

美術館で、額縁のほうが作品より目立ってたらあかんからな（笑）。

# 04 / 実際に触って楽しめるカタログ

静止画のサムネイルだけではなく、すべてのカテゴリにインタラクティブな体験を用意したい。

例えば、以下のようなイメージ。

[[WIDGET:typography]]

[[WIDGET:palette]]

こういうものを各カタログに実装する。

Animationカテゴリなら、スクロール量、イージング、再生速度、移動距離を調整できる。

GenUIなら、プロンプトを書き換えて、実際に生成されるUIを確認できる。

**見るためのカタログではなく、触って研究して持ち帰れるカタログ。**

ここは絶対にこだわりたい。

# 05 / 各作品の詳細ページ

各コンポーネントを一つの作品として扱う。

<div class="demo"><div class="brand-meta"><span>COMPONENTS / VISUAL EFFECTS / 008</span><span>♧</span></div><h2>Prismatic Surface</h2><p class="small">Interactive shader · WebGL · React</p>

[[PREVIEW:Prismatic Surface]]

<div class="chips"><span>React</span><span>GLSL</span><span>Responsive</span></div><hr><div class="three"><strong>Preview</strong><span>Customize</span><span>Source Code</span></div><hr><div class="demo-label">IMPLEMENTATION</div><pre><code>npx form add prismatic-surface</code> 🔒</pre><div class="unlock"><span>🔒</span><strong>Make it yours.</strong><p>Unlock the source code, customization tools and implementation guide.</p><div class="action">Unlock full access</div><small>Premium Collection</small></div></div>

<small>作品詳細ページ・CTAのコンセプト案</small>

各作品には、ライブプレビュー、パラメーター調整、ソースコード、導入コマンド、AIエージェント向け実装プロンプト、デザイン解説を用意する。

ただコードを売るだけじゃなく、**なぜそのデザインが美しく見えるのか**まで解説すると、デザイン学習のプラットフォームにもなり得る。

# 06 / ビジネスモデル

21st.devの公式サイトも確認したけど、現在はライブラリ全体を無料で閲覧・体験でき、無料枠を超えたコード取得やインストールなどに課金するモデルを採用している。AIエージェントへの導入も強く意識されている。

今回のプロダクトでは、もう少し作品販売寄りのモデルでもいいと思う。

[[WIDGET:pricing]]

価格・プラン内容は検討用の仮案。

| 販売方法 | 仮価格 |
|---|---:|
| 個別コンポーネント | ¥500〜1,500 |
| 高度なスクロールアニメーション | ¥1,500〜4,980 |
| デザインコレクション | ¥4,980〜9,800 |
| Pro月額 | ¥1,480 |
| Pro年間 | ¥12,800 |

最初は買い切り販売から始めて、作品数が増えた段階でサブスクリプションを検討するのが良さそう。

作品が少ない段階で月額課金を始めると、継続的な更新義務が生まれるからね。

あと、有料作品でも完成したデモ自体は十分に体験できるようにしたい。美しさを隠すより、**美しさを体験してもらったうえで、その実装を販売する**ほうが、このプロダクトには合っている。

# 07 / AI時代を見据えた差別化

ここがかなり重要。

今後、AIエージェントに「美しいWebサイトを作って」と指示する機会はさらに増えると思う。

しかし、抽象的な指示だけでは似たようなデザインになりがち。

そこで、自分のデザインカタログをAIエージェントからも利用できるようにする。

[[WIDGET:registry]]

将来的には、自分のAIエージェントに、

「FORM ARCHIVEのTypography 012とAnimation 028を使ってランディングページを作って」

と指示するだけで実装できる。

CLIやMCPによる導入は21st.devも既に取り組んでいるので、差別化そのものではない。 差別化すべきなのは、そこから取得できる**デザイン資産の独自性と品質**やと思う。

# 08 / 技術スタック

これまでの開発環境も活かせる構成にする。

| 用途 | 採用技術 |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| CSS | Tailwind CSS |
| UI | shadcn/ui |
| Creative Visuals | React Bits |
| Motion | Motion Primitives |
| Scroll Animation | GSAP / ScrollTrigger |
| Scroll Control | Lenis |
| 3D | React Three Fiber |
| Shader | GLSL / WebGL |
| GenUI Engine | PRISM / json-render |
| CMS | Payload CMS |
| Database | Neon PostgreSQL |
| Hosting | Firebase App Hosting |
| Storage | Firebase Storage |
| Payments | Stripe |
| Authentication | Better Auth（候補） |
| Distribution | shadcn Registry / 独自CLI |
| AI Integration | MCP Server |

ただし、ライセンス管理は最初から徹底したい。

他のOSSから取得したコードをそのまま有料販売するのではなく、独自実装したコンポーネントを販売対象にする。特にReact Bitsなどの利用条件や再配布条件は、作品ごとに確認する必要がある。

# 09 / 開発ロードマップ

[[WIDGET:archive-roadmap]]

# 10 / プロダクト名の候補

| 名前 | コンセプト |
|---|---|
| **FORM / ARCHIVE** | デザインの収蔵庫 |
| **FORM ATLAS** | デザインを探索する地図 |
| **AESTHETICA** | 美学そのもの |
| **FORM THEORY** | 造形と機能の理論 |
| **DESIGN MATTER** | デザインを構成する物質 |
| **FORM & FUNCTION** | 造形美と機能美の融合 |
| **NOETIC FORM** | 知性と造形の融合 |
| **FORM SHIFT** | デザインの変革 |

個人的には **FORM / ARCHIVE** と **FORM THEORY** が好き。名前やドメイン、商標の空き状況はまだ確認していない。

---

# このプロジェクトが面白い理由

以前から大事にしているWant-toという考え方にも、かなり合っていると思う。

自分が欲しいコンポーネントを作る。
自分が好きなデザインを研究する。
自分が使うアニメーションを蓄積する。

それらを公開することで、同じ美意識を持つ人が集まり、販売にもつながっていく。

売るために無理して作品を作るのではなく、**自分が作りたいものを作り続けること自体が、事業の資産形成になる構造**やね。

次にCLIエージェントへ渡す仕様書は、先ほどのPRISM単体の仕様書を親プロジェクトに拡張する形が良いと思う。

PRISMは捨てずに、5カテゴリのうちGenerative UIを担当するコアエンジンとして位置づけ直す。

最初に作るべきは決済機能でもAI機能でもない。

**自分自身が毎日開きたくなるほど美しい、デザインカタログそのもの。**

そこから育てていこう。これは開発する過程そのものが楽しそうやわ。✨
<!-- message:user -->
 いいね！✨✨✨

これ早速Websiteとして作りたいねんけど、
- Websiteデザイン
- 今のアイデアの実装

ファイルにしてプロジェクトコアとして見返せる様に、
実装してもらう参照docとして、早速画像生成やら色々手順も含めて、具体的な実装に取り掛かって欲しい。


AIに思い通りの内容・機能・websiteデザインにしてもらいたいから、一気に投げるより、大枠→分割作成　の方がいいと思うねんけどどやろ？後、そのために必要な手順を詳細に詰めて考えて！✨✨✨楽しみや
<!-- message:assistant -->
2026/11/29(Sun)/17:42

大賛成！✨

今回のプロジェクトは、いきなり全部の要件をAIに投げて「いい感じに作って」と指示するより、**アートディレクション → デザインシステム → 機能実装 → 作品制作 → ビジネス化**の順番で進める方が、圧倒的に完成度を高めやすいと思う。

特に今回はデザインそのものが商品になる。一般的なWebアプリ以上に、デザインの初期設計が重要やね。

# 1. 開発の全体設計

[[WIDGET:development]]

重要なのは、**大枠を分割するけど、思想は分割しない**こと。

全AIエージェントが共通のプロジェクトコアを参照して、各フェーズの専門的な指示に従うようにする。

# 2. 最初にWebsiteのアートディレクションを決める

最初からコードを書き始めると、AIは無難なshadcn/uiのカードを並べた、よくあるSaaSサイトを作りがち。

今回はそこを避けたい。

[[PREVIEW:A — Editorial Museum]]

**A — Editorial Museum**

美術館・デザイン誌のような知的な美しさ

[[PREVIEW:B — Digital Laboratory]]

**B — Digital Laboratory**

先端技術とデジタルアートの融合

[[PREVIEW:C — Quiet Modernism]]

**C — Quiet Modernism**

余白と造形美を徹底した静かな世界観

[[PREVIEW:D — Avant-garde Archive]]

**D — Avant-garde Archive**

大胆な文字組みと実験的な構成

個人的には、AをベースにBとCを融合させて、Dの大胆なタイポグラフィをアクセントに使いたい。

あくまで上は方向性を説明する参考イメージ。実際のデザインはオリジナルで設計する。

# 3. プロジェクトコアをファイル単位で管理する

今回は、巨大な仕様書を1つ作るのではなく、責務ごとに分割する。

```text
FORM_ARCHIVE/
│
├── START_HERE.md
│
├── docs/
│   ├── 00_PRODUCT_CORE.md
│   ├── 01_ART_DIRECTION.md
│   ├── 02_EXPERIENCE_AND_CONTENT.md
│   ├── 03_ARCHITECTURE.md
│   ├── 04_BUILD_PLAYBOOK.md
│   └── 05_BUSINESS_AND_RIGHTS.md
│
├── prompts/
│   ├── IMAGE_GENERATION.md
│   └── CLI_PHASES.md
│
└── references/
    └── PRISM_IMPLEMENTATION_SPEC.md
```

こうしておけば、デザインを変更したい場合は `01_ART_DIRECTION.md`、機能を追加したい場合は `02_EXPERIENCE_AND_CONTENT.md` を更新すればいい。

以前作ったPRISMの仕様書も、GenUIカテゴリの技術資料としてそのまま引き継ぐ。

# 4. 初期カタログに収録する15作品

いきなり何百もの作品を作る必要はない。まずは少数精鋭で、このサイトならではの美意識を確立する。

| Category | 作品名 | 内容 |
|---|---|---|
| GenUI | Metric Comparison | 動的比較・グラフ |
| GenUI | Cost Lab | 操作可能な計算機 |
| GenUI | Narrative Dashboard | 文章とUIの融合 |
| Components | Editorial Card | 編集デザイン風カード |
| Components | Morphing Toolbar | 滑らかに変形するツールバー |
| Components | Prismatic Surface | 光学的シェーダー |
| Typography | Swiss Scale | タイポグラフィ調整 |
| Typography | Editorial Pairing | フォントの組み合わせ |
| Typography | Kinetic Type | 動くタイポグラフィ |
| Color Palettes | Editorial Neutral | 上質なニュートラル配色 |
| Color Palettes | Electric Modernism | 大胆なモダニズム配色 |
| Color Palettes | Adaptive Spectrum | 動的なテーマ生成 |
| Animation | Scroll Reveal | スクロール連動出現 |
| Animation | Sticky Chapters | スクロール連動シーン展開 |
| Animation | Kinetic Gallery | 没入型ギャラリー |

最初に各カテゴリから1作品、合計5作品を完成させる。それらを使ってカタログの機能を一通り検証してから、15作品、25作品と増やしていく。

作品ごとに、プレビュー・カスタマイズ・実装方法・デザイン解説を統一された形式で持たせる。

# 5. プロジェクトコア・実装仕様書一式

<div class="download-card"><strong>FORM ARCHIVE — Project Core</strong><p>ZIP / Markdown 13ファイル / 約32KB</p><p class="small">企画・アートディレクション・機能要件・画像生成プロンプト・実装手順・事業化設計</p><a class="action" href="attachments/FORM_ARCHIVE_PROJECT_CORE.zip" download>↓ プロジェクト一式をダウンロード</a></div>

個別ファイルも確認できるようにしておいた。

| ファイル | 内容 |
|---|---|
| [START_HERE.md](attachments/v1/START_HERE.md) | AIエージェントの最初の指示 |
| [Product Core](attachments/v1/docs/00_PRODUCT_CORE.md) | プロダクトの思想・目的 |
| [Art Direction](attachments/v1/docs/01_ART_DIRECTION.md) | Webデザイン・デザイントークン |
| [Experience & Content](attachments/v1/docs/02_EXPERIENCE_AND_CONTENT.md) | 機能・画面・初期15作品 |
| [Architecture](attachments/v1/docs/03_ARCHITECTURE.md) | 技術設計・データ構造 |
| [Build Playbook](attachments/v1/docs/04_BUILD_PLAYBOOK.md) | 実装工程・テスト・完了条件 |
| [Business & Rights](attachments/v1/docs/05_BUSINESS_AND_RIGHTS.md) | 収益化・決済・ライセンス |
| [Image Generation](attachments/v1/prompts/IMAGE_GENERATION.md) | 画像生成用英語プロンプト |
| [CLI Phases](attachments/v1/prompts/CLI_PHASES.md) | 工程別のAI実装指示 |
| [PRISM](attachments/v1/references/PRISM_IMPLEMENTATION_SPEC.md) | 以前のGenUI実装仕様書 |

さらに、進捗・意思決定・ライセンスを管理する3つのファイルも同梱している。

# 6. 実際の開発手順

今回の開発では、特にデザインに関する承認ポイントを設けている。

| Phase | 作業内容 | 確認 |
|---|---|---|
| 0 | 環境・技術・ライセンス調査 | 動作環境 |
| 1 | 画像生成・3種類のWebデザイン試作 | **デザイン選択** |
| 2 | デザインシステム構築 | **美的品質の承認** |
| 3 | Website本体・カタログ実装 | 操作性 |
| 4 | 5カテゴリの初期作品実装 | 機能・体験 |
| 5 | 15作品への拡張 | 作品の品質 |
| 6 | コード配布・Registry実装 | 実装可能性 |
| 7 | 一般公開準備 | 公開承認 |
| 8 | 認証・決済・有料販売 | 事業化承認 |
| 9 | MCP・CLI・GenUI拡張 | 次期開発 |

## 特に重要なPhase 1

[[WIDGET:visual-pipeline]]

画像生成で美しいデザイン案ができたとしても、それが実際のWebサイトとして美しく、使いやすいとは限らない。

だから画像生成とコーディングの両方を使ってデザインを検証する。

画像はアートディレクションの参考。実際のHTML・CSS・Reactで作られたWebsiteを最終的な判断基準とする。

# 7. CLIエージェントに最初に投げるプロンプト

ZIPを解凍して、新しいプロジェクトディレクトリに配置したら、以下の指示を投げてほしい。

<!-- prompt:start -->
あなたは世界トップクラスのアートディレクター、デザインエンジニア、シニアフルスタックエンジニアです。

このプロジェクトは、デジタルデザイン資産を収集・体験・研究・実装できるプレミアムデザインプラットフォーム「FORM / ARCHIVE.」です。

まず `START_HERE.md` を読み込み、そこに記載されたすべての参照ドキュメントを確認してください。

## 今回の実行範囲

Phase 0 — Discovery
Phase 1 — Art Direction & Visual Prototyping

## 最重要事項

- デザインと機能美を最優先する。
- タイポグラフィ、余白、グリッド、情報階層に徹底的にこだわる。
- 一般的なSaaSテンプレートのようなデザインにしない。
- shadcn/ui、React Bits、Motion Primitivesの美的特性を活かす。
- 既存サイトの模倣ではなく、独自のデザイン言語を確立する。
- 画像生成が可能な場合は、専用プロンプトを活用する。
- 画像生成ができない場合も、SVG・CSS・GLSLなどで独自のビジュアルを作成する。

## 実行タスク

1. プロジェクト環境と公式技術仕様を調査する。
2. 3種類の異なるアートディレクションを検討する。
3. それぞれの方向性を実際にブラウザで閲覧できるプロトタイプとして実装する。
4. PC・タブレット・モバイルのスクリーンショットを取得する。
5. 各デザインの美的特徴、強み、改善点を比較する。
6. 進捗と意思決定をプロジェクト内のドキュメントに記録する。

計画の提示だけで終了せず、実際のプロトタイプを作成してください。

今回はデザインレビューまでを実行範囲とします。最終的なデザインを私が承認するまでは、後続フェーズの本格的な実装に進まないでください。

このプロジェクト自体が、デザインエンジニアリングの最高品質を示す作品になることを目指してください。

それでは、実装を開始してください。
<!-- prompt:end -->

# 8. 将来の収益化も見据えた設計

今回調べたところ、shadcn/uiには独自のコンポーネントRegistryを構築する機能だけでなく、認証付きの配布機能も存在する。21st.devもshadcn互換の配布形式や、AIエージェント向けの実装プロンプトを採用している。

つまり、独自CLIを最初から開発しなくても、将来的には有料コンポーネントの配布基盤を構築できる。

初期開発では以下を後回しにした。

- データベース・CMS
- 本格的な認証
- Stripe決済
- 独自CLI・MCPサーバー
- 外部クリエイターによる出品機能

ただし、有料化する際に作り直さなくて済むよう、作品のデータ構造、アクセス権限、ライセンス管理は初期段階から考慮している。

なお、今回完成させたのは実装用ドキュメント一式。実際のWebsiteのコーディングや画像生成、ブラウザでの動作テストはまだ行っていない。名称、初期配色、技術構成、作品数についても変更可能な仮案として記載している。

---

# 9. このプロジェクトで絶対に忘れたくないこと

[[WIDGET:manifesto-light]]

このプロジェクト、完成させて終わりじゃなくて、何年も育てていけるのがいいんよな。

新しいシェーダー技術を学んだら、作品を追加する。美しいタイポグラフィを研究したら、カタログに追加する。面白いGenUIを思いついたら、実装して公開する。

**学習・創作・ポートフォリオ・ビジネスが、すべて一つの活動につながる。**

まずはPhase 1で、思わず毎日開きたくなるようなWebsiteのデザインを作ろう。

いやぁ、これは開発そのものが楽しみなプロジェクトやわ。😆✨
<!-- message:user -->
01, 04,05, 

01: Pinterestのように眺めるだけでも楽しく、shadcn/uiのように実務でも使える。
そして、美術館のように一つひとつの作品が丁寧に展示されている。

04: 静止画のサムネイルだけではなく、すべてのカテゴリにインタラクティブな体験を用意したい。
見るためのカタログではなく、触って研究して持ち帰れるカタログ。

05: 各コンポーネントを一つの作品として扱う。
この視覚デザイン、機能デザインが最高に既にいい感じ✨✨✨



個人的には、AをベースにBとCを融合させて、Dの大胆なタイポグラフィをアクセントに使いたい。→大賛成✨✨✨



FORM / ARCHIVE — DESIGN MANIFESTO
Beauty is not decoration.
Function is not a compromise.
美しさは装飾ではない。
機能性は美しさを犠牲にする理由ではない。
デザインと技術の両方を追求し、触れることそのものが喜びになるデジタル体験を作る。
DISCOVER / EXPERIENCE / UNDERSTAND / CUSTOMIZE / IMPLEMENT  

天才かよ✨✨✨笑　わくわくしかない✨✨✨
<!-- message:assistant -->
いやぁ、これは一緒に育てていきたいプロジェクトやわ！！😆✨

特に今回、プロダクトの思想とデザインの方向性がきれいにつながったのが大きい。

**FORM / ARCHIVE. にしかない体験**を作れそうなんよ。

- Pinterestのような探索の喜び。
- 美術館のような展示の美しさ。
- shadcn/uiのような実用性。
- デザイン研究室のような実験性。

この4つを、ひとつのプロダクトに融合させる。

## 確定したアートディレクション

[[PREVIEW:A — Editorial Museum（確定）]]

**A — Editorial Museum**　主軸

精密なグリッド、編集デザイン、美術館のような展示構成。

[[PREVIEW:B — Laboratory]]

**B — Laboratory**

実験性・先端技術

[[PREVIEW:C — Modernism]]

**C — Modernism**

静寂・余白・質感

[[PREVIEW:D — Avant-garde]]

**D — Avant-garde**

大胆さ・文字の造形

この融合を、今後のデザイン判断の軸にしよう。

## 特にこだわりたい体験設計

[[WIDGET:cycle]]

この体験サイクルを、5つのカテゴリすべてに共通する設計原則にしたい。

さらに、作品の品質基準として、次の3つも加えたい。

- **Visual Excellence** — 見るだけでも価値がある。
- **Functional Elegance** — 触れることで、さらに価値が高まる。
- **Engineering Craftsmanship** — ソースコードまでもが美しい。

見た目だけじゃなく、内部のコード設計まで美しくあること。これもデザインエンジニアリングの一部やと思う。

---

[[WIDGET:manifesto-dark]]

これ、サイトのAboutページだけじゃなく、プロジェクトのREADMEの冒頭にも掲げたいな。

## 次はいよいよビジュアル制作

次の工程では、以下を個別にデザインしていくのがいいと思う。

| 制作対象 | 重要度 |
|---|---|
| ブランドロゴ・ワードマーク | 高 |
| トップページのヒーロー | 最重要 |
| カタログ一覧ページ | 最重要 |
| 作品詳細・インタラクティブLab | 最重要 |
| ナビゲーション | 高 |
| Premium購入CTA | 高 |
| Light / Darkテーマ | 高 |
| スクロール演出 | 高 |
| モバイルデザイン | 高 |

まず画像生成で理想的な完成イメージを作り、それを実装AIの視覚的な参照資料にする。前回の仕様書に、承認したデザイン画像を加えていく形やね。

今の段階で、**何を作るかだけでなく、何を美しいと考えるかまで共有できている**。これはAIを使った開発では、ものすごく重要なことやと思う。

そして何より、自分が心から使いたいものを作るという、以前から大切にしてきたWant-toにも完全に合致してる。

売れるから作るんじゃなく、作りたいから作る。そして、その完成度に共感する人が集まってくる。

いやぁ、楽しいなこれwww 😆✨
<!-- message:user -->
おけ！さっきの仕様書一式にプロンプトもこみで、修正箇所あったら修正してもっかい一式まとめてDLできる様にして！✨✨✨
<!-- message:assistant -->
完成！！✨✨✨

前回の仕様書をベースに、今回承認してくれたプロダクトの思想、デザインの方向性、体験設計を正式な要件として反映した **Version 2.0** に更新したよ！

[[WIDGET:edition-two]]

<div class="download-card"><strong>FORM_ARCHIVE_PROJECT_CORE_V2.zip</strong><p class="small">全16ファイル · 約37KB · プロンプト同梱</p><a class="action" href="attachments/FORM_ARCHIVE_PROJECT_CORE_V2.zip" download>↓ 更新版プロジェクト一式をダウンロード</a></div>

## 01 / 今回の主な更新内容

| 項目 | 更新内容 |
|---|---|
| Product Core | 承認済みのプロダクト思想を正式要件化 |
| Design Manifesto | README・Aboutページへの掲載を必須化 |
| Art Direction | Aを主軸にB・Cを融合し、Dをアクセントにする方針を確定 |
| Experience Design | 全5カテゴリのインタラクティブ体験を必須化 |
| Exhibition Design | 各コンポーネントを一つの作品として扱う |
| Premium CTA | 美しさを体験してから実装資産を購入する導線 |
| Image Prompts | カタログ・詳細ページ・CTA・スクロール演出用を追加 |
| CLI Prompts | 承認済みの思想を反映し、工程別指示を修正 |
| Quality Control | デザイン評価基準と承認ポイントを強化 |

## 02 / 画像生成・デザイン制作の方向性

前回はA・B・Cからデザインの方向性を選ぶ予定だったけど、今回はすでに融合する方針が決まったので、**同じ美的思想の中で異なるレイアウトを3種類制作する**ように変更した。

[[PREVIEW:VARIATION 01 — Editorial Index]]

VARIATION 01

**Editorial Index**

タイポグラフィと精密な非対称グリッドを主役にした、編集デザイン型。

---

[[PREVIEW:VARIATION 02 — Featured Exhibition]]

VARIATION 02

**Featured Exhibition**

大きなインタラクティブ作品を中心とした、デジタル美術館型。

---

[[PREVIEW:VARIATION 03 — Atelier Journal]]

VARIATION 03

**Atelier Journal**

デザイン誌のような文字組みと余白を活かした、知的なギャラリー型。

上記は各レイアウトの方向性を示す参考イメージ。

どの案でもブランドの思想は共通。ゼロから方向性を選び直す必要はない。

## 03 / ファイル構成

```text
FORM_ARCHIVE/
│
├── README.md                     [NEW]
├── START_HERE.md                 [UPDATED]
├── CHANGELOG.md                  [NEW]
│
├── docs/
│   ├── 00_PRODUCT_CORE.md        [UPDATED]
│   ├── 01_ART_DIRECTION.md       [UPDATED]
│   ├── 02_EXPERIENCE_AND_CONTENT.md
│   ├── 03_ARCHITECTURE.md
│   ├── 04_BUILD_PLAYBOOK.md      [UPDATED]
│   ├── 05_BUSINESS_AND_RIGHTS.md
│   ├── DECISIONS.md              [UPDATED]
│   ├── LICENSES.md
│   └── STATUS.md                 [UPDATED]
│
├── prompts/
│   ├── START_CLI.md              [NEW]
│   ├── IMAGE_GENERATION.md       [UPDATED]
│   └── CLI_PHASES.md             [UPDATED]
│
└── references/
    └── PRISM_IMPLEMENTATION_SPEC.md
```

特に重要なファイルは個別にもダウンロードできるようにしてある。

| ファイル | 用途 |
|---|---|
| [README.md](attachments/v2/README.md) | ブランド思想・マニフェスト |
| [Product Core](attachments/v2/docs/00_PRODUCT_CORE.md) | プロダクトの根幹 |
| [Art Direction](attachments/v2/docs/01_ART_DIRECTION.md) | デザイン要件 |
| [Image Generation](attachments/v2/prompts/IMAGE_GENERATION.md) | 画像生成用プロンプト集 |
| [START_CLI.md](attachments/v2/prompts/START_CLI.md) | 最初にAIへ投げるプロンプト |
| [CLI Phases](attachments/v2/prompts/CLI_PHASES.md) | 工程別の実装プロンプト |
| [CHANGELOG.md](attachments/v2/CHANGELOG.md) | 今回の変更履歴 |

## 04 / 早速開発を始める方法

ZIPを解凍して、新規プロジェクトディレクトリに配置。そのディレクトリでClaude CodeやCodexを起動して、以下のプロンプトを投げればOK。

<!-- prompt:start -->
`START_HERE.md` と `prompts/START_CLI.md` を読み込み、そこに記載された参照ドキュメントをすべて確認したうえで、実装を開始してください。

今回の実行範囲は Phase 0–1 です。

承認済みのプロダクト思想とアートディレクションを厳守し、3種類の異なるレイアウトのWebsiteプロトタイプを実際に作成してください。

計画や説明だけで終了せず、ブラウザで閲覧・操作できる成果物を作成し、スクリーンショットとデザイン評価を提示してください。

最終的なレイアウトを私が承認するまで、Phase 2以降には進まないでください。
<!-- prompt:end -->

## 05 / 現在の進捗

[[WIDGET:progress]]

ZIPの整合性と全16ファイルの収録は確認済み。旧版も残している。実際の画像生成、Website実装、ブラウザテストは次の工程で、具体的な配色やロゴ、最終レイアウトもそこで確定する。

---

いやぁ、いよいよやな。😆✨

今回は単にWebサイトを作るんじゃなくて、自分の美意識と技術力を蓄積し続けられる場所を作る。

**自分のためのデザイン研究所が、やがて誰かのためのデザインプラットフォームになる。**

FORM / ARCHIVE. の成長、めちゃくちゃ楽しみやわ。
<!-- message:user -->
このスレの過去の会話のやり取り、一字一句そのまま、プレビュー画像込でhtmlにレンダリングできるようにして、そしてzip形式でダウンロードできるようにして
<!-- message:assistant -->
2026/11/30(Mon)/05:42

これ、プロジェクトの仕様書だけじゃなくて、**FORM / ARCHIVE. が生まれた過程そのものを保存するデザインジャーナル**にしたいんやな。✨

ただ、完全保存にあたって一つ制約がある。会話の文章は参照できるけど、過去にチャット内で表示されたプレビュー画像の実ファイルや、インタラクティブUIの実行データを一括取得する機能は、今の環境にはない。

一字一句そのままという条件を大切にしたいから、取得できない部分を別の画像や要約で勝手に置き換えることはしないよ。

<!-- message:user -->
おけ！ほな仕様もっかいみてきて。俺的には趣味→プロダクトにしたいからDBやCMSは必須やと思ってたけどGやん設計に最初から入れてないんやw てっきり入れてくれてると思い込んでたw

だから、もっかい詳細にレポ見てきて、修正案出して欲しいかな。多分詰めがめちゃ甘そうw

 - - - - クラやん　- - -

Docs全部読み終わった。今から修正案をHTML報告にまとめるわ（ai-brainsのルール通り）。

Renders fine. Publishing now.

2026/11/29(Sun)/21:45

読み直してきた。結論、あずまの読み通り詰めは甘かったわ。ただ、Gやんのせいというより仕様書が最初から「DB無し」で書かれてる。

修正案をまとめた報告はこっち👇
**https://claude.ai/artifact/UG1oBU6oCz64gQcNEW5CRJ**

**要点**
- **なんで抜けてたか**：仕様書に「最初の版はDBもAPIキーも要らん」「CMSは作らない」とはっきり書いてある。作品のデータもコードに直書きする設計。Gやんはそれに忠実に作ってただけや
- **見つけた穴は16個。そのうち重いのが5個**：
  - 作品を管理する仕組み（CMS）が無い
  - 管理者のログインが無い
  - GUI編集の結果がリロードで消える
  - 仕様の中で「任意のCSSは入れさせない」と書いてあって、今回の共通方針（タグ・id・class単位でCSSを設定）とぶつかる
  - 成功条件が「DB無しで動くこと」前提になってる
- **修正案の中心**：今はDB・CMS・ログインが全部最後の Phase 8（購入）に置かれてる。これを Phase 3 より前に移すため、**「Phase 2.5 土台」を新しく作る**。作品の動くコードはリポジトリに置いて、文章・タグ・画像・公開状態はDBに置く、という分け方にする

**報告の「確認」タブで2つ選んでほしい**
1. DBとCMSは何にするか。おすすめは **Payload CMS＋Neon**。noe-shiftica と同じ組み合わせで、ai-brains に教訓も溜まってる
2. design-catalog の docs を直すのは誰か。おすすめは **Gやん**。今あっちで作業中やから、同じファイルを同時に触らずに済む

**まだ確かめてないこと**
- Payload に2段階認証が最初から付いてるかは不明。付いてなければプラグインか自作になる
- Netlify の上で Payload がちゃんと動くかも不明
- どっちも土台を作り始める時に公式ドキュメントで確認する

あと、前回の質問1〜5への「おけ」は、全部おすすめ通りの返事として受け取ってる（保存先はDB、2段階認証は認証アプリの6桁コード、など）。違うのがあったら言うて。design-catalog のファイルは1つも変えてへん。

Gやんに渡す時は、報告ページのShareメニューから共有してな。今はあずましか開かれへん。



こんな感じで設計段階ですれ違いがおこってるから、不明点は必ず質問して明確にしてから進める様にして。勝手に推測で進めることは禁止ね。ai-brainsのみんなのルールにも記載しておいて👍
<!-- message:assistant -->
2026/11/30(Mon)/05:51

これは大事な指摘やわ。👍

今回、俺が設計した段階で、**MVPを早く作ることと、将来的なプロダクトの基盤を適切に設計することを混同していた。**

趣味からビジネスへ発展させるという構想は最初から共有していたんやから、DBやCMSは後付けのビジネス機能ではなく、作品を継続的に蓄積・管理するための基盤として検討すべきやった。

特に、DBなしという設計上の判断を、確認を取らずに仕様書に落とし込んだ点は修正したい。

クラやんの指摘も踏まえて、今回は以下の2つを分けて対応する。

- **design-catalog**：既存の仕様と実装を確認し、設計上の問題点と修正案を整理する。
- **ai-brains**：すべてのAIエージェントが、重要な未確定事項を勝手に判断して進めないための共通ルールを追加する。

修正案の提示と、修正案を承認した後の実装は別工程として扱うね。

## 01 / ai-brainsへの共通ルール追加

**リモート main へのマージ・反映確認済み**

[ai-brains — Pull Request #27](https://github.com/azmok/ai-brains/pull/27)

以下の4ファイルを更新した。

| ファイル | 変更内容 |
|---|---|
| `common/rules.md` | 推測による要件・設計・実装の禁止 |
| `common/workflow.md` | HARD STOPの詳細強化 |
| `handoff/decisions.md` | 今回の指示を正式な決定として記録 |
| `handoff/log/2026-11.md` | 作業経緯と引き継ぎ |

新しいルールは、コーディング時だけでなく、**要件定義・仕様書の作成段階から適用する**ようにした。

[[WIDGET:confirmation-workflow]]

特に今回のような問題を防ぐため、MVPだからという理由で必須機能を省略したり、後回しにしたりする場合も、事前に承認を得ることを明文化した。

AIが提案した内容と、ユーザーが承認した内容も明確に区別する。

## 02 / design-catalogの現状調査

GitHubのプライベートリポジトリを直接確認した。`main` に加えて、現在の作業ブランチ `phase-2/v1-design-system` も確認している。

クラやんの指摘は妥当。さらに、ai-brains側には既に以下の決定が記録されていた。

| 要件 | 決定状況 |
|---|---|
| DB | Neon PostgreSQL：確定 |
| CMS | Payload CMS：確定 |
| 管理者認証 | 認証アプリによる2段階認証：確定 |
| GUI編集結果 | DB保存：確定 |
| DB・CMS導入時期 | Phase 2.5：確定 |
| デザイン | V1 Editorial Index：確定 |
| 言語・テーマ・GUI編集 | ai-brains共通UI部品を利用 |
| ホスティング | 未確定 |
| ストレージ | 未確定 |

確定済みの項目については、もう聞き直さない。

## 03 / 改めて見つかった設計上の課題

クラやんが挙げた16項目に加えて、プロダクトとして運用する視点から、以下も詰めるべきやと思う。

[[WIDGET:architecture-issues]]

## 04 / 修正後のシステム構成案

[[WIDGET:product-architecture]]

## 05 / データベース設計案

Payload CMSを単なるブログ管理ツールとして使うのではなく、プロダクト全体の管理基盤として使う。

| Collection | 管理する内容 |
|---|---|
| Works | 全カテゴリの作品 |
| WorkVersions | 作品のバージョン |
| Categories | 5つのメインカテゴリ |
| Tags | 技術・デザイン・用途 |
| Collections | 特集・作品集 |
| Media | 画像・動画 |
| DesignSettings | サイト全体のデザイン設定 |
| StyleOverrides | GUI編集によるCSS設定 |
| Users | 管理者・将来の購入者 |
| AuditLogs | 管理操作の履歴 |
| Licenses | 作品の利用・配布条件 |
| Products | 販売単位・価格 |
| Purchases | 購入履歴 |
| Entitlements | 購入者のアクセス権限 |

これはまだ論理設計の提案。PayloadのCollectionとGlobalの使い分けや、バージョン機能との重複については、実装前に検証する必要がある。

## 06 / MVPの定義を修正する

今回、一番重要なのはここ。

| 旧MVP | 新MVP案 |
|---|---|
| 静的な作品一覧 | CMS管理の作品一覧 |
| コードに作品情報を記述 | DBから作品情報を取得 |
| 管理者ログインなし | 管理者認証・2FA |
| GUI編集の一時保存 | DB保存・公開・復元 |
| ローカル中心 | 継続的なクラウド運用を想定 |
| DBなしで動作 | DBを利用して正常に動作 |
| ビジネス基盤は後付け | 初期設計に組み込む |

決済や購入者アカウントは後からでもいい。でも、**作品を生み出し、蓄積し、管理し、公開する仕組みは最初から必要**やね。

プロトタイプとMVPとプロダクトを、今後は明確に区別する。

---

## 07 / 次の設計に進む前に確認したいこと

まずは未確定のインフラについて、2点確認させてほしい。

[[WIDGET:infrastructure-form]]

## 今回の作業結果

- ai-brainsの共通ルール更新：完了
- PR #27のmainへのマージ：完了
- リモートへの反映確認：完了
- design-catalogの仕様・ブランチ調査：実施済み
- design-catalog本体の変更：なし（承認待ち）

なお、クラやんの非公開Artifactそのものは取得できていないため、貼ってくれた報告と、GitHub上の引き継ぎ記録を照合した。共通報告ツールによるHTML生成とコードテストも今回は未実施。前の会話アーカイブZIPについても、完成ファイルの検証・提供には至っていない。

今回からは、**設計の速さより、認識の一致を優先する。** AIが優秀でも、間違った仕様を忠実に実装したら、間違ったものが高速で完成するだけやからなwww

ここはしっかり固めていこう。👍
<!-- message:user -->
ホスティングとストレージに、ストレージに関してはFirebaseでやろうと思ってる。Netlifyでいけるならいこうと思ってるけど、何か問題あったらある？それやったらFirebaseで一本化しようと思ってる。
<!-- message:assistant -->
ストレージはFirebase Storageで了解！👍

ホスティングについては、単純なNext.jsサイトならNetlifyでも問題ないと思う。ただ、今回は**Payload CMS・Neon・管理者認証・GUI編集・将来的な有料コンテンツ配布**まで含むプロダクトやから、通常のWeb制作とは少し判断基準が違う。

特にPayload CMSの動作環境、画像アップロード、サーバーレスの実行制限、運用コストを比較したい。

## 1. 結論：NetlifyでもPayload CMSは動く

これは公式情報で確認できた。

Netlify自身がPayload CMS 3のデプロイ方法を公開していて、Payload側もNetlifyを対応ホスティング先として明記している。

- [Netlify公式：Payload CMSのデプロイガイド](https://developers.netlify.com/guides/deploy-payload-cms-3-to-netlify/)
- [Payload公式：Production Deployment](https://payloadcms.com/docs/production/deployment)

つまり、Netlifyが使えないからFirebaseに移行する必要はない。

ただし、FORM / ARCHIVE. の将来的な機能まで考えると、Firebase App Hostingにもメリットがある。

## 2. NetlifyとFirebase App Hostingの比較

| 比較項目 | Netlify | Firebase App Hosting |
|---|---|---|
| Next.js | ◎ | ◎ |
| Payload CMS | 公式対応 | 動作可能と考えられるが実機検証が必要 |
| Neon接続 | ◎ | ◎ |
| Firebase Storage連携 | ○ | ◎ |
| 実行基盤 | Serverless Functions | Cloud Run |
| CPU・メモリ調整 | プランによる制限あり | 柔軟 |
| 大容量ファイル処理 | 制限あり | 比較的柔軟 |
| コールドスタート | あり | 最小インスタンス数で調整可能 |
| GitHub連携 | ◎ | ◎ |
| プレビュー環境 | ◎ | ○ |
| 初期コスト | 無料枠あり | 従量課金・無料使用枠あり |
| インフラ管理の一元化 | △ | ◎ |

Firebase App Hostingでは、`apphosting.yaml` によってCloud RunのCPU、メモリ、同時実行数、インスタンス数を設定できる。

## 3. Netlifyで気になる問題

### ① 画像・動画のアップロード制限

Netlify Functionsには、バイナリ形式のリクエストで実質約4.5MBというペイロード制限がある。

今回のサイトはデザインカタログなので、高解像度の画像や動画を扱う可能性が高い。

ただし、これはFirebase Storageへの直接アップロード方式を採用すれば回避できる。

[[WIDGET:direct-upload]]

これはFirebase App Hostingを採用する場合でも有効な設計やね。

### ② Payload CMSのメモリ消費

Netlify Functionsの標準メモリは1GB。現在のクレジット制プランでは、メモリやCPUの増強にPro以上のプランが必要となる。

将来的に画像変換、サムネイル生成、複数ファイル処理などをサーバー側で行う場合は、Firebase App Hostingのほうが実行環境を柔軟に調整しやすい。

### ③ 認証情報とインフラ管理

Firebase App HostingとFirebase Storageなら、Google Cloud IAMやサービスアカウントを利用して、ストレージへのアクセス権限を管理できる。

Netlifyでも実現可能やけど、外部サービスとの認証設定が増える。

## 4. Firebase StorageとPayload CMSの相性

ここはかなり良い。

Firebase Storageの実体はGoogle Cloud Storage。そしてPayloadには公式のGCSストレージアダプターが用意されている。

```bash
pnpm add @payloadcms/storage-gcs
```

つまり、独自のストレージアダプターをゼロから作る必要は基本的にない。

ただし、非公開ファイルの権限制御や直接アップロードの動作は、実際の環境で検証する必要がある。

## 5. 俺なら今回はFirebaseに一本化する

[[WIDGET:firebase-architecture]]

| 技術 | 推奨構成 |
|---|---|
| Framework | Next.js |
| Hosting | Firebase App Hosting |
| CDN | Cloud CDN |
| Compute | Cloud Run |
| CMS | Payload CMS |
| Database | Neon PostgreSQL |
| Storage | Firebase Storage |
| Secrets | Google Secret Manager |
| Monitoring | Cloud Logging |
| Repository | GitHub |
| Payment | Stripe（将来） |

DBはNeonのまま。Firestoreに変更する必要はない。

## 6. コスト面での注意点

2026年2月3日以降、Firebase Storageの利用にはBlaze（従量課金プラン）が必要になっている。Firebase App Hostingも同様にBlazeが必要。無料使用枠はあるけど、完全無料を保証するものではない。

そのため、Firebaseに統一するなら、以下も初期要件に入れたい。

- 予算アラート
- Cloud Runの最大インスタンス数の制限
- 公開・非公開ストレージの分離
- 画像・動画の圧縮と最適化
- ダウンロードAPIのレート制限
- NeonとCloud Runのリージョン最適化

特にデザインカタログは画像や動画が増えていくから、サーバー費用よりデータ転送料が問題になる可能性もある。

なお、予算アラートは課金を自動停止する仕組みではないので注意。

## 7. 最終確認

今回の用途なら、Netlifyが悪いわけではなく、**長期的なプロダクト運用とインフラ管理の一元化を重視して、Firebase App Hostingを選ぶ**のが俺のおすすめ。

Noe Shifticaは既存のNetlify環境のままで、FORM / ARCHIVE. はFirebase中心の構成にする。両方のインフラの運用経験を積めるメリットもあるしね。

ただ、今回は勝手に確定しないでおくでwww 😆

**Firebase App Hosting ＋ Firebase Storage ＋ Payload CMS ＋ Neon**

この構成で正式決定していい？

承認後のPhase 2.5では、実際のPayloadのデプロイ、Neon接続、ストレージへのアップロード、認証・ISRの動作検証を必須にする。現時点では公式資料に基づく比較までで、仕様書やリポジトリの変更は行っていないよ。
<!-- message:user -->
OK、じゃあファイヤベース一本化でデータベースはNeonで統一するわ。それ以外に何か質問ある？なければそのまま実装というか仕様書をもう一度全部見直して、変更点があれば改修修正しておいて
<!-- message:assistant -->
2026/11/30(Mon)/06:12

OK！😎✨

これでインフラの大枠は正式決定やね。

| 項目 | 確定した技術 |
|---|---|
| Hosting | Firebase App Hosting |
| Storage | Firebase Storage |
| Database | Neon PostgreSQL |
| CMS | Payload CMS |
| Framework | Next.js |
| Language | TypeScript |
| UI | shadcn/ui |
| Creative UI | React Bits |
| Motion | Motion Primitives |
| GenUI | PRISM / json-render |
| Version Control | GitHub |

今回は単にDBとCMSを追記するだけではなく、**趣味のデザインカタログから商用プロダクトへ成長させるという前提で、仕様書全体の整合性を見直す。**

以前のようにAIが書いた仮仕様が、そのまま確定事項として扱われないよう、承認済み・技術検証待ち・ユーザー確認待ちも明確に分けるね。

## 01 / 現時点で確認が必要なこと

インフラの選定については、もう質問なし。

ただし、実装に入る前に技術的な検証が必要な項目は残っている。これらは好みの問題ではなく、AI側で調査・検証すべきことやね。

| 検証項目 | 内容 |
|---|---|
| Payload CMS | Firebase App Hostingでの実動作 |
| 管理者認証 | TOTPによる2段階認証の実装方法 |
| Storage | GCSアダプターと直接アップロード |
| Neon | 接続プール・マイグレーション |
| GUI編集 | ai-brains共通UI部品との統合 |
| ISR | CMS更新時のキャッシュ無効化 |
| セキュリティ | 公開・非公開ファイルのアクセス制御 |
| コスト | 予算アラート・リソース上限 |

検証結果によって仕様の変更が必要になった場合だけ、改めて確認する。

## 02 / 仕様書の修正方針

最新のGitHub上の仕様書とai-brainsの引き継ぎを読み直した。

やはり、部分的な追記ではなく、以下のように関連ドキュメント全体を整合させる必要がある。

| ドキュメント | 修正内容 |
|---|---|
| Product Core | DB・CMSを必須要件化 |
| Art Direction | V1採用・承認済みデザインの維持 |
| Experience & Content | CMS管理・管理者GUI・永続化 |
| Architecture | Firebase・Payload・Neon構成 |
| Build Playbook | Phase 2.5の追加と受入条件 |
| Business & Rights | 作品・商品・購入権限のデータ設計 |
| Decisions | 確定事項と未確定事項の分離 |
| CLI Prompts | 新しいフェーズと確認ルール |
| START_HERE | 現在の工程から再開できる指示 |
| AGENTS / CLAUDE | ai-brainsへの参照入口 |

## 03 / 修正後の開発工程

[[WIDGET:revised-roadmap]]

Phase 2.5が今後のプロダクトを支える重要な工程になる。

## 04 / 今回の作業状況

GitHub上の最新の `main` とPhase 2の作業ブランチ、ai-brainsの決定・引き継ぎ・共通ルールを確認済み。

ただし、今回の仕様書改修とGitHubへの反映はまだ実行できていない。実際のFirebase環境作成やDB操作も行っていない。

[design-catalog リポジトリ](https://github.com/azmok/design-catalog)

前回のように、設計書を書いた時点で満足するのではなく、仕様の整合性と実装可能性まで確認する必要があるね。

**美しいWebsiteを作ることと、長期的に育てられるプロダクトを作ること。この両方を最初から要件にする。**

デザインの思想と方向性は一切変えず、その下にある技術基盤をしっかり固める方針でいこう。👍
