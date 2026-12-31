"""Design Library の検査（クラやん claude-code 2026-12-27・ai-brains #018）。

  python scripts/test_library.py --static       リンク・節・id・件数だけ（ブラウザ無し。標準の Python で動く）
  python scripts/test_library.py [--out 結果.json]   ブラウザで全部。BROWSER=webkit で WebKit、CHROME=<道すじ> で手元の Chrome
  python scripts/test_library.py --merge 結果.json…  結果を spec/ai/library/verification.json に入れる（そのあと build_apps.py）

「確認済み」にするのは、見本（fixtures）が実際に開いて動いた物と、実物のページが開いた型だけ。
見ていない物は未確認のまま。画面の幅・明るさ・配色ごとの見た目の良し悪しは、機械では見ていない。
"""
import json, os, re, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_library as lib

ROOT, ENGINE = lib.ROOT, os.environ.get('BROWSER', 'chromium')
HUMAN = ROOT / lib.BENCH  # 1件ずつ開いて確かめるのは検査台。人が見るギャラリーは test_gallery.py
SRC = lib.Source()
ENTRIES = lib.load(SRC)
PAGES = sorted(p.relative_to(HUMAN).as_posix() for p in HUMAN.rglob('*.html'))
SIZES = [(390, 844), (820, 1180), (1280, 900)]


# ---------- ブラウザ無し
class Doc(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.refs, self.tags = [], [], []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if a.get('id'):
            self.ids.append(a['id'])
        self.refs += [a[k] for k in ('href', 'src', 'poster') if a.get(k)]


def static():
    bad, docs = [], {p: Doc((HUMAN / p).read_text(encoding='utf-8')) for p in PAGES}
    ids = lambda path: set(Doc(path.read_text(encoding='utf-8')).ids)
    for p, d in docs.items():
        text = (HUMAN / p).read_text(encoding='utf-8')
        bad += [f'{p}: id が重複 {i}' for i in sorted({i for i in d.ids if d.ids.count(i) > 1})]
        if 'base64,' in text:
            bad.append(f'{p}: Base64 が入っている')
        for ref in d.refs:
            if re.match(r'[a-z]+:|//', ref):
                if not ref.startswith('https://fonts.g'):
                    bad.append(f'{p}: 外のアドレス {ref}')
                continue
            path, _, frag = ref.partition('#')
            target = (HUMAN / p).parent.joinpath(path).resolve() if path else HUMAN / p
            if not target.is_file():
                bad.append(f'{p}: {ref} が無い')
            elif frag and target.suffix == '.html' and frag not in ids(target):
                bad.append(f'{p}: {ref} の節が無い')
    # 台帳の全部が、決まったページに1回ずつ出る
    where = {}
    for p, d in docs.items():
        for tag, a in d.tags:
            if 'data-entry' in a:
                where.setdefault(a['data-entry'], []).append(p)
    for e in ENTRIES:
        if where.get(e['id']) != [lib.page_of(e)]:
            bad.append(f"{e['id']}: 出ているページが {where.get(e['id'])}")
    bad += [f'{i}: 台帳に無いのに出ている' for i in sorted(set(where) - {e['id'] for e in ENTRIES})]
    # 入口の一覧・件数の表・AI の目次が台帳と合う
    front = (HUMAN / 'index.html').read_text(encoding='utf-8')
    if front.count('data-sf-item') != len(ENTRIES) or 'data-search-filter' not in front:
        bad.append('入口の一覧の件数が台帳と違う')
    for lv in lib.LEVELS:
        cells = [int(re.match(r'\d+', c)[0]) for c in re.findall(r'<td class="n">([^<]*)', re.search(rf'<tr data-level="{lv}">(.*?)</tr>', front, re.S)[1])]
        want = [sum(e['level'] == lv and e['implementation'] == k for e in ENTRIES) for k in ('implemented', 'partial', 'planned')]
        if cells[:3] != want:
            bad.append(f'件数の表：{lv} が {cells[:3]}、台帳は {want}')
    index = json.loads(SRC(f'{lib.AI}/index.json'))['entries']
    if sum(map(len, index.values())) != len(ENTRIES):
        bad.append('index.json の件数が台帳と違う')
    if len(SRC(f'{lib.AI}/index.json').encode()) > 10240:
        bad.append('index.json が 10KB を超えた')
    return bad


# ---------- ブラウザ
SHADOW = r'''()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),px=v=>{cv.clearRect(0,0,1,1);cv.fillStyle='#000';cv.fillStyle=v.trim();cv.fillRect(0,0,1,1);return [...cv.getImageData(0,0,1,1).data]},rgb=v=>px(v).join(),
 lum=v=>px(v).slice(0,3).map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};const dir=s=>{if(!s||s==='none')return 'flat';/* 縁の光（内側 2px までの細い線）は、向きに数えない */const p=s.replace(/\([^)]*\)/g,'').split(',').filter(x=>/[1-9]/.test(x)).filter(x=>!(/inset/.test(x)&&(x.match(/-?[\d.]+px/g)||[]).every(v=>Math.abs(parseFloat(v))<=2)));
   if(!p.length)return 'flat';const n=p.filter(x=>/inset/.test(x)).length;return n===p.length?'in':n?'mix':'up'};
 const bad=[],push=(e,m)=>bad.push([e.closest('[data-entry]')?.dataset.entry||'',m]);
 for(const e of document.querySelectorAll('.neu-app .neu-btn,.neu-app .neu-select')){const c=getComputedStyle(e);if(!e.offsetWidth)continue;
  const on=['aria-pressed','aria-selected','aria-expanded'].some(a=>e.getAttribute(a)==='true')||!!e.getAttribute('aria-current')||e.dataset.sim==='active',group=!!e.closest('.neu-opts'),want=e.disabled||group?'flat':on?'in':'up',got=dir(c.boxShadow);
  if(got!==want)push(e,`${(e.textContent||e.getAttribute('aria-label')).trim().slice(0,12)}：影は ${want} のはずが ${got}`);
  /* オン：単体と、いまのページは、アクセントの塗り。文字との明暗差は 4.5 以上。組の中は、つまみ（下）で見る */
  if(on&&!group&&e.dataset.sim!=='active'){if(rgb(c.backgroundColor)!==rgb(c.getPropertyValue('--neu-acc')))push(e,`オンの塗りがアクセントでない ${c.backgroundColor}`);if(ratio(c.color,c.backgroundColor)<4.5)push(e,`オンの文字が読みにくい ${ratio(c.color,c.backgroundColor).toFixed(2)}`)}}
 for(const e of document.querySelectorAll('.neu-input')){const c=getComputedStyle(e);if(!e.offsetWidth)continue;if(dir(c.boxShadow)!=='in')push(e,'入力欄がへこんでいない');if(/gradient/.test(c.backgroundImage))push(e,'入力欄に、オンの線が付いている')}
 for(const e of document.querySelectorAll('.lib-find select,.lib-panel select'))push(e,'端末の選択欄を使っている');
 for(const e of document.querySelectorAll('.neu-opts')){const on=e.querySelectorAll('[aria-pressed=true]');if(on.length!==1){push(e,'選んだ物が1つでない');continue}if(!e.offsetWidth)continue;
  /* へこんだ溝の中を、浮いたつまみが、選んだ物の所にある */
  const well=getComputedStyle(e,'::before'),th=getComputedStyle(e,'::after'),b=on[0],q=getComputedStyle(b),r=b.getBoundingClientRect(),o=e.getBoundingClientRect(),m=new DOMMatrix(th.transform);
  if(dir(well.boxShadow)!=='in')push(e,'選ぶ組の溝がへこんでいない');if(dir(th.boxShadow)!=='up')push(e,'つまみが浮いていない');
  if(Math.abs(m.e-(r.left-o.left))>1||Math.abs(m.f-(r.top-o.top))>1||Math.abs(parseFloat(th.width)-r.width)>1||Math.abs(parseFloat(th.height)-r.height)>1)push(e,`つまみが、選んだ物の所に無い ${[m.e,m.f,th.width,th.height]} ≠ ${[r.left-o.left,r.top-o.top,r.width,r.height]}`);
  if(+q.fontWeight<700||rgb(q.color)!==rgb(q.getPropertyValue('--neu-acc')))push(e,'選んだ物の文字が、太いアクセントの色でない')}
 for(const e of document.querySelectorAll('.stage .neu-card,.stage .neu-sheet'))if(dir(getComputedStyle(e).boxShadow)==='in')push(e,'紙がへこんでいる');
 return bad}'''
LAYOUT = r'''()=>{const bad=[],push=(e,m)=>bad.push([e.closest('[data-entry]')?.dataset.entry||'',m]),r=e=>e.getBoundingClientRect();
 const over=document.documentElement.scrollWidth-innerWidth;if(over>0)bad.push(['',`横に ${over}px はみ出す`]);
 const main=document.querySelector('main'),room=innerWidth>1100?.6:.85;
 for(const e of document.querySelectorAll('.lib'))if(r(e).width<r(main).width*room)push(e,`本文の列が細すぎる ${Math.round(r(e).width)}px`);
 for(const e of document.querySelectorAll('.stage')){if(r(e).height<20||!e.children.length)push(e,'見本が空');
   if(e.scrollWidth>e.clientWidth+1)push(e,`見本が ${e.scrollWidth-e.clientWidth}px はみ出す`)}
 for(const e of document.querySelectorAll('.stage input,.stage select,.stage textarea,.lib-find input,.lib-find select'))if(!e.labels?.length&&!e.getAttribute('aria-label'))push(e,'入力に名前が無い');
 for(const e of document.querySelectorAll('button'))if(!(e.textContent.trim()||e.getAttribute('aria-label')))push(e,'ボタンに名前が無い');
 for(const e of document.querySelectorAll('.neu-btn[data-icon]'))if(!e.querySelector('svg'))push(e,'絵が入っていない');
 for(const e of document.querySelectorAll('img'))if(!e.complete||!e.naturalWidth)push(e,'画像が出ていない');
 for(const e of document.querySelectorAll('iframe.native')){const d=e.contentDocument;if(!d?.body?.childElementCount)push(e,'ブラウザそのままの見本が空');else if(d.querySelector('link,style'))push(e,'ブラウザそのままの見本に CSS が入っている')}
 for(const e of document.querySelectorAll('[data-simulated]'))if(!e.inert||!/再現/.test(e.previousElementSibling.textContent))push(e,'再現の見本に断りが無いか、押せてしまう');
 if(matchMedia('(pointer:coarse)').matches)for(const e of document.querySelectorAll('.neu-btn'))if(e.offsetWidth&&e.offsetHeight<44)push(e,`指で押す高さが ${e.offsetHeight}px`);
 return bad}'''
TYPE = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'fontFeatureSettings', 'textIndent', 'textDecorationLine', 'textTransform']


