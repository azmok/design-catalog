"""動かせるパネル（plugins/movable-panel、UI12）の検査（クラやん claude-chat 2026-12-27）。新しいアプリの出発点で、狭い画面と広い画面を試す。
使い方：python scripts/test_movable_panel.py（BROWSER=webkit、CHROME=<パス> も）"""
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT, fails = Path(__file__).resolve().parents[1], []
PANEL = '#settings'


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


# file:// だと、混んだ機械で開き直したときに localStorage ごと空になることがある（部品の外の話）。だから手元の HTTP で開く
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/templates/neu-swiss-app/index.html'


def ok(name, cond):
    if not cond:
        fails.append(name)


def run(browser, w, h):
    page = browser.new_context(viewport=dict(width=w, height=h)).new_page()
    page.on('pageerror', lambda e: fails.append(f'{w} JS エラー {e}'))
    opener = page.locator('[data-neu-panel]')

    def start():
        page.goto(URL, wait_until='domcontentloaded')
        page.wait_for_timeout(400)
        if opener.get_attribute('aria-expanded') != 'true':
            opener.click()

    def box():
        page.locator(PANEL).evaluate('p=>Promise.all(p.getAnimations().map(a=>a.finished.catch(()=>0)))')
        b = page.locator(PANEL).bounding_box()
        return [round(b[k]) for k in ('x', 'y', 'width', 'height')]

    def drag(sel, dx, dy):
        b = page.locator(f'{PANEL} {sel}').bounding_box()
        x, y = b['x'] + min(60, b['width'] / 2), b['y'] + b['height'] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        for i in range(1, 11):
            page.mouse.move(x + dx * i / 10, y + dy * i / 10)
        page.wait_for_timeout(150)
        page.mouse.move(x + dx, y + dy)
        page.mouse.up()
        page.wait_for_timeout(450)

    start()
    first = box()
    dy = -100 if first[1] > 150 else 100
    drag('.mp-name', -20, dy)
    moved = box()
    ok(f'{w} つかんで動かない {first} {moved}', abs(moved[1] - first[1] - dy) < 3)
    if moved[2] - 60 >= 240:
        drag('.mp-c[data-c=nw]', 60, 0)
        ok(f'{w} 隅で幅が変わらない', abs(box()[2] - moved[2] + 60) < 3)
    a = box()
    page.locator(f'{PANEL} .mp-name').press('Shift+ArrowUp')
    ok(f'{w} キーで大きさが変わらない {a} {box()}', box()[3] == max(160, a[3] - 24))
    page.locator(f'{PANEL} .mp-name').click()
    veil = page.locator('.mp-veil')
    ok(f'{w} 名前を押しても、置く場所を聞かない', veil.count() == 1 and box()[:2] == a[:2])
    page.keyboard.press('Escape')
    ok(f'{w} Esc で置くのをやめられない', veil.count() == 0 and box()[:2] == a[:2])
    page.locator(f'{PANEL} .mp-name').click()
    page.mouse.click(w * .4, h * .35)
    page.wait_for_timeout(400)
    ok(f'{w} 押した所へ動かない {a} {box()}', veil.count() == 0 and abs(box()[1] - a[1]) + abs(box()[0] - a[0]) > 20)
    marks = page.locator(f'{PANEL} .mp-c').evaluate_all("es=>es.map(e=>{const c=getComputedStyle(e,'::after');return parseFloat(c.borderTopWidth)+parseFloat(c.borderBottomWidth)+parseFloat(c.borderLeftWidth)+parseFloat(c.borderRightWidth)})")
    ok(f'{w} 四隅のつまみの印が足りない {marks}', len(marks) == 4 and min(marks) >= 4)
    drag('.mp-name', -3000, 3000)
    x, y, bw, _ = box()
    ok(f'{w} 画面の外へ出る', x >= 0 and x + bw <= w and y <= h - 56)
    kept = box()
    page.wait_for_function("Object.keys(localStorage).some(k=>k.startsWith('movable-panel:'))")
    start()
    ok(f'{w} 場所を覚えていない {kept} {box()}', box() == kept)
    page.locator(f'{PANEL} [data-icon=close]').click()
    ok(f'{w} × で閉じない', page.locator(PANEL).is_hidden() and opener.get_attribute('aria-expanded') == 'false')
    opener.click()
    page.locator(f'{PANEL} [data-icon=reset]').click()
    ok(f'{w} 元に戻らない {first} {box()}', box() == first)
    page.locator(f'{PANEL} [data-icon=expand]').click()
    page.wait_for_timeout(400)
    page.locator(f'{PANEL} [data-icon=shrink]').click()
    page.wait_for_timeout(400)
    ok(f'{w} 拡大して戻すと、元の場所に戻らない {first} {box()}', box() == first)
    ok(f'{w} 横にはみ出す', page.evaluate('document.documentElement.scrollWidth') <= w)


