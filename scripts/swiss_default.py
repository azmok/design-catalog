# -*- coding: utf-8 -*-
"""Swiss Default の土台の書き出し（クラやん・2026-12-13）。設計：spec/ai/swiss-default-plan.md の Ph1。

正本は apps/article-editor/index.html。ここは、その中の「ほかの型にも使う部分（土台）」だけを抜いて、
design-systems/visual-design/swiss-design/default/ に書き出す中身を作る。書くのは scripts/build_apps.py。

  swiss-default.css  文字・グリッド・本文・題の帯・配色の役割
  swiss-default.js   画面幅からの文字の計算（swiss-type）・図の幅・表・縦の吸着
  head.html          フォントの link＋CSS＋JS を1つにまとめた、<head> に貼れる形
  swiss-elements.css フォーム・ボタン・進み具合・ダイアログの見た目（要る時だけ足す。#018）
  swiss-elements.js  範囲のつまみの塗りと、数の ± ボタン（同上）
  swiss-mixed.js     混植の字間と大きさの補正（欧文 Roboto Mono・仮名・漢字の拡大率）。Article Editor の画面と同じ文字の幅にする
  tokens.json        AI が読む用（色の役割・文字の段階・行送りの単位・グリッド・フォント）
  hero-poster.html   記事の型の冒頭の図の見本（scripts/article_html.py が使う。移行用）
  README.md          使い方・大きさ・仕分け

書き出しは生成物。手で直さない（python scripts/build_apps.py で作り直す。--check で書き出し忘れを止める）。
"""
import json, re

EDITOR = 'apps/article-editor/index.html'
OUT = 'design-systems/visual-design/swiss-design/default'
NOTE = '生成物：scripts/build_apps.py（scripts/swiss_default.py）が apps/article-editor/index.html から書き出す。手で直さない'


def one(pattern, source, what):
    hits = re.findall(pattern, source, re.S)
    if len(hits) != 1:
        raise SystemExit(f'Swiss Default の書き出し：{what} がちょうど1つではない（{len(hits)}）。Article Editor の形が変わった')
    return hits[0]


def inner(tag, start, s, what):
    """<tag + start ... </tag> の中身（start は開きタグの残り。正規表現）"""
    return one('<' + tag + start + r'(.*?)</' + tag + '>', s, what)


def css_parts(s):
    """土台の CSS。並びは Article Editor の中の順（カスケードを変えない）"""
    parts = [
        ('base：変数・文字の段階・グリッドの土台', inner('style', ' data-export="base">', s, 'data-export="base"')),
        ('題の帯（.hero）', inner('style', r'>(?=\s*\.hero\{)', s, '.hero の style')),
        ('記事の段組み（.art・目次・本文の段）', inner('style', r'>(?=\s*\.art\{)', s, '.art の style')),
        ('layout：行長とメディアの幅', inner('style', ' data-export="layout">', s, 'data-export="layout"')),
        ('prose：本文の要素（見出し・表・注・コード…）', inner('style', ' data-export="prose">', s, 'data-export="prose"')),
        ('取り込んだ記事（Noe）の図・表・コードの受け皿', inner('style', ' id="noe-css">', s, 'id="noe-css"')),
    ]
    colors = one(r'<style id="article-colors">(.+?)\.site search button,', s, 'article-colors の帯・図の色')
    poster = one(r'\n(\.hero \.poster svg\{[^\n]+)', s, '.hero .poster svg の行')
    parts.append(('色の役割を帯・冒頭の図へ', colors + poster))
    return parts


# DEF のうち、編集の画面だけで使う項目（#017）。読むページには出さない
EDIT_ONLY = ",bl:true,blP:true,blH:true,unit:'line',band:true,to:'text',fit:'all',os:false,oe:false,lv:{h1:true,h2:true,h3:true,h4:true,h5:true,h6:true},eg:{p:'base',h1:'base',h2:'base',h3:'base',h4:'base',h5:'base',h6:'base'},v:3,mod:'page',ov:{}"
# 横罫線の表示と濃さも編集の画面だけの話。読むページには、隠した値で出す
SHOWN = ('base:true,rows:false', 'base:false,rows:false'), ('a:15,', 'a:35,')


def defaults(s):
    """const DEF={...}; を JSON にする（キーに引用符を足し、' を " に）"""
    src = one(r'\nconst DEF=(\{primary:[^\n]+\});', s, 'const DEF')
    js = re.sub(r'([{,])([A-Za-z_]\w*):', r'\1"\2":', src).replace("'", '"')
    return src, json.loads(js)