def engine(p):
    kind, kw = getattr(p, ENGINE), {}
    if os.environ.get('CHROME') and ENGINE == 'chromium':
        kw['executable_path'] = os.environ['CHROME']
    return kind.launch(**kw)


class Tab:
    """1つのページを開いて、落ちた検査を (見本の id, 何が) で貯める"""
    def __init__(self, browser, size, dark=False, url=None, page='index.html'):
        self.ctx = browser.new_context(viewport=dict(width=size[0], height=size[1]), color_scheme='dark' if dark else 'light', has_touch=size[0] < 1000, reduced_motion='reduce')
        self.ctx.set_default_timeout(8000)
        self.p, self.tag, self.bad, self.errors = self.ctx.new_page(), f'{page} {size[0]}{" 暗" if dark else ""}', [], []
        self.p.on('pageerror', lambda e: self.errors.append(str(e)))
        self.p.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text + str(m.location) else None)
        self.p.goto(url or (HUMAN / page).as_uri(), wait_until='domcontentloaded', timeout=30000)  # 開く時間は合否に数えない（混んだ CI で8秒を超えた）
        # 欧文・漢字の大きさをそろえた書体（swiss-mixed.js）が入り終わるまで待つ。途中で比べると、書体の並びが違って見える
        try:
            self.p.wait_for_function("()=>document.documentElement.dataset.face===undefined||document.documentElement.dataset.faceReady!==undefined", timeout=20000)
        except Exception:
            self.bad.append(('', f'{self.tag} ▸ 書体の読み込みが終わらない'))
        self.p.evaluate("async()=>{for(const f of document.querySelectorAll('iframe'))f.loading='eager';await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))]);for(let i=0;i<80&&[...document.querySelectorAll('iframe.native')].some(f=>!f.contentDocument?.body?.childElementCount);i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,250))}")

    def ok(self, entry, what, cond):
        if not cond:
            self.bad.append((entry, f'{self.tag} ▸ {what}'))

    def run(self, js):
        self.bad += [(e, f'{self.tag} ▸ {m}') for e, m in self.p.evaluate(js)]

    def at(self, entry, css=''):
        return self.p.locator(f'[data-entry="{entry}"] .stage:not([data-simulated]) {css}')

    def close(self):
        self.bad += [('', f'{self.tag} ▸ JS のエラー：{e[:200]}') for e in self.errors]
        self.ctx.close()
        return self.bad


def looks(size, dark, pages):
    """全ページ：横はみ出し・列の幅・名前・影の向き・（PC の明るい画面では）別の配色"""
    from playwright.sync_api import sync_playwright
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        for page in pages:
            t = Tab(b, size, dark, page=page)
            t.run(LAYOUT)
            t.run(SHADOW)
            t.ok('', '明るさが端末の設定と違う', t.p.evaluate("matchMedia('(prefers-color-scheme:dark)').matches===(document.getElementById('theme').getAttribute('aria-pressed')==='true')"))
            if size[0] == 1280 and not dark and page.startswith('components/'):
                acc = "getComputedStyle(document.querySelector('.neu-app')).getPropertyValue('--neu-acc').trim()"
                seen = set()
                for c in json.loads(SRC(lib.SD + 'tokens.json'))['color']['palettes']:
                    t.p.evaluate('i=>{document.documentElement.dataset.palette=i}', c['id'])
                    seen.add(t.p.evaluate(acc))
                    t.p.wait_for_timeout(200)
                    t.run(SHADOW)
                t.ok('', f'配色を替えても色が変わらない {seen}', len(seen) >= 5)
            bad += t.close()
        b.close()
    return bad


