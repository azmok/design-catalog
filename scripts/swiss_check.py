# -*- coding: utf-8 -*-
"""swiss-check（Editorial Conformance）：HTML の文字と段組みが、いまの Article Editor の既定どおりに描かれているかを測る。
クラやん claude-code 2026-12-28・ai-brains #018。使い方と規則の一覧：spec/ai/swiss-check.md

  uv run --no-project --with playwright python scripts/swiss_check.py --target page.html --profile article --out receipt.json --strict
  python scripts/swiss_check.py --verify receipt.json      前の結果が、今のファイルと今の基準でもまだ有効か
  python scripts/swiss_check.py --changed origin/main --strict   この作業で足した・変えた HTML だけ（spec/ai/swiss-check-scope.json で用途を決める）
  python scripts/swiss_check.py --target page.html --static  ブラウザ無し。合格は出さない（UNVERIFIED）

- 基準の数字をここに写さない。毎回、同じブラウザ・同じ幅・同じ明るさで Article Editor を開いて、役割ごとに測った値と比べる。
- 結果は PASS / FAIL / UNVERIFIED / EXEMPT。ブラウザ・フォント・通信が無い、役割が見つからないときは PASS にしない。
- 終了コード：0＝合格、1＝不合格、2＝確かめられなかった、3＝使い方の誤り（--strict を付けないと、結果だけ出して 0 で終わる）。
- 見た目の美しさは測らない。BROWSER=webkit か --engine で WebKit。
"""
import argparse, contextlib, functools, hashlib, http.server, json, os, re, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from fnmatch import fnmatch
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parents[1]
VERSION = '1.0.0'
EDITOR = 'apps/article-editor/index.html'
SD = 'design-systems/visual-design/swiss-design/default/'
NK = 'plugins/neu-kit/'
TOKENS = 'plugins/mixed-type/tokens.json'
MANIFEST = 'spec/ai/swiss-check-exceptions.json'
SCOPE = 'spec/ai/swiss-check-scope.json'
SOURCES = [EDITOR, TOKENS, 'plugins/mixed-type/mixed-type.js', 'plugins/zen-text/zen-text.js', SD + 'swiss-default.css', SD + 'swiss-mixed.js', SD + 'swiss-default.js',
           NK + 'neu.css', NK + 'parts.css', 'plugins/page-nav/page-nav.css', 'scripts/swiss_check.py', 'scripts/swiss_probe.js']
PROBE = (ROOT / 'scripts/swiss_probe.js').read_text('utf-8')

# 用途ごとに、必ず見つからないといけない役割。1つでも無ければ不合格（空のページや、隠れた物だけのページを通さない）
REQUIRED = {'article': ['title', 'body', 'heading-2'], 'report': ['title', 'body', 'heading-2'], 'directory': ['title', 'heading-2', 'rows'], 'app': ['ui:button']}
REPORT_THEME = 'azuma-report-theme-v1'  # ai-brains/tools/report/src/main.tsx の THEME_KEY
EDITORIAL = ('article', 'report', 'directory')  # directory＝本文の段落が無い一覧のページ
# 印（data-swiss-role）を付けてよいタグ。印だけで役割をごまかせないようにする
TAGS = {'title': ['h1'], 'description': ['p'], 'lead': ['p'], 'body': ['p', 'div', 'li', 'dd'], 'quote': ['p', 'blockquote'], 'list': ['li', 'ul', 'ol'], **{f'heading-{n}': [f'h{n}'] for n in range(2, 7)},
        'caption': ['p', 'figcaption', 'caption', 'small', 'span', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'footer', 'div'], 'table-head': ['th', 'dt', 'span', 'b'], 'table-cell': ['td', 'dd', 'ul', 'ol', 'li', 'span', 'p', 'div'],
        'code': ['code', 'pre'], 'meta-label': ['dt', 'span'], 'meta-value': ['dd', 'span', 'b'], 'navigation': ['a'], 'toc': ['a', 'li']}
# 操作の部品（Neu Kit・上の段）。大きさ・行・書体を、部品だけを読んだ見本と比べる
UI = {'button': '.neu-btn', 'label': '.neu-label', 'input': '.neu-input', 'bar-title': '.neu-bar h1', 'toc': '.pn-toc a', 'crumb': '.pn-crumb a'}
UI_SAMPLE = '<div class="ui neu-app"><header class="neu-bar"><h1>題</h1></header><button class="neu-btn">操作</button><span class="neu-label">名前</span><input class="neu-input" value="a"><nav class="pn-toc"><a href="#">目次</a></nav><nav class="pn-crumb"><a href="#">上</a></nav></div>'
EDGES = [320, 700, 701, 1100, 1101]  # はみ出しだけを見る幅（いちばん狭い画面と、段組みが切り替わる前後）
TYPE_TOL, GEO_TOL = .25, 1.0
OFFLINE = False
BROAD = {'*', 'html', 'body', ':root', 'main', 'article', 'section', 'div', 'p', '.prose', '.art', '.hero', '.wrap', '.g12', '.ui', '.neu-app'}
now = lambda: datetime.now(timezone(timedelta(hours=9))).strftime('%Y-%m-%dT%H:%M:%S+09:00')
sha = lambda b: hashlib.sha256(b if isinstance(b, bytes) else b.encode('utf-8')).hexdigest()
near = lambda a, b, tol: a is not None and b is not None and abs(a - b) <= tol
grid = lambda v, units: any(abs(v / u - round(v / u)) * u <= TYPE_TOL for u in units if u)


