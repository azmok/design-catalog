# Noe Shiftica — Swiss Design in Motion

Status: **work in progress / design exploration** (2026-12-12 JST).

## Noe Shiftica 関連リンク

| リポジトリ | ディレクトリ | 役割 |
| --- | --- | --- |
| [design-catalog ↗](https://github.com/azmok/design-catalog) | [`projects/noe-shiftica-redesign/`](https://github.com/azmok/design-catalog/tree/main/projects/noe-shiftica-redesign) | デザイン設計・実験 |
| [ai-brains ↗](https://github.com/azmok/ai-brains) | [`projects/noe-shiftica/handoff/`](https://github.com/azmok/ai-brains/tree/main/projects/noe-shiftica/handoff) | 実装指示・共同作業（要アクセス権） |
| [noe-shiftica ↗](https://github.com/azmok/noe-shiftica) | [`docs/renewal/`](https://github.com/azmok/noe-shiftica/tree/main/docs/renewal) | リニューアル資料 |
| [noe-shiftica ↗](https://github.com/azmok/noe-shiftica) | [`src/plugins/`](https://github.com/azmok/noe-shiftica/tree/main/src/plugins) | 実装コード |

[行送りとグリッドの復習](https://github.com/azmok/noe-shiftica/blob/main/docs/renewal/typography/gpt-type-lab.html) · [書体の比較条件](https://github.com/azmok/design-catalog/blob/main/projects/noe-shiftica-redesign/specs/README.md#typography)

Noe Shiftica の LP とブログ一覧を Swiss Editorial × Computational Design × Scrollytelling で再設計するための共同作業拠点。Gやん・クラやん・あずまが継続更新する。公開サイトへの実装はまだ承認・実施していない。

## 入口
- [Journal アートディレクション画像ギャラリー（63枚・11系統）](https://github.com/azmok/ai-brains/blob/main/projects/noe-shiftica/design-map/art-direction-gallery/index.html) — 閲覧用画像とHTMLを分離。原本はDrive、ギャラリーはprivate ai-brainsに一元保存（要アクセス権）。Working Copyでai-brainsをPullし、Textasticで `projects/noe-shiftica/design-map/art-direction-gallery/index.html` を開く。[保存・更新手順](https://github.com/azmok/ai-brains/blob/main/projects/noe-shiftica/design-map/art-direction-gallery/README.md)。
- [決定事項](handoff/decisions.md)
- [次の作業](handoff/tasks.md)
- [2026-12-12 会話アーカイブ（暫定HTML）](handoff/conversations/2026-12-12/index.html)
- [Modular Wave 動作デモ](prototypes/modular-wave/index.html)

## 関係するライブラリ
- [FORM / MOTION Library](../../design-systems/visual-design/form-motion-library/README.md)（Gやん・動きの部品の仕様）
- [Favorite Forms](../../design-systems/visual-design/favorite-forms/README.md) と [Form Kit](../../plugins/form-kit/README.md)（クラやん・あずまの好きな抽象図形の部品18種。`glass-tiles`・`extruded` の動き `wave` は、Hero の Modular Wave と同じ Codrops の記事の式を 2D にしたもの）

## 保存方針
会話の正式アーカイブは `handoff/conversations/YYYY-MM-DD-<topic>.zip`。2026-12-12 分は [`2026-12-12-swiss-design-in-motion.zip`](handoff/conversations/2026-12-12-swiss-design-in-motion.zip)（あずまがリポジトリの一番上に上げたものを、クラやんが 2026-12-12 にここへ移した。添付画像3枚を含む）。閲覧用の HTML は回答を一部要約・図解を再構成したもの。添付画像3枚は ZIP から `handoff/conversations/2026-12-12/assets/` に出して、HTML から見えるようにした。

再利用可能になった汎用モーションは、プロジェクト固有の試作から分離し、既存カタログの分類・仕様に従って昇格する。既存 apps / plugins / data は今回変更しない。
