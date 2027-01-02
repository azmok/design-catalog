"""Atlas の線と Measure（DC#026 Phase 1・plugins/atlas-grid）の検査。クラやん（claude-code）2027-01-02。本物の画面で、線を変えても記事が動かないことと、測った数が正しいことを確かめる。

  uv run --no-project --python 3.12 --with playwright==1.63.0 python scripts/test_atlas_grid.py [still|audit|moved|snap|saved|widths|export|tracks|spans] [--app article-editor|editorial-studio]
  GRID_BASE=<変更前のリポジトリ> を付けると before も流し、変更前と全部の要素の位置・書き出しを比べる。GRID_OUT=<置き場所> で測った結果を JSON に残す

Measure の数は、ここの PROBE で別に数え直して比べる。PROBE は画面側の測る関数（firstBaseline・leafLines・gridAudit）を使わず、文字の直前に大きさ 0 の印を置いて基準線を読む。
"""
import json
import os
import re
import sys
import traceback
from pathlib import Path

from playwright.sync_api import sync_playwright

import test_placement as T
from test_placement import App, P1, eq, mouse, offset, scroll_to

OUT = os.environ.get('GRID_OUT')
BASE = os.environ.get('GRID_BASE')
SIZES = [(1440, 900), (820, 1180), (390, 844)]
PARTS = "body>header.hero *,body>main.art *,body>section.related *,body>footer.foot *"
# 全部の部品の箱と、文字の1行ごとの箱（ページの CSS px）。丸めは 0.01px
GEO = """sel=>{const o=[],f=v=>Math.round(v*100)/100;for(const e of document.querySelectorAll(sel)){if(e.closest('.ui')||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();o.push([e.localName,f(r.left+scrollX),f(r.top+scrollY),f(r.width),f(r.height)].join(' '));
  for(const n of e.childNodes)if(n.nodeType===3&&/\\S/.test(n.data)){const q=document.createRange();q.selectNodeContents(n);for(const c of q.getClientRects())o.push(['#',f(c.left+scrollX),f(c.top+scrollY),f(c.width),f(c.height)].join(' '))}}return o}"""
# 独立した数え方：文字の直前に印（大きさ 0）を置き、印の下端＝基準線を読む。同じ書体の「箱の下端−基準線」を使って、折り返した後の行も数える。
PROBE = """sel=>{const bad='sup,sub,rt,rp,svg,math,.ui,details:not([open])>:not(summary)',out=[],down=new Map(),items=[];
  for(const e of document.querySelectorAll(sel)){if(!e.getClientRects().length||e.closest(bad))continue;const T=[],w=document.createTreeWalker(e,4);let n;while(n=w.nextNode())if(/\\S/.test(n.data)&&!n.parentElement.closest(bad))T.push(n);if(T.length)items.push([e,T])}
  const key=n=>{const c=getComputedStyle(n.parentElement);return [c.fontFamily,c.fontSize,c.fontWeight].join('|')};
  for(const [,T] of items)for(const n of T){const k=key(n);if(down.has(k))continue;const q=document.createRange(),i=n.data.search(/\\S/);q.setStart(n,i);q.setEnd(n,i+1);
    const a=q.getBoundingClientRect(),m=document.createElement('span');m.style.cssText='display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline';n.before(m);const b=m.getBoundingClientRect().bottom,c=q.getBoundingClientRect();m.remove();
    if(Math.abs(a.top-c.top)<.01&&b>c.top&&b<c.bottom)down.set(k,c.bottom-b)}
  for(const [e,T] of items){const L=[];let miss=0;for(const n of T){const d=down.get(key(n));if(d==null){miss++;continue}const q=document.createRange();q.selectNodeContents(n);for(const r of q.getClientRects())if(r.width>.02){const y=r.bottom-d+scrollY;if(!L.some(v=>Math.abs(v-y)<4))L.push(y)}}
    out.push({text:e.textContent.trim().slice(0,16),tag:e.localName,miss,y:L.sort((a,b)=>a-b)})}
  return out}"""
PROSE = '.prose section>p,.prose section>:is(h2,h3,h4,h5,h6),.prose .note p,.prose li:not(:has(p,ul,ol)),#specimen li:not(:has(*:not(a,b,strong,em,code,i,span)))'
AUDIT = """sel=>{const a=gridAudit(),m=new Map();for(const r of a.rows)(m.get(r.el)||m.set(r.el,[]).get(r.el)).push(r);
  return {top:a.g.top,L:a.g.L,rows:[...document.querySelectorAll(sel)].filter(e=>m.has(e)).map(e=>({text:e.textContent.trim().slice(0,16),tag:e.localName,y:m.get(e).map(r=>r.y),on:m.get(e).filter(a.on).length,role:m.get(e)[0].role}))}}"""
