"""Run directly with Playwright. Set BROWSER=webkit for the WebKit build."""
import base64
import html
import io
import zipfile
import json
import os
import shutil
import re
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ENGINE = os.environ.get('BROWSER', 'chromium')
SHOTS = os.environ.get('RHYTHM_SHOTS')
KEY = 'swiss-blog-ui-v1'


def exercise(browser, app, width, height, dark, touch, old=None):
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  has_touch=touch, color_scheme='dark' if dark else 'light')
    page = context.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def console(msg):
        if msg.type == 'error':
            errors.append(msg.text)
            if len(errors)<=3:
                print(app,width,msg.text[:180],msg.location,flush=True)
    page.on('console',console)
    path = ROOT / 'apps' / app / 'index.html'
    # Offline fixture. Return empty stylesheets for hosted fonts.
    # Supply only the editor's host API. A global init script would also run
    # inside the script-free, sandboxed comparison frames in WebKit.
    seed=f"localStorage.setItem('{KEY}',JSON.stringify({json.dumps(old)}));" if old else ''
    host="""window.claude={use:async n=>n==='downloads'?{
      save:({data})=>{const r=new FileReader();r.onload=()=>window.archive=r.result;r.readAsDataURL(data)}
    }:null};"""
    preamble='<script>'+seed+host+'</script>'
    if app=='editorial-studio':
        preamble=html.escape(preamble,quote=False).replace('"','&quot;')
        tag='&lt;head&gt;'
    else:
        tag='<head>'
    fixture=path.read_text().replace(tag,tag+preamble,1)
    # ここは青いガイドの試験。既定（Atlas）は test_atlas_grid.py
    fixture=fixture.replace("DEF.pg.at={v:2,style:'atlas'","DEF.pg.at={v:2,style:'blue'").replace("return {...a,v:2,style:'atlas'","return {...a,v:2,style:'blue'")
    page.route(re.compile(r'^https?://'), lambda r: r.fulfill(body=fixture, content_type='text/html') if r.request.url == 'http://localhost/'
               else r.fulfill(status=200, content_type='text/css', body=''))
    page.goto('http://localhost/')
    if app == 'editorial-studio':
        if page.evaluate("document.documentElement.dataset.theme==='dark'") != dark:
            page.locator('#theme').click()
        page.locator('#article-tab').click()
    f = page.frames[-1]
    ev = f.evaluate
    page.wait_for_timeout(350)
    ev("()=>{showDock(true);setTab('lay')}")
    def field(k, value):
        ev("""([k,v])=>{const el=document.getElementById('rh-'+k);el.value=v;
            el.dispatchEvent(new Event('input',{bubbles:true}))}""", [k, value])
        ev("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
    def click(k):
        ev("k=>document.getElementById('rh-'+k).click()", k)
        ev("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
    def css(k):
        return ev("k=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--'+k))", k)
    def state():
        return ev('swissTypeState().rhythm')
    def shot(tag):
        if SHOTS and width == 1280:
            page.screenshot(path=Path(SHOTS) / (app+'-'+tag+'.png'))
    if old:
        assert json.loads(ev(f"localStorage.getItem('{KEY}-pre-rhythm')")) == old
        if old['lay']['gridSync']:
            assert state()['div'] == 2 and css('grid-step') == css('B')/2
        else:
            assert state()['mode'] == 'fixed' and css('grid-step') == 12.5
        before = css('rh-gap')
        click('quarter')
        assert state()['div'] == 4 and abs(css('rh-gap')-before)<.01
        assert not errors, errors[:2]
        context.close()
        return
    assert state()['div'] == 4 and state()['mode'] == 'auto'
    # Exercise native input paths before setting precise values.
    if touch:
        ev("setTab('grid')")
        f.locator('#rh-base').tap()
        f.locator('#rh-base').tap()
        ev("setTab('lay')")
    else:
        f.locator('#rh-size-range').press('ArrowRight')
    field('size', 16)
    field('ratio', 1.75)
    field('origin', 3)
    assert css('B') == 28 and css('b') == 14 and css('grid-step') == 7
    if width==1280:
        click('section');click('text')   # 既定の揃えを切って、わざと 3px ずらす
        ev("document.querySelector('.prose section>p').scrollIntoView()")
        page.wait_for_timeout(250)
        y=ev("firstBaseline(document.querySelector('.prose section>p'))")
        assert y is not None
        # 行がどこで折れても測れる（「英単語＋空白」の後ろで折れると測れなかった。2026-12-27）
        lost=ev("""()=>{const p=document.querySelector('.prose section>p'),out=[];
            for(let w=260;w<=580;w+=4){p.style.width=w+'px';if(firstBaseline(p)===null)out.push(w)}
            p.style.width='';return out}""")
        assert not lost,('基準線を測れない幅',lost)
        field('origin',(y-3)%7)
        click('baseline')
        click('base')
        ev("pickEl(document.querySelector('.prose section>p'))")
        page.wait_for_timeout(250)
        assert '+3px' in f.locator('#rh-report').text_content()
        shot('3px')
        click('hide')
        click('section');click('text')
        ev('deselect();scrollTo(0,0)')
        field('origin',3)
    field('n-gap', 2)
    field('n-media', 2)
    click('link-media')
    click('base')
    page.wait_for_timeout(160)
    shot('7px')
    field('ratio', 2)
    assert css('grid-step') == 8 and css('rh-gap') == 16 and css('rh-media') == 14
    shot('8px')
    field('mode', 'fixed')
    assert css('grid-step') == 8
    field('fixed', 14)
    field('ratio', 1.75)
    assert css('grid-step') == 14
    field('mode','off')
    field('size',18)
    assert css('grid-step') == 0 and css('rh-gap') == 28
    field('mode','auto')
    assert css('grid-step') == 7.875
    field('custom',0)
    assert state()['div']==4 and f.locator('#rh-error').text_content()
    field('origin',-1.25)
    # 入れた値のまま。1B で割った余りにすると、1行ごとの線と段の帯の位相が消える
    assert css('grid-origin') == -1.25
    # 行の高さの px は倍率に直して持つ：本文を変えると px もついてくる
    field('px',36)
    assert css('B')==36 and state()['px'] is None and state()['ratio']==2
    field('size',20)
    assert css('B')==40 and f.locator('#rh-px').input_value()=='40'
    # 自動：文字の大きさに合わせて決まり、1B は整数。もう一度押すと今の倍率で止まる
    click('auto')
    assert state()['ratio'] is None and f.locator('#rh-auto').get_attribute('aria-pressed')=='true'
    small=css('B')/20
    field('size',40)
    assert css('grid-step')%1==0 and 1.3<css('B')/40<small
    held=css('B')
    click('auto')
    assert css('B')==held and state()['ratio']==held/40
    field('size',16)
    field('px',28)
    assert css('B')==28
    field('n-gap',2.4)
    click('snap-gap')
    assert css('rh-gap')==14
    ev('ArticleEditor.undo()')
    assert abs(css('rh-gap')-16.8)<.01
    ev('ArticleEditor.redo()')
    assert css('rh-gap')==14
    ev("""()=>{const el=document.querySelector('.prose section>p');
        el.append(' 編集保持 / Latin ');el.scrollIntoView();pickEl(el);
        setProp('line-height','35px');getSelection().selectAllChildren(el)}""")
    assert css('B') == 28
    click('hide')
    page.wait_for_timeout(250)
    geometry="""()=>{const e=document.querySelector('.prose section>p');
    return [e.getBoundingClientRect().top,e.offsetHeight,e.innerHTML,document.body.scrollHeight]}"""
    before = ev(geometry)
    for layer in ['line','baseline','em','base']:
        click(layer)
        assert ev(geometry)==before, layer
        click(layer)
    for layer in ['base','baseline','em','line']:
        click(layer)
    assert ev(geometry)==before
    shot('offset')
    click('compare')
    page.wait_for_timeout(250)
    assert ev("""()=>{const panes=[...document.querySelectorAll('#rh-panels .rh-preview')];
        return panes.length===2 && panes.every(p=>p.shadowRoot.querySelector('.prose').textContent.includes('編集保持'))
            && panes[0].clientWidth===panes[1].clientWidth}""")
    if width<940:
        click('flip')
    shot('compare')
    click('restore')
    assert '編集保持' in ev(geometry)[2]
    ev("ArticleEditor.undo()")
    assert css('B') == 28 and css('grid-step')==7
    ev("document.getElementById('xjson').click()")
    saved=json.loads(f.locator('#code').text_content())
    assert saved['lay']['rhythm']['origin']==-1.25
    ev("document.getElementById('xcur').click()")
    code=f.locator('#code').text_content()
    assert '--grid-step:7px' in code and 'rh-paint' not in code
    if width==1280:
        ev("document.getElementById('xdl').click()")
        f.wait_for_function("!!window.archive")
        blob=base64.b64decode(ev("window.archive.split(',')[1]"))
        with zipfile.ZipFile(io.BytesIO(blob)) as z:
            assert z.testzip() is None
            assert 'rh-paint' not in z.read('index.html').decode()
            assert '編集保持' in z.read('index.html').decode()
            assert json.loads(z.read('swiss-blog-current.json'))['tokens']['gridStep']==7
            assets={name:(mime,z.read(name)) for name,mime in [
                ('index.html','text/html'),('swiss-type.js','application/javascript'),
                ('swiss-blog-current.css','text/css')]}
        reader=context.new_page()
        reader.on('pageerror',lambda e:errors.append(str(e)))
        def serve(route):
            mime,body=assets.get(route.request.url.split('/')[-1],('text/css',''))
            route.fulfill(content_type=mime,body=body)
        reader.route(re.compile(r'^https?://'),serve)
        reader.goto('http://localhost/index.html')
        assert reader.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--grid-step')")=='7px'
        reader.close()
    page.set_viewport_size(dict(width=height,height=width))
    page.wait_for_timeout(350)
    assert css('grid-step')==7
    ev("window.scrollTo(0,document.body.scrollHeight*.7)")
    page.wait_for_timeout(200)
    assert not errors, errors[:4]
    context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        options = {}
        if ENGINE=='chromium' and shutil.which('chromium'):
            options['executable_path']=shutil.which('chromium')
        browser = getattr(pw,ENGINE).launch(**options)
        for app in ['article-editor','editorial-studio']:
            for w,h,dark,touch in [(1280,900,False,False),(820,1180,False,True),(390,844,True,True),(1180,820,True,True)]:
                exercise(browser,app,w,h,dark,touch)
                print('PASS',app,w,h,dark,touch,flush=True)
            for sync in [True,False]:
                exercise(browser,app,1280,900,False,False,dict(lay=dict(gridSync=sync),pg=dict(B=12.5,off=3.25,snap=False)))
                print('PASS',app,'legacy',sync,flush=True)
        browser.close()
    # 混植（Roboto Mono＋Zen）。CI は両方のブラウザでこのファイルを流すので、ここから呼ぶ
    subprocess.run([sys.executable, str(ROOT / 'scripts/test_mixed_type.py')], check=True)
