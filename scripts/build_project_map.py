"""Generate the standalone workspace map. Refresh the dated notes after checking PRs and handoffs."""
from collections import Counter
from html import escape as esc
from pathlib import Path
from string import Template
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'project-map.html'
D = 'https://github.com/azmok/design-catalog/'
A = 'https://github.com/azmok/ai-brains/'
B = A + 'blob/main/projects/ai-brains/'
C = D + 'blob/main/'
N = C + 'projects/noe-shiftica-redesign/handoff/'
STATES = {'done':'完了','doing':'進行中','active':'検証中','ready':'準備済み',
          'todo':'未着手','undecided':'未定','wait':'確認待ち','unknown':'未確認','planned':'予定','blocked':'保留'}


def read(path):
    return json.loads((ROOT / path).read_text(encoding='utf8'))


def group(name, note, items):
    rows = []
    for key, status, title, body in items:
        rows.append(f'''<details class="row {status}">
<summary><small>{esc(key)}</small><b>{esc(title)}</b><span>{STATES[status]}</span></summary>
<p>{esc(body)}</p></details>''')
    return f'<h3>{esc(name)}</h3><p class="note">{esc(note)}</p>' + '\n'.join(rows)


def counts(states):
    counts = Counter(states)
    return '　'.join(f'{STATES[k]} {n}' for k,n in counts.items())


def project(key, title, plan, role, past, now, future, action, content, links):
    main_states = re.findall(r'class="row (\w+)"',content.split('<h3>')[1])
    gauge = ''
    if plan.startswith('計画あり') and key != 'brains':
        marks = ''.join(f'<i class="{state}"></i>' for state in main_states)
        gauge = f'<span class="gauge" aria-hidden="true">{marks}</span><span class="counts">{counts(main_states)}</span>'
    refs = ''.join(f'<a target="_blank" rel="noopener" href="{esc(url)}">{esc(label)} ↗</a>' for label,url in links)
    line = ''.join(f'<div><small>{label}</small><i></i>{esc(text)}</div>'
                   for label,text in zip(['PAST　完了','NOW　現在','NEXT　次'],[past,now,future]))
    return f'''
<article id="{key}">
<details class="project">
<summary><span class="title"><b>{esc(title)}</b><em>{esc(plan)}</em>{gauge}</span>
<span class="now">{esc(now)}</span><span class="expand" aria-hidden="true"></span></summary>
<div class="detail">
<p class="role">{esc(role)}</p><div class="track">{line}</div>
<div class="action"><strong>次の一手</strong>{esc(action)}</div>
<div class="phases">{content}</div>
<footer>{refs}</footer>
</div></details>
</article>'''


def catalog():
    p = read('spec/ai/progress.json')
    rows = [(str(i).zfill(2), t['status'], t['name'].replace('（templates）',''), t['owner']+' ｜ '+t['detail'])
            for i,t in enumerate(p['phases'],1)]
    info = [entry for f in ['ia','layout','section','ui'] for entry in read('data/info/'+f+'.v0.json')]
    stable = sum(x['status']=='stable' for x in info)
    candidates = '、'.join(x['name'] for x in info if x['status']=='draft')
    total = sum(len(read(f)) for f in (ROOT/'data/info').glob('*.json'))
    summary = counts(t[1] for t in rows)
    return project('catalog','Design Catalog','計画あり · '+str(len(rows))+'項目',
        '実例から設計の型を集め、AIと人が使える部品にする。クラやんが情報設計、Gやんが分類移行とHTML制作の仕組みを担当。',
        '15サイトを調査。情報デザインのフェーズ1を完了。',
        f'分類 v1 を反映。情報デザイン {total}件。次は調査分野の選定。',
        '視覚・動き・フローのどれから始めるか選ぶ。',
        'Gやんの提案 ｜ 実例がすでにある動きから着手。スクロールの実例を比較し、発火条件・変化・止め方を記録する。順番は未確定。',
        group('カタログの計画　'+p['updated'],summary+'。番号は台帳順。並行できる項目もあり、全体の進捗率には換算しない。',rows)
        +group('情報デザインと分類の内訳','台帳と重複する作業を含むため、上の件数には加算しない。',[
          ('A','done','構造・配置・セクション・UIの調査',f'幅1440pxと390pxで観察。追加{len(info)}件のうち{stable}件が承認済み。構造 5/7、レイアウト 8/8、セクション 11/12、UI要素 7/8。既存36件も概要と理由を補い、12件に実例を追加。'),
          ('B','wait','追加の実例を探す',f'{candidates}。各1サイトのため、別のサイトで確認するか、あずまが採用を判断。既存36件の残り24件も実例を補える。'),
          ('C','done','2領域・9分類へ移行　#64','Information Design は Structure / Language / Representation / Flow。Visual Design は Foundations / Imagery / Style / Motion / Simulation。既存IDを維持し、12月13日にmainへ反映。'),
          ('D','done','一覧と調査メモの同期　#65','クラやんが調査記録を英語の分類名に統一し、Pythonで一覧を再生成。項目の並びを修正。情報デザインのフェーズ2は未決定。')])
        +group('HTML制作の5工程','Gやんの実装順。最後の工程からはFlow Studioの計画へ続く。',[
          ('01','done','HTML設計マップ','作るページの目的から、設計ルールと検証方法にたどれる。'),
          ('02','done','用途別の入口','進捗・比較など7用途を実装キットに対応付けた。'),
          ('03','done','実装キットの整理','参照する仕様、入力例、検証箇所を用途ごとに整理。'),
          ('04','done','開発計画ページの共通化','計画データから担当・完了条件・残作業を含むページを生成。Flow Studioに適用。'),
          ('05','active','Flow Studioの実装に戻る','v0.2の文字収束からv0.4.1の6章版まで実装。実機での確認が残る。')])
        +'<a class="jump" href="#flow">Flow Studioの工程へ ↓</a>',
        [('進捗台帳',C+'spec/ai/progress.json'),('15サイトの調査',C+'research/info-design-phase-1.md'),('分類 #64',D+'pull/64'),('一覧 #65',D+'pull/65'),('7用途の設計',C+'spec/ai/html-routes.json'),('実装 #58',D+'pull/58')])


