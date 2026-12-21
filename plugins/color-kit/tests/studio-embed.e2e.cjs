// Swiss Palette Engine を Color Studio のメイン画面に埋めた形を、ブラウザで通しで確かめる（クラやん 2026-12-21）。
// 実行：node plugins/color-kit/tests/studio-embed.e2e.cjs [画面写真の置き場所]
// Playwright（Chromium）が要る。CI は .github/workflows/color-kit-e2e.yml。
//  1. Swiss Palette Engine（plugins/color-kit/swiss）単体：今までどおり動き、お気に入りを選んで JSON 保存・コピーできる
//  2. Editorial Studio：その JSON をファイル・貼り付けで読み込み、記事の地まで変わる
//  3. Color Studio：面積配分の下に「作る所」、いちばん下に「見本」。案を押すとポスターの4色と面積配分がそのまま入り、スライダーで動かせる
//  4. 端末の幅ごと・ダークで、横にはみ出さない
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const path = require('path'), fs = require('fs'), os = require('os')
const ROOT = path.resolve(__dirname, '../../..')
const url = (p) => 'file://' + path.join(ROOT, p)
const shots = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'color-kit-e2e-'))
fs.mkdirSync(shots, { recursive: true })
let ok = 0, bad = 0
const T = (name, cond, extra) => { if (cond) { ok++; console.log(' ok', name) } else { bad++; console.log('NG ', name, extra === undefined ? '' : JSON.stringify(extra)) } }
const wait = (p, ms) => p.waitForTimeout(ms)
// 案のカードから、紙・墨・主色・副色と面積の % を読む（カードの文字は単体のページと同じ）
const HEX = /#[0-9A-F]{6}/g
const readCard = (txt) => {
  const [paper, ink, primary, secondary] = txt.match(HEX) || []
  const pct = {}; for (const [, k, v] of txt.matchAll(/(紙|墨|主色|副色) (\d+)%/g)) pct[k] = +v
  return { paper, ink, primary, secondary, pct }
}

