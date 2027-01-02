"""配置（自由移動・並べ替え・保存・書き出し）の検査。DC#024・クラやん（claude-code）2027-01-01。本物の画面を開いて操作し、位置を測る。

  uv run --no-project --python 3.12 --with playwright==1.63.0 python scripts/test_placement.py [identity|move|order|space|export|host] [--app article-editor|editorial-studio]
  BROWSER=webkit で WebKit。PLACEMENT_SHOTS=<置き場所> で撮影。計算だけの試験は node --test plugins/placement/test.mjs
"""
import base64
import html
import io
import json
import os
import re
import sys
import traceback
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ENGINE = os.environ.get('BROWSER', 'chromium')
SHOTS = os.environ.get('PLACEMENT_SHOTS')
DOCS = 'swiss-blog-docs-v1'
A = dict(id='a1', title='記事A', description='Aのリード', published='2026-12-01', readMinutes=3, categories='Blog', slug='a', toc=[dict(id='s1', text='章1'), dict(id='s2', text='章2'), dict(id='s3', text='章3')],
         html='<section><h2 id="s1">章1</h2><p>一つめの段落。</p><p>同じ文。</p><p>同じ文。</p><p>四つめの段落。<strong>強調</strong>も入る。</p></section>'
              '<section><h2 id="s2">章2</h2><p>章2の段落。<a href="#s3">章3へ</a></p><ul><li>甲</li><li>乙</li><li>丙</li></ul><div class="tbl"><table><tr><th>列</th><td>値</td></tr></table></div></section>'
              '<section><h2 id="s3">章3</h2><p>章3の段落。</p><pre><code>const a=1;</code></pre></section>')
B = dict(A, id='b2', title='記事B', slug='b', html=A['html'].replace('一つめの段落。', 'Bの段落。'))
P = '#article > section:nth-of-type(1) > p'
RECTS = """()=>[...document.querySelectorAll('header.hero *,#article,#article *,footer.foot *')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return [e.localName,...[r.left,r.top+scrollY,r.width,r.height].map(v=>Math.round(v*100)/100)].join(' ')})"""


class App:
    def __init__(self, browser, app='article-editor', w=1280, h=900, touch=False, scale=1, dark=False, config=None, post=A, guides='blue'):
        self.app, self.errors = app, []
        self.ctx = browser.new_context(viewport=dict(width=w, height=h), has_touch=touch, device_scale_factor=scale, color_scheme='dark' if dark else 'light')
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(10000)
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        body = (ROOT / 'apps' / app / 'index.html').read_text()
        if guides == 'blue':   # この検査の線の試験は青いガイド用。既定（Atlas）は test_atlas_grid.py で見る
            body = body.replace("DEF.pg.at={v:2,style:'atlas'", "DEF.pg.at={v:2,style:'blue'")
        if config:
            self.page.add_init_script('window.ARTICLE_EDITOR_CONFIG=' + json.dumps(config))
        self.page.route(re.compile(r'^https?://'), lambda r: r.fulfill(body=body, content_type='text/html') if r.request.url == 'http://localhost/' else r.fulfill(status=200, content_type='text/css', body=''))
        self.load(post)

    def load(self, post=None):
        self.page.goto('http://localhost/')
        self.f = self.page.main_frame
        if self.app == 'editorial-studio':
            self.page.locator('#article-tab').click()
            self.f = self.page.wait_for_selector('#article-frame').content_frame()
        self.f.wait_for_function('window.ArticleEditor?.ready')
        self.page.wait_for_timeout(700)
        if post:
            self.open(post)

    def open(self, post):
        self.js('p=>ArticleEditor.loadArticle(p)', post)
        self.still()

    def still(self):
        """位置が止まるまで待つ（統合版の表紙の絵は、開いた直後に数 px 動く）"""
        last, same = None, 0
        for _ in range(40):
            self.page.wait_for_timeout(110)
            now = self.js(RECTS)
            same = same + 1 if now == last else 0
            if same >= 3:
                return
            last = now

    def settle(self, ms=260):
        self.page.wait_for_timeout(ms)

    def js(self, code, arg=None):
        return self.f.evaluate(code, arg)

    def select(self, sel):
        self.js("sel=>{setTool('select');pickEl(document.querySelector(sel))}", sel)
        self.settle(150)

    def rule(self, sel, color):
        self.js("([s,c])=>{setSel(s);setProp('color',c);ArticleEditor.commit('試験')}", [sel, color])

    def state(self):
        return self.js('()=>ArticleEditor.state()')

    def placement(self):
        return self.state()['placement']

    def texts(self, sel='#article>section:nth-of-type(1)>p'):
        return self.js('s=>[...document.querySelectorAll(s)].map(e=>e.textContent)', sel)

    def close(self):
        assert not self.errors, self.errors
        self.ctx.close()


def eq(a, b, what=''):
    assert a == b, f'{what}: {json.dumps(a, ensure_ascii=False)[:600]} != {json.dumps(b, ensure_ascii=False)[:600]}'


def node_ids(a, sels):
    """試験用：部品の ID を、画面の操作と同じ関数で取る"""
    return a.js('ss=>ss.map(s=>plId(document.querySelector(s),false))', sels)


def seed(a, offsets=None, orders=None, width='desktop'):
    """正しい配置データを、いまの原文から作る"""
    return a.js("""([off,ord,w])=>{const P=plSave();P.nodes={};P.widths={};const add=e=>{const id=plId(e,false);P.nodes[id]=plNode(e);return id};
      const v=P.widths[w]={};if(off){v.offsets={};for(const [s,x,y] of off)v.offsets[add(document.querySelector(s))]={x,y}}
      if(ord){v.orders={};for(const [s,l] of ord){const p=document.querySelector(s),ids=[...p.children].map(add);v.orders[add(p)]=l.map(i=>ids[i])}}return P}""", [offsets, orders, width])


