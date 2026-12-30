"""Editorial Studio のニューモーフィズムの検査（クラやん 2026-12-23）。
決まり（正本は plugins/neu-kit/neu.css）：出っ張り＝押せる／へこみ＝オン・選択中・押している間／平ら＝無効。入力欄＝へこみ（オンの線は付けない。あずま 2026-12-27）。
全部の画面（Studio・記事・パネル・プロパティの7タブ・全画面）で、ボタンの状態（aria-*・checked）と影の向きを突き合わせる。

  python scripts/test_neu_states.py [撮影の置き場所]
  BROWSER=webkit で WebKit。CHROME=<道すじ> で手元の Chrome を使う
"""
import os
import sys
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeout, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
APP = (ROOT / 'apps/editorial-studio/index.html').as_uri()
ENGINE = os.environ.get('BROWSER', 'chromium')
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None

# 影なしでよいもの：色を見せる部品・色の境目のつまみ・文字だけの道（パンくず）・閉じ開きの見出しの中身
SKIP = '.neutral-swatch,.seed-sample,.scale-chip,.area-handle,.ocrumb button,#sc-ramps button,#sw-primary button,#sw-accent button,#sw-gridColor button,.rh-help,.lst button:not(.sb)'
AREAS = '.app-header,.controls-panel,.fs-tools,#chrome-restore,#rail,#opt,#dock,#helpbox,.neu-menu,.floating-config,.neu-app'
JS = r'''([areas,skip])=>{
 const dir=s=>{if(!s||s==='none')return 'flat';const parts=s.replace(/\([^)]*\)/g,'').split(',');
   const n=parts.filter(p=>/inset/.test(p)).length;if(n===parts.length)return parts.length===1?'line':'in';return n?'mix':'up'};
 /* 柔らかい版（data-neu=soft）：出っ張りは縁の線（inset）も持つ。オンは線でなくアクセントの塗り。選ぶ組は、溝の中をつまみ（::after）が動くので、ボタン自身は平ら */
 const soft=document.documentElement.dataset.neu==='soft',near=(a,b)=>a.replace(/\s/g,'')===b.replace(/\s/g,'');
 const bad=[];let n=0;
 for(const e of document.querySelectorAll('button,select,input,label>span')){
  if(!e.closest(areas)||e.matches(skip))continue;
  const r=e.getBoundingClientRect(),c=getComputedStyle(e);
  if(r.width<3||r.height<3||c.visibility==='hidden'||e.closest('[inert]'))continue;
  let want,on=false;
  if(e.tagName==='SPAN'){const i=e.parentNode.querySelector('input[type=radio],input[type=checkbox]');if(!i||!e.closest('.device-set,.hero-seg'))continue;on=i.checked;want=on?'in':'up'}
  else if(e.tagName==='INPUT'){if(e.type==='radio'&&c.opacity!=='0'){on=e.checked;want=on?'in':'up'}
    else if(['text','number'].includes(e.type)){if(e.closest('.fld'))continue;want='in';if(!e.closest('.bm')&&/gradient/.test(c.backgroundImage))bad.push((e.id||e.ariaLabel)+': 入力欄に、オンの線が付いている')}else continue}
  else if(e.tagName==='SELECT')want='up';
  else{on=['aria-pressed','aria-selected','aria-expanded'].some(a=>e.getAttribute(a)==='true')||!!e.getAttribute('aria-current')||e.classList.contains('active');want=e.disabled||(!on&&e.matches('.mp-name'))?'flat':on?'in':'up'}
  if(soft&&e.matches('.neu-opts>.neu-btn')){n++;const q=e.parentElement,t=getComputedStyle(q,'::after');if(on&&(!q.dataset.thumb||t.boxShadow==='none'))bad.push((e.textContent||e.id).trim().slice(0,30)+': 選んだ物に、つまみが無い');continue}
  let got=dir(c.boxShadow);if(soft&&got==='mix')got='up';n++;const name=(e.id||e.getAttribute('aria-label')||e.textContent).trim().slice(0,30);
  if(got!==want)bad.push(`${name}: ${want} のはずが ${got}`);
  if(e.tagName==='SELECT'&&!/url/.test(c.backgroundImage))bad.push(`${name}: 選択欄の矢印が無い`);
  if(soft&&on&&e.tagName==='BUTTON'&&near(c.backgroundColor,'rgba(0, 0, 0, 0)'))bad.push(`${name}: オンの塗りが無い`);
  if(!soft&&on&&e.tagName!=='INPUT'&&!/gradient/.test(c.backgroundImage))bad.push(`${name}: オンの線が無い`);
 }
 return {n,bad:[...new Set(bad)]}}'''

