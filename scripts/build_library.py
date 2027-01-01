# -*- coding: utf-8 -*-
"""Design Library の組み立て（クラやん claude-code・2026-12-27、ai-brains #018）。

正本は spec/ai/library/entries/*.json（1見本＝1レコード）と spec/ai/library/fixtures/*.html（写して使う HTML）。
ここから、人が見るページ（spec/human/library/）と AI の目次（spec/ai/library/index.json）を作る。書くのは scripts/build_apps.py。

  python scripts/build_library.py          台帳の検査だけ（要 jsonschema。無ければスキーマの検査を飛ばして、そう言う）

- 見本は正本の CSS・JS をそのまま読む。写しは作らない。
- hover などの「再現した状態」の CSS も、正本の規則から機械で作る（assets/simulated-states.css）。
- 確認の結果は verification.json（scripts/test_library.py が書く）。見本や正本の中身が変わると、ハッシュが合わなくなり「要再確認」に落ちる。
"""
import hashlib, json, math, posixpath, re, sys
from html import escape as esc
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AI, HUMAN = 'spec/ai/library', 'spec/human/library'
BENCH = f'{AI}/bench'  # 検査台：HTML の写し・状態・正本までを1件ずつ並べた技術のページ（AI と検査が使う）。人が見るのは HUMAN のギャラリー（build_gallery.py）
SD = 'design-systems/visual-design/swiss-design/default/'
NK = 'plugins/neu-kit/'
MP = 'plugins/movable-panel/'
FV = 'plugins/focus-view/'
PN = 'plugins/page-nav/'
AG = 'plugins/adjust-guide/'
SOFT = [NK + 'soft.css', NK + 'soft.js']  # この画面の部品の見た目（柔らかい版）。ほかのアプリの既定は parts.css のまま
NOTE = '生成物：scripts/build_library.py が spec/ai/library/ から作る。手で直さない'
TABS = [('index.html', '入口'), ('foundations/index.html', '基礎'), ('elements/index.html', '要素'), ('components/index.html', '部品'), ('compositions/index.html', '構成と型')]
GITHUB = 'https://github.com/azmok/design-catalog/blob/main/'

# 段：見せる名前・配色・配色の理由
LEVELS = {
    'foundation': ('基礎', '文字・色・余白・影・絵の決まり', 'editorial', '記事エディターの既定そのもの。基礎を見る面は、元の色で'),
    'element': ('要素', 'HTML のタグと、そのままの入力', 'bordeaux-cornflower', '文字の面が多いので、濃い帯と、文字を邪魔しない水色の点'),
    'component': ('部品', 'くり返し使う、操作と紙面のまとまり', 'emerald-coral', '地が温かい生成りで、出っ張りとへこみの影が見やすい'),
    'composition': ('構成', '部品を組んで、1つの用事を済ませる形', 'teal-fluoro', '絞り込みのオンや件数が目立つ、強い1色'),
    'template': ('型', 'ページやアプリの出発点', 'teal-fluoro', '構成と同じページ'),
}
INDEX_PALETTE = ('riso-federal', 'ライブラリの表紙。帯の紺が、どの段の色とも混ざらない')
CATEGORIES = {
    'element': [('text', '文字と構造'), ('lists', 'リスト'), ('quote-code', '引用とコード'), ('tables', '表'), ('media', '図・動画・開閉'), ('forms', 'フォーム')],
    'component': [('actions', '操作'), ('input', '入力と選択'), ('containers', '入れ物'), ('overlay', '重ねる・知らせる'), ('navigation', '移動と開閉'), ('content', '紙面の部品')],
}
IMPL = {'implemented': ('●', 'あり'), 'partial': ('△', '一部'), 'planned': ('○', 'まだ'), 'deprecated': ('✕', '廃止')}
VERIFY = {'passed': '確認済み', 'unverified': '未確認', 'failed': '不合格', 'stale': '要再確認'}
MANY = 7  # これより多い選択肢は、タブでなく検索つきの一覧にする（あずま 2026-12-27）
STATES = {'normal': 'ふつう', 'hover': '重ねた', 'active': '押している間', 'focus': 'キーボード・入力中', 'disabled': '無効', 'invalid': '誤り', 'visited': '訪問済み', 'checked': '選んだ', 'unchecked': '選んでいない',
          'on': 'オン', 'off': 'オフ', 'open': '開', 'closed': '閉', 'selected': '選択中', 'unselected': '選んでいない', 'initial': '最初', 'filtered': '絞った', 'empty': '合う物なし', 'reset': '戻した'}
SIM = [(':focus-visible', 'focus'), (':focus', 'focus'), (':hover', 'hover'), (':active', 'active'), (':user-invalid', 'invalid')]


class Source:
    """リポジトリのファイルを読む。build_apps.py がこの実行で作った中身（まだ書いていない物）を優先する"""
    def __init__(self, pending=None):
        self.pending = pending or {}

    def __call__(self, rel):
        return self.pending[rel] if rel in self.pending else (ROOT / rel).read_text(encoding='utf-8')

    def exists(self, rel):
        return rel in self.pending or (ROOT / rel).is_file()


def load(src):
    entries = []
    for f in sorted((ROOT / AI / 'entries').glob('*.json')):
        rel = f.relative_to(ROOT).as_posix()
        entries += [dict(e, _file=f.name) for e in json.loads(src(rel))]
    # 段と分類の順に並べる（ファイル名の順に左右されない）
    order = {(lv, c): i for i, (lv, c) in enumerate((lv, c) for lv in LEVELS for c, _ in CATEGORIES.get(lv, [(None, '')]))}
    return sorted(entries, key=lambda e: order.get((e['level'], e['category']), order.get((e['level'], None), 99)))