def git(*args):
    try:
        r = subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True, timeout=20)
        return r.stdout if r.returncode == 0 else None
    except (OSError, subprocess.TimeoutExpired):
        return None


def contract():
    """基準の版。中身のハッシュと、main と同じかどうか（分からなければ unknown）"""
    files = {f: sha((ROOT / f).read_bytes()) for f in SOURCES}
    main = {f: git('show', f'origin/main:{f}') for f in SOURCES}
    fresh = 'unknown' if all(v is None for v in main.values()) else 'same-as-origin-main' if all(v is not None and sha(v) == files[f] for f, v in main.items()) else 'differs-from-origin-main'
    head = git('rev-parse', 'HEAD')
    return {'commit': head.decode().strip() if head else 'unknown', 'freshness': fresh, 'version': json.loads((ROOT / TOKENS).read_text('utf-8'))['version'],
            'digest': sha(json.dumps(files, sort_keys=True))[:16], 'files': {f: h[:16] for f, h in files.items()}}


def stale_exports():
    """書き出し（swiss-default）が、いまの Article Editor から作った物と同じか"""
    from swiss_default import exports
    was = os.getcwd()
    os.chdir(ROOT)
    try:
        made = exports({EDITOR: (ROOT / EDITOR).read_text('utf-8')})
    finally:
        os.chdir(was)
    return [f for f in (SD + 'swiss-default.css', SD + 'swiss-mixed.js', SD + 'swiss-default.js') if made[f] != (ROOT / f).read_text('utf-8')]


# ---------- 例外
def exceptions(path=None):
    """(使える例外, 誤り)。あずまが決めた文が実在し、狭い範囲だけを外す物しか使わない"""
    items, bad = json.loads(Path(path or ROOT / MANIFEST).read_text('utf-8'))['exceptions'], []
    for x in items:
        who = x.get('id', '名前なし')
        missing = [k for k in ('id', 'artifacts', 'profiles', 'selector', 'rules', 'reason', 'decision', 'approved_by', 'author') if not x.get(k)]
        if missing:
            bad.append(f"{who}: {'・'.join(missing)} が無い")
            continue
        parts = [s.strip() for s in re.split(r',(?![^()]*\))', x['selector'])]
        if any(s in BROAD or s.endswith(' *') or s == '*' for s in parts):
            bad.append(f"{who}: 範囲が広すぎる（{x['selector']}）")
        if any('*' in r for r in x['rules']) or not all(r in RULES for r in x['rules']):
            bad.append(f"{who}: 知らない規則か、規則をまとめて外している（{x['rules']}）")
        ref = ROOT / x['decision'].get('file', '')
        if x['approved_by'] != 'あずま' or not ref.is_file() or not x['decision'].get('match') or x['decision']['match'] not in ref.read_text('utf-8'):
            bad.append(f'{who}: あずまが決めた文が見つからない')
        if x.get('expires') and x['expires'] < now()[:10]:
            bad.append(f"{who}: 期限切れ（{x['expires']}）")
    return items, bad


RULES = {
    'source.export': '書き出しが、いまの Article Editor と同じ', 'provenance': '土台の CSS・JS が、いまの版', 'coverage': '必要な役割が見えている', 'role.marker': '役割の印が、付けてよい所に付いている', 'exception': '例外が正しい',
    'type.family': '書体の並び', 'type.size': '文字の大きさ', 'type.weight': '太さ', 'type.line': '行の高さ', 'type.spacing': '字間', 'type.compensation': '太さごとの字間の補正', 'type.style': '斜体と文字の機能', 'type.advance': '同じ文字を組んだときの幅', 'type.rendered': '実際に使われたフォント',
    'layout.columns': '段の数', 'layout.gutter': '段の間', 'layout.bounds': '中身の幅と左端', 'layout.measure': '本文の行長', 'layout.unit': '行の高さの単位', 'layout.rhythm': '上下の余白が単位の倍数',
    'safe.overflow': '画面からはみ出さない', 'safe.clip': '文字が切れない', 'safe.contrast': '文字と地の明暗差', 'run.error': 'ページのエラーが無い', 'run.font': 'フォントが読めた', 'run.browser': 'ブラウザで開けた'}


