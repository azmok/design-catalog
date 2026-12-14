"""Browser regression with rotation, input races and the actual saved-palette path."""
from audit import open_page, cases, ready, tabs
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys

def exercise(browser,out):
    errors=[]
    for i,color in enumerate(['#37308E','#FFFF00','#151515','#FFFFFF','#000000','#2B2624','#CE3D29']):
        cases.append(dict(cases[0],name='extra'+str(i),primary=color,
                          secondary='#F0524B',area=None if i==6 else cases[0]['area']))
    page=open_page(browser,390,844,errors,2)
    page.set_default_timeout(60000)
    click=page.click
    for i,(w,h) in enumerate([(390,844),(820,1180),(1180,820),(1440,900)]):
        page.set_viewport_size(dict(width=w,height=h))
        click(f'[data-fav="{i}"]')
        for tab in tabs:
            click('#t-'+tab)
            ready(page,tab)
            n=page.locator('.work>svg').count()
            assert n==dict(sets=20,poster=10,form=18).get(tab,0),(tab,n,errors)
            assert page.evaluate("document.querySelector('#panel').scrollWidth<=document.querySelector('#panel').clientWidth+1"),(tab,w)
            if tab in ['article','ui']:
                page.locator('.doc,.ui').screenshot(path=out/f'{w}-{tab}.png',scale='css')
            print(w,tab,flush=True)
    for i in range(4,len(cases)):
        for tab in ['article','ui','sets','form','poster']:
            click(f'[data-fav="{i}"]')
            click('#t-'+tab)
            ready(page,tab)
            assert page.locator('.areas').evaluate_all('(els,color)=>els.length>0 && els.every(e=>e.result?.colors.primary===color)',cases[i]['primary']),(tab,i)
            if i==8: assert not page.locator('.areas:not([data-status="Unmeasured"])').count()
            if i==9: assert page.locator('.areas').first.evaluate('e=>e.result.target===null')
        print('extra',i,flush=True)
    click('#t-ui')
    page.fill('#hex','#f30')
    page.press('#hex','Enter')
    click('#again')
    assert page.input_value('#hex')=='#FF3300'
    page.fill('#picker','#37308e')
    page.dispatch_event('#picker','change')
    page.fill('#hex','#CE3D29')
    click('#fix')
    for level in [15,50,85,0,100]:
        if level in [0,100]:
            page.fill('#tension',str(level))
            page.dispatch_event('#tension','change')
        else: click(f'[data-level="{level}"]')
        assert page.input_value('#hex')=='#CE3D29'
    click('#save')
    click('#release')
    page.fill('#hue','165')
    page.dispatch_event('#hue','change')
    click('[data-pick="1"]')
    click('[data-fav="0"]')
    ready(page,'ui')
    assert page.locator('.areas').evaluate("e=>e.result.colors.primary")== '#CE3D29'
    for mode in ['light','dark','auto']:
        click(f'[data-mode="{mode}"]')
        image=page.locator('.ui').screenshot(scale='css')
        if mode=='light': original=image
        else: assert original==image,mode
    b=page.locator('.ui .b').first
    b.hover()
    b.focus()
    page.mouse.down()
    assert b.evaluate("e=>e.matches(':active')")
    page.mouse.up()
    assert page.locator('.ui .b').last.is_disabled()
    page.locator('[data-use]').first.click()
    ready(page,'ui')
    click('#t-poster')
    page.evaluate("()=>[1,2,1,3,2].forEach(i=>document.querySelectorAll('[data-fav]')[i].click())")
    ready(page,'poster')
    assert page.locator('.areas').evaluate_all('els=>els.length===10&&els.every(e=>e.result.target.secondary>.29)')
    print('controls OK',errors,flush=True)
    assert not errors
    page.close()
if __name__=='__main__':
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=getattr(pw,os.getenv('BROWSER','chromium')).launch(executable_path=os.getenv('EXECUTABLE'))
        exercise(browser,out)
        browser.close()
