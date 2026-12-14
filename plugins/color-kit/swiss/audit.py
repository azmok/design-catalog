"""Run against python3 -m http.server 8000 at repository root."""
import base64, io, json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

keys=['paper','ink','primary','secondary']
cases=[dict(name=str(i+1),paper='#EDEBEB',ink='#2B2624',primary='#CE3D29',secondary='#6E6866',
            area=dict(zip(keys,[.54,.12,a,.34-a]))) for i,a in enumerate([.30,.04,.17])]
def linear(x):
    x=x/255.
    return np.where(x>.04045,((x+.055)/1.055)**2.4,x/12.92)
def lab(x):
    lms=linear(x)@np.array([[.412222,.536333,.051446],[.211903,.6807,.107397],[.088302,.281719,.629979]]).T
    return np.cbrt(lms)@np.array([[.210454,.793618,-.004072],[1.977998,-2.428592,.450594],[.025904,.782772,-.808676]]).T
def measure(data,p):
    im=Image.open(io.BytesIO(data)).convert('RGB')
    pairs=im.getcolors(im.width*im.height)
    count=np.array([n for n,c in pairs])
    rgb=np.array([list(bytes.fromhex(p[k][1:])) for k in keys])
    d=np.linalg.norm(lab(np.array([c for n,c in pairs]))[:,None]-lab(rgb),axis=2)
    labels=np.where((d.min(1)<.055)&((d==d.min(1)[:,None]).sum(1)==1),d.argmin(1),4)
    actual=np.bincount(labels,weights=count,minlength=5)/count.sum()
    err=actual[:4]-list(p['area'].values())
    lum=linear(rgb)@[.2126,.7152,.0722]+.05
    return dict(size=im.size,actual=actual.tolist(),error=err.tolist(),MAE=abs(err).mean(),
                maxError=abs(err).max(),TV=(abs(err).sum()+actual[4])/2,contrast=lum[0]/lum[1])
tabs=dict(sets='.sv>svg,.sv .work>svg',poster='.art>svg,.tile .work>svg',form='.art>svg,.tile .work>svg',article='.doc',ui='.ui')
def open_page(browser,w,h,errors,dpr=1):
    page=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=dpr,reduced_motion='reduce')
    page.set_default_timeout(60000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('requestfailed',lambda r:errors.append(r.url[:120]))
    page.on('response',lambda r:errors.append([r.status,r.url[:120]]) if r.status>=400 else None)
    if os.getenv('FONT'):
        css=''.join('@font-face{font-family:"Noto Sans JP";font-weight:'+str(n)+';src:url(data:font/woff;base64,'+base64.b64encode(Path(os.environ['FONT'].replace('400',str(n))).read_bytes()).decode()+')}' for n in [400,700])
        page.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(content_type='text/css',body=css))
    page.add_init_script("localStorage.setItem('color-kit:swiss:favorites:v1',JSON.stringify("+json.dumps(cases)+"))")
    if os.getenv("OFFLINE"):
        page.route("https://fonts.googleapis.com/**",lambda r:r.fulfill(content_type="text/css",body=""))
    page.goto('http://127.0.0.1:8000/plugins/color-kit/swiss/')
    page.evaluate("document.fonts.ready")
    return page
def ready(page,tab):
    page.wait_for_function("""t=>document.querySelector('#panel').dataset.pending!=='true' &&
    (!document.querySelector('#panel .wait')) && (t!=='poster'||[...document.querySelectorAll('#panel .art')].every(e=>e.querySelector('svg')))""",arg=tab)
    page.evaluate("""async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#panel image')].map(e=>{let i=new Image;i.src=e.href.baseVal;return i.decode()}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}""")
def audit(browser,out):
    out.mkdir(exist_ok=True,parents=True)
    errors=[]
    page=open_page(browser,1440,900,errors)
    for i,p in enumerate(cases):
        page.click(f'[data-fav="{i}"]')
        results={}
        for tab,selector in tabs.items():
            page.click('#t-'+tab)
            ready(page,tab)
            ids=page.evaluate("""t=>({sets:JSON.parse(document.querySelector('#data').textContent).sets.sets.flatMap(x=>[x.id+'-600',x.id+'-1440']),poster:[...document.querySelectorAll('[data-t]')].map(x=>x.dataset.t),form:FormKit.FORMS.map(x=>x.id)})[t]||[t]""",tab)
            if page.locator('.areas').count():
                assert page.locator('.areas').count()==len(ids)
                assert page.locator('.areas').evaluate_all('(els,a)=>els.every(e=>e.result && Math.abs(e.result.target.primary-a)<1e-6)',p['area']['primary'])
                assert page.locator('.areas').evaluate_all('els=>els.every(e=>e.result.initialLoss==null||e.result.loss<=e.result.initialLoss)')
            if not i: page.screenshot(path=out/(tab+'.png'),full_page=True)
            works=page.locator('#panel '+selector)
            assert works.count()==len(ids),(tab,works.count(),ids)
            for j,id in enumerate(ids):
                name=tab+'-'+id
                data=works.nth(j).screenshot(path=out/f'{i+1}-{name}.png')
                results[name]=measure(data,p)
                if tab=='article':
                    im=Image.open(io.BytesIO(data))
                    buf=io.BytesIO()
                    im.crop((0,0,im.width,min(im.height,900))).save(buf,'PNG')
                    results[name]['first']=measure(buf.getvalue(),p)
            if tab=='sets':
                overflow=works.evaluate_all("""els=>els.map(s=>[...s.querySelectorAll('text')].filter(t=>{
                  const b=t.getBBox(), v=s.viewBox.baseVal;
                  return b.x < -2 || b.y < -2 || b.x+b.width>v.width+2 || b.y+b.height>v.height+2
                }).map(t=>t.textContent))""")
                for name,missing in zip(ids,overflow):
                    results['sets-'+name]['overflow']=missing
            for id,info in zip(ids,page.locator('#panel .areas').evaluate_all("els=>els.map(e=>[e.dataset.status,e.result?.actual])")):
                results[tab+'-'+id]['estimate']=info
            print(i,tab,len(results),errors[:2],flush=True)
            (out/f'{i+1}.json').write_text(json.dumps(dict(palette=p,errors=errors,results=results),indent=1))
        assert not errors and len(results)==int(os.getenv("COUNT","50")),(errors,len(results))
    if os.getenv('ROTATE'):
        for w,h in [(390,844),(820,1180),(1180,820),(1440,900)]:
            page.set_viewport_size(dict(width=w,height=h))
            for tab in tabs:
                page.click('#t-'+tab)
                ready(page,tab)
                assert page.locator('.areas').count()==dict(sets=20,poster=10,form=18).get(tab,1)
                page.locator('#panel').screenshot(path=out/f'{w}-{tab}.png')
        assert not errors,errors
    page.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=getattr(pw,os.getenv('BROWSER','chromium')).launch(executable_path=os.getenv('EXECUTABLE'))
        audit(browser,Path(sys.argv[1]))
        browser.close()