def inputs(e):
    """この見本の見た目と動きを決めるファイル"""
    files = [f'{AI}/{p}' for p in e.get('fixtures', {}).values()] + e['imports'] + ([e['source']['file']] if e['source'].get('file') else [])
    if e['surface'] == 'neu' and e.get('fixtures'):
        files += SOFT
    return sorted(set(files))


def digest(e, src):
    h = hashlib.sha256()
    for f in inputs(e):
        h.update(f.encode() + b'\0' + src(f).encode('utf-8') + b'\0')
    return h.hexdigest()[:12]


def verdicts(entries, src):
    path = f'{AI}/verification.json'
    log = json.loads(src(path))['entries'] if src.exists(path) else {}
    out = {}
    for e in entries:
        v = log.get(e['id'])
        if e['implementation'] == 'planned' or not v:
            out[e['id']] = ('unverified', None)
        else:
            out[e['id']] = (v['result'] if v['inputs'] == digest(e, src) else 'stale', v)
    return out


def page_of(e):
    lv = e['level']
    if lv in CATEGORIES:
        return f"{lv}s/{e['category']}.html"
    return 'foundations/index.html' if lv == 'foundation' else 'compositions/index.html'


def anchor(e):
    return e['id'].replace('.', '-')


def catalog():
    """設計の知識（カタログ）の ID → (名前, ファイル)"""
    return {x['id']: (x['name'], f.relative_to(ROOT).as_posix()) for f in sorted((ROOT / 'data').rglob('*.json')) for x in json.loads(f.read_text(encoding='utf-8'))}


# ---------- 台帳の検査
def problems(entries, src):
    bad, ids = [], [e['id'] for e in entries]
    try:
        from jsonschema import Draft202012Validator
        v = Draft202012Validator(json.loads(src('schema/library-entry.schema.json')))
        for e in entries:
            bad += [f"{e['id']}: {x.json_path} {x.message}" for x in v.iter_errors({k: w for k, w in e.items() if k != '_file'})]
    except ImportError:
        if __name__ == '__main__':
            print('jsonschema が無いので、スキーマの検査は飛ばした')
    bad += [f'{i}: id が重複' for i in sorted({i for i in ids if ids.count(i) > 1})]
    patterns = catalog()
    used = set()
    for e in entries:
        i, s = e['id'], e['source']
        if not i.startswith(e['level'] + '.'):
            bad.append(f'{i}: id と level が違う')
        if e['level'] in CATEGORIES and e['category'] not in dict(CATEGORIES[e['level']]):
            bad.append(f"{i}: 知らない分類 {e['category']}")
        planned = e['implementation'] == 'planned'
        if planned and (s.get('file') or e.get('fixtures') or e['imports']):
            bad.append(f'{i}: まだ無い物に、正本や見本が付いている')
        if not planned and not s.get('file'):
            bad.append(f'{i}: 正本のファイルが無い')
        if e['implementation'] in ('partial', 'planned') and not e.get('gap'):
            bad.append(f'{i}: 足りない所（gap）が書いていない')
        for f in inputs(e) + ([e['link']] if e.get('link') else []):
            if not src.exists(f):
                bad.append(f'{i}: {f} が無い')
        used.update(e.get('fixtures', {}).values())
        for ref in ([s] if s.get('file') else []) + e.get('used_by', []):
            if ref['file'].startswith((HUMAN + '/', BENCH + '/')):
                continue  # このあと自分で作るページ。中身は scripts/test_library.py が見る
            need = ref['match'] if isinstance(ref['match'], list) else [ref['match']]
            text = src(ref['file']) if src.exists(ref['file']) else ''
            bad += [f"{i}: {ref['file']} に {m!r} が無い" for m in need if m not in text]
        bad += [f'{i}: 関係の {r} が無い' for r in e.get('related', []) if r not in ids or r == i]
        bad += [f'{i}: カタログの {p} が無い' for p in e.get('patterns', []) if p not in patterns]
        bad += [f'{i}: 知らない状態 {x}' for x in e.get('states', []) if x not in STATES]
        for kind, f in e.get('fixtures', {}).items():
            html = src(f'{AI}/{f}') if src.exists(f'{AI}/{f}') else ''
            if 'base64' in html or '<style' in html or '<script' in html:
                bad.append(f'{i}: 見本 {f} に base64・style・script を入れない')
            if 'data-sim' in html and kind != 'states':
                bad.append(f'{i}: 再現の印（data-sim）は states の見本だけ')
    extra = {p.name for p in (ROOT / AI / 'fixtures').glob('*.html')} - {posixpath.basename(f) for f in used}
    bad += [f'使われていない見本：{f}' for f in sorted(extra)]
    return bad


# ---------- 再現した状態の CSS（正本の規則から作る）
def rules(css):
    """[(前の @ のかたまり, 選択, 中身)]。1段の入れ子（@media など）まで"""
    css, out, i = re.sub(r'/\*.*?\*/', '', css, flags=re.S), [], 0
    while (m := re.compile(r'([^{}]+)\{').search(css, i)):
        depth, j = 1, m.end()
        while depth:
            depth += {'{': 1, '}': -1}.get(css[j], 0)
            j += 1
        head, body = m[1].strip(), css[m.end():j - 1]
        if head.startswith(('@media', '@supports')):
            out += [(head, s, b) for _, s, b in rules(body)]
        elif not head.startswith('@'):
            out.append(('', head, body))
        i = j
    return out


def split_selectors(s):
    parts, depth, cur = [], 0, ''
    for c in s:
        depth += (c == '(') - (c == ')')
        if c == ',' and not depth:
            parts.append(cur.strip())
            cur = ''
        else:
            cur += c
    return parts + [cur.strip()]


