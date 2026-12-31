#!/usr/bin/env python3
"""Design Library の「中身しだいで高さが変わる枠」を測って、spec/ai/library/heights.json に書く（クラやん claude-code・2026-12-31）。

ページは、開いてから位置を計算しない（あずま 2026-12-31）。高さは作るときに測り、本文の行の倍数にして CSS に書いておく。
見本や部品の見た目を変えたら：python scripts/library_heights.py && python scripts/build_apps.py（要 playwright。CHROME でブラウザの場所を渡せる）
幅の段（build_library.BANDS）ごとに何点か測り、いちばん高い値を取る。
"""
import json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import build_library as lib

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
            p.goto((ROOT / lib.HUMAN / f).as_uri())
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


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        data = {}
        for got in pool.map(one, [(lib.tree()[i::4], touch) for touch in (False, True) for i in range(4)]):
            for k, v in got.items():
                data[k] = [max(x) for x in zip(v, data.get(k, v))]
    about = '生成物：python scripts/library_heights.py が測って書く。手で直さない。幅の段 ' + '・'.join(f'{b}px〜' for b in lib.BANDS) + ' ごとの、枠の高さ（本文の行の数）'
    (ROOT / lib.AI / 'heights.json').write_text('{\n "about": ' + json.dumps(about, ensure_ascii=False) + ',\n "heights": {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in data.items()) + '\n }\n}\n', encoding='utf-8')
    print(f'{len(data)} 個の枠を書いた。次に python scripts/build_apps.py')