SUM = """()=>{const a=gridAudit(),by={};for(const r of a.rows){const b=by[r.role]??={lines:0,onBaseline:0,worstY:0,onColumnStart:0};b.lines++;if(a.on(r))b.onBaseline++;if(Math.abs(r.dy)>Math.abs(b.worstY))b.worstY=Math.round(r.dy*100)/100;if(Math.abs(r.dx)<=.1)b.onColumnStart++}
  return {L:a.g.L,top:a.g.top,columns:a.g.n,columnWidth:a.g.cw,gutter:a.g.gap,lines:a.rows.length,onBaseline:a.rows.filter(a.on).length,onLayoutUnitOnly:a.rows.filter(r=>!a.on(r)&&Math.abs(r.unit)<=.1).length,notMeasured:a.unknown.length,placedByHand:a.placed.length,roles:by}}"""
results = {}


def start(browser, app, w=1440, h=900, post=None, atlas=True, **k):
    a = App(browser, app, w=w, h=h, post=post, guides=None, **k)
    if not post:
        a.still()
    if atlas:
        tab(a)
        click(a, '#at-style [data-v=atlas]')
    return a


def tab(a):
    a.js("()=>{showDock(true);setTab('grid');document.getElementById('at-meas').open=true}")
    a.settle()


def click(a, sel):
    a.js("s=>document.querySelector(s).click()", sel)
    a.settle(200)


def field(a, i, v):
    a.js("([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}", [i, v])
    a.settle(200)


def geo(a):
    return a.js(GEO, PARTS)


def same(x, y, what):
    diff = [(p, q) for p, q in zip(x, y) if p != q]
    assert len(x) == len(y) and not diff, f'{what}: {len(x)}/{len(y)} 個、違い {len(diff)}：{diff[:4]}'


def layers(a):
    return a.js("()=>[...document.querySelectorAll('#pg [data-layer]')].map(e=>e.dataset.layer)")


# ---------- 線を何に変えても、記事は動かない ----------
def still(browser, app):
    for w, h in SIZES:
        a = start(browser, app, w, h, atlas=False)
        tab(a)
        base, css = geo(a), a.js('()=>ArticleEditor.css()')
        assert len(base) > 300, len(base)
        seen = set()
        ops = [('style', lambda: click(a, '#at-style [data-v=atlas]'))]
        for i in ('mod', 'cg', 'rg', 'sub', 'ry', 'text'):
            ops += [(i, lambda i=i: click(a, f'#at-{i}')), (i + ' もう一度', lambda i=i: click(a, f'#at-{i}'))]
        ops += [(f'X{v}', lambda v=v: click(a, f'#gd-cdiv [data-v="{v}"]')) for v in (1, 2, 4, 8, 12)]
        ops += [(f'Y{v}', lambda v=v: click(a, f'#at-y [data-v="{v}"]')) for v in (1, 4, 8, 12)]
        ops += [('Row 84px', lambda: field(a, 'tr-h', 84)), ('Row Gutter 112.5px', lambda: field(a, 'tr-rg', 112.5)), ('濃さ', lambda: field(a, 'at-a', 40))]
        ops += [(i, lambda i=i: click(a, i)) for i in ('#at-thru', '#at-small', '#at-sx', '#at-sy')]
        if w == 820:
            ops.append(('6 Columns', lambda: click(a, '#at-six')))
        ops += [('Reset', lambda: click(a, '#at-reset')), ('Blue', lambda: click(a, '#at-style [data-v=blue]'))]
        for name, run in ops:
            run()
            seen |= set(layers(a))
            same(base, geo(a), f'{w} {name}')
        assert {'module', 'column-gutter', 'row-gutter', 'row-y', 'text'} <= seen, seen
        assert 'sub-x' in seen and ('preview' in seen) == (w == 820), seen
        eq(a.js('()=>ArticleEditor.css()'), css, f'{w} 書き出しの CSS')
        a.close()


