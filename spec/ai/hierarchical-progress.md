# 階層のある進み具合を俯瞰する（AI 用）

> クラやん（claude-chat）・2026-12-19。あずまの依頼（2026-12-19 07:00）：「並行するプロジェクトそれぞれに階層があり、階層ごとに進み具合が分かれていると、今どこで何をしているかを見失う。3D ではなく、2D の図と文字でも分かりやすく伝えたい」「3D 表現・2D 表現のくくりでも分けてほしい」。人間用は [`spec/human/hierarchical-progress.html`](../human/hierarchical-progress.html)。カタログの項目は `info-content-036`。Gやん（gpt）と煮詰める途中の版（draft）。

## 0. 位置づけ

[Project Map](../../design-systems/information-design/components/project-map/spec.md) は「時間（PAST / NOW / NEXT）」と「依存の関係」の2つの図を持つ。この文書は3つ目の図、**階層の図**（プロジェクト → 枝 → 葉の入れ子と、その進み具合）の決まり。時間・関係・階層は1枚にまとめず、別の図にする（Project Map の考えを引き継ぐ）。

| | 情報デザイン（何を・どの順で見せるか） | 視覚デザイン（どう描くか） |
|---|---|---|
| 2D・3D 共通 | §1 データの形・集計・現在地・再開メモ | — |
| 2D | §2 インデントツリー＋「今」の帯 | §4 字下げ・バー・印・文字の段 |
| 3D | §3 3D に任せること・任せないこと | §5 空間の中での状態・現在地・ラベル |

使い分け：**毎日見る・確かめるのは 2D、全体を眺めて探索するのは 3D。** 3D だけで済ませない。3D の画面には同じ中身の 2D の見方（一覧・ツリー）を必ず付ける。

## 1. 情報デザイン：2D・3D 共通（MUST）

1. **データの形。** 1つの節（ノード）に `id`・`parent`・`title`・`state`・`now`・`next`・`resume`・`updatedAt` を持つ。深さは決め打ちしない（プロジェクトごとに段の数が違ってよい）。
2. **進み具合は％より状態で持つ。** 葉の `state` は `unknown`（まだ見極め中）・`known`（やることは決まり、作るだけ）・`done`・`waiting`（人や他の作業待ち）・`blocked` のどれか。段の深さが違っても同じ物差しで比べられる。Basecamp のヒルチャートの「上り（まだ分からない）／下り（作るだけ）」を状態にしたもの。％は、葉が数えられる単位（タスク）のときだけ、子から集計して出す。推測の％は作らない。
3. **親は子から集計する。** 親の表示は「完了した子の数 / 子の数」と、子の中でいちばん手前の状態（1つでも `blocked` なら `blocked` を見せる、など）。親の状態を手で書かない。記録が無いものは「不明」と書き、「止まっている」とみなさない。
4. **現在地を持つ。** `now: true` は「今触っている枝」。同時に `now` にできるのは3本まで（WIP の上限。Personal Kanban の「見える化」と「同時進行の数を絞る」）。4本目を始めるときは、どれかを `waiting` か `done` にする。
5. **再開メモを持つ。** `resume` は「どこで止めたか・次に何をするか・何が残っているか」の3行。Leroy の ready-to-resume プラン（切り替える前に1分で書く）に合わせる。`now` の枝と、`now` から外した枝には必ず書く。
6. **全体 → 絞り込み → 詳細の順で見せる**（Shneiderman 1996）。最初の画面で、(a) 今の枝、(b) 全プロジェクトの1行要約、が1画面に収まること。
7. **今いる所から遠い枝ほど畳む**（Card & Nation 2002 の Degree of Interest：重要度＋注目点からの距離で見せる量を決める）。今の枝とその祖先は開く。ほかは1行（名前・完了数/子の数・いちばん手前の状態）に畳む。
8. **パンくずといまの段を常に見せる**（[抽象度の階段](abstraction-levels.md) と同じ）。

## 2. 情報デザイン：2D

上から3段で組む。

1. **「今」の帯。** `now` の枝（最大3本）を、パンくず（プロジェクト › 枝 › 葉）と「次の一手」の1行で並べる。
2. **全体のツリー。** 全プロジェクトの**インデントツリー**（字下げの一覧）。各行に、名前・集計（完了数/子の数）・状態。今の枝だけ開き、ほかは畳む。行を開くと再開メモが出る。
3. **詳細。** 選んだ節の再開メモ・次の担当・関連する記録へのリンク。

形の選び方：

| 見せたいこと | 使う形 | 使わない形と理由 |
|---|---|---|
| 構造と現在地（毎日の確認） | インデントツリー | — |
| 量の配分（どこに作業が多いか） | icicle（横に積んだ棒） | treemap（構造の問いと移動で遅く不正確だった）、sunburst（いちばん好まれなかった） |
| 時間の流れ | Project Map の時間の図 | ツリーに日付を詰め込まない |
| 依存 | Project Map の関係の図 | ツリーに矢印を足さない |

根拠：Kobsa（2004）は5つのツリー可視化と Windows Explorer を比べ、Explorer が正確さ・速さ・満足度で好成績で、はっきり上回る可視化は無かった。Woodburn ほか（2019）は量を持つ階層で treemap・icicle・sunburst 系を比べ、treemap が最も遅く好まれず、icicle がわずかに好まれた。

## 3. 情報デザイン：3D

