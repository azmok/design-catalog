# Design Systems

研究（なぜ）・設計システム（何を規則とするか）・テンプレート（操作・制作）・スキル（AIの実行手順）を分離する。既存の catalog schema/taxonomy は変更しない。

## Component documentation standard

新しい再利用コンポーネントは、設計領域の下に `components/<component-name>/` を作り、次の構成で記録する。

- `README.md`：人間用。必ず「概要」「ルール」「スクリプト」の順で記載する。
- `spec.md`：AI 用。振る舞い、API、制約、受け入れ条件を記載し、README と同期する。
- 実行コード：適切な `templates/<name>/` に置き、設計仕様から参照する。コードを二重管理しない。

既存の実装・ディレクトリがある場合は、先に調べて再利用する。

- [Visual Design / Swiss Design](visual-design/swiss-design/README.md)
- [Visual Design / Favorite Forms（あずまの好きな抽象図形）](visual-design/favorite-forms/README.md)：部品は `plugins/form-kit/`
- [Visual Design / Neumorphism（ニューモーフィズム）](visual-design/neumorphism/README.md)：どのスタイルでも守る操作の決まりは [UI の原則](../spec/ai/ui-principles.md)
- [Information Design / Table Component](information-design/components/table/README.md)
- Information Design は独立した設計領域。Visual Design と重なるため、情報伝達に関わる視覚原則は横断的に参照する。用途・媒体は思想の下の応用として扱う。

数値は媒体別 profile の仕様を正本とし、汎用の思想と混同しない。
- [Information Design / Project Map](information-design/components/project-map/README.md)：過去・現在・次の予定と依存関係。
- [Visual Design / Chat-native Maps](visual-design/chat-native-maps/README.md)：ユーザーが好むチャット内図解の静的表現。