def baseline(_):
    """記事エディターの既定（article_html.page の土台）と、要素の見本の文字組みが同じか"""
    from playwright.sync_api import sync_playwright
    import article_html
    bad = []
    es = [e for e in ENTRIES if e['level'] == 'element' and e['category'] != 'forms' and lib.SD + 'swiss-elements.css' not in e['imports'] and 'hero' not in lib.fixture(SRC, e)]
    body = ''.join(f'<div class="prose" data-base="{e["id"]}">{lib.fixture(SRC, e)}</div>' for e in es)
    read = f'''([root,props])=>[...root.querySelectorAll('*')].filter(x=>!x.closest('svg')).map(x=>[x.tagName,...props.map(k=>getComputedStyle(x)[k])].join('|'))'''
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        b = engine(pw)
        f = Path(tmp) / 'base.html'
        f.write_text(article_html.page('基準', '比べるため', body), encoding='utf-8')
        for size in SIZES:
            base = Tab(b, size, url=f.as_uri(), page='基準')
            base.errors.clear()  # 見本の画像の道が違うだけ
            tabs = {}
            for e in es:
                t = tabs.setdefault(e['category'], None) or Tab(b, size, page=lib.page_of(e))
                tabs[e['category']] = t
                here = t.p.evaluate(f'''([id,props])=>({read})([document.querySelector(`[data-entry="${{id}}"] .stage`),props])''', [e['id'], TYPE])
                there = base.p.evaluate(f'''([id,props])=>({read})([document.querySelector(`[data-base="${{id}}"]`),props])''', [e['id'], TYPE])
                diff = [f'{x} ≠ {y}' for x, y in zip(here, there) if x != y]
                t.ok(e['id'], f'文字組みが記事エディターと違う：{diff[:2]}', here and len(here) == len(there) and not diff)
            for t in tabs.values():
                bad += t.close()
            base.close()
        b.close()
    return bad


def simulated(_):
    """再現した状態（hover・フォーカス）が、本物の操作と同じ見た目か。
    押している間（:active）は、実際に押したまま比べる"""
    from playwright.sync_api import sync_playwright
    look = "e=>{const c=getComputedStyle(e);return [c.boxShadow,c.backgroundColor,c.backgroundImage,c.color,c.borderColor,c.outlineStyle,c.outlineWidth,c.outlineColor,c.textDecorationThickness].join('|')}"
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        for page, entry, base, kinds in (('components/actions.html', 'component.button', '.neu-btn', ('hover', 'focus', 'active')), ('components/input.html', 'component.input', '.neu-input', ('focus',)),
                                         ('components/input.html', 'component.select', '.neu-select', ('focus',)), ('elements/forms.html', 'element.button', '.b', ('hover', 'focus')),
                                         ('elements/text.html', 'element.link', 'a', ('hover', 'focus')), ('elements/forms.html', 'element.text-field', 'input', ('focus',))):
            t = Tab(b, SIZES[2], page=page)
            t.p.add_style_tag(content='*{transition:none!important}')
            box = t.p.locator(f'[data-entry="{entry}"] [data-simulated]')
            t.p.evaluate("()=>document.querySelectorAll('[data-simulated]').forEach(e=>e.inert=false)")
            real = box.locator(base).first
            for k in kinds:
                want = box.locator(f'{base}[data-sim={k}]').evaluate(look)
                if k == 'focus':
                    t.p.mouse.move(0, 0)
                    # キーボードで来た形にする：Tab を押してから当てる（:focus-visible は、最後の操作がキーなら付く）
                    t.p.keyboard.press('Shift')
                    t.p.evaluate("document.documentElement.setAttribute('data-keys','')")  # 線は、キーボードで動かしているときだけ出る
                    real.focus()
                else:
                    real.hover()
                    if k == 'active':
                        t.p.mouse.down()
                got = real.evaluate(look)
                if k == 'active':
                    t.p.mouse.up()
                if k == 'active':  # 押すと焦点も付くので、輪（outline）は比べない
                    want, got = (['|'.join(v.split('|')[:5]) for v in (want, got)])
                t.ok(entry, f'再現した {k} が本物と違う：{want} ≠ {got}', want == got)
            bad += t.close()
        b.close()
    return bad


