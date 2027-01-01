#!/usr/bin/env python3
"""Design Gallery（spec/human/library/index.html）の試験（クラやん claude-code 2026-12-31・DC#022、claude-chat 2027-01-01・DC#023）。

  python scripts/test_gallery.py --static                                        対応表とページの中身だけ（ブラウザ不要）
  uv run --no-project --with playwright==1.62.0 python scripts/test_gallery.py [--out 記録.json]
環境変数：CHROME＝Chromium の場所。つまむ操作は CDP の指（再現）で、実機ではない。
"""
import copy
import json
import os
import re
import sys
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import build_gallery as gal  # noqa: E402
import build_library as lib  # noqa: E402

SRC = lib.Source()
ENTRIES = lib.load(SRC)
ENGINE = os.environ.get('BROWSER', 'chromium')
HUMAN = ROOT / lib.HUMAN
HOME = (HUMAN / 'index.html').as_uri()
KEY = 'design-gallery'
SIZES = [(390, 844), (820, 1180), (1180, 820), (1440, 900)]


# ---------- 静的
def text_of(page):
    """見本・設定・説明を除いた、画面の枠の文字と読み上げの名前"""
    body = re.sub(r'<!--.*?-->|<script.*?</script>|<style.*?</style>', '', page, flags=re.S)
    body = re.sub(r'<div class="stage gx-stage.*?</div>(?=</figure>|</div></div></article>)', '', body, flags=re.S)
    return ' '.join(re.findall(r'(?:aria-label|title|placeholder)="([^"]*)"', body)) + ' ' + re.sub(r'<[^>]+>', ' ', body)


