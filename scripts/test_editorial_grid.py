"""グリッドのタブと位置の吸着の検査（#017・クラやん 2026-12-27）。単体の記事エディターと Editorial Studio の両方を、画面の部品だけで操作して測る。

  python scripts/test_editorial_grid.py [article-editor|editorial-studio]
  BROWSER=webkit で WebKit。CHROME=<道すじ> で手元の Chrome。GRID_SHOTS=<置き場所> で撮影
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
SHOTS = os.environ.get('GRID_SHOTS')
KEY = 'swiss-blog-ui-v1'
# 報告された設定：B 7px・原点 0・L 1・g 8・濃さ 5%。本文 16px × 1.75＝28px（4B）
# v=2・unit='step'・band=False＝1B ごとに揃える前からの動き。1行ごとの揃え（既定）は lines() で見る
REPORTED = dict(pg=dict(v=2, unit='step', band=False, bl=False, B=7, off=0, L=1, g=8, a=5, snap=True, cols=False, base=False, rows=False),
                lay=dict(rhythm=dict(version=2, mode='auto', div=4, origin=0, size=16, ratio=1.75, px=None, fixed=None, held=None, links={})))
HOST = """window.claude={use:async n=>n==='downloads'?{save:({data})=>{const r=new FileReader();r.onload=()=>window.archive=r.result;r.readAsDataURL(data)}}:null};"""
P1 = '.prose section>p'
# 1つの座標（ページの CSS px）で、箱の上端・1行目の基準線・横罫線からのずれを測る
MEASURE = """sel=>{const s=getComputedStyle(document.documentElement),B=parseFloat(s.getPropertyValue('--grid-step')),o=parseFloat(s.getPropertyValue('--grid-origin'));
 const off=y=>y==null?null:(((y-o+B/2)%B)+B)%B-B/2;
 return [...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length&&!e.closest('.ui')).map(e=>{const r=e.getBoundingClientRect(),y=firstBaseline(e);
  return {top:r.top+scrollY,h:r.height,w:r.width,base:y,dt:off(r.top+scrollY),db:off(y),lh:getComputedStyle(e).lineHeight}})}"""


class App:
    def __init__(self, browser, app, w=1180, h=820, saved=REPORTED, scale=1, dark=False, touch=False):
        self.name = f'{app} {w}x{h} @{scale}'
        self.errors = []
        self.ctx = browser.new_context(viewport=dict(width=w, height=h), device_scale_factor=scale, has_touch=touch, color_scheme='dark' if dark else 'light')
        self.page = page = self.ctx.new_page()
        page.set_default_timeout(10000)
        page.on('pageerror', lambda e: self.errors.append(str(e)))
        seed = f"if(!localStorage.getItem('{KEY}'))localStorage.setItem('{KEY}',JSON.stringify({json.dumps(saved)}));" if saved else ''
        pre, tag = '<script>' + seed + HOST + '</script>', '<head>'
        if app == 'editorial-studio':
            pre, tag = html.escape(pre, quote=False).replace('"', '&quot;'), '&lt;head&gt;'
        body = (ROOT / 'apps' / app / 'index.html').read_text().replace(tag, tag + pre, 1).replace("DEF.pg.at={v:2,style:'atlas'", "DEF.pg.at={v:2,style:'blue'").replace("return {...a,v:2,style:'atlas'", "return {...a,v:2,style:'blue'")   # ここは青いガイドの試験。既定（Atlas）は test_atlas_grid.py
        page.route(re.compile(r'^https?://'), lambda r: r.fulfill(body=body, content_type='text/html') if r.request.url == 'http://localhost/'
                   else r.fulfill(status=200, content_type='text/css', body=''))
        self.app = app
        self.load()

    def load(self):
        self.page.goto('http://localhost/')
        if self.app == 'editorial-studio':
            self.page.locator('#article-tab').click()
        self.f = self.page.main_frame
        if self.app == 'editorial-studio':
            self.f = self.page.wait_for_selector('#article-frame').content_frame()
        self.f.wait_for_load_state('load')
        self.f.wait_for_function("document.readyState==='complete'&&typeof snapSections==='function'")
        self.page.wait_for_timeout(700)
        self.ev = self.f.evaluate
        self.rest()
        self.rest()
        self.ev = self.f.evaluate

    def click(self, i):
        self.ev("i=>document.getElementById(i).click()", i)
        self.rest()

    def field(self, i, v):
        self.ev("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}", [i, v])
        self.rest()

    def tab(self, t):
        self.ev("t=>{showDock(true);setTab(t)}", t)

    def pick(self, sel):
        self.ev("s=>{setSel(s);setTab('props')}", sel)
        self.page.wait_for_timeout(60)

    def own(self, kind, v):
        self.ev("([k,v])=>document.querySelector(`#al-${k} [data-v=\"${v}\"]`).click()", [kind, v])
        self.rest()

    def rest(self):
        """吸着は 90ms まとめてから走る。遅い機械でも必ずその後に測るよう、ページの中の時計で待つ"""
        self.ev("()=>new Promise(r=>setTimeout(()=>requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(r),150)),100))")

    def m(self, sel=P1):
        return self.ev(MEASURE, sel)

    def text(self, i):
        return self.ev("i=>document.getElementById(i).textContent", i)

    def pressed(self, i):
        return self.ev("i=>document.getElementById(i).getAttribute('aria-pressed')", i) == 'true'

    def guides(self, *want):
        for k in ['cols', 'base', 'rows', 'baseline', 'line', 'em']:
            if self.pressed('rh-' + k) != (k in want):
                self.click('rh-' + k)

    def shot(self, name):
        if SHOTS:
            self.page.screenshot(path=Path(SHOTS) / f'{self.app}-{name}.png')

    def done(self):
        assert not self.errors, (self.name, self.errors[:3])
        self.ctx.close()
        print('PASS', self.name, flush=True)


def on(v):
    return v is not None and abs(v) <= .5


def same(a, b, key=('top', 'h', 'base'), tol=.05):
    assert len(a) == len(b)
    for x, y in zip(a, b):
        for k in key:
            assert (x[k] is None) == (y[k] is None) and (x[k] is None or abs(x[k] - y[k]) <= tol), (k, x, y)


def controls(a):
    """1つの絵のボタン → グリッドのタブ。表示の切り替えは配置を動かさない"""
    ev, f = a.ev, a.f
    assert ev("['tg-cols','tg-base','tg-rows','pgSnap','opt-grid','pgB'].every(i=>!document.getElementById(i))")
    ev("showDock(false)")
    icon = f.locator('#tg-grid')
    assert icon.get_attribute('aria-expanded') == 'false'
    icon.click()
    assert f.locator('#gd').is_visible() and icon.get_attribute('aria-expanded') == 'true'
    assert not ev("document.getElementById('tg-grid').hasAttribute('data-guides')")
    assert f.locator('#opt').is_hidden()
    f.locator('#dclose').click()
    assert ev("document.activeElement.id") == 'tg-grid' and icon.get_attribute('aria-expanded') == 'false'
    a.page.keyboard.press('Enter')
    assert f.locator('#gd').is_visible()
    # 選択ツールのまま開ける
    f.locator('#rail [data-tool=select]').click()
    icon.click()
    assert f.locator('#gd').is_visible() and f.locator('#opt-sel').is_visible()
    f.locator('#rail [data-tool=browse]').click()
    everything = 'header.hero,main.art,#article>*,#article section>*,footer.foot'
    before = a.m(everything)
    for k in ['cols', 'base', 'rows', 'baseline', 'line', 'em']:
        a.click('rh-' + k)
        assert a.pressed('rh-' + k), k
        assert ev("document.getElementById('tg-grid').hasAttribute('data-guides')")
        same(before, a.m(everything), tol=0)
        a.click('rh-' + k)
    a.guides('cols', 'base', 'rows', 'baseline', 'line', 'em')
    for i, v in [('pgA', 60), ('pgL', 3), ('pgG', 2), ('pgA', 5), ('pgL', 1), ('pgG', 8)]:
        a.field(i, v)
        same(before, a.m(everything), tol=0)
    assert '63px' in a.text('gd-mod') and '線 5%' in a.text('gd-alpha')
    # G / B / R は同じ状態を変える
    ev("document.activeElement.blur()")
    for key, k in [('g', 'cols'), ('b', 'base'), ('r', 'rows')]:
        a.page.keyboard.press(key)
        assert not a.pressed('rh-' + k), key
        a.page.keyboard.press(key)
        assert a.pressed('rh-' + k), key
    ev("scrollTo(0,document.querySelector('.prose h2').getBoundingClientRect().top+scrollY-90)")
    a.page.wait_for_timeout(250)
    a.shot('guides')
    a.click('rh-hide')
    assert not ev("document.getElementById('tg-grid').hasAttribute('data-guides')")
    # 横にはみ出さない
    assert ev("[...document.querySelectorAll('#gd *')].every(e=>{const r=e.getBoundingClientRect(),d=document.getElementById('dock').getBoundingClientRect();return !r.width||r.right<=d.right+1&&r.left>=d.left-1})")
    # B は「固定」を選ぶまで入れられない
    assert f.locator('#rh-fixed').is_disabled() and f.locator('#rh-fixed').input_value() == '7'
    a.field('rh-mode', 'fixed')
    assert f.locator('#rh-fixed').is_enabled()
    a.field('rh-mode', 'auto')


def everything_on_grid(a):
    """本文だけでなく、表・注・数式・コード・リスト・目次・見本帳・フォーム・一覧・フッターの全部の行が横罫線に乗る（あずま 2026-12-30）"""
    bad = a.ev("""()=>{const rs=getComputedStyle(document.documentElement),B=parseFloat(rs.getPropertyValue('--grid-step')),off=y=>{const r=((y+B/2)%B+B)%B-B/2;return r};
      const mark=document.createElement('span');mark.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline;line-height:0;padding:0;margin:0;border:0';
      const out=[];let n=0;const q='.toc a,.rail h2,.hmeta :is(dt,dd),.prose :is(p,li,dt,dd,td,th,caption,figcaption,summary,.note,pre,blockquote footer),#specimen :is(p,li,dt,dd,td,th,caption,label,legend),.related :is(h2,.rt),footer.foot :is(h3,li a,p)';
      for(const e of document.querySelectorAll(q)){
        if(!e.getClientRects().length||!e.textContent.trim()||e.closest('details:not([open])')&&!e.closest('summary')||e.querySelector('p,li,td,dt,input,legend')||e.querySelector('[style*=grid]')||/grid|flex/.test(getComputedStyle(e).display))continue;
        e.prepend(mark);const d=off(mark.getBoundingClientRect().bottom+scrollY);mark.remove();n++;if(Math.abs(d)>.6)out.push([e.localName,e.className,e.textContent.trim().slice(0,16),+d.toFixed(2)])}
      return {n,out}}""")
    assert bad['n'] > 150, bad['n']
    assert not bad['out'], bad['out'][:12]
    # 列：一覧とフッターと表の列の頭が、段の線（表は 1/4 の線も）の上
    edge = a.ev("""()=>{const rs=getComputedStyle(document.documentElement),n=+rs.getPropertyValue('--cols'),G=parseFloat(rs.getPropertyValue('--G')),w=document.querySelector('.wrap'),r=w.getBoundingClientRect(),c=getComputedStyle(w),x0=r.left+parseFloat(c.paddingLeft),cw=(r.width-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-(n-1)*G)/n,o=[];
      const far=(x,k)=>{let m=1e9;for(let i=0;i<n;i++)for(let j=0;j<k;j++)m=Math.min(m,Math.abs(x-x0-i*(cw+G)-cw*j/k));return m};
      for(const [q,k] of [['.cov li',innerWidth>1100?4:1],['footer.foot .journal-cols>*',1],['.hmeta>*',1]])for(const e of document.querySelectorAll(q)){const d=far(e.getBoundingClientRect().left,k);if(d>1)o.push([q,e.textContent.trim().slice(0,12),+d.toFixed(2)])}
      if(innerWidth>700)for(const e of document.querySelectorAll('.prose table tr:first-child>*')){const d=far(e.getBoundingClientRect().left,4);if(d>1)o.push(['table',e.textContent,+d.toFixed(2)])}
      return o}""")
    assert not edge, edge[:12]
    # 文の中のキーの絵は、つぶれずに見える
    assert a.ev("[...document.querySelectorAll('.prose p kbd')].every(k=>k.getBoundingClientRect().height>12)")


def column_division(a):
    """Column を 2・4・8・12 等分する。1つの幅が 8px 未満になる分割は線を出さず、理由を書く。選ぶと列も見え、保存して戻る"""
    lines = "(document.querySelector('#pg-cols path:nth-child(2)')?.getAttribute('d').match(/M/g)||[]).length"
    n = int(a.ev("+getComputedStyle(document.documentElement).getPropertyValue('--cols')"))
    before = a.m('#article section>*')
    cw = a.ev("pageColumns().cw")
    for k in (8, 12, 2, 1, 4):
        a.f.locator(f'#gd-cdiv [data-v="{k}"]').click()
        a.page.wait_for_timeout(80)
        assert a.pressed('rh-cols')
        want = n * (k - 1) if cw / k >= 8 else 0
        assert a.ev(lines) == want, (k, cw, a.ev(lines))
        assert ('隠している' in a.text('at-x-i')) == (k > 1 and not want), (k, a.text('at-x-i'))
    same(before, a.m('#article section>*'), tol=0)


def painted(a, scale):
    """横罫線と段の帯を実際の画素で読む：同じ位相で、線の濃さは表示どおり"""
    a.tab('grid')
    a.guides('base', 'rows')
    a.field('pgA', 40)
    # 記事の中身を隠し（表紙の粒のフィルターは visibility では消えないので透明にもする）、地と重ね描きだけにする
    a.ev("()=>{const s=document.createElement('style');s.id='bare';s.textContent='body>header,body>main,body>section,body>footer,.ui{visibility:hidden!important}body>:is(header,main,section,footer){opacity:0!important}*{transition:none!important}html,body{background:#fff!important}';document.head.append(s)}")
    for y in [0, 1234, 2000.5]:
        a.ev("y=>scrollTo({top:y,behavior:'instant'})", y)
        a.page.wait_for_timeout(250)
        png = a.page.screenshot(clip=a.ev_clip())
        px = a.page.evaluate("""async b=>{const i=new Image();i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=1;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,-2,0);return [...x.getImageData(0,0,1,i.height).data].filter((_,k)=>k%4===0)}""", base64.b64encode(png).decode())
        sy = a.ev('scrollY') + a.skip
        major = [k for k in range(1, len(px)) if px[k] < 175 and px[k - 1] >= 175]
        assert len(major) > 8, len(major)
        for k in major:   # 線の中心は 7px の倍数（画素の境目に丸める分と、ページの端数の分だけ許す）
            n = next((i for i in range(k, len(px)) if px[i] >= 175), len(px)) - k
            d = ((k + n / 2) / scale + sy) % 7
            assert min(d, 7 - d) <= 1 / scale + .05, (scale, y, k, n, d)
        # 帯（面）は 63px ごとに 7px。帯の上端も横罫線の上
        band = [k for k, v in enumerate(px) if 215 < v < 250]
        assert band
        for k in band:
            d = (k / scale + sy) % 63
            assert d <= 7 + 1 / scale + .6 or d >= 63 - 1 / scale - .6, (scale, y, k, d)
        # 線 40%：#2979FF の赤 41 → 255-(255-41)*.4 = 169。帯（12%）に重なる線は 154
        assert min(px) >= 150 and any(abs(px[k] - 169) <= 4 or abs(px[min(k + 1, len(px) - 1)] - 169) <= 4 for k in major), (y, min(px), px.index(min(px)), px[max(0, px.index(min(px)) - 12):px.index(min(px)) + 12])
    a.ev("()=>document.getElementById('bare').remove()")
    a.field('pgA', 5)
    a.click('rh-hide')
    a.ev("scrollTo(0,0)")


def snapping(a):
    ev = a.ev
    a.tab('grid')
    assert a.pressed('rh-section') and not a.pressed('rh-text')
    fig = '.prose figure'
    # 上端：動かしたと言う要素は、余白の相殺があっても本当に線の上にある（直す前は 13件中 6件が動いていなかった）
    tops = a.m('.prose h2,.prose h3,' + P1)
    assert all(on(x['dt']) for x in tops), [x for x in tops if not on(x['dt'])][:3]
    assert any(x['base'] is not None and not on(x['db']) for x in tops)
    if a.name.endswith('@1') and SHOTS:
        a.guides('base', 'baseline')
        a.field('pgA', 35)
        ev("s=>{const e=document.querySelector(s);scrollTo(0,e.getBoundingClientRect().top+scrollY-160)}", P1)
        a.page.wait_for_timeout(200)
        a.shot('1-top-only')
    # 基準線：本文と見出し
    size = a.m(fig)
    a.click('rh-text')
    bases = a.m('.prose :is(h2,h3,h4),' + P1)
    known = [x for x in bases if x['base'] is not None]
    assert len(known) > 15 and all(on(x['db']) for x in known), [x for x in known if not on(x['db'])][:3]
    assert '基準線' in a.text('gd-snap') and '件を動かした' in a.text('gd-snap')
    same(size, a.m(fig), key=('h', 'w'), tol=0)
    assert [x['lh'] for x in tops[:3]] == [x['lh'] for x in a.m('.prose h2,.prose h3,' + P1)[:3]]
    a.shot('2-baseline')
    # くり返し・開き直しで増えない
    ev("for(let i=0;i<15;i++)snapSections()")
    same(bases, a.m('.prose :is(h2,h3,h4),' + P1))
    a.load()
    ev = a.ev
    a.tab('grid')
    assert a.pressed('rh-text')
    same(bases, a.m('.prose :is(h2,h3,h4),' + P1))
    # 吸着のあとで上の要素の高さが変わっても（画像の到着など）、測り直して線に乗る
    ev("()=>{const d=document.createElement('div');d.id='late';d.style.height='3.3px';document.querySelector('.prose section>*').before(d)}")
    a.rest()
    late = [x for x in a.m('.prose :is(h2,h3,h4),' + P1) if x['base'] is not None]
    assert all(on(x['db']) for x in late), [x for x in late if not on(x['db'])][:3]
    ev("()=>document.getElementById('late').remove()")
    a.rest()
    same(bases, a.m('.prose :is(h2,h3,h4),' + P1))
    # 対象を見出しだけに
    a.click('rh-text-p')
    heads = [x for x in a.m('.prose h2') if x['base'] is not None]
    assert heads and all(on(x['db']) for x in heads), [x for x in heads if not on(x['db'])][:3]
    # 本文は対象から外れ、上端の吸着に戻る（基準線がたまたま線に乗る書体・画面でも判定できるよう、上端で見る）
    body = a.m()
    assert all(on(x['dt']) for x in body), [x for x in body if not on(x['dt'])][:3]
    a.click('rh-text-p')
    # 要素ごと：狭い範囲が優先。オフにした段落は作者の余白のまま、図は変わらない
    one = ev("s=>uniq(document.querySelector(s))", P1)
    a.pick(one)
    a.own('base', 'off')
    a.own('top', 'off')
    assert ev("s=>document.querySelector(s).style.marginTop", P1) == '' and '個別の設定' in a.text('al-base-i')
    assert 'オフ' in a.text('al-base-i')
    # 揃えのボタンはツールバーの下に隠れない
    ev("document.getElementById('al').scrollIntoView({block:'center'})")
    assert ev("()=>{const r=document.getElementById('rail').getBoundingClientRect();return [...document.querySelectorAll('#al button')].every(e=>{const b=e.getBoundingClientRect();return b.right<=r.left+1||b.bottom<=r.top||b.top>=r.bottom})}")
    a.shot('3-override')
    rest = [x for x in a.m()[1:] if x['base'] is not None]
    assert all(on(x['db']) for x in rest)
    ev("ArticleEditor.undo()")
    ev("ArticleEditor.undo()")
    a.rest()
    assert on(a.m()[0]['db'])
    ev("ArticleEditor.redo()")
    ev("ArticleEditor.redo()")
    a.rest()
    assert ev("s=>document.querySelector(s).style.marginTop", P1) == ''
    # 複数選択の設定より、1件の設定が勝つ
    a.pick('.prose p')
    assert '件中' in a.text('al-base-i')
    a.own('base', 'on')
    assert ev("s=>document.querySelector(s).style.marginTop", P1) == ''
    a.own('base', '')
    # 全体オフ → 作者の余白に戻る。個別オンは残る
    a.pick(one)
    a.own('base', 'on')
    a.tab('grid')
    a.click('rh-text')
    a.click('rh-section')
    left = ev("()=>[...document.querySelectorAll('.prose *,body>*')].filter(e=>e.style.marginTop).length")
    assert left <= 1 and on(a.m()[0]['db']), left
    a.click('gd-own-clear')
    assert ev("()=>[...document.querySelectorAll('.prose *,body>*')].every(e=>!e.style.marginTop)")
    # 図：文字の基準線は対象外、上端は個別に
    a.pick(ev("()=>uniq(document.querySelector('.prose figure'))"))
    assert '対象外' in a.text('blinfo')
    before = a.m(fig)[0]
    a.own('top', 'on')
    after = a.m(fig)[0]
    assert on(after['dt']) and after['h'] == before['h'] and after['w'] == before['w']
    a.own('top', '')
    ev("deselect()")


def manual(a):
    """手動の上へ・近い方へ・下へ：1件ずつ別の差分。自動の吸着と二重に足さない"""
    ev = a.ev
    a.tab('grid')
    for i, want in [('rh-section', False), ('rh-text', False)]:
        if a.pressed(i) != want:
            a.click(i)
    # 基準線が線の 3px 下になる状況を作る
    a.field('rh-origin', (a.m()[0]['base'] - 3) % 7)
    a.pick(ev("s=>uniq(document.querySelector(s))", P1))
    assert '+3px' in a.text('blinfo') and '−3px' in a.text('blup') and '+4px' in a.text('bldown') and '−3px' in a.text('blnear'), a.text('blinfo')
    y = a.m()[0]['base']
    a.click('bldown')
    assert abs(a.m()[0]['base'] - y - 4) < .1
    ev("ArticleEditor.undo()")
    a.rest()
    a.click('blup')
    assert abs(a.m()[0]['base'] - y + 3) < .1
    ev("ArticleEditor.undo()")
    a.rest()
    a.pick(P1)
    a.click('blnear')
    x = [v for v in a.m() if v['base'] is not None]
    bad = [v for v in x if not on(v['db'])]
    assert not bad, bad[:3]
    after = a.m()
    a.tab('grid')
    a.click('rh-text')      # 自動を重ねても同じ場所
    a.click('rh-text')
    same(after, a.m())
    a.click('rh-section')   # 手で決めた余白は、全体の上端より優先
    assert all(on(v['db']) or abs(v['top'] - w['top']) > .5 for v, w in zip(a.m(), after) if v['base'] is not None)
    assert ev("s=>document.querySelector(s).style.marginTop", P1) == ''
    ev("ArticleEditor.resetStyles()")
    a.page.wait_for_timeout(250)


def fractions(a):
    """小数の間隔・動かした原点・1.5B の行送り"""
    a.tab('grid')
    for i in ['rh-section', 'rh-text']:
        if not a.pressed(i):
            a.click(i)
    a.field('rh-size', 18)
    assert a.ev("getComputedStyle(document.documentElement).getPropertyValue('--grid-step')") == '7.875px' or a.field('rh-ratio', 1.75) is None
    for origin in [0, 2.25, -1.5]:
        a.field('rh-origin', origin)
        x = [v for v in a.m('.prose h2,' + P1) if v['base'] is not None]
        assert len(x) > 10 and all(on(v['db']) for v in x), (origin, [v for v in x if not on(v['db'])][:2])
    a.field('rh-mode', 'fixed')
    a.field('rh-fixed', 21)
    assert all(on(v['db']) for v in a.m() if v['base'] is not None)
    lh = a.m()[0]['lh']
    a.field('rh-mode', 'off')
    assert '休' in a.text('gd-snap') and a.ev("s=>document.querySelector(s).style.marginTop", P1) == ''
    a.field('rh-mode', 'auto')
    assert a.pressed('rh-text') and a.m()[0]['lh'] == lh
    a.field('rh-origin', 0)
    a.field('rh-size', 16)
    a.field('rh-ratio', 1.75)


def exported(a):
    """ZIP：吸着の余白は宣言で1回だけ。同じ幅なら同じ間隔。道具は入らない"""
    ev = a.ev
    a.tab('grid')
    for i in ['rh-section', 'rh-text']:
        if not a.pressed(i):
            a.click(i)
    # 試験は通信なしで Zen の字形が届かない。届く前の仮の字間と比べないよう、端末の書体だけで測れる組で比べる
    ev("document.querySelector('#ly-face [data-face=original]').click()")
    a.rest()
    a.rest()
    margins = "()=>[...document.querySelectorAll('#article section>*')].map(e=>e.tagName+' '+getComputedStyle(e).marginTop)"
    gaps = "()=>{const v=[...document.querySelectorAll('#article section>*')],t=v.findIndex(e=>e.matches('.tbl,figure')),y=v.slice(0,t).map(e=>e.getBoundingClientRect().top);return y.map(z=>z-y[0])}"
    w = ev('document.documentElement.clientWidth')
    ev("()=>{window.archive=null;document.getElementById('xcur').click();document.getElementById('xdl').click()}")
    a.f.wait_for_function('!!window.archive')
    live, live_gap = ev(margins), ev(gaps)      # 書き出しは直前に測り直すので、そのときの画面と比べる
    assert len(live) > 20
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(ev("window.archive.split(',')[1]")))) as z:
        files = {n: z.read(n).decode() for n in z.namelist()}
    css, doc = files['swiss-blog-current.css'], files['index.html']
    assert css.count('位置の吸着：幅') == 1 and 'rh-paint' not in doc + css and 'id="pg"' not in doc
    assert json.loads(files['swiss-blog-current.json'])['pageGrid']['bl'] is True
    r = a.ctx.new_page()
    r.set_viewport_size(dict(width=w, height=800))
    names = {'index.html': 'text/html', 'swiss-type.js': 'application/javascript', 'swiss-blog-current.css': 'text/css'}

    def serve(route):
        n = route.request.url.split('/')[-1]
        route.fulfill(content_type=names.get(n, 'text/css'), body=files.get(n, ''))
    r.route(re.compile(r'^https?://'), serve)
    r.goto('http://localhost/index.html')
    r.wait_for_timeout(400)
    # 書き出しには吸着の余白が1回だけ入る：どの要素の余白も画面と同じ値（表・画像の高さは環境で変わるので、位置でなく余白と段落の間隔で比べる）
    out = r.evaluate(margins)
    assert out == live, [x for x in zip(live, out) if x[0] != x[1]][:5]
    r_gap = r.evaluate(gaps)
    assert len(r_gap) > 1 and all(abs(x - y) <= 1 for x, y in zip(live_gap, r_gap)), (live_gap, r_gap)
    r.close()
    ev("document.querySelector('#ly-face [data-face=roboto-zen]').click()")
    a.rest()
    a.rest()
    # 比較と、比較前に戻す
    a.click('rh-compare')
    assert ev("document.querySelectorAll('#rh-panels .rh-preview').length") == 2
    a.click('rh-close')
    # ページごとの表示でも、隠れたページの分まで書き出す
    # 数は同じ書体で比べる（上の書き出しは Noto の組で測ったので、動く要素の数が違う）
    ev("document.getElementById('xcur').click()")
    a.rest()
    code = a.text('code')
    n = code[code.index('位置の吸着'):].count('!important}')
    ev("()=>{const b=document.getElementById('tg-view')||document.querySelector('#rail [data-tool=browse]');setTool('browse');b.click()}")
    a.rest()
    a.rest()
    assert ev("document.documentElement.classList.contains('paged')")
    ev("pgGo(1)")
    a.rest()
    a.rest()
    ev("document.getElementById('xcur').click()")
    code = a.text('code')
    assert abs(code[code.index('位置の吸着'):].count('!important}') - n) <= 1, (n, code[code.index('位置の吸着'):][:1500])
    shown = [v for v in a.m() if v['base'] is not None]
    assert shown and all(on(v['db']) for v in shown)


def lines(browser, app, w, h, scale):
    """1行ごとの揃え・章の見出しと段の帯・スクロールで線が遅れない（あずま 2026-12-28）"""
    new = App(browser, app, w, h, saved=None, scale=scale, touch=w < 1000)
    new.page.wait_for_timeout(600)
    everything_on_grid(new)
    new.done()
    # 前の版の画面の状態（v なし・帯 63px）で開くと、1行ごとの揃えに上がる
    old = {k: v for k, v in REPORTED['pg'].items() if k not in ('v', 'unit', 'band', 'bl')}
    a = App(browser, app, w, h, saved=dict(REPORTED, pg=old), scale=scale, touch=True)
    ev = a.ev
    a.tab('grid')
    assert a.pressed('rh-text') and a.pressed('rh-band') and ev("document.querySelector('#gd-unit [data-v=line]').getAttribute('aria-pressed')") == 'true'
    assert '3行＋1行' in a.text('gd-mod') and a.f.locator('#gd-lines').is_hidden()
    far = lambda y, u: abs((y + u / 2) % u - u / 2)
    body = lambda: [x for x in a.m('.prose h3,' + P1) if x['base'] is not None]

    def aligned(L=28, per=112):
        h2, b = a.m('.prose h2'), body()
        assert len(h2) >= 4 and all(far(x['top'], per) <= .5 for x in h2), [x['top'] % per for x in h2]
        assert len(b) > 10 and all(far(x['base'], L) <= .5 for x in b), [x for x in b if far(x['base'], L) > .5][:3]
        # 上へ動かしても、前の要素に重ならない
        assert ev("()=>[...document.querySelectorAll('#article>section>*')].every(e=>{const p=e.previousElementSibling;return !p||getComputedStyle(p).float!=='none'||!p.getClientRects().length||!e.getClientRects().length||e.getBoundingClientRect().top>=p.getBoundingClientRect().bottom-.5})")
    aligned()
    # 1行目だけでなく、段落の全部の行が線に乗る（文の中のコードも含む）
    rows = ev("s=>[...document.querySelectorAll(s)].flatMap(e=>measuredLines(e).map(l=>l.y+scrollY))", P1)
    assert len(rows) > 30 and all(far(y, 28) <= .8 for y in rows), [y % 28 for y in rows if far(y, 28) > .8][:5]
    before = a.m('.prose h2,' + P1)
    ev("for(let i=0;i<8;i++)snapSections()")
    same(before, a.m('.prose h2,' + P1))
    # スクロールした瞬間（描き直す前）に、線の板が文字と同じだけ動く。遠くへ飛んでも板が画面を覆う
    a.guides('base', 'rows', 'line')
    height = "document.documentElement.scrollHeight"
    tall = ev(height)
    for y in [0, 700, 5000, tall, 300]:
        # 飛んでから板が画面を覆うまでを、時間でなくコマ数で見る（WebKit の検査機は1コマに 0.3 秒ほどかかる）。3秒で打ち切る
        took = ev("""y=>new Promise(done=>{const p=document.getElementById('rh-paint'),t0=performance.now();let sc=-1,n=0;
          addEventListener('scroll',()=>{sc=Math.round(performance.now()-t0)},{once:true});scrollTo({top:y,behavior:'instant'});
          const look=()=>{n++;const r=p.getBoundingClientRect(),t=Math.round(performance.now()-t0);
            if((r.top<=.5&&r.bottom>=innerHeight-.5&&(sc>=0||scrollY===0))||t>3000)done({scroll:sc,cover:t,frames:n});else requestAnimationFrame(look)};requestAnimationFrame(look)})""", y)
        assert took['frames'] <= 3 and took['cover'] <= 3000, (y, took)
        a.page.wait_for_timeout(300)
        got = ev("""()=>{const p=document.getElementById('rh-paint'),t=()=>[p.getBoundingClientRect().top,document.querySelector('.prose h2').getBoundingClientRect().top],a=t(),s=scrollY;
          scrollBy({top:s>200?-44:44,behavior:'instant'});const b=t(),r=p.getBoundingClientRect();return {line:b[0]-a[0],text:b[1]-a[1],cover:r.top<=.5&&r.bottom>=innerHeight-.5}}""")
        assert abs(got['line'] - got['text']) < .01 and abs(got['text']) == 44 and got['cover'], (y, got)
        assert ev(height) == tall, (tall, ev(height))   # 板がページを伸ばさない
    a.click('rh-hide')
    assert ev(height) == tall
    # 帯が行の整数倍でなければ休み、理由とボタンを出す
    a.field('pgL', 1)
    a.rest()
    assert '休んでいる' in a.text('gd-band-i') and a.f.locator('#gd-lines').is_visible()
    a.click('gd-lines')
    aligned()
    # 分割を変えても帯は同じ高さ
    a.field('rh-div', '2')
    a.rest()
    assert '84px' in a.text('gd-mod') and '28px' in a.text('gd-mod'), a.text('gd-mod')
    aligned()
    a.field('rh-div', '4')
    a.rest()
    # 節から数える帯・オフ・1B に戻す・取り消し
    ev("document.querySelector('#gd-from [data-v=section]').click()")
    a.rest()
    top = ev("document.querySelector('main.art').getBoundingClientRect().top+scrollY")
    assert all(far(x['top'] - top, 112) <= .5 for x in a.m('.prose h2'))
    ev("document.querySelector('#gd-from [data-v=page]').click()")
    a.rest()
    a.click('rh-band')
    assert all(far(x['base'], 28) <= .5 for x in a.m('.prose h2') if x['base'] is not None)
    ev("ArticleEditor.undo()")
    a.rest()
    assert a.pressed('rh-band')
    aligned()
    # 要素ごとの例外が勝つ
    one = ev("()=>uniq(document.querySelector('.prose h2'))")
    a.pick(one)
    assert '段の帯' in a.text('al-top-i') and '対象外' in a.text('blinfo')
    a.own('base', 'on')
    assert far(a.m('.prose h2')[0]['base'], 28) <= .5
    a.own('base', '')
    ev("deselect()")
    aligned()
    # 開き直しても同じ
    now = a.m('.prose h2,' + P1)
    a.load()
    same(now, a.m('.prose h2,' + P1))
    a.done()


def focus(browser, app, w, h, scale):
    """2回タップで中身だけにする（UI12）：行の箱と文字の基準線も消え、戻すと文字の上に戻る。中身だけの間にスクロールしても同じ"""
    a = App(browser, app, w, h, saved=None, scale=scale, touch=True)
    a.name += ' 中身だけ'
    ev, wait = a.ev, a.page.wait_for_timeout

    def tap():
        for _ in range(2):
            a.page.touchscreen.tap(w * .3, h * .62)
        wait(700)
        a.rest()

    def go(y):
        ev("y=>scrollTo({top:y,behavior:'instant'})", y)
        wait(400)
        a.rest()

    hidden = lambda: ev("document.documentElement.classList.contains('chrome-hidden')")
    # 題の場所（スクロールも含む）。吸着の測り直しで、戻したときにページが跳ねない
    pos = lambda: ev("[scrollY,document.querySelector('.hero h1').getBoundingClientRect().top]")

    def look():
        # 題とリードのまわりだけ。道具のボタンは、押した後の描き直しで 1〜2 画素違うことがある
        y = a.f.frame_element().bounding_box()['y'] if a.f != a.page.main_frame else 0
        return a.page.screenshot(clip=dict(x=0, y=round(y + pos()[1]) - 8, width=round(w * .7), height=round(h * .3)))

    go(0)
    start = pos()
    tap()
    assert hidden()
    clean = look()
    assert pos() == start, ('全画面で動く', start, pos())
    tap()
    assert pos() == start, ('戻すと動く', start, pos())
    go(900)   # 途中まで読んだ所でも動かない
    start = pos()
    for _ in range(2):
        tap()
        assert pos() == start, ('途中で動く', start, pos())
    go(0)
    start = pos()
    for hide in (False, True):   # ページめくりから戻っても、先頭は先頭のまま（中身だけの間も）
        if hide:
            tap()
        for v in ('true', 'false'):
            ev(f'setView({v})')
            wait(500)
        assert pos() == start, ('ページから戻ると動く', hide, start, pos())
    tap()
    a.click('rh-line')
    a.click('rh-baseline')
    wait(400)   # ここでスクロールすると描き直しが走り、ずれが隠れる。戻したままの位置で比べる
    shown = look()
    bad = []
    tap()
    assert hidden()
    if look() != clean:
        bad.append('枠が残る')
    if SHOTS:
        a.shot(f'focus-{w}')
    tap()
    assert not hidden()
    if look() != shown:
        bad.append('戻すとずれる')
    tap()
    go(700)
    go(0)
    if look() != clean:
        bad.append('スクロールすると枠が出る')
    tap()
    if look() != shown:
        bad.append('スクロールしてから戻すとずれる')
    assert not bad, bad
    a.done()


def migration(browser, app):
    """お気に入りは保存した揃えに戻る。吸着を切った保存・固定の間隔は、そのまま"""
    old = dict(REPORTED, pg={**REPORTED['pg'], 'a': 35})
    a = App(browser, app, saved=old)
    a.tab('grid')
    assert a.pressed('rh-section') and not a.pressed('rh-text') and a.ev("document.documentElement.dataset.face") == 'roboto-zen'
    a.click('rh-text')
    a.ev("()=>{setTab('lib');document.querySelector('#favs [data-a=use][data-id=noto-base]').click()}")
    a.rest()
    a.rest()
    assert a.pressed('rh-text') and a.pressed('rh-band') and a.ev("document.documentElement.dataset.face") == 'original'
    # 保存 → 変更 → 適用 で、揃えも戻る
    a.tab('grid')
    a.ev("()=>{document.getElementById('fname').value='揃え';document.getElementById('fsave').click()}")
    a.click('rh-text')
    a.ev("()=>[...document.querySelectorAll('#favs li')].find(l=>l.textContent.includes('揃え')).querySelector('[data-a=use]').click()")
    a.rest()
    a.rest()
    assert a.pressed('rh-text')
    a.done()
    off = App(browser, app, saved=dict(pg=dict(B=12.5, off=3.25, snap=False), lay=dict(gridSync=False)))
    off.tab('grid')
    assert not off.pressed('rh-section') and off.ev("()=>[...document.querySelectorAll('.prose *')].every(e=>!e.style.marginTop)")
    off.done()


if __name__ == '__main__':
    failed = []
    apps = sys.argv[1:] or ['article-editor', 'editorial-studio']
    with sync_playwright() as pw:
        opt = dict(executable_path=os.environ['CHROME']) if ENGINE == 'chromium' and os.environ.get('CHROME') else {}
        browser = getattr(pw, ENGINE).launch(**opt)
        for app in apps:
            for w, h, scale in [(820, 1048, 2), (390, 844, 3), (1280, 900, 1)]:
                try:
                    lines(browser, app, w, h, scale)
                except Exception:
                    failed.append(f'{app} lines {w}')
                    traceback.print_exc()
            for w, h, scale, dark, touch in [(1180, 820, 1, False, False), (820, 1180, 2, True, True), (390, 844, 3, False, True), (320, 640, 2, False, True)]:
                try:
                    a = App(browser, app, w, h, scale=scale, dark=dark, touch=touch)
                    frame = a.f.frame_element().bounding_box() if a.f != a.page.main_frame else dict(x=0, y=0, width=w, height=h)
                    a.skip = (100 if w > 500 else 200) if app == 'editorial-studio' else 7   # 外の見出しの下から読む。単体でも、WebKit のスマホ幅で画面のいちばん上の 1px に別の線が重なるので1マス下から
                    a.ev_clip = lambda b=frame, h=h, k=a.skip: dict(x=b['x'], y=b['y'] + k, width=8, height=min(b['height'], h - b['y']) - k)
                    controls(a)
                    column_division(a)
                    if not dark:
                        painted(a, scale)
                    snapping(a)
                    if w in (1180, 390):
                        manual(a)
                        fractions(a)
                        exported(a)
                    a.done()
                except Exception:   # 残りの画面も最後まで確かめてから落とす
                    failed.append(f'{app} {w}x{h}')
                    traceback.print_exc()
            for w, h, scale in [(390, 844, 3), (820, 1180, 2)]:
                try:
                    focus(browser, app, w, h, scale)
                except Exception:
                    failed.append(f'{app} focus {w}')
                    traceback.print_exc()
            try:
                migration(browser, app)
            except Exception:
                failed.append(f'{app} migration')
                traceback.print_exc()
        browser.close()
    if failed:
        sys.exit('FAIL ' + '、'.join(failed))
