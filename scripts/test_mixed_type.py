"""混植（Roboto Mono＋Zen＝あずまのデフォルト）の確認（クラやん 2026-12-26・ai-brains #007、2026-12-27 #008 で既定を変更）。Playwright。BROWSER=webkit で WebKit。

  python scripts/test_mixed_type.py                 CI 用：Zen の漢字（Google Fonts）は通信せず、手元の代わりの面で動かす
  LIVE_FONTS=1 python scripts/test_mixed_type.py    本物の Google Fonts で動かし、実際に使われた書体も見る（Chromium）

見ること：既定・リセット・保存と読み直し・保存済みの書体の維持・Editorial Studio との同期・
一覧が Noto と Zen の2つだけか・記事の全部の要素で太さごとの補正が合っているか・大きさと行の高さが Noto と同じか・英数字の幅・書き出し・オフラインの控え。
"""
import json, os, re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ENGINE, LIVE, SHOTS = os.environ.get('BROWSER', 'chromium'), os.environ.get('LIVE_FONTS'), os.environ.get('SHOTS')
PART = os.environ.get('PART', '')  # 390・820・1280・rest で1つずつ（並べて流すとき）。空なら全部
KEY = 'swiss-blog-ui-v1'
MIXES = ['roboto-zen']
fails, passed = [], 0


def ok(name, cond, info=''):
    global passed
    if cond:
        passed += 1
    else:
        fails.append(f'{name} {info}')
        print('NG', name, info, flush=True)


# Google Fonts の代わり：woff2 は埋め込みの Zen Text を返す（読み込みの流れと CSS だけを確かめる）
ZT = re.search(r'window\.AEZenText=(\{.*\});', (ROOT / 'plugins/zen-text/zen-text.js').read_text('utf-8'))
import base64
WOFF = base64.b64decode(json.loads(ZT[1])['woff2']['400'])


def fake(route, offline):
    url = route.request.url
    if url == 'http://localhost/':
        return route.fallback()
    if offline:
        return route.abort()
    if LIVE:
        return route.continue_()
    if 'fonts.googleapis.com' in url:
        fam = re.search(r'family=([^:&]+)', url)[1].replace('+', ' ')
        css = ''.join("@font-face{font-family:'%s';font-style:normal;font-weight:%s;src:url(https://fonts.gstatic.com/s/x/%s.woff2) format('woff2');unicode-range:U+20-7e,U+3041-30ff,U+4e00-9fff}" % (fam, w, w) for w in re.findall(r'\d{3}', url.split('wght@')[1].split('&')[0]))
        return route.fulfill(status=200, content_type='text/css', headers={'access-control-allow-origin': '*'}, body=css)
    if 'fonts.gstatic.com' in url:
        return route.fulfill(status=200, content_type='font/woff2', headers={'access-control-allow-origin': '*'}, body=WOFF)
    return route.fulfill(status=200, content_type='text/css', body='')


def openapp(browser, app, w, h, saved=None, offline=False):
    ctx = browser.new_context(viewport=dict(width=w, height=h))
    page = ctx.new_page()
    page.set_default_timeout(25000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    html = (ROOT / 'apps' / app / 'index.html').read_text('utf-8')
    page.route(re.compile(r'^https?://'), lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url == 'http://localhost/' else fake(r, offline))
    if saved:
        page.route('http://localhost/seed', lambda r: r.fulfill(body='<p>', content_type='text/html'))
        page.goto('http://localhost/seed')
        page.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))', [KEY, saved])
    page.goto('http://localhost/')
    if app == 'editorial-studio':
        page.locator('#article-tab').click()
    return ctx, page, page.frames[-1], errors


def ready(f):
    f.wait_for_function("()=>'faceReady' in document.documentElement.dataset")
    f.wait_for_timeout(150)


face = lambda f: f.evaluate('document.documentElement.dataset.face')
pick = lambda f, k: f.evaluate("k=>document.querySelector('#ly-face [data-face=\"'+k+'\"]').click()", k)

# 全要素：太さごとの補正（--ae-c）が合うか・本来の字間（--ae-ls）が Noto の letter-spacing と同じか
AUDIT = r"""()=>{const out=[];const scope=':is(.site,.hero,.art,.related,.foot,.spec,.pager,.pgtabs)';
 for(const el of document.querySelectorAll('body>'+scope+' *')){if(el.closest('.ui,svg,script,style,math'))continue;
  if(![...el.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;const c=getComputedStyle(el);
  out.push({k:el.localName+'.'+(el.className||'')+'<'+(el.parentElement.className||el.parentElement.localName),w:+c.fontWeight,c:c.getPropertyValue('--ae-c').trim(),ae:parseFloat(c.getPropertyValue('--ae-ls'))||0,ls:parseFloat(c.letterSpacing)||0,fs:parseFloat(c.fontSize),fam:c.fontFamily.split(',')[0].replace(/"/g,''),lh:c.lineHeight})}return out}"""