def static():
    """対応表・ページの中身・数。わざと壊した対応表を、検査が見つけるかも"""
    bad = []
    raw, by = json.loads(SRC(gal.MAP)), {e['id']: e for e in ENTRIES}
    bad += [f'対応表：{m}' for m in gal.problems(raw, by, SRC)]

    def broken(what, change, word):
        g = copy.deepcopy(raw)
        change(g)
        if not any(word in m for m in gal.problems(g, by, SRC)):
            bad.append(f'壊した対応表を見逃す：{what}')
    fn = lambda g, i: next(f for f in g['functions'] if f['id'] == i)
    broken('台帳の1件が抜けた', lambda g: fn(g, 'meter')['styles'].clear(), 'element.meter')
    broken('同じ機能が2つ', lambda g: g['functions'].append(copy.deepcopy(fn(g, 'button'))), '重複')
    broken('知らない分類', lambda g: fn(g, 'button')['categories'].append('nope'), '知らない分類')
    broken('無い項目を指す', lambda g: fn(g, 'button')['styles']['neu'][0].update({'from': 'component.nope'}), 'component.nope')
    broken('見本の並びが変わった', lambda g: next(v for v in fn(g, 'button')['styles']['neu'] if v.get('has')).update(has='zzz'), '並びが変わった')
    broken('まだ無い物を、ある物にした', lambda g: [v.pop('missing') for v in fn(g, 'switch')['styles']['neu']], 'まだ無い')
    broken('ある物を、未実装にした', lambda g: [v.update(missing=True) for v in fn(g, 'meter')['styles']['swiss']], '未実装')

    page = (HUMAN / 'index.html').read_text(encoding='utf-8')
    g = gal.load(SRC, ENTRIES)
    ids = re.findall(r'\sid="([^"]+)"', page)
    bad += [f'ページの id が重複：{i}' for i, n in Counter(ids).items() if n > 1]
    for at in ('for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'popovertarget', 'list'):
        for v in re.findall(rf'\s{at}="([^"]+)"', page):
            bad += [f'{at} の先が無い：{x}' for x in v.split() if x not in ids]
    want = [f"{f['id']}/{s}/{v['id']}" for f in g['functions'] for s, vs in f['styles'].items() for v in vs]
    if sorted(re.findall(r'data-v="([^"]+)"', page)) != sorted(want):
        bad.append('ページの種類が、対応表と違う')
    if Counter(re.findall(r'data-fn="([^"]+)"', page)) != Counter(f['id'] for f in g['functions']):
        bad.append('機能1つにカード1枚、になっていない')
    gaps = [f"{f['id']}/{s}/{v['id']}" for f in g['functions'] for s, vs in f['styles'].items() for v in vs if v.get('missing')]
    if page.count('× Not implemented') != len(gaps):
        bad.append(f'未実装の枠が {page.count("× Not implemented")} 個。対応表は {len(gaps)} 個')
    # 画面の枠は英語。見本の中は日本語のまま
    if gal.JA.search(text_of(page)):
        bad.append(f'枠に日本語が残る：{gal.JA.search(text_of(page))[0]}')
    broken('英語の名前が無い', lambda g: fn(g, 'button').pop('en'), '英語の名前')
    broken('見出しの並びが違う', lambda g: g['groups'][0]['categories'].reverse(), '4つの見出し')
    broken('使う場面の印が無い', lambda g: next(v for v in fn(g, 'button')['styles']['neu'] if v.get('context'))['context'].update(mark='zzz'), '使う場面')
    names = Counter(m for m in re.findall(r'type="radio"[^>]*?\sname="([^"]+)"', page))
    bad += [f'ラジオの組が見本をまたぐ：{n}' for n in names if not re.match(r'(cat-)?[a-z0-9-]+-(neu|swiss|native|other)-', n)]
    # 人の画面に、技術の話を出さない（カードの枠・題・説明。見本そのものの中身は別）
    shell = re.sub(r'<div class="stage gx-stage.*?</div></figure>', '', page.split('<div class="gx gx-grid">')[1].split('<div class="gx-empty"')[0], flags=re.S)
    text = re.sub(r'<[^>]+>', ' ', shell)
    bad += [f'カードの枠に技術の話が出ている：{w}' for w in ('HTML をコピー', 'spec/', 'plugins/', 'class=', 'PASS', '検査', '確認済み', '使う場面', '台帳') if w in text]
    if re.search(r'(?:src|href)="https?://(?!fonts\.)', page):
        bad.append('書体のほかに、外から取ってくる物がある')
    for rel in gal.OLD:
        t = (HUMAN / rel).read_text(encoding='utf-8')
        if 'location.replace' not in t or '../index.html' not in t:
            bad.append(f'前のページ {rel} が、ギャラリーへ送らない')
    sizes = json.loads(SRC(gal.SIZES))['sizes']
    keys = {f"{f['id']}-{s}-{n}" for f in g['functions'] for s in f['styles'] for n in range(1, 5)} | {f"cat-{c['id']}-{n}" for c in g['categories'] for n in range(1, 5)} | {f"{f['id']}-{s}-5" for f in g['functions'] for s, vs in f['styles'].items() if any(v.get('context') for v in vs)}
    bad += [f'高さを測っていない：{k}（python scripts/library_heights.py --gallery）' for k in sorted(keys - sizes.keys())] + [f'もう無い物の高さが残っている：{k}' for k in sorted(sizes.keys() - keys)]
    to = gal.anchors(g, ENTRIES)
    bad += [f"{e['id']} の前のリンク #{lib.anchor(e)} の着く先が無い" for e in ENTRIES if lib.anchor(e) not in to and e['id'] not in {x['id'] for x in raw['no_exhibit']}]
    return bad


# ---------- ブラウザ
def engine(p):
    kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') and ENGINE == 'chromium' else {}
    return getattr(p, ENGINE).launch(**kw)


class Tab:
    def __init__(self, browser, size, state=None, dark=False, url=HOME, reduced='reduce', init=''):
        self.ctx = browser.new_context(viewport=dict(width=size[0], height=size[1]), color_scheme='dark' if dark else 'light', has_touch=size[0] < 1300, reduced_motion=reduced)
        self.ctx.set_default_timeout(8000)
        self.p, self.touch, self.bad, self.errors = self.ctx.new_page(), size[0] < 1300, [], []
        self.tag = f'{size[0]}{" 暗" if dark else ""}'
        self.p.on('pageerror', lambda e: self.errors.append(str(e)))
        self.p.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' and 'fonts.g' not in m.text + str(m.location) and 'favicon' not in str(m.location) else None)
        self.p.add_init_script("window.GalleryLog=[];" + init)
        # 設定は、一度開いてから書いて開き直す。初めの読み込みの最中（add_init_script）に書くと、Chromium が次の読み込みで全部を失くすことがある（7/30 回。仕込み無しは 0/50）
        self.go(url)
        if state is not None:
            self.p.evaluate("([k,v])=>{GalleryState.save=()=>{};localStorage.setItem('adjust-guide','1');localStorage.setItem(k,v)}", [KEY, json.dumps(state if 'version' in state else {'version': 1, **state})])
            self.go(url)
        elif not init:
            self.p.evaluate("()=>localStorage.setItem('adjust-guide','1')")

    def go(self, url):
        self.p.goto(url, wait_until='domcontentloaded', timeout=30000)
        self.ready()

    def ready(self):
        self.p.wait_for_function("()=>window.Gallery&&document.fonts.status==='loaded'", timeout=20000)
        self.p.wait_for_timeout(150)

    def js(self, code, *a):
        return self.p.evaluate(code, *a)

    def state(self):
        return self.js(f"()=>JSON.parse(localStorage.getItem('{KEY}'))")

    def ok(self, what, cond, seen=''):
        if not cond:
            self.bad.append(f'{self.tag} ▸ {what}' + (f'：{seen}' if seen != '' else ''))

    def press(self, css):
        x = self.p.locator(css).first
        x.tap() if self.touch else x.click()

    def star(self, key):
        """空の星は、指なら「Edit Favorites」、マウスなら乗せたときだけ出る"""
        x = self.p.locator(f'[data-fav="{key}"]')
        if self.touch:
            if not self.js("()=>document.querySelector('.gx-lib').hasAttribute('data-edit')"):
                self.press('.gx-edit')
            x.tap()
            self.press('.gx-edit')
        else:
            x.locator('xpath=..').hover()
            self.p.wait_for_timeout(30)
            x.click()

    def total(self):
        return int(self.js("()=>document.querySelector('[data-total]').textContent"))

    def close(self):
        self.bad += [f'{self.tag} ▸ JS のエラー：{e[:200]}' for e in self.errors]
        self.ctx.close()
        return self.bad


def run(fn, *a):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = engine(pw)
        try:
            return fn(b, *a)
        except Exception as e:
            if os.environ.get('TRACE'):
                raise
            return [f'{fn.__name__} {a} が途中で止まった：{type(e).__name__} {str(e)[:400]}']
        finally:
            b.close()


# 並び：横のはみ出し・重なり・段の線・行の線・読む順・切れ・押す大きさ
GRID = r"""()=>{const bad=[],r=e=>e.getBoundingClientRect(),de=document.documentElement,vis=e=>e.offsetParent!==null,B=parseFloat(getComputedStyle(document.querySelector('.gx-main')).getPropertyValue('--B'));
 if(de.scrollWidth>innerWidth)bad.push(`横に ${de.scrollWidth-innerWidth}px はみ出す`);
 const g=[...document.querySelectorAll('.gx')].find(vis);if(!g)return ['並びが無い'];
 const box=r(g),cs=getComputedStyle(g),tr=cs.gridTemplateColumns.split(' ').map(parseFloat),gap=parseFloat(cs.columnGap),left=tr.map((_,i)=>box.left+tr.slice(0,i).reduce((a,b)=>a+b+gap,0)),right=left.map((x,i)=>x+tr[i]);
 const near=(v,l)=>Math.min(...l.map(x=>Math.abs(x-v))),cards=[...g.querySelectorAll('.gx-card,.gx-tile')].filter(vis),rect=cards.map(r),name=e=>e.dataset.fn||'cat-'+e.dataset.cat;let last=null;
 cards.forEach((c,i)=>{const b=rect[i];
  if(near(b.left,left)>.6||near(b.right,right)>.6)bad.push(`${name(c)}：段の線に合わない`);
  const y=(b.top-box.top)/B;if(Math.abs(y-Math.round(y))*B>.6)bad.push(`${name(c)}：行の線から ${((y-Math.round(y))*B).toFixed(1)}px`);
  if(last&&(b.top<last.top-1||(Math.abs(b.top-last.top)<1&&b.left<last.left)))bad.push(`${name(c)}：読む順が前と逆`);last=b;
  for(let j=0;j<i;j++){const a=rect[j];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)bad.push(`${name(c)} と ${name(cards[j])} が重なる`)}
  const ex=[...c.querySelectorAll('.gx-ex')].find(vis),end=r(ex).bottom;if(end>b.bottom+1)bad.push(`${name(c)}：見本がカードから ${Math.round(end-b.bottom)}px 出る`);
  for(const s of ex.querySelectorAll('.gx-stage')){if(!vis(s))continue;const w=r(s);if(s.scrollWidth>s.clientWidth+1)bad.push(`${s.parentElement.dataset.v||name(c)}：横に ${s.scrollWidth-s.clientWidth}px はみ出す`);
   if(w.bottom>b.bottom-1)bad.push(`${s.parentElement.dataset.v||name(c)}：下が切れる`);if(w.height<8||!s.children.length)bad.push(`${name(c)}：見本が空`)}});
 /* 行の線に乗る文字：題・数・種類の名前 */
 let n=0;for(const e of g.querySelectorAll('.gx-h,.gx-head h3,.gx-head .gx-n,.gx-cap>span,.gx-none p')){if(!vis(e))continue;const s=document.createElement('span');s.style.cssText='all:initial;display:inline-block;width:0;height:0;vertical-align:baseline';e.prepend(s);const y=r(s).top-box.top;s.remove();
  const off=k=>{const v=(((y-B*.75)%k)+k)%k;return Math.min(v,k-v)};n++;if(off(B/4)>.7)bad.push(`「${e.textContent.trim().slice(0,10)}」の文字が線から ${off(B/4).toFixed(1)}px`)}
 if(!n)bad.push('文字が1つも測れない');
 for(const b of document.querySelectorAll('.gx-bar button,.gx-nav button,.gx-star,.gx-look button,.gx-clear')){if(!vis(b)||b.closest('[hidden]'))continue;const q=r(b);if(q.height<43.5||q.width<(b.closest('.gx-look,.gx-star,.gx-views')?35:43.5))bad.push(`押す所が小さい ${b.textContent.trim()||b.getAttribute('aria-label')} ${Math.round(q.width)}×${Math.round(q.height)}`)}
 for(const e of document.querySelectorAll('button,input,select,textarea,iframe'))if(!e.hidden&&!(e.textContent.trim()||e.getAttribute('aria-label')||e.title||e.labels?.length))bad.push(`名前の無い ${e.localName}`);
 const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);for(const i of new Set(ids.filter((x,i)=>ids.indexOf(x)!==i)))bad.push(`id の重複 ${i}`);
 return bad.slice(0,14)}"""


def layout(b, size, dark, view):
    """全部の見た目 × 全部の段 × 目次の置き方"""
    t = Tab(b, size, {}, dark)
    t.p.add_style_tag(content='.gx-stage *{hanging-punctuation:none!important}')  # WebKit は、行の終わりの句点を版面の外へ出す（土台の既定）。はみ出しに数えない
    navs = ['', 'side', 'tabs', 'float'] if size[0] > 900 else ['', 'tabs', 'float']
    for level in range(0, 6):
        for look in (('', 'neu', 'swiss', 'native') if view == 'all' and not dark else ('',)):
            for nav in (navs if view == 'sections' and level in (0, 1, 3, 5) and not dark else ('',)):
                t.js("s=>{GalleryState.set(s);Gallery.apply()}", dict(view=view, level=level, look=look, nav=nav))
                t.p.wait_for_timeout(40)
                for m in t.js(GRID):
                    t.bad.append(f'{t.tag} {view} {level}段 {look or "それぞれ"} {nav or "自動"} ▸ {m}')
    # 罫線は絵だけ：出しても、1つも動かない
    t.js("()=>{GalleryState.set({view:'sections',level:3,look:'',nav:''});Gallery.apply()}")
    at = "()=>[...document.querySelectorAll('.gx-card,.gx-v')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width,r.height].map(Math.round).join()}).join('|')"
    was = t.js(at)
    t.js("()=>{for(const f of document.querySelectorAll('.lib-panel [data-guide-key],.lib-panel [data-e-guide],.lib-panel input[type=checkbox]'))f.click()}")
    t.p.wait_for_timeout(250)
    t.ok('罫線を出すと並びが動く', was == t.js(at))
    return t.close()


COUNT = "()=>[...document.querySelectorAll('.gx-card')].filter(e=>e.offsetParent).length"


LOOK = """root=>{const P=['fontFamily','fontSize','fontWeight','letterSpacing','color','backgroundColor','borderRadius','boxShadow','borderTopWidth','borderBottomWidth','paddingTop','paddingLeft','textDecorationLine','opacity'],text=e=>e.textContent.replace(/\\s+/g,' ').trim(),out={};
 for(const e of document.querySelectorAll(root)){if(e.closest('svg,iframe'))continue;const id=(e.closest('[data-entry]')?.dataset.entry||'')+'|'+e.localName+'.'+[...e.classList].join('.')+'|'+text(e).slice(0,40)+'|'+(e.getAttribute('type')||'')+(e.disabled?'!':'')+(e.getAttribute('aria-pressed')||'');const c=getComputedStyle(e);(out[id]??=[]).push(P.map(k=>k+':'+c[k]).join(';'))}return out}"""


def same(b, size):
    """見本の見た目が、検査台（台帳の1件ずつのページ）と同じか。全部の CSS を1枚で読むので、部品どうしの漏れをここで見つける"""
    t = Tab(b, size)
    t.js("()=>{for(const x of document.querySelectorAll('.gx-ex'))x.hidden=false;for(const v of document.querySelectorAll('.gx-v'))v.hidden=false}")
    t.p.add_style_tag(content='*{transition:none!important;animation:none!important}')
    t.p.wait_for_timeout(200)
    real = {}
    here = t.js(LOOK, '.gx-card .gx-stage:not(.gx-window,.gx-demo,.gx-ctx) *')
    pages = sorted({lib.page_of(e) for e in ENTRIES if e.get('fixtures')})
    for page in pages:
        t.p.goto((ROOT / lib.BENCH / page).as_uri(), wait_until='domcontentloaded')
        t.p.wait_for_function("()=>document.documentElement.dataset.faceReady!==undefined&&document.fonts.status==='loaded'", timeout=20000)
        t.p.add_style_tag(content='*{transition:none!important;animation:none!important}')
        t.js("p=>{const d=document.documentElement;d.dataset.palette=p.id;d.style.setProperty('--band',p.primary);d.style.setProperty('--or',p.accent)}", next(c for c in json.loads(SRC(lib.SD + 'tokens.json'))['color']['palettes'] if c['id'] == gal.PALETTE[0]))
        t.p.wait_for_timeout(150)
        for k, v in t.js(LOOK, '[data-entry] .stage *').items():
            real.setdefault(k.split('|', 1)[1], set()).update(v)
    n = 0
    for k, v in here.items():
        k = k.split('|', 1)[1]
        if re.match(r'(summary|dt|dd)\.', k):  # 検査台は自分の行に合わせて上下の余白を変えている。ギャラリーは土台の既定のまま
            v, real[k] = [re.sub(r'padding(Top|Bottom):[^;]*', '', x) for x in v], {re.sub(r'padding(Top|Bottom):[^;]*', '', x) for x in real.get(k, ())}
        for look in v:
            if k in real:
                n += 1
                if look not in real[k]:
                    near = min((set(look.split(';')) - set(r.split(';')) for r in real[k]), key=len)
                    t.bad.append(f'{t.tag} ▸ 検査台と見た目が違う {k}：{sorted(near)[:4]}')
    t.ok('検査台と比べられた物が少ない', n > 200, n)
    return t.close()


def counts(b, size):
    """数・絞り込みの組み合わせ・解除・検索・未実装の枠"""
    raw = gal.load(SRC, ENTRIES)
    fns = raw['functions']
    t = Tab(b, size)
    t.ok('初めは、まとまり・標準・絞り込み無し', t.js("()=>[GalleryState.now.view,GalleryState.now.level,GalleryState.now.cat]") == ['sections', 3, ''])
    t.ok('機能の数が対応表と違う', t.total() == len(fns) == t.js(COUNT), t.total())
    side = t.js("()=>Object.fromEntries([...document.querySelectorAll('.gx-nav [data-jump]')].map(b=>[b.dataset.jump,+b.querySelector('[data-n]').textContent]))")
    t.ok('節の数を足しても全部にならない', sum(v for k, v in side.items() if k) == side[''] == len(fns), side)
    t.press('[data-set-view=categories]')
    tiles = t.js("()=>Object.fromEntries([...document.querySelectorAll('.gx-tile')].filter(e=>e.offsetParent).map(e=>[e.dataset.cat,+e.querySelector('[data-n]').textContent]))")
    t.ok('分類ごとの数が違う', tiles == dict(Counter(c for f in fns for c in f['categories'])), tiles)
    t.ok('分類の見本が無い', t.js("()=>[...document.querySelectorAll('.gx-tile .gx-stage')].every(e=>e.children.length)"))
    t.press('.gx-go[data-go=button]')
    want = sum('button' in f['categories'] for f in fns)
    t.ok('分類を押しても、その分類だけにならない', t.total() == want == t.js(COUNT), t.total())
    t.press('[data-set-view=all]')
    t.ok('並べ方を変えると、絞り込みが消える', t.state()['cat'] == 'button' and t.total() == want)
    # 組み合わせ：分類 × 見た目 × 集まり × プロジェクト × 星
    def pick(**s):
        t.js("s=>{GalleryState.set(s);Gallery.apply()}", s)
        return t.total()
    for f in (dict(cat='form', style='neu'), dict(cat='button', style='swiss'), dict(style='other', coll='experimental'), dict(cat='form', style='neu', proj='app-starter'), dict(coll='archive'), dict(proj='noe-shiftica')):
        full = dict(cat='', style='', coll='', proj='', fav='', q='') | f
        hit = [x for x in fns if (not full['cat'] or full['cat'] in x['categories']) and (not full['style'] or full['style'] in x['styles']) and full['coll'] in ('', x['collection']) and (not full['proj'] or full['proj'] in x['projects'])]
        t.ok(f'組み合わせ {f} の数', pick(**full) == len(hit) == t.js(COUNT), [t.total(), len(hit)])
    t.ok('絞り込みの数がボタンに出ない', t.js("()=>document.querySelector('[data-act=find]').dataset.count") == '1')
    t.js("()=>{GalleryState.set({coll:'',proj:'',style:'',cat:''});Gallery.apply()}")
    for word, fid in (('ぼたん', 'button'), ('ボタン', 'button'), ('BUTTON', 'button'), ('チェックボックス', 'checkbox'), ('入力 色', 'color-input'), ('モーダル', 'dialog'), ('スライダー', 'range'), ('目次', 'toc')):
        t.p.fill('[data-q]', word)
        t.p.wait_for_timeout(220)
        t.ok(f'「{word}」で {fid} が出ない', t.js(f"()=>document.querySelector('[data-fn={fid}]').offsetParent!==null"))
        t.ok(f'「{word}」で絞れていない', 0 < t.total() < len(fns), t.total())
    t.js("()=>{GalleryState.set({cat:'motion',style:'neu'});Gallery.apply()}")
    t.p.fill('[data-q]', 'zzzz')
    t.p.wait_for_timeout(220)
    t.ok('0件のときの案内が出ない', t.total() == 0 and t.p.locator('.gx-empty').is_visible())
    t.press('.gx-empty [data-act=clear]')
    t.p.wait_for_timeout(200)
    t.ok('0件から1回で全部に戻らない', t.total() == len(fns) and t.p.input_value('[data-q]') == '', t.total())
    # 未実装：初めは見える。隠すと、空のカードが消えて数え直す
    gap = "()=>[...document.querySelectorAll('.gx-none')].filter(e=>e.offsetParent).length"
    whole = [f['id'] for f in fns if f['missing']]
    t.ok('未実装の枠が見えない', t.js(gap) > 0 and t.p.locator('[data-fn=switch] .gx-none').is_visible())
    t.ok('ボタンの数え方（未実装も1つ）', t.js("()=>document.querySelector('[data-fn=button] [data-n]').textContent") == '5')
    pick(gaps='hide')
    t.ok('未実装を隠しても残る', t.js(gap) == 0)
    t.ok('隠したあとの機能の数', t.total() == len(fns) - len(whole), t.total())
    t.ok('隠したあとの種類の数', t.js("()=>document.querySelector('[data-fn=button] [data-n]').textContent") == '4')
    t.ok('並びのすき間・はみ出し', not t.js(GRID), t.js(GRID))
    return t.close()


def looks(b, size):
    """見た目：全体・1枚だけ・元に戻す。絞り込みとは別。無い見た目を名乗らない。画面と見本の色は別"""
    t = Tab(b, size)
    shown = "i=>document.querySelector(`[data-fn=${i}] .gx-ex:not([hidden])`).dataset.style"
    n = t.total()
    t.press('#view-open')
    t.p.wait_for_timeout(300)
    t.press('#vt-show')
    t.press('[data-gx=look] [value=swiss]')
    t.p.wait_for_timeout(200)
    t.ok('全体の見た目が当たらない', t.js(shown, 'button') == 'swiss' and t.total() == n)
    t.ok('無い見た目を、その名で出している', t.js(shown, 'toggle') == 'neu' and 'Neu' in t.js("()=>document.querySelector('[data-fn=toggle] [data-n]').textContent"))
    t.ok('1枚に、見た目が2つ見える', t.js("()=>[...document.querySelectorAll('.gx-card')].every(c=>c.querySelectorAll('.gx-ex:not([hidden])').length===1)"))
    t.press('#view-open')
    t.p.wait_for_timeout(200)
    t.ok('見た目を選ぶ列が、初めから開いている', t.js("()=>[...document.querySelectorAll('.gx-look')].every(e=>e.hidden)"))
    t.press('[data-fn=button] .gx-style')
    t.press('[data-fn=button] [data-look=neu]')
    t.ok('1枚だけの見た目が効かない', t.js(shown, 'button') == 'neu' and t.js(shown, 'text-field') == 'swiss')
    t.press('[data-fn=button] .gx-back')
    t.ok('全体の見た目に戻らない', t.js(shown, 'button') == 'swiss' and t.state()['over'] == {} and t.p.locator('[data-fn=button] .gx-back').is_disabled())
    t.js("()=>{GalleryState.set({look:'native'});Gallery.apply()}")
    t.p.wait_for_timeout(500)
    t.ok('ブラウザ標準が空', t.js("()=>[...document.querySelectorAll('.gx-ex[data-style=native]:not([hidden]) iframe')].filter(f=>f.offsetParent).every(f=>f.contentDocument?.body?.childElementCount)"))
    # 配色：選ばなければ画面と同じ。見本だけ変えても、明るさは画面と同じ
    pal = "()=>[document.documentElement.dataset.palette,document.documentElement.dataset.exPalette,document.documentElement.dataset.exTheme]"
    t.js("()=>{GalleryState.set({look:'',pal:'teal-fluoro'});Gallery.apply()}")
    c = t.js(pal)
    t.ok('見本の配色が効かない', c == ['riso-federal', 'teal-fluoro', 'light'], c)
    t.js("()=>{GalleryState.set({pal:''});LibraryView.set('palette','mono-bleu')}")
    t.p.wait_for_timeout(100)
    c = t.js(pal)
    t.ok('見本の配色が画面と同じにならない', c[0] == c[1] == 'mono-bleu', c)
    return t.close()


def panels(b, size):
    """絞り込みと調整は別のパネル。同じ設定を2か所に置かない。明るい・暗いは上のバー（あずま 2027-01-01）"""
    t = Tab(b, size)
    seen = "()=>['#find','#view'].map(q=>!document.querySelector(q).hidden)"
    t.press('[data-act=find]')
    t.p.wait_for_timeout(300)
    t.ok('絞り込みだけが開かない', t.js(seen) == [True, False], t.js(seen))
    t.ok('絞り込みのパネルを動かせない', t.js("()=>document.querySelector('#find').classList.contains('mp')"))
    t.ok('開いたことがボタンに出ない', t.p.get_attribute('[data-act=find]', 'aria-expanded') == 'true')
    t.press('#find [data-gx=style] [value=native]')
    n = t.total()
    t.ok('絞り込みが効かない', 0 < n < 71 and t.p.locator('[data-act=find]').get_attribute('data-count') == '1', n)
    if size[0] > 820:  # 広い画面では、両方を開いたまま使える
        t.press('#view-open')
        t.p.wait_for_timeout(300)
        t.ok('両方を開けない', t.js(seen) == [True, True], t.js(seen))
        r = t.js("()=>['#find','#view'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})")
        t.ok('2つのパネルが重なって開く', r[0][2] <= r[1][0] + 1 or r[1][2] <= r[0][0] + 1 or r[0][3] <= r[1][1] + 1 or r[1][3] <= r[0][1] + 1, r)
    else:
        t.js("()=>document.querySelector('#view-open').click()")
        t.p.wait_for_timeout(300)
        t.ok('狭い画面で、片方が閉じない', t.js(seen) == [False, True], t.js(seen))
    sets = t.js("()=>['#find','#view'].map(q=>[...document.querySelectorAll(q+' :is([data-gx],[data-gx-select],[data-view])')].map(e=>e.dataset.gx||e.dataset.gxSelect||e.dataset.view))")
    t.ok('同じ設定が2つのパネルにある', not set(sets[0]) & set(sets[1]) and set(sets[0]) == {'cat', 'style', 'coll', 'proj'}, sets)
    t.ok('明るい・暗いが、上のバーに1つだけ無い', t.js("()=>[document.querySelectorAll('#theme').length,!!document.querySelector('.gx-bar #theme'),document.querySelectorAll('[data-gx=theme],[data-gx=link]').length]") == [1, True, 0])
    t.js("()=>{document.querySelector('#view').hidden=true;document.querySelector('#find').hidden=false}")
    t.p.locator('#find [data-gx=style] [value=native]').focus()
    t.p.keyboard.press('Escape')
    t.ok('Esc で絞り込みが閉じない', t.js(seen) == [False, False] and t.js("()=>document.activeElement.dataset.act") == 'find', t.js(seen))
    r = t.js("()=>{const v=document.querySelector('.gx-views').getBoundingClientRect(),z=[...document.querySelectorAll('.gx-tools>.neu-btn')].map(e=>e.getBoundingClientRect());return [v.right,z[0].left,z.at(-1).right,innerWidth]}")
    t.ok('上のバーが重なる・はみ出す', r[0] <= r[1] and r[2] <= r[3], r)
    return t.close()


class Serve:
    """localhost で配る（Textastic と同じ開き方）。枠の中のページの明るさは、この開き方のときだけ合わせられる"""
    def __enter__(self):
        import functools
        import http.server
        import threading

        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a):
                pass
        self.s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        return f'http://127.0.0.1:{self.s.server_port}/{gal.HOME}'

    def __exit__(self, *a):
        self.s.shutdown()