# ---------- 1. 部品の目印・記事ごとの状態（B1・B2・B3） ----------
def identity(browser, app):
    a = App(browser, app)
    # 何もしなければ、目印も配置の CSS も付かない
    eq(a.js("()=>[document.querySelectorAll('[data-edit-id]').length,document.getElementById('placement').textContent]"), [0, ''], '未編集')
    css = a.js('()=>ArticleEditor.css()')
    assert 'data-edit-id' not in css and 'translate:' not in css.split('/* 位置の吸着')[-1], '未編集の CSS に配置が混ざった'
    eq(a.placement()['widths'], {}, '未編集の配置')
    before = a.js(RECTS)
    clean = a.js('()=>ArticleEditor.state()')

    # JSON の往復：ずれは該当の部品だけ、後ろは動かない
    p = seed(a, [[P + ':nth-of-type(1)', 24, 14]])
    q = a.js('s=>ArticleEditor.importState(s)', dict(format='swiss-blog/v1', placement=p))
    assert q['ok'] and q['applied'] == 1 and not q['held'], q
    a.settle()
    after = a.js(RECTS)
    moved = [(x, y) for x, y in zip(before, after) if x != y]
    eq(len(moved), 1, f'動いた部品の数 {moved[:4]}')
    x0, x1 = moved[0][0].split(), moved[0][1].split()
    eq([round(float(x1[1]) - float(x0[1]), 1), round(float(x1[2]) - float(x0[2]), 1)], [24, 14], 'ずれ')
    saved = a.state()
    a.js('()=>{relayout();snapSections();snapSections()}')
    a.settle()
    eq(a.js(RECTS), after, '揃え直しても累積しない')

    # A→B→戻す→A
    a.open(B)
    eq(a.placement()['widths'], {}, 'B は空')
    a.js('()=>ArticleEditor.undo()')
    eq(a.placement()['widths'], {}, 'B で戻しても A の履歴は当たらない')
    a.rule(P + ':nth-of-type(2)', '#ff0000')
    a.rule('.prose h2', '#0000ff')
    a.open(A)
    st = a.state()
    eq(st['placement'], saved['placement'], 'A の配置が戻る')
    eq(st['rules'], {'.prose h2': {'color': '#0000ff'}}, '全体のルールだけ共通・B の個別は A に来ない')
    a.open(B)
    assert '#article > section:nth-of-type(1) > p:nth-of-type(2)' in a.state()['rules'], 'B の個別のルールが戻る'
    a.open(A)
    # 再起動
    a.load(A)
    eq(a.placement(), saved['placement'], '再起動後の A')
    a.open(B)
    assert '#article > section:nth-of-type(1) > p:nth-of-type(2)' in a.state()['rules'], '再起動後の B'
    a.open(A)

    # お気に入り：項目なし＝変えない、別の記事＝変えない、明示の空＝消す、固定＝変えない
    fav = dict(id='x', name='旧', primary='#112233', accent='#445566', gridColor='#777777', rules={}, pg=None, lay=None)
    a.js('f=>apply(f)', fav)
    eq(a.placement(), saved['placement'], '旧お気に入り')
    a.js('f=>apply(f)', dict(fav, placement=dict(version=1, documentId='post-b2', sourceHash='0' * 64, nodes={'article-0-2': dict(root='article', path=[0, 2], tag='p', hash='0' * 64, n=1, sel=P + ':nth-of-type(2)')}, widths={}), rules={P + ':nth-of-type(2)': {'color': '#ff0000'}, '.prose p': {'color': '#111111'}}))
    eq(a.placement()['widths'], saved['placement']['widths'], '別の記事のお気に入り')
    eq(a.state()['rules'], {'.prose p': {'color': '#111111'}}, '別の記事の個別の指定は持ち込まない')
    a.js("()=>document.querySelector('#favs [data-id=noto-base]').click()")
    a.settle()
    eq(a.placement()['widths'], saved['placement']['widths'], '固定プリセット')
    a.js('f=>apply(f)', dict(fav, placement=clean['placement']))
    eq(a.placement()['widths'], {}, '明示の空')
    a.js('()=>ArticleEditor.undo()')
    eq(a.placement()['widths'], saved['placement']['widths'], '空にしたのを戻す')

    # 壊れた物・別の記事・知らない版は全部断る
    a.settle()
    now = a.state()
    for name, bad in {'別の記事': dict(p, documentId='post-b2'), '知らない版': dict(p, version=9), '壊れた形': dict(p, nodes=[]), '空の値': None}.items():
        q = a.js('s=>ArticleEditor.importState(s)', dict(format='swiss-blog/v1', colors=dict(primary='#000000'), placement=bad))
        assert not q['ok'], name
        eq(a.state(), now, name + 'で状態が変わった')
    assert not a.js('s=>ArticleEditor.importState(s)', dict(format='other')) ['ok']
    eq(a.state(), now, '知らない形式')
    a.js("()=>{document.querySelector('#im-text').value='{\"format\":';document.querySelector('#im-check').click()}")
    assert '読めない' in a.js("()=>document.querySelector('#im-msg').textContent")
    eq(a.state(), now, '壊れた JSON')
    a.close()

    # 並べ替え：DOM の順・目次・個別のルール・揃えの指定・実測の余白が、同じ部品に付いたまま
    a = App(browser, app)
    base = a.texts()
    a.rule(P + ':nth-of-type(2)', '#ff0000')
    a.js("s=>{setSel(s);setOwn('top','off')}", P + ':nth-of-type(4)')
    a.settle()
    eq(a.js("()=>{const w=plMigrate();applyRules();return w}"), '', '移行')
    assert all('data-edit-id' in k for k in a.state()['pageGrid']['ov']), a.state()['pageGrid']['ov']
    keys = list(a.state()['rules'])
    assert len(keys) == 1 and 'data-edit-id' in keys[0], keys
    o = seed(a, None, [['#article > section:nth-of-type(1)', [0, 3, 4, 1, 2]], ['#article', [0, 2, 1, 3]]])
    st = a.state()
    st['placement']['widths'] = o['widths']
    st['placement']['nodes'] = {**st['placement']['nodes'], **o['nodes']}
    q = a.js('s=>ArticleEditor.importState(s)', st)
    assert q['ok'], q
    a.settle()
    eq(a.js("()=>[...document.querySelectorAll('#article h2')].map(e=>e.textContent)"), ['章2', '章1', '章3'], '章の順')
    eq(a.texts('.toc ol a'), ['章2', '章1', '章3'], '目次の順')
    eq(a.texts('#article>section:nth-of-type(2)>p'), [base[i] for i in (2, 3, 0, 1)], '段落の順')
    eq(a.js("()=>[...document.querySelectorAll('#article p')].filter(e=>getComputedStyle(e).color==='rgb(255, 0, 0)').map(e=>[e.textContent,[...e.parentElement.children].indexOf(e)])"), [[base[1], 4]], '同じ文の別の段落に色が移らない')
    css = a.js('()=>ArticleEditor.css()')
    eq(a.js("""css=>{const s=new CSSStyleSheet();s.replaceSync(css.replace(/@import[^;]+;/g,''));const bad=[];for(const r of s.cssRules)if(r.media&&/margin-top/.test(r.cssText))for(const q of r.cssRules)if(q.selectorText?.includes('data-edit-id')&&q.style.marginTop){const e=document.querySelectorAll(q.selectorText);if(e.length!==1||Math.abs(parseFloat(e[0].style.marginTop)-parseFloat(q.style.marginTop))>.01)bad.push(q.cssText)}return bad}""", css), [], '実測の余白が別の部品を指す')
    assert not re.search(r'#article > section:nth-of-type', css.split('/* 位置の吸着')[-1]), '実測の CSS に位置の指定が残った'
    ordered = a.js(RECTS)
    # 未編集の幅は元の順。戻ると並びも戻る
    for w, want in ((1000, ['章1', '章2', '章3']), (390, ['章1', '章2', '章3']), (1101, ['章2', '章1', '章3']), (1280, ['章2', '章1', '章3'])):
        a.page.set_viewport_size(dict(width=w, height=900))
        a.settle(450)
        eq(a.js("()=>[...document.querySelectorAll('#article h2')].map(e=>e.textContent)"), want, f'{w}px')
        eq(a.texts('.toc ol a'), want, f'{w}px の目次')
    if app == 'article-editor':
        eq(a.js(RECTS), ordered, '幅を往復した位置')
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    eq(a.texts(), base, '戻すで元の順')
    a.js('()=>ArticleEditor.redo()')
    a.settle()
    eq(a.texts('#article>section:nth-of-type(2)>p'), [base[i] for i in (2, 3, 0, 1)], 'やり直し')
    a.load(A)
    eq(a.texts('#article>section:nth-of-type(2)>p'), [base[i] for i in (2, 3, 0, 1)], '再起動後の並び')
    full = a.state()
    a.open(None)
    assert a.js("()=>!document.querySelector('#placement').textContent&&ArticleEditor.documentId==='article-editor-sample'")
    # 見本の記事も、開き直しても同じ部品だと分かる（表の部品が後から足す要素に左右されない）
    sp = seed(a, [['#article .tbl', 5, 5], ['header.hero h1', 3, 0], ['footer.foot .mission', 2, 0]])
    a.js('s=>ArticleEditor.importState(s)', dict(format='swiss-blog/v1', placement=sp))
    a.load()
    eq(a.placement()['widths'], sp['widths'], '見本：再起動')
    for post in (A, None):
        a.open(post)
    q = a.js('s=>ArticleEditor.importState(s,{dry:true})', dict(format='swiss-blog/v1', placement=a.placement()))
    assert q['ok'] and q['applied'] == 3 and not q['held'], q
    a.close()

    # 原文が変わった：言い切れる物だけ当て、ほかは値を残して保留
    a = App(browser, app)
    p = seed(a, [[P + ':nth-of-type(1)', 5, 0], [P + ':nth-of-type(2)', 6, 0], [P + ':nth-of-type(4)', 7, 0], ['#article>section:nth-of-type(3)>p', 8, 0]], [['#article > section:nth-of-type(1)', [0, 2, 1, 3, 4]]])
    a.js('s=>ArticleEditor.importState(s)', dict(format='swiss-blog/v1', placement=p))
    a.js("()=>{pickEl(document.querySelector('#article > section:nth-of-type(2) > p'));setProp('color','#ff0000');commit('試験',false)}")
    p = a.placement()
    changed = dict(A, html=A['html'].replace('<p>同じ文。</p><p>同じ文。</p>', '<p>同じ文。</p><p>同じ文。</p><p>同じ文。</p>'))
    a.load()
    a.open(changed)
    css = a.js("()=>document.getElementById('placement').textContent")
    eq(sorted(re.findall(r'translate:(\d+)px', css)), ['5', '8'], '当たる物（一つめ・章3）だけ')
    eq(a.texts(), ['一つめの段落。', '同じ文。', '同じ文。', '同じ文。', '四つめの段落。強調も入る。'], '兄弟がそろわない並べ替えは当てない')
    again = a.placement()
    eq(again['widths'], p['widths'], '保留の値を再び書き出す')
    assert set(p['nodes']) == set(again['nodes']), '保留の部品の記録'
    q = a.js('s=>ArticleEditor.importState(s,{dry:true})', dict(format='swiss-blog/v1', placement=again))
    assert q['ok'] and {h['reason'] for h in q['held']} == {'ambiguous', 'changed', 'order', 'missing'} - ({'missing'} if not any(h['reason'] == 'missing' for h in q['held']) else set()), q
    a.open(A)
    a.settle()
    eq(a.placement()['widths'], p['widths'], '元の原文に戻ると全部当たる')
    eq(a.js("()=>document.querySelectorAll('#article>section:nth-of-type(1)>p')[0].textContent"), '同じ文。')
    eq(sorted(re.findall(r'translate:(\d+)px', a.js("()=>document.getElementById('placement').textContent"))), ['5', '6', '7', '8'])
    a.close()