def simulated(src):
    out = [f'/* {NOTE}。hover・active・focus・誤りを、指の画面でも見られるようにした物。正本の規則の写しではなく、毎回作り直す */']
    for f in (SD + 'swiss-default.css', SD + 'swiss-elements.css', NK + 'parts.css', NK + 'soft.css', NK + 'relief.css'):
        out.append(f'/* {f} */')
        for at, sel, body in rules(src(f)):
            picked = []
            for one in split_selectors(sel):
                if '[data-keys]' in one:  # 押した物の外枠を消す規則。見本は「キーボードで動かしているとき」の姿なので、当てない
                    continue
                new = one
                for pseudo, name in SIM:
                    new = new.replace(pseudo, f'[data-sim={name}]')
                if new != one:
                    picked.append(new)
            if picked:
                rule = f"{','.join(picked)}{{{body}}}"
                out.append(rule if not at or re.sub(r'\s', '', at) == '@media(hover:hover)' else f'{at}{{{rule}}}')
    return '\n'.join(out) + '\n'


# ---------- 画面幅ごとの文字の大きさと行の高さ
def type_at(vw):
    """swiss-default.js の swissTypeCompute と同じ式（balanced・35em）。開くたびに計算させず、幅の段にして CSS に書いておく"""
    clamp, near = lambda x: max(0, min(1, x)), lambda x: math.floor(x + .5)
    inner = min(1200, vw - 2 * max(20, vw * .04))
    a = min(560, max(0, inner - 3 * (inner + 28) / 12 if vw > 1100 else inner))
    t, desk = clamp((a - 280) / 280), clamp((vw - 1200) / 240)
    fs, line = near(4 * (14 + 2 * t + 2 * desk)) / 4, 2 * near((22 + 6 * t + 4 * desk) / 2)
    q = line / 2
    return fs, line, max(math.ceil(36 / q), near(42 / q)) * q, max(math.ceil(24 / q), near(28 / q)) * q


def type_css():
    out, last = [f'/* {NOTE}。画面幅ごとの文字の大きさ・行の高さ・字間。swiss-default.js が開くたびに計算していた値を、幅の段にして書いておく */'], None
    for vw in range(240, 1700):
        now = type_at(vw)
        if now == last:
            continue
        fs, line, h2, h3 = last = now
        ls = f'clamp(0px,(100vw - 2*var(--pad) - 350px)*{.01 * fs / 210:.7f},.01em)'
        rule = f':root{{--fs:{fs:g}px;--B:{line}px;--b:{line / 2:g}px;--ls:{ls};--h2-line:{h2:g}px;--h3-line:{h3:g}px}}'
        out.append(rule if vw == 240 else f'@media(min-width:{vw}px){{{rule}}}')
    return '\n'.join(out) + '\n'


# 中身しだいで高さが変わる枠。幅の段ごとに、いちばん高いときの高さ（本文の行の数）
BANDS = [240, 380, 460, 701, 1101, 1260]


def heights_css(src):
    path = f'{AI}/heights.json'
    data = json.loads(src(path))['heights'] if src.exists(path) else {}
    out, was = [f'/* {NOTE}。見本の枠の高さ（本文の行の数）。元は spec/ai/library/heights.json＝scripts/library_heights.py が測った値 */'], {}
    for i, start in enumerate(BANDS):
        now = {sel: v[i] for sel, v in data.items() if v[i] != was.get(sel)}
        was.update(now)
        by = {}
        for sel, n in now.items():
            by.setdefault((n, sel.endswith('.native')), []).append(sel)
        rules = ''.join(f'{",".join(sels)}{{{"height" if fixed else "min-height"}:calc(var(--B)*{n})}}\n' for (n, fixed), sels in sorted(by.items()))
        out.append(rules if start == BANDS[0] else f'@media(min-width:{start}px){{\n{rules}}}')
    return '\n'.join(out) + '\n'


# ---------- ページ
def tree():
    """ページの並び（同じ段の中の左右の順）"""
    return ['index.html', 'foundations/index.html', *(f'{lv}s/{c}.html' for lv, cats in CATEGORIES.items() for c in ('index', *dict(cats))), 'compositions/index.html']


TABOFF = ' tabindex="-1"'


def opts(name, label, pairs, attr='data-sf-filter'):
    """1つだけ選ぶタブの組。空の値が最初の選択"""
    if len(pairs) > MANY:
        raise SystemExit(f'{label}：選択肢が {len(pairs)} 個。{MANY} 個を超えたら、検索つきの一覧にする')
    return (f'<fieldset class="neu-opts" {attr}="{name}"><legend class="neu-label">{esc(label)}</legend>'
            + ''.join(f'<button type="button" class="neu-btn" value="{v}" aria-pressed="{"false" if v else "true"}">{t}</button>' for v, t in pairs) + '</fieldset>')


ARTWORK = '<div class="lib-artwork" aria-hidden="true"><i class="la-tray"><i class="la-raised"></i><i class="la-recess"></i><i class="la-plate"></i><i class="la-accent"></i></i></div>'


# 明るい・暗いのボタン。動きは library.js
THEME = '<button type="button" class="neu-btn" id="theme" data-icon="dark" aria-label="ダークモード" aria-pressed="false"></button>'


