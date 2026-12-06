# -*- coding: utf-8 -*-
"""ノイズが本当に描かれているかを数で確かめる（クラやん・2026-12-06）。

各ノイズを canvas に描いて、粒のある画素の割合（coverage）と最大の濃さを数える。
0% のノイズがあれば止まる（2026-12-06、粗い粒とほこりが式の誤りで何も描かれていなかった再発防止）。
使い方：python templates/texture-kit/tools/check_noise.py   （要 playwright と Chrome/Chromium。CHROME で場所を指定できる）
"""
import json, os, sys
from playwright.sync_api import sync_playwright
KIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'texture.js')
# 種類ごとの、粒のある画素の割合の範囲（%）。濃さ 0.12 のとき
RANGE = {'film': (20, 70), 'grain': (20, 70), 'riso': (8, 40), 'paper': (20, 70), 'dust': (0.5, 6), 'mottle': (15, 70)}

def main():
    with sync_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = p.chromium.launch(**kw); pg = b.new_page()
        pg.set_content('<canvas id="c" width="300" height="300"></canvas>'); pg.add_script_tag(path=KIT)
        r = pg.evaluate("""async()=>{const out={};for(const k of Object.keys(TextureKit.NOISE))for(const tone of ['dark','light']){
          const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(TextureKit.noiseSVG(k,{opacity:0.12,tone,tile:300}));await im.decode();
          const x=document.getElementById('c').getContext('2d');x.clearRect(0,0,300,300);x.drawImage(im,0,0);const d=x.getImageData(0,0,300,300).data;
          let n=0,mx=0;for(let i=3;i<d.length;i+=4){if(d[i]>3)n++;if(d[i]>mx)mx=d[i]}out[k+'/'+tone]=[+(n/900).toFixed(1),+(mx/255).toFixed(2)]}return out}""")
        b.close()
    bad = []
    for key, (cov, mx) in r.items():
        lo, hi = RANGE.get(key.split('/')[0], (0.5, 90))
        ok = lo <= cov <= hi and mx > 0.05
        print(f"{'OK ' if ok else 'NG '} {key:14} 粒の割合 {cov:5.1f}%  最大の濃さ {mx:.2f}")
        if not ok: bad.append(key)
    if bad: sys.exit('範囲の外：' + ', '.join(bad))

if __name__ == '__main__':
    main()