def flow():
    f = read('apps/flow-studio/plan.json')
    rows = [(v['id'],v['state'],v['title'],v['implementation']+' ｜ 確認条件　'+v['acceptance']) for v in f['stages']]
    return project('flow',f['title'],'計画あり · '+str(len(rows))+'工程',
        '文字と背景を別々の流体で描き、スクロールでつなぐ。Gやんが実装、クラやんがレビュー。',
        'CPU試作と初回レビューを完了。',
        f['version']+' ｜ 6章版を実装。実機検証待ち。',
        '実機で操作を検証し、次に図形・奥行きへ。',
        'あずま ｜ '+f['next']+' Gやん ｜ A+の文字が途切れる原因を同じ条件で比較。現在の既定はB（Density）。',
        group('開発計画　'+f['updated'].split()[0],counts(t[1] for t in rows)+'。6章の演出試作と、本文や問い合わせ導線を含む本番統合は別工程。',rows)
        +group('計画書の更新後に届いた確認結果','12月13日 11:34 のレビューを優先。実装済みの工程も、検証が残る間は完了に含めない。',[
          ('01','done','クラやんがGPU実験版のコードを確認','v0.4のgpu.htmlを確認。Nodeテスト16件が成功。画面の見え方や端末速度は対象外。'),
          ('02','wait','ブラウザ・端末・絵コンテの照合',f['evidence']+' 原寸絵コンテとの比較やCPU版の前景確認も残る。')]),
        [('10工程の計画',C+'apps/flow-studio/plan.json'),('確認項目',C+'apps/flow-studio/projects/noe-shiftica/TASKS.md'),('6章版 #63',D+'pull/63'),('独立レビュー',A+'blob/main/projects/design-catalog/handoff/collaboration/threads/002-flow-studio/messages/20261213-113437-claude-005.md')])