def works(size):
    """触って動くか：キーボードと指"""
    from playwright.sync_api import sync_playwright
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        touch = size[0] < 1000

        t = Tab(b, size, page='components/actions.html')
        t.p.evaluate("localStorage.setItem('adjust-guide','1')")  # 案内は guide で見る
        press = lambda loc: loc.tap() if touch else loc.click()
        x = t.at('component.toggle', '.neu-btn').first
        press(x)
        t.ok('component.toggle', '押してもオンにならない', x.get_attribute('aria-pressed') == 'true')
        x.focus()
        t.p.keyboard.press('Space')
        t.ok('component.toggle', 'Space でオフにならない', x.get_attribute('aria-pressed') == 'false')
        opener, panel = t.p.locator('#view-open'), t.p.locator('#view')
        press(opener)
        t.ok('', '調整のパネルが開かない', panel.is_visible() and opener.get_attribute('aria-expanded') == 'true')
        y = t.p.locator('#theme')
        press(y)
        t.ok('', '明るさの切り替えが効かない', t.p.evaluate("document.documentElement.dataset.theme") == 'dark' and y.get_attribute('aria-pressed') == 'true')
        y.focus()
        t.p.keyboard.press('Enter')
        t.ok('', '明るさが戻らない', t.p.evaluate("document.documentElement.dataset.theme") == 'light')
        press(panel.locator('[data-view=palette] [value=mono-bleu]'))
        press(panel.locator('[data-view=size] [value=large]'))
        band = "getComputedStyle(document.documentElement).getPropertyValue('--band').trim().toUpperCase()"
        got = t.p.evaluate(f'[document.documentElement.dataset.palette,{band},document.documentElement.dataset.size]')
        t.ok('', f'配色・文字の大きさが変わらない {got}', got == ['mono-bleu', next(c['primary'] for c in json.loads(SRC(lib.SD + 'tokens.json'))['color']['palettes'] if c['id'] == 'mono-bleu').upper(), 'large'])
        t.ok('', f'文字を大きくすると横にはみ出す', t.p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        press(panel.locator('[data-view=palette] [value=""]'))
        t.ok('', '段ごとの色に戻らない', t.p.evaluate('document.documentElement.dataset.palette') == lib.LEVELS['component'][2])
        opener.focus()
        press(panel.locator('[data-icon=close]'))
        t.ok('', '調整のパネルが閉じない', not panel.is_visible())
        # ダブルクリック（指は2回タップ）で道具が消え、••• で戻る。押す物の上では消えない
        spot = t.p.locator('.lib-hero hgroup p')
        spot.scroll_into_view_if_needed()
        t.p.evaluate('async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
        if touch:
            for _ in range(4):  # 混んだ機械では、2回目が 330ms に間に合わないことがある。間を空けて打ち直す
                spot.tap()
                spot.tap()
                t.p.wait_for_timeout(500)
                if t.p.evaluate("'focusView' in document.documentElement.dataset"):
                    break
        else:
            spot.dblclick()
        t.p.wait_for_timeout(300)
        t.ok('', '2回押しても道具が隠れない', not t.p.locator('.pn-bar').is_visible() and t.p.locator('.focus-back').is_visible())
        press(t.p.locator('.focus-back button'))
        t.p.wait_for_timeout(300)
        t.ok('', '道具が戻らない', t.p.locator('.pn-bar').is_visible() and not t.p.locator('.focus-back').is_visible())
        t.at('component.toggle', '.neu-btn').first.dblclick()
        t.ok('', 'ボタンの上なのに道具が隠れる', t.p.locator('.pn-bar').is_visible())
        # 目次：節へ飛ぶと、下線がその項目へ移る
        a = t.p.locator('.pn-toc a').nth(1)
        press(a)
        t.p.wait_for_timeout(500)
        t.ok('', '目次の印が移らない', a.get_attribute('aria-current') == 'location' and t.p.evaluate("Math.abs(document.querySelector('.pn-toc i').getBoundingClientRect().left-document.querySelector('.pn-toc [aria-current]').getBoundingClientRect().left)<2"))
        bad += t.close()

        for page, entry, opener in (('components/overlay.html', 'component.dialog', '.neu-btn'), ('elements/media.html', 'element.dialog', '.b')):
            t = Tab(b, size, page=page)
            o, d = t.at(entry, opener).first, t.at(entry, 'dialog')
            o.focus()
            t.p.keyboard.press('Enter')
            t.ok(entry, '開かない', d.evaluate('e=>e.open'))
            t.ok(entry, '焦点が中に入らない', d.evaluate('e=>e.contains(document.activeElement)'))
            t.ok(entry, '画面からはみ出す', d.evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}'))
            t.ok(entry, '題がつながっていない', d.evaluate('e=>!!document.getElementById(e.getAttribute("aria-labelledby"))?.textContent.trim()'))
            t.p.keyboard.press('Escape')
            t.p.wait_for_timeout(100)
            t.ok(entry, 'Esc で閉じない', not d.evaluate('e=>e.open'))
            t.ok(entry, '焦点が開いたボタンに戻らない', o.evaluate('e=>document.activeElement===e'))
            press(o)
            press(d.locator('button').last)
            t.ok(entry, '中のボタンで閉じない', not d.evaluate('e=>e.open'))
            if entry == 'element.dialog':
                s = t.at('element.details', 'details').last
                press(s.locator('summary'))
                t.ok('element.details', '押しても開かない', s.evaluate('e=>e.open'))
                s.locator('summary').focus()
                t.p.keyboard.press('Enter')
                t.ok('element.details', 'Enter で閉じない', not s.evaluate('e=>e.open'))
            bad += t.close()

        t = Tab(b, size, page='elements/forms.html')
        n = t.at('element.number', '.num-step input')
        less, more = t.at('element.number', '[data-step="-1"]'), t.at('element.number', '[data-step="1"]')
        t.ok('element.number', '最小なのに減らせる', less.is_disabled())
        press(more)
        t.ok('element.number', '+ で増えない', n.input_value() == '2' and less.is_enabled())
        n.fill('9')
        t.ok('element.number', '最大なのに増やせる', more.is_disabled())
        n.fill('')
        press(more)
        t.ok('element.number', '空で + を押すと最小に入らない', n.input_value() == '1')
        c = t.at('element.checkbox', 'input')
        c.nth(1).focus()
        t.p.keyboard.press('Space')
        t.ok('element.checkbox', 'Space で選べない', c.nth(1).is_checked())
        press(t.at('element.checkbox', 'label').nth(1))
        t.ok('element.checkbox', '文字を押しても変わらない', not c.nth(1).is_checked())
        t.ok('element.checkbox', '無効なのに選べる', c.nth(2).is_disabled())
        r = t.at('element.radio', 'input')
        r.first.focus()
        t.p.keyboard.press('ArrowDown')
        t.ok('element.radio', '矢印で移らない', r.nth(1).is_checked() and not r.first.is_checked())
        g = t.at('element.range', 'input')
        g.focus()
        t.p.keyboard.press('ArrowRight')
        t.ok('element.range', '矢印で動かない', g.input_value() == '17')
        t.ok('element.range', '塗りの長さが合わない', abs(float(g.evaluate("e=>parseFloat(e.style.getPropertyValue('--fill-pct'))")) - 50) < .1)
        s = t.at('element.select', 'select').first
        s.select_option(index=1)
        t.ok('element.select', '選べない', s.evaluate('e=>e.selectedIndex') == 1)
        o = t.at('element.output', 'input[type=range]')
        o.focus()
        before = t.at('element.output', 'output').text_content()
        t.p.keyboard.press('ArrowRight')
        t.ok('element.output', '結果の数字が変わらない', t.at('element.output', 'output').text_content() != before)
        t.ok('element.button', '無効のボタンが押せる', t.at('element.button', 'button').last.is_disabled())
        bad += t.close()

        t = Tab(b, size, page='components/input.html')
        g = t.at('component.range', 'input')
        g.focus()
        t.p.keyboard.press('ArrowRight')
        t.ok('component.range', '矢印で動かない', g.input_value() == '5')
        s = t.at('component.select', 'select').first
        s.select_option(index=1)
        t.ok('component.select', '選べない', s.evaluate('e=>e.selectedIndex') == 1)
        i = t.at('component.input', 'input').first
        i.fill('書ける')
        t.ok('component.input', '書けない', i.input_value() == '書ける')
        bad += t.close()

        # 検索と絞り込み：見本と、入口で実際に使っている物の両方
        for page, scope, word, field, value in (('compositions/index.html', '[data-entry="composition.search-filter"]', 'カード', 'size', 'section'), ('index.html', 'main', 'ボタン', 'level', 'component')):
            t, E = Tab(b, size, page=page), 'composition.search-filter'
            q, f, clear, reset, count, empty = (t.p.locator(f'{scope} [data-sf-{k}]') for k in ('query', f'filter={field}', 'clear', 'reset', 'count', 'empty'))
            shown = lambda: t.p.locator(f'{scope} [data-sf-item]:not([hidden])').count()
            total = shown()
            t.ok(E, '最初の件数が違う', count.text_content() == f'{total} / {total} 件' and clear.is_disabled() and reset.is_disabled() and not empty.is_visible())
            q.fill(word)
            some = shown()
            t.ok(E, f'言葉で絞れない {some}', 0 < some < total and count.text_content() == f'{some} / {total} 件')
            q.fill('　' + word[0] + ' ' + word[1:] + ' ')
            t.ok(E, '空白で区切った言葉を全部含む、にならない', 0 < shown() <= total)
            pick, now = (lambda v: press(f.locator(f'[value="{v}"]'))), (lambda: f.get_attribute('data-value'))
            pick(value)
            t.ok(E, '言葉と欄の両方で絞れない', shown() <= some)
            q.fill('存在しない言葉')
            t.ok(E, '合う物が無い時の案内が出ない', shown() == 0 and empty.is_visible() and count.text_content() == f'0 / {total} 件')
            press(clear)
            t.ok(E, '消したあと、欄の絞り込みが残らない', 0 < shown() < total and now() == value)
            t.ok(E, '消したあと、入力に焦点が戻らない', q.evaluate('e=>document.activeElement===e'))
            press(reset)
            t.ok(E, '戻しても全部に戻らない', shown() == total and now() == '' and reset.is_disabled())
            q.fill('x')
            q.press('Escape')
            t.ok(E, 'Esc で言葉が消えない', q.input_value() == '' and shown() == total)
            q.press('Enter')
            t.ok(E, '空で Enter を押すと何か起きる', shown() == total and t.p.url.split('#')[0].endswith(page))
            bad += t.close()

        # 部品の目次・要素のリンク：実際に移る
        t = Tab(b, size, page='components/navigation.html')
        press(t.at('component.toc', 'a').nth(1))
        t.ok('component.toc', '節に移らない', t.p.url.endswith('#component-tabs'))
        bad += t.close()
        b.close()
    return bad


def moves(_):
    """ページの間の動き：子へ・親へ・横へを、木のとおりに見分けるか。題がつながるか。動きを減らす設定で止まるか"""
    import threading
    from functools import partial
    from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
    from playwright.sync_api import sync_playwright

    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))  # 公開したときと同じ http で見る
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/{lib.BENCH}/'
    # 印（data-nav）が付いた瞬間を記録する。あとから見ると、重いページでは動きが先に終わっている。中の iframe にも同じ合図が来るので、いちばん外だけを見る
    log = """if(self===top)addEventListener('pagereveal',e=>{const h=document.documentElement,put=v=>{sessionStorage.moved=JSON.stringify(v)};put([false,'','']);
      sessionStorage.why=JSON.stringify({vt:!!e.viewTransition,nav:sessionStorage.getItem('page-nav'),state:document.readyState,high:innerHeight,links:[...document.querySelectorAll('.lib-doors a')].map(a=>Math.round(a.getBoundingClientRect().top)),h1:document.querySelector('h1')?.offsetHeight});
      new MutationObserver((_,o)=>{if(h.dataset.nav){put([!!e.viewTransition,h.dataset.nav,document.querySelector('[data-vt]')?.textContent.replace('.','')||'']);o.disconnect()}}).observe(h,{attributes:true,attributeFilter:['data-nav']})})"""
    steps = [('.lib-doors a[href^="elements"]', 'down', '要素'), ('.lib-list a >> nth=1', 'down', '見出し h2–h6'), ('.pn-tabs a >> nth=3', 'next', ''), ('.pn-tabs a >> nth=1', 'prev', ''),
             ('.pn-tabs a >> nth=3', 'next', ''), ('.lib-group h2 a >> nth=0', 'down', '操作'), ('.pn-crumb a >> nth=1', 'up', '操作'), ('.pn-tabs a >> nth=0', 'up', '部品')]
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        for reduced, pick in ((False, ''), (True, ''), (True, 'device')):  # 端末が「減らす」でも動く。お客さん向け（device）だけ止まる
            ctx = b.new_context(viewport=dict(width=390, height=844), reduced_motion='reduce' if reduced else 'no-preference')
            page, errors = ctx.new_page(), []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script(log)
            page.goto(url + 'index.html')
            if pick:
                page.evaluate("v=>LibraryView.set('motion',v)", pick)
            can = page.evaluate("'onpagereveal' in window&&'onpageswap' in window")
            print(f'{ENGINE}：ページをまたぐ動き {"あり" if can else "なし（ふつうに切り替わる）"}')
            def go(act):
                act()
                page.wait_for_timeout(300)
                try:
                    page.wait_for_function("document.readyState==='complete'&&!document.documentElement.dataset.nav&&!document.querySelector('[data-vt]')", timeout=5000)
                except Exception:
                    pass  # 下の「印が残っている」で落とす
                page.wait_for_timeout(300)
                return json.loads(page.evaluate("sessionStorage.moved||'null'") or 'null')

            for sel, rel, title in steps:
                got = go(page.locator(sel).click)
                # 読み込みが遅いと、ブラウザがページをまたぐ動きを省き、予備の動き（向きは同じ）に替わる。1回だけやり直し、また省かれたら不合格
                if can and pick != 'device' and got == [False, rel, '']:
                    print(f'{ENGINE}：{sel} でブラウザが動きを省いた。もう1回')
                    go(page.go_back)
                    got = go(page.locator(sel).click)
                want = [False, '', ''] if pick == 'device' else [True, rel, title]
                if can and got != want:
                    bad.append(('', f'動き{"（減らす設定）" if reduced else ""} {sel} ▸ {want} のはずが {got}（{page.evaluate("sessionStorage.why")}）'))
                left = page.evaluate("[document.documentElement.dataset.nav||'',document.querySelectorAll('[data-vt]').length]")
                if left != ['', 0]:
                    bad.append(('', f'動きのあと、印が残っている {sel} {left}'))
            # 履歴で戻る・進む。リンクを押したときとは、行き先の分かり方が違う（2026-12-29 まで、戻ると動きが消えていた）
            page.goto(url + 'index.html')
            go(page.locator('.lib-doors a[href^="elements"]').click)
            go(page.locator('.lib-list a >> nth=1').click)
            for way, rel, title in (('go_back', 'up', '見出し h2–h6'), ('go_back', 'up', '要素'), ('go_forward', 'down', '要素'), ('go_forward', 'down', '見出し h2–h6')):
                got = go(getattr(page, way))
                want = [False, '', ''] if pick == 'device' else [True, rel, title]
                if can and got != want:
                    bad.append(('', f'履歴{"（減らす設定）" if reduced else ""} {way} ▸ {want} のはずが {got}（{page.evaluate("sessionStorage.why")}）'))
            # 2026-12-30 18:58 の動画：動き始めるときには、着く場所も飾りも済んでいる。今いるページをもう一度押しても、読み直さず先頭へ
            if not reduced:
                ctx.add_init_script("""if(self===top)addEventListener('pagereveal',ev=>ev.viewTransition?.ready.then(()=>{const a=document.getAnimations().filter(a=>a.effect?.pseudoElement?.endsWith('(root)'));
                  sessionStorage.fill=a.map(a=>a.effect.getTiming().fill).join();requestAnimationFrame(()=>{sessionStorage.held=a.every(a=>!a.currentTime)})}).catch(()=>{}));
                  if(self===top)addEventListener('pagereveal',()=>new MutationObserver((_,o)=>{if(!document.documentElement.dataset.nav)return;o.disconnect();const e=document.getElementById(location.hash.slice(1));sessionStorage.ready0=JSON.stringify({
                  state:document.readyState,kit:!!window.PageNav||!!document.querySelector('.pn-toc a'),y:Math.round(scrollY),top:e?Math.round(e.getBoundingClientRect().top):null})}).observe(document.documentElement,{attributes:true}));
                  if(self===top)sessionStorage.loads=1+Number(sessionStorage.loads||0)""")
                page.goto(url + 'components/index.html')
                page.wait_for_timeout(900)  # 書体が届いて、行がそろうまで
                page.evaluate('scrollTo(0,200)')
                # 押すのは画面の中から。Playwright の click は、押す前に勝手にスクロールすることがある
                press = lambda sel: page.evaluate('q=>document.querySelector(q).click()', sel)
                go(lambda: press('main a[href="actions.html#component-button"]'))
                first = json.loads(page.evaluate("sessionStorage.ready0||'null'") or 'null')
                if can and (not first or first['state'] == 'loading' or not first['kit'] or not first['y']):
                    bad.append(('', f'動き始めに、着く場所か飾りが間に合っていない {first}'))
                fill, held = page.evaluate("[sessionStorage.fill||'',sessionStorage.held]")
                if can and (not fill or set(fill.split(',')) != {'both'} or held != 'true'):  # 2026-12-30 21:48 の動画：最初のコマが出る前に時計が進み、動きの前半が飛んでいた
                    bad.append(('', f'動きの始まりが飛ぶか、終わりに前の画面が見える fill={fill} 止めて待つ={held}'))
                end = page.evaluate("Math.round(document.getElementById('component-button').getBoundingClientRect().top)")
                if can and first and abs(end - (first['top'] or 0)) > 16:  # 書体が後から届くと、半行（14px）までは動く
                    bad.append(('', f'動きの前後で、節の場所がずれる {first["top"]} → {end}'))
                go(page.go_back)
                if abs(page.evaluate('scrollY') - 200) > 3:
                    bad.append(('', f'戻ったとき、元の場所にいない {page.evaluate("scrollY")}（200 のはず）'))
                # 2026-12-31 20:55 の動画：一覧の途中から入って戻ると、言葉は、押したそのリンクへ帰る。上の段は、置き場所がずれて測られても消えない
                ctx.add_init_script("""if(self===top)addEventListener('pagereveal',e=>e.viewTransition?.ready.then(()=>requestAnimationFrame(()=>{const t=document.querySelector('[data-vt]'),R=document.documentElement;
                  sessionStorage.back=JSON.stringify({nav:R.dataset.nav,i:[...document.querySelectorAll('a[href]')].indexOf(t?.closest('a')),bar:new DOMMatrixReadOnly(getComputedStyle(R,'::view-transition-group(pn-bar)').transform).f})})).catch(()=>{}));
                  if(self===top)document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='::view-transition-group(pn-bar){transform:translateY(-400px)}';document.head.append(s)})""")
                page.goto(url + 'index.html')
                page.wait_for_timeout(900)
                want = page.evaluate("""()=>{const L=[...document.querySelectorAll('a[href]')],a=L.filter(a=>a.getAttribute('href')==='elements/text.html#element-h1').pop();a.scrollIntoView({block:'center',behavior:'instant'});window.__a=a;return [L.indexOf(a),Math.round(scrollY)]}""")
                page.wait_for_timeout(200)
                go(lambda: page.evaluate('__a.click()'))
                go(page.go_back)
                back = json.loads(page.evaluate("sessionStorage.back||'null'") or 'null')
                if can and (not back or back['nav'] != 'up' or back['i'] != want[0]):
                    bad.append(('', f'戻ったとき、言葉が押したリンクへ帰らない {back}（リンク {want[0]} のはず）'))
                if can and back and abs(back['bar']) > 1:
                    bad.append(('', f'動いている間、上の段が画面の外にある {back}'))
                page.goto(url + 'components/index.html')
                n = page.evaluate('sessionStorage.loads')
                press('.pn-tabs a[aria-current]')
                page.wait_for_function('scrollY<2', timeout=4000)
                # 2026-12-31 21:40：もう一度押しても、外枠の線を出さない。Tab キーのときだけ出す
                ring = "(()=>{const e=document.querySelector('.pn-tabs a[aria-current]');e.focus({focusVisible:true});const c=getComputedStyle(e);return e.matches(':focus-visible')&&c.outlineStyle!=='none'})()"
                if page.evaluate(ring):
                    bad.append(('', '押したタブに、外枠の線が出る'))
                page.keyboard.press('Tab')
                if not page.evaluate(ring):
                    bad.append(('', 'Tab キーで動かしているのに、いまの場所が出ない'))
                if page.evaluate('sessionStorage.loads') != n:
                    bad.append(('', '今いるページのタブを押すと、読み直してしまう'))
            bad += [('', f'動き ▸ JS のエラー：{e[:200]}') for e in errors]
            ctx.close()
        b.close()
    return bad