class Page:
    def __init__(self, src, path):
        self.src, self.path = src, f'{BENCH}/{path}'
        self.dir = posixpath.dirname(self.path)

    def to(self, rel):
        path, _, frag = rel.partition('#')
        return posixpath.relpath(path, self.dir) + (f'#{frag}' if frag else '')

    def a(self, rel, label, **attrs):
        attrs.setdefault('class', 'neu-link')  # 文中のリンクは彫った字（plugins/neu-kit/relief.css）
        extra = ''.join(f' {k.replace("_", "-")}="{esc(v)}"' for k, v in attrs.items())
        return f'<a href="{esc(self.to(rel))}"{extra}>{label}</a>'

    def file(self, rel, label=None):
        """ファイルへの道。手元でも GitHub でも開ける相対のリンク"""
        return self.a(rel, f'<code>{esc(label or rel)}</code>')

    def colors(self):
        return {c['id']: c for c in json.loads(self.src(SD + 'tokens.json'))['color']['palettes']}

    def fonts(self):
        return re.search(r'<link rel="preconnect".*?display=swap"[^>]*>', self.src(SD + 'head.html'), re.S)[0]

    def panel(self, extra=(), link=BENCH + '/components/navigation.html#component-link', theme=True):
        """調整パネル（1つ）の中身。extra＝前に足すタブ [(id, 名前, 中身, 属性)]。theme＝明るい・暗いのボタンをここに置くか（ギャラリーは上のバーに置く）"""
        colors = self.colors()
        swatch = lambda c: f'<i class="lib-sw" style="--a:{c["primary"]};--b:{c["accent"]}"></i>'
        tune = ('<div class="lib-tune" role="group" aria-label="リンクの彫り">'
                f'<p data-page-nav-skip>続きは{self.a(link, "彫ったリンク")}にある</p>'
                + opts('link', 'リンクの彫り', [('pale', '淡い'), ('', 'ふつう'), ('dark', '濃い')], 'data-view')
                + '<p class="neu-label lib-mode" data-mode aria-live="polite"></p><label class="lib-knob"><span class="neu-label">枠の色</span><input type="color" name="line" value="#c0ffb8"></label>'
                + ''.join(f'<label class="lib-knob"><span class="neu-label">{n}</span><input class="neu-range" type="range" name="{k}" min="0" max="{m}" step="{st}" value="{v}"><b data-out="{k}"></b></label>' for k, n, m, st, v in (('lineW', '枠の太さ', .5, .01, .3), ('lineA', '枠の濃さ', 100, 1, 100), ('shade', '影：黒→色', 100, 1, 0), ('edge', '縁の光', 100, 1, 100), ('blur', '光の広がり', 24, .5, 0)))
                + '<div class="neu-row"><button type="button" class="neu-btn" data-icon="reset" aria-label="この明るさの塗りを既定に戻す"></button></div></div>')
        switch = f'<div class="neu-row">{THEME}</div>' if theme else ''
        looks = (switch + opts('palette', '配色', [('', '段ごと')] + [(i, swatch(c) + esc(re.sub('（.*', '', c['name']))) for i, c in colors.items()], 'data-view')
                 + opts('size', '文字の大きさ', [('small', '小'), ('', '中'), ('large', '大')], 'data-view') + opts('motion', 'ページの動き', [('slow', 'ゆっくり'), ('on', 'ふつう'), ('off', 'なし')], 'data-view'))
        # 調整パネルは1つ。設定の種類はタブで分ける（あずま 2026-12-30）。罫線と部品の中身は plugins/editorial-controls/editor.js が入れる
        kinds = [*extra, ('look', '見た目', looks, ''), ('link', 'リンク', tune, ''), ('grid', '罫線', '', ' data-editorial-slot="grid"'), ('parts', '部品', '', ' data-editorial-slot="parts"'), ('state', '保存', '', '')]
        first = kinds[0][0]
        on = lambda i: 'true' if i == first else 'false'
        return ('<div class="neu-row neu-tabs" role="tablist" aria-label="設定の種類" data-neu-tabs="library-view">'
                 + ''.join(f'<button type="button" class="neu-btn" role="tab" id="vt-{i}" aria-controls="vp-{i}" aria-selected="{on(i)}"{"" if i == first else TABOFF}>{n}</button>' for i, n, _, _ in kinds) + '</div>'
                 + ''.join(f'<div role="tabpanel" id="vp-{i}" aria-labelledby="vt-{i}"{slot}{"" if i == first else " hidden"}>{c}</div>' for i, _, c, slot in kinds))

    def sheets(self, css=()):
        return [SD + 'swiss-default.css', *[c for c in css if c.startswith(SD)], *(NK + f for f in ('neu.css', 'palettes.css', 'shadow.css', 'parts.css')), MP + 'movable-panel.css', FV + 'focus-view.css', PN + 'page-nav.css', AG + 'adjust-guide.css', NK + 'tabs.css', 'plugins/state-json/state-json.css', NK + 'soft.css', NK + 'relief.css', *[c for c in css if not c.startswith(SD)]]

    def scripts(self, js=(), nav=(PN + 'page-nav.js',)):
        found = [SD + 'swiss-mixed.js', NK + 'neu-kit.js', NK + 'soft.js', NK + 'relief.js', NK + 'tabs.js', 'plugins/state-json/state-json.js', MP + 'movable-panel.js', AG + 'adjust-guide.js', FV + 'focus-view.js', *nav, *js, f'{HUMAN}/assets/library.js']
        return list(dict.fromkeys(found))  # 同じファイルを2回読まない（relief.js が2回動き、同じ id が2つできていた。2026-12-30）

    def render(self, title, lead, palette, main, *, css=(), js=(), layout, toc=(), here='', side=''):
        colors, fonts, sheets, scripts = self.colors(), self.fonts(), self.sheets(css), self.scripts(js)
        me = self.path.removeprefix(BENCH + '/')
        nav = ''.join(self.a(f'{BENCH}/{p}', n, **{'class': 'neu-btn'}, **({'aria_current': 'page' if p == me else 'true'} if p == here else {})) for p, n in TABS)
        secs = '<i aria-hidden="true"></i>' + ''.join(f'<a href="#{i}">{esc(n)}</a>' for i, n in toc)
        # いまの場所：入口 › 段。今のページの名前は題にあるので書かない
        up = [] if me == 'index.html' else TABS[:1] + [t for t in TABS if t[0] == here and here != me]
        crumb = '<nav class="pn-crumb" aria-label="いまの場所">' + ''.join(self.a(f'{BENCH}/{p}', n) + '<span aria-hidden="true">›</span>' for p, n in up) + '</nav>' if up else ''
        panel = self.panel()
        # 表紙：題と、盆と板の絵。中のページ：左に道と同じ段のページ、右に題と中身（DC#018 の A・B）
        heading = f'<hgroup><h1 data-page-title><b class="neu-press">{esc(title)}</b><span>.</span></h1><p>{esc(lead)}</p></hgroup>'
        if me == 'index.html':
            top = f'<div class="hero lib-hero"><div class="wrap g12">{heading}{ARTWORK}</div></div>\n<main class="wrap g12 art lib-art">'
            body = main
        else:
            top = f'<main class="wrap g12 art lib-art">\n<aside class="rail lib-rail">{crumb}{side}</aside>'
            body = f'<div class="lib-main"><div class="hero lib-hero">{heading}</div>\n{main}</div>'
        links = '\n'.join(f'<link rel="stylesheet" href="{self.to(f)}">' for f in (*sheets, f'{HUMAN}/assets/library-type.css', f'{HUMAN}/assets/library.css', f'{HUMAN}/assets/library-heights.css', f'{HUMAN}/assets/library-palettes.css', f'{HUMAN}/assets/simulated-states.css'))
        return f"""<!doctype html>
<!-- {NOTE} -->
<html lang="ja" data-palette="{palette[0]}" data-neu="soft"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}{'' if title == 'Design Library' else ' — Design Library'}</title>
<meta name="swiss:palette" content="{palette[0]} {esc(palette[1])}">
<meta name="swiss:layout" content="{esc(layout)}">
{fonts}
{links}
<style>:root{{--band:{colors[palette[0]]['primary']};--or:{colors[palette[0]]['accent']}}}</style>
<link rel="expect" href="#lib-end" blocking="render">
<script>window.PAGE_NAV={json.dumps(dict(root=self.to(BENCH) + '/', pages=tree()), separators=(',', ':'))}</script>
<script src="{self.to(f'{HUMAN}/assets/library-view.js')}"></script>
<script src="{self.to(PN + 'page-moves.js')}"></script>
{''.join(f'<script defer blocking="render" src="{self.to(f)}"></script>' + chr(10) for f in scripts)}</head>
<body>
<header class="ui neu-app pn-bar" data-focus-hide><div class="pn-tabs"><nav aria-label="ライブラリの段">{nav}</nav><button type="button" class="neu-btn" id="view-open" data-icon="settings" aria-label="調整パネル" aria-controls="view" aria-expanded="false"></button></div>
<nav class="pn-toc" aria-label="このページの目次">{secs}</nav></header>
<aside class="ui neu-app neu-panel lib-panel" id="view" aria-label="調整パネル" data-movable="library-view" data-guide data-focus-hide data-editorial="library" hidden>{panel}</aside>
{top}
{body}
<footer class="lib-foot" id="lib-end" data-swiss-role="caption">クラやん（claude-code）・2026-12-28 ／ 配色 {palette[0]}：{esc(palette[1])} ／ {self.file(f'{AI}/README.md', 'AI 用の読み方')}</footer>
</main>
</body></html>
"""