def fallback(browser):
    """ページをまたぐ動きが使えない所：予備の動きで、同じ向きが出る。木の関係（4段・平らなページ）も見る"""
    page = browser.new_context(viewport=dict(width=390, height=800)).new_page()
    page.on('pageerror', lambda e: fails.append(f'予備 JS エラー {e}'))
    page.add_init_script("for(const t of['pagereveal','pageswap'])addEventListener(t,e=>{e.viewTransition?.skipTransition();Object.defineProperty(e,'viewTransition',{value:null})},true);const oa=Element.prototype.animate;window.LOG=[];Element.prototype.animate=function(...a){LOG.push(document.documentElement.dataset.nav+(this.className==='pn-ghost'?' 題':''));return oa.apply(this,a)}")
    page.goto(URL.replace('neu-swiss-app', 'neu-swiss-pages'))
    for sel, want in (('.doors a >> nth=0', ['down', 'down 題']), ('.doors a >> nth=1', ['down', 'down 題']), ('.pn-crumb a >> nth=1', ['up', 'up 題']), ('.pn-tabs a >> nth=2', ['next'])):
        page.locator(sel).click()
        page.wait_for_timeout(1000)
        got = page.evaluate('[...new Set(LOG)].sort()')
        ok(f'予備 {sel} は {want} のはずが {got}', got == want)
        ok(f'予備 {sel} 印が残る', page.evaluate("!document.documentElement.dataset.nav&&!document.querySelector('.pn-ghost')"))
    rel = page.evaluate("""async()=>{const src=await(await fetch('/plugins/page-nav/page-moves.js')).text();window.PAGE_NAV={root:'./',pages:['index.html','a/index.html','a/b/index.html','a/b/c.html','a/b/d.html','z/index.html','about.html']};new Function(src)();
      return [['a/index.html','a/b/c.html'],['a/b/c.html','a/index.html'],['a/b/c.html','a/b/d.html'],['a/b/d.html','z/index.html'],['index.html','about.html'],['a/b/c.html','x.html']].map(p=>PageMoves.relation(...p))}""")
    ok(f'木の関係が違う {rel}', rel == ['down', 'up', 'next', 'next', 'down', ''])
    page.context.close()


def guide(browser):
    """調整パネルの案内（plugins/adjust-guide）：指の端末で初めて開いたとき1回だけ。マウスの端末では出ない"""
    url = URL.replace('templates/neu-swiss-app/index.html', 'plugins/adjust-guide/sample.html')
    for touch, w, h in ((True, 390, 700), (True, 320, 520), (False, 1280, 800)):
        page = browser.new_context(viewport=dict(width=w, height=h), has_touch=touch, is_mobile=touch).new_page()
        page.on('pageerror', lambda e: fails.append(f'案内 JS エラー {e}'))
        page.goto(url)
        card = page.locator('dialog.ag')
        ok(f'{w} 案内：開く前に出る', card.count() == 0)
        page.locator('#open').click()
        page.wait_for_timeout(700)
        ok(f'{w} 案内：指の端末だけに出るはず', card.count() == int(touch))
        if not touch:
            page.locator('#play').click()
            page.wait_for_timeout(600)
        b = card.bounding_box()
        ok(f'{w} 案内：画面からはみ出す {b}', b['x'] >= 0 and b['x'] + b['width'] <= w and b['y'] >= 0 and b['y'] + b['height'] <= h)
        page.locator('.ag-ok').click()
        ok(f'{w} 案内：閉じない', card.count() == 0)
        page.reload()
        page.locator('#open').click()
        page.wait_for_timeout(500)
        ok(f'{w} 案内：2回目も出る', card.count() == 0)
        if touch:
            page.locator('.ag-again').click()
            ok(f'{w} 案内：見直せない', card.count() == 1)
            page.keyboard.press('Escape')
            page.wait_for_timeout(100)
            ok(f'{w} 案内：Esc で閉じない', card.count() == 0)
        page.context.close()


