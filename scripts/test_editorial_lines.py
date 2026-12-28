"""全部の行が横罫線に乗るか・線が下まで狂わないかの検査（クラやん 2026-12-29。指示書は ai-brains の handoff/prompts/2026-12-29-gpt-editorial-baselines.md）。

  python scripts/test_editorial_lines.py [article-editor|editorial-studio]
  BROWSER=webkit で WebKit。PART=390・820・1440・rest で1つずつ（並べて流すとき）。LINES_SHOTS=<置き場所> で撮影

文字の基準線は、アプリの測り方（measuredLines）を使わず、ここで別に測る。拡大は、ブラウザの拡大と同じく画面の px を減らし画素の密度を上げて作る。
"""
import base64
import io
import json
import os
import re
import sys
import traceback
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_editorial_grid import App, REPORTED  # noqa: E402

ENGINE = os.environ.get('BROWSER', 'chromium')
PART = os.environ.get('PART', '')
SHOTS = os.environ.get('LINES_SHOTS')
TEXT = 'header.hero h1,header.hero hgroup p,.prose :is(h1,h2,h3,h4,h5,h6,p,li,dt,dd)'
# 行ごとの基準線（ページの px）。書体ごとに、文字の箱の上端から基準線までを印つきの1文字で測り、実際の文字の箱に足す
PROBE = r"""sel=>{const s=getComputedStyle(document.documentElement),g=k=>parseFloat(s.getPropertyValue(k)),step=g('--grid-step'),L=g('--B'),o=g('--grid-origin')||0,
 off=(y,u)=>(((y-o+u/2)%u)+u)%u-u/2,memo={},out=[],bench=document.createElement('div');bench.className='ui';bench.style.cssText='position:absolute;left:0;top:0;visibility:hidden';document.body.append(bench);
 const up=c=>{const k=[c.fontStyle,c.fontWeight,c.fontSize,c.fontFamily].join(' ');if(!memo[k]){const b=document.createElement('div');b.style.font=k;b.style.lineHeight='normal';b.innerHTML='x<i style="display:inline-block;width:0;height:0"></i>';bench.replaceChildren(b);const r=document.createRange();r.selectNodeContents(b.firstChild);memo[k]=b.lastChild.getBoundingClientRect().bottom-r.getClientRects()[0].top}return memo[k]};
 for(const e of document.querySelectorAll(sel)){if(!e.getClientRects().length||e.closest('.ui')||e.querySelector('p,li,h1,h2,h3')||e.parentElement.closest('table,figure,form,nav,button,label'))continue;
  const cs=getComputedStyle(e),w=document.createTreeWalker(e,4),ys=[];let n;
  while(n=w.nextNode()){const p=n.parentElement,c=getComputedStyle(p);if(!n.data.trim()||p.closest('ruby,sup,sub,code,kbd,var,samp')||c.verticalAlign!=='baseline'||c.float!=='none')continue;
   const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects()){if(q.width<.5)continue;const y=q.top+scrollY+up(c);if(!ys.some(v=>Math.abs(v-y)<2))ys.push(y)}}
  if(!ys.length)continue;ys.sort((a,b)=>a-b);const lh=parseFloat(cs.lineHeight);
  out.push({tag:e.tagName,text:e.textContent.trim().slice(0,14),lh,fs:parseFloat(cs.fontSize),y:ys[0],ys,first:off(ys[0],L),worst:Math.max(...ys.map(y=>Math.abs(off(y,step)))),
   stride:Math.max(0,...ys.slice(1).map((y,i)=>Math.abs((y-ys[i])/lh-Math.round((y-ys[i])/lh))*lh)),whole:Math.abs(lh/step-Math.round(lh/step))*step})}
 bench.remove();return {step,L,o,out}}"""