def guide(_):
    """調整パネルの案内：指の端末で初めて開いたとき1回だけ。「動かし方」でもう一度。マウスでは出ない"""
    from playwright.sync_api import sync_playwright
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        for size in SIZES[0], SIZES[2]:
            t = Tab(b, size, page='index.html')
            touch, box = size[0] < 1000, t.p.locator('dialog.ag')
            press = lambda loc: loc.tap() if touch else loc.click()
            coarse = t.p.evaluate("matchMedia('(pointer:coarse)').matches")
            press(t.p.locator('#view-open'))
            t.p.wait_for_timeout(600)  # 出ないことを確かめるので、少し待つ
            t.ok('', f'案内が{"出ない" if coarse else "マウスなのに出る"}', box.count() == int(coarse))
            if coarse and box.count():
                t.ok('', '案内の焦点が中に無い', box.evaluate('e=>e.open&&e.contains(document.activeElement)'))
                t.ok('', '案内が画面からはみ出す', box.evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}'))
                t.ok('', '案内の動きが止まっている', box.evaluate("e=>e.getAnimations({subtree:true}).some(a=>a.playState==='running')"))
                press(box.locator('.ag-ok'))
                box.wait_for(state='detached')
                press(t.p.locator('#view [data-icon=close]'))
                press(t.p.locator('#view-open'))
                t.p.wait_for_timeout(600)
                t.ok('', '案内が2回目も出る', box.count() == 0)
                press(t.p.locator('#view .ag-again'))
                box.wait_for(state='visible')
                t.p.keyboard.press('Escape')
                box.wait_for(state='detached')
                t.ok('', '案内を閉じると、調整パネルも閉じる', t.p.locator('#view').is_visible())
            elif not coarse:
                t.ok('', '「動かし方」がマウスでも出ている', not t.p.locator('#view .ag-again').is_visible())
            bad += t.close()
        b.close()
    return bad