class Report:
    """規則ごとにまとめる。同じ規則の食い違いは最初の 12 件だけ残し、数は全部数える"""
    def __init__(self):
        self.rules, self.unverified = {}, []

    def add(self, rule, ok, at='', expected=None, actual=None, tol=None, unit='', cell='', exempt=None):
        r = self.rules.setdefault(rule, {'rule': rule, 'what': RULES[rule], 'checked': 0, 'failed': 0, 'exempt': 0, 'details': []})
        r['checked'] += 1
        if ok:
            return
        r['exempt' if exempt else 'failed'] += 1
        if sum(bool(d.get('exception')) == bool(exempt) for d in r['details']) < 12:
            d = {'cell': cell, 'at': at, 'expected': expected, 'actual': actual, 'tolerance': tol, 'unit': unit, 'exception': exempt}
            r['details'].append({k: v for k, v in d.items() if v not in (None, '')})

    def unsure(self, rule, why, cell=''):
        note = f"{cell + ' ' if cell else ''}{rule}: {why}"
        if note not in self.unverified:
            self.unverified.append(note)

    def result(self):
        for r in self.rules.values():
            r['result'] = 'FAIL' if r['failed'] else 'EXEMPT' if r['exempt'] and r['exempt'] == r['checked'] else 'PASS'
        return 'FAIL' if any(r['failed'] for r in self.rules.values()) else 'UNVERIFIED' if self.unverified or not self.rules else 'PASS'


# ---------- 開く
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@contextlib.contextmanager
def serve(folder):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        yield f'http://127.0.0.1:{s.server_address[1]}/'
    finally:
        s.shutdown()
        s.server_close()


def home_of(path):
    """相対の道が切れないように、リポジトリの根（無ければそのフォルダ）から配る"""
    r = subprocess.run(['git', '-C', str(path.parent), 'rev-parse', '--show-toplevel'], capture_output=True, text=True)
    return Path(r.stdout.strip()) if r.returncode == 0 and r.stdout.strip() else path.parent


def opened(browser, url, width, theme, wait_face):
    ctx = browser.new_context(viewport={'width': width, 'height': 900 if width > 900 else 1180 if width > 700 else 844}, color_scheme=theme)
    if OFFLINE:  # 試験用：外の通信を全部断る
        ctx.route(lambda u: urlsplit(u).hostname not in ('127.0.0.1', 'localhost'), lambda r: r.abort())
    page = ctx.new_page()
    page.set_default_timeout(30000)
    ctx.add_init_script(f"try{{localStorage.setItem('{REPORT_THEME}','{theme}')}}catch{{}}")  # 報告は、端末でなく自分の設定で明暗を決める
    page.errors, page.assets = [], {}
    page.on('pageerror', lambda e: page.errors.append(str(e)[:200]))
    page.on('response', lambda r: page.assets.__setitem__(r.url, r) if urlsplit(r.url).hostname in ('127.0.0.1', 'localhost') else None)
    page.goto(url, wait_until='load')
    if wait_face:
        with contextlib.suppress(Exception):
            page.wait_for_function("()=>document.documentElement.dataset.faceReady!==undefined||document.documentElement.dataset.faceSize==='failed'", timeout=wait_face)
    page.evaluate(PROBE)
    page.wait_for_timeout(350)  # 吸着・表の幅は、文字が決まってから少し遅れて動く
    return ctx, page


def reference(browser, base, width, theme):
    """Article Editor の本物を開いて測る。保存した設定の無い、新しい入れ物で開く"""
    roles = {k: v['selector'] for k, v in json.loads((ROOT / TOKENS).read_text('utf-8'))['roles'].items()}
    ctx, page = opened(browser, base + quote(EDITOR), width, theme, 45000)
    try:
        # 「全部の行」は、線に乗せるために見出しの行の高さを丸める（編集中の調整）。比べるのは丸める前の設計の値なので「1行目だけ」で測る
        page.evaluate("()=>document.querySelector('#gd-fit [data-v=first]').click()")
        page.wait_for_function("()=>document.querySelector('#gd-fit [data-v=first]').getAttribute('aria-pressed')==='true'")
        page.wait_for_timeout(350)
        ref = page.evaluate('r=>SwissProbe.reference(r)', roles)
        ref['state'], ref['selectors'] = page.evaluate('()=>SwissProbe.state()'), roles
    finally:
        ctx.close()
    ctx = browser.new_context(viewport={'width': width, 'height': 800}, color_scheme=theme)
    try:
        page = ctx.new_page()
        page.goto(base + 'scripts/assets/')
        css = ''.join((ROOT / f).read_text('utf-8') for f in (NK + 'neu.css', NK + 'parts.css', 'plugins/page-nav/page-nav.css'))
        page.set_content(f'<!doctype html><meta charset="utf-8"><style>{css}</style>{UI_SAMPLE}')
        page.evaluate(PROBE)
        ref['ui'] = page.evaluate('s=>SwissProbe.ui(s)', UI)
    finally:
        ctx.close()
    return ref


# ---------- 比べる
def body_of(page, url):
    """読み込まれた CSS・JS の中身。ブラウザはときどき中身を手放すので、そのときは同じ配り元から取り直す。それでも読めなければ None"""
    with contextlib.suppress(Exception):
        data = page.assets[url].body()
        if data:
            return data
    with contextlib.suppress(Exception):
        r = page.context.request.get(url)
        return r.body() if r.ok else None
    return None


