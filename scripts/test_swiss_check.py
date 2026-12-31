# -*- coding: utf-8 -*-
"""swiss-check 自身の試験（クラやん claude-code 2026-12-28・ai-brains #018）。
正しい紙面は合格し、1か所だけ壊した紙面は「その規則」で落ちるかを見る。壊した所と関係ない規則で落ちたら、それも不合格にする。
使い方：uv run --no-project --with playwright python scripts/test_swiss_check.py（BROWSER=webkit も）"""
import json, os, subprocess, sys, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import swiss_check as c
from article_html import page

ENGINE = os.environ.get('BROWSER', 'chromium')
BODY = ('<section id="s"><h2>段を選ぶ</h2><p>本文は行の高さを基準に組む。Roboto Mono と漢字。<b>強調</b> と <a href="#s">リンク</a>。長さの検査のために、もう一文、折り返すまで続ける。ここまで書けば、広い画面でも二行になる。</p>'
        '<h3>中見出し</h3><p>次の段落。</p><ul><li>一つ目の項目</li><li>二つ目</li></ul><div class="tbl" tabindex="0"><table><thead><tr><th>列</th><th>値</th></tr></thead><tbody><tr><td>行</td><td>12</td></tr></tbody></table></div>{}</section>')
NK = c.ROOT / 'plugins/neu-kit'
APP = lambda css='': ('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>道具</title>'
                      f'<style>{(NK / "neu.css").read_text("utf-8")}</style><style>{(NK / "parts.css").read_text("utf-8")}</style><style>{css}</style>'
                      '<body class="neu-app"><header class="neu-bar"><h1>道具</h1></header><p class="neu-label">名前</p><button class="neu-btn">保存</button><button class="neu-btn">戻す</button></body></html>')
P = '.prose section>p'
# 名前: (CSS, 足す中身, 落ちるはずの規則, 一緒に落ちてよい規則, 落ちるはずの組（空＝全部）)
CASES = {
    'size': (P + '{font-size:18px}', '', 'type.size', {'type.line', 'type.spacing', 'type.advance', 'layout.measure'}, ()),
    'weight': (P + '{font-weight:300;--ae-c:0}', '', 'type.weight', {'type.spacing', 'type.compensation', 'type.advance'}, ()),
    'line': (P + '{line-height:26px}', '', 'type.line', set(), ()),
    'spacing': (P + '{--ae-ls:.04em}', '', 'type.spacing', {'type.advance'}, ()),
    'no-compensation': (P + '{letter-spacing:.03em!important}', '', 'type.compensation', {'type.spacing', 'type.advance'}, ()),
    'wrong-font': (P + '{font-family:serif}', '', 'type.family', {'type.advance', 'type.rendered'}, ()),
    'column': ('.wrap.g12{grid-template-columns:repeat(10,minmax(0,1fr))}', '', 'layout.columns', {'layout.measure'}, ()),
    'gutter': ('.wrap.g12{column-gap:41px}', '', 'layout.gutter', {'layout.measure'}, ()),
    'bounds': ('main.wrap{transform:translateX(9px)}', '', 'layout.bounds', {'safe.overflow'}, ()),
    'measure': ('main .prose{grid-column:1/-1;max-width:none}' + P + '{max-width:none}', '', 'layout.measure', set(), ('1280',)),
    'off-grid': (P + '{margin-bottom:11px}', '', 'layout.rhythm', set(), ()),
    'overflow': ('', '<p style="width:1500px;max-width:none">はみ出す文</p>', 'safe.overflow', {'layout.measure'}, ()),
    'clipped': ('', '<div style="width:98px;overflow:hidden;white-space:nowrap">箱より長い文は、最後まで読めない</div>', 'safe.clip', {'safe.overflow'}, ()),
    'contrast': (P + '{color:#aaa}', '', 'safe.contrast', set(), ()),
    'mobile-only': ('@media(max-width:700px){' + P + '{font-size:18px}}', '', 'type.size', {'type.line', 'type.spacing', 'type.advance'}, ('390',)),
    'breakpoint-only': ('@media(min-width:701px) and (max-width:702px){.prose h3{width:900px}}', '', 'safe.overflow', set(), ('701',)),
    'fake-role': ('', '<p data-swiss-role="title">題ではない文</p>', 'role.marker', {'type.size'}, ()),
    'js-error': ('', '<script>throw new Error("壊れた")</script>', 'run.error', set(), ()),
}
bad = []


def ok(name, cond, note=''):
    print(('ok ' if cond else 'NG ') + name + ('' if cond else f' … {note}'))
    if not cond:
        bad.append(name)


def failed(item):
    return {r['rule'] for r in item['rules'] if r['failed']}


def cells(item, rule):
    return {d['cell'].split('/')[1] for r in item['rules'] if r['rule'] == rule for d in r['details'] if 'cell' in d}