# ---------- 数え方：別の測り方と同じ。全部乗っている、とは言わない ----------
def audit(browser, app):
    for w, h in SIZES:
        a = start(browser, app, w, h)
        own, got = a.js(PROBE, PROSE), a.js(AUDIT, PROSE)
        miss = sum(p['miss'] for p in own)
        ref = {}
        for p in own:
            ref.setdefault((p['tag'], p['text']), []).append(p)
        n = on = bad = 0
        for r in got['rows']:
            p = ref[(r['tag'], r['text'])].pop(0)
            if p['miss']:
                continue
            eq(len(r['y']), len(p['y']), f"{w} {r['text']} の行の数")
            for y, z in zip(r['y'], p['y']):
                assert abs(y - z) < .1, f"{w} {r['text']}: Measure {y} / 印 {z}"
            k = sum(abs((z - got['top'] + got['L'] / 2) % got['L'] - got['L'] / 2) <= .1 for z in p['y'])
            bad += abs(k - r['on'])
            n += len(p['y'])
            on += k
        assert n > 60 and n > miss * 5, (n, miss)
        assert not bad, f'{w} 乗っている行の数が印と違う {bad}'
        s = a.js(SUM)
        assert s['lines'] > s['onBaseline'] > 0, s
        assert sum(r['lines'] for r in s['roles'].values()) == s['lines'], s
        text = a.js("()=>document.getElementById('at-sum').textContent")
        assert f"{s['lines']} lines" in text and f"{s['lines'] - s['onBaseline']} off" in text, text
        # 線を細かくしても、隠しても、数は変わらない（L だけが目標）
        for sel in ('#at-y [data-v="12"]', '#at-text', '#gd-cdiv [data-v="12"]', '#at-style [data-v=blue]'):
            click(a, sel)
            eq(a.js(SUM), s, f'{w} {sel} の後の数')
        # わざと 1B（L の1/4）だけずらした段落は、前の報告では「線の上」、Measure では「乗っていない」
        old = a.js("""()=>{const e=document.querySelector('.prose section>p'),u=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grid-step')),q=gridAudit(),f=x=>x.rows.filter(r=>r.el===e);const was=f(q).filter(q.on).length;e.style.position='relative';e.style.top=u+'px';const z=gridAudit(),r=f(z);const o=[was,r.length,r.filter(z.on).length,Math.max(...r.map(i=>Math.abs(i.unit))),r[0].dy/z.g.L];e.style.position=e.style.top='';return o}""")
        assert old[0] == old[1] and old[2] == 0 and old[3] < .1 and abs(abs(old[4]) - .25) < .01, old
        # 題が折り返しても、線の上端は動かない
        top = a.js("()=>{const h=document.querySelector('.hero h1'),t=h.innerHTML,x=atLayout().top;h.textContent='とても長い題名を入れて三行以上に折り返しても線の始まりは動かないことを確かめるための題名'.repeat(2);const y=atLayout().top;h.innerHTML=t;return [x,y]}")
        eq(top[0], top[1], '題の折り返し')
        a.settle(500)
        results[f'{app} {w}'] = dict(s, independentProbe=dict(lines=n, onBaseline=on, notCompared=miss))
        a.close()


# ---------- 手で動かした物は、直さずにそのまま見せる ----------
def moved(browser, app):
    a = start(browser, app, post=T.A)
    before = a.js(SUM)
    eq(a.js('s=>ArticleEditor.importState(s)', dict(format='swiss-blog/v1', placement=T.seed(a, [[P1, 5, 3]])))['applied'], 1)
    a.settle(600)
    tab(a)
    a.settle(400)
    after = a.js(SUM)
    eq(after['placedByHand'], 1)
    eq(after['lines'], before['lines'])
    text = a.js("()=>document.getElementById('at-placed').textContent")
    assert 'Placed by hand 1' in text and 'x +5px・y +3px' in text, text
    row = a.js("s=>{const e=document.querySelector(s),r=gridAudit().rows.find(r=>r.el===e);return [r.dx,r.dy]}", P1)
    eq([round(v, 1) for v in row], [5, 3], '実測のずれ')
    was = geo(a)
    for sel in ('#at-y [data-v="12"]', '#gd-cdiv [data-v="12"]', '#at-text', '#at-style [data-v=blue]', '#at-style [data-v=atlas]'):
        click(a, sel)
        same(was, geo(a), sel)
    eq(offset(a), [dict(x=5, y=3)], '保存した位置')
    # 選ぶと、目標・いまの位置・差・理由が出る
    a.js("s=>{setTool('select');pickEl(document.querySelector(s));setTab('grid')}", P1)
    a.settle(500)
    got = a.js("()=>Object.fromEntries([...document.querySelectorAll('#at-sel dt')].map(t=>[t.textContent,t.nextElementSibling.textContent]))")
    assert got['Y error'] == '+3px' and got['X error'] == '+5px' and 'Placed by hand' in got['Reason'] and got['Y target'].startswith('Baseline '), got
    a.close()


