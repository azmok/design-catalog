import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { serveReviewBuild } from './review-server.mjs';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const captures = join(checkout, 'art/phase-2');
const { server, url } = await serveReviewBuild(checkout);
const browser = await chromium.launch({ executablePath: process.env.REVIEW_CHROMIUM });
const errors = [];

try {
  await mkdir(captures, { recursive:true });
  const context = await browser.newContext({
    viewport: { width:1440, height:1000 }, colorScheme:'dark', reducedMotion:'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  if (process.env.REVIEW_FONT_TRANSPORT === 'system') {
    // Use the system trust store in environments whose browser lacks the proxy CA.
    const run = promisify(execFile);
    await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async (route) => {
      const request = route.request();
      const endpoint = new URL(request.url());
      const stylesheet = endpoint.hostname === 'fonts.googleapis.com';
      const { stdout } = await run('curl', [
        '--fail', '--silent', '--show-error', '--max-time', '15',
        '--user-agent', request.headers()['user-agent'] ?? 'Mozilla/5.0',
        endpoint.href,
      ], { encoding:'buffer', maxBuffer:8 * 1024 * 1024 });
      await route.fulfill({
        status:200, body:stdout,
        contentType:stylesheet ? 'text/css; charset=utf-8' : 'font/woff2',
        headers: { 'Access-Control-Allow-Origin':'*' },
      });
    });
  }

  await page.goto(url);
  const theme = () => page.locator('html').getAttribute('data-theme');
  assert.equal(await theme(), 'dark', 'follows system before a choice');
  assert.equal(await page.locator('.review-nav').count(), 0, 'V1 is the site home');
  assert.equal(await page.locator('a[href="/design-system/"]').count(), 0, 'studio is outside normal navigation');
  await page.getByRole('button', { name:'Dark theme' }).press('Space');
  assert.equal(await theme(), 'light');
  await page.reload();
  assert.equal(await theme(), 'light', 'theme choice persists after reload');

  await page.goto(url + '/design-system/');
  const frame = page.frameLocator('#type-preview');
  const stage = frame.locator('html');
  const hero = frame.locator('[data-type="display"]');
  const box = frame.locator('.box-preview');
  const heading = frame.locator('#archive-title');
  const shell = frame.locator('.shell');
  const css = (locator, property) => locator.evaluate((element, field) => getComputedStyle(element)[field], property);
  const slider = (key) => page.locator('#type-' + key);
  assert.equal(await theme(), 'light', 'theme choice persists across pages');
  await box.waitFor();
  assert.equal(await stage.getAttribute('data-theme'), 'light');
  assert.equal(await css(frame.locator('.prism-object'), 'transitionDuration'), '0s');
  const contrasts = await page.evaluate(() => {
    function luminance(hex) {
      const raw = hex.replace('#', '');
      const full = raw.length === 3 ? [...raw].map((value) => value.repeat(2)).join('') : raw;
      const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
      const [r, g, b] = rgb.map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
      return .2126 * r + .7152 * g + .0722 * b;
    }
    const root = document.documentElement;
    const previous = root.dataset.theme;
    const results = {};
    for (const theme of ['light', 'dark']) {
      root.dataset.theme = theme;
      const style = getComputedStyle(root);
      const measure = (name) => luminance(style.getPropertyValue(name).trim());
      const canvas = measure('--canvas');
      results[theme] = ['--ink', '--muted', '--accent'].map((name) => {
        const color = measure(name);
        return (Math.max(color, canvas) + .05) / (Math.min(color, canvas) + .05);
      });
    }
    root.dataset.theme = previous;
    return results;
  });
  assert(Object.values(contrasts).flat().every((ratio) => ratio >= 4.5), 'primary text contrast');
  await page.getByRole('button', { name:'ダークテーマ' }).click();
  await frame.locator('html[data-theme="dark"]').waitFor();
  await frame.getByRole('button', { name:'Dark theme' }).click();
  await page.locator('html[data-theme="light"]').waitFor();

  assert.equal(await page.locator('#save-css').isDisabled(), true);
  const initialHeroSize = parseFloat(await css(hero, 'fontSize'));
  await slider('scale').press('ArrowRight');
  assert.equal(await slider('scale').inputValue(), '101');
  await slider('scale').fill('110');
  const grownHero = parseFloat(await css(hero, 'fontSize'));
  assert(Math.abs(grownHero / initialHeroSize - 1.1) < .005);
  await slider('margin-inline').fill('24');
  await slider('padding-block').fill('12');
  assert.equal(await css(shell, 'marginLeft'), '24px');
  assert.equal(await css(shell, 'paddingTop'), '12px');

  await page.locator('#type-target').selectOption('heading');
  await slider('leading').fill('1.25');
  await slider('tracking').fill('0.04');
  await slider('margin-block').fill('16');
  await slider('padding-inline').fill('12');
  const headingSize = parseFloat(await css(heading, 'fontSize'));
  assert(Math.abs(parseFloat(await css(heading, 'lineHeight')) / headingSize - 1.25) < .001);
  assert(Math.abs(parseFloat(await css(heading, 'letterSpacing')) / headingSize - .04) < .001);
  assert.equal(await css(heading, 'marginTop'), '16px');
  assert.equal(await css(heading, 'paddingLeft'), '12px');
  assert.equal(await css(hero, 'paddingLeft'), '0px');
  assert.match(await css(frame.locator('.box-padding'), 'borderLeftWidth'), /^12px$/);
  await page.locator('#show-box').uncheck();
  await box.waitFor({ state:'hidden' });
  await page.locator('#show-box').check();
  await box.waitFor();

  await page.locator('#type-font').selectOption('DM Sans');
  await page.getByRole('status').filter({ hasText:'DM Sans を適用しました' }).waitFor({ timeout:18000 });
  assert.match(await css(heading, 'fontFamily'), /^"DM Sans"/);
  assert.equal(await heading.evaluate(async (el) => (await el.ownerDocument.fonts.load('400 16px "DM Sans"', 'Typography')).length > 0), true);
  await page.route('https://fonts.googleapis.com/css2?family=Manrope**', (route) => route.abort());
  await page.locator('#type-font').selectOption('Manrope');
  await page.getByRole('status').filter({ hasText:'Manrope を読み込めませんでした' }).waitFor();
  assert.match(await css(heading, 'fontFamily'), /^"DM Sans"/);

  await page.locator('#preview-width').selectOption('768');
  assert.equal(await stage.evaluate(() => innerWidth), 768);
  await page.locator('#preview-language').selectOption('ja');
  await frame.locator('html[lang="ja"]').waitFor();
  await frame.locator('.box-preview').waitFor();
  assert.equal(await css(heading, 'paddingLeft'), '12px');
  await page.locator('#type-font').selectOption('Noto Serif JP');
  await page.getByRole('status').filter({ hasText:'Noto Serif JP を適用しました' }).waitFor({ timeout:18000 });
  assert.match(await css(heading, 'fontFamily'), /^"Noto Serif JP"/);

  const downloadEvent = page.waitForEvent('download');
  await page.locator('#save-css').click();
  const download = await downloadEvent;
  assert.equal(download.suggestedFilename(), 'form-archive-typography.css');
  const exported = await readFile(await download.path(), 'utf8');
  assert.match(exported, /@import.*Noto\+Serif\+JP/);
  assert.match(exported, /--fa-heading-padding-inline: 12px/);
  assert.match(exported, /--fa-site-scale: 1.1/);
  const reapplied = await context.newPage();
  await reapplied.goto(url + '/?lang=ja');
  await reapplied.addStyleTag({ content: exported });
  assert.equal(await css(reapplied.locator('#archive-title'), 'paddingLeft'), '12px');
  assert.match(await css(reapplied.locator('#archive-title'), 'fontFamily'), /^"Noto Serif JP"/);
  await reapplied.close();

  await page.locator('#preview-language').selectOption('en');
  await frame.locator('html[lang="en"]').waitFor();
  await page.locator('#type-target').selectOption('display');
  await slider('margin-block').fill('28');
  await slider('padding-inline').fill('12');
  await page.locator('#preview-width').selectOption('fit');
  await page.evaluate(() => scrollTo(0, 0));
  await stage.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path:join(captures,'studio-1440x1000-light.png'), animations:'disabled' });
  await page.getByRole('button', { name:'ダークテーマ' }).click();
  await frame.locator('html[data-theme="dark"]').waitFor();
  await page.screenshot({ path:join(captures,'studio-1440x1000-dark.png'), animations:'disabled' });

  await page.locator('#reset-target').click();
  assert.doesNotMatch(await page.locator('#css-output').inputValue(), /--fa-display-/);
  assert.match(await page.locator('#css-output').inputValue(), /--fa-heading-padding-inline/);
  await page.locator('#reset-all').click();
  assert.equal(await page.locator('#css-output').inputValue(), '');
  assert.equal(await page.locator('#save-css').isDisabled(), true);
  for (const width of [320,390,768]) {
    await page.setViewportSize({ width, height:844 });
    await page.reload();
    await box.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'studio has no horizontal overflow');
    assert.equal(await stage.evaluate(() => document.documentElement.scrollWidth), await stage.evaluate(() => innerWidth), 'embedded page fits');
    if (width === 390) {
      await page.screenshot({ path:join(captures,'studio-390x844-preview.png'), animations:'disabled' });
      await slider('padding-inline').evaluate((element) => element.scrollIntoView({ block:'end' }));
      await slider('padding-inline').press('ArrowRight');
      assert.equal(await css(shell, 'paddingLeft'), '21px');
      assert.equal(await page.locator('.studio-preview').evaluate((element) => element.getBoundingClientRect().top), 0);
      await page.screenshot({ path:join(captures,'studio-390x844-controls.png'), animations:'disabled' });
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS: site-wide theme, typography scopes, box overlay, responsive preview, live fonts, failed-font recovery, CSS export and reapplication');
} finally {
  await browser.close();
  server.close();
}
