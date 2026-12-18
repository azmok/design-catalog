// 見本のブラウザ確認（クラやん 2026-12-19）。実行：node plugins/zoom-kit/check.cjs [画面写真の置き場所]
// Playwright（Chromium）が要る。390px・1280px × ライト・ダークで、寄る→一覧→タップ→引く→Esc→Home、スマホ幅のタッチのピンチだけで全段の往復を確かめる。
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const path = require('path'), fs = require('fs'), os = require('os')
const url = 'file://' + path.join(__dirname, 'index.html')
const shots = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'zoom-kit-'))
fs.mkdirSync(shots, { recursive: true })
;(async () => {
  const b = await chromium.launch(); const out = []; const errs = []
  for (const [name, vp, light] of [['pc-dark', {width:1280,height:800}, false], ['sp-dark', {width:390,height:844}, false], ['pc-light', {width:1280,height:800}, true], ['sp-light', {width:390,height:844}, true]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: name.startsWith('sp') })
    await ctx.addInitScript((l) => { localStorage.setItem('rz.light', l ? '1' : '0') }, light)
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(name + ' ' + m.text()))
    await p.goto(url); await p.waitForTimeout(300)
    await p.screenshot({ path: `${shots}/${name}-0-overview.png` })
    const st = () => p.evaluate(() => ({ active: rz.z.active.id, level: +rz.z.level.toFixed(2), chain: rz.z.chain.map(n => n.id).join('>') }))
    const r = { name, overview: await st() }
    // overflow check
    r.overflow = await p.evaluate(() => [...document.querySelectorAll('header *, footer *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1) && !e.closest('#kids') }).map(e => e.tagName + '.' + e.className + ':' + e.textContent.slice(0, 20)))
    // wheel toward first project, continuously
    const target = await p.evaluate(() => { const s = rz.z.solve(rz.view).get('harbor'); return { x: s.sx, y: s.sy } })
    const levels = []
    for (let i = 0; i < 40; i++) { await p.mouse.move(target.x, target.y); await p.mouse.wheel(0, -60); levels.push((await st()).level) }
    r.wheelIn = await st(); r.levelMonotonic = levels.every((v, i) => i === 0 || v >= levels[i - 1] - 0.01)
    await p.screenshot({ path: `${shots}/${name}-1-wheel.png` })
    // tap a child via pick: fly to harbor/1 via button in #kids
    await p.click('#kids button >> nth=1'); await p.waitForTimeout(1800)
    r.afterKid = await st(); await p.screenshot({ path: `${shots}/${name}-2-kid.png` })
    // canvas tap on a visible grandchild
    const g = await p.evaluate(() => { const a = rz.z.active; const c = a.children[0]; const s = rz.z.solve(rz.view).get(c.id); return s && { x: s.sx, y: s.sy, id: c.id } })
    if (g) { await p.mouse.click(g.x, g.y); await p.waitForTimeout(1800); r.afterTap = await st(); r.tapTarget = g.id }
    await p.screenshot({ path: `${shots}/${name}-3-tap.png` })
    // mid-transition frame: zoom out partially
    for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 60) }
    await p.waitForTimeout(100); r.midOut = await st(); await p.screenshot({ path: `${shots}/${name}-4-mid.png` })
    await p.keyboard.press('Escape'); await p.waitForTimeout(1600); r.esc = await st()
    await p.keyboard.press('Home'); await p.waitForTimeout(2000); r.home = await st()
    out.push(r); await ctx.close()
  }
  // touch pinch via CDP on mobile
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 })
  const p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(300)
  const cdp = await ctx.newCDPSession(p)
  const st = () => p.evaluate(() => ({ active: rz.z.active.id, level: +rz.z.level.toFixed(2) }))
  async function pinch(cx, cy, d0, d1, steps = 12, ex = cx, ey = cy) {
    const tp = (d, x, y) => [{ x: x - d / 2, y, id: 1 }, { x: x + d / 2, y, id: 2 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(d0, cx, cy) })
    for (let i = 1; i <= steps; i++) { const t = i / steps; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(d0 + (d1 - d0) * t, cx + (ex - cx) * t, cy + (ey - cy) * t) }) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  const seq = []
  for (let k = 0; k < 22; k++) { const t = await p.evaluate(() => { const ch = rz.z.active.children; if (!ch) return null; const s = rz.z.solve(rz.view).get(ch[0].id); return s && { x: s.sx, y: s.sy } }); const c = t || { x: 195, y: 422 }; await pinch(Math.max(50, Math.min(340, c.x)), Math.max(120, Math.min(700, c.y)), 60, 150, 12, 195, 422); seq.push(await st()) }
  const pin = { inPath: [...new Set(seq.map(s => s.active))], level: seq.at(-1).level }
  for (let k = 0; k < 22; k++) { await pinch(195, 422, 220, 90); seq.push(await st()) }
  pin.outPath = [...new Set(seq.slice(22).map(s => s.active))]; pin.final = seq.at(-1)
  await p.screenshot({ path: path.join(shots, 'pinch-end.png') })
  await b.close()
  const bad = []
  for (const r of out) {
    if (r.overflow.length) bad.push(`${r.name}: はみ出し ${r.overflow.join(', ')}`)
    if (r.overview.active !== 'root' || r.home.active !== 'root') bad.push(`${r.name}: 全体に戻らない`)
    if (r.afterTap?.active !== r.tapTarget) bad.push(`${r.name}: タップで入れない`)
    if (r.afterKid.chain.split('>').length !== 3) bad.push(`${r.name}: 一覧から入れない`)
  }
  if (pin.inPath.length < 5) bad.push(`ピンチで一番下まで入れない：${pin.inPath.join(' → ')}`)
  if (pin.final.active !== 'root') bad.push('ピンチで全体まで戻れない')
  bad.push(...errs)
  console.log(JSON.stringify({ shots, pin: { in: pin.inPath.join(' → '), out: pin.outPath.join(' → ') }, bad }, null, 1))
  process.exit(bad.length ? 1 : 0)
})()