# ---------- 2. 自由移動・微調整・入力の競合（B4・B5） ----------
class Finger:
    """本物の指の入力（CDP）。WebKit では使えない"""

    def __init__(self, a):
        self.c, self.a = a.ctx.new_cdp_session(a.page), a

    def send(self, kind, *pts):
        self.c.send('Input.dispatchTouchEvent', dict(type='touch' + kind, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(pts)]))

    def drag(self, x, y, dx, dy, steps=8, end=True):
        self.send('Start', (x, y))
        for i in range(1, steps + 1):
            self.send('Move', (x + dx * i / steps, y + dy * i / steps))
            self.a.page.wait_for_timeout(16)
        if end:
            self.send('End')
            self.a.settle(60)

    def tap(self, x, y):
        self.send('Start', (x, y))
        self.a.page.wait_for_timeout(30)
        self.send('End')


def spot(a, sel, dx=None, dy=None):
    b = a.f.locator(sel).first.bounding_box()
    return b['x'] + (b['width'] / 2 if dx is None else dx), b['y'] + (b['height'] / 2 if dy is None else dy)


def mouse(a, sel, dx, dy, steps=6, up=True, at=(None, None)):
    x, y = spot(a, sel, *at)
    m = a.page.mouse
    m.move(x, y)
    m.down()
    for i in range(1, steps + 1):
        m.move(x + dx * i / steps, y + dy * i / steps)
    if up:
        m.up()
        a.settle(60)


def offset(a, width='desktop'):
    o = a.placement()['widths'].get(width, {}).get('offsets', {})
    return list(o.values())


def scroll_to(a, sel):
    a.js("s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'})", sel)
    a.settle(150)


LEN = "()=>document.querySelectorAll('#hist li').length"
P1 = P + ':nth-of-type(1)'


def move(browser, app):
    a = App(browser, app)
    before = a.js(RECTS)
    # 未選択・閲覧ではつかめない
    scroll_to(a, P1)
    mouse(a, P1, 40, 40)
    eq(offset(a), [], '閲覧中')
    a.select(P1)
    scroll_to(a, P1)
    a.js("()=>document.querySelector('#hclear').click()")
    # 横は、見えている Column の線にだけ吸着する（DC#026 R3）。既定では Column を出していないので、動かした分そのまま
    mouse(a, P1, 83, 47)
    eq(offset(a)[0]['x'], 83, '見えない Column には吸着しない')
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    eq(offset(a), [], '戻す')
    a.js("()=>togglePG('cols')")
    a.settle()
    a.select(P1)
    scroll_to(a, P1)
    a.js("()=>document.querySelector('#hclear').click()")
    # 4px 未満は動かない・クリックは効く
    mouse(a, P1, 3, 0)
    eq(offset(a), [], 'しきい値の手前')
    mouse(a, P1, 83, 47)
    o = offset(a)
    eq(len(o), 1, 'マウスで1つ')
    eq(a.js(LEN), 2, '1回の操作で履歴1つ')
    g = a.js("()=>{const e=document.querySelector('%s'),c=pageColumns(),r=e.getBoundingClientRect(),x=r.left+scrollX,L=[];const k=Math.max(1,ArticleEditor.state().pageGrid.cdiv);for(let i=0;i<c.n;i++)for(let j=0;j<=k;j++)L.push(c.left+i*(c.cw+c.G)+c.cw*j/k);const s=getComputedStyle(document.documentElement),B=parseFloat(s.getPropertyValue('--grid-step')),off=parseFloat(s.getPropertyValue('--grid-origin')),n=(firstBaseline(e)-off)/B;return [Math.min(...L.map(v=>Math.abs(v-x))),Math.abs(n-Math.round(n))*B]}" % P1)
    assert g[0] < .05 and g[1] < .35, f'縦横の線に吸着 {g} {o}'
    after = a.js(RECTS)
    assert len([1 for x, y in zip(before, after) if x != y]) == 1, '後ろの部品が動いた'
    eq(a.js("()=>document.querySelector('.hit.main')!=null"), True, '選択が残る')
    # 保存・書き出し・戻す
    css = a.js('()=>ArticleEditor.css()')
    assert '@media (width > 1100px){' in css and css.index('translate:') > css.index('/* レイアウト'), 'CSS の出力'
    a.js('()=>{snapSections();relayout();snapSections()}')
    a.settle()
    eq(a.js(RECTS), after, '揃え直しで累積しない')
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    eq(a.js(RECTS), before, '戻す')
    a.js('()=>ArticleEditor.redo()')
    a.settle()
    eq(offset(a), o, 'やり直す')

    # 吸着オフは動かした分そのまま
    a.js("()=>[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent==='位置を戻す').click()")
    eq(offset(a), [], '位置を戻す')
    a.js("()=>document.querySelector('#pl-panel [aria-label=線に吸着] button:last-child').click()")
    mouse(a, P1, 33, -21)
    eq(offset(a), [dict(x=33, y=-21)], '吸着オフ')
    # 微調整のハンドル：4px で 1px、吸着しない（オンでも）
    a.js("()=>document.querySelector('#pl-panel [aria-label=線に吸着] button').click()")
    mouse(a, '.pl-handle', 20, 40, steps=20)
    eq(offset(a), [dict(x=38, y=-11)], '4:1 の微調整')
    for n, want in (('2:1', 10), ('8:1', 3)):
        a.js("n=>[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent===n).click()", n)
        x0 = offset(a)[0]['x']
        mouse(a, '.pl-handle', 20, 0, steps=20)
        eq(offset(a)[0]['x'] - x0, want, n)
    a.js("()=>[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent==='4:1').click()")
    # 矢印：1px、続けた分は履歴1つ、Shift は次の線まで
    n, x0 = a.js(LEN), offset(a)[0]['x']
    a.page.mouse.click(*spot(a, P1))
    for _ in range(5):
        a.page.keyboard.press('ArrowRight')
    eq(offset(a)[0]['x'] - x0, 5, '矢印')
    eq(a.js(LEN), n + 1, '続けた矢印は1つの履歴')
    a.page.keyboard.press('Shift+ArrowDown')
    assert a.js("()=>{const s=getComputedStyle(document.documentElement),B=parseFloat(s.getPropertyValue('--grid-step')),o=parseFloat(s.getPropertyValue('--grid-origin')),n=(firstBaseline(document.querySelector('%s'))-o)/B;return Math.abs(n-Math.round(n))*B}" % P1) < .35, 'Shift で線の上'
    # Esc はドラッグだけをやめる
    o = offset(a)
    n = a.js(LEN)
    mouse(a, P1, 60, 60, up=False)
    assert a.js("()=>document.querySelector('.pl-tip').hidden") is False, '動かしている間の数字'
    a.page.keyboard.press('Escape')
    a.page.mouse.up()
    a.settle(60)
    eq([offset(a), a.js(LEN), a.js("()=>!!document.querySelector('.hit.main')")], [o, n, True], 'Esc で取り消し・選択は残る')
    a.page.keyboard.press('Escape')
    a.settle(60)
    eq(a.js("()=>!!document.querySelector('.hit.main')"), False, '2回目の Esc は今までどおり選択を外す')
    # 文の中の要素・表の中は、外側の部品を動かす
    a.select(P + ' strong')
    a.js("()=>[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent==='自由移動').click()")
    assert 'p「四つめ' in a.js("()=>document.querySelector('.pl-who').textContent"), a.js("()=>document.querySelector('.pl-who').textContent")
    a.page.keyboard.press('ArrowRight')
    assert a.js("()=>getComputedStyle(document.querySelectorAll('%s')[3]).translate" % P) == '1px', '段落が動く'
    a.select('#article td')
    assert 'div.tbl' in a.js("()=>document.querySelector('.pl-who').textContent"), a.js("()=>document.querySelector('.pl-who').textContent")
    a.select('#article')
    assert '枠そのもの' in a.js("()=>document.querySelector('.pl-who').textContent")
    a.select('#article pre')
    a.js("()=>{setProp('translate','4px 0');commit('試験',false)}")
    a.select('#article pre')
    assert 'translate' in a.js("()=>document.querySelector('.pl-who').textContent"), '移動が付いている部品'
    # タブレットだけの移動は、ほかの幅に出ない
    a.page.set_viewport_size(dict(width=1000, height=900))
    a.settle(400)
    a.select('#article>section:nth-of-type(3)>p')
    a.js("()=>document.activeElement.blur()")
    a.page.keyboard.press('ArrowDown')
    w = a.placement()['widths']
    eq([list(w), list(w['tablet']['offsets'].values())], [['tablet', 'desktop'], [dict(x=0, y=1)]], '幅ごと')
    for width, want in ((700, 'none'), (701, '0px 1px'), (1100, '0px 1px'), (1101, 'none')):
        a.page.set_viewport_size(dict(width=width, height=900))
        a.settle(200)
        if app == 'article-editor':
            eq(a.js("()=>getComputedStyle(document.querySelector('#article>section:nth-of-type(3)>p')).translate"), want, f'{width}px')
    a.page.set_viewport_size(dict(width=1280, height=900))
    a.settle(300)
    # 外して付け直しても、二重に動かない・データは残る
    saved = a.placement()
    a.js('()=>plUnmount()')
    eq(a.js("()=>document.querySelectorAll('.pl-layer,.pl-panel,[data-pl-grab]').length"), 0, '外した後')
    eq(a.placement(), saved, '外してもデータは残る')
    a.js('()=>{for(let i=0;i<4;i++){plMount();plUnmount()}plMount()}')
    a.select(P + ':nth-of-type(2)')
    a.js("()=>document.activeElement.blur()")
    a.page.keyboard.press('ArrowRight')
    eq(a.js("()=>getComputedStyle(document.querySelectorAll('%s')[1]).translate" % P), '1px', '付け直した後の矢印は1回分')
    a.load(A)
    assert a.js("()=>getComputedStyle(document.querySelectorAll('%s')[1]).translate" % P) == '1px', '再起動'
    a.close()


