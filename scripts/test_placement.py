"""配置（自由移動・並べ替え・保存・書き出し）の検査。DC#024・クラやん（claude-code）2027-01-01。本物の画面を開いて操作し、位置を測る。

  uv run --no-project --python 3.12 --with playwright==1.63.0 python scripts/test_placement.py [identity|move|order|export|host] [--app article-editor|editorial-studio]
  BROWSER=webkit で WebKit。PLACEMENT_SHOTS=<置き場所> で撮影。計算だけの試験は node --test plugins/placement/test.mjs
"""
import html
import json
import os
import re
import sys
import traceback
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
    def __init__(self, browser, app='article-editor', w=1280, h=900, touch=False, scale=1, dark=False, config=None, post=A):
        self.app, self.errors = app, []
        self.ctx = browser.new_context(viewport=dict(width=w, height=h), has_touch=touch, device_scale_factor=scale, color_scheme='dark' if dark else 'light')
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(10000)
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        body = (ROOT / 'apps' / app / 'index.html').read_text()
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


TESTS = dict(identity=identity)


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
