# Development Plan

## 概要

単一プロジェクトの進捗を、現在地、担当、受入条件、次の作業の順に読む。[見本](index.html) は架空のデータ。[実例](../../apps/flow-studio/plan.html) は Flow Studio。

## ルール

1. [入力例](spec.json) を対象の apps/<名前>/plan.json にコピー。各工程は固有の id と title、state、implementation、acceptance を持つ。done（完了）、active（進行中）、todo（未着手）、blocked（保留）から選ぶ。
2. 担当と確認日時を記入。検証範囲、未確認事項を区別する。完了数は工程数で、品質の達成率ではない。
3. 任意項目は issue、evidence、links、sources、visual。[入力例と異なる10工程の例](../../apps/flow-studio/plan.json) も参照。リンクは生成先からの相対パスか HTTPS。公開できる要約だけを書く。

## スクリプト

リポジトリ直下で python scripts/build_apps.py を実行し、python scripts/build_apps.py --check で同期を検証する。
[生成処理](../../scripts/html_pages.py) と [CSS](style.css) を共有。出力の plan.html は直接編集しない。外部依存なしで開ける。開閉は標準の details 要素を使い、JavaScript は不要。