def touch(browser, app):
    if ENGINE != 'chromium':
        print('未確認：指の入力は Chromium だけ')
        return
    a = App(browser, app, w=1000, h=800, touch=True)
    chrome = "()=>document.documentElement.classList.contains('chrome-hidden')"
    f = Finger(a)
    # 選んでいない所は、ふつうに送れる
    a.js("()=>setTool('select')")
    scroll_to(a, '#article>section:nth-of-type(2)>p')
    y0 = a.js('()=>scrollY')
    f.drag(*spot(a, '#article>section:nth-of-type(2)>p'), 0, -120)
    a.settle(300)
    assert a.js('()=>scrollY') > y0 + 40, '選ぶ前は送れる'
    a.select(P1)
    a.js("()=>{document.querySelector('#pl-panel [aria-label=線に吸着] button:last-child').click();showDock(false)}")
    scroll_to(a, P1)
    y0 = a.js('()=>scrollY')
    f.drag(*spot(a, P1, 60), 40, 30)
    eq([offset(a, 'tablet'), a.js('()=>scrollY') - y0], [[dict(x=40, y=30)], 0], '指で直接')
    # 5・8・11px を続けても、2回タップ（道具を隠す）にならない。クリックで選択も変わらない
    for d in (5, 8, 11, 5, 8, 11):
        f.drag(*spot(a, P1, 60), d, 0, steps=3)
        assert not a.js(chrome), f'{d}px で道具が消えた'
    eq(offset(a, 'tablet'), [dict(x=40 + 2 * (8 + 11), y=30)], 'しきい値 8px')
    # 中の要素（太字）に触れても、段落ごと動く
    a.select(P + ' strong')
    s = a.js("()=>{const e=document.querySelector('#article strong');return e.textContent}")
    scroll_to(a, P + ' strong')
    f.drag(*spot(a, P + ' strong', 4), 24, 16)
    eq(offset(a, 'tablet')[-1], dict(x=24, y=16), f'太字「{s}」から')
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    a.select(P1)
    scroll_to(a, P1)
    # 2本目の指で取り消し
    x, y = spot(a, P1, 60)
    o = offset(a, 'tablet')
    f.drag(x, y, 50, 50, end=False)
    f.send('Start', (x + 50, y + 50), (x + 150, y + 50))
    a.settle(40)
    f.send('Move', (x + 30, y + 50), (x + 190, y + 50))
    f.send('End')
    a.settle(150)
    eq(offset(a, 'tablet'), o, '2本指')
    eq(a.js("()=>document.documentElement.classList.contains('pl-dragging')"), False, '2本指のあと')
    # 指で2倍に拡大した画面でも、指の下に付いてくる（拡大率を二重に掛けない）
    a.select(P1)
    scroll_to(a, P1)
    cdp = a.ctx.new_cdp_session(a.page)
    a.js("()=>{window.px=[];window.pxf=e=>px.push(e.pageX,e.pageY);addEventListener('pointermove',pxf,true);addEventListener('pointerdown',pxf,true)}")
    cdp.send('Emulation.setPageScaleFactor', dict(pageScaleFactor=2))
    a.settle(150)
    f.drag(*spot(a, P1, 60), 40, 30)
    px, zoomed = a.js('()=>px'), a.js('()=>(window.top.visualViewport||{}).scale')
    eq(zoomed, 2, '拡大の試験が効いている')
    last = offset(a, 'tablet')[0]
    assert abs(last['x'] - o[0]['x'] - (px[-2] - px[0])) <= 1 and abs(last['y'] - o[0]['y'] - (px[-1] - px[1])) <= 1 and last != o[0], ('2倍', last, o, px)
    cdp.send('Emulation.setPageScaleFactor', dict(pageScaleFactor=1))
    a.js("()=>{removeEventListener('pointermove',pxf,true);removeEventListener('pointerdown',pxf,true);ArticleEditor.undo()}")
    a.settle()
    a.select(P1)
    scroll_to(a, P1)
    x, y = spot(a, P1, 60)
    # 途中で割り込まれた（pointercancel）
    f.drag(x, y, 30, 30, end=False)
    f.send('Cancel')
    a.settle(100)
    eq(offset(a, 'tablet'), o, '割り込み')
    # 動かしている最中に幅が変わった
    x, y = spot(a, P1, 60)
    f.drag(x, y, 30, 30, end=False)
    a.page.set_viewport_size(dict(width=1200, height=800))
    a.settle(300)
    f.send('End')
    a.settle(100)
    eq([offset(a, 'tablet'), offset(a)], [o, []], '回転')
    a.page.set_viewport_size(dict(width=1000, height=800))
    a.settle(400)
    # 大きい部品・中を送れる部品は、指ではハンドルだけ
    a.select('#article>section:nth-of-type(1)>h2')
    a.js("()=>pickEl(document.querySelector('#article>section'))")
    a.js("()=>{document.querySelector('#article>section').style.minHeight='700px'}")
    scroll_to(a, '#article>section:nth-of-type(1)')
    a.js("()=>{drawHL();pickEl(document.querySelector('#article>section'));showDock(false)}")
    a.settle(150)
    o, y0 = offset(a, 'tablet'), a.js('()=>scrollY')
    f.drag(*spot(a, '#article>section:nth-of-type(1)', 200, 400), 0, -90)
    a.settle(300)
    eq(offset(a, 'tablet'), o, '大きい部品はなぞっても動かない')
    assert a.js('()=>scrollY') > y0 + 30, '大きい部品の上でも送れる'
    f.drag(*spot(a, '.pl-handle'), 40, 0, steps=10)
    eq(len(offset(a, 'tablet')), len(o) + 1, '大きい部品はハンドルで動く')
    # 本物の2回タップは今までどおり
    a.js("()=>deselect()")
    if app == 'article-editor':
        x, y = spot(a, '#article>section:nth-of-type(1)>p:nth-of-type(3)', 30)
        f.tap(x, y)
        a.page.wait_for_timeout(90)
        f.tap(x, y)
        a.settle(200)
        assert a.js(chrome), '本物の2回タップ'
    a.close()