def themes(b, size, dark):
    """明るい画面なら見本も全部明るい。暗い画面なら全部暗い。端末の設定と、画面で選んだ明るさが逆のときも（あずま 2027-01-01）"""
    lum = """()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),L=v=>{c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);const d=c.getImageData(0,0,1,1).data;return d[3]<128?null:(d[0]*.3+d[1]*.6+d[2]*.1)/255},bg=e=>L(getComputedStyle(e).backgroundColor);
      const all=[...document.querySelectorAll('.gx-ex')].map(e=>[e.closest('[data-fn],[data-cat]').dataset.fn||'cat',bg(e)]);
      const inner=[...document.querySelectorAll('.gx-native,.gx-embed')].filter(f=>f.contentDocument?.body?.childElementCount).map(f=>{const d=f.contentDocument;return [f.title||f.closest('[data-fn]')?.dataset.fn,f.className,getComputedStyle(d.documentElement).colorScheme,d.documentElement.dataset.theme||'',bg(d.body)??bg(d.documentElement)]});
      return {page:bg(document.body),all,inner}}"""
    with Serve() as url:
        t = Tab(b, size, {'view': 'all', 'theme': 'dark', 'link': ''}, dark=dark, url=url)  # 前の版で覚えた「見本の明るさ」は捨てる
        t.ok('前の設定が残る', t.js("()=>'theme' in GalleryState.now") is False)
        t.js("()=>{for(const w of document.querySelectorAll('.gx-window')){w.querySelector('iframe').loading='eager';Gallery.wake(w)}for(const e of document.querySelectorAll('.gx-ex,.gx-v'))e.hidden=false}")
        try:  # 20 枚近い実物のページの中身が来るまで待つ（外の字を取れない所では、読み終わりの合図はとても遅い）
            t.p.wait_for_function("()=>[...document.querySelectorAll('.gx-embed')].every(f=>f.contentDocument?.URL!=='about:blank'&&f.contentDocument?.body?.childElementCount)", timeout=40000)
        except Exception:
            t.ok('実物のページの中身が来ない', False, t.js("()=>[...document.querySelectorAll('.gx-embed')].filter(f=>!f.contentDocument?.body?.childElementCount).map(f=>f.title)"))
        t.p.wait_for_timeout(300)
        for press in (False, True):
            if press:
                t.js("()=>document.querySelector('#theme').click()")  # 実物のページを全部開いていて重いので、座標では押さない（押せることは panels が見る）
                t.p.wait_for_timeout(500)
            now = dark != press
            got = t.js(lum)
            side = lambda v: v is None or (v < .5) == now
            t.ok('画面の明るさが変わらない', side(got['page']), got['page'])
            wrong = sorted({n for n, v in got['all'] if v is None or not side(v)})
            t.ok(f'{"暗" if now else "明る"}い画面に、逆の明るさの見本がある', not wrong and len(got['all']) > 70, wrong[:8])
            inside = [x for x in got['inner'] if x[2] != ('dark' if now else 'light') or ('gx-embed' in x[1] and x[3] != x[2])]
            t.ok('枠の中の明るさの指定が画面と違う', not inside and len(got['inner']) > 30, [len(got['inner']), inside[:4]])
            fixed = sorted({x[0] for x in got['inner'] if not side(x[4])})
            if fixed:
                t.notes = getattr(t, 'notes', []) + [f'{"暗" if now else "明"}：{"・".join(fixed)}']
        t.go(url)  # 外の字を待つ「全部読み終わり」は待たない
        t.ready()
        t.ok('再読み込みで明るさが戻る', t.js("()=>[document.documentElement.dataset.theme,document.documentElement.dataset.exTheme]") == ['light' if dark else 'dark'] * 2)
        for x in getattr(t, 'notes', []):
            print(f'{t.tag} 片方の明るさしか持たない実物のページ {x}')
        return t.close()