# ---------- 吸着：見えている線だけ。線の名前が出る ----------
def snap(browser, app):
    a = start(browser, app, post=T.A)
    only = lambda *on: (a.js("on=>{for(const k of ['mod','cg','rg','sub','ry','text'])if(ArticleEditor.state().pageGrid.at[k]!==on.includes(k))document.getElementById('at-'+k).click()}", list(on)), a.settle())

    def drag(dx, dy, sel=P1):
        """動かして、離す前の表示と、動いた後の位置を返す。終わったら戻す"""
        a.select(sel)
        scroll_to(a, sel)
        mouse(a, sel, dx, dy, up=False, at=(30, 12))
        tip = a.js("()=>document.querySelector('.pl-tip').textContent")
        a.page.mouse.up()
        a.settle(150)
        o = offset(a)[-1]
        a.js('()=>ArticleEditor.undo()')
        a.settle()
        eq(offset(a), [], '戻す')
        return tip, o

    at0 = a.js("s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),g=atLayout();return {x:r.left,y:firstBaseline(e),cw:g.cw,G:g.gap,L:g.L,left:g.left,top:g.top}}", P1)
    step = at0['cw'] + at0['G']
    near = step - 4                    # 次の Column の左端まであと 4px
    only()
    tip, o = drag(round(near), 37)
    eq(o, dict(x=round(near), y=37), '隠した線')
    assert '→' not in tip, tip
    only('mod')
    tip, o = drag(round(near), 37)
    assert abs(o['x'] - step) < .1 and re.search(r'→ .*Column \d+ start', tip), (o, step, tip)
    eq(o['y'], 37, '文字は Row の縁に吸着しない')
    only('text')
    tip, o = drag(round(near), round(at0['L']) + 3)
    eq(o['x'], round(near), 'Column を隠すと X は吸着しない')
    assert abs(o['y'] - at0['L']) < .1 and re.search(r'→ .*Baseline \d+', tip), (o, tip)
    # 細かい X：8px 未満で隠れている間は吸着しない。「出す」を選べば吸着する
    only('sub')
    click(a, '#gd-cdiv [data-v="12"]')
    fine = at0['cw'] / 12
    if fine < 8:
        tip, o = drag(round(fine * 2) + 1, 37)
        eq(o['x'], round(fine * 2) + 1, '隠れた X12')
        click(a, '#at-small')
        tip, o = drag(round(fine * 2) + 1, 37)
        assert abs(o['x'] / fine - round(o['x'] / fine)) < .02 and '/12' in tip, (o, tip)
        click(a, '#at-small')
    # 軸ごとの切り替え
    only('mod', 'text')
    click(a, '#at-sx')
    tip, o = drag(round(near), round(at0['L']) + 3)
    eq(o['x'], round(near), 'Snap X オフ')
    assert abs(o['y'] - at0['L']) < .1, o
    click(a, '#at-sx')
    # 後から線を変えても、置いた物は動かない
    a.select(P1)
    scroll_to(a, P1)
    mouse(a, P1, round(near), round(at0['L']) + 3, at=(30, 12))
    a.settle()
    o, was = offset(a), geo(a)
    for sel in ('#gd-cdiv [data-v="8"]', '#at-y [data-v="4"]', '#at-mod', '#at-style [data-v=blue]'):
        click(a, sel)
        same(was, geo(a), sel)
        eq(offset(a), o, sel)
    a.close()
    # 6 Columns は見本。線には吸着しない
    a = start(browser, app, 820, 1180, post=T.A)
    x = a.js("()=>{const b=atTargets(false).x.map(t=>t.v);document.getElementById('at-six').click();return [b,atTargets(false).x.map(t=>t.v),[...document.querySelectorAll('#pg [data-layer=preview-label]')].map(e=>e.textContent)]}")
    eq(x[0], x[1], '見本の線は吸着の対象に入らない')
    assert x[2] and all('PREVIEW 6 Columns' in t for t in x[2]), x[2]
    a.close()