# ---------- 3. 並べ替え ----------
def btn(a, name):
    a.js("t=>[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent===t).click()", name)


def order(browser, app):
    a = App(browser, app)
    base = a.texts()
    heads = "()=>[...document.querySelectorAll('#article h2')].map(e=>e.textContent)"
    a.rule(P + ':nth-of-type(2)', '#ff0000')
    a.select(P1)
    btn(a, '並べ替え')
    scroll_to(a, P1)
    a.page.mouse.click(*spot(a, P1, 40))   # 統合版は、キーを受けるのに枠の中の焦点が要る
    a.settle(60)
    n = a.js(LEN)
    # 矢印で選び、Enter で確定。選ぶだけでは変わらない
    a.page.keyboard.press('ArrowDown')
    assert a.js("()=>!document.querySelector('.pl-slot').hidden"), '入れる場所の線'
    eq(a.texts(), base, '選ぶだけ')
    a.page.keyboard.press('Escape')
    eq([a.texts(), a.js(LEN), a.js("()=>!!document.querySelector('.hit.main')")], [base, n, True], 'Esc')
    a.page.keyboard.press('ArrowDown')
    a.page.keyboard.press('Enter')
    a.settle()
    want = [base[1], base[0], *base[2:]]
    eq([a.texts(), a.js(LEN)], [want, n + 1], '段落を1つ後ろへ')
    eq(a.js("()=>[...document.querySelectorAll('#article p')].filter(e=>getComputedStyle(e).color==='rgb(255, 0, 0)').map(e=>e.textContent)"), [base[1]], '色は同じ部品に付いたまま')
    eq(a.js("()=>document.querySelector('.hit.main')!=null&&document.querySelector('.pl-who').textContent.includes('%s')" % base[0][:6]), True, '選択は動かした部品のまま')
    # 章の見出しの前には入れない
    for _ in range(6):
        a.page.keyboard.press('ArrowUp')
    a.page.keyboard.press('Enter')
    a.settle()
    eq(a.js("()=>document.querySelector('#article>section').firstElementChild.localName"), 'h2', '見出しは先頭のまま')
    eq(a.texts(), base, '元の順に戻した')
    eq(a.placement()['widths'], {}, '元の順なら何も残らない')
    # 見出しを選ぶと章ごと。目次も付いてくる
    a.select('#article>section:nth-of-type(1)>h2')
    a.js('()=>document.activeElement.blur()')
    a.page.keyboard.press('ArrowDown')
    a.page.keyboard.press('Enter')
    a.settle()
    eq([a.js(heads), a.texts('.toc ol a')], [['章2', '章1', '章3']] * 2, '章ごと')
    before = a.js(heads)
    btn(a, '並びを戻す')
    a.settle()
    eq([a.js(heads), a.texts()], [['章1', '章2', '章3'], base], '並びを戻す')
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    eq(a.js(heads), before, '並びを戻したのを戻す')
    # 並べ替え済みの部品の位置を動かしても、付いてくる。位置を戻す・並びを戻すは別々
    btn(a, '自由移動')
    a.select(P1)
    who = a.js("()=>document.querySelector('#article>section>p').textContent")
    a.js('()=>document.activeElement.blur()')
    a.page.keyboard.press('ArrowRight')
    eq(a.js("()=>[...document.querySelectorAll('#article p')].filter(e=>getComputedStyle(e).translate==='1px').map(e=>e.textContent)"), [who], '並べ替えた後の移動')
    btn(a, '位置を戻す')
    eq(a.js(heads), before, '位置だけ戻る')
    # マウスでつかんで、別の段落の後ろへ
    btn(a, '並べ替え')
    Q = '#article > section:nth-of-type(2) > p'   # 章1
    a.select(Q + ':nth-of-type(1)')
    scroll_to(a, Q + ':nth-of-type(1)')
    now = a.texts('#article>section:nth-of-type(2)>p')
    x, y = spot(a, Q + ':nth-of-type(1)', 40)
    b = a.f.locator(Q + ':nth-of-type(%d)' % len(now)).bounding_box()
    a.page.mouse.move(x, y)
    a.page.mouse.down()
    a.page.mouse.move(x, y + 20)
    a.page.mouse.move(x, b['y'] + b['height'] - 2, steps=5)
    a.settle(60)
    assert a.js("()=>!document.querySelector('.pl-slot').hidden"), 'ドラッグ中の線'
    a.page.mouse.up()
    a.settle()
    eq(a.texts('#article>section:nth-of-type(2)>p'), now[1:] + now[:1], 'マウスで並べ替え')
    # 読む順と見た目の順が同じ
    eq(a.js("()=>{const e=[...document.querySelectorAll('#article>section')].map(x=>x.getBoundingClientRect().top);return e.every((v,i)=>!i||v>=e[i-1])}"), True, '見た目の順')
    # 断る物
    for s, why in (('#article td', '並べ替えられない'), ('header.hero h1', '記事の中だけ')):
        a.select(s)
        t = a.js("()=>document.querySelector('.pl-who').textContent")
        assert why in t or 'div.tbl' in t, (s, t)
    a.close()


# ---------- 部品の種類ごと：見本の記事 ----------
def parts(browser, app):
    a = App(browser, app)
    a.open(None)
    a.js("()=>togglePG('cols')")   # 横は見えている線にだけ吸着する
    a.still()
    out = []
    for s in ('h2', 'h3', 'h4', 'p', 'ul', 'ol', 'dl', '.tbl', 'pre', 'blockquote', 'figure', 'aside', 'hr'):
        sel = f'#article > section {s}'
        if not a.js('s=>!!document.querySelector(s)', sel):
            continue
        a.select(sel)
        before = a.js(RECTS)
        t = a.js("""()=>{const q=plSelection();if(q.reason||!q.node)return {why:q.reason};const g=plGeometry(),at=PlacementCore.snap({x:37,y:23},{...g,start:{x:0,y:0}}),n=q.node,r0=n.getBoundingClientRect();
          const why=plCommit({type:'offset',width:q.width,id:q.id,x:0,y:0},{type:'offset',width:q.width,id:q.id,x:at.x,y:at.y});const r=n.getBoundingClientRect(),near=(v,l)=>Math.min(...l.map(k=>Math.abs(k-v)));
          const x=r.left+scrollX,y=(g.base??g.top)+(r.top-r0.top),s=g.lines.y,m=(y-s.origin)/s.step;
          return {tag:n.localName,dx:r.left-r0.left,dy:r.top-r0.top,at,offX:near(x,[...g.lines.x,g.left]),offY:at.y===0?0:Math.abs(m-Math.round(m))*s.step,inside:n.querySelectorAll('*').length,why}}""")
        assert not t.get('why'), (s, t)
        a.js('()=>{snapSections();relayout();snapSections()}')
        a.settle(120)
        after = a.js(RECTS)
        moved = sum(x != y for x, y in zip(before, after))
        assert abs(t['dx'] - t['at']['x']) < .05 and abs(t['dy'] - t['at']['y']) < .05 and t['offX'] < .05 and t['offY'] < .35, (s, t)
        assert 1 <= moved <= t['inside'] + 1, f'{s}：中に無い部品が動いた {moved} > {t["inside"] + 1}'
        out.append(f"{s}→{t['tag']}")
        a.js('()=>ArticleEditor.undo()')
        a.settle(120)
        eq(a.js(RECTS), before, f'{s} を戻す')
    assert len(out) >= 9, out
    a.close()


# ---------- 4. 公開用の書き出し ----------
SAVE = """()=>{window.saved=[];const C=URL.createObjectURL;URL.createObjectURL=b=>{const r=new FileReader();r.onload=()=>saved.push(r.result);r.readAsText(b);return C.call(URL,b)};
 window.names=[];HTMLAnchorElement.prototype.click=function(){names.push(this.download)}}"""