def provenance(rep, got, page, target, profile, cell=''):
    """土台の中身が、いまの書き出しと同じか。名前や印ではなく中身で見る"""
    if target == ROOT / EDITOR:
        return
    texts = [t.strip() for t in got['css'] + got['js']]
    for url, r in page.assets.items():
        if re.search(r'\.(css|js)$', urlsplit(url).path):
            b = body_of(page, url) if r.ok else b''
            if b is None:
                rep.unsure('provenance', f'{urlsplit(url).path} の中身を読めなかった', cell)
                return
            texts.append(b.decode('utf-8-sig', 'replace').replace('\r\n', '\n').strip())
    have = lambda f: any((ROOT / f).read_text('utf-8').strip() in t for t in texts)
    need = [SD + 'swiss-default.css', SD + 'swiss-mixed.js', SD + 'swiss-default.js'] if profile in EDITORIAL else [NK + 'neu.css', NK + 'parts.css']
    for f in need:
        ok = have(f)
        old = not ok and any('swiss-default' in t[:4000] or 'Swiss Default' in t[:4000] or 'Neu Kit' in t[:4000] for t in texts)
        rep.add('provenance', ok, f, 'いまの版が読み込まれている', None if ok else '古い版か、書き換えた写し' if old else '無い')


def compare(rep, ref, got, cell, profile, excs):
    roles, ui = ref['roles'], ref['ui']
    B, q = ref['layout']['B'], ref['layout']['q']
    ids = [x['id'] for x in excs]

    def add(rule, ok, item, expected=None, actual=None, tol=None, unit=''):
        ex = next((ids[i] for i in item.get('ex', []) if rule in excs[i]['rules']), None)
        rep.add(rule, ok, f"{item['at']}（{item['role']}）" if 'role' in item else item['at'], expected, actual, tol, unit, cell, ex)

    for m in got['badMarks']:
        rep.add('role.marker', False, m['at'], f"{m['role']} を付けてよいタグ：{'・'.join(TAGS.get(m['role'], ['なし']))}", m['tag'], cell=cell)
    if not got['badMarks']:
        rep.add('role.marker', True)
    for need in REQUIRED[profile]:
        rep.add('coverage', got['count'].get(need, 0) > 0, need, '1つ以上', got['count'].get(need, 0), cell=cell)
    rep.add('coverage', got['total'] >= 3, '見えている文字', '3つ以上', got['total'], cell=cell)
    body = roles['body']
    for x in got['items']:
        role = x['role']
        if x['contrast'] is not None:
            want = 3 if x['large'] else 4.5
            add('safe.contrast', x['contrast'] >= want - .02, x, want, x['contrast'], unit=':1')
        add('safe.overflow', not x['out'], x, '画面の中', '外に出ている')
        if role.startswith('ui:'):
            want = ui.get(role[3:])
            if want:
                add('type.size', near(x['size'], want['size'], TYPE_TOL) or role == 'ui:input' and x['size'] == 16, x, want['size'], x['size'], TYPE_TOL, 'px')
                add('type.line', near(x['line'], want['line'], TYPE_TOL), x, want['line'], x['line'], TYPE_TOL, 'px')
                add('type.family', [f for f in x['family'] if not f.startswith('AE ')][:2] == want['family'][:2], x, want['family'][:2], x['family'][:4])
            continue
        if profile == 'app' and role == 'other':
            continue
        want = roles.get(role)
        if want:
            for rule, key, tol in (('type.size', 'size', TYPE_TOL), ('type.line', 'line', TYPE_TOL), ('type.spacing', 'spacing', TYPE_TOL)):
                add(rule, near(x[key], want[key], tol), x, want[key], x[key], tol, 'px')
            add('type.weight', x['weight'] == want['weight'], x, want['weight'], x['weight'])
            add('type.family', x['family'][:4] == want['family'][:4], x, want['family'][:4], x['family'][:4])
            add('type.style', (x['style'], x['feature']) == (want['style'], want['feature']), x, [want['style'], want['feature']], [x['style'], x['feature']])
            if x['advance'] and any(want['advance'].values()):
                for kind, w in want['advance'].items():
                    add('type.advance', near(x['advance'][kind], w, max(GEO_TOL, w * .004)), {**x, 'at': f"{x['at']} {kind}"}, w, x['advance'][kind], round(max(GEO_TOL, w * .004), 2), 'px')
        else:
            # 役割の無い文字：Article Editor に出てくる大きさと行の高さだけを使う
            add('type.size', any(near(x['size'], s, TYPE_TOL) for s in ref['sizes']) or not x['at'], x, '文字の段階のどれか', x['size'], TYPE_TOL, 'px')
            add('type.line', x['line'] is not None and (any(near(x['line'], v, TYPE_TOL) for v in ref['lines']) or grid(x['line'], (7, q))), x, f'7px か {q}px の倍数', x['line'], TYPE_TOL, 'px')
            add('type.family', x['family'][:4] == body['family'][:4], x, body['family'][:4], x['family'][:4])
        comp = COMP[900 if x['weight'] >= 800 else 700 if x['weight'] >= 600 else 500 if x['weight'] >= 450 else 400]
        fits = x['ls'] is not None and near(x['spacing'], x['ls'] - comp * x['size'], .05)
        add('type.compensation', fits, x, None if x['ls'] is None else round(x['ls'] - comp * x['size'], 3), x['spacing'], .05, 'px')
        if x['measure'] is not None and profile in EDITORIAL:
            top = max(want['em'], 40 if got['layout'].get('m') == 40 else 35)  # 行長は 35em（密度を 40 と書いたページは 40em）。要約は Article Editor の実際の幅まで
            add('layout.measure', x['measure'] <= top + .1, x, f'{top:.4g}em まで', x['measure'], .1, 'em')
    if profile in EDITORIAL:
        lay = got['layout']
        rep.add('layout.unit', near(lay['q'], q, .01) and near(lay['B'], B, .01), ':root', [B, q], [lay['B'], lay['q']], .01, 'px', cell)
        want = ref['layout']['grids'][0]
        if not lay['grids']:
            rep.add('layout.columns', False, '.g12', want['cols'], '段組みが無い', cell=cell)
        for g in lay['grids']:
            rep.add('layout.columns', g['cols'] == want['cols'], g['at'], want['cols'], g['cols'], cell=cell)
            rep.add('layout.gutter', near(g['gap'], want['gap'], TYPE_TOL), g['at'], want['gap'], g['gap'], TYPE_TOL, 'px', cell)
            rep.add('layout.bounds', near(g['width'], want['width'], GEO_TOL) and near(g['left'], want['left'], GEO_TOL), g['at'], [want['left'], want['width']], [g['left'], g['width']], GEO_TOL, 'px', cell)
        for g in got['gaps']:
            on = lambda v: grid(v, (q, 7))
            add('layout.rhythm', on(g['bottom']) and (on(g['top']) or g['snap'] and abs(g['y'] / (B / 4) - round(g['y'] / (B / 4))) * B / 4 <= .5), g, f'{q}px か 7px の倍数（吸着した物は、位置が {B / 4}px の倍数）', [g['top'], g['bottom'], g['y'] if g['snap'] else None], TYPE_TOL, 'px')
    rep.add('safe.overflow', got['overflow'] <= 1, 'ページ全体', 0, got['overflow'], 1, 'px', cell)
    for at in got['clipped']:
        rep.add('safe.clip', False, at, '全部見える', '中身が箱より広い', cell=cell)
    if not got['clipped']:
        rep.add('safe.clip', True)