def kinds(_):
    """調整パネルは1つ：タブで種類を替えられ、左下に別のボタンが無く、罫線のオフがほかのページでも続く"""
    from playwright.sync_api import sync_playwright
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        t = Tab(b, SIZES[2], page='index.html')
        t.ok('', '左下に組版のボタンが出ている', not t.p.evaluate("!!document.querySelector('dc-editorial').shadowRoot.getElementById('toggle')"))
        t.p.locator('#view-open').click()
        t.p.locator('#vt-look').focus()
        t.p.keyboard.press('ArrowRight')
        t.ok('', '矢印キーで次のタブへ移らない', t.p.locator('#vp-link').is_visible() and not t.p.locator('#vp-look').is_visible())
        t.p.locator('#vt-grid').click()
        line = lambda v: t.p.wait_for_function(f"getComputedStyle(document.querySelector('[data-dc-guide]')).opacity{v}'0'")  # 線は次の描画で変わる
        line('===')  # 初めはオフ
        t.p.locator('[data-ed=lines] [value=true]').click()
        line('!==')
        t.p.locator('[data-ed=lines] [value=false]').click()
        line('===')
        for page in ('elements/index.html', 'components/actions.html', 'index.html'):
            t.p.goto((HUMAN / page).as_uri())
            t.p.wait_for_function("document.querySelector('[data-dc-guide]')?.hidden")
            got = t.p.evaluate("[getComputedStyle(document.querySelector('[data-dc-guide]')).opacity,localStorage['dc.editorial.grid.v1:library']]")
            t.ok('', f'{page} へ移ると罫線がオンに戻る {got}', got[0] == '0')
        t.p.locator('#view-open').click()
        t.ok('', '最後に見ていたタブを覚えていない', t.p.locator('#vp-grid').is_visible())
        t.p.locator('#vt-parts').click()
        t.p.locator('[data-ed=pick]').click()
        head = t.p.locator('main h2').first
        head.click()
        size = t.p.locator('[data-ed="font-size"]')
        size.fill('23')
        size.blur()
        t.p.wait_for_function("getComputedStyle(document.querySelector('main h2')).fontSize==='23px'")
        # 保存：書き出す → 全部を初期値に → 読み込むと、同じ状態に戻る。違う JSON は断る
        t.p.locator('#vt-grid').click()
        t.p.locator('[data-ed=lines] [value=true]').click()
        t.p.locator('#vt-state').click()
        with t.p.expect_download() as got:
            t.p.locator('[data-do=save]').click()
        text = Path(got.value.path()).read_text(encoding='utf-8')
        look = "[getComputedStyle(document.querySelector('main h2')).fontSize,getComputedStyle(document.querySelector('[data-dc-guide]')).opacity]"
        was = t.p.evaluate(look)
        said = lambda m: t.p.wait_for_function("m=>document.querySelector('.sj output')?.textContent===m", arg=m)
        t.p.locator('[data-do=clear]').click()
        said('全部を初期値にした')
        t.ok('', '初期値に戻らない', t.p.evaluate(look)[1] == '0' and t.p.evaluate(look)[0] != '23px')
        t.p.locator('.sj textarea').fill('{"type":"ほか","settings":{}}')
        t.p.locator('[data-do=paste]').click()
        said('この画面の設定ではない')
        t.p.locator('.sj textarea').fill(text)
        t.p.locator('[data-do=paste]').click()
        said('読み込んだ')
        line('!==')
        t.ok('', f'読み込んでも同じ状態に戻らない {was}', t.p.evaluate(look) == was)
        # 縦の罫線と青塗りを出しても、描き直しが止まる（止まらないと、ページの動きが引っかかる。あずま 2026-12-31）
        t.p.locator('#vt-grid').click()
        for k in ('columns', 'units'):
            t.p.locator(f'[data-ed={k}] [value=true]').click()
        t.p.wait_for_timeout(1200)
        n = t.p.evaluate("()=>new Promise(r=>{let n=0;const o=new MutationObserver(m=>n+=m.length);o.observe(document.querySelector('[data-dc-guide]'),{childList:true,attributes:true});setTimeout(()=>{o.disconnect();r(n)},500)})")
        t.ok('', f'罫線の描き直しが止まらない（0.5秒に {n} 回）', n == 0)
        # いちばん狭くしても、どのタブも横に送らずに読める
        for w in (280, 320, 390, 1280):
            t.p.set_viewport_size({'width': w, 'height': 800})
            t.p.evaluate("()=>{const e=document.querySelector('#view .mp-name');for(let i=0;i<20;i++)e.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',shiftKey:true,bubbles:true}))}")
            for tab in ('look', 'link', 'grid', 'parts', 'state'):
                t.p.locator('#vt-' + tab).click()
                over = t.p.evaluate("()=>{const b=document.querySelector('#view .mp-body'),r=document.querySelector('#view').getBoundingClientRect();return [b.scrollWidth-b.clientWidth,r.left>=0&&r.right<=innerWidth,Math.round(r.width)]}")
                t.ok('', f'{w}px のパネル（{tab}）が横にはみ出す {over}', over[0] <= 0 and over[1] and over[2] == min(296, w - 16))
        # 開いたときは、いちばん上から（組み直しで勝手に下がらない）
        for page in ('components/actions.html', 'elements/text.html'):
            t.p.goto((HUMAN / page).as_uri())
            t.p.wait_for_timeout(900)
            t.ok('', f'{page} を開くと勝手に下がる', t.p.evaluate('scrollY') == 0)
        bad += t.close()
        b.close()
    return bad