def browser(tmp):
    files = {'ok': page('正しい紙面', '結論を一文で', BODY.format('')), 'ok-palette': page('別の配色', '結論を一文で', BODY.format('')).replace('<html lang="ja">', '<html lang="ja" data-palette="teal-fluoro">')}
    for name, (css, extra, *_) in CASES.items():
        files[name] = page('壊した紙面', '結論を一文で', BODY.format(extra), css)
    good = files['ok']
    css = (c.ROOT / c.SD / 'swiss-default.css').read_text('utf-8').strip()
    assert css in good
    files['old-base'] = good.replace(css, css + '\n.old{}', 1).replace(css, css.replace('}', ' }', 1), 1)
    files['no-role'] = good.replace('<h2>段を選ぶ</h2>', '')
    files['empty'] = good.replace('<body>', '<body hidden>')
    paths = {}
    for name, text in files.items():
        paths[name] = tmp / f'{name}.html'
        paths[name].write_text(text, 'utf-8')
    r = c.run(list(paths.values()), 'article', ENGINE, (390, 1280), ('light',))
    got = {x['artifact'][:-5]: x for x in r['artifacts']}
    for name in ('ok', 'ok-palette'):
        ok(f'{name} は合格', got[name]['result'] == 'PASS', f"{got[name]['result']} {failed(got[name])} {got[name]['unverified']}")
    for name, (_, _, rule, near, where) in CASES.items():
        f = failed(got[name])
        ok(f'{name} は {rule} で落ちる', got[name]['result'] == 'FAIL' and rule in f and f <= {rule} | near, f"{got[name]['result']} {f} {got[name]['unverified']}")
        if where:
            ok(f'{name} は {where} だけ', cells(got[name], rule) == set(where), cells(got[name], rule))
    for name, rule in (('old-base', 'provenance'), ('no-role', 'coverage'), ('empty', 'coverage')):
        ok(f'{name} は {rule} で落ちる', got[name]['result'] == 'FAIL' and rule in failed(got[name]), f"{got[name]['result']} {failed(got[name])}")

    # 暗いときだけの崩れ
    dark = tmp / 'dark-only.html'
    dark.write_text(page('暗い時だけ', '結論を一文で', BODY.format(''), '@media(prefers-color-scheme:dark){' + P + '{color:#333}}'), 'utf-8')
    x = c.run([dark], 'article', ENGINE, (390,), ('light', 'dark'), edges=False)['artifacts'][0]
    ok('暗い時だけの崩れを見つける', failed(x) == {'safe.contrast'} and all(d['cell'].endswith('/dark') for r in x['rules'] if r['failed'] for d in r['details']), failed(x))

    # アプリ：正しい物と、ボタンの字を変えた物
    app, app_bad = tmp / 'app.html', tmp / 'app-bad.html'
    app.write_text(APP(), 'utf-8'), app_bad.write_text(APP('.neu-btn{font-size:17px}'), 'utf-8')
    b, a = sorted(c.run([app, app_bad], 'app', ENGINE, (390,), ('light',), edges=False)['artifacts'], key=lambda x: x['artifact'])  # app-bad・app の順
    ok('アプリの正しい物は合格', a['result'] == 'PASS', f"{failed(a)} {a['unverified']}")
    ok('アプリのボタンの字を変えると落ちる', failed(b) == {'type.size'}, failed(b))

    # ブラウザが CSS の中身を手放した：取り直して合格。取り直せなければ UNVERIFIED（不合格にも合格にもしない）
    class Gone:
        ok = True

        def body(self):
            raise RuntimeError('No resource with given identifier found')

    class Again:
        def __init__(self, ok):
            self.context = self.request = self
            self.fine, self.assets = ok, {f'http://localhost/{f}': Gone() for f in (c.SD + 'swiss-default.css', c.SD + 'swiss-mixed.js', c.SD + 'swiss-default.js')}

        def get(self, url):
            if not self.fine:
                raise RuntimeError('x')
            return type('R', (), {'ok': True, 'body': lambda _: (c.ROOT / url.split('localhost/')[1]).read_bytes()})()

    for fine, want in ((True, 'PASS'), (False, 'UNVERIFIED')):
        rep = c.Report()
        c.provenance(rep, {'css': [], 'js': []}, Again(fine), Path('x.html'), 'article')
        ok(f'中身を読み損ねたとき（取り直し{"できる" if fine else "できない"}）は {want}', rep.result() == want, rep.result())

    # 通信が無い：合格にしない
    c.OFFLINE = True
    x = c.run([paths['ok']], 'article', ENGINE, (390,), ('light',), edges=False)
    c.OFFLINE = False
    ok('フォントを取れないときは UNVERIFIED', x['result'] == 'UNVERIFIED', x['result'])

    # 例外：広すぎる・当たらない
    base = json.loads((c.ROOT / c.MANIFEST).read_text('utf-8'))['exceptions'][0]
    m = tmp / 'manifest.json'
    m.write_text(json.dumps({'exceptions': [{**base, 'id': 'half', 'artifacts': 'ok.html', 'selector': 'section, .hero, .toc'}, {**base, 'id': 'ghost', 'artifacts': 'ok.html', 'selector': '.nothing-here'}]}), 'utf-8')
    x = c.run([paths['ok']], 'article', ENGINE, (390,), ('light',), manifest=m, edges=False)['artifacts'][0]
    notes = str([r['details'] for r in x['rules'] if r['rule'] == 'exception'])
    ok('文字の多くを外す例外は落ちる', x['result'] == 'FAIL' and 'half' in notes, notes)
    ok('当たる所の無い例外は落ちる', 'ghost' in notes, notes)


