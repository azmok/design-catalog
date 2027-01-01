"""部品の移動・並べ替え（plugins/placement）と、Atlas の線・Measure（DC#026）を WebKitGTK で通す短い検査（クラやん claude-code 2027-01-01・DC#024）。
  要る物：apt の webkit2gtk-driver と xvfb（Linux だけ）。実機の Safari の代わりにはならない。全部の試験は test_placement.py（Chromium）
  使い方：python3 scripts/test_placement_webkit.py"""
import json,subprocess,sys,time,urllib.request,os,functools,threading,http.server
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
X=subprocess.Popen(['Xvfb',':77','-screen','0','1600x1200x24'],stderr=subprocess.DEVNULL);time.sleep(1)
env=dict(os.environ,DISPLAY=':77',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',LIBGL_ALWAYS_SOFTWARE='1');env.pop('HTTPS_PROXY',None)
D=subprocess.Popen(['WebKitWebDriver','--port=4477'],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def call(m,p,b=None):
    r=urllib.request.Request('http://127.0.0.1:4477'+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
    try:return json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r,timeout=60))['value']
    except urllib.error.HTTPError as e:raise RuntimeError(e.read().decode()[:600])
try:
    import glob
    mb=glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]
    s=call('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':mb,'args':['--automation']}}}});B='/session/'+s['sessionId'];print(s['capabilities'].get('browserVersion'))
    js=lambda c,*a:call('POST',B+'/execute/sync',{'script':c,'args':list(a)})
    def act(kind,pts,key=None):
        A=[{'type':'pointerMove','duration':0,'x':round(pts[0][0]),'y':round(pts[0][1])},{'type':'pointerDown','button':0}]+[{'type':'pointerMove','duration':20,'x':round(x),'y':round(y)} for x,y in pts[1:]]+[{'type':'pointerUp','button':0}]
        call('POST',B+'/actions',{'actions':[{'type':'pointer','id':kind,'parameters':{'pointerType':kind},'actions':A}]})
    def key(*ks):call('POST',B+'/actions',{'actions':[{'type':'key','id':'k','actions':[{'type':t,'value':k} for k in ks for t in('keyDown','keyUp')]}]})
    call('POST',B+'/window/rect',{'width':1300,'height':1000})
    def load():
        call('POST',B+'/url',{'url':f'http://127.0.0.1:{srv.server_port}/apps/article-editor/index.html'})
        for _ in range(60):
            if js('return !!(window.ArticleEditor&&ArticleEditor.ready)'):break
            time.sleep(.5)
        time.sleep(1.5)
    load();print('幅',js('return innerWidth'),'moveBefore',js('return !!Element.prototype.moveBefore'))
    P='#article > section:nth-of-type(1) > p:nth-of-type(1)'
    sel=lambda q:(js("setTool('select');pickEl(document.querySelector(arguments[0]));document.querySelector(arguments[0]).scrollIntoView({block:'center',behavior:'instant'})",q),time.sleep(.4))
    at=lambda q,dx=60,dy=12:js("const r=document.querySelector(arguments[0]).getBoundingClientRect();return [r.left+arguments[1],r.top+arguments[2]]",q,dx,dy)
    off=lambda:js("return Object.values(Object.values(ArticleEditor.state().placement.widths)[0]?.offsets||{})")
    ok=[]
    def t(n,c,i=''):ok.append(c);print('PASS' if c else 'FAIL',n,i)
    sel(P);js("document.querySelector('#pl-panel [aria-label=\"線に吸着\"] button:last-child').click()")
    x,y=at(P)
    for k in ('mouse','touch'):
        b=off()
        try:act(k,[(x,y),(x+10,y+8),(x+25,y+20),(x+40,y+30)])
        except RuntimeError as e:print('未確認',k,str(e)[:150]);continue
        time.sleep(.3);o=off();d=[o[0]['x']-(b[0]['x'] if b else 0),o[0]['y']-(b[0]['y'] if b else 0)] if o else None
        t(k+' で動かす',d==[40,30],d);x,y=at(P)
    b=off()[0];h=at('.pl-handle',22,22);act('mouse',[h,(h[0]+10,h[1]),(h[0]+20,h[1]+20),(h[0]+40,h[1]+40)]);time.sleep(.3);o=off()[0];t('微調整 4:1',(o['x']-b['x'],o['y']-b['y'])==(10,10),o)
    js("document.activeElement.blur()");b=o;key('\ue014','\ue014');o=off()[0];t('矢印',o['x']-b['x']==2,o)
    t('CSS の translate',js("return getComputedStyle(document.querySelector(arguments[0])).translate",P).startswith(str(o['x'])+'px'))
    js("[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent==='並べ替え').click()")
    T="return [...document.querySelectorAll('#article h2')].map(e=>e.textContent)"
    h0=js(T);sel('#article > section:nth-of-type(1) > h2');js("document.activeElement.blur()");key('\ue015');key('\ue007');time.sleep(.5);h1=js(T);t('章の並べ替え',h1[:2]==[h0[1],h0[0]],h1[:2])
    t('目次',js("return [...document.querySelectorAll('.toc ol a')].map(e=>e.textContent)")[:2]==h1[:2])
    js("window.saved=null;const r=new FileReader();r.onload=()=>saved=r.result;const C=URL.createObjectURL;URL.createObjectURL=b=>{const r=new FileReader();r.onload=()=>window.saved=r.result;r.readAsText(b);return C.call(URL,b)};HTMLAnchorElement.prototype.click=()=>{}")
    for i in ('#xresp','#xfix'):
        js("window.saved=null;document.querySelector(arguments[0]).click()",i)
        for _ in range(40):
            if js('return !!window.saved'):break
            time.sleep(.4)
        r=js("const f=document.createElement('iframe');f.id='probe';f.className='ui';f.style.cssText='position:fixed;left:0;top:0;width:1200px;height:800px';f.srcdoc=window.saved||'';document.body.append(f);return (window.saved||'').length+':'+document.querySelector('#xmsg').textContent");time.sleep(1.5)
        q=js("const d=document.querySelector('#probe').contentDocument;const o=[[...d.querySelectorAll('#article h2')].map(e=>e.textContent),d.documentElement.scrollWidth-d.documentElement.clientWidth,d.querySelectorAll('script').length];document.querySelector('#probe').remove();return o")
        t('書き出し '+i,q[0]==h1 and q[1]<=1 and (i=='#xresp' or q[2]==0),[r[:60],q[1:]])
    st=js("return JSON.stringify(ArticleEditor.state().placement)");load();t('開き直し',js("return JSON.stringify(ArticleEditor.state().placement)")==st and js(T)==h1)
    js("[...document.querySelectorAll('#pl-panel button')].find(b=>b.textContent==='余白').click();document.querySelector('#pl-panel [aria-label=\"線に吸着\"] button:last-child').click()")
    L='#article section>ol';tops=lambda:js("return [...document.querySelector(arguments[0]).children].map(e=>Math.round((e.getBoundingClientRect().top+scrollY)*10)/10)",L)
    for n,want,name in ((1,[20]*4,'余白：リスト全体'),(3,[0,10,20,30],'余白：項目の間')):
        q=L+f'>li:nth-child({n})';sel(q);js("document.activeElement.blur()");a=tops();x,y=at(q,30,10);act('mouse',[(x,y),(x,y+8),(x,y+14),(x,y+20)]);time.sleep(.5);b=tops();t(name,[round(j-i,1) for i,j in zip(a,b)]==want,[a,b])
    # Atlas の線と Measure（DC#026）：線を変えても動かない・別の測り方と数が合う・見えている線にだけ吸着する。測り方は test_atlas_grid.py と同じ物
    sys.path.insert(0,os.path.join(ROOT,'scripts'))
    try:from test_atlas_grid import GEO,PARTS,PROBE,PROSE,AUDIT
    except ImportError as e:print('未確認 Atlas：',e);GEO=None
    if GEO:
        fn=lambda c,a:js('return ('+c+')(arguments[0])',a);press=lambda q:(js("document.querySelector(arguments[0]).click()",q),time.sleep(.5))
        js("localStorage.clear();window.onpagehide=null");load();js("showDock(true);setTab('grid')");time.sleep(.6);g0=fn(GEO,PARTS);diff=[]
        for q in ('#at-style [data-v=atlas]','#gd-cdiv [data-v="12"]','#at-y [data-v="12"]','#at-cg','#at-rg','#at-text','#at-text','#at-small'):
            press(q);g1=fn(GEO,PARTS);diff+=[(q,a,b) for a,b in zip(g0,g1) if a!=b][:2]+([(q,len(g0),len(g1))] if len(g0)!=len(g1) else [])
        t('Atlas：線を変えても動かない',not diff and len(g0)>300,diff[:3]);t('Atlas：線の絵',js("return document.querySelectorAll('#atlas-grid [data-layer]').length")>=5)
        own,got=fn(PROBE,PROSE),fn(AUDIT,PROSE);ref={}
        for p in own:ref.setdefault((p['tag'],p['text']),[]).append(p)
        n,bad=0,[]
        for r in got['rows']:
            p=ref[(r['tag'],r['text'])].pop(0)
            if p['miss']:continue
            n+=len(p['y']);
            if len(p['y'])!=len(r['y']) or any(abs(a-b)>.1 for a,b in zip(p['y'],r['y'])):bad.append((r['text'],p['y'][:3],r['y'][:3]))
        t('Measure：別の測り方と同じ',n>60 and not bad,[n,bad[:3]])
        sel(P);js("document.querySelector('#pl-panel [aria-label=\"線に吸着\"] button:first-child').click()");w=js("const g=atLayout();return g.cw+g.gap");b=off();x,y=at(P);d=round(w)-4
        act('mouse',[(x,y),(x+d/2,y),(x+d,y)]);time.sleep(.4);o=off();t('見えている Column に吸着',len(o)==1 and abs(o[0]['x']-w)<.6,[o,w])
    call('DELETE',B);print('失敗',ok.count(False));sys.exit(1 if ok.count(False) or len(ok)<10 else 0)
finally:D.terminate();X.terminate()