def palette_css(s, D):
    """配色：Article Editor の既定（DEF）と、リンクの色の作り方（grVal）。ページは :root の --band・--or を上書きして選ぶ"""
    tpl = one(r'\nconst grVal=h=>`([^`]+)`;', s, 'const grVal')
    gr = tpl.replace('${h}', 'var(--band)')
    return (':root{--band:%s;--or:%s;--gr:%s}' % (D['primary'], D['accent'], gr)), gr


# 読むページの縦の吸着（上端だけ）。もとは Article Editor の snapSections。編集の側は #017（2026-12-27）で文字の基準線・要素ごとの設定が付いたので、
# 読むページの動きを変えないよう、軽い版をここに置く
SNAP = r'''function snapSections(){
  const els=[...document.querySelectorAll('body>header,body>main,body>section,body>footer,.prose h2,.prose h3'+(S.lay.gridSync&&S.lay.type!=='legacy'?',.prose section>p':''))];
  /* 吸着をやり直すあいだ画面が動かないように（クラやん 2026-12-08）：画面の上から3割の所の要素の位置を覚えて戻す。ブラウザのスクロール固定（overflow-anchor）はこの間だけ止める */
  const de=document.documentElement,at=document.elementFromPoint(innerWidth/2,innerHeight*.3),an=at&&scrollY>=1?{el:at,y:at.getBoundingClientRect().top}:null;de.style.overflowAnchor='none';
  for(const e of snapped.keys())e.style.marginTop=snapped.get(e);
  snapped.clear();
  if(S.pg.snap&&!disabledGrid()){const B=S.pg.B,off=S.pg.off;for(const e of els){const top=e.getBoundingClientRect().top+scrollY,rem=((top-off)%B+B)%B;if(rem>.5&&B-rem>.5){const m=parseFloat(getComputedStyle(e).marginTop)||0;snapped.set(e,e.style.marginTop);e.style.marginTop=(m+B-rem)+'px'}}}
  if(an&&an.el.isConnected){const d=an.el.getBoundingClientRect().top-an.y;if(Math.abs(d)>.5)scrollBy(0,d)}requestAnimationFrame(()=>{de.style.overflowAnchor=''});
  
}
const snapLater=()=>{clearTimeout(snapLater.k);snapLater.k=setTimeout(snapSections,90)};'''


def js_source(s, def_src):
    def_src = def_src.replace(EDIT_ONLY, '')
    for a, b in SHOWN:
        assert a in def_src, a
        def_src = def_src.replace(a, b)
    init = """{
const DEF=%s;
const S=DEF,root=document.documentElement,article=document.querySelector('.prose');
%s
if(article){
S.lay.m=parseFloat(getComputedStyle(article.parentElement).getPropertyValue('--m'))||S.lay.m; /* 密度：ページの .art{--m:40} を活かす */
root.dataset.mw=S.lay.mw;root.dataset.mal=S.lay.al;
article.parentElement.style.setProperty('--m',S.lay.m);
article.style.setProperty('--fhm',S.lay.h);
}
window.swissTypeState=()=>S.lay;
window.swissTypeGrid=v=>{if(S.lay.gridSync)S.pg.B=v.q};
const snapped=new Map(),disabledGrid=()=>false;
%s
window.swissTypeRefresh=snapLater;
addEventListener('load',snapLater);
}""" % (def_src, one(r'\n(const r2=[^\n]+;)', s, 'const r2'), SNAP)
    pieces = [
        ('1. 既定値と縦の吸着（Article Editor の DEF・snapSections）', init),
        ('2. 図の幅（figures）', inner('script', r'>(?=\s*/\* ---------- figures:)', s, 'figures の script')),
        ('3. 表（plugins/table-fit）', inner('script', ' data-plugin="table-fit">', s, 'data-plugin="table-fit"')),
        ('3b. 表を当てる', inner('script', r'>(?=/\* 表：plugins/table-fit)', s, 'TableFit.auto の script')),
        ('4. 画面幅からの文字と行送り（swiss-type）', inner('script', ' id="swiss-type">', s, 'id="swiss-type"')),
    ]
    return f'/* {NOTE}。 */\n' + wrap(pieces), dict(pieces)


def wrap(pieces):
    """<head> に貼っても動くように、本文ができてから走らせる（本文の最後に置いても同じ）"""
    body = '\n'.join(f'/* ===== {t} ===== */\n{c.strip()}' for t, c in pieces)
    if '</script' in body.lower():
        raise SystemExit('Swiss Default の JS に </script が入っているので HTML に埋め込めない')
    return ("(function(run){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run()})(function(){\n"
            f'{body}\n}});\n')


