#!/usr/bin/env python3
"""Design Library の「中身しだいで高さが変わる枠」を測って、spec/ai/library/heights.json（検査台）と gallery-sizes.json（ギャラリー）に書く（クラやん claude-code・2026-12-31）。

ページは、開いてから位置を計算しない（あずま 2026-12-31）。高さは作るときに測り、本文の行の倍数にして CSS に書いておく。
見本や部品の見た目を変えたら：python scripts/library_heights.py && python scripts/build_apps.py（要 playwright。CHROME でブラウザの場所を渡せる）
幅の段（build_library.BANDS）ごとに何点か測り、いちばん高い値を取る。
"""
import json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import build_library as lib
import build_gallery as gal

ROOT = lib.ROOT
WIDTHS = [[320, 340, 360, 375], [380, 390, 393, 402, 412, 430, 440], [460, 520, 600, 660, 700], [701, 744, 768, 820, 912, 1024, 1100], [1101, 1180, 1240], [1260, 1280, 1366, 1440, 1600, 1920]]
LOAD = '''async()=>{for(const f of document.querySelectorAll('iframe'))f.loading='eager';
for(let i=0;i<60&&[...document.querySelectorAll('iframe.native')].some(f=>!f.contentDocument?.body?.childElementCount);i++)await new Promise(r=>setTimeout(r,50))}'''
READ = '''async()=>{await new Promise(r=>setTimeout(r,120));
const B=parseFloat(getComputedStyle(document.querySelector('main.lib-art')).getPropertyValue('--B')),out={};
for(const e of document.querySelectorAll('.stage,iframe.native,.lib-find>.sf')){
  const box=e.closest('.compare'),entry=e.closest('.entry'),k=box?[...entry.querySelectorAll(':scope>.compare')].indexOf(box):0;
  const sel=entry?`#${entry.id}>.compare:nth-of-type(${[...entry.children].filter(x=>x.localName==='div').indexOf(box)+1}) ${e.matches('.native')?'.native':'.stage'}`:'.lib-find>.sf';
  const h=e.matches('.native')?e.contentDocument.documentElement.getBoundingClientRect().height+2:e.getBoundingClientRect().height;
  const slack=e.matches('.stage')&&e.querySelector('code,kbd,samp,var,sub,sup,em')?B*.3:0; // 文中のコード・キー・傍点の行は、Safari 系だと少し高い
  out[sel]=Math.ceil((h-.3+slack)/B)}
return out}'''


def one(job):
    """1つのページを開いたまま、幅だけ変えて測る。指で触る画面は入力欄が高くなるので、マウスと指の両方"""
    files, touch = job
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as pw:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = pw.chromium.launch(**kw)
        p = b.new_context(has_touch=touch).new_page()
        for f in files:
            p.goto((ROOT / lib.BENCH / f).as_uri())
            p.add_style_tag(content='.stage,.lib-find>.sf{min-height:0!important}*{transition:none!important}')
            p.wait_for_function('()=>document.documentElement.dataset.faceReady!==undefined', timeout=30000)
            p.evaluate(LOAD)
            for i, widths in enumerate(WIDTHS):
                for w in widths:
                    p.set_viewport_size({'width': w, 'height': 900})
                    for sel, n in p.evaluate(READ).items():
                        row = out.setdefault(sel, [0] * len(WIDTHS))
                        row[i] = max(row[i], n)
        b.close()
    return out


# ---------- ギャラリー：カードごとに「見本の高さ・横に並ぶ数・見た目を選ぶ列の高さ」
SIDE = [[901, 1024, 1100], [1101, 1180, 1240], [1260, 1366, 1440, 1920]]
MEASURE = """async([embed,start,vcs])=>{
const S=GalleryState,out={},wait=()=>new Promise(r=>setTimeout(r,70)),px=getComputedStyle(document.querySelector('main.lib-art')),B=parseFloat(px.getPropertyValue('--B'));
const zoom={4:1.25,5:1.25},over=[];
for(const level of [1,2,3,4,5])for(let round=0;round<4;round++){
  const pick={};for(const c of Gallery.cards)pick[c.id]=(c.ex[round]||c.ex[0]).style;
  S.now.level=level;S.now.over=pick;S.now.view=round===3?'categories':'all';S.show();Gallery.apply();Gallery.unfold(level>2&&round<3);
  const boxes=[...document.querySelectorAll('.gx-card:not([hidden]),.gx-tile:not([hidden])')].filter(e=>e.offsetParent);
  for(const e of boxes){const k=e.dataset.k,ex=e.querySelector('.gx-ex:not([hidden])'),st=getComputedStyle(ex),w=ex.clientWidth-parseFloat(st.paddingLeft)*2,g=parseFloat(st.columnGap),window_=!!ex.querySelector('.gx-window'),min=(+e.dataset.min||250)*(zoom[level]||1);
    if(start||!vcs[k])vcs[k]=window_||level===1||e.dataset.lv==='5'||e.matches('.gx-tile')?1:Math.max(1,Math.min(12,ex.querySelectorAll('.gx-v').length,Math.floor((w+g)/(min+g))));e.style.setProperty('--vc',vcs[k])}
  await wait();
  for(const e of boxes){const k=e.dataset.k,ex=e.querySelector('.gx-ex:not([hidden])');let h=2*B;
    if(ex.querySelector('.gx-window'))h=embed[Math.min(level,embed.length)-1]*B;
    else for(const t of ex.querySelectorAll('.gx-v:not([hidden]):not(.gx-none) .gx-stage')){if(t.offsetParent===null||e.dataset.lv==='5'&&!t.matches('.gx-ctx'))continue;const f=t.querySelector('.gx-native');
      h=Math.max(h,f?(f.contentDocument.documentElement.getBoundingClientRect().height+2)*(zoom[level]||1):t.getBoundingClientRect().height+(t.querySelector('code,kbd,samp,var,sub,sup,em')?B*.3:0));
      const r=t.getBoundingClientRect(),z=t.matches('.gx-ctx')?1:zoom[level]||1;for(const q of f?[]:t.querySelectorAll('*')){const b=q.getBoundingClientRect();if(b.width&&b.right>r.right+3*z&&!q.closest('svg,.tbl,pre,dialog,[data-table-fit]')){over.push(k+' '+q.localName+' +'+Math.round(b.right-r.right));break}}}
    const look=e.querySelector('.gx-look'),lh=look&&look.offsetParent?Math.max(...[...look.children].map(c=>c.getBoundingClientRect().height)):0;
    out[k]=[Math.max(2,Math.ceil((h-.3)/B)),vcs[k],lh?Math.ceil(lh/B):0]}}
return[out,vcs,over]}"""