;(async () => {
  const b = await chromium.launch()
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, acceptDownloads: true })
  await cx.grantPermissions(['clipboard-read', 'clipboard-write'])
  const errs = []
  const open = async (p) => {
    const g = await cx.newPage(); g.on('pageerror', (e) => errs.push(p + ' ' + e.message)); g.on('dialog', (d) => d.accept())
    await g.goto(url(p), { waitUntil: 'domcontentloaded' }); await wait(g, 2500); return g
  }
  const clip = (g) => g.evaluate(() => navigator.clipboard.readText())
  const download = async (g, sel, name) => {
    const [d] = await Promise.all([g.waitForEvent('download'), g.click(sel)])
    const f = path.join(shots, name); await d.saveAs(f); return JSON.parse(fs.readFileSync(f, 'utf8'))
  }

  // 1. Swiss Palette Engine 単体
  let g = await open('plugins/color-kit/swiss/index.html')
  T('PE: 案が8つ出る', (await g.locator('#res .card').count()) === 8)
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
  await g.click('#t-poster'); await wait(g, 800)
  T('PE: ポスターの見本が出る', (await g.locator('#panel svg').count()) > 0)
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
  const q = JSON.parse(JSON.stringify(J)); q.presets = [{ name: '<img src=x onerror=alert(1)>', config: Object.assign({}, c, { primary: '#112233' }) }]
  await g.fill('#custom-paste-text', JSON.stringify(q)); await g.click('#custom-paste-go'); await wait(g, 200)
  T('ES: 貼り付けで1件追加・名前はそのまま文字で出る', (await g.innerText('#custom-status')).startsWith('1件追加') && (await g.locator('#custom-list img').count()) === 0, await g.innerText('#custom-status'))
  T('ES: Editorial Studio にも作る所が入っている', (await g.locator('#ck-engine .card').count()) === 8)
  await g.close()

  // 3. Color Studio
  g = await open('apps/color-studio/index.html')
  await g.evaluate(() => { for (const k of ['sgcs-custom-presets-v1', 'sgcs-studio-v2', 'color-kit:swiss:favorites:v1']) localStorage.removeItem(k) })
  await g.reload(); await wait(g, 2500)
  const S = () => g.evaluate(() => JSON.parse(localStorage.getItem('sgcs-studio-v2') || 'null'))
  T('CS: 設定パネルの「配色を作る」は無い', (await g.locator('#engine-config').count()) === 0)
  T('CS: 作る所は面積配分のすぐ下', await g.evaluate(() => { const a = document.querySelector('#area-studio'), e = document.querySelector('#ck-engine'); return a.closest('section').nextElementSibling.contains(e) }))
  T('CS: 見本はメイン画面のいちばん下', await g.evaluate(() => document.querySelector('main.preview-panel').lastElementChild.contains(document.querySelector('#ck-bottom'))))
  T('CS: 案が8つ（単体と同じカード）', (await g.locator('#ck-engine .card').count()) === 8)
  T('CS: 条件の操作が単体と同じだけある', (await g.locator('#ck-engine #picker, #ck-engine #hex, #ck-engine #hue, #ck-engine #acc, #ck-engine #ink, #ck-engine #again, #ck-engine #tension').count()) === 7)
  const sw = await g.locator('#ck-engine .card .hexes').allInnerTexts()
  await g.click('#ck-engine #modes [data-level="85"]'); await wait(g, 500)
  const av = await g.locator('#ck-engine .card .hexes').allInnerTexts()
  T('CS: Avant-garde で案と崩し幅が変わる', JSON.stringify(sw) !== JSON.stringify(av) && (await g.inputValue('#ck-engine #tension')) === '85')
  const before = await S()
  await g.click('#ck-engine [data-pick="1"]'); await wait(g, 800)
  const card = readCard(await g.locator('#ck-engine .card').nth(1).innerText())
  const s2 = await S()
  T('CS: 案を押すと主色・副色・紙・墨がそのまま入る', !!s2 && s2.primary === card.primary && s2.secondary === card.secondary && JSON.stringify(s2.neutralCustom) === JSON.stringify([card.paper, card.ink]), [card, s2 && [s2.primary, s2.secondary, s2.neutralCustom]])
  T('CS: ポスターの色も変わる', (await g.evaluate(() => ColorStudio.getState().tokens.primary)).toUpperCase() === card.primary)
  const tgt = s2 && s2.areaEdit && s2.areaEdit.target
  T('CS: 案の面積の比率が面積配分に入る', !!tgt && tgt.white === card.pct['紙'] && tgt.black === card.pct['墨'] && tgt.primary === card.pct['主色'] && tgt.secondary === card.pct['副色'], [tgt, card.pct])
  T('CS: 面積配分のスライダーにも同じ値', (await g.inputValue('#area-studio [data-area-share="primary"]')) === String(card.pct['主色']))
  T('CS: 押した案に印', (await g.locator('#ck-engine .card.on').count()) === 1)
  await g.click('#undo'); await wait(g, 400)
  T('CS: 取り消すと前の配色に戻る', (await S()).primary === (before && before.primary), [(await S()).primary, before && before.primary])
  await g.click('#redo'); await wait(g, 400)
  T('CS: やり直すと案の配色に戻る', (await S()).primary === card.primary)
  const inp = g.locator('#area-studio [data-area-share="primary"]'), want = Math.min(90, card.pct['主色'] + 10)
  await inp.fill(String(want)); await inp.dispatchEvent('change'); await wait(g, 500)
  T('CS: 入った面積をスライダー（数値）で動かせる', (await S()).areaEdit.target.primary === want, (await S()).areaEdit)
  await g.click('#theme'); await wait(g, 300)
  T('CS: ダークにすると埋めた所もダーク', (await g.evaluate(() => document.querySelector('#ck-engine').dataset.theme)) === 'dark')
  await g.click('#ck-engine [data-pick="2"]'); await wait(g, 800)
  const card2 = readCard(await g.locator('#ck-engine .card').nth(2).innerText()), s3 = await S()
  T('CS: ダークのまま案を入れると、紙の比率は地（Black）に入る', s3.dark && s3.areaEdit.target.black === card2.pct['紙'] && s3.primary === card2.primary, s3.areaEdit)
  await g.click('#theme'); await wait(g, 300)
  await g.click('#ck-bottom #t-poster'); await wait(g, 1200)
  T('CS: いちばん下にポスターの見本が出る', (await g.locator('#ck-bottom #panel svg').count()) > 0)
  T('CS: いちばん下に知っている配色と参考の一覧', (await g.locator('#ck-bottom #known > div').count()) === 4 && (await g.locator('#ck-bottom #corp .it').count()) > 10)
  await g.click('#ck-bottom #save'); await wait(g, 300)
  T('CS: 見本の「この配色を保存」で保存した配色に入る', (await g.locator('#ck-engine #favs .fi').count()) === 1)
  const K = await download(g, '#ck-engine #favFile', 'cs-swiss.json')
  T('CS: 保存した配色を JSON で書き出せる', K.format === 'sgcs-presets/v1' && K.presets.length === 1)
  const use = g.locator('#ck-bottom [data-use]').first(); const useId = await use.getAttribute('data-use')
  await use.click(); await wait(g, 800)
  T('CS: 参考の「使う」でも Color Studio に入る', (await S()).primary !== s3.primary && (await g.locator(`#ck-bottom .it.on[data-id="${useId}"]`).count()) === 1, [(await S()).primary, s3.primary])
  T('CS: お気に入り（Color Studio の保存）を選んで書き出すボタンは残っている', (await g.locator('#custom-export').count()) === 1 && (await g.locator('#custom-copy').count()) === 1)
  await g.screenshot({ path: path.join(shots, 'cs-390-full.png'), fullPage: true })
  await g.close()
  // Color Studio で書き出した配色を Editorial Studio へ
  g = await open('apps/editorial-studio/index.html')
  await g.evaluate(() => localStorage.removeItem('sgcs-custom-presets-v1')); await g.reload(); await wait(g, 2000)
  await g.click('#config-toggle'); await wait(g, 300)
  await g.setInputFiles('#custom-file', path.join(shots, 'cs-swiss.json')); await wait(g, 300)
  T('ES: Color Studio で書き出した配色も読める', (await g.innerText('#custom-status')).startsWith('1件追加'), await g.innerText('#custom-status'))
  await g.close()

  // 4. 幅ごと・ダークではみ出さない
  for (const [wd, ht] of [[320, 640], [390, 844], [820, 1180], [1280, 800]]) {
    for (const dark of [false, true]) {
      g = await open('apps/color-studio/index.html'); await g.setViewportSize({ width: wd, height: ht }); await wait(g, 300)
      if (dark !== ((await g.evaluate(() => document.documentElement.dataset.theme)) === 'dark')) { await g.click('#theme'); await wait(g, 300) }
      await g.locator('#ck-engine').scrollIntoViewIfNeeded(); await wait(g, 400)
      const o = await g.evaluate(() => { const m = document.querySelector('main.preview-panel'); return [document.documentElement.scrollWidth - innerWidth, m.scrollWidth - m.clientWidth] })
      T(`cs ${wd}px ${dark ? 'ダーク' : 'ライト'} はみ出しなし`, o[0] <= 0 && o[1] <= 0, o)
      await g.screenshot({ path: path.join(shots, `cs-${wd}-${dark ? 'dark' : 'light'}.png`) })
      await g.close()
    }
  }
  T('JS の例外 0', !errs.length, errs)
  await b.close()
  console.log(`${ok} ok ${bad} NG（画面写真：${shots}）`)
  process.exit(bad ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