# 書体と影は、記事エディターの値を使わず、あずまの既定（spec/ai/azuma-defaults.json）にそろえる（あずま 2026-12-27）
FONT = '"Roboto Mono","Zen Kaku Gothic New","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,system-ui,sans-serif'
MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"Zen Kaku Gothic New",monospace'  # 欧文のコード書体は未決定なので今のまま。和文だけ Zen
FONT_HREF = 'https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;700&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap'


def azuma_css():
    with open('plugins/neu-kit/shadow.css', encoding='utf-8') as f:
        shadow = f.read().strip()
    return f"""{shadow}
:root{{--jp:{FONT};--lat:var(--jp);--mono:{MONO};font-synthesis-weight:none}}
/* 影：図・写真＝2段目、表・コード＝1段目。文字だけの段落・見出し・罫には付けない */
.prose :is(figure>:is(img,picture,video),figure>a>img){{box-shadow:var(--sh-2)}}
.prose figure:has(>svg){{background:var(--bg);box-shadow:var(--sh-2)}}
.prose pre:not(.ui *){{box-shadow:inset 3px 0 0 var(--ink),var(--sh-1)}}
.prose .tbl{{background:light-dark(#fff,color-mix(in srgb,var(--bg) 90%,#fff));box-shadow:var(--sh-1)}}
.prose .tbl caption{{padding-inline:var(--b)}}.prose .tbl tr>:first-child{{padding-left:var(--b)}}.prose .tbl tr>:last-child{{padding-right:var(--b)}}
.hero .poster svg{{filter:drop-shadow(0 12px 18px rgb(0 0 0/.28))}}
@media print{{.prose :is(figure,pre,.tbl,img){{box-shadow:none}}}}"""


def palettes():
    """選んだ6配色（plugins/color-kit/swiss/style.json の chosen）を、土台の --band（墨の色）と --or（強い色）に割り当てる"""
    with open('plugins/color-kit/swiss/style.json', encoding='utf-8') as f:
        chosen = json.load(f)['chosen']
    out = []
    for c in chosen:
        two = len(c['accents']) > 1  # 強い色が2つなら、2つ目を帯に使う（深緑の帯にオレンジの点）
        out.append({'id': c['id'], 'name': c['title'], 'primary': c['accents'][1] if two else c['ink'], 'accent': c['accents'][0], 'paper': c['paper'], 'ink': c['ink']})
    return out


# 混植（クラやん claude-code 2026-12-28・ai-brains #018）：Article Editor の画面は、欧文・仮名の専用フォントと、太さごとの字間の補正で組んでいる。
# 前の書き出しは素のフォントと素の字間だけだったので、同じ px でも仮名の幅が最大 1 割ずれた。値と規則は写さず、エディターから毎回抜く。
# 読み終わるまで（data-face-ready が付くまで）は swiss-default.css の素の書体のまま。補正だけが先に当たって詰まることは無い
MIX_LOADER = r"""const root=document.documentElement,FACE_ID='roboto-zen',pre=':root[data-face='+FACE_ID+'][data-face-ready] ';
/* 書き出しだけの決まり：コードの欧文は Iosevka に決まったが未反映（azuma-defaults.json の type）。それまで端末の等幅のままなので、補正もしない。
   操作の部品（.neu-app）は Neu Kit の書体で組むので、紙面の字間を持ち込まない */
const CODE=':is(code,pre,kbd,samp,var)',OWN=pre+MIX_SCOPE+'{--mono:__MONO__}\n'+pre+MIX_SCOPE+' :is('+CODE+','+CODE+' *){--ae-c:0!important}\n'+pre+MIX_SCOPE+' :is(.neu-app,.neu-app *){--ae-c:0!important;--ae-ls:0px}';
const VARS=':root{'+[400,500,700,900].map(w=>'--mix-'+w+':'+MIX.comp(w)).join(';')+'}';
document.head.append(Object.assign(document.createElement('style'),{id:'ae-face-'+FACE_ID,textContent:VARS+'\n'+MIX.latinCSS(FACE_ID)+'\n'+mixRules(pre,FACE_ID)+'\n'+OWN}));
root.dataset.face=FACE_ID;
/* 大きさをそろえた漢字が読めなければ素の Zen Kaku、それも読めなければ土台の書体のまま（data-face-size で分かる） */
const plain=()=>gfTimeout(document.fonts.load('400 24px "'+ZEN.family+'"','情報を、明快に。'),20000).then(f=>{if(!f.length)throw Error('Zen を読み込めない')});
const done=size=>{root.dataset.faceSize=size;root.dataset.faceReady='';dispatchEvent(new Event('resize'))};
window.SwissMixed={ready:faceZen().then(()=>done('ok'),()=>plain().then(()=>done('fallback'),()=>{root.dataset.faceSize='failed'}))};"""