def export(browser, app):
    a = App(browser, app)
    plain = a.js('()=>ArticleEditor.css()')
    a.js("s=>{setSel(s);setProp('color','#ff0000');commit('色',false)}", P + ':nth-of-type(2)')
    o = seed(a, [[P1, 30, 12]], [['#article', [0, 2, 1, 3]]])
    eq(a.js('()=>plMigrate()'), '')
    st = a.state()
    st['placement']['widths'] = o['widths']
    st['placement']['nodes'] = {**st['placement']['nodes'], **o['nodes']}
    assert a.js('s=>ArticleEditor.importState(s)', st)['ok']
    a.settle()
    css = a.js('()=>ArticleEditor.css()')
    assert 'PC は並べ替えがある' in css and 'translate:30px 12px' in css.replace(': ', ':') and '位置の吸着' not in css, css[-1500:]
    order_pc = a.js("()=>[...document.querySelectorAll('#article h2,#article p')].map(e=>e.textContent)")
    a.js(SAVE)

    def save(button, width=None):
        n = a.js('()=>saved.length')
        if width:
            a.js("w=>{document.querySelector('#xfixw').value=w}", width)
        a.js('b=>document.querySelector(b).click()', button)
        try:
            a.f.wait_for_function('n=>saved.length>n', arg=n, timeout=15000)
        except Exception:
            raise AssertionError('書き出し：' + a.js("()=>document.querySelector('#xmsg').textContent"))
        return a.js('()=>saved.at(-1)'), a.js('()=>names.at(-1)')

    H = "()=>[...document.querySelectorAll('#article h2,#article p')].map(e=>e.textContent)"
    OVER = '()=>document.documentElement.scrollWidth-document.documentElement.clientWidth'
    html, name = save('#xresp')
    assert name.endswith('-responsive.html'), name
    for bad in ('#pl-panel', 'PlacementKit', 'data-pl-', 'localStorage', 'class="ui', 'hit main', 'id="dock"', 'id="gridbtn"', 'id="share"'):
        assert bad not in html, f'編集の道具が混ざった：{bad}'
    fixed = {w: save('#xfix', w) for w in ('desktop', 'tablet', 'phone')}
    eq([n.rsplit('-', 2)[1] for _, n in fixed.values()], ['desktop', 'tablet', 'phone'], 'ファイル名に幅')
    rects = a.js(RECTS)
    a.js("()=>{const s=document.querySelector('#xjson');s&&s.click()}")
    a.close()

    ctx = browser.new_context(viewport=dict(width=1280, height=900))
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.set_content(html, wait_until='load')
    page.wait_for_timeout(500)
    eq(page.evaluate("()=>[getComputedStyle(document.querySelector('.toc ol')).listStyleType,getComputedStyle(document.querySelector('.rail')).gridColumnEnd,getComputedStyle(document.querySelector('header.hero')).backgroundColor!=='rgba(0, 0, 0, 0)']"), ['none', '4', True], '題・目次の見た目')
    eq(page.evaluate(H), order_pc, '公開 HTML の並び')
    eq(page.evaluate("()=>[...document.querySelectorAll('.toc ol a')].map(e=>e.textContent)"), ['章2', '章1', '章3'], '公開 HTML の目次')
    red = "()=>[...document.querySelectorAll('#article p')].filter(e=>getComputedStyle(e).color==='rgb(255, 0, 0)').length"
    eq(page.evaluate(red), 1, '個別の色')
    src = ['章1', '章2', '章3']
    for w in (320, 390, 700, 701, 820, 1100, 1101, 1280):
        page.set_viewport_size(dict(width=w, height=900))
        page.wait_for_timeout(250)
        eq(page.evaluate("()=>[...document.querySelectorAll('#article h2')].map(e=>e.textContent)"), ['章2', '章1', '章3'] if w > 1100 else src, f'公開 {w}px')
        eq(page.evaluate("()=>[...document.querySelectorAll('#article p')].filter(e=>getComputedStyle(e).translate!=='none').length"), 1 if w > 1100 else 0, f'公開 {w}px の位置')
        assert page.evaluate(OVER) <= 1, f'公開 {w}px で横にはみ出した'
    # 小数の幅でも、どれか1つの幅に決まる（700.5＝タブレット、1100.5＝PC）
    for w, want in ((700.5, src), (1100.5, ['章2', '章1', '章3'])):
        got = page.evaluate('''([h,w])=>new Promise(k=>{const f=document.createElement('iframe');f.style.cssText='border:0;height:600px;width:'+w+'px';f.srcdoc=h;f.onload=()=>setTimeout(()=>{k([...f.contentDocument.querySelectorAll('#article h2')].map(e=>e.textContent));f.remove()},200);document.body.append(f)})''', [html, w])
        eq(got, want, f'公開 {w}px')
    # Tab の順も、目に見える順
    page.evaluate("()=>scrollTo(0,0)")
    hrefs = []
    for _ in range(40):
        page.keyboard.press('Tab')
        h = page.evaluate("()=>document.activeElement.closest('.toc')?document.activeElement.textContent:''")
        hrefs += [h] if h else []
    eq(hrefs[:3], ['章2', '章1', '章3'], 'Tab の順')
    eq(errs, [], '公開 HTML のエラー')
    ctx.close()
    # スクリプトなし：選んだ幅の並びのまま、どの幅でもはみ出さない
    ctx = browser.new_context(java_script_enabled=True)
    for k, (html, name) in fixed.items():
        assert '<script' not in html and ' onclick' not in html, f'{k}：スクリプトが残った'
        page = ctx.new_page()
        page.set_content(html, wait_until='load')
        for w in (320, 390, 700, 701, 820, 1100, 1101, 1280, 1600):
            page.set_viewport_size(dict(width=w, height=900))
            eq(page.evaluate("()=>[...document.querySelectorAll('#article h2')].map(e=>e.textContent)"), ['章2', '章1', '章3'] if k == 'desktop' else src, f'固定 {k} {w}px')
            assert page.evaluate(OVER) <= 1, f'固定 {k} を {w}px で開くと横にはみ出した'
        page.close()
    ctx.close()
    # 配置が無ければ、書き出す CSS も zip も今までと同じ。配置があれば zip に並べる処理が入る
    a = App(browser, app, post=None)
    a.ctx.add_init_script("""window.claude={use:async n=>n==='downloads'?{save:({data})=>{const r=new FileReader();r.onload=()=>window.archive=r.result;r.readAsDataURL(data)}}:null};""")
    a.load(A)

    def zipped():
        a.js("()=>{window.archive=null;document.querySelector('#xcur').click();document.querySelector('#xdl').click()}")
        a.f.wait_for_function('!!window.archive', timeout=15000)
        z = zipfile.ZipFile(io.BytesIO(base64.b64decode(a.js("()=>archive.split(',')[1]"))))
        return {n: z.read(n).decode('utf-8', 'replace') for n in z.namelist()}

    z = zipped()
    assert not [n for n in z if 'placement' in n] and not any('data-edit-id' in v for n, v in z.items() if n.endswith(('.html', '.css'))), list(z)
    assert a.js('s=>ArticleEditor.importState(s)', st)['ok']
    a.settle()
    z = zipped()
    page_html = next(v for n, v in z.items() if n.endswith('.html'))
    assert 'placement.js' in z and '<script src="placement.js">' in page_html and 'data-edit-id' in page_html, list(z)
    a.js("()=>ArticleEditor.undo()")
    a.settle()
    eq(a.js('()=>ArticleEditor.css()'), plain, '未編集の CSS')
    a.close()


# ---------- 5. 記事エディターの無い画面に載せる（部品として独立しているか・拡大率） ----------
MINI = """<!doctype html><meta charset=utf-8><style>body{margin:0;height:3000px}#stage{transform:scale(2);transform-origin:0 0;width:400px;padding:20px}#stage>div{width:100px;height:30px;margin:10px;background:#ccc}%s</style>
<div id=stage><div data-edit-id=a>A</div><div data-edit-id=b>B</div><div data-edit-id=c>C</div></div><div id=layer></div><div id=panel></div><style id=out></style><script>%s</script><script>%s</script><script>
const C=PlacementCore,stage=document.getElementById('stage'),log=[],subs=new Set();let chosen='a',offsets={},tmp=null,width='desktop';
const paint=()=>{document.getElementById('out').textContent=Object.entries({...offsets,...tmp}).map(([k,v])=>C.sel(k)+'{translate:'+v.x+'px '+v.y+'px}').join('')};
const tell=w=>subs.forEach(f=>f(w)),$n=id=>document.querySelector(C.sel(id));
const host={layer:document.getElementById('layer'),panel:document.getElementById('panel'),
 selection(){const n=$n(chosen),nodes=[...stage.children];return {documentId:'mini',width,id:chosen,label:chosen,node:n,reason:'',offset:offsets[chosen]||{x:0,y:0},siblings:nodes.filter(e=>e!==n),order:{id:chosen,node:n,label:chosen,parentId:'stage',parent:stage,nodes,list:nodes.map(e=>e.dataset.editId),lock:0,custom:false}}},
 geometry(){const out=document.getElementById('out'),t=out.textContent;out.textContent='';const r=$n(chosen).getBoundingClientRect();out.textContent=t;return {width,scale:2,left:r.left+scrollX,top:r.top+scrollY,base:null,lines:{x:[0,100,200],y:null}}},
 preview(c){tmp={[c.id]:{x:c.x,y:c.y}};paint()},rollback(){tmp=null;paint()},claimGesture(){},
 commit(before,after,o){tmp=null;log.push([before,after,o.key]);if(after.type==='offset')offsets[after.id]={x:after.x,y:after.y};else C.applyOrder(document,{base:{},widths:{}},'')||after.list.forEach(k=>stage.append($n(k)));paint();return ''},
 onChange(f){subs.add(f);return ()=>subs.delete(f)}};
let kit=PlacementKit.mount(host);</script>"""