# ---------- 保存・開き直し・JSON・戻す。前の版の保存 ----------
def saved(browser, app):
    a = start(browser, app, post=T.A)
    for s in ('#gd-cdiv [data-v="12"]', '#at-y [data-v="4"]', '#at-rg', '#at-sub'):
        click(a, s)
    a.js("()=>atSet({rows:6},'Row')")
    a.settle(200)
    want = a.js('()=>(p=>[p.cdiv,p.at])(ArticleEditor.state().pageGrid)')
    eq([want[0], want[1]['y'], want[1]['rows'], want[1]['rg'], want[1]['sub'], want[1]['style']], [12, 4, 6, True, False, 'atlas'])
    full = a.state()
    a.js('()=>ArticleEditor.undo()')
    a.settle()
    eq(a.js('()=>ArticleEditor.state().pageGrid.at.rows'), 8, '戻す')
    a.js('()=>ArticleEditor.redo()')
    a.settle()
    eq(a.js('()=>(p=>[p.cdiv,p.at])(ArticleEditor.state().pageGrid)'), want, 'やり直す')
    a.settle(500)
    a.load(None)
    a.still()
    eq(a.js('()=>(p=>[p.cdiv,p.at])(ArticleEditor.state().pageGrid)'), want, '開き直し')
    click(a, '#at-reset')
    eq(a.js('()=>(p=>[p.cdiv,p.at.y,p.at.style])(ArticleEditor.state().pageGrid)'), [4, 8, 'atlas'], 'Reset は線の種類を残す')
    a.open(T.A)   # JSON は同じ記事にだけ読み込める
    eq(a.js('s=>ArticleEditor.importState(s).errors', json.loads(json.dumps(full))), [])
    a.settle(400)
    eq(a.js('()=>(p=>[p.cdiv,p.at])(ArticleEditor.state().pageGrid)'), want, 'JSON の読み込み')
    # 前の版：at が無い・v が無い。X はそのまま、見た目は Atlas（あずま 2027-01-02）。壊れた値は既定に戻す
    old = json.loads(json.dumps(full))
    at = old['pageGrid'].pop('at')
    for k in (1, 2, 4, 8):
        old['pageGrid']['cdiv'] = k
        a.js('s=>ArticleEditor.importState(s)', old)
        a.settle()
        eq(a.js('()=>(p=>[p.cdiv,p.at.style,p.at.y,p.at.rows])(ArticleEditor.state().pageGrid)'), [k, 'atlas', 8, 8], f'前の版 X{k}')
    old['pageGrid'].update(cdiv=5, at=dict(at, style='zz', y=7, rows=999, gap=-1, mod='x'))
    a.js('s=>ArticleEditor.importState(s)', old)
    a.settle()
    eq(a.js('()=>(p=>[p.cdiv,p.at.style,p.at.y,p.at.rows,p.at.gap,p.at.mod])(ArticleEditor.state().pageGrid)'), [4, 'atlas', 8, 8, 1, True], '壊れた値')
    # Blue が既定だった頃の保存は Atlas に上げる。線を全部隠していた人には出さない。いまの版で選んだ Blue はそのまま
    read = '()=>(p=>[p.at.style,p.at.mod||p.at.sub||p.at.ry||p.at.text,document.querySelectorAll("#pg [data-layer]").length>0])(ArticleEditor.state().pageGrid)'
    for guide, mark, want in ((dict(base=True), {}, ['atlas', True, True]), (dict(base=False, cols=False, rows=False), {}, ['atlas', False, False]), (dict(base=True), dict(v=2), ['blue', True, False])):
        old['pageGrid'] = dict(full['pageGrid'], **guide, at=dict({k: v for k, v in full['pageGrid']['at'].items() if k != 'v'}, style='blue', **mark))
        a.js('s=>ArticleEditor.importState(s)', old)
        a.settle(400)
        eq(a.js(read), want, f'青の保存 {guide} {mark}')
    # 前の揃え方（v2）の保存：Measure の中のボタンで、全部の行の揃えに変わる。勝手には変えない
    old['pageGrid'] = dict(full['pageGrid'], v=2, unit='step', fit='first', bl=False, band=False, B=7)
    a.js('s=>ArticleEditor.importState(s)', old)
    a.settle(500)
    tab(a)
    few = a.js(SUM)['onBaseline']
    assert a.js("()=>!document.getElementById('gd-old').hidden&&!!document.getElementById('gd-old').closest('#at-meas')")
    click(a, '#gd-new')
    a.settle(600)
    assert a.js(SUM)['onBaseline'] > few and a.js("()=>document.getElementById('gd-old').hidden"), few
    a.close()


# ---------- 幅の境目・拡大・描き直しが止まる ----------
def widths(browser, app):
    a = start(browser, app)
    click(a, '#at-six')
    for w in (700, 701, 1100, 1101, 1440):
        a.page.set_viewport_size(dict(width=w, height=900))
        a.settle(700)
        a.f.wait_for_function("on=>!!document.querySelector('#pg [data-layer=preview]')===on", arg=700 < w <= 1100)   # 混んだ機械では描き直しが遅れる
        a.still()
        g = a.js("()=>{const g=atLayout(),c=pageColumns(),s=document.querySelector('#atlas-grid');return {n:g.n,cols:+getComputedStyle(document.documentElement).getPropertyValue('--cols'),over:document.documentElement.scrollWidth-document.documentElement.clientWidth,drawn:!!s,six:!!document.querySelector('#pg [data-layer=preview]'),w:innerWidth,cw:[g.cw,c.cw]}}")
        assert g['n'] == g['cols'] and g['drawn'] and g['over'] <= 0 and g['cw'][0] == g['cw'][1], (w, g)
        eq(g['six'], 700 < g['w'] <= 1100, f'{w} 6 Columns')
    # 手を止めたら、描き直しも止まる（BUG-010）
    a.settle(1500)
    n = a.js("()=>new Promise(r=>{let n=0;const o=new MutationObserver(m=>n+=m.length);o.observe(document.getElementById('pg'),{childList:true,subtree:true,attributes:true});setTimeout(()=>{o.disconnect();r(n)},1500)})")
    eq(n, 0, '描き直しが止まらない')
    a.close()
    a = start(browser, app, 720, 450, scale=2)   # 200% の拡大と同じ
    s = a.js(SUM)
    assert s['lines'] > 100, s
    a.close()