def mixed_js(s):
    line = lambda name: one(r'\n(const ' + name + r'=[^\n]+)', s, f'const {name}')
    fn = lambda head: one(r'\n(' + head + r'[^\n]*)', s, head)
    zen = one(r'\n(async function faceZen\(\)\{\n.*?\n\})', s, 'faceZen')
    ls = one(r"\n(const MIX_WEIGHT=\[\n.*?\]\];)", s, 'MIX_WEIGHT')
    plugins = []
    for name in ('mixed-type', 'zen-text'):
        with open(f'plugins/{name}/{name}.js', encoding='utf-8') as f:
            plugins.append(f.read().strip())
    code = '\n'.join(["const FACE={zenCSS:''};", *map(line, ('FACES', 'ZEN_SIZE', 'MIX', 'MIX_SCOPE', 'MIX_LS')), ls, line('mixPre'), fn(r'function mixRules\('),
                      line('gfURL'), fn(r'function gfTimeout\('), fn(r'async function gfFetch\('), zen, MIX_LOADER.replace('__MONO__', MONO)])
    out = f'/* {NOTE}。混植の字間と大きさの補正。swiss-default.css と一緒に、<head> で読む */\n' + '\n'.join(plugins) + "\n(function(){'use strict';if(window.SwissMixed)return;\n" + code + '\n})();\n'
    if '</script' in out.lower():
        raise SystemExit('swiss-mixed.js に </script が入っているので HTML に埋め込めない')
    return out


def decls(block):
    return dict(re.findall(r'(--[\w-]+):([^;}]+)', block))


def tokens(s, css, colors, D, gr, fonts_href):
    base = inner('style', ' data-export="base">', s, 'data-export="base"')
    root = decls(one(r'\n:root\{(color-scheme:[^\n]+)\}', base, 'base の :root'))
    phone_root = decls(one(r'@media\(max-width:700px\)\{:root\{(--cols[^}]+)\}\}', base, 'スマホの :root'))
    scales = re.findall(r'(?:^|\n)(@media\([^\n]*?\)\{)?:root\{(--fz11:[^}]+)\}', base)
    if len(scales) != 3:
        raise SystemExit('Swiss Default の書き出し：文字の段階（--fz）が3段（PC・タブレット・スマホ）ではない')
    names = ['pc', 'tablet', 'phone']
    scale = {n: decls(b) for n, (_, b) in zip(names, scales)}
    intent = dict(re.findall(r'\n\s*(?:/\* )?(VOICE|IDEA|PICTURE|COLOUR|TYPE|LAYOUT) +(.+?)(?=\n)', base))
    intent = {k: v.removesuffix(' */').strip() for k, v in intent.items()}
    defined = set(re.findall(r'(--[\w-]+)\s*:', css))
    optional = {}
    for name, fallback in re.findall(r'var\((--[\w-]+),([^()]*(?:\([^()]*\)[^()]*)*)\)', colors):
        if name not in defined:
            optional.setdefault(name, fallback.strip())
    role = lambda v, what: {'var': v, 'value': root[v], 'use': what}
    return {
        '_generated': NOTE,
        'source': EDITOR,
        'files': {
            'swiss-default.css': '土台の CSS',
            'swiss-default.js': '画面幅からの文字の計算・図の幅・表・縦の吸着（本文ができてから走る）',
            'swiss-mixed.js': '混植の字間と大きさの補正。文字の幅を Article Editor と同じにする（これが無いページは scripts/swiss_check.py で合格しない）',
            'swiss-elements.css': 'フォーム・ボタン・進み具合・ダイアログの見た目。使うページだけ swiss-default.css の後に足す',
            'swiss-elements.js': '範囲のつまみの塗りと、数の ± ボタン。swiss-elements.css と一緒に足す',
            'head.html': 'フォントの link＋CSS＋JS。<head> に丸ごと貼る',
            'head-lite.html': '貼る用の軽い版：フォント＋CSS＋文字の計算（swiss-type）だけ',
            'table-fit.html': '表の折り返し。表のあるページだけ head-lite.html の後に貼る（figures.html も一緒に）',
            'figures.html': '図・表・コードの幅の計算。figure・表・pre のあるページだけ head-lite.html の後に貼る',
            'hero-poster.html': '記事の型の冒頭の図の見本（移行用。Ph6 で内容から作る図に替える）',
        },
        'markup': {
            'page': '<main class="wrap g12 art"><aside class="rail">目次</aside><article class="prose">本文</article></main>',
            'band': '<header class="hero"><div class="wrap g12"><hgroup><h1>題<span>.</span></h1><p>副題</p></hgroup></div></header>',
            'table': '<div class="tbl" tabindex="0"><table>…</table></div>',
            'note': '<aside class="note"><b>1</b> 注</aside>（PC は右の3段に浮く）',
        },
        'intent': intent,
        'color': {
            'how_to_choose': '色は固定しない。内容に合わせて主色（--band）とアクセント（--or）を選び、:root で上書きする。--gr（リンク）は --band から自動で作る',
            'rules': ['アクセント（--or）は1画面に1点（最重要の1つ）', '強調はサイズ・太さ・位置で。グラデーション・飾りの枠を使わない', '影は既定で入れる：図・写真は --sh-2、表・コード・カードは --sh-1、主役は --sh-3。文字と罫には付けない'],
            'roles': {
                'paper': role('--bg', '地'),
                'ink': role('--ink', '文字'),
                'mute': role('--mute', '補助の文字・注'),
                'hair': role('--hair', '罫'),
                'soft': role('--soft', '薄い面（コード・図の地）'),
                'primary': {'var': '--band', 'value': D['primary'], 'use': '主色：題の帯・リンクのもと'},
                'link': {'var': '--gr', 'value': gr, 'use': 'リンクの文字（--band から作る）'},
                'accent': {'var': '--or', 'value': D['accent'], 'use': 'アクセント：1画面に1点'},
            },
            'optional_overrides': optional,
            'optional_note': '帯の上の文字（--on-band）・題の点（--hero-accent）・冒頭の図の円（--secondary）。無ければ右の値',
            'palettes_note': '必ずこの6つから、内容に合うものを選ぶ。合わないときだけ配色エンジン（plugins/color-kit/swiss）で作る',
            'palettes': palettes(),
        },
        'type': {
            'fonts': {'jp': FONT, 'lat': FONT, 'mono': MONO, 'link': fonts_href},
            'scale_rem': scale,
            'scale_note': 'rem は本文（--fs）の何倍。--fs は swiss-default.js が画面幅から計算する',
            'profile': D['lay']['type'],
        },
        'rhythm': {
            'B': root['--B'], 'b': root['--b'], 'unit_px': D['pg']['B'],
            'note': '--fs・--B・--b・--ls・--h2-line・--h3-line は swiss-default.js（swiss-type）が画面幅から計算して上書きする。縦の寸法は --b の倍数',
        },
        'grid': {
            'cols': {'default': int(root['--cols']), 'max-width:700px': int(phone_root['--cols'])},
            'gutter': {'default': root['--G'], 'max-width:700px': phone_root['--G']},
            'pad': root['--pad'],
            'max_width': '1200px',
            'measure_em': D['lay']['m'],
            'media_width_pct': D['lay']['mw'],
            'media_align': D['lay']['al'],
        },
    }