COMP = {int(k): v for k, v in json.loads((ROOT / TOKENS).read_text('utf-8'))['japanese']['compensationEm'].items()}


def rendered(rep, page, cell):
    """Chromium だけ：実際に使われた面を聞く。端末の書体に落ちていたら不合格"""
    for sel in ('.prose p:not(.lead)', '.hero h1'):
        if not page.evaluate('s=>SwissProbe.mark(s)', sel):
            continue
        cdp = page.context.new_cdp_session(page)
        cdp.send('DOM.enable'), cdp.send('CSS.enable')
        node = cdp.send('DOM.querySelector', {'nodeId': cdp.send('DOM.getDocument')['root']['nodeId'], 'selector': '#swiss-probe-live'})['nodeId']
        used = cdp.send('CSS.getPlatformFontsForNode', {'nodeId': node})['fonts']
        rep.add('type.rendered', bool(used) and all(f['isCustomFont'] for f in used), sel, '読み込んだフォントだけ', sorted({f"{f['familyName']}{'' if f['isCustomFont'] else '（端末）'}" for f in used}), cell=cell)
        page.evaluate('()=>SwissProbe.unmark()')
        cdp.detach()


def check_one(browser, refs, target, profile, excs, bad_excs, widths, themes, engine, edges=True):
    """1つのファイル（または手元の URL）を、幅と明るさの全部の組で見る"""
    rep, assets, cells, coverage = Report(), {}, [], {}
    is_url = isinstance(target, str)
    name = target if is_url else target.relative_to(ROOT).as_posix() if target.is_relative_to(ROOT) else target.name
    mine = [x for x in excs if fnmatch(name, x['artifacts']) and profile in x['profiles']]
    for b in bad_excs:
        rep.add('exception', False, b, '決まりどおり', '誤り')
    hits = [0] * len(mine)
    with (contextlib.nullcontext(target) if is_url else serve(home_of(target))) as base:
        url = target if is_url else base + quote(target.relative_to(home_of(target)).as_posix())
        for theme in themes:
            for width in widths:
                cell = f'{engine}/{width}/{theme}'
                ref = refs[(width, theme)]
                ctx = None
                try:
                    if isinstance(ref, str):
                        rep.unsure('run.font', f'基準の Article Editor を測れなかった（{ref}）', cell)
                        continue
                    ctx, page = opened(browser, url, width, theme, 25000 if profile in EDITORIAL else 0)
                    got = page.evaluate('([r,u,t,x])=>SwissProbe.candidate(r,u,t,x)', [ref['selectors'], UI, TAGS, [x['selector'] for x in mine]])
                    state = page.evaluate('()=>SwissProbe.state()')
                    if profile in EDITORIAL and got['dark'] != (theme == 'dark'):
                        rep.unsure('run.browser', f"{theme} を頼んだのに、地が{'暗い' if got['dark'] else '明るい'}（明暗の切り替えが効いていない）", cell)
                        continue
                    cells.append(cell)
                    coverage[cell] = got['count']
                    hits = [a + b for a, b in zip(hits, got['hits'])]
                    # 補正つきのページなのに面が読めなかった＝通信のせい。確かめられなかったことにする
                    if state['face'] and state['size'] != 'ok':
                        rep.unsure('run.font', f"漢字の大きさをそろえた面を読めなかった（{state['size'] or '時間切れ'}）", cell)
                    elif got['failed']:
                        rep.unsure('run.font', f"読めなかったフォント：{'・'.join(got['failed'])}", cell)
                    else:
                        compare(rep, ref, got, cell, profile, mine)
                        if engine == 'chromium' and profile in EDITORIAL:
                            rendered(rep, page, cell)
                    for i, x in enumerate(mine):
                        if got['total'] and got['hits'][i] > got['total'] * .4 and got['total'] > 8:
                            rep.add('exception', False, x['id'], '文字の 4 割まで', f"{got['hits'][i]}/{got['total']}", cell=cell)
                    provenance(rep, got, page, target, profile, cell)
                    rep.add('run.error', not page.errors, 'JS', 'なし', page.errors[:3], cell=cell)
                    for u, r in page.assets.items():
                        b = body_of(page, u) if r.ok else None
                        if b is not None:
                            assets[unquote(urlsplit(u).path)] = sha(b)[:16]
                    if edges and theme == themes[0] and width == widths[-1]:
                        for w in EDGES:
                            page.set_viewport_size({'width': w, 'height': 900})
                            page.wait_for_timeout(260)
                            s = page.evaluate('()=>SwissProbe.safe()')
                            rep.add('safe.overflow', s['overflow'] <= 1 and not s['out'], ' '.join(s['out']) or 'ページ全体', 0, s['overflow'], 1, 'px', f'{engine}/{w}/{theme}')
                except Exception as e:
                    rep.unsure('run.browser', str(e).splitlines()[0][:200], cell)
                finally:
                    if ctx:
                        ctx.close()
    for x, n in zip(mine, hits):
        if x['artifacts'] != '*' and not n:
            rep.add('exception', False, x['id'], '当たる所がある', '当たる所が無い（古い例外）')
    if len(cells) < len(widths) * len(themes):
        rep.unsure('run.browser', f'{len(widths) * len(themes)} 通りのうち {len(cells)} 通りしか見ていない')
    return finish(rep, name, profile, target, assets=assets, cells=cells, coverage=coverage, used=[x['id'] for x, n in zip(mine, hits) if n])