fails, total = [], 0


def check(where, target):
    global total
    r = target.evaluate(JS, [AREAS, SKIP])
    total += r['n']
    for b in r['bad']:
        fails.append(f'{where} ▸ {b}')


def ok(where, cond):
    if not cond:
        fails.append(where)


def run(browser, w, h, dark):
    tag = f'{w} {"ダーク" if dark else "ライト"}'
    ctx = browser.new_context(viewport=dict(width=w, height=h), device_scale_factor=2 if w < 600 else 1, reduced_motion='reduce')
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(APP, wait_until='domcontentloaded')
    page.wait_for_function("document.getElementById('article-state')?.textContent!=='エディター接続待ち'")
    page.wait_for_timeout(400)

    def shot(name):
        if SHOTS:
            SHOTS.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(SHOTS / f'{w}-{"dark" if dark else "light"}-{name}.png'))

    def settle():
        page.mouse.move(w / 2, h - 2)
        page.wait_for_timeout(350)

    theme = page.locator('#theme')
    is_dark = lambda: page.evaluate("document.documentElement.dataset.theme==='dark'")
    # 開いた直後の色と押した状態が合うか、押すたびに合うか
    for _ in range(2):
        ok(f'{tag} ▸ テーマのボタンの状態が今の色と違う', theme.get_attribute('aria-pressed') == str(is_dark()).lower())
        ok(f'{tag} ▸ テーマのボタンの名前が変わる', theme.get_attribute('aria-label') == theme.get_attribute('title') == 'ダークモード')
        theme.click()
        page.wait_for_timeout(100)
    if is_dark() != dark:
        theme.click()
    settle()
    check(f'{tag} Studio', page)
    page.locator('#config-toggle').click()
    settle()
    check(f'{tag} Studio のサイドパネル', page)
    # 大きさの基準点：9つの丸が枠の中で上下左右とも真ん中にそろう
    off = page.evaluate('''()=>{const B=document.querySelector('.hero-anchor');if(!B.offsetWidth)for(let e=B;e;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;
      const b=B.getBoundingClientRect(),m=(r,k,s)=>r[k]+r[s]/2;return [...B.querySelectorAll('span')].map((e,i)=>{const r=e.getBoundingClientRect();
      return Math.max(Math.abs(m(r,'left','width')-m(b,'left','width')-(i%3-1)*32),Math.abs(m(r,'top','height')-m(b,'top','height')-(Math.floor(i/3)-1)*32))}).reduce((a,x)=>Math.max(a,x),b.width?0:99)}''')
    ok(f'{tag} ▸ 大きさの基準点の丸が真ん中にない（{off}px）', off < .6)
    shot('panel')
    page.locator('#config-toggle').click()

    page.locator('#article-tab').click()
    settle()
    frame = page.locator('#article-frame').element_handle().content_frame()
    check(f'{tag} 記事', page)
    check(f'{tag} 縦の道具バー', frame)
    shot('article')
    # 見出しのボタンが全部画面の中にあり、重ならない
    out = page.evaluate('''()=>{const b=[...document.querySelectorAll('.app-header button,.app-header select')].filter(e=>e.offsetWidth).map(e=>[e.id,e.getBoundingClientRect()]),bad=[];
      b.forEach(([i,r],k)=>{if(r.left<0||r.right>innerWidth)bad.push(i+' が画面の外');for(const [j,q] of b.slice(k+1))if(r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)bad.push(i+' と '+j+' が重なる')});return bad}''')
    if len(set(page.evaluate("[...document.querySelectorAll('.app-header button,.app-header select')].filter(e=>e.offsetWidth).map(e=>e.offsetHeight)"))) != 1:
        out.append('ボタンの高さがそろっていない')
    if page.evaluate("getComputedStyle(document.querySelector('.header-tools')).overflowX") != 'visible':
        out.append('影が切れる（overflow）')
    for b in out:
        fails.append(f'{tag} 見出し ▸ {b}')
    # 閲覧と「ページごとに表示」は別のボタン
    state = lambda q: frame.locator(q).get_attribute('aria-pressed')
    paged = lambda: frame.evaluate("document.documentElement.classList.contains('paged')")
    frame.locator('#tg-view').click()
    ok(f'{tag} ▸ ページごとに表示が入らない', paged() and state('#tg-view') == 'true')
    frame.locator('#rail [data-tool=browse]').click()
    ok(f'{tag} ▸ 閲覧を押すと表示が変わる', paged())
    frame.locator('#tg-view').click()
    ok(f'{tag} ▸ ページごとに表示が切れない', not paged() and state('#tg-view') == 'false')
    # ツールバーの表示：出ている間はへこむ
    bar = page.locator('#article-toolbar-toggle')
    for _ in range(2):
        bar.click()
        page.wait_for_timeout(120)
        ok(f'{tag} ▸ ツールバーの状態が実際と違う', bar.get_attribute('aria-pressed') == str(frame.locator('#rail').is_visible()).lower())
    # 書体の一覧（端末の標準の選択欄は使わない）：開く・選ぶ・閉じる
    menu, face = page.locator('#face-menu'), page.locator('#article-face-toggle')
    frame_face = lambda want: frame.wait_for_function("f=>document.documentElement.dataset.face===f", arg=want, timeout=5000)
    face.click()
    settle()
    check(f'{tag} 書体の一覧', page)
    shot('face-menu')
    ok(f'{tag} ▸ 書体の一覧が画面からはみ出す', menu.evaluate("e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}"))
    ok(f'{tag} ▸ 書体の一覧の上に別の面が重なる', menu.evaluate("e=>[...e.children].every(o=>{const r=o.getBoundingClientRect();return o.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})"))
    menu.locator('[data-face=original]').click()
    try:
        frame_face('original')
    except PlaywrightTimeout:
        fails.append(f'{tag} ▸ 書体を選んでも記事に届かない')
    ok(f'{tag} ▸ 選んだ書体の名前にならない', face.text_content() == 'Noto' and menu.is_hidden())
    face.focus()
    page.keyboard.press('ArrowDown')
    page.keyboard.press('ArrowUp')
    page.keyboard.press('Enter')
    try:
        frame_face('roboto-zen')
    except PlaywrightTimeout:
        fails.append(f'{tag} ▸ 書体の一覧がキーボードで選べない')
    face.click()
    page.keyboard.press('Escape')
    ok(f'{tag} ▸ Esc で書体の一覧が閉じない', menu.is_hidden() and face.evaluate('e=>e===document.activeElement'))
    face.click()
    page.mouse.click(w / 2, h - 60)
    page.wait_for_timeout(150)
    ok(f'{tag} ▸ 記事を押しても書体の一覧が閉じない', menu.is_hidden() and face.get_attribute('aria-expanded') == 'false')
    # 要素を選んでプロパティの7タブ
    frame.locator('#rail [data-tool=select]').click()
    frame.evaluate("document.querySelector('#article p').scrollIntoView({block:'start'});scrollBy(0,-170)")
    page.wait_for_timeout(200)
    p = frame.locator('#article p').first
    p.click(position=dict(x=20, y=10), force=True)
    settle()
    for t in ['props', 'swatch', 'lay', 'grid', 'lib', 'hist', 'fonts']:
        frame.evaluate("t=>document.querySelector(`#dtabs [data-t=${t}]`).click()", t)
        frame.evaluate("document.querySelectorAll('#dock details').forEach(d=>d.open=true)")
        settle()
        check(f'{tag} プロパティ {t}', frame)
        shot(t)
    frame.evaluate("document.getElementById('tg-help').click()")
    settle()
    check(f'{tag} ショートカット', frame)
    frame.evaluate("document.getElementById('helpclose').click()")
    # 押している間はへこみ、離すと戻る
    if w > 600:
        box = page.locator('#undo').bounding_box()
        if page.locator('#undo').is_enabled():
            page.mouse.move(box['x'] + 10, box['y'] + 10)
            page.mouse.down()
            page.wait_for_timeout(300)
            ok(f'{tag} ▸ 押している間にへこまない', 'inset' in page.locator('#undo').evaluate('e=>getComputedStyle(e).boxShadow'))
            page.mouse.up()
    # 全画面
    page.evaluate("window.ColorStudio.setChromeHidden(true)")
    settle()
    check(f'{tag} 全画面', page)
    shot('full')
    page.locator('#fs-view').click()
    # 記事の枠へ伝えて返事が戻るまで、WebKit では 0.3〜1.5 秒かかる。決まった時間ではなく、切り替わるまで待つ（5秒で来なければ不合格）
    try:
        page.wait_for_function("document.getElementById('fs-view').getAttribute('aria-pressed')==='true'", timeout=5000)
    except PlaywrightTimeout:
        pass
    ok(f'{tag} ▸ 全画面のページごとが効かない', paged() and page.locator('#fs-view').get_attribute('aria-pressed') == 'true')
    page.locator('#fs-theme').click()
    page.wait_for_timeout(200)
    ok(f'{tag} ▸ 全画面のテーマの状態が違う', is_dark() != dark and page.locator('#fs-theme').get_attribute('aria-pressed') == str(not dark).lower())
    for e in errors:
        fails.append(f'{tag} ▸ JS エラー {e[:160]}')
    ctx.close()


