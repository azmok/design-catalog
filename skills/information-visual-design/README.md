# Information & Visual Design — 3 AI 配布版

作成：Gやん（ChatGPT）｜2026-12-06 JST｜元スキル v1.0.0

Don Norman × Apple × Swiss Design を土台に、理解・判断・行動を設計する12原則、8工程、23評価項目、媒体別実装、回帰テストを共通化する。Gやん独立案の配布であり、カタログの正式採用・Claude独立案との統合完了ではない。

## 1. パッケージ

| AI | フォルダ | 導入先 |
|---|---|---|
| ChatGPT / Codex | [chatgpt/information-visual-design/](chatgpt/information-visual-design/) | ChatGPT Skills、Project、Codex |
| Claude | [claude/information-visual-design/](claude/information-visual-design/) | claude.ai、Cowork、Claude Code |
| Gemini | [gemini/information-visual-design/](gemini/information-visual-design/) | Gemini Apps Skills、Gemini CLI |

各フォルダは独立したAgent Skillsパッケージ。SKILL.mdとreferences/PATTERNS.md、references/VALIDATION.mdを保持。元の本文・参照資料は共通で、製品別運用と既存仕様の優先規則のみ追記。スクリプトやAPIキーは不要。

## 2. 取得・ZIP作成（Windows PowerShell）

GitHubのCode > Download ZIPで取得し展開するか、下記を実行。既存cloneの場合は最新mainへ同期し、リポジトリルートから後半を実行。

```powershell
git clone https://github.com/azmok/design-catalog.git
Set-Location design-catalog
foreach ($ai in @('chatgpt','claude','gemini')) {
  $src = "skills/information-visual-design/$ai/information-visual-design"
  Compress-Archive -Path $src -DestinationPath "information-visual-design-$ai.zip" -Force
}
```

ZIPのトップレベルはinformation-visual-design/、直下にSKILL.mdとreferences/。生成物はGitに重複保存しない。必要なAIの分だけ作成してよい。

## 3. ChatGPT

### ネイティブSkills（対象ワークスペース）

2026-12-06時点の公式ヘルプでは、利用可能なBusiness / Enterprise / Healthcare / Eduが対象（管理設定による）。個人Plusは対象と記載されていないため、SkillsがなければProject方式を使う。

1. Webのサイドバーで Plugins → Skills。
2. Add → Upload from your computer。chatgpt版を選ぶ。公式ヘルプは受理する拡張子を列挙していないため、画面が対応する形式でアップロードするかエディターから登録。
3. スキャン完了と利用可能状態を確認。新規チャットでスキル名を明示して試す。

公式：[Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)

### 個人Plusなど：Projectsで代用

1. デザイン用Projectを作成。
2. chatgpt版のSKILL.md、PATTERNS.md、VALIDATION.mdの3ファイルをProjectのソースに追加。
3. Project settingsのInstructionsへ「情報・視覚デザインの依頼ではSKILL.mdを制作手順と品質基準として適用し、PATTERNS.mdとVALIDATION.mdも必要に応じて参照する。実際に可能な検証を行い、未確認項目を明示する。」と登録。
4. Project内の新規チャットでスモークテストを実行。

これはネイティブSkillsではなく、Projectに限定された指示と資料の運用。

公式：[Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)

### Codex（CLI・IDE）

cloneルートから実行（既存同名スキルを意図せず上書きしないこと）。

```powershell
New-Item -ItemType Directory -Force .agents/skills | Out-Null
Copy-Item -Recurse skills/information-visual-design/chatgpt/information-visual-design .agents/skills/
```

全体で使う場合は $HOME/.agents/skills/ に置く。新しいセッションでスキル選択または `$information-visual-design` を明示する。別repoで利用する場合はそのrepoへ配置。クラウド環境では対象repo内への配置または環境側の導入が必要で、ChatGPTやローカルと自動同期するとは限らない。