# フォームの動き。もとは Article Editor の syncRangeFill・bindNumStep（id が1つに決め打ち）。同じ動きを、ページの中の全部の form.f に当てる
ELEMENTS_JS = r'''for(const el of document.querySelectorAll('form.f input[type=range]')){
  const fill=()=>el.style.setProperty('--fill-pct',Math.max(0,Math.min(100,100*(+el.value-(+el.min||0))/((+el.max||100)-(+el.min||0)||1)))+'%');
  el.addEventListener('input',fill);el.form?.addEventListener('reset',()=>setTimeout(fill,0));fill()}
for(const box of document.querySelectorAll('form.f .num-step')){
  const input=box.querySelector('input'),end=(v,b)=>b!==''&&(v<0?+input.value<=+b:+input.value>=+b);
  const update=()=>{for(const b of box.querySelectorAll('[data-step]'))b.disabled=input.value!==''&&end(+b.dataset.step,+b.dataset.step<0?input.min:input.max)};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(!b)return;
    if(input.value==='')input.value=input.min||0;else if(+b.dataset.step<0)input.stepDown();else input.stepUp();
    input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));update()});
  input.addEventListener('input',update);input.form?.addEventListener('reset',()=>setTimeout(update,0));update()}'''


def elements_css(s):
    """フォーム・ボタン・ダイアログの CSS（#018）。見本帳のカードなどは除く。#cform（見本のフォームの id）は form.f に読み替える"""
    el = inner('style', ' data-export="elements">', s, 'data-export="elements"')
    colors = inner('style', ' id="article-colors">', s, 'id="article-colors"')
    parts = [
        ('フォーム・ボタン・進み具合', one(r'/\* forms \*/\n(.*?)/\* media \+ misc \*/', el, 'forms の塊')),
        ('ダイアログ', one(r'\n(dialog\{.*?)@media\(max-width:1100px\)', el, 'dialog の塊')),
        ('狭い画面は1列', '@media(max-width:800px){%s}' % one(r'(form\.f,fieldset\{[^}]*\})\}', el, 'form.f の1列')),
        ('配色の役割を当てる', one(r'\.site search button,(\.btns button\.b\.pri\{.*?)\.ib\[aria-pressed=true\]', colors, 'ボタンとフォームの色').replace(',.site search button:hover', '')),
        ('配色の役割を当てる（強制カラー・数の ± ボタン）', one(r'(@media\(forced-colors:active\)\{#cform.*?\}\})\.hero \.hmeta dt', colors, '強制カラー')
         + one(r'(#cform input\[type=number\]\{border-color.*?)\.gf-dialog\{', colors, '数の ± ボタン')),
    ]
    css = f'/* {NOTE}。swiss-default.css の後に読む。チェック・範囲・数の見た目は <form class="f"> の中だけに効く。道具としての操作には plugins/neu-kit を使う */\n'
    return css + '\n'.join(f'/* ===== {t} ===== */\n{c.strip()}' for t, c in parts).replace('#cform', 'form.f') + '\n'