def host(browser, app):
    at = Path(__file__).resolve().parent.parent / 'plugins/placement'
    ctx = browser.new_context(viewport=dict(width=1000, height=800))
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.set_content(MINI % tuple((at / n).read_text(encoding='utf-8') for n in ('placement.css', 'placement-core.js', 'placement.js')))
    press = lambda label, i=0: page.evaluate("([l,i])=>document.querySelector('[aria-label=\"'+l+'\"]').children[i].click()", [label, i])
    press('線に吸着', 1)
    m = page.mouse

    def drag(sel, dx, dy):
        b = page.locator(sel).bounding_box()
        x, y = b['x'] + 20, b['y'] + 20
        m.move(x, y)
        m.down()
        m.move(x + dx / 2, y + dy / 2)
        m.move(x + dx, y + dy)
        m.up()

    x0 = page.locator('[data-edit-id=a]').bounding_box()
    drag('[data-edit-id=a]', 60, 20)
    x1 = page.locator('[data-edit-id=a]').bounding_box()
    eq([x1['x'] - x0['x'], x1['y'] - x0['y']], [60, 20], '2倍の画面でも指の下に付いてくる')
    eq(page.evaluate('offsets'), dict(a=dict(x=30, y=10)), '保存は部品の CSS px')
    drag('.pl-handle', 80, 0)
    eq(page.evaluate('offsets.a'), dict(x=40, y=10), '2倍・4:1 の微調整')
    press('線に吸着', 0)
    drag('[data-edit-id=a]', 50, 0)
    left = page.locator('[data-edit-id=a]').bounding_box()['x']
    assert min(abs(left - v) for v in (0, 100, 200)) < .05, f'2倍の画面での吸着 {left}'
    # 幅・選択が変わったら取り消す
    n = page.evaluate('log.length')
    b = page.locator('[data-edit-id=a]').bounding_box()
    m.move(b['x'] + 20, b['y'] + 20)
    m.down()
    m.move(b['x'] + 80, b['y'] + 80)
    page.evaluate("tell('width')")
    eq([page.evaluate('kit.state().dragging'), page.evaluate('tmp')], [False, None], '幅の変化で取り消し')
    m.up()
    eq(page.evaluate('log.length'), n, '取り消しの後は確定しない')
    # 並べ替え
    page.evaluate("kit.setMode('order')")
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    eq(page.evaluate("[...stage.children].map(e=>e.dataset.editId).join('')"), 'bac', '並べ替え')
    # 外すと何も残らず、付け直しても1回だけ
    keep = page.evaluate('offsets')
    page.evaluate('kit.dispose();kit.dispose()')
    eq(page.evaluate("[document.querySelectorAll('.pl-layer,.pl-panel,[data-pl-grab]').length,subs.size,offsets]"), [0, 0, keep], '外した後')
    n = page.evaluate('log.length')
    page.keyboard.press('ArrowRight')
    drag('[data-edit-id=a]', 50, 50)
    eq(page.evaluate('log.length'), n, '外した後は動かない')
    page.evaluate("for(let i=0;i<5;i++)PlacementKit.mount(host).dispose();kit=PlacementKit.mount(host);kit.setMode('free')")
    page.keyboard.press('ArrowRight')
    eq([page.evaluate('log.length'), page.evaluate("document.querySelectorAll('.pl-layer').length")], [n + 1, 1], '付け直し')
    eq(errs, [], 'エラー')
    ctx.close()


# ---------- 余白（margin-top）：リストの1つ目＝全体、2つ目から後ろ＝項目の間を全部 ----------
LISTS = dict(A, id='l1', html='<section><h2 id="s1">章1</h2><p>リストの前の段落。</p><ul><li>甲</li><li>乙<strong>太字</strong></li><li>丙<ol><li>子一</li><li>子二</li></ol></li><li>丁</li></ul><p>リストの後の段落。</p>'
             '<dl><dt>語一</dt><dd>説明一</dd><dt>語二</dt><dd>説明二</dd><dt>語三</dt><dd>説明三</dd></dl><p>最後の段落。</p></section>' + A['html'])
UL = '#article>section:nth-of-type(1)>ul'
DL = '#article>section:nth-of-type(1)>dl'
TOPS = """([l,after])=>{const e=document.querySelector(l),t=x=>Math.round((x.getBoundingClientRect().top+scrollY)*10)/10;return [[...e.children].filter(x=>!x.matches('dd')).map(t),t(document.querySelector(after))]}"""


def spaces(a, width='desktop'):
    return a.placement()['widths'].get(width, {}).get('spaces', {})


