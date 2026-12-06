"""Run: python tests/verify.py (pip install playwright; Chromium installed or playwright install chromium)."""
import json, os, pathlib, shutil
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(os.environ.get("SWISS_TEST_OUT",str(ROOT/"tests"/"output")))
OUT.mkdir(parents=True,exist_ok=True)
sizes=[320,390,700,768,900,1024,1100,1180,1440]
checks=[]
# Render exact local assets inline to avoid browser policy restrictions on file URLs.
HTML=(ROOT/"index.html").read_text(encoding="utf-8")
CSS=(ROOT/"style.css").read_text(encoding="utf-8")
JS=(ROOT/"layout.js").read_text(encoding="utf-8")
DOCUMENT=HTML.replace('<link rel="stylesheet" href="style.css">','<style>'+CSS+'</style>').replace('<script src="layout.js" defer></script>','').replace('</body>','<script>'+JS+'</script></body>')
with sync_playwright() as p:
    exe=shutil.which("chromium") or shutil.which("chromium-browser")
    browser=p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else p.chromium.launch()
    for mode in ["light","dark"]:
        for width in sizes:
            page=browser.new_page(viewport={"width":width,"height":900},color_scheme=mode)
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
            page.route("https://fonts.gstatic.com/**",lambda r:r.abort())
            page.set_content(DOCUMENT,wait_until="load")
            page.evaluate("(mode)=>document.documentElement.dataset.theme=mode",mode)
            page.wait_for_timeout(180)
            result=page.evaluate("""() => {
              const q=s=>document.querySelector(s), cs=s=>getComputedStyle(q(s)), rect=s=>q(s).getBoundingClientRect(), px=(s,k)=>parseFloat(cs(s)[k]);
              const values={body:[px('body','fontSize'),px('body','lineHeight')],h2:[px('.prose h2','fontSize'),px('.prose h2','lineHeight')],h3:[px('.prose h3','fontSize'),px('.prose h3','lineHeight')],h4:[px('.prose h4','fontSize'),px('.prose h4','lineHeight')],h5:[px('.prose h5','fontSize'),px('.prose h5','lineHeight')],h6:[px('.prose h6','fontSize'),px('.prose h6','lineHeight')],lead:[px('.lead','fontSize'),px('.lead','lineHeight')],caption:[px('figcaption','fontSize'),px('figcaption','lineHeight')]};
              const vw=document.documentElement.clientWidth;
              const bad=[...document.querySelectorAll('.hero hgroup,.rail,.prose section>p,.prose figure,.prose .tbl,.prose pre,.related,.foot')].filter(e=>{const r=e.getBoundingClientRect();return r.left< -1||r.right>vw+1}).map(e=>e.tagName+'.'+e.className);
              const p=rect('.prose section>p:not(.lead)'), h1=px('.hero h1','fontSize');
              const snap=[...document.querySelectorAll('.prose h2,.prose h3')].map(e=>Math.abs(e.getBoundingClientRect().top/14-Math.round(e.getBoundingClientRect().top/14))*14);
              return {values,bad,cols:cs('html').getPropertyValue('--cols').trim(),scrollWidth:document.documentElement.scrollWidth,vw,bodyWidth:p.width,mediaWidth:rect('.prose figure').width,h1,background:cs('body').backgroundColor,rail:cs('.rail').position,note:cs('.note').float,snap,headingCount:document.querySelectorAll('h1').length,hasLayout:typeof window.swissLayout==='function'};
            }""")
            expected={"body":[16,28],"h2":[30,42],"h3":[20,28],"h4":[16,28],"h5":[16,28],"h6":[13,28],"lead":[20,28],"caption":[13,21]}
            assert result["values"]==expected,(width,mode,result)
            assert result["cols"]==("4" if width<=700 else "12"),result
            assert not result["bad"] and result["scrollWidth"]<=result["vw"]+1,(width,mode,result)
            assert result["bodyWidth"]<=561 and 40<=result["h1"]<=84,result
            assert result["rail"]==("sticky" if width>1100 else "static") and result["note"]==("right" if width>1100 else "none"),result
            assert result["headingCount"]==1 and result["hasLayout"] and not errors,(result,errors)
            assert result["background"]==("rgb(255, 255, 255)" if mode=="light" else "rgb(15, 19, 20)"),result
            assert max(result["snap"])<1.1,(width,mode,result["snap"])
            if width in [390,768,1440]:
                page.screenshot(path=str(OUT/f"{mode}-{width}.png"),full_page=True)
            checks.append({"width":width,"mode":mode,"status":"PASS",**result})
            page.close()
    page=browser.new_page(java_script_enabled=False,viewport={"width":390,"height":844})
    page.route("https://fonts.googleapis.com/**",lambda r:r.abort())
    page.set_content(DOCUMENT,wait_until="load")
    assert page.locator(".prose").is_visible() and page.locator(".prose h2").count()==3
    page.close()
    browser.close()
(OUT/"results.json").write_text(json.dumps({"browser":"Chromium","fontMode":"offline fallback","viewports":checks,"noJs":"PASS"},ensure_ascii=False,indent=2),encoding="utf-8")
print(f"PASS: {len(checks)} viewport/theme combinations + no-JS")