def picker(browser):
    """選ぶ（plugins/picker）：10個は検索つきの一覧、3個はタブ。決めるまで値は変わらない"""
    for w, h in ((390, 800), (1280, 860)):
        page = browser.new_context(viewport=dict(width=w, height=h)).new_page()
        page.on('pageerror', lambda e: fails.append(f'選ぶ JS エラー {e}'))
        page.goto(URL.replace('templates/neu-swiss-app/index.html', 'spec/human/library/components/input.html'))
        value = lambda: page.evaluate("document.querySelector('#pk-font').value")
        before = value()
        page.locator('#pk-font-pick').click()
        page.keyboard.press('ArrowDown')
        page.keyboard.press('Escape')
        ok(f'{w} 選ぶ：やめたのに値が変わる', value() == before and page.locator('.pk-pop').count() == 0)
        page.locator('#pk-font-pick').click()
        page.keyboard.type('ＮＯＴＯ')
        ok(f'{w} 選ぶ：全角で探せない', page.locator('.pk-list [role=option]:visible').count() == 1)
        page.keyboard.press('Enter')
        ok(f'{w} 選ぶ：Enter で決まらない {value()}', value() == 'Noto Sans JP')
        ok(f'{w} 選ぶ：閉じたあとの場所が違う', page.evaluate('document.activeElement.id') == 'pk-font-pick')
        page.locator('#pk-weight ~ .pk button[value="700"]').click()
        ok(f'{w} 選ぶ：タブで決まらない', page.evaluate("document.querySelector('#pk-weight').value") == '700')
        page.context.close()


def pages(browser, w, h):
    """何ページもある HTML の出発点：移動の動き・題のつながり・目次・道具を隠す・設定が次のページへ続く"""
    page = browser.new_context(viewport=dict(width=w, height=h)).new_page()
    page.on('pageerror', lambda e: fails.append(f'{w} pages JS エラー {e}'))
    page.add_init_script("addEventListener('pagereveal',()=>{const h=document.documentElement;sessionStorage.moved='';new MutationObserver((_,o)=>{if(h.dataset.nav){sessionStorage.moved=h.dataset.nav+' '+(document.querySelector('[data-vt]')?.textContent||'');o.disconnect()}}).observe(h,{attributes:true})})")
    page.goto(URL.replace('neu-swiss-app', 'neu-swiss-pages'))
    page.locator('#set').click()
    page.locator('[data-view=palette] [value=teal-fluoro]').click()
    can = page.evaluate("'onpagereveal' in window")
    for sel, want in (('.doors a >> nth=0', 'down 作品'), ('.doors a >> nth=1', 'down 作品 2'), ('.pn-crumb a >> nth=1', 'up 作品 2'), ('.pn-tabs a >> nth=2', 'next '), ('.pn-tabs a >> nth=0', 'up 記録')):
        page.locator(sel).click()
        page.wait_for_timeout(1100)
        got = page.evaluate('sessionStorage.moved')
        ok(f'{w} pages {sel} は {want!r} のはずが {got!r}', not can or got == want)
        ok(f'{w} pages 横にはみ出す {sel}', page.evaluate('document.documentElement.scrollWidth') <= w)
        ok(f'{w} pages 配色が次のページへ続かない', page.evaluate('document.documentElement.dataset.palette') == 'teal-fluoro')
    page.locator('.site-page h1').dblclick()
    page.wait_for_timeout(300)
    ok(f'{w} pages ダブルクリックで道具が隠れない', not page.locator('.pn-bar').is_visible())
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)
    ok(f'{w} pages Esc で道具が戻らない', page.locator('.pn-bar').is_visible())
    page.context.close()


with sync_playwright() as pw:
    opt = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
    b = getattr(pw, os.environ.get('BROWSER', 'chromium')).launch(**opt)
    for size in ((390, 800), (820, 1180), (1280, 860)):
        run(b, *size)
        pages(b, *size)
    fallback(b)
    picker(b)
    guide(b)
    b.close()
print('\n'.join(fails) if fails else '動かせるパネル・ページの出発点・予備の動き・選ぶ：OK')
sys.exit(bool(fails))