def stars(b, size):
    """星：カードと種類は別。種類だけの星は、その種類が見える。再読み込み・JSON・壊れた設定・保存できない端末"""
    t = Tab(b, size)
    t.star('button/neu/primary')
    t.star('toc')
    s = t.state()
    t.ok('カードと種類の星が混ざる', s['favV'] == ['button/neu/primary'] and s['favC'] == ['toc'], [s['favV'], s['favC']])
    t.js("()=>{GalleryState.set({over:{button:'swiss'},level:1});Gallery.apply()}")
    t.press('[data-act=fav]')
    t.p.wait_for_timeout(150)
    t.ok('お気に入りだけにならない', t.total() == 2, t.total())
    t.ok('星を付けた種類が見えない', t.p.locator('[data-v="button/neu/primary"]').is_visible() and not t.p.locator('[data-v="button/neu/standard"]').is_visible())
    t.press('[data-fav="button/neu/primary"]')
    t.p.wait_for_timeout(150)
    t.ok('星を外しても残る', t.total() == 1 and t.state()['favV'] == [])
    t.press('[data-act=fav]')
    # 戻ってくる：並べ方・段・見ていた場所
    t.js("()=>{GalleryState.set({view:'all',level:2,over:{link:'swiss'},gaps:'hide',favV:['button/neu/primary']});Gallery.apply();document.querySelector('[data-fn=dialog]').scrollIntoView({block:'center'})}")
    t.p.wait_for_timeout(500)
    y = "()=>document.querySelector('[data-fn=dialog]').getBoundingClientRect().top"
    was, saved = t.js(y), t.state()
    t.p.reload(wait_until='domcontentloaded')
    t.ready()
    t.ok('再読み込みで見ていた場所がずれる', abs(t.js(y) - was) <= 2, [round(was), round(t.js(y))])
    t.ok('再読み込みで設定が変わる', {k: v for k, v in t.state().items() if k != 'at'} == {k: v for k, v in saved.items() if k != 'at'})
    # 入力した文字は残さない
    t.js("()=>{GalleryState.set({view:'sections',level:3,gaps:''});Gallery.apply()}")
    t.p.fill('[data-fn=text-field] .gx-ex:not([hidden]) input', 'ひみつ')
    t.p.wait_for_timeout(300)
    t.ok('入力した文字が端末に残る', 'ひみつ' not in t.js("()=>JSON.stringify({...localStorage})"))
    # JSON の書き出し→初期化→読み込み
    t.js("()=>{GalleryState.set({cat:'button',look:'swiss',pal:'teal-fluoro',favC:['toc','button'],level:4});Gallery.apply()}")
    t.p.wait_for_timeout(400)
    before = {k: v for k, v in t.state().items() if k != 'at'}
    t.press('#view-open')
    t.press('#view [role=tab]:last-of-type')
    with t.p.expect_download() as d:
        t.press('#view [data-do=save]')
    path = d.value.path()
    t.ok('書き出した JSON にギャラリーの設定が無い', KEY in Path(path).read_text(encoding='utf-8'))
    t.js(f"()=>localStorage.removeItem('{KEY}')")
    t.p.reload(wait_until='domcontentloaded')
    t.ready()
    t.ok('消したのに残る', t.js("()=>GalleryState.now.look") == '')
    t.p.locator('#view input[type=file]').set_input_files({'name': 'state.json', 'mimeType': 'application/json', 'buffer': Path(path).read_bytes()})
    t.p.wait_for_timeout(900)
    t.ready()
    after = {k: v for k, v in t.state().items() if k != 'at'}
    t.ok('JSON で戻らない', before == after, {k: [before[k], after.get(k)] for k in before if before[k] != after.get(k)})
    bad = t.close()
    # 古い名前・壊れた値
    t = Tab(b, size, dict(version=1, view='zz', level=99, cat='gone', style='gone', look='gone', over={'nope': 'neu', 'button': 'zz'}, favC=['gone', 'toc'], favV=['button/neu/gone', 'button/neu/primary'], at=dict(id='gone', f=1, y=1)))
    s = t.js("()=>GalleryState.now")
    t.ok('無くなった名前を捨てない', [s['view'], s['level'], s['cat'], s['style'], s['look'], s['over'], s['favC'], s['favV']] == ['sections', 3, '', '', '', {}, ['toc'], ['button/neu/primary']], s)
    t.ok('壊れた設定で空になる', t.total() > 60)
    bad += t.close()
    t = Tab(b, size)
    t.js(f"()=>{{GalleryState.save=()=>{{}};localStorage.setItem('{KEY}','{{こわれた')}}")
    t.go(HOME)
    t.ok('読めない設定で空になる', t.total() > 60)
    bad += t.close()
    t = Tab(b, size, init="for(const k of ['getItem','setItem','removeItem'])Storage.prototype[k]=()=>{throw new Error('no')}")
    t.press('[data-act=in]')
    t.ok('保存できない端末で動かない', t.total() > 60 and t.js("()=>GalleryState.now.level") == 4)
    t.ok('保存できないことを言わない', 'cannot be kept' in t.p.inner_text('[data-status]'))
    t.errors = [e for e in t.errors if e != 'no']
    return bad + t.close()


def links(b, size):
    """前からのリンク：台帳の全部の節と、前の16ページ"""
    t = Tab(b, size)
    to = gal.anchors(gal.load(SRC, ENTRIES), ENTRIES)
    for e in ENTRIES:
        a = lib.anchor(e)
        if a not in to:
            continue
        t.js("a=>{GalleryState.set({cat:'motion',q:'',view:'categories'});Gallery.apply();history.replaceState(null,'','#'+a);Gallery.open()}", a)
        got = t.js("i=>{const e=document.querySelector(`[data-fn=${i}]`),r=e.getBoundingClientRect(),end=document.documentElement.scrollHeight-innerHeight;return [e.offsetParent!==null,Math.round(r.top),scrollY>=end-2]}", to[a][0])
        t.ok(f'#{a} が {to[a][0]} に着かない', got[0] and (0 <= got[1] <= 200 or got[2] and got[1] < size[1]), got)
    base = HUMAN.as_uri()
    for rel, h, sel in (('components/actions.html', '#component-button', '[data-fn=button]'), ('elements/forms.html', '#element-checkbox', '[data-fn=checkbox]'), ('components/overlay.html', '', '#sec-overlay'), ('foundations/index.html', '#foundation-elevation', '[data-fn=shadow]'), ('compositions/index.html', '', '#sec-section')):
        t.p.goto(f'{base}/{rel}{h}', wait_until='commit')
        t.p.wait_for_url('**/library/index.html*')
        t.ready()
        y = t.js("q=>Math.round(document.querySelector(q).getBoundingClientRect().top)", sel)
        t.ok(f'{rel}{h} が見本に着かない', 0 <= y <= 260, y)
    return t.close()