公式：[Build skills / Codex](https://developers.openai.com/codex/skills)

## 4. Claude

### claude.ai / Cowork

1. Settings → Capabilitiesで Code execution and file creation（新UIはCreate and edit files）を有効にする。組織の管理設定も確認。
2. Customize → Skills → + → Create skill → Upload a skill。
3. information-visual-design-claude.zip をアップロードし、有効にする。
4. 新規チャットでスキル名を指定。Cowork/クラウドではアカウント側の有効なスキルを利用する構成がある。

公式：[Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) / [How to create custom skills](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills)

### Claude Code

```powershell
New-Item -ItemType Directory -Force .claude/skills | Out-Null
Copy-Item -Recurse skills/information-visual-design/claude/information-visual-design .claude/skills/
```

全体利用は $HOME/.claude/skills/。新規セッションで /information-visual-design を指定。既存同名スキルやclaude.ai同期版との重複を避ける。クラウドではrepoの.claude/skills/またはアカウント側登録を利用。

公式：[Extend Claude with skills](https://code.claude.com/docs/en/skills)

## 5. Gemini

### Gemini Apps（ネイティブSkills、推奨）

Googleは個人アカウントのGemsからSkillsへの移行を2026年11月から開始。仕事・学校アカウントは2027年予定。利用状況はアカウントによる。

1. PCのgemini.google.com（またはMacアプリ）で Customize（見つからなければMore）→ Skills。
2. Create → Upload。
3. gemini/information-visual-design フォルダ、または information-visual-design-gemini.zip を選択。SKILL.md単体でも登録可能だが、参照資料2点も同時に登録する。
4. Upload → 内容確認 → Create。必要に応じてActivate。
5. チャットで / または更新UIの @ からスキルを選ぶ。関連タスクでは自動適用も可能。参照ファイル更新時はパッケージ全体を再登録する。

公式：[Create & manage skills](https://support.google.com/gemini/answer/17094296?hl=en) / [Gems to skills transition](https://support.google.com/gemini/answer/18560919?hl=en)

### Gemini CLI

cloneルートから実行：

```powershell
gemini skills install ./skills/information-visual-design/gemini/information-visual-design --scope workspace
gemini skills list
```

全体利用は --scope user。手動配置は .gemini/skills/ または .agents/skills/（同名重複に注意）。インタラクティブセッションでは /skills list で確認し、プロンプトでスキル名を指定する。

公式：[Agent Skills](https://geminicli.com/docs/cli/skills/)

### 旧Gems UIのみの場合

Gemini Web → Gems → New Gem。名前を Information & Visual Design とし、InstructionsへSKILL.md本文、Knowledgeへ参照Markdown2点を登録して保存。移行前の代替であり、新規登録はSkillsを優先する。

公式：[Use Gems](https://support.google.com/gemini/answer/15146780?hl=en)

## 6. スモークテスト（全AI共通）

> information-visual-design スキルを使って、初心者向けにクラウド同期とバックアップの違いを説明する日本語の1ページHTMLを作成して。構造図と比較表、注意点を含め、スマホでも読めるように。事実を変えず、実際の検証結果と未確認項目を示して。

合格：目的・読者・階層が明確、図と文章が補完、同期とバックアップを混同しない、可読性・レスポンシブ・色の意味を検査し、未実行テストは未確認とする。詳細はreferences/VALIDATION.md。

## 7. 更新と位置づけ

- 3社の共通本文と参照資料は同じ変更を適用し、バージョンを揃える。製品別運用の差だけを残し、再ZIP・再登録。
- 原資料：[Gやん独立研究 ai.md](../../research/information-design/chatgpt/ai.md)。正式仕様は [SPEC.md](../../spec/ai/SPEC.md) と [schema](../../schema/catalog-entry.schema.json) が正本。
- 配色・テンション・グリッド値は設計仮説。現行Color Studioの式やUIを上書きしない。独立案の採用判断はあずまが行う。
- 公式導入情報は2026-12-06確認。実アカウントへの登録、実機でのモデル横断試験は未実施。すべてのAIで同じ品質になる保証はない。
