import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const dist = join(checkout, 'dist');
const review = join(checkout, 'art/review');
const mime = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = resolve(dist, '.' + new URL(req.url, 'http://localhost').pathname);
  try {
    assert(path === dist || path.startsWith(dist + '/'));
    const isDir = (await stat(path)).isDirectory();
    const file = isDir ? join(path, 'index.html') : path;
    res.setHeader('Content-Type', mime[file.split('.').pop()] ?? 'application/octet-stream');
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end('Not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.REVIEW_CHROMIUM });
const errors = [];
const languageTheme = ['', '?theme=dark', '?lang=ja', '?lang=ja&theme=dark'];
const sizes = [[1440,1000], [768,1024], [390,844], [320,844], [1024,900]];
const variants = ['v1', 'v2', 'v3'];
let assertions = 0;
const check = (actual, expected, name) => { assert.equal(actual, expected, name); assertions++; };
try {
  await mkdir(review, { recursive: true });
  const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 1 });
  page.on('pageerror', (error) => errors.push(String(error)));
  for (const variant of variants) {
    for (const [width, height] of sizes) {
      for (const [index, suffix] of languageTheme.entries()) {
        const ja = index >= 2;
        const dark = index % 2 === 1;
        await page.setViewportSize({ width, height });
        const response = await page.goto(url + '/design-review/' + variant + '/' + suffix);
        check(response.status(), 200, 'review route');
        await page.evaluate(() => document.fonts.ready);
        check(await page.locator('[data-category]').count(), 6, 'five categories and reset filter');
        check(await page.locator('.work:visible').count(), 6, 'same fixture count');
        check(await page.locator('html').getAttribute('lang'), ja ? 'ja' : 'en', 'document locale');
        check(await page.locator('html').getAttribute('data-theme'), dark ? 'dark' : 'light', 'document theme');
        const dimensions = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.querySelector('h1').scrollWidth, document.querySelector('h1').clientWidth]);
        check(dimensions[0], dimensions[1], variant + ' document overflow ' + width + suffix);
        check(dimensions[2], dimensions[3], variant + ' title overflow ' + width + suffix);
        if ([1440,768,390].includes(width)) {
          const file = `${variant}-${width}x${height}-${ja ? 'ja' : 'en'}-${dark ? 'dark' : 'light'}`;
          await page.screenshot({ path: join(review, file + '.png'), animations: 'disabled' });
          if (width === 1440 && index === 0) {
            await page.locator('#archive').scrollIntoViewIfNeeded();
            await page.evaluate(() => document.querySelector('#archive').scrollIntoView());
            await page.screenshot({ path: join(review, variant + '-collection.png'), animations: 'disabled' });
          }
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + '/design-review/' + variant + '/');
    const angle = page.locator('.exhibition [data-knob="angle"]');
    await angle.focus();
    await angle.press('End');
    check(await angle.inputValue(), '35', 'angle keyboard input');
    check(await page.locator('.exhibition .angle-value').textContent(), '35°', 'angle readout');
    check(await page.locator('.exhibition .prism-object').evaluate((el) => el.style.transform), 'rotate(35deg)', 'angle changes exhibit');
    const hue = page.locator('.exhibition [data-knob="hue"]');
    await hue.press('End');
    check(await page.locator('.exhibition .hue-value').textContent(), '100%', 'dispersion readout');
    assert.match(await page.locator('.exhibition .prism-object').evaluate((el) => el.style.filter), /hue-rotate\(114deg\)/);
    assertions++;
    await page.locator('.exhibition [data-reset]').click();
    check(await angle.inputValue(), '0', 'prism reset');
    check(await hue.inputValue(), '24', 'dispersion reset');
    await page.locator('.exhibit-label button').click();
    const dialog = page.getByRole('dialog');
    check(await dialog.locator('h2').textContent(), 'Prismatic Surface', 'premium detail');
    check(await dialog.getByText('The full implementation package', { exact: false }).count(), 1, 'truthful premium status');
    await page.keyboard.press('Escape');
    check(await dialog.count(), 0, 'Escape dismisses detail');
    check(await page.locator('.exhibit-label button').evaluate((el) => document.activeElement === el), true, 'focus restored');
    await page.locator('[data-category="typography"]').click();
    check(await page.locator('.work:visible').count(), 1, 'category filter');
    await page.locator('.work:visible button').click();
    await dialog.locator('[data-specimen]').fill('Independent design.');
    check(await dialog.locator('.live-specimen').textContent(), 'Independent design.', 'type specimen text');
    await dialog.locator('[data-size]').press('End');
    check(await dialog.locator('.live-specimen').evaluate((el) => getComputedStyle(el).fontSize), '86px', 'type size');
    await dialog.getByRole('button', { name: 'Close exhibit' }).click();
    await page.locator('[data-category=""]').click();
    await page.locator('[data-search]').click();
    await page.locator('#query').fill('metric');
    check(await page.locator('.work:visible').count(), 1, 'archive search');
    await page.locator('.work:visible button').click();
    await dialog.locator('[data-fixture]').selectOption('b');
    check(await dialog.locator('.live-chart b').allTextContents().then((values) => values.join()), '81,45,67', 'chart fixture changes');
    await page.keyboard.press('Escape');
    await page.locator('#query').fill('unmatched-zz');
    check(await page.locator('#no-results').isVisible(), true, 'no results state');
    await page.locator('[data-clear]').click();
    check(await page.locator('.work:visible').count(), 6, 'clears search');
    for (const id of ['editorial-neutral', 'editorial-card', 'scroll-reveal']) {
      await page.locator('.work [data-work="' + id + '"]').click();
      if (id === 'editorial-neutral') {
        await dialog.locator('[data-color="#37308E"]').click();
        check(await dialog.locator('output').textContent(), '#37308E', 'palette swatch');
      }
      if (id === 'editorial-card') {
        await dialog.locator('[data-density]').selectOption('compact');
        check(await dialog.locator('.mini-card.compact').count(), 1, 'card density');
      }
      if (id === 'scroll-reveal') {
        await dialog.locator('.scroll-stage').press('End');
        await page.waitForFunction(() => Number(document.querySelector('.scroll-stage').style.getPropertyValue('--progress')) === 1);
        await dialog.locator('[data-replay]').click();
        check(await dialog.locator('.scroll-stage').evaluate((el) => el.scrollTop), 0, 'scroll replay');
      }
      await page.keyboard.press('Escape');
    }
    await page.locator('a[aria-label="Dark theme"]').click();
    await page.getByRole('link', { name: '日本語に切り替え' }).click();
    await page.getByRole('navigation', { name: 'レイアウト比較' }).getByRole('link', { name: 'V2 Featured Exhibition' }).click();
    check(await page.locator('html').getAttribute('data-theme'), 'dark', 'theme survives layout switch');
    check(await page.locator('html').getAttribute('lang'), 'ja', 'locale survives layout switch');
    console.log(variant + ': responsive theme/locale matrix and six exhibit interaction flows passed');
  }
  const touch = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
  await touch.goto(url + '/design-review/v2/');
  await touch.locator('.exhibition [data-knob="angle"]').tap({ position: { x: 12, y: 10 } });
  assert.notEqual(await touch.locator('.exhibition [data-knob="angle"]').inputValue(), '0');
  assertions++;
  await touch.locator('.exhibition [data-reset]').tap();
  check(await touch.locator('.exhibition [data-knob="angle"]').inputValue(), '0', 'touch reset');
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(url + '/form-archive-review.html');
  await page.getByRole('link', { name: 'V3 Atelier Journal' }).click();
  check(await page.locator('body').getAttribute('class'), 'v3', 'portable HTML layout switching');
  await page.locator('.exhibit-label button').click();
  check(await page.getByRole('dialog').locator('h2').textContent(), 'Prismatic Surface', 'portable HTML exhibit');
  check(requests.filter((request) => !request.includes('/form-archive-review.html') && !request.startsWith('data:')).length, 0, 'portable HTML loads no external resources');
  check((await page.goto(url + '/design-review/v4/')).status(), 404, 'invalid review route');
  check(errors.length, 0, errors.join(' | '));
  console.log(`PASS — ${assertions} assertions, 60 responsive states, three layouts, all six demos, emulated touch and portable HTML`);
} finally {
  await browser.close();
  server.close();
}