def exports(apps):
    """書き出す中身：{相対パス: 文字列}。apps は build_apps.py が組み立てたアプリの正本（埋め込み済み）"""
    s = apps[EDITOR]
    def_src, D = defaults(s)
    pal, gr = palette_css(s, D)
    parts = css_parts(s)
    colors = parts[-1][1]
    parts += [('配色：:root の --band・--or を上書きすると替わる。--gr は --band から作る', pal),
              ('あずまの既定：書体と影（Article Editor の値より優先）', azuma_css())]
    css = f'/* {NOTE}。フォントは head.html の link（または同じ link をページに置く） */\n' + '\n'.join(
        f'/* ===== {t} ===== */\n{c.strip()}' for t, c in parts) + '\n'
    if '</style' in css.lower():
        raise SystemExit('swiss-default.css に </style が入っているので head.html に埋め込めない')
    js, P = js_source(s, def_src)
    fonts = one(r'(<link rel="preconnect" href="https://fonts.googleapis.com">.*?display=swap"[^>]*>)', s, 'フォントの link')
    fonts = fonts.replace(one(r'href="(https://fonts.googleapis.com/css2[^"]+)"', fonts, 'フォントの href'), FONT_HREF)
    href = FONT_HREF
    mixed = mixed_js(s)
    head = (f'<!-- Swiss Default（{NOTE}）。<head> に丸ごと貼る。使い方：README.md -->\n'
            f'{fonts}\n<style id="swiss-default">\n{css}</style>\n<script id="swiss-default-mixed">\n{mixed}</script>\n<script id="swiss-default-js">\n{js}</script>\n')
    poster = one(r'(<figure class="poster".*?</figure>)', s, '冒頭の図（figure.poster）')
    # 貼る用の軽い版（Ph2）：フォント＋CSS＋文字の計算だけ。表があるページは table-fit.html と figures.html、図・コードだけなら figures.html を足す
    T, F, X = '4. 画面幅からの文字と行送り（swiss-type）', '2. 図の幅（figures）', '3. 表（plugins/table-fit）'
    lite = (f'<!-- Swiss Default 軽い版（{NOTE}）。<head> に丸ごと貼る。表があれば table-fit.html と figures.html、図・コードだけなら figures.html も貼る -->\n'
            f'{fonts}\n<style id="swiss-default">\n{css}</style>\n<script id="swiss-default-type">\n{wrap([(T, P[T])])}</script>\n')
    table = (f'<!-- Swiss Default の表（{NOTE}）。表のあるページだけ、head-lite.html の後に貼る -->\n'
             f'<script id="swiss-default-table-fit">\n{wrap([(X, P[X]), ("3b. 表を当てる", P["3b. 表を当てる"])])}</script>\n')
    figs = (f'<!-- Swiss Default の図・表・コードの幅（{NOTE}）。図（figure）・表・コード（pre）のあるページは、head-lite.html の後に貼る -->\n'
            f'<script id="swiss-default-figures">\n{wrap([(F, P[F])])}</script>\n')
    files = {
        f'{OUT}/swiss-default.css': css,
        f'{OUT}/swiss-default.js': js,
        f'{OUT}/swiss-mixed.js': mixed,
        f'{OUT}/swiss-elements.css': elements_css(s),
        f'{OUT}/swiss-elements.js': f'/* {NOTE}。swiss-elements.css と一緒に読む */\n' + wrap([('フォームの動き', ELEMENTS_JS)]),
        f'{OUT}/head.html': head,
        f'{OUT}/head-lite.html': lite,
        f'{OUT}/table-fit.html': table,
        f'{OUT}/figures.html': figs,
        f'{OUT}/tokens.json': json.dumps(tokens(s, css, colors, D, gr, href), ensure_ascii=False, indent=2) + '\n',
        f'{OUT}/hero-poster.html': poster + '\n',
    }
    files[f'{OUT}/README.md'] = readme(files, D)
    return files