def standalone(browser, w, h, dark):
    """単体の3アプリと、新しいアプリの出発点（2026-12-27）"""
    tag = f'{w} {"ダーク" if dark else "ライト"}'
    for rel, opens in (('apps/color-studio', ['#config-toggle']), ('apps/article-editor', []), ('apps/typography-studio', ['[data-neu-panel]']), ('templates/neu-swiss-app', ['[data-neu-panel]'])):
        ctx = browser.new_context(viewport=dict(width=w, height=h), color_scheme='dark' if dark else 'light', reduced_motion='reduce')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto((ROOT / rel / 'index.html').as_uri(), wait_until='domcontentloaded')
        page.wait_for_timeout(500)
        theme = page.locator('#theme,#btn-theme')
        if theme.count() and (theme.get_attribute('aria-pressed') == 'true') != dark:
            theme.click()
        for q in opens:
            if page.locator(q).get_attribute('aria-expanded') != 'true':
                page.locator(q).click()
        page.mouse.move(1, h - 2)
        page.wait_for_timeout(350)
        check(f'{tag} {rel}', page)
        ok(f'{tag} {rel} ▸ 横にはみ出す', page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if theme.count():
            ok(f'{tag} {rel} ▸ テーマのボタンの状態が違う', theme.get_attribute('aria-pressed') == str(dark).lower())
        for e in errors:
            fails.append(f'{tag} {rel} ▸ JS エラー {e[:160]}')
        if SHOTS:
            page.screenshot(path=str(SHOTS / f"{w}-{'dark' if dark else 'light'}-{rel.split('/')[-1]}.png"))
        ctx.close()


with sync_playwright() as pw:
    opt = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
    browser = getattr(pw, ENGINE).launch(**opt)
    for w, h in ((1280, 860), (720, 1000), (390, 844), (320, 640)):
        for dark in (False, True):
            run(browser, w, h, dark)
            standalone(browser, w, h, dark)
    browser.close()
print(f'{ENGINE}: {total} 個を確かめた')
if fails:
    print('\n'.join(dict.fromkeys(fails)))
    sys.exit(1)
print('PASS')
