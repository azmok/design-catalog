"""Run with Python and Playwright. Set CHROMIUM to a local executable if needed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, math, itertools, time, json

url = (Path(__file__).resolve().parents[1] / "spec/human/motion/modular-wave.html").resolve().as_uri()
errors = []
def visit(browser, route='#b11', **kwargs):
    page = browser.new_page(**kwargs)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto(url+route)
    return page

def check_layout(page):
    return page.evaluate("""() => {
      const issues = [];
      const items = [...document.querySelectorAll('button,summary,input,a')].filter(x=>x.offsetWidth);
      for(const [i,item] of items.entries()){
        const a=item.getBoundingClientRect();
        if(a.width<44 || a.height<44) issues.push(item.outerHTML.slice(0,60));
        for(const item2 of items.slice(i+1)){
          const b=item2.getBoundingClientRect();
          if(a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom) issues.push('overlap');
        }
      }
      for(const el of document.querySelectorAll('html,body,main,header,.lab,button,.stops,dd,dt,summary,p,.row,figure,nav,a,.cards,#meter')){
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
                for i in range(5):
                    page.evaluate("i=>document.querySelectorAll('.stops button')[i].click()",i)
                    assert page.inner_text('#value')==str(i*25)
                    issues=check_layout(page)
                    assert not issues,(lang,theme,motion,w,scale,i,issues)
                    count+=1
                for view in ['all','c03','e04','b11']:
                    page.evaluate("v=>{location.hash=v;route()}",view)
                    issues=check_layout(page)
                    assert not issues,(lang,theme,motion,w,scale,view,issues)
                    if view=='all':
                        for query in ['wave','progress','button scroll','map zoom']:
                            page.evaluate("q=>{finder.value=q;finder.dispatchEvent(new Event('input'))}",query)
                            issues=check_layout(page)
                            assert not issues,(lang,theme,motion,w,scale,query,issues)
                            count+=1
                        page.evaluate("()=>{finder.value='';finder.dispatchEvent(new Event('input'))}")
                    if view!='b11':
                        count+=1
                assert page.locator('#toggle:visible,#reset:visible,#seek:visible,.stops button:visible').count()==8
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
    for el in ['lang','theme','nav-all','nav-b11','nav-e04','nav-c03','seek']:
        press('Tab')
        assert page.evaluate("document.activeElement.id")==el
    for key,n in [('ArrowUp',1),('ArrowRight',2),('ArrowDown',1),('ArrowLeft',0),('End',100),('Home',0)]:
        press(key)
        assert get()==n
    for n in [0,25,50,75,100]:
        press('Tab')
        press('Enter')
        assert get()==n
    page.locator('.stops button').nth(3).click()
    press('Tab')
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
    start=get()
    page.wait_for_timeout(150)
    assert get()>start and page.locator('.stops button:visible').count()==5
    page.click('#toggle')
    assert page.inner_text('#verb')=='Resume'
    page.focus('#seek')
    press('ArrowRight')
    assert page.inner_text('#verb')=='Resume'
    for n in range(5):
        page.locator('.stops button').nth(n).click()
        assert get()==n*25 and page.inner_text('#note')
    page.click('#toggle')
    page.wait_for_timeout(140)
    assert 0<get()<100
    page.click('#reset')
    page.locator('.stops button').last.click()
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_selector('#seek')
    assert get()==100
    page.click('#reset')
    print('Keyboard, drag, media, pagehide, focus and replay OK')

def touch(browser):
    page=visit(browser,locale='ja',viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    assert page.locator('.stops button:visible').count()==5
    page.locator('#toggle').tap()
    page.wait_for_timeout(200)
    assert int(page.inner_text('#value'))>0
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
    page.tap('#nav-c03')
    page.wait_for_selector('#tryPress')
    page.tap('#tryPress')
    assert page.inner_text('#count')=='1'
    b=page.locator('#tryPress').bounding_box()
    for action,x in [('touchStart',190),('touchMove',30),('touchEnd',0)]:
        points=[{'x':x,'y':b['y']+40}] if x else []
        session.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':points})
        page.wait_for_timeout(60)
    assert page.inner_text('#count')=='1'
    page.tap('#nav-b11')
    page.wait_for_selector('#seek')
    assert page.inner_text('#value')==v
    page.close()

def examples(browser,mode):
    page=visit(browser,locale='en',viewport={'width':390,'height':844},reduced_motion=mode)
    page.locator('.stops button').last.click()
    assert page.inner_text('#verb')=='Replay'
    page.click('#toggle')
    page.wait_for_timeout(180)
    assert 0<int(page.inner_text('#value'))<100
    page.click('#nav-all')
    page.wait_for_selector('#view-all')
    frozen=page.text_content('#clock')
    page.click('.cards a[href="#e04"]')
    page.wait_for_selector('#meter')
    assert page.evaluate('[0,600,1200,300].map(x=>measure(x,1200).percent)')==[0,50,100,25]
    assert page.evaluate('measure(300,1500).percent===20 && measure(0,2)===null')
    assert page.evaluate('measure(-1,1200).percent===0 && measure(1202,1200).percent===100')
    for pct in (0,50,100,25):
        page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',pct)
        page.wait_for_function("p=>document.querySelector('#scrollValue').innerText==='Page position '+p+'%'",arg=pct)
        assert page.is_visible('#track')
        assert abs(page.evaluate("parseFloat(document.querySelector('#fill').style.transform.slice(7))")-pct/100)<.002
    y=page.evaluate('scrollY')
    page.evaluate("document.querySelector('article').style.paddingBottom='500px'")
    page.wait_for_function("document.querySelector('#scrollValue').innerText!=='Page position 25%'")
    page.go_back()
    page.wait_for_selector('#view-all')
    page.go_forward()
    page.wait_for_selector('#view-e04')
    assert abs(page.evaluate('scrollY')-y)<=1
    page.click('#toStart')
    page.click('#nav-b11')
    page.wait_for_selector('#seek')
    assert page.text_content('#clock')==frozen and page.inner_text('#verb')=='Resume'
    page.click('#nav-c03')
    page.wait_for_selector('#tryPress')
    box=page.locator('#tryPress').bounding_box()
    def total():
        return int(page.inner_text('#count'))
    def start():
        page.mouse.move(box['x']+20,box['y']+20)
        page.mouse.down()
        assert page.inner_text('#pressState')=='Pressed'
    start()
    page.mouse.move(4,box['y']+20)
    page.mouse.up()
    assert total()==0
    start()
    page.mouse.move(5,box['y']+10)
    page.mouse.move(box['x']+30,box['y']+10)
    page.mouse.up()
    assert total()==1
    start()
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.mouse.up()
    assert total()==1
    page.focus('#tryPress')
    page.keyboard.press('Space')
    assert total()==2
    page.keyboard.down('Enter')
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    assert total()==3
    start()
    page.evaluate("document.querySelector('#tryPress').disabled=true")
    page.mouse.up()
    page.evaluate("document.querySelector('#tryPress').disabled=false")
    assert total()==3
    page.evaluate("document.querySelector('#tryPress').click()")
    assert total()==4
    page.click('#lang')
    page.click('#theme')
    assert total()==4
    page.reload()
    page.wait_for_selector('#tryPress')
    assert total()==0
    page.close()
    print(mode,'scroll, history and button OK')

def discovery(browser):
    # Labels are provisional. Check each one against the project's taxonomy,
    # without adding entries to the catalog.
    data=json.loads((Path(__file__).resolve().parents[1]/'spec/ai/taxonomy.json').read_text())
    paths={(p['id'],b['name'],g['name']) for p in data['pillars']
           for b in p['branches'] for g in b.get('children',[])}
    cases=[
        ('順番に動かしたい','b11'),('時間差で表示','b11'),('波を広げる','b11'),
        ('stagger','b11'),('one by one','b11'),('Ｂ１１','b11'),('Modular Wave','b11'),
        ('記事の現在地を伝えたい','e04'),('どこまで読んだか','e04'),('スクロール位置','e04'),
        ('How far have I scrolled?','e04'),('page position','e04'),('Ｅ０４','e04'),('Scroll Progress','e04'),
        ('押した手応えを返したい','c03'),('押下を取り消す','c03'),('ボタンの反応','c03'),
        ('tap feedback','c03'),('press / release','c03'),('Ｃ０３','c03'),('click','c03'),
        ('波とボタン','b11 c03'),('scroll or press','e04 c03'),(' ','b11 e04 c03'),
        ('進捗',''),('progress',''),('タスクの完了率',''),('読了を判定したい',''),
        ('記事を読み終えたか',''),('task progress',''),('mark as read',''),('download progress',''),
        ('save button success',''),('読み込み中',''),('impression',''),('map zoom',''),
        ('順次表示','b11'),('記事の読了',''),('ボタンで送信',''),('article','e04'),
        ('保存ボタンの押した感じ','c03'),('送信ボタンをタップ','c03'),('save button press','c03'),
    ]
    for locale in ['ja','en']:
        page=visit(browser,route='',locale=locale,viewport={'width':390,'height':844},
                   has_touch=True,is_mobile=True,reduced_motion='reduce')
        assert page.locator('#view-all').is_visible()
        groups=page.evaluate('Object.values(purposes).map(p=>p.group)')
        assert len(groups)==3 and all(tuple(g) in paths for g in groups)
        for query,expected in cases:
            page.fill('#query',query)
            visible=page.locator('#matches a:visible').evaluate_all("links=>links.map(a=>a.hash.slice(1)).join(' ')")
            assert visible==expected,(query,visible,expected)
            assert page.is_visible('#suggestions')== (not expected)
        page.fill('#query','progress')
        page.tap('#suggestions [data-example=e04]')
        assert page.locator('#matches a:visible').count()==1
        saved=page.input_value('#query')
        page.tap('#lang')
        page.tap('#theme')
        assert page.input_value('#query')==saved
        page.tap('#matches a:visible')
        page.wait_for_selector('#meter')
        page.go_back()
        page.wait_for_selector('#query')
        assert page.input_value('#query')==saved
        page.tap('#clearSearch')
        assert page.locator('#matches a:visible').count()==3
        page.fill('#query','feedback')
        page.press('#query','Enter')
        page.wait_for_selector('#tryPress')
        page.tap('#tryPress')
        assert page.inner_text('#count')=='1'
        page.tap('#nav-all')
        page.wait_for_selector('#query')
        assert page.input_value('#query')=='feedback'
        page.press('#query','Escape')
        assert page.input_value('#query')==''
        page.tap('#matches a[href="#b11"]')
        page.wait_for_selector('#toggle')
        page.tap('#toggle')
        page.wait_for_timeout(180)
        assert 0<int(page.inner_text('#value'))<100
        page.close()
    print('Lookup',len(cases),'cases in both languages, three taxonomy paths, history, clear, Enter, Escape and touch OK')


with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    print('Chromium',browser.version)
    page=visit(browser,locale='ja',viewport={'width':1280,'height':900})
    discovery(browser)
    geometry(page)
    controls(page)
    page.close()
    touch(browser)
    for mode in ['reduce','no-preference']:
        examples(browser,mode)
    layout(browser)
    assert not errors,errors
    browser.close()