def status(e, verdict):
    mark, word = IMPL[e['implementation']]
    v = verdict[1]
    how = f"（{'・'.join(v['engines'])}）" if v and verdict[0] == 'passed' else ''
    return f'<li>実装 <b>{mark} {word}</b></li>' + ('' if e['implementation'] == 'planned' else f'<li>確認 <b>{VERIFY[verdict[0]]}</b>{esc(how)}</li>')


def side(p, entries, lv):
    """左の列：同じ段のページ（今のページに印）と、この段の数"""
    es = [e for e in entries if e['level'] in lv]
    cats = CATEGORIES.get(lv[0], [])
    here = lambda c: ' class="on" aria-current="page"' if p.path == f'{BENCH}/{lv[0]}s/{c}.html' else ''
    links = ''.join(f'<li><a href="{esc(p.to(f"{BENCH}/{lv[0]}s/{c}.html"))}"{here(c)}>{esc(n)}</a></li>' for c, n in cats)
    tally = '　'.join(f'{IMPL[k][0]} {IMPL[k][1]} {n}' for k in IMPL if (n := sum(e['implementation'] == k for e in es)))
    return (f'<nav class="toc" aria-label="{esc(LEVELS[lv[0]][0])}の分類"><ol>{links}</ol></nav>' if links else '') + f'<p class="lib-tally" data-swiss-role="caption">見本 {len(es)}<br>{tally}</p>'


def sample_items():
    """構成の見本に入れる中身：カタログの「情報の型」から本物を使う"""
    out = []
    for f in ('ui', 'section', 'layout'):
        items = json.loads((ROOT / f'data/info/{f}.v0.json').read_text(encoding='utf-8'))
        out += [x for x in items if x['granularity'] in ('component', 'section', 'page')][:5]
    return '\n'.join(f'      <li data-sf-item data-size="{x["granularity"]}" data-sf-text="{esc(x["id"])}"><b>{esc(x["name"])}</b>　{esc(x["summary"].split("。")[0])}</li>' for x in out)


def fixture(src, e, kind='default', p=None):
    """見本の HTML。p（置くページ）を渡すと、見本の中の仮の道（../assets・../index.html）を、そのページからの道に直す"""
    html = src(f"{AI}/{e['fixtures'][kind]}").rstrip('\n')
    if p:
        html = html.replace('"../assets/', f'"{p.to(HUMAN + "/assets")}/').replace('"../index.html"', f'"{p.to(BENCH + "/index.html")}"')
    return html.replace('{{items}}', sample_items()).replace('<ul data-sf-list>', '<ul data-sf-list class="sample-list">') if '{{items}}' in html else html