def finish(rep, name, profile, target, assets=None, cells=(), coverage=None, used=()):
    result = rep.result()
    digest = None if isinstance(target, str) else sha(Path(target).read_bytes()) if Path(target).is_file() else None
    return {'artifact': name, 'sha256': digest, 'profile': profile, 'result': result, 'cells': list(cells), 'coverage': coverage or {}, 'exceptions': list(used), 'unverified': rep.unverified,
            'assets': assets or {}, 'rules': [rep.rules[k] for k in RULES if k in rep.rules]}


def nothing(targets, profile, why, stale=()):
    out = []
    for t in targets:
        rep = Report()
        rep.unsure('run.browser', why)
        for f in stale:
            rep.add('source.export', False, f, 'python scripts/build_apps.py の出力と同じ', '古い')
        out.append(finish(rep, t if isinstance(t, str) else t.name, profile, t))
    return out


def run(targets, profile='article', engine='chromium', widths=(390, 820, 1280), themes=('light', 'dark'), manifest=None, static=False, edges=True, jobs=4):
    """検査の本体。戻り値はそのまま受領証（receipt）になる"""
    widths, themes = list(widths), list(themes)
    receipt = {'tool': 'swiss-check', 'version': VERSION, 'at': now(), 'source': contract(), 'engine': {'name': engine, 'version': ''}, 'matrix': {'widths': widths, 'themes': themes, 'edges': EDGES if edges else []}, 'tolerance': {'type_px': TYPE_TOL, 'geometry_px': GEO_TOL}}
    stale = stale_exports()
    excs, bad = exceptions(manifest)
    if static:
        items = nothing(targets, profile, 'ブラウザを使わない検査なので、描かれた文字を見ていない', stale)
        for item, t in zip(items, targets):
            text = '' if isinstance(t, str) else Path(t).read_text('utf-8', 'replace')
            if text and not re.search(r'swiss-default|neu-kit|Neu Kit|ae-config', text):
                item['unverified'].append('provenance: 土台（swiss-default か neu-kit）を読んだ跡が無い')
        return {**receipt, 'artifacts': items, 'result': worst(items)}
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        items = nothing(targets, profile, 'Playwright が無い。uv run --no-project --with playwright python scripts/swiss_check.py … で流す', stale)
        return {**receipt, 'artifacts': items, 'result': worst(items)}

    def launch(p):
        # 字の幅を整数 px に丸めない（iPad・iPhone・Mac と同じ）
        kind, kw = getattr(p, engine), {'args': ['--font-render-hinting=none']} if engine == 'chromium' else {}
        # Playwright の版と違う Chromium だけが入っている環境（クラウド）では、それを使う。CHROME で場所を言ってもよい
        own = os.environ.get('CHROME') or os.path.join(os.environ.get('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers'), 'chromium')
        if engine == 'chromium' and not os.path.exists(kind.executable_path) and os.path.exists(own):
            kw['executable_path'] = own
        return kind.launch(**kw)

    refs, combos = {}, [(w, t) for w in widths for t in themes]

    def ref_part(part):
        with sync_playwright() as p, serve(ROOT) as base:
            b = launch(p)
            receipt['engine']['version'] = b.version
            for w, t in part:
                try:
                    r = reference(b, base, w, t)
                    lost = [k for k, v in r['roles'].items() if not v]
                    refs[(w, t)] = f"フォントを読めない（{r['state']['size'] or '時間切れ'}）" if r['state']['size'] != 'ok' or r['failed'] else f"役割が無い：{'・'.join(lost)}" if lost else r
                except Exception as e:
                    refs[(w, t)] = str(e).splitlines()[0][:160]
            b.close()

    def part_of(part):
        with sync_playwright() as p:
            b = launch(p)
            try:
                return [check_one(b, refs, t, profile, excs, bad, widths, themes, engine, edges) for t in part]
            finally:
                b.close()

    try:
        with ThreadPoolExecutor(jobs) as pool:
            list(pool.map(ref_part, [c for c in (combos[i::jobs] for i in range(jobs)) if c]))
            chunks = [c for c in (targets[i::jobs] for i in range(jobs)) if c]
            done = list(pool.map(part_of, chunks))
        items = sorted((x for part in done for x in part), key=lambda x: x['artifact'])
    except Exception as e:
        items = nothing(targets, profile, f'ブラウザを開けない：{str(e).splitlines()[0][:160]}', stale)
        return {**receipt, 'artifacts': items, 'result': worst(items)}
    for item in items:
        for f in stale:
            item['rules'].insert(0, {'rule': 'source.export', 'what': RULES['source.export'], 'checked': 1, 'failed': 1, 'exempt': 0, 'result': 'FAIL', 'details': [{'at': f, 'expected': 'python scripts/build_apps.py の出力と同じ', 'actual': '古い'}]})
            item['result'] = 'FAIL'
    return {**receipt, 'artifacts': items, 'result': worst(items)}


