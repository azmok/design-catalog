"""Full application regression test. Run from repository root:
python -m pip install playwright
python -m playwright install chromium
python templates/type-grid-lab/tests/verify_editors.py
"""
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def read(frame):
    return frame.evaluate("""() => {
      const p=[...document.querySelectorAll('.prose section>p:not(.lead)')].find(x=>x.offsetWidth);
      const s=getComputedStyle(p), h=getComputedStyle(document.querySelector('.prose h2'));
      const q=Number(getComputedStyle(document.documentElement).getPropertyValue('--b').replace('px',''));
      return {f:parseFloat(s.fontSize),l:parseFloat(s.lineHeight),w:p.getBoundingClientRect().width,
        q,h:parseFloat(h.fontSize),hl:parseFloat(h.lineHeight),grid:Number(document.querySelector('#pgB').value),
        m:window.swissTypeState().m,mode:window.swissTypeState().type};
    }""")

def set_profile(frame, m, mode='balanced'):
    frame.evaluate("""([m,mode])=>document.querySelector('#ly-type button[data-type="'+mode+'"][data-m="'+m+'"]').click()""",[m,mode])
    frame.wait_for_function("([m,mode])=>window.swissTypeState().m===m&&window.swissTypeState().type===mode",arg=[m,mode])

def verify(frame, f, l, w, m):
    frame.wait_for_function("()=>!!window.swissTypeMetrics")
    v=read(frame)
    assert abs(v['f']-f)<.02 and abs(v['l']-l)<.02, v
    assert abs(v['w']-w)<=1, v
    assert v['q']==l/2 and v['grid']==l/2 and v['h']==30 and v['hl']%v['q']==0 and v['m']==m,v

def main():
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch()
            page=browser.new_page(viewport={'width':390,'height':844})
            page.route('https://**/*',lambda r:r.abort())
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(base+'/templates/blog-article-editor/index.html')
            page.wait_for_function("()=>!!window.swissTypeMetrics")
            for width,f,l35,l40,w35,w40 in [(390,14.5,24,24,350,350),(820,16,28,30,560,640),(1180,16,28,30,560,640),(1440,18,32,34,630,720)]:
                page.set_viewport_size({'width':width,'height':900})
                page.wait_for_timeout(180)
                for m,l,w in [(35,l35,w35),(40,l40,w40)]:
                    set_profile(page.main_frame,m)
                    page.wait_for_timeout(150)
                    verify(page.main_frame,f,l,w,m)
            page.evaluate("()=>{document.querySelector('#tg-cols').click();document.querySelector('#tg-base').click()}")
            page.wait_for_timeout(150)
            assert page.locator('#tg-cols').get_attribute('aria-pressed')=='true'
            assert page.locator('#tg-base').get_attribute('aria-pressed')=='true'
            set_profile(page.main_frame,35,'readable')
            page.set_viewport_size({'width':390,'height':844})
            page.wait_for_timeout(200)
            verify(page.main_frame,16,26,350,35)
            page.reload()
            page.wait_for_function("()=>window.swissTypeState?.().type==='readable'&&!!window.swissTypeMetrics")
            assert read(page.main_frame)['m']==35
            # The full outer app, including the embedded editor and the device relay.
            page.set_viewport_size({'width':1440,'height':900})
            page.goto(base+'/templates/color-studio/index.html')
            page.wait_for_function("()=>!!document.querySelector('#article-frame')?.contentWindow?.swissTypeMetrics")
            frame=page.locator('#article-frame').element_handle().content_frame()
            set_profile(frame,40)
            page.evaluate("""()=>{const r=document.querySelector('#device-set input[value="tablet"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}""")
            page.wait_for_timeout(350)
            verify(frame,16,30,640,40)
            page.evaluate("""()=>{const r=document.querySelector('#device-set input[value="trio"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}""")
            page.wait_for_function("()=>document.querySelectorAll('#device-trio iframe').length===3 && [...document.querySelectorAll('#device-trio iframe')].every(f=>f.contentWindow?.swissTypeState?.().m===40)")
            page.wait_for_timeout(350)
            for i,(f,l,w) in enumerate([(14.5,24,350),(16,30,640),(18,34,720)]):
                child=page.locator('#device-trio iframe').nth(i).element_handle().content_frame()
                verify(child,f,l,w,40)
            assert not errors, errors
            browser.close()
        print('PASS: standalone + embedded + device relay')
    finally:
        server.shutdown()

if __name__=='__main__':
    main()