# ---------- 書き出しに、線も印も入らない ----------
def export(browser, app):
    a = start(browser, app, post=T.A, atlas=False)
    grab = """async id=>{let out;const C=URL.createObjectURL,K=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{out=b;return C.call(URL,b)};HTMLAnchorElement.prototype.click=()=>{};
      document.getElementById(id).click();for(let i=0;i<120&&!out;i++)await new Promise(r=>setTimeout(r,100));URL.createObjectURL=C;HTMLAnchorElement.prototype.click=K;return out?await out.text():''}"""
    one = {i: a.js(grab, i) for i in ('xresp', 'xfix')}
    tab(a)
    click(a, '#at-style [data-v=atlas]')
    click(a, '#gd-cdiv [data-v="12"]')
    clean = lambda s: re.sub(r'\d{4}-\d\d-\d\d[T ]\d\d:\d\d[:\d.Z]*', '', s)
    for i, was in one.items():
        now = a.js(grab, i)
        assert len(was) > 5000 and 'AtlasGrid' not in now and 'atlas-grid' not in now and 'data-layer' not in now, (i, len(was))
        x, y = clean(was), clean(now)
        at = next((k for k, (p, q) in enumerate(zip(x, y)) if p != q), None)
        assert x == y, f'{i} の書き出しが変わった（{len(x)} → {len(y)}）：…{x[max(0, (at or 0) - 80):(at or 0) + 120]!r} → …{y[max(0, (at or 0) - 80):(at or 0) + 120]!r}'
    a.close()


# ---------- 変更前と同じ位置・同じ CSS（GRID_BASE） ----------
def before(browser, app):
    if not BASE:
        print('SKIP before：GRID_BASE が無い')
        return
    root = T.ROOT
    for w, h in SIZES:
        for post in (None, T.A):
            got = []
            for r in (Path(BASE), root):
                T.ROOT = r
                try:
                    a = App(browser, app, w=w, h=h, post=post, guides=None)
                    a.still()
                    got.append((geo(a), a.js('()=>ArticleEditor.css()'), a.js("()=>document.getElementById('pg').innerHTML")))
                    a.close()
                finally:
                    T.ROOT = root
            same(got[0][0], got[1][0], f'{w} 変更前と位置')
            eq(got[0][1] == got[1][1], True, f'{w} 変更前と CSS')
            results.setdefault('before/after', {})[f"{app} {w} {'記事A' if post else '既定の記事'}"] = dict(boxes=len(got[0][0]), moved=0, css='same', guides='same' if got[0][2] == got[1][2] else 'changed')


# ---------- 列の数・モジュールの大きさ・ガター（あずま 2027-01-02） ----------
TRACK = "()=>{const c=pageColumns(),p=document.querySelector('.prose').getBoundingClientRect(),q=rowSize(),n=document.querySelectorAll('#pg [data-layer=module]').length;return {n:c.n,G:c.G,cw:c.cw,all:c.n*c.cw+(c.n-1)*c.G,left:c.left,prose:[p.left+scrollX,p.width],H:q.H,RG:q.RG,drawn:n,fields:['tr-n','tr-cw','tr-g','tr-h','tr-rg'].map(i=>+document.getElementById(i).value),over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"
# なぞる：欄の上で [dx,dy] を steps 回に分けて動かす。途中で欄に出た数を全部返す
DRAG = """async ([id,dx,dy,type,steps])=>{const e=document.getElementById(id),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,seen=[],ev=(t,X,Y)=>e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:type,isPrimary:true,button:t==='pointermove'?-1:0,buttons:t==='pointerup'?0:1,clientX:X,clientY:Y}));
  ev('pointerdown',x,y);for(let i=1;i<=steps;i++){ev('pointermove',x+dx*i/steps,y+dy*i/steps);seen.push(+e.value);await new Promise(k=>setTimeout(k,40))}ev('pointerup',x+dx,y+dy);return seen}"""


def near(a, b, tol, what):
    assert abs(a - b) <= tol, f'{what}: {a} と {b}'