def worst(items):
    seen = {x['result'] for x in items}
    return next((r for r in ('FAIL', 'UNVERIFIED') if r in seen), 'PASS' if items else 'UNVERIFIED')


def verify(path):
    """前の受領証が、いまの基準といまのファイルでも有効か"""
    r, why = json.loads(Path(path).read_text('utf-8')), []
    if r['source']['digest'] != contract()['digest']:
        why.append('基準（Article Editor か書き出し）が変わった')
    if not {390, 820, 1280} <= set(r['matrix']['widths']) or set(r['matrix']['themes']) != {'light', 'dark'}:
        why.append('幅（390・820・1280）と明るさ（light・dark）を全部は見ていない')
    for x in r['artifacts']:
        if len(x['cells']) < len(r['matrix']['widths']) * len(r['matrix']['themes']):
            why.append(f"{x['artifact']}: 見ていない組がある")
        f = ROOT / x['artifact']
        if not x['sha256'] or not f.is_file():
            why.append(f"{x['artifact']}: ファイルと照らせない")
            continue
        if sha(f.read_bytes()) != x['sha256']:
            why.append(f"{x['artifact']}: 中身が変わった")
        why += [f"{x['artifact']}: 読み込む {a} が変わった" for a, h in x['assets'].items() if (ROOT / a.lstrip('/')).is_file() and sha((ROOT / a.lstrip('/')).read_bytes())[:16] != h]
    return ('UNVERIFIED' if why else r['result']), why


def show(receipt):
    s = receipt['source']
    print(f"swiss-check {receipt['version']}  {receipt['engine']['name']} {receipt['engine']['version']}  基準 {s['commit'][:7]}（{s['digest']}・{s['freshness']}）")
    for x in receipt['artifacts']:
        n = sum(sum(v for k, v in c.items()) for c in x['coverage'].values())
        print(f"{x['result']:<10} {x['artifact']}（{x['profile']}・{len(x['cells'])} 通り・文字 {n} か所{'・例外 ' + '、'.join(x['exceptions']) if x['exceptions'] else ''}）")
        for u in x['unverified'][:6]:
            print('   確かめられない:', u)
        for r in x['rules']:
            if r['failed']:
                print(f"   NG {r['rule']}（{r['what']}）{r['failed']}/{r['checked']}")
                for d in [d for d in r['details'] if not d.get('exception')][:4]:
                    print(f"      {d.get('cell', '')} {d.get('at', '')}  正 {d.get('expected')}  実 {d.get('actual')}{d.get('unit', '')}")