def other():
    yield project('editor','Editorial Studio','計画あり · 7工程','クラやん担当。記事と配色のツールを別々にも一緒にも使えるようにする。',
      '記事・配色・統合版を分離。','7工程を実装。iPadでの確認待ち。','Safariで単体版と統合版を比較。',
      'あずま ｜ iPadでツールバーの表示切替、タブ移動、ヒーロー画像、目次を確認。色計算の共通化は別の検討事項。',
      group('モジュール化の実装計画','PR #35で全7工程を反映。幅1280pxと390pxで9画面を比較済み。',[
         (str(i).zfill(2),'done',name,note) for i,(name,note) in enumerate([
          ('アプリと部品を分ける','単体で開けるアプリと、組み込むプラグインを整理。'),
          ('組み立ての自動化','プラグインの埋め込みと更新漏れの確認を一本化。'),
          ('Article Editorを一本化','単体版の画像読み込みと統合版の編集機能を共通化。'),
          ('記事側の接続','記事を外部から操作するための窓口を統合版につないだ。'),
          ('Color Studioを独立','記事固有の処理を外し、配色だけでも動くようにした。'),
          ('Editorial Studioを生成','両方をひとつの画面に組み込み、単一HTMLで起動できるようにした。'),
          ('仕様と案内を更新','3アプリの仕様書と参照先を更新。')],1)]),
      [('7工程の指示書',C+'prompts/modular-apps-phase-1.md'),('受入条件',C+'spec/ai/modular-apps.md'),('実装 #35',D+'pull/35')])
    yield project('noe','Noe Shiftica','計画書なし · タスクあり','LPと記事一覧のリデザイン。確認できた資料は決定事項とタスク一覧。Flow Studioには別の計画がある。',
      '配色をRiso Federalに決定。','LPの演出を試作。本番は未変更。','LP・記事一覧の試作を比較し、承認後に移植。',
      'Gやんの提案 ｜ LPと記事一覧の試作範囲、担当、端末ごとの合格条件を先に決める。流体とModular Waveの使い分けも比較する。',
      group('決定事項と残作業','12月12日の記録。以下はタスクの整理で、承認済みの工程順ではない。',[
        ('A','done','現状調査と配色','LPと記事一覧を調査。5配色をプリセット化。'),
        ('B','wait','演出の比較','Modular WaveはCanvas試作済み。WebGL実機確認とスクロール演出の調査が残る。'),
        ('C','planned','LPと記事一覧の独立試作','Editorial Studioの設定を反映し、演出を入れる区間を絞ってレビューする。担当未定。'),
        ('D','wait','本番反映の条件','実機の品質検証とあずまの承認後にNext.jsへ移植。')]),
      [('決定事項',N+'decisions.md'),('タスク一覧',N+'tasks.md')])
    yield project('brains','AI Brains','計画あり · 複数','全AIで共有する記憶と作業手順。計画ごとに段階番号が異なる。',
      '共通ルールと作業チェックを導入。','ガードレール統合済み。環境別の検証が残る。','担当別に実験結果を照合し、次の段階を判断。',
      'クラやんがE1・E2、PC側がE3、GやんがE4・E5を確認。結果をあずまに共有し、段階2以降の達成状況を照合する。',
      group('共通基盤の要件 v1.2','12月10日のタスク記録に基づく。後の個別実装だけで全要件を完了扱いにしない。',[
       ('0','done','共通ルールの初期導入','AI Brains #13、Noe Shiftica #56を反映。'),
       ('1','wait','5つの環境実験','E1・E2は起動と共通資料の読込、E3は終了時の動作、E4・E5はクラウドでの取得と起動処理。結果の一括確認が残る。'),
       ('2','unknown','起動時の読み込み','共通資料が読み込まれたことを環境ごとに確認する。'),
       ('3','unknown','終了時の記録','作業の完了と引き継ぎの記録が対になっているか点検する。'),
       ('4','unknown','配布と報告','各環境への配布と報告の一連の動きを確認する。')])
      +group('個別計画','共通基盤とは別に実装や計画が進んだもの。',[
       ('A','done','忘れ止め v1 の3段階','起動時の確認、作業中と終了時の確認、GitHubのチェックを実装。#109・#110も統合済み。'),
       ('B','wait','環境への適用確認','セットアップと必須チェックの設定は、各環境で有効か確認が必要。'),
       ('C','unknown','会話の記憶 v1 の6工程','計画は承認済み。記録機能、保存前の確認、開始時の読込、同期、手順更新、3環境の試験。工程別の完了記録は未確認。')]),
      [('要件 v1.2',B+'requirements/v1.2.md'),('忘れ止め',B+'requirements/forget-guard-v1.md'),('会話の記憶',B+'requirements/turn-memory-v1.md'),('タスク',B+'handoff/tasks.md'),('統合 #109',A+'pull/109')])
    yield project('collab','AI Collaboration','計画書なし · 運用仕様あり','AI間のレビューと引き継ぎ。v2の要件と議題別の記録を確認。全体の工程表は確認できていない。',
      '起動案内と共同作業の規約を統合。','v2運用中。議題ごとに次の担当が異なる。','実装結果とボードの記録を照合。',
      'Gやん ｜ #001の報告保存先と#002の検証案を確認。#004はPR反映済みのため、残る議題はボードで確認する。',
      group('議題ごとの現在地','開発工程とは別の記録。実装の完了と議題の終了を分けて表示。',[
       ('001','wait','PRの受付条件','#111で引き継ぎの確認方法を更新。正式な報告保存先が未決。次はGやん。'),
       ('002','wait','Flow Studioの比較','クラやんのレビューに対し、Gやんが文字の線切れの仮説を確認。'),
       ('003','done','英語の共同作業フォーマット','v2規約を反映。ボードでは議題終了。'),
       ('004','wait','Design Catalogの分類','PR #64・#65はマージ済み。確認時点のボードはopen、次の担当はクラやん。マージ待ちは解消。')]),
      [('v2要件',B+'requirements/collaboration-v2.md'),('共通ボード',B+'handoff/collaboration/BOARD.md'),('設計ボード',A+'blob/main/projects/design-catalog/handoff/collaboration/BOARD.md'),('起動案内 #110',A+'pull/110')])


if __name__ == '__main__':
    template = Template((ROOT/'templates/project-map/workspace.template').read_text(encoding='utf8'))
    html = template.substitute(projects='\n'.join([catalog(), flow(), *other()]))
    if '--check' in sys.argv:
        if not OUTPUT.exists() or OUTPUT.read_text(encoding='utf8') != html:
            sys.exit('Run python scripts/build_project_map.py and review the map.')
    else:
        OUTPUT.write_text(html,encoding='utf8')