def tracks(browser, app):
    a = start(browser, app, 1440, 900, post=T.A)
    tab(a)
    get = lambda: a.js(TRACK)
    first, was = geo(a), get()
    eq([was['n'], was['G'], round(was['all'])], [12, 28, 1200], '既定')
    eq(a.js("()=>document.getElementById('pg-tracks').textContent"), '', '既定では CSS を足さない')
    # A：幅を広げると、列の数とガターはそのままで、記事の幅が広がる。小数1桁まで
    field(a, 'tr-cw', 80.3)
    a.settle(500)
    t = get()
    eq([t['n'], t['G'], t['fields'][1]], [12, 28, 80.3])
    near(t['cw'], 80.3, .02, 'モジュールの幅')
    near(t['all'], 12 * 80.3 + 11 * 28, .2, '記事の幅')
    assert t['prose'][1] > was['prose'][1] + 30 and t['over'] <= 0, (was, t)
    # 列の数・ガターだけを変えると、記事の幅はそのまま
    for i, v in (('tr-n', 6), ('tr-g', 10.5), ('tr-g', 0), ('tr-g', 40.1)):
        field(a, i, v)
        a.settle(400)
        q = get()
        near(q['all'], t['all'], .2, f'{i}={v} で記事の幅が変わった')
        near(q['G'] if i == 'tr-g' else q['n'], v, .01, i)
        near(q['cw'], (q['all'] - (q['n'] - 1) * q['G']) / q['n'], .02, '列の幅')
    # 画面が上限
    field(a, 'tr-cw', 999)
    a.settle(400)
    t = get()
    assert t['over'] <= 0 and 1310 < t['all'] <= 1440 - 2 * 57.6 + .6, t
    # 消す・戻す
    click(a, '#tr-g-on')
    eq([get()['G'], a.js("()=>document.getElementById('tr-g-on').textContent")], [0, 'Off'])
    click(a, '#tr-g-on')
    near(get()['G'], 40.1, .01, '戻したガター')
    # 空・字・範囲の外
    now = get()['fields']
    for bad in ('', 'abc'):
        for i in ('tr-n', 'tr-cw', 'tr-g', 'tr-h', 'tr-rg'):
            field(a, i, bad)
    eq(get()['fields'], now, '空や字では変わらない')
    field(a, 'tr-n', 0)
    eq(get()['n'], 1)
    field(a, 'tr-n', 7.4)
    eq(get()['n'], 7, '整数')
    # なぞる：横は 0.5、指の上下は 0.1、列は整数、モジュールは 0.1
    field(a, 'tr-g', 20)
    def drag(i, dx, dy, kind, step, steps=12):
        seen = a.js(DRAG, [i, dx, dy, kind, steps])
        a.settle(250)
        assert len(set(seen)) > 2 and all(abs(v / step - round(v / step)) < 1e-6 for v in seen), (i, kind, seen)
        near(get()['fields'][['tr-n', 'tr-cw', 'tr-g', 'tr-h', 'tr-rg'].index(i)], seen[-1], .001, i + ' 離した後')
        return seen
    for i in ('tr-g', 'tr-rg'):
        for kind in ('mouse', 'touch'):
            s = drag(i, 40, 0, kind, .5)
            assert s[-1] > s[0], s
        s = drag(i, 0, -40, 'touch', .1)
        assert s[-1] > s[0] and any(abs(v * 2 - round(v * 2)) > .01 for v in s), ('0.1 刻みにならない', s)
        s = drag(i, 0, 40, 'touch', .1)
        assert s[-1] < s[0], s
    field(a, 'tr-n', 6)
    drag('tr-n', 130, 0, 'mouse', 1)
    field(a, 'tr-n', 6)
    drag('tr-cw', -40, 0, 'touch', .1)
    drag('tr-h', 0, -60, 'touch', .1)
    # 縦は線だけ。記事は動かない
    a.settle(600)
    a.still()
    base = geo(a)
    field(a, 'tr-h', 133.3)
    field(a, 'tr-rg', 7.7)
    click(a, '#tr-rg-on')
    a.settle(500)
    same(base, geo(a), '行の高さで記事が動いた')
    eq([get()['H'], get()['RG']], [133.3, 0])
    click(a, '#tr-fit')
    q = get()
    near(q['H'] % a.js('()=>atLayout().L'), 0, .01, '行送りに合わせる')
    # 戻す・やり直す・開き直し・JSON
    field(a, 'tr-n', 5)
    a.settle(500)
    want = a.js('()=>ArticleEditor.state().pageGrid.tr')
    a.js('()=>ArticleEditor.undo()')
    a.settle(500)
    assert get()['n'] != 5, '戻す'
    a.js('()=>ArticleEditor.redo()')
    a.settle(500)
    eq([get()['n'], a.js('()=>ArticleEditor.state().pageGrid.tr')], [5, want], 'やり直す')
    full, place = json.loads(json.dumps(a.state())), geo(a)
    a.settle(500)
    a.load(None)
    a.still()
    eq([get()['n'], a.js('()=>ArticleEditor.state().pageGrid.tr')], [5, want], '開き直し')
    a.open(T.A)
    # 幅ごとに別：スマホ・タブレットは既定のまま
    for w, n in ((390, 4), (820, 12), (1440, 5)):
        a.page.set_viewport_size(dict(width=w, height=900))
        a.settle(900)
        eq(get()['n'], n, f'{w} の列')
    # Reset で、最初と同じ位置に戻る
    tab(a)
    click(a, '#tr-reset')
    a.settle(700)
    a.still()
    same(first, geo(a), 'Reset')
    eq(a.js('()=>ArticleEditor.state().pageGrid.tr'), {})
    eq(a.js('s=>ArticleEditor.importState(s).errors', full), [])
    a.settle(700)
    a.still()
    same(place, geo(a), 'JSON の読み込み')
    full['pageGrid']['tr'] = dict(desktop=dict(n='x', G=-4, W=None, h=1e9), zz=dict(n=3), phone=7)
    a.js('s=>ArticleEditor.importState(s)', full)
    a.settle(500)
    eq([a.js('()=>ArticleEditor.state().pageGrid.tr'), get()['n']], [{}, 12], '壊れた値')
    eq(a.errors, [])
    a.close()