def gallery(job):
    """幅の段1つ。段のいちばん狭い幅で「横に並ぶ数」を決め、ほかの幅ではいちばん高い値を取る"""
    n, touch = job
    nav, _ = gal.BANDS[n]
    widths = SIDE[n - len(WIDTHS)] if nav else WIDTHS[n]
    from playwright.sync_api import sync_playwright
    out, over, vcs = {}, set(), {}
    with sync_playwright() as pw:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = pw.chromium.launch(**kw)
        p = b.new_context(has_touch=touch, viewport={'width': widths[0], 'height': 900}).new_page()
        p.add_init_script(f"localStorage.setItem('design-gallery',JSON.stringify({{version:1,nav:'{nav or 'tabs'}'}}));window.IntersectionObserver=class{{observe(){{}}unobserve(){{}}disconnect(){{}}}}")
        p.goto((ROOT / gal.HOME).as_uri())
        p.add_style_tag(content='.stage.gx-stage{min-height:0!important}*{transition:none!important}')
        p.wait_for_function('()=>document.documentElement.dataset.faceReady!==undefined', timeout=30000)
        p.evaluate("""async()=>{for(const f of document.querySelectorAll('.gx-native'))f.loading='eager';for(let i=0;i<100&&[...document.querySelectorAll('.gx-native')].some(f=>!f.contentDocument?.body?.childElementCount);i++)await new Promise(r=>setTimeout(r,50))}""")
        for i, w in enumerate(widths):
            p.set_viewport_size({'width': w, 'height': 900})
            got, vcs, bad = p.evaluate(MEASURE, [gal.EMBED, i == 0, vcs])
            over |= {f'{nav or "-"} {w}: {x}' for x in bad}
            for k, v in got.items():
                out[k] = [max(a) for a in zip(v, out.get(k, v))]
        b.close()
    return n, out, sorted(over)


def dump(path, about, key, data):
    (ROOT / path).write_text('{\n "about": ' + json.dumps(about, ensure_ascii=False) + f',\n "{key}": {{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in data.items()) + '\n }\n}\n', encoding='utf-8')


if __name__ == '__main__':
    # --gallery：ギャラリーだけ測り直す
    with ThreadPoolExecutor(6) as pool:
        sizes, over = {}, []
        for n, got, bad in pool.map(gallery, [(n, touch) for n in range(len(gal.BANDS)) for touch in (False, True)]):
            over += bad
            for k, v in got.items():
                row = sizes.setdefault(k, [[2, 1, 0] for _ in gal.BANDS])
                row[n] = [max(a) for a in zip(v, row[n])]
        dump(gal.SIZES, '生成物：python scripts/library_heights.py が測って書く。手で直さない。カードごとの [見本の高さ（本文の行の数）, 横に並ぶ数, 見た目を選ぶ列の高さ]。並びは幅の段 ' + '・'.join(f'{"横の目次 " if a else ""}{b}px〜' for a, b in gal.BANDS), 'sizes', dict(sorted(sizes.items())))
        print(f'ギャラリー：{len(sizes)} 個を書いた。横にはみ出した物 {len(over)}', *over[:40], sep='\n')
        if '--gallery' in sys.argv:
            sys.exit()
        data = {}
        for got in pool.map(one, [(lib.tree()[i::4], touch) for touch in (False, True) for i in range(4)]):
            for k, v in got.items():
                data[k] = [max(x) for x in zip(v, data.get(k, v))]
    dump(lib.AI + '/heights.json', '生成物：python scripts/library_heights.py が測って書く。手で直さない。幅の段 ' + '・'.join(f'{b}px〜' for b in lib.BANDS) + ' ごとの、枠の高さ（本文の行の数）', 'heights', data)
    print(f'検査台：{len(data)} 個の枠を書いた。次に python scripts/build_apps.py')