# 記事を隠して線だけにする
BARE = "()=>{const s=document.createElement('style');s.id='bare';s.textContent='body>header,body>main,body>section,body>footer,.ui{visibility:hidden!important}body>:is(header,main,section,footer){opacity:0!important}*{transition:none!important}html,body{background:#fff!important}';document.head.append(s)}"
COLUMN = """async b=>{const i=new Image();i.src='data:image/png;base64,'+b;await i.decode();const c=document.createElement('canvas');c.width=1;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,-2,0);return [...x.getImageData(0,0,1,i.height).data].filter((_,k)=>k%4===0)}"""


def aligned(a, tol=.5, unit=True):
    """題・見出し・本文・リストの全部の行。1行目は本文の行の線、2行目からは 1B の線"""
    r = a.ev(PROBE, TEXT)
    out = r['out']
    assert len(out) > 40 and {'H1', 'H2', 'H3', 'H4', 'P', 'LI', 'DT', 'DD'} <= {x['tag'] for x in out}
    bad = [x for x in out if x['worst'] > tol or x['stride'] > tol or x['whole'] > .05 or unit and abs(x['first']) > tol]
    assert not bad, [(x['tag'], x['text'], x['first'], x['worst'], x['stride'], x['whole']) for x in bad[:5]]
    # 下へ行くほどずれない：同じ大きさの文字を、上 1/3 と下 1/3 の平均で比べる。
    # WebKit は字の箱の位置を 0.5px 刻みに丸めるので、ところどころ 0.5px が出る（上の 0.5px 以内は1行ごとに見ている）。Chromium は1か所も違わない
    same = {}
    for x in out:
        same.setdefault((x['fs'], x['lh']), []).append(x['first'])
    mean = lambda v: sum(v) / len(v)
    drift = {k: v for k, v in same.items() if ENGINE == 'chromium' and max(v) - min(v) > .3 or len(v) >= 9 and abs(mean(v[-(len(v) // 3):]) - mean(v[:len(v) // 3])) > .3}
    assert max(map(len, same.values())) >= 9 and not drift, drift
    # 重ならない
    assert a.ev("()=>[...document.querySelectorAll('#article>section>*')].every(e=>{const p=e.previousElementSibling;return !p||getComputedStyle(p).float!=='none'||!p.getClientRects().length||!e.getClientRects().length||e.getBoundingClientRect().top>=p.getBoundingClientRect().bottom-.5})")
    return r, max(x['worst'] for x in out)


def guides(a, scale):
    """線の中心を画素で読む。上・まん中・下で、ねらいから1画素まで。スクロールでは作り直さない"""
    a.tab('grid')
    a.field('pgA', 40)
    r = a.ev(PROBE, TEXT)
    a.ev("()=>{window.redraws=0;new MutationObserver(()=>redraws++).observe(document.getElementById('pg'),{childList:true,subtree:true,attributes:true})}")
    a.ev(BARE)
    tall = a.ev('document.documentElement.scrollHeight-innerHeight')
    a.page.wait_for_timeout(150)
    a.ev('redraws=0')
    box = a.f.frame_element().bounding_box() if a.f != a.page.main_frame else dict(x=0, y=0, height=a.page.viewport_size['height'])
    skip, worst = (200 if a.app == 'editorial-studio' else 8), 0
    for y in [v // 8 * 8 for v in (0, tall // 2, tall - 40, tall // 3)]:   # 拡大しても画素の途中で止まらない所
        a.ev("y=>scrollTo({top:y,behavior:'instant'})", y)
        a.page.wait_for_timeout(120)
        h = min(box['height'], a.page.viewport_size['height'] - box['y']) - skip
        px = a.page.evaluate(COLUMN, base64.b64encode(a.page.screenshot(clip=dict(x=box['x'], y=box['y'] + skip, width=8, height=h))).decode())
        top, seen, k = a.ev('scrollY') + skip, 0, 1
        while k < len(px) - 1:
            if px[k] < 200 <= px[k - 1]:
                e = k
                while e < len(px) and px[e] < 200:
                    e += 1
                if e == len(px):
                    break
                mid = (k + e) / 2 / scale + top - r['o']
                d = abs(mid - round(mid / r['step']) * r['step']) * scale
                worst, seen = max(worst, d), seen + 1
                k = e
            k += 1
        assert seen > h / r['step'] * .8, (y, seen, h / r['step'])
    assert worst <= 1.01, worst
    assert a.ev('redraws') == 0
    a.ev("()=>document.getElementById('bare').remove()")
    # スクロールした瞬間も、線と文字は同じだけ動く
    got = a.ev("()=>{const t=()=>[document.getElementById('pg-lines').getBoundingClientRect().top,document.querySelector('.prose h2').getBoundingClientRect().top],p=t();scrollBy({top:-333,behavior:'instant'});const q=t();return [q[0]-p[0],q[1]-p[1]]}")
    assert abs(got[0] - got[1]) < .01 and got[1] > 300, got
    a.ev("scrollTo({top:0,behavior:'instant'})")
    return worst


def sizes(browser, app, w):
    for zoom in [1, 1.25, 1.5, 2]:
        for dpr in [1, 2]:
            if app == 'editorial-studio' and (zoom, dpr) not in [(1, 2), (1.5, 1), (1.25, 2)]:
                continue
            a = App(browser, app, round(w / zoom), round((844 if w == 390 else 900) / zoom), saved=None, scale=dpr * zoom, touch=w < 1000)
            a.name += f' 全部の行（{w}px を {zoom * 100:.0f}%）'
            assert a.pressed('rh-base') and a.pressed('rh-text') and a.ev("document.getElementById('gd-old').hidden")
            text = a.text('gd-lines-i')
            assert re.match(r'(\d+)行中 \1行が線の上', text) and '測れない' not in text.replace('測れない 1件', ''), text
            _, rest = aligned(a)
            line = guides(a, dpr * zoom)
            if SHOTS and zoom == 1:
                a.shot(f'lines-{w}@{dpr}')
            print(f'  {app} {w}px {zoom * 100:.0f}% @{dpr}：文字 {rest:.2f}px・線 {line:.2f} 画素', flush=True)
            a.done()


def changes(browser, app):
    """長い見出し・後から届く画像・幅の変更・小数の間隔と原点・切り替え"""
    a = App(browser, app, 820, 1000, saved=None, scale=2)
    ev = a.ev
    before = ev("()=>[...document.querySelectorAll('#article p,#article h2')].map(e=>e.innerHTML).join('')")
    a.tab('grid')
    ev("()=>{for(const s of ['.hero h1','.prose h2','.prose h3','.prose h4'])document.querySelector(s).append(document.createTextNode('とても長い見出しが何行にも折り返しても Typography の線に乗り続けるかを確かめるための文字をここに足していく'));snapSections()}")
    a.rest()
    r, _ = aligned(a)
    assert all(len(next(x for x in r['out'] if x['tag'] == t)['ys']) > 1 for t in ['H1', 'H2', 'H3', 'H4'])
    ev("()=>{const i=new Image();i.id='late';i.width=300;i.height=1;document.querySelector('.prose section>p').after(i);setTimeout(()=>{i.style.height='133.7px'},50)}")
    a.rest()
    a.rest()
    aligned(a)
    a.page.set_viewport_size(dict(width=600, height=1000))
    a.rest()
    a.rest()
    aligned(a)
    a.page.set_viewport_size(dict(width=820, height=1000))
    a.rest()
    a.rest()
    # 小数の間隔。1B より大きい原点も、1行ごとの線の位相に効く
    a.field('rh-size', 17)
    a.field('rh-ratio', 1.71)
    a.field('rh-origin', 17.25)
    r, _ = aligned(a)
    assert abs(r['step'] - 17 * 1.71 / 4) < .01 and r['o'] == 17.25
    guides(a, 2)
    a.field('rh-origin', 0)
    # 段ごと・1行目だけ・帯・全体
    a.click('rh-text')
    assert not a.text('gd-lines-i')
    a.click('rh-text')
    a.ev("document.querySelector('#gd-lv [data-v=h1]').click()")
    a.rest()
    assert ev("document.querySelector('.hero h1').style.marginTop+document.querySelector('.hero h1').style.lineHeight") == ''
    ev("ArticleEditor.undo()")
    a.rest()
    assert ev("document.querySelector('#gd-lv [data-v=h1]').getAttribute('aria-pressed')") == 'true'
    aligned(a)
    a.ev("document.querySelector('#gd-fit [data-v=first]').click()")
    a.rest()
    assert ev("[...document.querySelectorAll('.hero *,.prose *')].every(e=>!e.style.lineHeight)")
    a.ev("document.querySelector('#gd-fit [data-v=all]').click()")
    a.rest()
    aligned(a)
    # 要素ごとのオフは残り、ほかは動かない
    a.pick(ev("()=>uniq(document.querySelector('.prose h3'))"))
    a.own('base', 'off')
    assert 'オフ' in a.text('al-base-i')
    a.own('base', '')
    # くり返し・開き直しで変わらない。文の中の要素はそのまま
    one = [x['y'] for x in ev(PROBE, TEXT)['out']]
    ev("for(let i=0;i<6;i++)snapSections()")
    assert max(abs(p - q) for p, q in zip(one, [x['y'] for x in ev(PROBE, TEXT)['out']])) < .05
    a.load()
    aligned(a)
    assert a.ev("()=>[...document.querySelectorAll('#article p,#article h2')].map(e=>e.innerHTML).join('')") == before
    # 手で決めた行の高さは変えず、揃わない行を数えて出す
    a.ev("()=>{setSel('.prose h2');setProp('line-height','45.5px');document.querySelector('.prose h2').append('とても長い見出しをもう一度折り返すための文字をここに足していく');snapSections()}")
    a.rest()
    assert '揃っていない' in a.text('gd-lines-i') and '整数倍ではない' in a.text('gd-lines-i'), a.text('gd-lines-i')
    a.done()


def edges(browser, app):
    """縁（大文字・x・和字）は段ごとに1つ。CSS で測っても字形で測っても同じ。行頭・行末の光学的な揃え"""
    a = App(browser, app, 1280, 900, saved=None, scale=2)
    ev = a.ev
    a.tab('grid')
    sample = '国。Ogy「Hx」'
    ev("t=>{for(const s of ['.prose section>p','.prose h2','.prose h3'])document.querySelector(s).textContent=t+t;snapSections()}", sample)
    a.rest()
    for level, sel in [('p', '.prose section>p'), ('h3', '.prose h3'), ('h2', '.prose h2')]:
        ev("v=>document.querySelector(`#gd-eg-lv [data-v=${v}]`).click()", level)
        ups = {}
        for edge in ['cap', 'x', 'ideo', 'base']:
            ev("v=>document.querySelector(`#gd-eg [data-v=${v}]`).click()", edge)
            a.rest()
            got = ev("""([s,k])=>{const e=document.querySelector(s),g=getComputedStyle(document.documentElement),B=parseFloat(g.getPropertyValue('--B')),y=firstBaseline(e),u=edgeUp(e,k);
              return {rest:Math.abs((((y-u+B/2)%B)+B)%B-B/2),up:u,ink:edgeUp(e,k,false),fs:parseFloat(getComputedStyle(e).fontSize)}}""", [sel, edge])
            assert got['rest'] <= .5 and abs(got['up'] - got['ink']) <= max(.6, got['fs'] * .03), (level, edge, got)
            ups[edge] = got['up'] / got['fs']
        assert 0 == ups['base'] < ups['x'] < ups['cap'] <= ups['ideo'] + .06 < 1.05, ups
    # 字の横の空き：measureText が答えないブラウザ用に、描いて読む方でも同じ値になる
    side = ev("()=>['H','国','「'].map(c=>{const cs=getComputedStyle(document.querySelector('.prose section>p')),g=glyph(cs,c),k=parseFloat(cs.fontSize)/400,pen=document.createElement('canvas').getContext('2d');pen.font=cs.fontStyle+' '+cs.fontWeight+' 400px '+cs.fontFamily;const v=inkSides(pen.font,c,pen.measureText(c).width);return [g.left,g.right,v[0]*k,v[1]*k]})")
    assert all(abs(p - r) < .2 and abs(q - s) < .2 for p, q, r, s in side) and side[0][0] > 0 and side[2][0] > side[0][0], side
    # Safari のまね：はみ出した分しか答えない measureText でも、行頭・行末の揃えが効く
    ev("()=>{const P=CanvasRenderingContext2D.prototype,m=P.measureText;P.measureText=function(t){const r=m.call(this,t);return {width:r.width,actualBoundingBoxAscent:r.actualBoundingBoxAscent,actualBoundingBoxDescent:r.actualBoundingBoxDescent,actualBoundingBoxLeft:Math.max(0,r.actualBoundingBoxLeft),actualBoundingBoxRight:Math.max(r.width,r.actualBoundingBoxRight)}}}")
    # 光学：段落ごとに一定の量。折り返しも行の揃えも保つ
    ev("t=>{const p=document.querySelectorAll('.prose section>p');p[1].textContent='「'+t.repeat(12);p[2].textContent='H'+t.repeat(12);p[3].textContent=t.repeat(12);p[3].style.textAlign='right';snapSections()}", sample)
    a.rest()
    look = "()=>[1,2,3].map(i=>{const s=document.querySelectorAll('.prose section>p')[i].style;return [parseFloat(s.left)||0,parseFloat(s.textIndent)||0]})"
    assert ev(look) == [[0, 0]] * 3
    a.click('gd-os')
    first = ev(look)
    assert -4 < first[0][0] < 0 and -9 <= first[0][1] < -1 and first[1][0] < 0 and first[1][1] == 0 and first[2] == [0, 0], first
    aligned(a)
    a.click('gd-oe')
    assert 0 < ev(look)[2][0] < 4 and ev(look)[:2] == first[:2]
    aligned(a)
    a.click('gd-os')
    a.click('gd-oe')
    assert ev(look) == [[0, 0]] * 3
    a.done()


def old(browser, app):
    """前の版の保存は見た目を変えない。「新しい既定にする」で揃い、取り消せる"""
    pg = dict(REPORTED['pg'], unit='line', band=True, bl=True, L=12, g=4, a=35)
    a = App(browser, app, 820, 1000, saved=dict(REPORTED, pg=pg), scale=2)
    a.tab('grid')
    assert not a.pressed('rh-base') and a.f.locator('#gd-new').is_visible()
    assert a.ev("document.querySelector('.hero h1').style.marginTop+[...document.querySelectorAll('.prose *')].map(e=>e.style.lineHeight).join('')") == ''
    assert a.ev("document.querySelector('#gd-to [data-v=box]').getAttribute('aria-pressed')") == 'true'
    was = [x['y'] for x in a.ev(PROBE, TEXT)['out']]
    a.load()
    now = [x['y'] for x in a.ev(PROBE, TEXT)['out']]
    assert len(now) == len(was) and max(abs(p - q) for p, q in zip(was, now)) < .05, [(p, q) for p, q in zip(was, now) if abs(p - q) >= .05][:3]
    a.tab('grid')
    assert a.f.locator('#gd-new').is_visible()
    a.click('gd-new')
    assert a.pressed('rh-base') and a.ev("document.getElementById('gd-old').hidden")
    aligned(a)
    a.ev("ArticleEditor.undo()")
    a.rest()
    a.rest()
    assert max(abs(p - q) for p, q in zip(was, [x['y'] for x in a.ev(PROBE, TEXT)['out']])) < .05 and a.f.locator('#gd-new').is_visible()
    a.ev("ArticleEditor.redo()")
    a.rest()
    a.load()
    assert a.ev("document.getElementById('gd-old').hidden")
    aligned(a)
    a.done()


def exported(browser, app):
    """書き出し：線は出ない。余白と行の高さが同じで、行の線に乗ったまま"""
    a = App(browser, app, 820, 1000, saved=None)
    ev = a.ev
    ev("document.querySelector('#ly-face [data-face=original]').click()")
    a.rest()
    a.rest()
    aligned(a)
    w = ev('document.documentElement.clientWidth')
    ev("()=>{window.archive=null;document.getElementById('xcur').click();document.getElementById('xdl').click()}")
    a.f.wait_for_function('!!window.archive')
    # 表紙（題とリード）の CSS は、もともと書き出しに入っていない（data-export の外）。本文だけを比べる
    prose = TEXT.split('p,', 1)[1]
    want = ev(PROBE, prose)['out']
    with zipfile.ZipFile(io.BytesIO(base64.b64decode(ev("window.archive.split(',')[1]")))) as z:
        files = {n: z.read(n).decode() for n in z.namelist()}
    css, doc, state = files['swiss-blog-current.css'], files['index.html'], json.loads(files['swiss-blog-current.json'])['pageGrid']
    assert 'pg-lines' not in doc + css and 'rh-paint' not in doc + css and state['fit'] == 'all' and state['lv']['h1'] is True and state['v'] == 3
    p = a.ctx.new_page()
    p.set_viewport_size(dict(width=w, height=1000))
    kinds = {'index.html': 'text/html', 'swiss-type.js': 'application/javascript', 'swiss-blog-current.css': 'text/css'}
    p.route(re.compile(r'^https?://'), lambda r: r.fulfill(content_type=kinds.get(r.request.url.split('/')[-1], 'text/css'), body=files.get(r.request.url.split('/')[-1], '')))
    p.goto('http://localhost/index.html')
    p.wait_for_timeout(500)
    got = p.evaluate(PROBE, prose)['out']
    shape = lambda v: [(x['tag'], x['text'], x['lh'], len(x['ys'])) for x in v]
    assert shape(got) == shape(want), [x for x in zip(shape(got), shape(want)) if x[0] != x[1]][:5] or (len(got), len(want))
    # 書き出しには画面の上の帯（編集の見出し）が無いので、全体が同じだけ動く。最初の表・図までの行の間隔で比べる
    n = next(i for i, x in enumerate(want) if x['tag'] == 'H3') + 1
    shift = [q['y'] - x['y'] for x, q in zip(want[:n], got[:n])]
    assert max(shift) - min(shift) <= .5, shift
    p.close()
    a.done()


if __name__ == '__main__':
    failed = []

    def run(name, f, *x):
        try:
            f(*x)
        except Exception:   # 残りも最後まで確かめてから落とす
            failed.append(name)
            traceback.print_exc()
    with sync_playwright() as pw:
        opt = dict(executable_path=os.environ['CHROME']) if ENGINE == 'chromium' and os.environ.get('CHROME') else {}
        browser = getattr(pw, ENGINE).launch(**opt)
        for app in sys.argv[1:] or ['article-editor', 'editorial-studio']:
            for w in [390, 820, 1440]:
                if PART in ('', str(w)):
                    run(f'{app} {w}', sizes, browser, app, w)
            if PART in ('', 'rest'):
                for f in [changes, edges, old, exported]:
                    run(f'{app} {f.__name__}', f, browser, app)
        browser.close()
    if failed:
        sys.exit('FAIL ' + '、'.join(failed))
