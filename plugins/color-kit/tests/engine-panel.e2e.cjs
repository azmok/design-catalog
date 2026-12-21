// 配色エンジンのパネルとお気に入りの JSON を、ブラウザで通しで確かめる（クラやん 2026-12-21）。
// 実行：node plugins/color-kit/tests/engine-panel.e2e.cjs [画面写真の置き場所]
// Playwright（Chromium）が要る。CI は .github/workflows/color-kit-e2e.yml。
//  1. Swiss Palette Engine（plugins/color-kit/swiss）：お気に入りを選んで JSON 保存・コピー
//  2. Editorial Studio：その JSON をファイル・貼り付けで読み込み、記事の地まで変わる
//  3. Color Studio：配色を作る（Swiss / Mix / Avant-garde・崩し幅・主色・強い色・墨・別の案）、☆ でお気に入り、選んで書き出し
//  4. 端末の幅ごと・ダークで、設定パネルがはみ出さない
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const path = require('path'), fs = require('fs'), os = require('os')
const ROOT = path.resolve(__dirname, '../../..')
const url = (p) => 'file://' + path.join(ROOT, p)
const shots = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'color-kit-e2e-'))
fs.mkdirSync(shots, { recursive: true })
let ok = 0, bad = 0
const T = (name, cond, extra) => { if (cond) { ok++; console.log(' ok', name) } else { bad++; console.log('NG ', name, extra === undefined ? '' : JSON.stringify(extra)) } }
const wait = (p, ms) => p.waitForTimeout(ms)