def plain(tmp):
    base = json.loads((c.ROOT / c.MANIFEST).read_text('utf-8'))['exceptions'][0]
    m = tmp / 'm.json'

    def errors(**change):
        m.write_text(json.dumps({'exceptions': [{**base, **change}]}), 'utf-8')
        return c.exceptions(m)[1]
    ok('いまの例外は決まりどおり', not c.exceptions()[1], c.exceptions()[1])
    for name, change in {'範囲が広い例外': {'selector': '.prose'}, '全部を外す例外': {'selector': 'code, *'}, '規則をまとめて外す例外': {'rules': ['type.*']}, '知らない規則の例外': {'rules': ['type.nothing']},
                         '決めた文の無い例外': {'decision': {'file': 'spec/ai/azuma-defaults.json', 'match': 'そんな文は無い'}}, 'あずま以外の例外': {'approved_by': 'クラやん'}, '期限切れの例外': {'expires': '2020-01-01'}, '理由の無い例外': {'reason': ''}}.items():
        ok(f'{name}は使えない', bool(errors(**change)))

    # 変えた物だけを選ぶ：昔のページは一覧に無ければ見ない。新しいページは、用途が決まるまで合格にしない
    ok('一覧にあるページは見る', c.changed('', {'spec/ai/library/bench/index.html': 'M'})[0] == [('spec/ai/library/bench/index.html', 'article')])
    ok('ギャラリーはアプリとして見る', c.changed('', {'spec/human/library/index.html': 'M'})[0] == [('spec/human/library/index.html', 'app')])
    ok('昔からあるページは見ない', c.changed('', {'spec/human/motion/modular-wave.html': 'M'})[:2] == ([], []))
    ok('用途の無い新しいページを知らせる', c.changed('', {'spec/human/motion/modular-wave.html': 'A'})[1] == ['spec/human/motion/modular-wave.html'])
    ok('対象外は理由を出す', '対象外' in c.changed('', {'apps/color-studio/index.html': 'M'})[2][0])
    ok('土台が変わったら全部見る', len(c.changed('', {c.EDITOR: 'M'})[0]) >= 20)
    ok('関係ない変更では何も見ない', c.changed('', {'README.md': 'M'}) == ([], [], []))

    f = tmp / 'x.html'
    f.write_text('<p>文</p>', 'utf-8')
    keep, c.stale_exports = c.stale_exports, lambda: ['swiss-default.css']
    ok('書き出しが古いと落ちる', c.run([f], static=True)['result'] == 'FAIL')
    c.stale_exports = keep

    # 受領証：中身・基準・見た組のどれかが違えば、前の合格は使えない
    r = {**c.run([f], static=True)}
    grid = [f'chromium/{w}/{t}' for w in (390, 820, 1280) for t in ('light', 'dark')]
    r['artifacts'] = [{**r['artifacts'][0], 'artifact': str(f), 'result': 'PASS', 'cells': grid}]
    r['result'] = 'PASS'
    out = tmp / 'r.json'

    def check(**change):
        out.write_text(json.dumps({**r, **change}), 'utf-8')
        return c.verify(out)[0]
    ok('そのままなら前の合格が使える', check() == 'PASS', c.verify(out))
    ok('一部の幅だけの受領証は使えない', check(matrix={**r['matrix'], 'widths': [390]}) == 'UNVERIFIED')
    ok('見ていない組のある受領証は使えない', check(artifacts=[{**r['artifacts'][0], 'cells': grid[:2]}]) == 'UNVERIFIED')
    ok('基準が変わった受領証は使えない', check(source={**r['source'], 'digest': '0'}) == 'UNVERIFIED')
    check()
    f.write_text('<p>変えた</p>', 'utf-8')
    ok('ファイルが変わった受領証は使えない', c.verify(out)[0] == 'UNVERIFIED')

    def cli(*args, **env):
        return subprocess.run([sys.executable, str(c.ROOT / 'scripts/swiss_check.py'), *args], env={**os.environ, **env}, capture_output=True, text=True).returncode
    ok('ブラウザが無いと 2 で終わる', cli('--target', str(f), '--strict', '--widths', '390', '--themes', 'light', PLAYWRIGHT_BROWSERS_PATH=str(tmp / 'none')) == 2)
    ok('--static は合格にしない（2）', cli('--target', str(f), '--strict', '--static') == 2)
    ok('外の URL は断る（3）', cli('--target', 'https://example.com/') == 3)
    ok('無いファイルは断る（3）', cli('--target', str(tmp / 'none.html')) == 3)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as t:
        plain(Path(t))
        if '--plain' not in sys.argv:
            browser(Path(t))
    print(f'{len(bad)} 件が不合格' if bad else '全部合格')
    sys.exit(bool(bad))