def works(b, size):
    """見本が、その場で動く。カードを押しても別の画面へ行かない。キーボードだけでも使える"""
    t = Tab(b, size)
    x = '[data-v="toggle/neu/text"] .gx-stage button'
    was = t.p.get_attribute(x, 'aria-pressed')
    t.press(x)
    t.ok('切り替えボタンが動かない', t.p.get_attribute(x, 'aria-pressed') != was)
    t.ok('ほかの見本まで変わる', t.p.get_attribute('[data-v="toggle/neu/icon"] .gx-stage button', 'aria-pressed') == 'true')
    t.press('[data-v="checkbox/swiss/standard"] input >> nth=1')
    t.press('[data-v="radio/swiss/standard"] input >> nth=1')
    t.ok('1つだけ選ぶ、が動かない', t.js("()=>document.querySelectorAll('[data-v=\"radio/swiss/standard\"] input:checked').length") == 1)
    t.press('[data-v="dialog/neu/standard"] .gx-stage button')
    t.p.wait_for_timeout(250)
    t.ok('ダイアログが開かない', t.js("()=>!!document.querySelector('dialog[open]')"))
    t.p.keyboard.press('Escape')
    t.p.wait_for_timeout(250)
    t.ok('ダイアログが閉じない', not t.js("()=>!!document.querySelector('dialog[open]')"))
    here = t.p.url
    for q in ('[data-v="button/neu/primary"] .gx-stage button', '[data-v="link/neu/standard"] a', '[data-v="toc/swiss/standard"] a', '[data-fn=button] h3'):
        t.press(q)
    t.ok('見本を押すと、ほかへ移る', t.p.url == here, t.p.url)
    # 実物のページ：押すまでは指を取らない。押すと使える
    w = '[data-v="page-app/neu/standard"]'
    t.p.locator(w).scroll_into_view_if_needed()
    t.p.wait_for_timeout(600)
    t.press(w + ' .gx-shield')
    t.ok('実物のページが使えない', t.js("q=>getComputedStyle(document.querySelector(q)).display", w + ' .gx-shield') == 'none')
    t.press('.gx-shut')
    # キーボード：+ −、並べ方、見本。フォーカスは失わない・見える
    t.js("()=>{scrollTo(0,0);document.activeElement.blur()}")
    t.p.keyboard.press('+')
    t.ok('＋キーで大きくならない', t.js("()=>GalleryState.now.level") == 4)
    t.p.keyboard.press('-')
    t.p.keyboard.press('-')
    t.ok('−キーで小さくならない', t.js("()=>GalleryState.now.level") == 2)
    t.p.keyboard.press('+')
    t.p.focus('[data-v="text-field/neu/standard"] input')
    t.p.keyboard.type('+-')
    t.ok('入力中の ＋− を取ってしまう', t.js("()=>GalleryState.now.level") == 3)
    t.p.focus('[data-v="toggle/neu/text"] .gx-stage button')
    t.p.keyboard.press('Tab')
    ring = t.js("()=>{const e=document.activeElement,c=getComputedStyle(e);return [e.closest('[data-v]')?.dataset.v,c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0||c.boxShadow!=='none']}")
    t.ok('キーのフォーカスが見えない', ring[0] and ring[1], ring)
    t.p.focus('[data-v="toggle/neu/icon"] .gx-stage button')
    t.p.keyboard.press('-')
    t.p.keyboard.press('-')
    t.ok('段を変えるとフォーカスが消える', t.js("()=>document.activeElement!==document.body"))
    # 指で何度押しても、枠の線が出ない
    if t.touch:
        t.js("()=>{GalleryState.set({level:3});Gallery.apply()}")
        t.press('.gx-edit')
        for _ in range(3):
            t.press('[data-fav="button"]')
        t.ok('指で押すと枠が出る', t.js("()=>{const c=getComputedStyle(document.querySelector('[data-fav=button]'));return c.outlineStyle==='none'||parseFloat(c.outlineWidth)===0}"))
    # 上のバーは、どこまで送っても残る
    for f in (.3, .7, 1):
        t.js("f=>scrollTo(0,document.documentElement.scrollHeight*f)", f)
        t.p.wait_for_timeout(120)
        t.ok('上のバーが消える', t.js("()=>Math.abs(document.querySelector('.gx-bar').getBoundingClientRect().top)<1&&!!document.elementFromPoint(innerWidth-60,30)?.closest('.gx-bar')"))
    t.js("()=>scrollTo(0,0)")
    # 目次
    if t.js("()=>document.documentElement.dataset.nav") == 'float':
        t.press('.gx-navbtn')
    t.press('.gx-nav [data-jump=overlay]')
    t.p.wait_for_timeout(200)
    y = t.js("()=>document.querySelector('#sec-overlay').getBoundingClientRect().top")
    t.ok('目次で節へ着かない', 0 <= y <= 200, round(y))
    return t.close()


FULL = """q=>{const w=document.querySelector(q),f=w.querySelector('iframe'),x=w.querySelector('.gx-shut'),r=w.getBoundingClientRect(),i=f.getBoundingClientRect(),b=x.getBoundingClientRect(),hit=(a,c)=>document.elementFromPoint(a,c);
 return {fill:[r.left,r.top,r.right-innerWidth,r.bottom-innerHeight].every(v=>Math.abs(v)<1),frame:i.width>=innerWidth-1&&i.height>innerHeight*.75,corner:innerWidth-b.right<=24&&b.top<=24,size:Math.min(b.width,b.height)>=44,press:x.contains(hit(b.left+b.width/2,b.top+b.height/2)),
  use:hit(innerWidth/2,innerHeight/2)===f&&hit(12,innerHeight-12)===f,clear:b.bottom<=i.top+.5,focus:document.activeElement===x,behind:!!document.querySelector('.gx-bar').closest('[inert]')}}"""


def full(b, size):
    """実物のページ（Interact）：全部が画面いっぱいに開き、右上の × か Esc で元の場所へ戻る。中のページは読み直さない"""
    bad = []
    for reduced in ('reduce', 'no-preference'):
        t = Tab(b, size, reduced=reduced)
        t.ctx.set_default_timeout(60000)  # 凹凸の作り方のページは、画面を描くだけで10秒かかる端末がある
        shown = lambda on: t.p.wait_for_function("on=>'full' in document.documentElement.dataset===on&&![...document.querySelectorAll('.gx-window')].some(w=>w.getAnimations().length)", arg=on)
        where = "q=>[Math.round(document.querySelector(q).getBoundingClientRect().top),Math.round(scrollY)]"
        keys = t.js("()=>[...document.querySelectorAll('.gx-card .gx-window')].filter(w=>w.offsetParent).map(w=>w.closest('[data-v]').dataset.v)")
        t.ok('実物のページが少ない', len(keys) > 10, len(keys))
        for n, k in enumerate(keys if reduced == 'reduce' else keys[:2]):
            w = f'[data-v="{k}"] .gx-window'
            t.js("q=>document.querySelector(q+' .gx-shield').scrollIntoView({block:'center'})", w)
            t.p.wait_for_timeout(120)
            was = t.js(where, w)
            t.press(w + ' .gx-shield')
            shown(True)
            see = t.js(FULL, w)
            t.ok(f'{k}：全画面になっていない', all(see.values()), see)
            if n % 2:
                t.p.keyboard.press('Escape')
            else:
                t.press('.gx-shut')
            shown(False)
            now = t.js(where, w)
            t.ok(f'{k}：閉じると、元の場所に戻らない', all(abs(x - y) <= 1 for x, y in zip(was, now)), [was, now])
            left = t.js("q=>[document.querySelectorAll('[data-full],.gx-fullbar,[aria-modal]').length,!!document.querySelector('.gx-bar').closest('[inert]'),document.activeElement===document.querySelector(q+' .gx-shield')]", w)
            t.ok(f'{k}：閉じたあとに、残り物がある', left == [0, False, True], left)
        # 中を触れる。閉じて開き直しても、中のページは読み直さない
        w = '[data-v="forms-abstract/other/favorites"] .gx-window'
        t.js("q=>document.querySelector(q+' .gx-shield').scrollIntoView({block:'center'})", w)
        inner = t.p.locator(w + ' iframe').element_handle().content_frame()
        inner.wait_for_load_state()
        t.press(w + ' .gx-shield')
        shown(True)
        x = inner.locator('button', has_text='swiss').first
        was = x.evaluate("e=>getComputedStyle(e).backgroundColor")
        x.tap() if t.touch else x.click()
        t.ok('中のページのボタンが効かない', x.evaluate("e=>{window.kept=1;return getComputedStyle(e).backgroundColor}") != was)
        t.p.keyboard.press('Escape')
        t.p.wait_for_timeout(400)
        t.ok('中を触っている間の Esc で閉じる', t.js("()=>'full' in document.documentElement.dataset"))
        t.press('.gx-shut')
        shown(False)
        t.press(w + ' .gx-shield')
        shown(True)
        t.ok('開き直すと、中のページが読み直される', inner.evaluate("()=>window.kept") == 1)
        # 開いたまま向きを変えて閉じても、カードは見える。後ろの段は変わらない
        level = t.js("()=>GalleryState.now.level")
        t.p.set_viewport_size(dict(width=size[1], height=size[0]))
        t.p.wait_for_timeout(250)
        t.p.focus('.gx-shut')
        t.p.keyboard.press('-')
        t.press('.gx-shut')
        shown(False)
        seen = t.js("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.bottom>0&&r.top<innerHeight,GalleryState.now.level]}", w)
        t.ok('向きを変えて閉じると、カードが見えないか、段が変わる', seen == [True, level], seen)
        bad += t.close()
    return bad


# ---------- DC#023：英語・0段・見た目の選択・星・使う場面
INK = r"""()=>{const J=/[\u3040-\u30ff\u4e00-\u9fff]/,out=new Set(),w=document.createTreeWalker(document.body,5);let n;
 while(n=w.nextNode()){const e=n.nodeType===3?n.parentElement:n;if(e.closest('.gx-stage,.gx-scope,script,style,textarea'))continue;
  if(n.nodeType===3){if(J.test(n.data))out.add(n.data.trim())}else for(const a of ['aria-label','title','placeholder'])if(J.test(n.getAttribute(a)||''))out.add('@'+n.getAttribute(a))}return [...out]}"""