# 英数字だけの行の [実際の幅, 等幅の字幅 0.6em と字間から出した幅]（書体・太さ・字間をその要素のまま）
LATIN = r"""()=>['.hero h1','.hero hgroup p','.prose p:not(.lead)','.prose h2','.prose h3','.site .mark','.site nav a','.spec dt','.foot .brand','.hmeta dd'].map(s=>{const e=document.querySelector(s);if(!e)return null;
 const t=document.createElement('span');t.style.cssText='position:absolute;white-space:nowrap;visibility:hidden';t.textContent='Layered Atlas 2026';e.append(t);const w=t.getBoundingClientRect().width,c=getComputedStyle(t),x=t.textContent.length*(parseFloat(c.fontSize)*.6+(parseFloat(c.letterSpacing)||0));t.remove();return [s,[w,x]]}).filter(Boolean)"""

# 文字の役割（tokens.json の roles）を、記事エディターの実際の表示から測る
ROLES = r"""map=>Object.fromEntries(Object.entries(map).map(([k,s])=>{const e=document.querySelector(s);if(!e)return [k,null];const c=getComputedStyle(e),z=parseFloat(c.fontSize),n=(x,d=1e3)=>Math.round(x*d)/d;
 return [k,{size:n(z,100),line:n(parseFloat(c.lineHeight),100),weight:+c.fontWeight,spacing:n((parseFloat(c.getPropertyValue('--ae-ls'))||0)/z),style:c.fontStyle}]}))"""
TOKENS = json.loads((ROOT / 'plugins/mixed-type/tokens.json').read_text('utf-8'))
SIZE_NAME = {390: 'phone', 820: 'tablet', 1280: 'desktop'}