;(async () => {
  const b = await chromium.launch()
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, acceptDownloads: true })
  await cx.grantPermissions(['clipboard-read', 'clipboard-write'])
  const errs = []
  const open = async (p) => {
    const g = await cx.newPage(); g.on('pageerror', (e) => errs.push(p + ' ' + e.message)); g.on('dialog', (d) => d.accept())
    await g.goto(url(p), { waitUntil: 'domcontentloaded' }); await wait(g, 2000); return g
  }
  const clip = (g) => g.evaluate(() => navigator.clipboard.readText())
  const download = async (g, sel, name) => {
    const [d] = await Promise.all([g.waitForEvent('download'), g.click(sel)])
    const f = path.join(shots, name); await d.saveAs(f); return JSON.parse(fs.readFileSync(f, 'utf8'))
  }

  // 1. Swiss Palette Engine
  let g = await open('plugins/color-kit/swiss/index.html')
  T('PE: お気に入りが無いときは書き出しのバーを出さない', await g.locator('#favx').isHidden())
  await g.click('#modes [data-level="85"]'); await wait(g, 400)
  for (let i = 0; i < 3; i++) { await g.click(`[data-pick="${i}"]`); await wait(g, 200); await g.click('#save'); await wait(g, 200) }
  T('PE: 3件・選んでいないときは全部', (await g.innerText('#favFile')) === 'JSON保存（全部）', await g.innerText('#favFile'))
  await g.check('[data-pk="0"]'); await g.check('[data-pk="2"]')
  T('PE: 2件選ぶと 2件', (await g.innerText('#favFile')) === 'JSON保存（2件）')
  const J = await download(g, '#favFile', 'pe.json')
  T('PE: JSON に選んだ2件だけ入る', J.format === 'sgcs-presets/v1' && J.presets.length === 2)
  await g.click('#favCopy'); await wait(g, 200)
  T('PE: コピーも同じ中身', JSON.stringify(JSON.parse(await clip(g))) === JSON.stringify(J))
  T('PE: 横にはみ出さない', await g.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await g.locator('.fav').screenshot({ path: path.join(shots, 'pe-fav.png') })
  await g.click('[data-rm="0"]'); await wait(g, 200)
  T('PE: 消すと選んだ数も減る', (await g.innerText('#favFile')) === 'JSON保存（1件）', await g.innerText('#favFile'))
  await g.close()

  // 2. Editorial Studio に読み込む
  g = await open('apps/editorial-studio/index.html')
  const st = async () => JSON.parse(await g.evaluate(() => localStorage.getItem('sgcs-studio-v2')))
  const frameBg = () => g.frameLocator('#article-frame').locator('html').evaluate((e) => getComputedStyle(e).getPropertyValue('--bg').trim() + ' ' + getComputedStyle(e.ownerDocument.body).backgroundColor)
  await g.click('#config-toggle'); await wait(g, 400)
  await g.setInputFiles('#custom-file', path.join(shots, 'pe.json')); await wait(g, 400)
  T('ES: ファイルで2件追加', (await g.innerText('#custom-status')).startsWith('2件追加 / 0件重複'), await g.innerText('#custom-status'))
  await g.setInputFiles('#custom-file', path.join(shots, 'pe.json')); await wait(g, 300)
  T('ES: 同じものは重ねて入らない', (await g.innerText('#custom-status')).startsWith('0件追加 / 2件重複'), await g.innerText('#custom-status'))
  const c = J.presets[1].config
  await g.click('[data-load="1"]'); await wait(g, 900)
  const s1 = await st()
  T('ES: 押すと主色・副色・紙・墨がその配色になる', s1.primary === c.primary && s1.secondary === c.secondary && JSON.stringify(s1.neutralCustom) === JSON.stringify(c.neutralCustom), s1)
  const h = c.neutralCustom[0], rgb = `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`
  T('ES: 記事の地も紙の色になる', (await frameBg()).includes(rgb), [await frameBg(), rgb])
  await g.click('#custom-paste-toggle'); await g.fill('#custom-paste-text', '{oops'); await g.click('#custom-paste-go')
  T('ES: 壊れた JSON は断る', (await g.innerText('#custom-status')).includes('形が崩れている'))
  await g.fill('#custom-paste-text', ''); await g.click('#custom-paste-go')
  T('ES: 空は断る', (await g.innerText('#custom-status')).includes('貼り付ける'))
  const q = JSON.parse(JSON.stringify(J)); q.presets = [{ name: '<img src=x onerror=alert(1)>', config: Object.assign({}, c, { primary: '#112233' }) }]
  await g.fill('#custom-paste-text', JSON.stringify(q)); await g.click('#custom-paste-go'); await wait(g, 200)
  T('ES: 貼り付けで1件追加・名前はそのまま文字で出る', (await g.innerText('#custom-status')).startsWith('1件追加') && (await g.locator('#custom-list img').count()) === 0, await g.innerText('#custom-status'))
  await g.close()

  // 3. Color Studio
  g = await open('apps/color-studio/index.html')
  await g.evaluate(() => { localStorage.removeItem('sgcs-custom-presets-v1'); localStorage.removeItem('sgcs-studio-v2'); localStorage.removeItem('sgcs-engine-v1'); localStorage.removeItem('sgcs-engine-open-v1') })
  await g.reload(); await wait(g, 2000)
  await g.click('#config-toggle'); await wait(g, 300)
  T('CS: 配色を作るは最初は閉じている', !(await g.evaluate(() => document.querySelector('#engine-config').open)))
  await g.locator('#engine-config summary').click(); await wait(g, 200)
  const P = '#engine-panel '
  const cards = () => g.locator(P + '.cke-pick').evaluateAll((a) => a.map((e) => e.getAttribute('aria-label')))
  T('CS: 案が8つ', (await cards()).length === 8)
  const swiss = await cards(); await g.click(P + '[data-cke=level][data-v="85"]'); await wait(g, 300); const av = await cards()
  T('CS: Avant-garde で案と崩し幅が変わる', JSON.stringify(swiss) !== JSON.stringify(av) && (await g.inputValue(P + '[data-cke-range=tension]')) === '85')
  await g.click('#theme'); await wait(g, 300)
  await g.click(P + '[data-pick="0"]'); await wait(g, 500)
  const S = await g.evaluate(() => JSON.parse(localStorage.getItem('sgcs-studio-v2')))
  T('CS: 案の4色が入り、ダークはそのまま', av[0].includes(S.primary) && av[0].includes(S.secondary) && S.neutralCustom.every((x) => av[0].includes(x)) && S.dark && S.t === 85 && S.strategy === 'Avant-garde', S)
  T('CS: 押した案に印', (await g.locator(P + '.cke-card.on').count()) === 1)
  await g.click('#undo'); await wait(g, 300)
  T('CS: 取り消すと戻り、印も消える', (await g.evaluate(() => ColorStudio.getState().tokens.primary)).toUpperCase() !== S.primary && (await g.locator(P + '.cke-card.on').count()) === 0)
  await g.click('#redo'); await g.click('#theme'); await wait(g, 200)
  const base = await g.locator('#custom-list .custom-row').count()
  await g.click(P + '[data-fav="0"]'); await g.click(P + '[data-fav="1"]'); await wait(g, 200)
  T('CS: ☆ でお気に入りに2件入り、☆ が ★ になる', (await g.locator('#custom-list .custom-row').count()) === base + 2 && (await g.locator(P + '.cke-fav:disabled').count()) === 2)
  T('CS: 選んでいないときは全部', (await g.innerText('#custom-export')) === 'JSON保存（全部）', await g.innerText('#custom-export'))
  const row = g.locator('#custom-list .custom-row').filter({ hasText: 'Avant-garde 85' }).first()
  await row.locator('[data-pick-preset]').check()
  const K = await download(g, '#custom-export', 'cs.json')
  T('CS: 選んだ1件だけ書き出す', K.format === 'sgcs-presets/v1' && K.presets.length === 1 && K.presets[0].name.startsWith('Avant-garde 85'), K.presets.map((x) => x.name))
  await g.locator('#custom-list [data-pick-preset]').first().check(); await g.click('#custom-copy'); await wait(g, 200)
  const names = JSON.parse(await clip(g)).presets.map((x) => x.name)
  T('CS: 組み込みの配色も選んで書き出せる', names.length === 2 && names.includes('indigo-yellow-duo'), names)
  await g.click(P + '[data-cke=source][data-v=fixed]'); await wait(g, 200)
  T('CS: 今の主色で固定すると全案がその主色', (await cards()).every((x) => x.includes(S.primary)))
  await g.click(P + '[data-cke=accents][data-v="2"]'); await g.click(P + '[data-cke=ink][data-v=colored]'); await g.click(P + '[data-cke=again]'); await wait(g, 300)
  T('CS: 固定・2色・色付き・別の案でも8案', (await cards()).length === 8)
  await g.click(P + '[data-cke=source][data-v=hue]'); const r = g.locator(P + '[data-cke-range=hue]'); await r.fill('200'); await r.dispatchEvent('change'); await wait(g, 200)
  T('CS: 色相で選ぶ欄が出て 200° になる', (await r.isVisible()) && (await g.innerText('#engine-panel')).includes('200°'))
  const w = await cards(); await g.reload(); await wait(g, 1800)
  T('CS: 設定と案を覚えている', JSON.stringify(await cards()) === JSON.stringify(w))
  T('CS: 開いたままを覚えている', await g.evaluate(() => document.querySelector('#engine-config').open))
  T('CS: お気に入りが残っている', (await g.locator('#custom-list .custom-row').count()) === base + 2)
  if ((await g.evaluate(() => document.body.dataset.config)) !== 'open') await g.click('#config-toggle')
  await g.click('#engine-to-fav'); await wait(g, 400)
  T('CS: 「お気に入り・JSON へ」で書き出しのボタンまで飛ぶ', await g.locator('#custom-export').evaluate((e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight }))
  // Color Studio で作ったお気に入りを Editorial Studio に読み込む
  await g.close()
  // 同じ端末では保存場所が共通なので、別の端末に持っていった場合として先に消す
  g = await open('apps/editorial-studio/index.html')
  await g.evaluate(() => localStorage.removeItem('sgcs-custom-presets-v1')); await g.reload(); await wait(g, 1500)
  await g.click('#config-toggle'); await wait(g, 300)
  await g.setInputFiles('#custom-file', path.join(shots, 'cs.json')); await wait(g, 300)
  T('ES: Color Studio で選んだお気に入りも読める', (await g.innerText('#custom-status')).startsWith('1件追加'), await g.innerText('#custom-status'))
  await g.close()

  // 4. 幅ごと・ダークではみ出さない
  for (const [file, n] of [['apps/color-studio/index.html', 'cs'], ['apps/editorial-studio/index.html', 'es']]) {
    for (const [wd, ht] of [[320, 640], [390, 844], [820, 1180], [1280, 800]]) {
      for (const dark of [false, true]) {
        if (n === 'es' && (dark || wd === 320)) continue
        g = await open(file); await g.setViewportSize({ width: wd, height: ht })
        if (dark !== ((await g.evaluate(() => document.documentElement.dataset.theme)) === 'dark')) await g.click('#theme')
        if ((await g.evaluate(() => document.body.dataset.config)) !== 'open') await g.click('#config-toggle')
        await wait(g, 300)
        await g.locator('#engine-config').evaluate((e) => { e.open = true; e.scrollIntoView({ block: 'start' }) }); await wait(g, 500)
        const o = await g.evaluate(() => { const c = document.querySelector('#configuration'); return [c.scrollWidth - c.clientWidth, document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('#engine-panel button,.preset-files button')].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent)] })
        T(`${n} ${wd}px ${dark ? 'ダーク' : 'ライト'} はみ出しなし`, o[0] <= 0 && o[1] <= 0 && !o[2].length, o)
        await g.screenshot({ path: path.join(shots, `${n}-${wd}-${dark ? 'dark' : 'light'}.png`) })
        await g.close()
      }
    }
  }
  T('JS の例外 0', !errs.length, errs)
  await b.close()
  console.log(`${ok} ok ${bad} NG（画面写真：${shots}）`)
  process.exit(bad ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
