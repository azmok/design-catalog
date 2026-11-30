#!/usr/bin/env python3
"""Restore replacement reference images from their recorded sources. Run locally with internet access."""
from __future__ import annotations
import argparse, csv, io, json, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
from PIL import Image, ImageOps

ROOT=Path(__file__).resolve().parent
MAX_BYTES=35*1024*1024
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'

def save_png(data, path):
    if len(data)>MAX_BYTES: raise ValueError('file too large')
    with Image.open(io.BytesIO(data)) as im:
        if im.width<100 or im.height<80: raise ValueError('image is too small')
        im=ImageOps.exif_transpose(im).convert('RGBA' if 'A' in im.getbands() else 'RGB')
        im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
        path.parent.mkdir(exist_ok=True,parents=True)
        tmp=path.with_suffix('.tmp')
        im.save(tmp,format='PNG',optimize=True)
        tmp.replace(path)

def valid(path):
    try:
        with Image.open(path) as im:
            if im.width<100 or im.height<80:return False
            im.verify()
        return True
    except (OSError,ValueError): return False

def get_image(row):
    path=ROOT/row['path']
    if valid(path):return ('already_saved','')
    url=row['image_url']
    if not url:return ('page_capture_pending','no direct image selected')
    try:
        if urlparse(url).scheme!='https':raise ValueError('HTTPS required')
        req=Request(url,headers={'User-Agent':UA,'Accept':'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8','Referer':row['source_url']})
        with urlopen(req,timeout=25) as res:
            data=res.read(MAX_BYTES+1)
        save_png(data,path)
        return ('downloaded','')
    except Exception as e:return ('failed',str(e))

def capture_pages(rows):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        for r in rows:
            if valid(ROOT/r['path']):continue
            # Only capture pages that represent the intended library or reference, not search engines or login pages.
            if not r['source_url']:continue
            page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
            try:
                response=page.goto(r['source_url'],wait_until='domcontentloaded',timeout=45000)
                if not response or response.status>=400:raise RuntimeError(f'HTTP {response.status if response else "unknown"}')
                page.wait_for_timeout(1800)
                try:page.evaluate('document.fonts.ready')
                except Exception:pass
                title=page.title().lower(); body=page.locator('body').inner_text(timeout=5000).lower()[:600]
                if any(x in title+' '+body for x in ('just a moment','access denied','verify you are human','captcha','page not found','404 not found')):
                    raise RuntimeError('possible access challenge or missing page')
                save_png(page.screenshot(),ROOT/r['path'])
                r['local_status']='page_screenshot_needs_visual_review';r['error']=''
                print(f"{r['id']:03} captured page (review image): {r['title']}",flush=True)
            except Exception as e:r['error']=str(e);print(f"{r['id']:03} page capture failed: {e}",flush=True)
            finally:page.close()
        browser.close()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--capture-pages',action='store_true',help='also try browser screenshots for missing images; requires Playwright Chromium')
    args=parser.parse_args()
    rows=json.loads((ROOT/'preview_sources.json').read_text(encoding='utf-8'))
    with ThreadPoolExecutor(max_workers=5) as pool:
        for r,(status,error) in zip(rows,pool.map(get_image,rows)):
            r['local_status']=status;r['error']=error
            print(f"{r['id']:03} {status}: {r['title']}"+(f' — {error}' if error else ''),flush=True)
    if args.capture_pages:
        try:capture_pages(rows)
        except Exception as e:print('Browser capture unavailable:',e,file=sys.stderr)
    with (ROOT/'preview_manifest.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    missing=[r['id'] for r in rows if not valid(ROOT/r['path'])]
    print(f'\nSaved locally: {len(rows)-len(missing)}/{len(rows)}. Missing: {missing}')
    print('Open index.html. Visually review downloaded images and any captured source pages; no screenshot is guaranteed to match the original preview.')
    return 1 if missing else 0

if __name__=='__main__':sys.exit(main())