def native(e, html):
    doc = f'<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="color-scheme" content="light dark"><title>{esc(e["name"])}</title><body>{html}</body></html>'
    # 自前の固定の HTML だけを入れる。動きの要る見本は、閉じ込めても意味が無い（同じ場所＋スクリプト可）ので sandbox を付けない
    box = '' if e.get('scripted') else ' sandbox="allow-same-origin allow-popups"'
    return (f'<div><p class="stage-name" data-swiss-role="caption"><b>ブラウザそのまま</b>　CSS なし。OS とブラウザで変わる</p>'
            f'<iframe class="native" data-grid-ignore loading="lazy"{box} title="{esc(e["name"])}：ブラウザそのまま" srcdoc="{esc(doc)}"></iframe></div>')


def entry_html(p, e, by_id, verdict):
    src, neu = p.src, e['surface'] == 'neu'
    stage = lambda html, extra='': f'<div class="stage {"ui neu-app" if neu else "prose"}" data-page-nav-skip{extra}>\n{html}\n</div>'
    parts = [f'<section class="entry" id="{anchor(e)}" data-entry="{e["id"]}"><div class="prose"><h2>{esc(e["name"])}</h2><p>{esc(e["purpose"])}</p>'
             f'<ul class="lib-status" data-swiss-role="caption">{status(e, verdict)}{f'<li><code>{esc(e["semantic"])}</code></li>' if e["semantic"] != "—" else ""}</ul></div>']
    fx = e.get('fixtures', {})
    if fx:
        html = fixture(src, e, p=p)
        name = '見た目だけ。押しても切り替わらない' if e.get('static') else 'あずまの既定' if e.get('compare') else '触って試せる' if neu else '実物'
        own = f'<div><p class="stage-name" data-swiss-role="caption"><b>{name}</b></p>{stage(html, " inert" if e.get("static") else "")}</div>'
        wide = ' wide' if e.get('wide') else ''
        parts.append(f'<div class="compare{wide}">{own}{native(e, html) if e.get("compare") else ""}</div>')
        if 'states' in fx:
            parts.append(f'<div class="compare wide"><div><p class="stage-name" data-swiss-role="caption"><b>状態を並べた見本</b>　見た目だけを再現。押せない</p>{stage(fixture(src, e, "states", p), " inert data-simulated")}</div></div>')
        if 'context' in fx:
            parts.append(f'<div class="compare wide"><div><p class="stage-name" data-swiss-role="caption"><b>使う場面</b></p>{stage(fixture(src, e, "context", p))}</div></div>')
    ref = lambda i: p.a(f'{BENCH}/{page_of(by_id[i])}#{anchor(by_id[i])}', esc(by_id[i]['name']) + f'（{LEVELS[by_id[i]["level"]][0]}）')
    back = [x['id'] for x in by_id.values() if e['id'] in x.get('related', []) and x['id'] not in e.get('related', [])]
    rows = [('種類', '・'.join(map(esc, e.get('variants', [])))), ('状態', '・'.join(STATES[s] for s in e.get('states', []))), ('使う所', esc(e.get('use', ''))), ('操作', esc(e.get('interaction', ''))),
            ('守ること', esc(e.get('a11y', ''))), ('足りない所', esc(e.get('gap', ''))),
            ('関係', '、'.join(ref(i) for i in e.get('related', []) + back)),
            ('設計の型', '、'.join(p.a(catalog()[x][1], esc(catalog()[x][0])) + f' <code>{x}</code>' for x in e.get('patterns', []))),
            ('正本', p.file(e['source']['file']) if e['source'].get('file') else ''),
            ('使っている所', '、'.join(p.file(u['file']) for u in e.get('used_by', [])))]
    parts.append('<div class="prose"><dl>' + ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in rows if v) + '</dl>')
    if fx:
        loads = '\n'.join(e['imports'])
        soft = '<p>この画面の丸い見た目は、柔らかい版（あずまの既定）。<code>data-neu="soft"</code> を付けて、soft.css と soft.js も読む。付けなければ Neu Kit の既定になる</p>' if neu else ''
        parts.append(f'<details><summary>写して使う HTML</summary><pre tabindex="0" aria-label="{esc(e["name"])}の HTML"><code>{esc(src(AI + "/" + fx["default"]).rstrip())}</code></pre><p>先に読むファイル</p><pre tabindex="0" aria-label="読むファイル"><code>{esc(loads)}</code></pre>{soft}</details>')
    return '\n'.join(parts) + '</div></section>'


def listing(p, entries, verdict, title, tag='h3', group='', ident=''):
    rows = ''.join(f'<li data-sf-item data-level="{e["level"]}" data-impl="{e["implementation"]}" data-sf-text="{esc(e["id"] + " " + e["semantic"] + " " + e["purpose"])}">'
                   f'<span>{p.a(f"{BENCH}/{page_of(e)}#{anchor(e)}", esc(e["name"]))}</span><span>{esc(e["purpose"])}</span><span>{IMPL[e["implementation"]][0]} {IMPL[e["implementation"]][1]}</span></li>\n' for e in entries)
    return f'<div class="lib-group"{" data-sf-group" if group else ""}{f' id="{ident}"' if ident else ""}><{tag}>{title}</{tag}><ul class="lib-list" data-swiss-role="table-cell">\n{rows}</ul></div>'