# ---------- どの列の数・ガターでも、はみ出さず、部品の端が列に乗る。書き出しも同じ ----------
# .sgcs-art-in は Studio の表紙の絵。枠の中で切り抜くので、既定でも画面より大きい
SPAN = """()=>{const c=pageColumns(),W=document.documentElement.clientWidth,bad=[],s=c.cw+c.G;
 for(const e of document.querySelectorAll('body>header.hero *,body>main.art *,body>section.related *,body>footer.foot *')){if(e.closest('.ui,svg,pre,.tbl,table,math,.sgcs-art-in')||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1))bad.push('はみ出し '+e.localName+'.'+e.className)}
 for(const q of ['.hero hgroup','.poster','.hmeta','.prose','.related h2','.related ul','.related li','.journal-cols>*'])for(const e of document.querySelectorAll(q)){const r=e.getBoundingClientRect();if(!r.width)continue;for(const v of [(r.left-c.left)/s,(r.right+c.G-c.left)/s])if(Math.abs(v-Math.round(v))*s>.6)bad.push('列の外 '+q+' '+v.toFixed(2))}
 const p=document.querySelector('.prose').getBoundingClientRect(),l=document.querySelector('.rail').getBoundingClientRect();if(l.right>p.left+1&&l.bottom>p.top+1)bad.push('目次と本文が重なる');
 if(document.documentElement.scrollWidth>W)bad.push('横に動く');return bad.slice(0,6)}"""
# 冒頭の図（.poster）は入れない：Studio の画面では隠して別の表紙を出し、書き出しには入る
BOX = "()=>['.hero hgroup','.hmeta','.rail','.prose','.related ul','.related li','.journal-cols>*'].flatMap(q=>[...document.querySelectorAll(q)].slice(0,4).map(e=>{const r=e.getBoundingClientRect();return [q,Math.round(r.left),Math.round(r.width)]}))"


def spans(browser, app):
    for w, h in ((1440, 900), (1000, 800), (820, 1180), (320, 700)):
        a = start(browser, app, w, h)
        for n, G, W in ((1, 28, None), (2, 0, None), (3, 60.5, None), (5, 0, None), (6, 12, None), (8, 28, 640), (16, 7.3, None), (24, 60.5, None)):
            a.js("([n,G,W])=>trackSet({n,G,W:W||undefined})", [n, G, W])
            a.settle(260)
            eq(a.js(SPAN), [], f'{w}px n={n} G={G} W={W}')
        if w in (1440, 820):   # 書き出した HTML を、同じ幅と、境目の反対側で開く
            a.js("()=>trackSet({n:5,G:9.5,W:700})")
            a.settle(700)
            html = a.js("""async()=>{let out;const C=URL.createObjectURL,K=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>{out=b;return C.call(URL,b)};HTMLAnchorElement.prototype.click=()=>{};
              document.getElementById('xresp').click();for(let i=0;i<120&&!out;i++)await new Promise(r=>setTimeout(r,100));URL.createObjectURL=C;HTMLAnchorElement.prototype.click=K;return await out.text()}""")
            want = a.js(BOX)
            g = browser.new_page(viewport=dict(width=w, height=h))
            g.route('**/*', lambda r: r.abort())
            g.set_content(html, wait_until='domcontentloaded')
            g.wait_for_timeout(900)
            eq(g.evaluate(BOX), want, f'{w}px の書き出し')
            g.set_viewport_size(dict(width=390, height=800))
            g.wait_for_timeout(500)
            eq(g.evaluate("()=>[getComputedStyle(document.querySelector('.g12')).gridTemplateColumns.split(' ').length,document.documentElement.scrollWidth]"), [4, 390], '書き出しのスマホ幅は既定のまま')
            g.close()
        eq(a.errors, [])
        a.close()


TESTS = dict(still=still, audit=audit, moved=moved, snap=snap, saved=saved, widths=widths, export=export, tracks=tracks, spans=spans, before=before)


def main():
    args, apps = sys.argv[1:], ['article-editor', 'editorial-studio']
    if '--app' in args:
        i = args.index('--app')
        apps = [args[i + 1]]
        del args[i:i + 2]
    bad = 0
    with sync_playwright() as p:
        browser = getattr(p, T.ENGINE).launch()
        for name in args or TESTS:
            for app in apps:
                try:
                    TESTS[name](browser, app)
                    print(f'PASS {name} {app}', flush=True)
                except Exception:
                    bad += 1
                    print(f'FAIL {name} {app}\n{traceback.format_exc()[-1800:]}', flush=True)
        browser.close()
    if OUT and results:
        Path(OUT).write_text(json.dumps(results, ensure_ascii=False, indent=1))
    print('失敗', bad)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