ROWS = """opened=>{document.querySelectorAll('.entry details').forEach(d=>d.open=opened);
const main=document.querySelector('main.lib-art'),B=parseFloat(getComputedStyle(main).getPropertyValue('--B')),start=document.querySelector('body>.lib-hero,body>main.lib-art').getBoundingClientRect().top+B*.75,bad=[];let n=0;
for(const e of document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,dt,dd,li')){
  if(e.closest('.stage,.neu-app,.lib-artwork')||!e.offsetHeight||e.querySelector('p,li')||getComputedStyle(e).display==='grid')continue;
  const s=document.createElement('span');s.style.cssText='all:initial;display:inline-block;width:0;height:0;vertical-align:baseline';e.prepend(s);const y=s.getBoundingClientRect().top-start;s.remove();
  const off=k=>{const v=((y%k)+k)%k;return Math.min(v,k-v)};n++;
  if(off(B/4)>.6||(e.localName==='p'&&!e.dataset.swissRole&&off(B)>.6))bad.push([e.closest('.entry')?.dataset.entry||'',`「${e.textContent.trim().slice(0,12)}」が罫線から ${off(B/4).toFixed(1)}px（本文の行から ${off(B).toFixed(1)}px）ずれる`])}
return {n,bad,moved:[...document.querySelectorAll('main,main *')].filter(e=>!e.closest('.stage,.neu-app')&&/margin|padding|top/.test(e.getAttribute('style')||'')).length}}"""