def english(b, size):
    """画面の枠は、後から出る物も全部英語。見本と、見本から出る一覧は日本語のまま。英語の名前が切れない"""
    t = Tab(b, size)
    t.js("()=>localStorage.removeItem('adjust-guide')")
    t.go(HOME)
    t.press('#view-open')
    t.p.wait_for_timeout(700)
    t.ok('案内に日本語が残る', not t.js(INK), t.js(INK))
    t.js("()=>{document.querySelector('.ag-ok')?.click();localStorage.setItem('adjust-guide','1')}")
    for i in t.js("()=>[...document.querySelectorAll('#view [role=tab]')].map(e=>e.id)"):
        t.js("i=>document.getElementById(i).click()", i)
        t.p.wait_for_timeout(60)
        t.ok(f'{i} に日本語が残る', not t.js(INK), t.js(INK))
    t.js("()=>{for(const q of ['copy','paste','save'])document.querySelector(`#vp-state [data-do=${q}]`)?.click()}")
    t.p.wait_for_timeout(500)
    t.ok('保存の返事に日本語が残る', not t.js(INK), t.js(INK))
    t.go(HOME)
    t.js("()=>{for(const b of document.querySelectorAll('#view .mp-name,#view [data-icon=expand]'))b.click()}")
    t.p.wait_for_timeout(200)
    t.ok('パネルを動かす案内に日本語が残る', not t.js(INK), t.js(INK))
    t.go(HOME)
    t.press('[data-act=find]')
    t.p.wait_for_timeout(300)
    t.press('#gx-cat-pick')
    for word in ('', 'ボタン', 'zzzz'):
        t.p.fill('.pk-pop input', word)
        t.p.wait_for_timeout(80)
        t.ok(f'分類の一覧「{word}」に日本語が残る', not t.js(INK), t.js(INK))
        t.ok('日本語で分類を探せない', word != 'ボタン' or t.js("()=>[...document.querySelectorAll('.pk-pop [role=option]')].filter(e=>!e.hidden).map(e=>e.textContent)") == ['Button'])
    t.p.keyboard.press('Escape')
    t.js("()=>{document.querySelector('#find').hidden=true}")
    t.js("()=>document.querySelector('[data-v=\"picker/neu/list\"] .pk-btn').scrollIntoView({block:'center'})")
    t.press('[data-v="picker/neu/list"] .pk-btn')
    t.p.wait_for_timeout(150)
    t.ok('見本から出る一覧まで英語になる', '書体' in t.js("()=>document.querySelector('.pk-pop').getAttribute('aria-label')") and t.js("()=>document.querySelector('.pk-pop').lang") == 'ja')
    t.p.keyboard.press('Escape')
    t.ok('言語の区切りが無い', t.js("()=>document.documentElement.lang==='en'&&[...document.querySelectorAll('.gx-v:not(.gx-none)>.gx-stage,.gx-tile .gx-stage')].every(e=>e.lang==='ja')&&[...document.querySelectorAll('.gx-shield')].every(e=>e.lang==='en')"))
    t.ok('見本の日本語が無くなった', '章の見出し' in t.js("()=>document.querySelector('[data-v=\"headings/swiss/h2\"] .gx-stage').textContent"))
    for level in (0, 1, 2, 3):
        t.js("l=>{GalleryState.set({level:l});Gallery.apply()}", level)
        cut = t.js("()=>[...document.querySelectorAll('.gx-head h3,.gx-go,.gx-cap>span,.gx-none p,.gx-status p>span')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")
        t.ok(f'{level}段で英語の名前が切れる', not cut, cut)
    for w, out in (('radio', 'radio'), ('1つだけ選ぶ', 'radio'), ('hero', 'hero'), ('題の帯', 'hero'), ('tooltip', 'tooltip'), ('吹き出し', 'tooltip'), ('スイッチ', 'switch'), ('code block', 'code-block'), ('操作の絵', 'icon')):
        t.p.fill('[data-q]', w)
        t.p.wait_for_timeout(200)
        t.ok(f'「{w}」で {out} が出ない', t.js("i=>document.querySelector(`[data-fn=${i}]`).offsetParent!==null", out))
    return t.close()


def groups(b, size):
    """4つの見出しは読むだけ。分類は1回で押せる。2つの分類に入る物も、両方から届いて、合計では1つ"""
    t = Tab(b, size)
    heads = t.js("()=>[...document.querySelectorAll('.gx-nh')].map(e=>[e.textContent,!!e.closest('button'),e.parentElement.querySelectorAll('[data-jump]').length])")
    t.ok('見出しが違う', heads == [['Visual', False, 4], ['Interface', False, 6], ['Composition', False, 5]], heads)
    t.ok('Motion が押せない・名前が重なる', t.js("()=>[...document.querySelectorAll('.gx-nav *')].filter(e=>!e.children.length&&e.textContent==='Motion').length") == 1)
    for cat, fid in (('form', 'switch'), ('button', 'switch'), ('button', 'icon-button'), ('icon', 'icon-button')):
        t.js("c=>{GalleryState.set({view:'all',cat:c,level:3});Gallery.apply()}", cat)
        t.ok(f'{cat} に {fid} が無い', t.js("i=>document.querySelector(`[data-fn=${i}]`).offsetParent!==null", fid))
    t.js("()=>{GalleryState.set({cat:''});Gallery.apply()}")
    t.ok('2つの分類に入る物を2回数える', t.total() == len(gal.load(SRC, ENTRIES)['functions']))
    t.js("()=>{GalleryState.set({q:'toggle button'});Gallery.apply()}")
    say = t.p.inner_text('[data-status]')
    t.ok('1つのときの書き方が違う', '1 of 71 Components' in say and '“toggle button”' in say, say)
    t.js("()=>{GalleryState.set({q:'',cat:'icon',view:'sections'});Gallery.apply()}")
    return t.close()


def zoom(b, size):
    """0段と1段の行き来。並べ方・分類・絞り込みを失わない。見ていたカードへ戻る。ほかの分類へ寄ると、その分類が開く"""
    t = Tab(b, size)
    now = lambda: t.js("()=>{const s=GalleryState.now;return [s.level,s.view,s.cat,s.style]}")
    y = lambda i: t.js("i=>{const e=document.querySelector(`[data-fn=${i}]`);return e.offsetParent?Math.round(e.getBoundingClientRect().top):null}", i)
    see = "c=>{const e=document.querySelector(`.gx-tile[data-cat=${c}]`);if(!e.offsetParent)return false;const r=e.getBoundingClientRect();return r.bottom>70&&r.top<innerHeight}"
    for view, cat, style in (('sections', '', ''), ('all', '', 'neu'), ('sections', 'form', ''), ('categories', 'form', 'swiss')):
        t.js("s=>{GalleryState.set({...s,level:1});Gallery.apply();document.querySelector('[data-fn=range]').scrollIntoView({block:'center'})}", dict(view=view, cat=cat, style=style))
        t.p.wait_for_timeout(60)
        n, was, mid = t.total(), y('range'), t.js("()=>{Gallery.level(0);return GalleryState.now.back.cat}")
        t.ok(f'{view}/{cat}/{style}：0段で分類の一覧にならない', now() == [0, view, cat, style] and t.p.locator('.gx-tiles').is_visible() and not t.p.locator('.gx-grid').is_visible(), now())
        t.ok(f'{view}/{cat}/{style}：元の分類が見えない', t.js(see, mid), mid)
        t.ok(f'{view}/{cat}/{style}：0段で分類の絞り込みが残る', 'Form' not in t.p.inner_text('[data-terms]') and t.total() >= n)
        t.press('[data-act=in]')
        t.p.wait_for_timeout(60)
        edge = t.js("()=>scrollY<=1||scrollY>=document.documentElement.scrollHeight-innerHeight-1")
        t.ok(f'{view}/{cat}/{style}：戻ると元と違う', now() == [1, view, cat, style] and t.total() == n and (edge or abs(y('range') - was) <= 2), [now(), was, y('range')])
    # ほかの分類を押す・寄る：その分類が開き、引くと同じ絵へ戻る
    t.js("()=>{GalleryState.set({view:'sections',cat:'',style:'neu',level:1});Gallery.apply();scrollTo(0,0);Gallery.level(0)}")
    t.press('.gx-go[data-go=overlay]')
    t.ok('分類を押しても開かない', now() == [1, 'sections', 'overlay', 'neu'] and y('dialog') is not None, now())
    t.press('[data-act=out]')
    t.ok('引いても同じ分類へ戻らない', now()[0] == 0 and t.js(see, 'overlay'), now())
    t.press('[data-act=in]')
    t.ok('もう一度寄ると、分類が変わる', now() == [1, 'sections', 'overlay', 'neu'], now())
    # 元いた分類の題を押す・Enter：選んだことになるので、その分類が開く。＋は元の並びへ戻る（Gやんの指摘 2027-01-01）
    fns = gal.load(SRC, ENTRIES)['functions']
    for view in ('sections', 'all'):
        for style in ('', 'neu'):
            for act in ('tap', 'enter', 'plus'):
                t.js("s=>{GalleryState.set({...s,cat:'',level:1});Gallery.apply();document.querySelector('[data-fn=range]').scrollIntoView({block:'center'});Gallery.level(0)}", dict(view=view, style=style))
                t.p.wait_for_timeout(50)
                k = t.js("()=>GalleryState.now.back.cat")
                if act == 'enter':
                    t.p.focus(f'.gx-go[data-go={k}]')
                    t.p.keyboard.press('Enter')
                else:
                    t.press(f'.gx-go[data-go={k}]' if act == 'tap' else '[data-act=in]')
                cat = '' if act == 'plus' else k
                n = sum((not cat or cat in f['categories']) and (not style or style in f['styles']) for f in fns)
                t.ok(f'{view}/{style}：元の分類 {k} で {act}', now() == [1, view, cat, style] and t.total() == n, [now(), t.total(), n])
                t.js("()=>Gallery.level(0)")
                t.ok(f'{view}/{style}：{act} のあと引くと、同じ分類へ戻らない', now()[0] == 0 and t.js(see, k), now())
    # キーボード：フォーカスを失わない
    t.js("()=>{GalleryState.set({view:'sections',cat:'',style:'',level:1});Gallery.apply()}")
    t.p.focus('[data-v="button/neu/standard"] .gx-stage button')
    t.p.keyboard.press('-')
    t.ok('0段でフォーカスが分類へ移らない', now()[0] == 0 and t.js("()=>document.activeElement.dataset.go") == 'button', t.js("()=>document.activeElement.outerHTML.slice(0,80)"))
    t.p.keyboard.press('+')
    t.ok('1段でフォーカスがカードへ戻らない', now() == [1, 'sections', '', ''] and t.js("()=>!!document.activeElement.closest('.gx-card')"), now())
    # 目次・並べ方・分類の欄・前からのリンクは、0段でも使える
    for act, want in (("()=>document.querySelector('.gx-nav [data-jump=form]').click()", [1, 'sections', '', '']), ("()=>document.querySelector('[data-set-view=all]').click()", [1, 'all', '', '']), ("()=>{const e=document.querySelector('#gx-cat');e.value='data';e.dispatchEvent(new Event('change',{bubbles:true}))}", [1, 'all', 'data', '']), ("()=>{location.hash='component-button'}", None)):
        t.js("()=>{Gallery.level(1);Gallery.level(0)}")
        t.js(act)
        t.p.wait_for_timeout(150)
        t.ok('0段から使えない', now() == want if want else now()[0] == 1 and t.p.locator('[data-fn=button]').is_visible(), [now(), want])
    # 「分類」の並びの1段は0段と同じ絵。押しても変わらない段を作らない
    t.js("()=>{history.replaceState(null,'',location.pathname);GalleryState.set({view:'categories',cat:'',level:1});Gallery.apply()}")
    t.ok('変わらない段へ引ける', t.p.locator('[data-act=out]').is_disabled())
    # 開き直しても、0段と戻り先を覚えている
    t.js("()=>{GalleryState.set({view:'sections',cat:'',level:1});Gallery.apply();document.querySelector('[data-fn=table]').scrollIntoView({block:'center'});Gallery.level(0)}")
    t.p.wait_for_timeout(400)
    t.p.reload(wait_until='domcontentloaded')
    t.ready()
    t.ok('開き直すと0段でなくなる', now()[0] == 0 and t.p.locator('.gx-tiles').is_visible(), now())
    t.press('[data-act=in]')
    t.ok('開き直したあと、元のカードへ戻らない', now() == [1, 'sections', '', ''] and 0 < (y('table') or -1) < size[1], [now(), y('table')])
    bad = t.close()
    # 版1の設定と、版1の JSON
    for old, new in ((1, 1), (2, 2), (3, 3), (4, 4), (5, 4)):
        t = Tab(b, size, dict(version=1, level=old, cat='button', favC=['toc']))
        s = t.js("()=>GalleryState.now")
        t.ok(f'版1の{old}段が {new}段にならない', [s['level'], s['cat'], s['favC']] == [new, 'button', ['toc']], s['level'])
        bad += t.close()
    t = Tab(b, size)
    old = dict(type='design-library-state', version=1, settings={KEY: json.dumps(dict(version=1, view='all', level=5, favV=['button/neu/primary']))})
    made = t.js("k=>{const d=StateJSON.make({keys:[k]}).read();return d.settings[k]===undefined?'text':typeof d.settings[k]}", KEY)
    if made == 'object':
        old['settings'][KEY] = json.loads(old['settings'][KEY])
    t.p.locator('#view input[type=file]').set_input_files({'name': 'old.json', 'mimeType': 'application/json', 'buffer': json.dumps(old).encode()})
    t.p.wait_for_timeout(900)
    t.ready()
    s = t.js("()=>GalleryState.now")
    t.ok('前の JSON を読めない', [s['level'], s['view'], s['favV']] == [4, 'all', ['button/neu/primary']], [s['level'], s['view'], s['favV']])
    t.js("()=>GalleryState.set({level:5})")
    t.go(HOME)
    t.ok('新しい5段が4段に戻される', t.js("()=>GalleryState.now.level") == 5)
    return bad + t.close()