def space(browser, app):
    a = App(browser, app, post=LISTS)
    after = UL + '+p'
    a.select(UL + '>li:nth-child(1)')
    btn(a, '余白')
    scroll_to(a, UL)
    B = a.state()['pageGrid']['B']
    first = a.js(TOPS, [UL, after])
    clean = a.js(RECTS)

    # 1つ目をつかむ＝リスト全体。下へ動かすと後ろの段落も下がり、項目の間は変わらない
    mouse(a, UL + '>li:nth-child(1)', 0, 4 * B, at=(20, 10))
    a.settle(200)
    now = a.js(TOPS, [UL, after])
    eq([round(y - x, 1) for x, y in zip(first[0], now[0])], [4 * B] * 4, '全体が下がる')
    assert now[1] > first[1] + B, ('後ろも下がる', first, now)
    s = list(spaces(a).values())[0]
    assert set(s) == {'top'} and s['top']['px'] > 0 and s['top']['grid'], s
    eq(a.js("()=>[...document.querySelectorAll('.pl-num')].map(i=>+i.value)"), [s['top']['px'], 0], '数字の欄')
    a.js('()=>{relayout();snapSections();snapSections()}')
    eq(a.js(TOPS, [UL, after]), now, '揃え直しても動かない')
    # 上へ：元より上へ動かすとマイナス
    mouse(a, UL + '>li:nth-child(1)', 0, -6 * B, at=(20, 10))
    a.settle(200)
    up = a.js(TOPS, [UL, after])
    eq([round(y - x, 1) for x, y in zip(first[0], up[0])], [-2 * B] * 4, '全体が上がる')
    eq(list(spaces(a).values())[0]['top'], dict(px=-2 * B, grid=True), 'マイナスの余白')
    a.js('()=>{ArticleEditor.undo();ArticleEditor.undo()}')
    a.settle()
    eq(a.js(RECTS), clean, '2回戻すと元どおり')
    eq(spaces(a), {}, '戻した後のデータ')

    # 2つ目から後ろ＝間を全部。つかんだ項目は指に付いてくる（4つ目を 3 段分下げると、間は 1 段ずつ）
    for n in (2, 4):
        a.select(UL + f'>li:nth-child({n})')
        mouse(a, UL + f'>li:nth-child({n})', 0, (n - 1) * 2 * B, at=(20, 10))
        a.settle(200)
        g = a.js(TOPS, [UL, after])
        eq([round(y - x, 1) for x, y in zip(first[0], g[0])], [0, 2 * B, 4 * B, 6 * B], f'{n}つ目で間が開く')
        eq(list(spaces(a).values()), [dict(gap=dict(px=2 * B, grid=True))], '間のデータ')
        a.js('()=>ArticleEditor.undo()')
        a.settle()
    eq(a.js(RECTS), clean, '間も戻る')
    # 指で動かしても同じ。微調整・取り消し
    a.select(UL + '>li:nth-child(2)')
    mouse(a, UL + '>li:nth-child(2)', 0, 20, up=False, at=(20, 10))
    a.page.keyboard.press('Escape')
    a.page.mouse.up()
    a.settle()
    eq(a.js(RECTS), clean, 'Esc で元どおり')
    a.page.keyboard.press('ArrowUp')
    a.page.keyboard.press('ArrowUp')
    a.settle()
    eq(list(spaces(a).values()), [dict(gap=dict(px=-2, grid=False))], '矢印で 1px ずつ・マイナス')
    g = a.js(TOPS, [UL, after])
    eq([round(y - x, 1) for x, y in zip(first[0], g[0])], [0, -2, -4, -6], '矢印の分だけ全部つまる')
    text = a.js("s=>[...document.querySelectorAll(s)].map(e=>{const r=document.createRange();r.selectNodeContents(e.firstChild);return Math.round((r.getBoundingClientRect().top-e.getBoundingClientRect().top)*10)/10})", UL + '>li')
    assert len(set(text)) == 1, ('文字だけが別にずれない', text)
    btn(a, '余白を戻す')
    a.settle()
    eq(a.js(RECTS), clean, '余白を戻す')
    # 数字の欄。1つ目を選んだままでも「間」を変えられる
    a.select(UL + '>li:nth-child(1)')
    num = a.f.locator('.pl-num')
    num.nth(1).fill('9')
    num.nth(1).press('Enter')
    num.nth(0).fill('-5')
    num.nth(0).press('Enter')
    a.settle()
    eq(list(spaces(a).values()), [dict(top=dict(px=-5, grid=False), gap=dict(px=9, grid=False))], '数字')
    eq([round(y - x, 1) for x, y in zip(first[0], a.js(TOPS, [UL, after])[0])], [-5, 4, 13, 22], '数字どおり')
    css = a.js('()=>ArticleEditor.css()')
    assert '>li~li{margin-top:9px}' in css and '{margin-top:-5px}' in css, css[-900:]
    # JSON で往復
    st = a.state()
    a.js('()=>{ArticleEditor.undo();ArticleEditor.undo()}')
    a.settle()
    eq(a.js(RECTS), clean, '戻る')
    q = a.js('s=>ArticleEditor.importState(s)', st)
    assert q['ok'], q
    a.settle()
    eq(a.placement(), st['placement'], 'JSON の往復')
    eq([round(y - x, 1) for x, y in zip(first[0], a.js(TOPS, [UL, after])[0])], [-5, 4, 13, 22], 'JSON から同じ位置')
    # ほかの幅には効かない
    a.page.set_viewport_size(dict(width=600, height=900))
    a.settle(400)
    eq(a.js("s=>[getComputedStyle(document.querySelector(s+'>li:nth-child(2)')).marginTop]", UL), ['0px'], '別の幅')
    a.page.set_viewport_size(dict(width=1280, height=900))
    a.settle(400)
    # 線に合わせた余白を書き出す（幅ごとの配置つき・並びを固定）。編集画面と同じ位置になる
    a.js(f"()=>{{const s=ArticleEditor.state();for(const q of Object.values(s.placement.widths.desktop.spaces))Object.assign(q,{{top:{{px:-{B},grid:true}},gap:{{px:{2 * B},grid:true}}}});ArticleEditor.importState(s)}}")
    a.settle(400)
    want = a.js(TOPS, [UL, after])
    a.js(SAVE)
    for b in ('#xresp', '#xfix'):
        n = a.js('()=>saved.length')
        a.js('b=>document.querySelector(b).click()', b)
        a.f.wait_for_function('n=>saved.length>n', arg=n, timeout=15000)
        page = browser.new_page(viewport=dict(width=1280, height=900))
        page.route(re.compile('^https?://'), lambda r: r.fulfill(status=200, content_type='text/css', body=''))
        page.set_content(a.js('()=>saved.at(-1)'), wait_until='load')
        page.wait_for_timeout(700)
        got = page.evaluate(TOPS, [UL, after])
        eq([round(x - got[0][0], 1) for x in got[0] + got[1:]], [round(x - want[0][0], 1) for x in want[0] + want[1:]], '書き出し ' + b)
        gap = "s=>{const e=document.querySelector(s);return Math.round((e.getBoundingClientRect().top-e.previousElementSibling.getBoundingClientRect().bottom)*10)/10}"
        eq(page.evaluate(gap, UL), a.js(gap, UL), '書き出し ' + b + ' の前の段落との間')
        page.close()
    a.js('s=>ArticleEditor.importState(s)', st)
    a.settle()
    # あとから「ボックス」で決めた余白が勝つ
    a.select(UL)
    a.js("()=>{setProp('margin-top','50px');ArticleEditor.commit('試験')}")
    a.settle()
    eq(list(spaces(a).values()), [dict(gap=dict(px=9, grid=False))], 'ボックスで上書き')
    eq(a.js("s=>getComputedStyle(document.querySelector(s)).marginTop", UL), '50px', 'ボックスの値')

    # 入れ子のリスト・定義の一覧・段落
    a.open(LISTS)
    a.js("()=>{for(let i=0;i<9;i++)ArticleEditor.undo()}")
    a.settle()
    for sel, root, key, want in ((UL + ' ol>li:nth-child(2)', UL + ' ol', 'gap', [0, 2 * B]), (UL + ' ol>li:nth-child(1)', UL + ' ol', 'top', [2 * B] * 2),
                                 (DL + '>dd:nth-of-type(2)', DL, 'gap', [0, 2 * B, 4 * B]), (DL + '>dt:nth-of-type(1)', DL, 'top', [2 * B] * 3)):
        a.select(sel)
        scroll_to(a, sel)
        t0, k0 = a.js(TOPS, [root, after]), len(a.js(RECTS))
        mouse(a, sel, 0, 2 * B, at=(20, 12))
        a.settle(200)
        t1 = a.js(TOPS, [root, after])
        eq([round(y - x, 1) for x, y in zip(t0[0], t1[0])], want, sel)
        a.js('()=>ArticleEditor.undo()')
        a.settle()
        eq(a.js(TOPS, [root, after]), t0, '戻す ' + sel)
    p = '#article>section:nth-of-type(1)>p:nth-of-type(2)'
    a.select(p)
    scroll_to(a, p)
    y = a.js("s=>document.querySelector(s).getBoundingClientRect().top", p)
    mouse(a, p, 0, 3 * B, at=(20, 10))
    a.settle(200)
    eq(round(a.js("s=>document.querySelector(s).getBoundingClientRect().top", p) - y, 1), 3 * B, '段落')
    a.close()

    # 指（スマホ幅）
    a = App(browser, app, w=390, h=800, touch=True, post=LISTS)
    a.select(UL + '>li:nth-child(3)')
    btn(a, '余白')
    a.js("()=>{document.getElementById('dock').hidden=true}")
    scroll_to(a, UL)
    B = a.state()['pageGrid']['B']
    t0 = a.js(TOPS, [UL, after])
    Finger(a).drag(*spot(a, UL + '>li:nth-child(3)', 20, 10), 0, 4 * B)
    a.settle(300)
    eq([round(y - x, 1) for x, y in zip(t0[0], a.js(TOPS, [UL, after])[0])], [0, 2 * B, 4 * B, 6 * B], '指')
    eq(list(spaces(a, 'phone').values()), [dict(gap=dict(px=2 * B, grid=True))], 'スマホ幅に保存')
    a.close()


TESTS = dict(identity=identity, move=move, touch=touch, parts=parts, order=order, space=space, export=export, host=host)


def main():
    args = sys.argv[1:]
    apps = ['article-editor', 'editorial-studio']
    if '--app' in args:
        i = args.index('--app')
        apps = [args[i + 1]]
        del args[i:i + 2]
    bad = 0
    with sync_playwright() as p:
        browser = getattr(p, ENGINE).launch()
        for name in args or TESTS:
            for app in apps if name != 'host' else ['host']:
                try:
                    TESTS[name](browser, app)
                    print(f'PASS {name} {app}', flush=True)
                except Exception:
                    bad += 1
                    print(f'FAIL {name} {app}\n{traceback.format_exc()[-1800:]}', flush=True)
        browser.close()
    print('失敗', bad)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