def main():
    with sync_playwright() as p:
        # 低解像度の Linux は字の幅を整数 px に丸める（ヒンティング）。iPad・iPhone・Mac と同じ、丸めない幅で測る
        b = getattr(p, ENGINE).launch(args=['--font-render-hinting=none'] if ENGINE == 'chromium' else [])
        # 1. 単体：既定・全要素・英数字の幅・切り替え・保存・リセット
        for w, h in [(390, 844), (820, 1180), (1280, 900)]:
            if PART not in ('', str(w)):
                continue
            ctx, page, f, errors = openapp(b, 'article-editor', w, h)
            ok(f'{w} 新しく開くと Zen', face(f) == 'roboto-zen', face(f))
            ready(f)
            # 隠れているナビと検索も出してから測る（WebKit は表示していない要素の計算値を更新しない）
            f.evaluate("()=>document.querySelectorAll('.site nav,.site search').forEach(e=>e.style.setProperty('display','block','important'))")
            names = f.evaluate("()=>[...document.querySelectorAll('#ly-face [data-face]')].map(b=>b.dataset.face)")
            ok(f'{w} プリセットは Zen と Noto の2つ', names == ['roboto-zen', 'original'], names)
            pick(f, 'original'); f.wait_for_timeout(120)
            jr, jl = f.evaluate(AUDIT), dict(f.evaluate(LATIN))
            for m in MIXES:
                pick(f, m); f.wait_for_timeout(150)
                rows, lat = f.evaluate(AUDIT), dict(f.evaluate(LATIN))
                comp = lambda x: .036 if x >= 800 else .04 if x >= 600 else .044 if x >= 450 else .05
                bad = sorted({(r['k'], r['w'], r['c']) for r in rows if abs(float(r['c'] or 0) - comp(r['w'])) > 1e-6})
                ok(f'{w} {m} 太さごとの補正が全要素で合う', not bad, bad[:60])
                bad = sorted({(r['k'], round(j['ls'], 3), round(r['ae'], 3)) for r, j in zip(rows, jr) if abs(r['ae'] - j['ls']) > .02})
                ok(f'{w} {m} 本来の字間が Noto と同じ', len(rows) == len(jr) and not bad, bad[:12])
                bad = sorted({(r['k'], j['fs'], r['fs'], j['lh'], r['lh']) for r, j in zip(rows, jr) if abs(r['fs'] - j['fs']) > .01 or r['lh'] != j['lh']})
                ok(f'{w} {m} 大きさと行の高さが Noto と同じ', not bad, bad[:6])
                ok(f'{w} {m} 欧文の別名が先頭', all(r['fam'].startswith('AE Latin') for r in rows), {r['fam'] for r in rows})
                # 役割の値は設計の大きさ。「全部の行」の揃えは見出しとリードの行の高さを横罫線の倍数へ丸めるので、「1行目だけ」にして丸める前を読む
                f.evaluate("()=>document.querySelector('#gd-fit [data-v=first]').click()")
                got = f.evaluate(ROLES, {k: v['selector'] for k, v in TOKENS['roles'].items()})
                f.evaluate("()=>document.querySelector('#gd-fit [data-v=all]').click()")
                bad = {k: (got[k], v[SIZE_NAME[w]]) for k, v in TOKENS['roles'].items() if not got[k] or {**{x: v[x] for x in ('weight', 'style')}, **v[SIZE_NAME[w]]} != got[k]}
                ok(f'{w} {m} 役割の値が tokens.json と同じ', len(got) > 15 and not bad, bad)
                if m == 'roboto-zen':
                    # 基準は計算値：等幅の字幅 0.6em と、Noto のときの大きさ・字間から出す
                    bad = {k: (x, lat[k][0]) for k, (_, x) in jl.items() if not lat[k][0] or abs(x - lat[k][0]) > max(.6, x * .004)}
                    ok(f'{w} 英数字の幅が Roboto Mono だけのときと同じ', not bad, bad)
                if SHOTS:
                    page.evaluate("()=>document.querySelectorAll('.ui').forEach(e=>e.style.visibility='hidden')")
                    page.screenshot(path=f'{SHOTS}/{ENGINE}-{w}-{m}.png')
            pick(f, 'original'); f.wait_for_timeout(300)
            page.reload(); f = page.frames[-1]
            ok(f'{w} 選んだ書体が読み直しても残る', face(f) == 'original', face(f))
            f.evaluate("()=>window.ArticleEditor.resetStyles()"); ready(f)
            ok(f'{w} リセットで Zen に戻る', face(f) == 'roboto-zen', face(f))
            ok(f'{w} JS エラーなし', not errors, errors)
            ctx.close()
        if PART not in ('', 'rest'):
            return finish(b)
        # 正本と生成物・ほかの部品との食い違い
        built = json.loads(re.search(r'const TOKENS=(\{.*\}),FONTS=', (ROOT / 'plugins/mixed-type/mixed-type.js').read_text('utf-8'))[1])
        ok('mixed-type.js が tokens.json と同じ（違えば uv run plugins/mixed-type/build.py）', built == TOKENS)
        J = TOKENS['japanese']
        ok('漢字の拡大率が zen-text と同じ', {str(k): round(v * 100, 3) for k, v in eval(re.search(r'^SIZE = (\{[^}]*\})', (ROOT / 'plugins/zen-text/build.py').read_text('utf-8'), re.M)[1]).items()} == {k: v for k, v in J['sizeAdjustPercent'].items()})
        ok('補正は拡大した分と同じ', all(abs(J['compensationEm'][k] - (v - 100) / 100) < 1e-9 for k, v in J['sizeAdjustPercent'].items()))
        # 2. 要素の編集：字間は本来の値で扱い、書体を替えた所は補正しない
        ctx, page, f, errors = openapp(b, 'article-editor', 1280, 900); ready(f)
        r = f.evaluate("""()=>{const M=window.MixedType;return [M.edit([['letter-spacing','.02em'],['font-weight','700']]),M.edit([['font-family','"Lora",serif'],['letter-spacing','0em'],['font-weight','700']])]}""")
        ok('編集：字間は --ae-ls、太さで補正が変わる', r[0] == {'decls': [['--ae-ls', '.02em'], ['font-weight', '700'], ['--ae-c', '0.04']], 'own': False}, r[0])
        ok('編集：書体を替えると補正が外れる', r[1]['own'] and ['--ae-c', '0'] in r[1]['decls'], r[1])
        # 要素の書体を元（Noto）に戻す選択肢が Zen でも出て、効く
        f.evaluate("()=>{const e=document.getElementById('selin');e.value='.prose h2';for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}));e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}"); f.wait_for_timeout(300)
        opts = f.evaluate("()=>[...(document.getElementById('ep-ff')?.options||[])].map(o=>o.textContent)")
        ok('編集：Zen で「元の書体」に Noto が出る', any('Noto Sans JP（元の書体）' in o for o in opts), opts[:4])
        f.evaluate("()=>{const e=document.getElementById('ep-ff');e.value='__orig';e.dispatchEvent(new Event('change',{bubbles:true}))}"); f.wait_for_timeout(200)
        got = f.evaluate("()=>{const c=getComputedStyle(document.querySelector('.prose h2'));return [c.fontFamily.split(',')[0].replace(/\"/g,''),c.fontWeight,Math.round(parseFloat(c.letterSpacing)/parseFloat(c.fontSize)*1e3)/1e3]}")
        ok('編集：選ぶと、その要素だけ Noto の書体・太さ・字間になる', got == ['Noto Sans JP', '700', -.02], got)
        ok('編集：JS エラーなし', not errors, errors)
        ctx.close()
        # 3. 保存済みの書体を変えない
        lay = dict(m=35, mw=62, al='right', h=2, type='balanced', gridSync=True)
        for old in ['journal', 'zen', 'original', 'jetbrains-zen']:
            want = TOKENS['legacyFaces'].get(old, old)  # 前の既定だけ、新しい既定に読み替える
            ctx, page, f, errors = openapp(b, 'article-editor', 1280, 900, saved=dict(lay={**lay, 'face': old}))
            ok(f'保存済みの {old} は {want} で開く', face(f) == want, face(f)); ok(f'{old} JS エラーなし', not errors, errors)
            ctx.close()
        # 4. オフライン：欧文は Roboto Mono、和文は端末の書体で開き、理由を出す
        ctx, page, f, errors = openapp(b, 'article-editor', 820, 1180, offline=True)
        f.wait_for_function("()=>/読み込めない/.test(document.getElementById('ly-face-info').textContent)")
        fam = f.evaluate("getComputedStyle(document.querySelector('.prose p')).fontFamily")
        ok('オフラインでも欧文は Roboto Mono で読める', fam.replace('"', '').startswith('AE Latin Roboto Mono,') and 'JetBrains' not in fam, fam); ok('オフラインでも JS エラーなし', not errors, errors)
        ctx.close()
        # 5. Editorial Studio：既定・一覧からの選択・同期・保存
        ctx, page, f, errors = openapp(b, 'editorial-studio', 1180, 820)
        f.wait_for_function("()=>document.documentElement.dataset.face"); ready(f)
        btn = page.locator('#article-face-toggle')
        ok('Studio の既定', face(f) == 'roboto-zen' and btn.text_content() == 'Zen', btn.text_content())
        names = page.evaluate("()=>[...document.querySelectorAll('#face-menu [data-face]')].map(b=>b.querySelector('b').textContent)")
        ok('Studio の一覧は Zen と Noto の2つ', names == ['Zen', 'Noto'], names)
        for k, label in [('original', 'Noto'), ('roboto-zen', 'Zen'), ('original', 'Noto')]:
            btn.click(); page.locator(f'#face-menu [data-face="{k}"]').click()
            f.wait_for_function('k=>document.documentElement.dataset.face===k', arg=k)
            ok(f'Studio で {k} を選ぶと名前もそろう', btn.text_content() == label, btn.text_content())
        page.reload(); page.locator('#article-tab').click(); f = page.frames[-1]
        f.wait_for_function("()=>document.documentElement.dataset.face"); page.wait_for_timeout(500)
        ok('Studio を読み直しても選んだ書体のまま', face(f) == 'original' and btn.text_content() == 'Noto', (face(f), btn.text_content()))
        ok('Studio JS エラーなし', not errors, errors)
        ctx.close()
        # 6. 本物の書体が描かれているか（Chromium の DevTools）
        if LIVE and ENGINE == 'chromium':
            ctx, page, f, errors = openapp(b, 'article-editor', 1280, 900); ready(f)
            cdp = ctx.new_cdp_session(page); cdp.send('DOM.enable'); cdp.send('CSS.enable')
            for m in MIXES:
                pick(f, m); page.wait_for_timeout(2500)
                for sel in ['.hero h1', '.prose p:not(.lead)', '.prose h2', '.hmeta dd']:
                    # DevTools は名前の無い埋め込みフォントをまとめて数えるので、英数字・かな・漢字を別々に描いて見る
                    for text, want in [('Atlas 2026', 'AE Latin'), ('の、カナ', 'AE Zen Text'), ('進捗確認', 'Zen Kaku Gothic New')]:
                        page.evaluate("([s,t])=>{document.querySelector(s).textContent=t}", [sel, text])
                        page.wait_for_timeout(250)
                        root = cdp.send('DOM.getDocument')['root']['nodeId']
                        node = cdp.send('DOM.querySelector', dict(nodeId=root, selector=sel))['nodeId']
                        fonts = [(x['familyName'], x['isCustomFont'], x['glyphCount']) for x in cdp.send('CSS.getPlatformFontsForNode', dict(nodeId=node))['fonts']]
                        ok(f'実描画 {m} {sel}「{text}」は {want}', len(fonts) == 1 and fonts[0][0].startswith(want) and fonts[0][1], fonts)
            ctx.close()
        finish(b)


def finish(b):
    b.close()
    print(f'mixed type ({ENGINE}{" live" if LIVE else ""}): {passed} 件成功・{len(fails)} 件失敗{" [" + PART + "]" if PART else ""}')
    raise SystemExit(1 if fails else 0)


if __name__ == '__main__':
    main()
