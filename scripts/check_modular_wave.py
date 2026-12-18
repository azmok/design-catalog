"""Run with Python and Playwright. Set CHROMIUM to a local executable if needed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, math, itertools, time

url = (Path(__file__).resolve().parents[1] / "spec/human/motion/modular-wave.html").resolve().as_uri()
errors = []
def visit(browser, **kwargs):
    page = browser.new_page(**kwargs)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto(url)
    return page

def check_layout(page):
    return page.evaluate("""() => {
      const issues = [];
      const items = [...document.querySelectorAll('button,summary,input')].filter(x=>x.offsetWidth);
      for(const [i,item] of items.entries()){
        const a=item.getBoundingClientRect();
        if(a.width<44 || a.height<44) issues.push(item.outerHTML.slice(0,60));
        for(const item2 of items.slice(i+1)){
          const b=item2.getBoundingClientRect();
          if(a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom) issues.push('overlap');
        }
      }
      for(const el of document.querySelectorAll('html,body,main,header,.lab,button,.stops,dd,dt,summary,p,.row,figure')){
        if(el.clientWidth && el.scrollWidth>el.clientWidth+1) issues.push(el.tagName+'.'+el.className);
      }
      return issues;
    }""")

def layout(browser):
    count=0
    for lang,theme,motion in itertools.product(['ja','en'],['light','dark'],['reduce','no-preference']):
        page=visit(browser,locale=lang,color_scheme=theme,reduced_motion=motion,is_mobile=True,has_touch=True)
        assert page.evaluate('[document.documentElement.lang,document.documentElement.dataset.theme]')==[lang,theme]
        page.locator('summary').tap()
        for w,h in [(320,640),(390,844),(768,1024),(1280,900),(844,390)]:
            page.set_viewport_size({'width':w,'height':h})
            for scale in [100,200]:
                page.evaluate("s=>document.documentElement.style.fontSize=s+'%'",scale)
                for i in ([0,1,2,3,4] if motion=='reduce' else [1,2,3]):
                    page.evaluate("i=>document.querySelectorAll('.stops button')[i].click()",i)
                    assert page.inner_text('#value')==str(i*25)
                    issues=check_layout(page)
                    assert not issues,(lang,theme,motion,w,scale,i,issues)
                    count+=1
        page.close()
    print('Layout states',count)

def geometry(page):
    coords=sorted(itertools.product(range(9),repeat=2),key=lambda p:(sum(p),p[0]))
    frames=page.evaluate("""() => {
      const slider=document.querySelector('#seek');
      return [...Array(101).keys(), ...Array(101).keys()].map((n,k)=>{
        slider.value=k>100?100-n:n;
        slider.dispatchEvent(new Event('input'));
        return Array.from(document.querySelectorAll('#blocks use'),e=>[e.x.baseVal.value,e.y.baseVal.value]);
      });
    }""")
    assert frames==frames[::-1]
    err=0
    for p,frame in enumerate(frames[:101]):
        assert len(frame)==81
        for (i,j),(x,y) in zip(coords,frame):
            local=p*45-375*math.hypot(i-4,j-4)
            h=12*(1-math.cos(math.pi*local/1125)) if 0<local<2250 else 0
            assert x==160+16*(i-j) and 14<=x<=306 and 8<=y<=208
            err=max(err,abs(40+10*(i+j)-h-y))
    assert err<.1
    print('Max Y error',err)

def controls(page):
    get=lambda: int(page.inner_text('#value'))
    snap=lambda:page.evaluate("[document.querySelector('#blocks').innerHTML,document.querySelector('#clock').textContent]")
    press=page.keyboard.press
    for el in ['lang','theme','seek']:
        press('Tab')
        assert page.evaluate("document.activeElement.id")==el
    for key,n in [('ArrowUp',1),('ArrowRight',2),('ArrowDown',1),('ArrowLeft',0),('End',100),('Home',0)]:
        press(key)
        assert get()==n
    for n in [25,50,75]:
        press('Tab')
        press('Enter')
        assert get()==n
    press('Tab')
    assert page.evaluate("document.activeElement.id")=='toggle'
    press('Space')
    page.wait_for_timeout(180)
    press('Space')
    assert 75<get()<100
    page.locator('.stops button').nth(2).click()
    before=snap()
    page.wait_for_timeout(2000)
    assert before==snap() and get()==50
    for sel in ['#theme','#lang']:
        page.click(sel)
        assert before==snap()
    page.click('#toggle')
    started=time.perf_counter()
    page.wait_for_function("document.querySelector('#value').textContent==='100'")
    elapsed=time.perf_counter()-started
    assert 2.10<elapsed<2.60 and page.inner_text('#verb')=='Replay'
    page.wait_for_timeout(150)
    assert get()==100
    print('Resume from 50%, seconds',round(elapsed,3))
    page.click('#toggle')
    page.wait_for_timeout(300)
    assert 0<get()<20
    box=page.locator('#seek').bounding_box()
    page.mouse.move(box['x']+box['width']*.7,box['y']+22)
    page.mouse.down()
    page.mouse.move(box['x']+box['width']*.33,box['y']+22,steps=6)
    page.mouse.up()
    before=snap()
    page.wait_for_timeout(140)
    assert 30<=get()<=36 and before==snap()
    page.evaluate("""()=>{ for(let i=0;i<21;i++) document.querySelector('#toggle').click() }""")
    page.wait_for_timeout(120)
    page.evaluate("""()=>{window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('pageshow'))}""")
    before=snap()
    page.wait_for_timeout(160)
    assert before==snap() and page.inner_text('#verb')=='Resume'
    page.click('#reset')
    assert get()==0
    page.click('#toggle')
    page.wait_for_timeout(800)
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_selector('#seek',state='hidden')
    assert get()==25 and page.locator('.stops button:visible').count()==5
    for n in range(5):
        page.locator('.stops button').nth(n).click()
        assert get()==n*25 and page.inner_text('#note')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_selector('#seek')
    assert get()==100
    page.click('#reset')
    print('Keyboard, drag, media, pagehide, focus and replay OK')

def touch(browser):
    page=visit(browser,locale='ja',viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.locator('#toggle').tap()
    page.wait_for_timeout(200)
    box=page.locator('#seek').bounding_box()
    session=page.context.new_cdp_session(page)
    for action,f in [('touchStart',.5),('touchMove',.75),('touchMove',.68),('touchEnd',0)]:
        points=[{'x':box['x']+box['width']*f,'y':box['y']+22}] if f else []
        session.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':points})
        page.wait_for_timeout(50)
    v=page.inner_text('#value')
    page.wait_for_timeout(220)
    assert 65<=int(v)<=72 and page.inner_text('#value')==v,(v,page.inner_text('#value'))
    print('Touch drag',v)
    page.close()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    print('Chromium',browser.version)
    page=visit(browser,locale='ja',viewport={'width':1280,'height':900})
    geometry(page)
    controls(page)
    page.close()
    touch(browser)
    layout(browser)
    assert not errors,errors
    browser.close()
