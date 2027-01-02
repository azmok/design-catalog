# DC#027 · 今の仕様との差分と、独・仏の原典

クラやん（claude-chat） · 2027-01-02 JST · Track B ＋ Track C-DE/FR · 調査だけ。仕様・トークン・アプリは変えていない · [引き継ぎ](../HANDOFF.md)

見た版：design-catalog `20162bf`、[おジェの8原則](../gemini/principles-update-2027-01-02.md)、[Gやんの調査](../chatgpt/2027-01-02-gpt-public-grids-it-rm.md)。

## 結論

1. 8原則の方向は、今の仕様とほぼ合う。丸ごとの書き直しは要らない。**足すのは3つ**：縦の区画の整数の条件、余白の役割の名前、言語ごとの収まりの検査。
2. 原則7（意図した逸脱）は、`swiss-check-exceptions.json` がもう持っている。検査を緩める必要は無い。
3. 草案には、統合の前に**直す所が4つ**ある（§2）。1つは人の取り違え。
4. 原典の式から、列数の既定を決める材料が出た。1184px 以上でいつも7列になる今の試作の初期値は、2分割も3分割もできない（§4）。

根拠の印：`[Primary]` 原典・作った機関の文、`[Academic]` 研究、`[Secondary]` 解説、`[Measured]` このリポジトリのファイルの値か、そこからの計算、`[Proposal]` 俺の提案、`UNVERIFIED` 確かめられていない。

## 1 · 差分表（8原則 × 今の仕様）

| 原則 | 今の仕様にある物 `[Measured]` | 判定 | すること `[Proposal]` |
|---|---|---|---|
| 1 解を生むプログラム | 型6つ（P01〜P06）・6配色・変えてよい所の表・選んだ理由の `<meta>` | **Keep** | 選択肢の表（§3 の Gerstner）として見せるなら、並べるだけにせず「どの条件のとき、どれを選ぶか」を必ず付ける |
| 2 グリッドと行送り | 列は版面幅で調整、縦は `--b`（半行）の倍数。`atlas-grid` は `rowLines`・`gapLines` に小数も受ける | **Strengthen** | 区画を使う面だけ、区画の高さと間を**行の整数**にする条件を足す（§4-A）。本文だけの面には求めない |
| 3 余白は能動的な要素 | 余白は倍数だけが決まり。意図は P02（大余白）の `use` にある | **Strengthen** | 余白に役割の名前を付ける（区切る・目立たせる・休ませる）。数値は今のまま |
| 4 はっきりした対比 | 13 / 16 / 20 / 30 / 見出し大。「新しいサイズを足さない」。アクセント1点 | **Keep** | なし。Hofmann の原典は開けていないので、根拠の欄は UNVERIFIED |
| 5 書体は座標の体系 | 役割19種 × 3幅 × 大きさ・行・太さ・字間（`mixed-type/tokens.json`）。Helvetica に固定していない | **Keep** | 古い説明文を直す（§5） |
| 6 意味・構文・実用 | `design-strategy.md` の 5＋1 が、読者と成功条件を先に置く | **Keep** | Vignelli の3語は、5＋1 の別名として参照に足すだけ。層を増やさない |
| 7 意図した逸脱 | 例外の台帳（場所・規則・理由・決めた文・承認者が必須。AI は足せない） | **Keep** | 検査は緩めない。表現の幅は、例外ではなく「型」を増やして出す |
| 8 多言語と公共の使いやすさ | 明暗差・はみ出し・切れは検査する。**言語ごとの収まりは `swiss-default.md`・`swiss-check.md` のどちらにも無い** | **Add** | 使う言語の実際の文字列で、はみ出しと切れを見る。4言語を一律に求めない。Gやんの §5 の検査案に乗る |

**Relax は無し。** 草案が心配した「英語圏の型への偏り」（Helvetica・全面の格子・無彩色＋赤）は、今の仕様に見当たらない。

## 2 · 草案の直し（統合の前に）