# 仕分け：Article Editor のどこを土台にして、どこを持ち出さないか（Ph1 の 1）
SORT = [
    ('`<style data-export="base">`', '土台', '変数・文字の段階・12段のグリッド・フォーカス・動きを減らす設定'),
    ('`.hero` の `<style>`', '土台', '題の帯。中の `#hp-file`（写真の読み込み欄）は編集用だが、まとまりのまま出す（その要素が無ければ効かない）'),
    ('`.art` の `<style>`', '土台', '目次｜本文｜注の段組み'),
    ('`<style data-export="layout">`', '土台', '行長（em）とメディアの幅'),
    ('`<style data-export="prose">`', '土台', '本文の要素（見出し・表・注・コード・引用・折りたたみ）'),
    ('`<style id="noe-css">`', '土台（受け皿）', '取り込んだ記事の図・表・コード。`.site` などを隠す行は、その要素が無ければ効かない'),
    ('`#article-colors` の前半＋`.hero .poster svg` の行', '土台', '帯の文字・題の点・冒頭の図の円を、色の役割の変数で塗る'),
    ('`const grVal`（リンクの色の式）', '土台（CSS に移す）', '`--gr` を `--band` から作る式。JS で色を書かず CSS にしたので、ページが変数を上書きできる'),
    ('`const DEF`・`r2`・`snapSections`', '土台（一部）', '既定値と縦の吸着。編集の重ね描き（`inUI`・`pgRender`・`drawHL`）は外す'),
    ('figures・`plugins/table-fit`・`#swiss-type` の `<script>`', '土台', '図の幅・表・画面幅からの文字と行送り'),
    ('フォントの `<link>`', '土台', '`head.html` に入れる'),
    ('`figure.poster`', '見本（移行用）', '記事の型の冒頭の図。`scripts/article_html.py` が使う。Ph6 で内容から作る図に替える'),
    ('`#article-colors` の後半（`#cform`・ボタン）', '別のファイル（swiss-elements.css）', '`#cform` を `form.f` に読み替えて出す（#018）'),
    ('`#article-colors` の Google Fonts の窓', '持ち出さない', '編集 UI'),
    ('`.site`（サイトの見出し）', '持ち出さない', '見本記事（Noe Shiftica Journal）の見出し'),
    ('`<style data-export="paged">`', '持ち出さない（Ph3 で見る）', 'ページごとの表示。報告のタブに使えるかは Ph3'),
    ('`<style data-export="elements">` のフォーム・ダイアログ', '別のファイル（swiss-elements.css）', '使うページだけが足す。土台の CSS は変えない（#018）'),
    ('`<style data-export="elements">` の見本帳のカード・`.related`・`.foot`', '持ち出さない', '見本帳のカード・見本の関連記事とフッター'),
    ('ガラスの道具・グリッドの重ね・選択の枠・`#ae-config`', '持ち出さない', '編集 UI'),
    ('見本のスクリプト（目次の追従・図1・canvas・フォーム・共有）とエディター本体', '持ち出さない', '見本記事と編集の専用。目次の追従は `article_html.py` が自分で持つ'),
]