def counts_table(p, entries, verdict):
    rows = []
    for lv, (name, *_ ) in LEVELS.items():
        es = [e for e in entries if e['level'] == lv]
        n = lambda k: sum(e['implementation'] == k for e in es)
        ok = sum(verdict[e['id']][0] == 'passed' for e in es)
        redo = sum(verdict[e['id']][0] in ('stale', 'failed') for e in es)
        home = {'foundation': 'foundations/index.html', 'element': 'elements/index.html', 'component': 'components/index.html'}.get(lv, 'compositions/index.html' + ('#types' if lv == 'template' else ''))
        rows.append(f'<tr data-level="{lv}"><th scope="row">{p.a(f"{BENCH}/{home}", name)}</th>' + ''.join(f'<td class="n">{v}</td>' for v in (n('implemented'), n('partial'), n('planned'), f'{ok}（要再確認 {redo}）' if redo else ok)) + '</tr>')
    return ('<table id="counts"><caption>いまの状態（件数）</caption><thead><tr><th scope="col">段</th>'
            + ''.join(f'<th scope="col" class="n">{h}</th>' for h in ('● あり', '△ 一部', '○ まだ', '確認済み')) + '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table>')


def foundations(p, entries):
    src = p.src
    tokens, neu_js = json.loads(src(SD + 'tokens.json')), src(NK + 'neu-kit.js')
    icons = re.findall(r"^ (\w+):'(<.*?)'(?:,|$)", neu_js, re.M)
    type_rows = ''.join(f'<div class="type-row"><small>{esc(label)}</small><div class="{cls}">{html}</div></div>' for label, cls, html in (
        ('要約 .lead', 'prose', '<p class="lead">文字だけで、順番が分かる。</p>'), ('本文 p', 'prose', '<p>本文は、行の高さを基準に組む。Roboto Mono と Zen Kaku Gothic New。</p>'),
        ('節 h2', 'prose', '<h2>行送りの単位</h2>'), ('小見出し h3', 'prose', '<h3>半分の行</h3>'), ('注 small', 'prose', '<p><small>注と図の説明</small></p>')))
    return {
        'foundation.typography': f'<div class="type-rows">{type_rows}</div>',
        'foundation.color': '<ul class="swatches" data-swiss-role="caption">' + ''.join(f'<li><span aria-hidden="true"><i style="background:{c["paper"]}"></i><i style="background:{c["primary"]}"></i><i style="background:{c["accent"]}"></i></span>{esc(re.sub("（.*", "", c["name"]))}<br><small>{c["id"]}</small></li>' for c in tokens['color']['palettes']) + '</ul>',
        'foundation.elevation': '<ul class="shadows" data-swiss-role="caption">' + ''.join(f'<li style="box-shadow:var(--sh-{n})"><b>--sh-{n}</b><br><small>{t}</small></li>' for n, t in ((1, 'カード・表・コード'), (2, '図・写真・紙面'), (3, '主役・浮いた窓'))) + '</ul>',
        'foundation.icons': '<ul class="icons" data-swiss-role="caption">' + ''.join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true">{body}</svg>{name}</li>' for name, body in icons) + '</ul>',
    }


def plain_entry(p, e, by_id, verdict, demo=''):
    """基礎と型：実物は別のページにあるので、短い説明と道だけ"""
    html = entry_html(p, e, by_id, verdict)
    if e.get('link'):
        html = html.replace('<ul class="lib-status">', f'<p>{p.a(e["link"], "実物を開く")}</p><ul class="lib-status">', 1)
    return html.replace('</ul></div>', '</ul>' + demo + '</div>', 1)