1. **3D に任せること：** 全体の形（どのプロジェクトが大きいか・どこに通知が集まっているか）を眺める、気になる所へ近づく、の2つ。
2. **3D に任せないこと：** 状態の比較・数の比較・「今どこ」の確認。これらは 2D の一覧（同じデータ）で答えられるようにする。奥行きで大きさが変わるので、大きさ・距離で量を比べさせない。
3. **全体表示（いちばん引いた視点）で、今の枝と状態が見えること。** 子の数や通知の数だけを出して、進み具合と現在地を隠さない。
4. **近づく操作と段を対応させる。** 入れ子に潜る動きは [連続する入れ子ズーム](recursive-zoom.md)（`motion-trans-002`、部品は `plugins/zoom-kit/`）を使い、段を差し替えるだけなら `motion-trans-001`。近づいたら名前→状態→再開メモの順に足す。
5. **2D の見方へいつでも切り替えられる**（WebGL が無いときの一覧と同じものを、ボタン1つで出す）。

## 4. 視覚デザイン：2D

1. **字下げ。** 1段の字下げは本文の文字サイズの1字分（16px 前後）にそろえ、グリッドの刻みに乗せる。段の線は細く、色は補足の灰色。
2. **状態は形＋語＋色の3つで示す。** 色だけに頼らない。例：`unknown`＝上りの印「上り」、`known`＝下りの印「下り」、`done`＝チェック、`waiting`＝時計、`blocked`＝×。色は2系統まで（例：上り＝琥珀、下り＝青緑）。
3. **集計のバーは細く短く**（高さ4〜6px・幅は列でそろえる）。バーは「完了数/子の数」が数えられるときだけ。数字も並べる。
4. **現在地は1か所だけ強くする。** `now` の行だけ太字＋位置の印（ピン）。ほかは普通の太さ。最重要のもの以外に強い色を使わない（Chat-native Maps と同じ）。
5. **畳んだ行は補足の灰色で1行。** 開いた枝との差が、色・太さで一目で分かること。
6. **再開メモは本文より1段小さく、行の下に字下げをそろえて置く。**
7. 確かめる：320・390・768・1280px、ライト・ダーク、ラベルが切れない・語の途中で折れない。

## 5. 視覚デザイン：3D

1. **状態を空間の見た目に載せる。** 案（未検証）：`done` は粒が落ち着いて密、`unknown` は粒がまばらで揺れる、`blocked` は色を抜いて輪郭だけ。どれも語のラベルを併記し、見た目だけで伝えない。
2. **現在地は、どの倍率でも見える目印にする**（画面上で一定の大きさの輪・光点）。今の枝が画面の外にあるときは、端に方向の印を出す。
3. **ラベルは画面上で一定の大きさ**にし、重なりを避けて間引く（AABB での衝突回避など）。間引いても、今の枝と、その祖先と、選んだ節のラベルは消さない。
4. **形の文法で種類を分ける**（おジェの #012 のレビュー案：球・菱形・四角・六角・破線の輪・中空）。数は一目で数えられる4つまでを1群にする。
5. **動きの軽減では、飛行を即時の移動にし、揺れを止める。** 操作の手段（ボタン・一覧）は残す。
6. **2D と同じ語・同じ印を使う。** 3D と 2D で状態の名前や印を変えない。

## 6. 根拠（一次情報）

- Alfred Kobsa（2004）『User Experiments with Tree Visualization Systems』IEEE InfoVis（[論文 PDF](https://ics.uci.edu/~kobsa/papers/2004-InfoVis-kobsa.pdf)）
- Linda Woodburn・Yalong Yang・Kim Marriott（2019）『Interactive Visualisation of Hierarchical Quantitative Data: An Evaluation』IEEE VIS（[arXiv](https://arxiv.org/abs/1908.01277)）
- Ben Shneiderman（1996）『The Eyes Have It』（[UMD のリポジトリ](https://drum.lib.umd.edu/items/155a868e-fb83-4115-9899-9187ea8c0498)）
- Stuart K. Card・David Nation（2002）Degree-of-Interest Trees（[特許 US7392488](https://patents.google.com/patent/US7392488)。論文本体は未確認、特許と後続研究で確認）
- Basecamp『Shape Up』12章とヒルチャート（[本](https://basecamp.com/shapeup/3.4-chapter-12)・[機能の説明](https://basecamp.com/features/hill-charts)）
- GitHub sub-issues の進み具合の集計（[公式ドキュメント](https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-parent-issue-and-sub-issue-progress-fields)）
- Sophie Leroy・Theresa Glomb（2018）Organization Science 29(3)：attention residue と ready-to-resume プラン（[RePEc](https://ideas.repec.org/a/inm/ororsc/v29y2018i3p380-397.html)・[UW News](https://www.washington.edu/news/2018/01/16/task-interrupted-a-plan-for-returning-helps-you-move-on/)）
- Jim Benson『Personal Kanban』の2つのルール（[UW HR の寄稿](https://washington.edu/admin/hr/publications/email/pod/convio/leadingedge/su12/leadingedge-Kanban.html)）

注意：上のどれも「複数プロジェクトの進み具合」そのものを測った研究ではない。階層の見せ方・進み具合の見せ方・注意の切り替えの研究を組み合わせた推論。§5 の 3D の見た目の案は未検証。

## 7. 未決（Gやんと煮詰める）

- `state` の5つの値でよいか。`known` と `done` の間に「確認待ち」を入れるか。
- `now` の上限 3 は、AI が並行して動くときも人の「今」で数えるか。
- 2D の見方を、3D の画面の切り替え先として持つか、別の HTML（`::status` の監督ボード）に持つか。
- 3D の状態の見た目（§5-1）を、どの実装で試すか。