def compact(b, size):
    """最初の画面・見た目の選択・星。出し入れしても、見本の位置が動かない"""
    t = Tab(b, size)
    top = t.js("()=>[...document.querySelectorAll('.gx-v .gx-stage')].find(e=>e.offsetParent).getBoundingClientRect()")
    t.ok('最初の画面に見本が見えない', top['bottom'] < size[1] * .6, round(top['top']))
    lap = t.js("()=>{const a=document.querySelector('.gx-hero h1 span').getBoundingClientRect(),b=document.querySelector('.gx-search').getBoundingClientRect();return [a.right,a.bottom,b.left,b.top].map(Math.round)}")
    t.ok('題と検索が重なる', lap[0] <= lap[2] or lap[1] <= lap[3] + 8, lap)
    # 見た目：押すと開く。1枚だけ。Esc で閉じて、元のボタンへ
    chip, row = '[data-fn=button] .gx-style', '#look-button'
    head = "()=>document.querySelector('[data-fn=button]').getBoundingClientRect().top"
    t.js("()=>document.querySelector('[data-fn=button]').scrollIntoView({block:'center'})")
    was = t.js(head)
    t.press(chip)
    t.ok('見た目の列が開かない', t.p.locator(row).is_visible() and t.p.get_attribute(chip, 'aria-expanded') == 'true' and abs(t.js(head) - was) <= 1)
    t.ok('開くと並びが崩れる', not t.js(GRID), t.js(GRID))
    t.press(row + ' [data-look=swiss]')
    t.ok('選んだ見た目の名前が出ない', t.p.inner_text(chip + ' [data-style-name]') == 'Swiss')
    t.p.focus(row + ' [data-look=swiss]')
    t.p.keyboard.press('Escape')
    t.ok('Esc で閉じない・戻らない', not t.p.locator(row).is_visible() and t.js("()=>document.activeElement.className") == 'gx-style')
    t.press(chip)
    t.press('[data-fn=text-field] .gx-style')
    t.ok('2枚が同時に開く', t.js("()=>[...document.querySelectorAll('.gx-look')].filter(e=>!e.hidden).length") == 1)
    t.ok('見た目が1つの機能にも出る', t.js("()=>[...document.querySelectorAll('.gx-card')].every(c=>!!c.querySelector('.gx-style')===(c.querySelectorAll('.gx-ex').length>1))"))
    # 星：空の星は隠す。付けた星は残る。キーで見える。直している間は、見本が動かない
    see = "k=>{const e=document.querySelector(`[data-fav=\"${k}\"]`),c=getComputedStyle(e);return c.opacity==='1'&&c.pointerEvents!=='none'}"
    at = "()=>[...document.querySelectorAll('.gx-stage')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width].map(Math.round).join()}).join('|')"
    t.p.mouse.move(2, 2)
    t.js("()=>document.activeElement.blur()")
    t.ok('空の星が、いつも出ている', not t.js(see, 'toc'))
    was = t.js(at)
    t.press('.gx-edit')
    t.ok('直す間、星が出ない', t.js(see, 'toc') and t.js(see, 'toc/swiss/standard') and t.p.inner_text('.gx-edit') == 'Done')
    t.ok('星の出し入れで見本が動く', t.js(at) == was)
    x = '[data-v="toggle/neu/text"] .gx-stage button'
    on = t.p.get_attribute(x, 'aria-pressed')
    t.js("q=>document.querySelector(q).scrollIntoView({block:'center'})", x)
    q = t.p.locator(x).bounding_box()
    (t.p.touchscreen.tap if t.touch else t.p.mouse.click)(q['x'] + 10, q['y'] + 10)
    t.ok('直す間に、見本が押される', t.p.get_attribute(x, 'aria-pressed') == on)
    t.press('[data-fav="toc"]')
    t.press('.gx-edit')
    t.p.mouse.move(2, 2)
    t.js("()=>document.activeElement.blur()")
    t.ok('付けた星が消える', t.js(see, 'toc') and not t.js(see, 'toc/swiss/standard') and t.p.get_attribute('[data-fav="toc"]', 'aria-pressed') == 'true')
    t.js("()=>{GalleryState.set({level:1});Gallery.apply()}")
    t.ok('小さい段で、付けた星が見えない', t.js(see, 'toc') and t.p.locator('[data-fav="toc"]').is_visible())
    t.js("()=>{GalleryState.set({level:3});Gallery.apply()}")
    t.p.focus('[data-fav="card"]')
    t.ok('キーで来ても星が見えない', t.js("()=>document.activeElement.matches(':focus-visible')") is False or t.js(see, 'card'))
    return t.close()


def context(b, size):
    """5段：使う場面の見本がある種類だけ差し替える。どれがその種類か分かる。無ければ大きい見本のまま"""
    t = Tab(b, size)
    want = [f"{f['id']}/{s}/{v['id']}" for f in gal.load(SRC, ENTRIES)['functions'] for s, vs in f['styles'].items() for v in vs if v.get('context')]
    t.ok('ほかの段で、使う場面が出る', t.js("()=>[...document.querySelectorAll('.gx-ctx')].every(e=>!e.offsetParent)"))
    loaded = "()=>document.querySelectorAll('.gx-embed[src]').length"
    n = t.js(loaded)
    for look in ('', 'swiss', 'neu'):
        t.js("l=>{GalleryState.set({level:5,look:l});Gallery.apply()}", look)
        got = t.js("()=>[...document.querySelectorAll('.gx-v')].filter(e=>e.offsetParent).map(e=>[e.dataset.v,e.hasAttribute('data-ctx'),[...e.querySelectorAll(':scope>.gx-stage')].filter(x=>x.offsetParent).map(x=>x.classList.contains('gx-ctx')),!!e.querySelector('.gx-ctx [data-here]')?.offsetParent||!!e.querySelector('.gx-ctx svg[data-here]')])")
        bad = [v for v, has, vis, mark in got if has != (v in want) or vis != ([has] if not vis == [] else vis) or has and not mark]
        t.ok(f'{look}：場面の出し方が違う', not bad and len(got) > 100, bad[:6])
        t.ok(f'{look}：並びが崩れる', not t.js(GRID), t.js(GRID))
    t.ok('実物のページを勝手に読み込む', t.js(loaded) <= n + 4, [n, t.js(loaded)])
    t.ok('名前に場面が出ない', t.p.inner_text('[data-v="button/neu/primary"] .gx-cap') == 'Primary in Toolbar', t.p.inner_text('[data-v="button/neu/primary"] .gx-cap'))
    return t.close()


# ---------- つまむ
class Fingers:
    def __init__(self, t):
        self.t, self.c = t, t.ctx.new_cdp_session(t.p)

    def send(self, kind, pts):
        self.c.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(pts)]))

    def pair(self, x, y, d):
        return [(x - d / 2, y), (x + d / 2, y)]

    def start(self, x, y, d):
        self.send('touchStart', [self.pair(x, y, d)[0]])
        self.send('touchStart', self.pair(x, y, d))

    def to(self, x, y, a, z, n=6):
        for i in range(1, n + 1):
            self.send('touchMove', self.pair(x, y, a + (z - a) * i / n))
            self.t.p.wait_for_timeout(20)

    def end(self, kind='touchEnd'):
        self.send(kind, [])
        self.t.p.wait_for_timeout(60)