def build(pending=None):
    """{相対パス: 中身}"""
    src = Source(pending)
    entries = load(src)
    bad = problems(entries, src)
    if bad:
        raise SystemExit('Design Library の台帳：\n' + '\n'.join(bad))
    by_id, verdict = {e['id']: e for e in entries}, verdicts(entries, src)
    out = {f'{HUMAN}/assets/library-type.css': type_css(), f'{HUMAN}/assets/library-heights.css': heights_css(src), f'{HUMAN}/assets/simulated-states.css': simulated(src), f'{HUMAN}/assets/library-palettes.css': f'/* {NOTE}。「調整パネル」で配色を選んだときの、帯と点の色 */\n' + ''.join(f':root[data-pick][data-palette={c["id"]}]{{--band:{c["primary"]};--or:{c["accent"]}}}\n' for c in json.loads(src(SD + 'tokens.json'))['color']['palettes'])}
    of = lambda lv, cat=None: [e for e in entries if e['level'] == lv and cat in (None, e['category'])]

    # 要素・部品：段の入口と、分類ごとのページ
    for lv, cats in CATEGORIES.items():
        name, lead, *palette = LEVELS[lv]
        p = Page(src, f'{lv}s/index.html')
        main = '<div class="lib prose">' + ''.join(listing(p, of(lv, c), verdict, p.a(f'{BENCH}/{lv}s/{c}.html', esc(n)), 'h2', ident=f'group-{c}') for c, n in cats) + '</div>'
        out[p.path] = p.render(name, lead, palette, main, layout='P06 一覧から選ぶページなので索引', here=f'{lv}s/index.html', toc=[(f'group-{c}', n) for c, n in cats], side=side(p, entries, [lv]))
        for c, n in cats:
            p, es = Page(src, f'{lv}s/{c}.html'), of(lv, c)
            imports = [f for e in es for f in e['imports']]
            css = list(dict.fromkeys(f for f in imports if f.endswith('.css') and f != SD + 'swiss-default.css' and not f.startswith(NK)))
            js = list(dict.fromkeys(f for f in imports if f.endswith('.js') and f not in (SD + 'swiss-default.js', NK + 'neu-kit.js', 'plugins/table-fit/table-fit.js')))
            lead2 = {'forms': '記事の中で使う入力。道具としての操作には「部品」を使う'}.get(c, f'{name}の見本。あずまの既定と、ブラウザそのままを並べる' if lv == 'element' else f'{name}の見本。まだ無い物も、そう書いて並べる')
            out[p.path] = p.render(n, lead2, palette, '<div class="lib">' + '\n'.join(entry_html(p, e, by_id, verdict[e['id']]) for e in es) + '</div>', css=css, js=js, layout='P01 見本を上から順に読むページ', toc=[(anchor(e), e['name']) for e in es], here=f'{lv}s/index.html', side=side(p, entries, [lv]))

    # 基礎
    p, name = Page(src, 'foundations/index.html'), LEVELS['foundation']
    demo, es = foundations(p, entries), of('foundation')
    out[p.path] = p.render(name[0], name[1], name[2:], '<div class="lib">' + '\n'.join(plain_entry(p, e, by_id, verdict[e['id']], demo.get(e['id'], '')) for e in es) + '</div>', layout='P01 決まりを順に読むページ', toc=[(anchor(e), e['name']) for e in es], here='foundations/index.html', side=side(p, entries, ['foundation']))

    # 構成と型
    p, name = Page(src, 'compositions/index.html'), LEVELS['composition']
    comps, types = of('composition'), of('template')
    sf = ['plugins/search-filter/search-filter.css'], ['plugins/search-filter/search-filter.js']
    main = '<div class="lib">' + '\n'.join(entry_html(p, e, by_id, verdict[e['id']]) for e in comps) + '<div id="types"></div>' + '\n'.join(plain_entry(p, e, by_id, verdict[e['id']]) for e in types) + '</div>'
    out[p.path] = p.render('構成と型', '部品を組んで用事を済ませる形と、ページの出発点', name[2:], main, css=sf[0], js=sf[1], layout='P01 実物を試してから型を選ぶページ', toc=[(anchor(e), e['name']) for e in comps + types], here='compositions/index.html', side=side(p, entries, ['composition', 'template']))

    # 入口
    p = Page(src, 'index.html')
    arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
    door = lambda lv, name, lead: p.a(f'{BENCH}/{lv}s/index.html', f'<b>{name}</b><span>{lead}</span>{arrow}', **{'class': 'lib-door'})
    jumps = lambda lv: f'<p>{LEVELS[lv][0]}：' + '、'.join(p.a(f'{BENCH}/{lv}s/{c}.html', esc(n)) for c, n in CATEGORIES[lv]) + '</p>'
    groups = ''.join(listing(p, of(lv), verdict, LEVELS[lv][0], group='y') for lv in ('element', 'component', 'composition', 'template', 'foundation'))
    main = f"""<div class="lib lib-wide">
<div class="prose"><h2 id="doors">段を選ぶ</h2><div class="lib-doors">{door('foundation', *LEVELS['foundation'][:2])}{door('element', *LEVELS['element'][:2])}{door('component', *LEVELS['component'][:2])}{door('composition', '構成と型', '部品を組んだ場面と、ページの出発点')}</div>
<div class="lib-jumps">{jumps('element')}{jumps('component')}</div></div>
<div class="lib-lower"><div class="prose lib-state"><h2 id="state">いまの状態</h2><div class="tbl" tabindex="0" role="group" aria-label="いまの状態">{counts_table(p, entries, verdict)}</div></div>
<div class="prose lib-find" data-search-filter><h2 id="find">探す</h2>
<search class="ui neu-app sf" aria-label="見本を探す">
<label class="sf-query neu-field" data-icon="search"><span class="neu-label">言葉</span><input class="neu-input" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" data-sf-query></label>
<button type="button" class="neu-btn" data-icon="close" aria-label="言葉を消す" data-sf-clear></button>
{opts('level', '段', [('', 'すべて')] + [(k, v[0]) for k, v in LEVELS.items()])}
{opts('impl', '実装', [('', 'すべて')] + [(k, v[1]) for k, v in IMPL.items() if k != 'deprecated'])}
<button type="button" class="neu-btn" data-icon="reset" data-sf-reset>戻す</button>
<output class="neu-label" data-sf-count></output>
</search>
<div class="lib-sheet">{groups}<p data-sf-empty hidden>合う物が無い。言葉を短くするか、「戻す」を押す。</p></div>
</div></div></div>"""
    out[p.path] = p.render('Design Library', '実物を見て、そのまま使う', INDEX_PALETTE, main, css=sf[0], js=sf[1], layout='P06 一覧から選ぶ入口なので索引', here='index.html', toc=[('doors', '段を選ぶ'), ('state', 'いまの状態'), ('find', '探す')])

    # 人が見る入口＝ギャラリー（DC#022）。build_gallery はこのファイルを読むので、使うときに読み込む
    sys.modules.setdefault('build_library', sys.modules[__name__])
    import build_gallery
    out.update(build_gallery.build(src, entries))

    # AI の目次：段 → 台帳のファイル → [id, 使うとき, 実装, 確認]
    short = {'implemented': 'yes', 'partial': 'partial', 'planned': 'planned', 'deprecated': 'deprecated'}
    files = {}
    for e in entries:
        files.setdefault(e['_file'], []).append([e['id'].split('.', 1)[1], e['purpose'], short[e['implementation']], verdict[e['id']][0]])
    head = {'about': 'Design Library の目次（生成物）。読み方は README.md。詳しい記録は entries/<file>、写す HTML は fixtures/<level>.<name>.html',
            'row': ['name（id は <level>.<name>）', 'purpose', 'implementation', 'verification'], 'level_of_file': 'ファイル名の先頭（elements-text.json → element）'}
    body = ',\n'.join(f' {json.dumps(f)}:[\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + ']' for f, rows in files.items())
    out[f'{AI}/index.json'] = json.dumps(head, ensure_ascii=False, indent=1)[:-2] + ',\n "entries":{\n' + body + '}\n}\n'
    return out


if __name__ == '__main__':
    src = Source()
    found = problems(load(src), src)
    print('\n'.join(found) if found else f'Design Library の台帳：{len(load(src))} 件 OK')
    sys.exit(bool(found))
