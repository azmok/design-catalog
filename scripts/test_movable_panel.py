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
    page.locator(f'{PANEL} .mp-head').press('Shift+ArrowUp')
    ok(f'{w} キーで大きさが変わらない {a} {box()}', box()[3] == max(160, a[3] - 24))
    page.locator(f'{PANEL} .mp-name').click()
    ok(f'{w} 見出しを押しただけで動く', box()[:2] == a[:2])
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
    ok(f'{w} 横にはみ出す', page.evaluate('document.documentElement.scrollWidth') <= w)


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
    b.close()
print('\n'.join(fails) if fails else '動かせるパネル・ページの出発点：OK')
sys.exit(bool(fails))