def readme(files, D):
    size = {k.rsplit('/', 1)[1]: len(v.encode('utf-8')) for k, v in files.items()}
    chars = lambda n: len(files[f'{OUT}/{n}'])
    head_chars = chars('head.html')
    rows = '\n'.join(f'| {a} | {b} | {c} |' for a, b, c in SORT)
    kb = lambda n: f'{n / 1024:.1f} KB'
    return f"""<!-- {NOTE} -->
# Swiss Default（土台）

人間向け HTML の共通の土台。どの AI が作っても同じスイスデザインの組版になるように、Article Editor の値をそのまま単体のファイルに書き出したもの。設計：[`spec/ai/swiss-default-plan.md`](../../../../spec/ai/swiss-default-plan.md)。

- 正本は [`apps/article-editor/index.html`](../../../../apps/article-editor/index.html)。このフォルダは全部生成物（`python scripts/build_apps.py` が作る。手で直さない）。
- Article Editor を直したら `python scripts/build_apps.py` を流す。流し忘れは `python scripts/build_apps.py --check`（PR の build-check）が止める。

## ファイル

| ファイル | 中身 | 大きさ |
|---|---|---|
| [`head.html`](head.html) | フォントの link＋CSS＋混植の補正＋JS。`<head>` に丸ごと貼る。文字の幅まで Article Editor と同じ | {kb(size['head.html'])}（{head_chars:,} 字） |
| [`head-lite.html`](head-lite.html) | 貼る用の軽い版：フォント＋CSS＋文字の計算（swiss-type）だけ。チャットの AI はこれを貼る。混植の補正（`swiss-mixed.js`）が無いので、文字の幅は未検証（UNVERIFIED）と書いて渡す | {kb(size['head-lite.html'])}（{chars('head-lite.html'):,} 字） |
| [`table-fit.html`](table-fit.html) | 表の折り返し。表のあるページだけ `head-lite.html` の後に足す（`figures.html` も一緒に） | {kb(size['table-fit.html'])}（{chars('table-fit.html'):,} 字） |
| [`figures.html`](figures.html) | 図・表・コードの幅の計算。`figure`・表・`pre` のあるページだけ足す | {kb(size['figures.html'])}（{chars('figures.html'):,} 字） |
| [`swiss-default.css`](swiss-default.css) | 土台の CSS | {kb(size['swiss-default.css'])} |
| [`swiss-default.js`](swiss-default.js) | 画面幅からの文字の計算・図の幅・表・縦の吸着。本文ができてから走る | {kb(size['swiss-default.js'])} |
| [`swiss-mixed.js`](swiss-mixed.js) | 混植の字間と大きさの補正（欧文と仮名のフォント入り）。文字の幅を Article Editor と同じにする | {kb(size['swiss-mixed.js'])} |
| [`swiss-elements.css`](swiss-elements.css) | フォーム・ボタン・進み具合・ダイアログの見た目。使うページだけ `swiss-default.css` の後に足す | {kb(size['swiss-elements.css'])} |
| [`swiss-elements.js`](swiss-elements.js) | 範囲のつまみの塗りと、数の ± ボタン | {kb(size['swiss-elements.js'])} |
| [`tokens.json`](tokens.json) | AI が読む用：色の役割・文字の段階・行送りの単位・グリッド・フォント・配色ライブラリ | {kb(size['tokens.json'])} |
| [`hero-poster.html`](hero-poster.html) | 記事の型の冒頭の図の見本（移行用） | {kb(size['hero-poster.html'])} |

## 使い方

1. `<head>` に `head.html` を丸ごと貼る。チャットなど長さが気になるときは `head-lite.html` を貼り、表があれば `table-fit.html` と `figures.html`、図・コードだけなら `figures.html` を足す（ファイルとして置けるなら `swiss-default.css`・`swiss-default.js` を読み込み、フォントの link を足してもよい）。書き方の決まりは [`spec/ai/swiss-default.md`](../../../../spec/ai/swiss-default.md)（AI 用カード）。
2. 本文は次の形にする。

```html
<header class="hero"><div class="wrap g12"><hgroup><h1>題<span>.</span></h1><p>副題</p></hgroup></div></header>
<main class="wrap g12 art">
  <aside class="rail"><nav class="toc"><h2>目次</h2><ol>…</ol></nav></aside>
  <article class="prose">
    <section id="purpose"><h2>目的</h2><p>…</p></section>
    <div class="tbl" tabindex="0"><table>…</table></div>
    <aside class="note"><b>1</b> 注（PC は右の3段に浮く）</aside>
  </article>
</main>
```

3. 配色は6つから、内容に合わせて毎回選び、`:root` で上書きする。リンクの色（`--gr`）は `--band` から自動で作る。

```html
<style>:root{{--band:#2F4472;--or:#F15060}}</style>
```

配色は `tokens.json` の `color.palettes` の6つから選ぶ（`primary` → `--band`、`accent` → `--or`）。合わないときだけ配色エンジンで作る。

文字の幅：`swiss-mixed.js` を読むページでは、字間は `--ae-ls`（本来の字間）と `--ae-c`（太さごとの補正）で決まる。ページの CSS で太さを変えた要素には `--ae-c:var(--mix-700)` のように太さに合う補正を、字間を変えたい要素には `letter-spacing` でなく `--ae-ls` を書く。合っているかは [`scripts/swiss_check.py`](../../../../scripts/swiss_check.py) が見る。

書体は Roboto Mono＋Zen Kaku Gothic New、影は `--sh-1`〜`--sh-3`（正本は [`plugins/neu-kit/shadow.css`](../../../../plugins/neu-kit/shadow.css)）。この2つは Article Editor ではなく、あずまの既定（[`spec/ai/azuma-defaults.json`](../../../../spec/ai/azuma-defaults.json)）に合わせている。

読み物・設計書は `python3 scripts/article_html.py` がこの土台で1ページにする（`spec/ai/SPEC.md` 第8節）。

## 仕分け（Article Editor のどこを土台にしたか）

| Article Editor の部分 | 仕分け | 理由 |
|---|---|---|
{rows}
"""