def pinch(b, size):
    """2本指。段・指の下の点・すぐ反対へ・取りやめ・向き・1本指の送り・切ったとき。ずれの記録を返す"""
    t = Tab(b, size)
    f, w, h = Fingers(t), *size
    lv, cx, cy = (lambda: t.js("()=>GalleryState.now.level")), w * .55, h * .5
    log = []

    def put(fn):
        t.js("i=>{const r=document.querySelector(`[data-fn=${i}]`).getBoundingClientRect();scrollBy(0,r.top+Math.min(r.height,300)/2-innerHeight/2)}", fn)
        t.p.wait_for_timeout(80)
        t.js("()=>{GalleryLog.length=0}")

    def take(what, limit=2):
        got = t.js("()=>GalleryLog.splice(0)")
        for g in got:
            edge = g['scrollY'] <= 1 or g['scrollY'] >= g['max'] - 1
            log.append(dict(size=f'{w}×{h}', what=what, **g, edge=edge))
            t.ok(f'{what}：{g["level"]}段で、指の下の点が縦に {g["after"][1]}px ずれる', edge or abs(g['after'][1]) <= limit)
        return got

    for start in ('button', 'table', 'dialog', 'page-app'):
        put(start)
        f.start(cx, cy, 200)
        f.to(cx, cy, 200, 90, 8)
        t.ok(f'{start}：縮めても段が下がらない', lv() < 3, lv())
        f.to(cx, cy, 90, 300, 12)
        t.ok(f'{start}：すぐ広げても段が上がらない', lv() > 3, lv())
        f.end()
        t.ok(f'{start}：ずれの記録が無い', len(take(f'{start} 縮める→広げる')) >= 3)
        t.js("()=>{GalleryState.set({level:3});Gallery.apply()}")
    # 0段まで縮めて、離さずに広げる：元の並べ方・分類のまま、同じカードへ
    t.js("()=>{GalleryState.set({level:1,view:'sections',cat:''});Gallery.apply()}")
    put('accordion')
    f.start(cx, cy, 200)
    f.to(cx, cy, 200, 140, 6)
    t.ok('縮めても0段にならない', lv() == 0, lv())
    f.to(cx, cy, 140, 200, 6)
    f.end()
    got = t.js("()=>[GalleryState.now.level,GalleryState.now.view,GalleryState.now.cat]")
    t.ok('離さずに戻すと、元と違う', got == [1, 'sections', ''], got)
    take('0段をまたぐ')
    # 0段で、ほかの分類の上で広げる：その分類が開く。取りやめると0段へ
    t.js("()=>{Gallery.level(0);document.querySelector('.gx-tile[data-cat=data]').scrollIntoView({block:'center'})}")
    t.p.wait_for_timeout(80)
    q = t.p.locator('.gx-tile[data-cat=data]').bounding_box()
    qx, qy = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2
    f.start(qx, qy, 80)
    f.to(qx, qy, 80, 115, 6)
    t.ok('0段の分類を広げても開かない', t.js("()=>[GalleryState.now.level,GalleryState.now.cat]") == [1, 'data'])
    f.end('touchCancel')
    t.ok('取りやめても0段に戻らない', t.js("()=>[GalleryState.now.level,GalleryState.now.cat]") == [0, ''])
    t.js("()=>{GalleryState.set({level:3,cat:''});Gallery.apply()}")
    # 少し動かしただけでは変わらない
    put('button')
    f.start(cx, cy, 200)
    f.to(cx, cy, 200, 230)
    f.end()
    t.ok('少し動かしただけで段が変わる', lv() == 3)
    # つまんだ直後に、見本を押したことにならない
    box = t.p.locator('[data-v="toggle/neu/text"] .gx-stage button').bounding_box()
    if box:
        was = t.p.get_attribute('[data-v="toggle/neu/text"] .gx-stage button', 'aria-pressed')
        x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        f.send('touchStart', [(x, y)])
        f.send('touchStart', [(x, y), (min(w - 8, x + 120), y)])
        f.send('touchMove', [(x, y), (min(w - 8, x + 121), y)])
        f.end()
        t.ok('つまむと、下のボタンが押される', t.p.get_attribute('[data-v="toggle/neu/text"] .gx-stage button', 'aria-pressed') == was)
    # 端の段：止まる
    t.js("()=>{GalleryState.set({level:5});Gallery.apply()}")
    put('button')
    f.start(cx, cy, 100)
    f.to(cx, cy, 100, 320)
    f.end()
    t.ok('最後の段より先へ行く', lv() == 5)
    # 取りやめ：元の段へ
    t.js("()=>{GalleryState.set({level:3});Gallery.apply()}")
    put('table')
    f.start(cx, cy, 200)
    f.to(cx, cy, 200, 120)
    mid = lv()
    f.end('touchCancel')
    t.ok('取りやめても元の段に戻らない', mid != 3 and lv() == 3, [mid, lv()])
    take('取りやめ')
    # つまんでいる間に向きが変わる：元の段へ戻り、設定もそのまま
    put('table')
    f.start(cx, cy, 200)
    f.to(cx, cy, 200, 120)
    t.p.set_viewport_size(dict(width=h, height=w))
    t.js("()=>dispatchEvent(new Event('orientationchange'))")
    t.p.wait_for_timeout(300)
    f.end('touchCancel')
    t.ok('向きを変えると段がおかしい', lv() == 3, lv())
    m = t.js(GRID)
    t.ok('向きを変えたあとの並び', not m, m)
    t.p.set_viewport_size(dict(width=w, height=h))
    t.p.wait_for_timeout(200)
    # 1本指の送りは、そのまま
    put('button')
    y0 = t.js('()=>scrollY')
    f.send('touchStart', [(cx, cy + 150)])
    for i in range(1, 9):
        f.send('touchMove', [(cx, cy + 150 - i * 30)])
        t.p.wait_for_timeout(16)
    f.end()
    t.p.wait_for_timeout(300)
    t.ok('1本指で送れない', t.js('()=>scrollY') - y0 > 100, t.js('()=>scrollY') - y0)
    # つまみの上・道具の上・切ってあるときは、受け取らない（ブラウザの拡大が使える）
    t.js("()=>document.querySelector('[data-fn=range]').scrollIntoView({block:'center'})")
    t.p.wait_for_timeout(100)
    r = t.p.locator('[data-fn=range] .gx-ex:not([hidden]) input').first.bounding_box()
    f.start(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2, 60)
    f.to(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2, 60, 160)
    f.end()
    t.ok('つまみの上の2本指を取る', lv() == 3)
    t.ok('並びのほかでも拡大を止めている', t.js("()=>[document.body,document.documentElement,document.querySelector('.gx-hero'),document.querySelector('.gx-bar')].every(e=>['auto','manipulation'].includes(getComputedStyle(e).touchAction))&&!/user-scalable|maximum-scale/.test(document.querySelector('[name=viewport]').content)"))
    t.js("()=>GalleryState.set({pinch:'off'})")
    put('button')
    f.start(cx, cy, 200)
    f.to(cx, cy, 200, 90)
    f.end()
    t.ok('「しない」にしても段が変わる', lv() == 3 and t.js("()=>getComputedStyle(document.querySelector('.gx-grid')).touchAction") == 'auto', lv())
    t.log = log
    return t.close() + [('log', log)]


def wheel(b, size):
    """トラックパッド（Ctrl つきの wheel）・ボタン・動きを減らす設定・段を変える速さ"""
    t = Tab(b, size, reduced='no-preference')
    t.js("()=>document.querySelector('[data-fn=dialog]').scrollIntoView({block:'center'})")
    t.p.wait_for_timeout(150)
    fire = "([d,ctrl,q])=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),w=new WheelEvent('wheel',{deltaY:d,ctrlKey:ctrl,clientX:r.left+80,clientY:innerHeight/2,bubbles:true,cancelable:true});e.dispatchEvent(w);return [w.defaultPrevented,GalleryState.now.level]}"
    t.ok('トラックパッドのつまみが効かない', t.js(fire, [40, True, '[data-fn=dialog]']) == [True, 2])
    t.ok('ふつうの送りを止める', t.js(fire, [40, False, '[data-fn=dialog]']) == [False, 2])
    t.ok('並びの外の Ctrl＋ホイールを取る', t.js(fire, [40, True, '.gx-bar'])[0] is False)
    t.p.keyboard.down('Control')
    t.ok('Ctrl キー＋ホイール（ブラウザの拡大）を取る', t.js(fire, [40, True, '[data-fn=dialog]'])[0] is False)
    t.p.keyboard.up('Control')
    t.press('[data-act=in]')
    t.ok('並べ替わる動きが無い', t.js("()=>document.getAnimations().some(a=>a.effect?.target?.classList?.contains('gx-card'))"))
    t.p.wait_for_timeout(400)
    g = t.js("()=>GalleryLog")
    t.ok('ボタンで見ている所がずれる', all(abs(x['after'][1]) <= 2 or x['scrollY'] <= 1 or x['scrollY'] >= x['max'] - 1 for x in g), g)
    speed = t.js("()=>{const o=[];for(let i=0;i<10;i++){const a=performance.now();Gallery.level(i%2?3:1);document.body.offsetHeight;o.push(performance.now()-a)}return o.sort((a,b)=>a-b)}")
    bad = t.close()
    t = Tab(b, size)
    t.press('[data-act=in]')
    t.ok('動きを減らす設定なのに動く', not t.js("()=>document.getAnimations().some(a=>a.effect?.target?.classList?.contains('gx-card'))"))
    return bad + t.close() + [('speed', dict(size=f'{size[0]}×{size[1]}', ms=[round(x, 1) for x in speed]))]


def main():
    bad, extra, slow = static(), [], []
    if '--static' not in sys.argv:
        jobs = [(layout, s, d, v) for s in SIZES for d in (False, True) for v in ('sections', 'categories', 'all')] + [(f, s) for s in (SIZES[0], SIZES[3]) for f in (counts, looks, stars, works, english, groups, zoom, compact, context)] + [(f, s) for s in (SIZES[1], SIZES[2]) for f in (zoom, compact, context)] + [(f, (360, 740)) for f in (english, compact)] + [(f, s) for f in (panels, full) for s in ((360, 740), *SIZES)] + [(themes, SIZES[1], d) for d in (False, True)] + [(same, SIZES[0]), (same, SIZES[3]), (works, SIZES[1]), (links, SIZES[0]), (links, SIZES[3])]
        jobs += [(pinch, s) for s in ((390, 844), (820, 1180), (1180, 820))] if ENGINE == 'chromium' else []
        only = [a[7:] for a in sys.argv if a.startswith('--only=')]
        jobs = [j for j in jobs if not only or j[0].__name__ in only]
        with ProcessPoolExecutor(min(5, (os.cpu_count() or 2) + 1)) as pool:  # 待ち時間が多いので、1つ多めに
            for r in [pool.submit(run, *j) for j in jobs]:
                bad += r.result()
        if not only or 'wheel' in only:
            bad += run(wheel, SIZES[3])  # 速さも測るので、ほかが終わってから1つだけで
    extra, bad = [m for m in bad if isinstance(m, tuple)], [m for m in bad if isinstance(m, str)]
    for m in dict.fromkeys(bad):
        print('✕', m)
    log = [x for k, v in extra if k == 'log' for x in v]
    if log:
        inner = [abs(x['after'][1]) for x in log if not x['edge']]
        print(f'つまむ（再現）：{len(log)} 回。端に当たった {len(log) - len(inner)} 回を除き、指の下の点の縦のずれは最大 {max(inner, default=0)}px')
    speed = [v for k, v in extra if k == 'speed']
    for v in speed:
        print(f'段を変える時間（{v["size"]}）：中央 {v["ms"][5]}ms・最大 {v["ms"][-1]}ms')
    if '--out' in sys.argv:
        Path(sys.argv[sys.argv.index('--out') + 1]).write_text(json.dumps(dict(engine=ENGINE, failed=bad, pinch=log, speed=speed), ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{"静的な検査" if "--static" in sys.argv else ENGINE}：{len(set(bad))} 件が不合格' if bad else f'{"静的な検査" if "--static" in sys.argv else ENGINE}：全部合格')
    sys.exit(bool(bad))


if __name__ == '__main__':
    main()