def changed(base, files=None):
    """(見る物 [(道, 用途)], 用途が決まっていない新しい HTML, 見ない物の説明)。
    土台や検査器が変わったら、見る物の全部。昔からある HTML は、一覧に無ければ見ない（作り直しを強いない）"""
    scope = json.loads((ROOT / SCOPE).read_text('utf-8'))
    if files is None:
        out = git('diff', '--name-status', '--no-renames', '-z', f'{base}...HEAD')
        if out is None:
            raise RuntimeError(f'{base} と比べられない')
        parts = out.decode('utf-8').split('\0')
        files = dict(zip(parts[1::2], parts[0::2]))
        for f in (git('ls-files', '--others', '--exclude-standard', '-z') or b'').decode('utf-8').split('\0'):
            files.update({f: 'A'} if f else {})
        for f in (git('diff', '--name-only', '-z', 'HEAD') or b'').decode('utf-8').split('\0'):
            files.setdefault(f, 'M') if f else None
    hit = lambda f, key: next((x for x in scope[key] if fnmatch(f, x['match'])), None)
    whole = [p for p in ROOT.rglob('*.html') if not {'node_modules', '.git'} & set(p.relative_to(ROOT).parts)] if set(files) & {*SOURCES, SCOPE, MANIFEST} else []
    names = {p.relative_to(ROOT).as_posix() for p in whole} | {f for f, how in files.items() if f.endswith('.html') and how != 'D'}
    targets, unknown, notes = [], [], []
    for f in sorted(names):
        if (ROOT / f).is_file() and not re.search(r'<html|<!doctype', (ROOT / f).read_text('utf-8', 'replace')[:4000], re.I):
            continue  # 断片
        x, late, out = hit(f, 'check'), hit(f, 'pending'), hit(f, 'outside')
        if x:
            targets.append((f, x['profile']))
        elif f in files and (late or out):
            notes.append(f"{f}: {'決定待ち' if late else '対象外'}（{(late or out)['why']}）")
        elif files.get(f) == 'A':
            unknown.append(f)
    return targets, unknown, notes


class Args(argparse.ArgumentParser):
    def error(self, message):  # 使い方の誤りを、2（確かめられなかった）と混ぜない
        self.print_usage(sys.stderr)
        self.exit(3, f'{self.prog}: {message}\n')


def main():
    ap = Args(description='文字と段組みが、いまの Article Editor の既定どおりかを測る')
    ap.add_argument('--target', action='append', default=[], help='HTML ファイルか、手元の URL（http://localhost… だけ）。くり返し可')
    ap.add_argument('--changed', metavar='BASE', help='BASE から変わった HTML を、一覧（swiss-check-scope.json）の用途で見る')
    ap.add_argument('--list', action='store_true', help='--changed で見る物を並べるだけ')
    ap.add_argument('--profile', choices=list(REQUIRED), default='article')
    ap.add_argument('--engine', choices=['chromium', 'webkit'], default=os.environ.get('BROWSER', 'chromium'))
    ap.add_argument('--widths', default='390,820,1280')
    ap.add_argument('--themes', default='light,dark')
    ap.add_argument('--manifest')
    ap.add_argument('--out')
    ap.add_argument('--strict', action='store_true')
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--verify', metavar='RECEIPT')
    a = ap.parse_args()
    code = {'PASS': 0, 'FAIL': 1, 'UNVERIFIED': 2}
    if a.verify:
        result, why = verify(a.verify)
        print(result, *why, sep='\n  ')
        return code[result]
    widths, themes = [int(w) for w in a.widths.split(',')], a.themes.split(',')
    if a.changed:
        try:
            found, unknown, notes = changed(a.changed)
        except RuntimeError as e:
            ap.error(str(e))
        print(*notes, sep='\n')
        print(f'見る物 {len(found)}・用途が決まっていない新しい HTML {len(unknown)}')
        for f in unknown:
            print(f'   {f}: {SCOPE} に、用途か、対象外の理由を足す')
        if a.list:
            print(*(f'{p}  {f}' for f, p in found), sep='\n')
            return code['UNVERIFIED' if unknown else 'PASS'] if a.strict else 0
        receipts = [run([ROOT / f for f, p in found if p == profile], profile, a.engine, widths, themes, a.manifest, a.static) for profile in REQUIRED if any(p == profile for _, p in found)]
        for r in receipts:
            show(r)
        if a.out:
            Path(a.out).write_text(json.dumps({'tool': 'swiss-check', 'receipts': receipts, 'unclassified': unknown, 'notes': notes}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
        result = 'FAIL' if any(r['result'] == 'FAIL' for r in receipts) else 'UNVERIFIED' if unknown or any(r['result'] == 'UNVERIFIED' for r in receipts) else 'PASS'
        print(result if found or unknown else 'PASS（見る物が無い）')
        return code[result] if a.strict else 0
    targets = []
    for t in a.target:
        if re.match(r'https?://', t):
            if urlsplit(t).hostname not in ('localhost', '127.0.0.1'):
                ap.error(f'外の URL は開かない：{t}')
            targets.append(t)
        elif Path(t).is_file():
            targets.append(Path(t).resolve())
        else:
            ap.error(f'ファイルが無い：{t}')
    if not targets:
        ap.error('--target が要る')
    receipt = run(targets, a.profile, a.engine, widths, themes, a.manifest, a.static)
    show(receipt)
    if a.out:
        Path(a.out).write_text(json.dumps(receipt, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(receipt['result'])
    return code[receipt['result']] if a.strict else 0


if __name__ == '__main__':
    sys.exit(main())