def rows(widths):
    """文字が行の線に乗っている。位置は CSS だけで決まり、開いてから動かさない（あずま 2026-12-31）"""
    from playwright.sync_api import sync_playwright
    bad = []
    calc = (ROOT / lib.SD / 'swiss-default.js').read_text(encoding='utf-8')
    calc = calc[calc.index('function swissTypeCompute('):calc.index('(function(){const de=document.documentElement;let tm;')]
    with sync_playwright() as pw:
        b = engine(pw)
        for page in PAGES:
            t = Tab(b, (widths[0], 900), page=page)
            for w in widths:
                t.tag = f'{page} {w}'
                t.p.set_viewport_size({'width': w, 'height': 900})
                t.p.wait_for_timeout(60)
                for opened in (False, True):
                    got = t.p.evaluate(ROWS, opened)
                    t.bad += [(e, f'{t.tag} ▸ {m}') for e, m in got['bad'][:3]]
                    t.ok('', '文字が1つも測れない', got['n'])
                    t.ok('', 'スクリプトが余白を書き換えている', not got['moved'])
                if page == 'index.html':
                    same = t.p.evaluate("([src,vw])=>{const f=Function(src+';return swissTypeCompute')(),inner=Math.min(1200,vw-2*Math.max(20,vw*.04)),v=f(vw,vw>1100?inner-3*(inner+28)/12:inner),c=getComputedStyle(document.documentElement),n=k=>parseFloat(c.getPropertyValue(k));return [[v.fs,v.L,v.h2,v.h3],[n('--fs'),n('--B'),n('--h2-line'),n('--h3-line')]]}", [calc, w])
                    t.ok('', f'文字の大きさ・行の高さが土台の式と違う {same}', same[0] == same[1])
            bad += t.close()
        b.close()
    return bad


def templates(size):
    """型：実物のページが開き、エラーと横はみ出しが無い"""
    from playwright.sync_api import sync_playwright
    bad = []
    with sync_playwright() as pw:
        b = engine(pw)
        for e in ENTRIES:
            if e['level'] == 'template':
                t = Tab(b, size, url=(ROOT / e['link']).as_uri(), page=e['link'])
                if e['id'] == 'template.neu-swiss-app':
                    if not t.p.locator('[data-neu-tabs]').is_visible():
                        t.p.locator('[data-neu-panel=settings]').click(timeout=5000)
                    t.ok(e['id'], '罫線が初めからオン', t.p.evaluate("getComputedStyle(document.querySelector('[data-dc-guide]')).opacity") == '0')
                    t.p.locator('#st-parts').click(timeout=5000)
                    t.p.locator('[data-ed=pick]').click(timeout=5000)
                    target = t.p.locator('main h2').first
                    target.click(timeout=5000)
                    field = t.p.locator('[data-ed="font-size"]')
                    before = target.evaluate('e=>getComputedStyle(e).fontSize')
                    field.fill('23')
                    field.blur()
                    t.p.wait_for_function("getComputedStyle(document.querySelector('main h2')).fontSize==='23px'", timeout=5000)
                    t.p.locator('[data-ed=undo]').click()
                    t.p.wait_for_function("v=>getComputedStyle(document.querySelector('main h2')).fontSize===v", arg=before, timeout=5000)
                over = t.p.evaluate('document.documentElement.scrollWidth-innerWidth')
                t.ok(e['id'], f'横に {over}px はみ出す', over <= 0)
                t.bad += [(e['id'], f'{t.tag} ▸ JS のエラー：{x[:200]}') for x in t.errors]
                t.errors.clear()
                bad += t.close()
        b.close()
    return bad


def merge(files):
    """エンジンごとの結果を verification.json に足す。見本や正本の中身が変わっていたら、前のエンジンの結果は捨てる"""
    path = ROOT / lib.AI / 'verification.json'
    log = json.loads(path.read_text(encoding='utf-8'))['entries'] if path.exists() else {}
    for f in files:
        run = json.loads(Path(f).read_text(encoding='utf-8'))
        for i, r in run['entries'].items():
            old = log.get(i, {})
            engines = old.get('engines', {}) if old.get('inputs') == r['inputs'] else {}
            engines = {**engines, run['engine']: {'result': r['result'], 'at': run['at'], 'run': run['run']}}
            log[i] = {'result': 'passed' if all(v['result'] == 'passed' for v in engines.values()) else 'failed', 'inputs': r['inputs'], 'engines': dict(sorted(engines.items()))}
    known = {e['id'] for e in ENTRIES}
    head = '生成物：python scripts/test_library.py --merge が書く。手で直さない。inputs は、見本と読むファイルの中身から作った印。今の中身と合わなければ「要再確認」'
    path.write_text('{\n "about": ' + json.dumps(head, ensure_ascii=False) + ',\n "entries": {\n' + ',\n'.join(f'  {json.dumps(i)}: {json.dumps(log[i], ensure_ascii=False)}' for i in sorted(known & log.keys())) + '\n }\n}\n', encoding='utf-8')
    print(f'{path.relative_to(ROOT)}：{len(known & log.keys())} 件。次に python scripts/build_apps.py')


def main():
    bad = [('', m) for m in static()]
    if '--static' not in sys.argv:
        jobs = [(looks, s, d, PAGES[k::2]) for s in SIZES for d in (False, True) for k in (0, 1)]
        jobs += [(baseline, None), (simulated, None), (works, SIZES[0]), (works, SIZES[2]), (guide, None), (kinds, None), *((rows, w) for w in ((320, 360, 390), (430, 600, 700), (768, 1024, 1101), (1280, 1440, 1920))), *((templates, s) for s in SIZES)]
        with ProcessPoolExecutor(min(4, os.cpu_count() or 2)) as pool:
            for r in [pool.submit(*j) for j in jobs]:
                bad += r.result()
        bad += moves(None)  # 混んでいると、ブラウザが動きを飛ばすことがあるので、ほかが終わってから1つだけで
    seen = list(dict.fromkeys(bad))
    for e, m in seen:
        print(f'✕ {e or "ページ全体"}：{m}')
    if '--out' in sys.argv:
        failed, whole = {e for e, _ in seen}, any(not e for e, _ in seen)
        entries = {e['id']: {'result': 'failed' if whole or e['id'] in failed else 'passed', 'inputs': lib.digest(e, SRC)} for e in ENTRIES if e.get('fixtures') or e['level'] == 'template'}
        at = datetime.now(timezone(timedelta(hours=9))).strftime('%Y-%m-%d %H:%M')
        Path(sys.argv[sys.argv.index('--out') + 1]).write_text(json.dumps({'engine': ENGINE, 'at': at, 'run': os.environ.get('RUN_URL', '手元'), 'entries': entries}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{"静的な検査" if "--static" in sys.argv else ENGINE}：{len(PAGES)} ページ・{len(ENTRIES)} 件、' + (f'{len(seen)} 件が不合格' if seen else '全部合格'))
    sys.exit(bool(seen))


if __name__ == '__main__':
    if '--merge' in sys.argv:
        merge(sys.argv[sys.argv.index('--merge') + 1:])
    else:
        main()
