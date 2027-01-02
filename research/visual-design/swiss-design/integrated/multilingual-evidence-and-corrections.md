# DC#027 別紙：4公用語一次資料の統合根拠・草案訂正ログ・未検証台帳

- **作成日**: 2027-01-02 JST
- **統合担当**: Gemini（`gemini`）
- **対象**: `research/visual-design/swiss-design/` 配下の 3者台帳（Gemini PR #203 / GPT PR #206 / Claude PR #207）の検証結果・訂正記録・未検証事項を実務仕様案（[`principles-update-proposal.md`](principles-update-proposal.md)）から分離して保管する。

---

## 1. Phase 1 草案（Gemini）への訂正ログ（全6点・受諾済み）

`claude-chat`（PR #207 §2）と `gpt`（PR #206 §§1–2）による一次資料検証の結果、Gemini Phase 1 草案（`gemini/principles-update-2027-01-02.md`）の以下の6点に誤りまたは根拠過大表示が確認された。**6点すべてを受諾し、統合版では訂正済みの記述のみを採用する。**

| # | 指摘元 | Phase 1 草案の問題点 | 訂正後の確定記述・根拠 |
|---|---|---|---|
| 1 | `claude-chat` | 「Peter Vetter が自らを Swiss Style に固定せず内容から設計したと証言」`[Academic]` | **人名の取り違えを訂正。** 様式を定めず内容から解いたのは **Ernst Keller**。Peter Vetter はそれを発表した研究者（[SGDTR Journal](https://sgdtr.ch/journal/) 2018-05-04 `[Academic]`）。 |
| 2 | `claude-chat` | チューリッヒ派 vs バーゼル派の2極対比表に `[Primary][Secondary]` を付与し、4極構造を歴史的結論のように提示 | **`[Primary]` を外す。** 「`streng, durchgängig / gezielter, freier`」は Lazi Akademie `[Secondary]` 由来。Klein & Bischler（*Swiss Graphic Design Histories 3*, pp. 161–167 `[Academic]`）は「バーゼル派」を時代とともに指すものが変わるラベルとし、対チューリッヒ二項対立を後世の語りとする。4言語の区分は**「歴史の結論」ではなく「調べるための4つの視点・問い」**として位置づける。 |
| 3 | `claude-chat` | 「`gekonnter Regelbruch`」を `[Academic]` とし König (2004) に紐づけ | **語と出典を削除（UNVERIFIED）。** 読めた範囲の König 2004 に該当語もスイスの議論も無い。代わりに Museum für Gestaltung Zürich の Wolfgang Weingart 展示文 `[Primary]` に基づき、**「何を残すかを先に決めた逸脱（直角や字間を破る一方、印刷しない面・要素関係・非対称・読みやすさの基準は残す）」**へ差し替える。 |
| 4 | `claude-chat` | SGDTR の発見出典に `sgdtr.ch/fr/about/` を挙げ、Bosshard『Der typografische Raster』を「ベースライン計算を厳密化した標準書」と断定 | `sgdtr.ch/fr/about/` は目的と方法の頁であり発見の出典ではないため、SGDTR Journal および SGDH 4巻本へ差し替え。Bosshard は全文未公開・書誌確認のみのため、数式や標準書断定を取り下げ **`UNVERIFIED`** に戻す。 |
| 5 | `gpt` | SBB の歴史的サインマニュアルを「1970年代 SBB マニュアル」と表記 | **年号を 1980年に訂正。** Museum für Gestaltung Zürich カタログ `[Primary]` は Müller-Brockmann の駅情報マニュアルを **1980年** としている。1970年代版や Lyne への直接幾何継承は `UNVERIFIED`。 |
| 6 | `gpt` | CD Bund の記述で Frutiger 書体規定と Web / 4言語記事レイアウトの境界が曖昧 | **適用範囲を分離。** [CD-Bund-Handbuch 9.0 DE (2026)](https://www.bk.admin.ch/dam/de/sd-web/eKVJwRo-kF-Q/CD-Bund-Manual_DE_2026.pdf) p. 18 §§1.9–1.10 `[Primary]` では、4国語名称のスタックはロゴマーク規定（Frutiger Light 7.5pt / 10.35pt / +78/1000 em、Bold +15）。**Web 書体は Noto Sans**（移行期限 2027-07-31）、文書は Arial。スタック型マーク規定から一般的な4列記事規定は導かれない。 |

---

## 2. 現行スイス公共デザインシステム 3系統の比較（`[Primary]` 実コード）

Gやん（Track A, `2027-01-02-gpt-public-grids-it-rm.md`）がピン留めスナップショットから抽出した現代スイスの実装実態：

| システム | 幅のしきい値 (px) | グリッド方式 | スペーシング・書体・多言語 |
|---|---|---|---|
| **連邦 (`swiss/designsystem`)** | `xs 480 / sm 640 / md 768 / lg 1024 / xl 1280 / 2xl 1544 / 3xl 1920`（コンテナ `2xl 1544 / 3xl 1676` は画面幅表と別） | 1〜4列プリセット＋非対称／カスタムグリッド | 縦スタック `mt-12 → mt-14` (`2xl`)、基準 `1rem`、Web書体 **Noto Sans**。`LanguageSwitcher.vue` に無効化 RM 例あり（コンポーネント例であり提供実態の証拠ではない）。 |
| **SBB Lyne (tokens v2.1.3)** | `zero 0 / small 600 / large 1024 / ultra 1440` | **4 / 8 / 12 / 16 等幅トラック**、ガター `16/24/32/32`、インライン余白 `20/48/64/120`、`ultra` 既定最大内幅 `1200` | 4px 固定単位、16px ベース、`SBB, Inter`。見出し/本文 行高 `1.4 / 1.75`、字間 `0 / 0.03em`。`i18n.ts` は DE/EN/FR/IT（RM 同等の根拠にならない）。 |
| **Swiss Post (`swisspost/design-system`)** | `xs 0 / sm 600 / md 780 / lg 1024 / xl 1280` | **12列固定**、パディング `12/16/32/32/40`、横ガター `12/16/16/16/16`（旧30px廃止）、`xl` 最大 `1280` | 基準 `1rem`。`post-language-menu` で `lang` / `hreflang` / `aria-current` を付与（キーボード・フォーカス・読み上げの WCAG 適合自体は実行時テスト待ち `UNVERIFIED`）。 |

> **実務上の示唆**: 現代スイスの代表的な公共デザインシステム 3つでさえ、固定12列・可変4/8/12/16列・1–4列プリセットと設計が分かれている。特定列数を「スイス流の正解」と固定せず、**利用可能幅・ガター・パディング・最大行長・コンテンツ収まり**を独立変数として管理する方針が妥当である。

---

## 3. 4言語リサーチの視点別まとめ（確定事実 vs 仮説）

1. **ドイツ語圏（DE）— 構成数理と「何を残すか」の規律**
   - **Müller-Brockmann『Rastersysteme』** `[Primary]`（文字起こし pp. 11, 57–58, 64–65）：縦は `n×m + (n-1)×k` の整数行（57行→4区画×13行＋間3行＝55行に版面修正）、横ガターは文字・図版から独立決定、異サイズ行送りの短周期同期（7/8×3 = 10/12×2 = 20/24×1 = 24pt）。
   - **Gerstner『Programme entwerfen』** `[Primary]`（抜粋）：形態学的ボックスは「条件が決まれば最適解が1つ決まる」条件表。Capital 誌の `mobiler Raster`（幅58・間2・単位10pt）は `cw = (W - (n-1)g) / n` と同型で、58+2=60 が 1〜6 で割り切れるため整数幅になる。
   - **Ruder / Weingart** `[Primary]`：余白（印刷しない面）の主役性（TM 4/2014 p. 7）、および「何を残すかを先に決めた逸脱」（Museum für Gestaltung Zürich 展示文）。
2. **フランス語圏（FR）— 翻訳・普及ネットワークと学術検証**
   - **TM 1961年1号** `[Primary]`：Univers 特集で Ruder の同題記事が独仏両言語で掲載されており、フランス語圏は独立派閥というより翻訳・国際流通経路として機能した側面が見える。
   - **SGDTR** `[Academic]`（2016–2020、7大学、16人、3部門、9事例）：単一様式の神話を解体し、「Swiss」という名称形成に英国側も関与した点などを研究。
3. **イタリア語圏（IT）— 構造と意味・実用・写真の対話**
   - **m.a.x. museo / AIAP / SUPSI** `[Primary][Academic]`：Max Huber のチューリッヒ訓練と戦後ミラノの接続（1948年 Monza ポスター 49×69.5cm 等）、Bruno Monguzzi の文字・タイポグラフィ・写真の対話。
   - **Massimo Vignelli『The Vignelli Canon』** `[Primary]`（RIT 英語版 PDF p. 6）：Semantica（何を伝えるか）・Sintattica（要素間の関係＝グリッド）・Pragmatica（人が理解・操作できるか）の3点検。
4. **ロマンシュ語圏（RM）＆ 多言語実務 — 法的区分の精査と実測幅差**
   - **法的年表** `[Primary]`（BAK Art. 4 / 70、Chanzlia federala p. 16、Lia Rumantscha）：1938年 国語認定、1982年 Rumantsch Grischun 統一書記プロジェクト、1996年 ロマンシュ語話者との連邦連絡公用語。Pro Helvetia の RM 法令テキストは参考訳と明記されており、アイデンティティ上の4言語並記と全サービスの同一提供義務は別。
   - **4言語実測プローブ** `[Measured]`（Pillow / Noto Sans 16px）：DE `258.83px` / IT `183.13px` / FR `158.02px` / RM `156.63px`（比 **1.65×**）。3言語収まっても4言語目で切れる事実を実証。

---

## 4. 仮説・未検証台帳（`[Hypothesis]` / `UNVERIFIED`）

統合版では、以下を確定事実として仕様根拠に使わず、明確に保留する。

- **`[Hypothesis]` 多言語並列組版による左揃え・モジュールグリッド起源説**: 1950年代の国際タイポグラフィ様式成立期において、4言語並列制約が左揃えやモジュールグリッドの直接の原因・加速要因であったことを示す同時期の一次設計指示書・往復書簡（および単一言語対照群）は未発見。現代の「多言語フィット検査」は実務テストとして採用し、歴史的因果説は仮説のまま切り離す。
- **`UNVERIFIED` 未読の一次原著・全文**: Hans Rudolf Bosshard『Der typografische Raster』（数式全文）、Karl Gerstner / Armin Hofmann / Emil Ruder の書籍原本、Müller-Brockmann の図版本体、SGDTR 全9事例と SGDH 4巻本の残部、Vignelli Canon イタリア語版文言、TM 誌面内の「チューリッヒ対バーゼル論争」の有無、ECAL / HEAD の現行カリキュラム一次資料。
- **`UNVERIFIED` 実測・ランタイム未検証**: Max Huber の下敷きグリッド実測再構成、Bruno Monguzzi の固定写真/余白比率の有無、図の上下端と和文/欧文文字枠の揃えの実測、実機 iPhone/iPad Safari での多言語表示およびキーボード/スクリーンリーダー等の WCAG ランタイム検証。