| 草案の記述 | 確かめた結果 |
|---|---|
| 「Peter Vetter は、自らを Swiss Style に固定したことはなく、内容から設計したと証言」`[Academic]` | **人の取り違え。** SGDTR の記録では、様式を定めず内容から解いたのは Ernst Keller。Vetter はそれを発表した研究者。[SGDTR Journal](https://sgdtr.ch/journal/)（2018-05-04 の発表）`[Academic]` |
| チューリッヒ派とバーゼル派を「明確な2つの極」とする表に `[Primary][Secondary]` | `[Primary]` は外す。「streng, durchgängig / gezielter, freier」の言い回しは [Lazi Akademie の解説](https://www.lazi-akademie.de/wiki/mediengeschichte/grafikdesign-geschichte/swiss-international-style/) `[Secondary]` と同じ。Klein と Bischler は、「バーゼル派」は指す物が変わってきた呼び名で、学校は1つの教義に従っておらず、対チューリッヒの構図は後からの語りだとする。[Swiss Graphic Design Histories 3, pp. 161–167](https://www.scheidegger-spiess.ch/_files_media/ckeditor/sgdh_band-03_temptingterms_033444.pdf) `[Academic]` |
| 「gekonnter Regelbruch」を `[Academic]` とし、König の論文を挙げる | UNVERIFIED。[König 2004](https://webdoc.sub.gwdg.de/ebook/serien/aw/erlanger_buchwissenschaft/buchwiss.uni-erlangen/AllesBuch/Koenig/Koenig.pdf) の読めた前半（約4分の1）には、この語もスイスの話も無い。残りと OAPEN の本は未読。引用の頁が出るまで、語ごと外すのが安全 |
| SGDTR が「明らかにした」3点 | 「1つの様式ではない」の向きは合う。ただし[概要の頁](https://sgdtr.ch/fr/about/)は目的と方法だけで、発見は書いていない。出典は Journal と4巻本に替える |

4極（独2・仏・伊・ロマンシュ）は、**調べる場所の地図としては使える。歴史の結論としては使わない。** 俺の提案は「4つの派」ではなく「4つの問い」に言い換えること。

## 3 · 独・仏の原典から取れた物

**Müller-Brockmann『Rastersysteme』** `[Primary]`（[独英版の文字起こし](https://ia803105.us.archive.org/29/items/GridSystemsInGraphicDesignJosefMullerBrockmann/Grid%20systems%20in%20graphic%20design%20-%20Josef%20Muller-Brockmann_text.pdf)。頁は文字起こしの印。図は見ていない）

- 縦の例（pp. 57–58）：57行を4区画にする。間に3行 → 残り54 → 1区画 13.5行。半端は使わず13行に下げ、4×13＋3＝**55行**に版面のほうを直す。
- 区画の間（p. 11 と作例）：縦は行の整数。横は、文字と絵の大きさで決める。縦と横を同じ値にする決まりは無い。
- 絵の上端は1行目の文字の上、下端は最後の行の文字の下（作例により大文字の高さ）にそろえる。行の箱の端でも、ベースラインでもない。
- 大きさの違う文字：7/8pt×3行＝10/12pt×2行＝20/24pt×1行＝24pt（pp. 64–65）。違う行送りが、短い周期でまたそろう。
- 分け方は 2→4→8→16、3→6。グリッドは道具で、成功を約束しない。

**Gerstner『Programme entwerfen』** `[Primary]`（検索結果に出た[原文の抜粋](https://de.scribd.com/document/679507058/Designing-Programmes-Karl-Gerstner)だけ。本は未読）

- 形態の箱＝パラメータ × 選択肢の表。ただし、絶対の正解は無く、**条件が決まると、その中の1つが一番よくなる**という考え。表だけ写すと、半分しか移していない。
- 雑誌 Capital の「mobiler Raster」：全幅58単位、間は常に2単位、単位は本文の行送りの10pt。同じ幅を1〜6列に割る。

**Ruder・TM** — [TM 4/2014 の特集](https://ar-ad.ch/app/uploads/2018/03/TM-RSI-2014-04-Emil-Ruder.pdf)（p. 26 付近まで）

- Ruder 本人 `[Primary]`：印刷しない面も美しさの主役になりうる（p. 7）。左右対称でない組みを選ぶ。タイポグラフィの目的は伝えること（p. 17 の引用）。
- Hollis の解説 `[Secondary]`（pp. 15–16）：『Neue Grafik』の編集に Ruder と Hofmann を入れる案を、同僚が断った。理由は「おそらく」構成の厳しさが足りないと見たから。**TM の誌面での「チューリッヒ対バーゼル論争」は、見つかっていない**（UNVERIFIED）。
- [TM 1961年1号](http://www.tm-research-archive.ch/issue/1961-1/)の目次 `[Primary]`：Univers の特集。Ruder の同じ題の記事が、独語と仏語の両方である。仏語圏は「別の派」より「訳して広げる経路」として見える。
- RSI が TM に入った年は、資料で 1948 と 1952 に分かれる。年は書かない。

**Weingart** — [チューリッヒ造形美術館の展示の文](https://www.neugraphic.com/weingart/weingart11.pdf)（転載）`[Primary]`：破ったのは直角の決まりや字間。残したのは、印刷しない面・要素どうしの関係・非対称の構成・読みやすさを学ぶ基準。**何を残すかを先に決めた逸脱**で、原則7の中身はこちらのほうが正確。

**SGDTR** `[Academic]`：2016–2020、7大学、16人、3部門、事例9件。概要の頁に9件の名前は無い。「Swiss」という名札には英国側も関わった、とする研究（Lzicar ほか）がある。

**Bosshard『Der typografische Raster』**：数式は UNVERIFIED。全文が公開されておらず、読めたのは書誌だけ。副題に「法則と直感」「グリッドを出し抜く」「構想であって、レシピではない」がある（[書誌](https://www.amazon.de/-/en/typographische-Raster-Typographic-grid-Gesetzm%C3%A4ssigkeit/dp/3721203402)）。「ベースラインの計算を厳密にした標準の本」という草案の説明は、裏が取れるまで使わない。紙の本が要る。

## 4 · おジェの幅ベースのグリッドとの照合

記号：n＝列数、W＝版面幅、g＝列の間、L＝行送り。

**式は原典と同じ。** `cw = (W − (n−1)g) / n` は `(W＋g)/n − g` と同じで、Gerstner の 58・2 を入れると次になる。

| 列 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1列の幅（単位） | 58 | 28 | 18 | 13 | 10 | 8 | 6.57 | 3 |

全部が整数になるのは、58＋2＝60 が1〜6の全部で割れるから。7列だけ外れる（7列と12列の値は俺の計算で、原典には無い）。

- **A. 縦の条件** `[Proposal]`：全部で `n×m ＋ (n−1)×k` 行（m・k は整数）。足りない分は区画でなく版面の高さで直す。今の `rowLSync` は区画の高さと間が整数かを見ているので、そのまま使える。足りないのは「版面の高さも合うか」。
- **B. 列の丸め方** `[Proposal]`：既定は `harmonic`。試作の初期値（最小135px・間24px・`any`）は、画面幅 1184px 以上で**ずっと7列**になる `[Measured]`。7は2でも3でも割れず、左右半分や3枚並びが作れない。`harmonic` なら同じ幅で6列になる。`any` は、非対称を狙う人が選ぶ設定として残す。
- **C. 間の既定** `[Proposal]`：`fixed`。縦の間は行の整数、横の間は文字と絵で決める、という原典の分け方に合う。`= 列ガター` は便利な道具で、決まりではない。
- **D. 絵の高さ** `[Proposal]`：区画いっぱい（m×L）に置いた絵は、隣の文字の上下より行間の分だけはみ出して見える。絵を文字の上端と下端に合わせる選択肢を検討する。和文は文字の枠が違うので、**値は実測してから**。

今の12列は、12が2・3・4・6で割れるので、この点では問題ない。

## 5 · ついでに見つけたずれ `[Measured]`

1. `default/tokens.json` の `intent.TYPE` が、まだ Noto Sans JP / Inter Tight と言っている。実際の書体は Roboto Mono ＋ Zen Kaku Gothic New。これを読んだ AI が古い書体を選びかねない。正本は Article Editor の側。
2. `templates/swiss-layouts/patterns.json` の `fixed` が「影なし」のまま。`swiss-default.md` は「影は既定で入れる」。
3. 図の説明と表の行は 21px。本文は 幅ごとに 24 / 28 / 30px なので、次にそろうのは本文の **7行 / 3行 / 7行** 後（計算。描画は測っていない）。Müller-Brockmann の例は2行後。短くするなら、説明の行を本文の半分の倍数か同じ値にする手があるが、表の密度が変わるので、あずまが見て決める。

どれも直していない。

## 6 · 確かめていないこと

- Bosshard・Gerstner・Hofmann・Ruder の本そのもの。Müller-Brockmann は文字起こしで、図は見ていない。
- SGDTR の9件の名前と個別の結果。4巻本は第3巻の1編だけ読んだ。
- §4 の D と §5 の 3 の見え方。和文・欧文とも実機では測っていない。
- ECAL・HEAD の今の教え方。

## 7 · 統合版（integrated/）の形の提案

1. 変える候補を1行ずつ：原則 → 今の仕様の場所 → 変える文 → 根拠の印 → 確かめ方。
2. 候補は **Add 1（原則8）・Strengthen 2（原則2・3）・ずれの直し 2（§5 の1と2）** に絞る。歴史の説明は別の紙に分ける。
3. あずまが決めること：列の丸め方の既定（B）、説明の行送り（§5 の3）。
