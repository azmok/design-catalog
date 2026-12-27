'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const TK = require('../typography-kit.js');

const ROOT = path.resolve(__dirname, '../../..');
const SNAPSHOT = JSON.parse(fs.readFileSync(path.join(__dirname, '../original-snapshot.json'), 'utf8'));

test('plugin source contains no closing script tag sequence (build_apps.py safety)', () => {
  const src = fs.readFileSync(path.join(__dirname, '../typography-kit.js'), 'utf8');
  assert.equal(/<\/script/i.test(src), false);
});

test('original snapshot matches immutable baseline and is cloned on read', () => {
  const s1 = TK.getOriginalSnapshot();
  assert.equal(s1.id, 'original-editorial-v1');
  assert.equal(s1.immutable, true);
  const { sourceSelector: _ignored, ...snapshotBody } = SNAPSHOT.roles.body;
  assert.deepEqual(s1.roles.body, snapshotBody);
  assert.deepEqual(s1.roles.meta.latin, { family: 'Inter Tight', weight: 500 });
  assert.equal(SNAPSHOT.source.commit, '06f571c320ac2e8280b568aeb7aeefce53666d24');

  // Mutating returned object must not affect internal snapshot
  s1.roles.body.sizePx = 99;
  const s2 = TK.getOriginalSnapshot();
  assert.equal(s2.roles.body.sizePx, 16);
});

test('the default preset matches mixed-type tokens (tablet)', () => {
  const tok = JSON.parse(fs.readFileSync(path.join(__dirname, '../../mixed-type/tokens.json'), 'utf8'));
  const p = TK.listPresets().find(x => x.id === TK.defaultPresetId);
  const face = Object.values(tok.presets).find(x => x.default);
  for (const [role, from] of Object.entries({ title: 'title', heading: 'heading-2', body: 'body', caption: 'caption', meta: 'meta-label' })) {
    const a = p.roles[role], b = tok.roles[from];
    assert.equal(a.latin.family, tok.latin[face.latin].family);
    assert.equal(a.ja.family, tok.japanese.family);
    assert.equal(a.ja.weight, b.weight);
    assert.equal(a.latin.weight, tok.latin[face.latin].weights[b.weight]);
    assert.equal(a.sizePx, Math.round(b.tablet.size));
    assert.equal(Math.round(a.sizePx * a.lineHeight), b.tablet.line);
    assert.equal(a.trackingEm, b.tablet.spacing);
  }
});

test('all 10 presets pass validate() and use only real supported weights', () => {
  const presets = TK.listPresets();
  assert.equal(presets.length, 10);
  const expectedIds = [
    'azuma-default',
    'original',
    'zen-kaku-current-latin',
    'technical-intelligence',
    'swiss-minimal',
    'modern-geometry',
    'experimental-editorial',
    'neutral-precision',
    'quiet-journal',
    'functional-clarity'
  ];
  assert.deepEqual(presets.map(p => p.id), expectedIds);

  const fontMap = new Map(TK.listFonts().map(f => [f.family, f]));
  for (const preset of presets) {
    const v = TK.validate({ schemaVersion: 1, typography: { presetId: preset.id, roles: preset.roles } });
    assert.equal(v.ok, true, `Preset ${preset.id} failed validation: ${JSON.stringify(v.errors)}`);
    for (const roleName of TK.roles) {
      const role = preset.roles[roleName];
      assert.ok(role, `Preset ${preset.id} missing role ${roleName}`);
      for (const s of ['latin', 'ja']) {
        const meta = fontMap.get(role[s].family);
        assert.ok(meta, `Font ${role[s].family} not selectable`);
        assert.equal(meta.weights.includes(role[s].weight), true,
          `${preset.id}.${roleName}.${s} uses unsupported weight ${role[s].weight} for ${role[s].family}`);
      }
    }
  }
});

test('paid candidates are listed only as reference and rejected by validate()', () => {
  const selectable = TK.listFonts();
  const all = TK.listFonts({ includePaidCandidates: true });
  assert.equal(all.length - selectable.length, 3);
  for (const name of ['Aoto Gothic', 'AXIS Font', 'Gothic MB101']) {
    assert.equal(selectable.some(f => f.family === name), false);
    const v = TK.validate({
      schemaVersion: 1,
      typography: { presetId: 'original', roles: { body: { ja: { family: name } } } }
    });
    assert.equal(v.ok, false);
    assert.equal(v.errors[0].code, 'NON_SELECTABLE_FAMILY');
  }
});

test('spec 1-2 contract examples: 16x1.75=28px, tracking 0 overrides, undefined inherits, JP-only keeps Latin', () => {
  const input = {
    schemaVersion: 1,
    typography: {
      presetId: 'technical-intelligence',
      roles: {
        body: {
          ja: { family: 'Zen Kaku Gothic New', weight: 300 },
          sizePx: 16,
          lineHeight: 1.75,
          trackingEm: 0
        },
        heading: {
          sizePx: undefined
        }
      }
    }
  };
  const before = JSON.stringify(input);
  const res = TK.resolve(input);
  assert.equal(JSON.stringify(input), before, 'resolve must not mutate input');

  // 16 * 1.75 = 28px
  assert.equal(res.roles.body.lineHeightPx, 28);
  // tracking 0 overrides preset 0.01
  assert.equal(res.roles.body.trackingEm, 0);
  // JP-only edit keeps preset Latin fixed
  assert.equal(res.roles.body.latin.family, 'IBM Plex Mono');
  assert.equal(res.roles.body.latin.weight, 400);
  assert.equal(res.roles.body.ja.family, 'Zen Kaku Gothic New');
  assert.equal(res.roles.body.ja.weight, 300);
  // Split weights trigger composite alias for mixed text
  assert.ok(res.roles.body.compositeLatinAlias);
  assert.equal(res.compositePairs.length, 1);
  // undefined inherits from preset
  assert.equal(res.roles.heading.sizePx, 28);
});

test('current-latin-locked mode holds Original Latin across presets and user overrides', () => {
  const orig = TK.resolve({ schemaVersion: 1, typography: { presetId: 'original' } });
  const locked = TK.resolve({
    schemaVersion: 1,
    typography: {
      presetId: 'experimental-editorial',
      mode: 'current-latin-locked',
      roles: {
        body: { latin: { family: 'Space Mono', weight: 700 }, ja: { family: 'LINE Seed JP', weight: 400 } }
      }
    }
  });
  for (const r of TK.roles) {
    assert.deepEqual(locked.roles[r].latin, orig.roles[r].latin);
  }
  assert.equal(locked.roles.body.ja.family, 'LINE Seed JP');
  assert.equal(locked.roles.title.ja.family, 'LINE Seed JP');
});

test('pageOverrides apply last without mutating input or base state', () => {
  const doc = { schemaVersion: 1, typography: { presetId: 'swiss-minimal' } };
  const base = TK.resolve(doc);
  const lp = TK.resolve(doc, { title: { trackingEm: -0.05, sizePx: 64 } });
  assert.equal(base.roles.title.sizePx, 48);
  assert.equal(base.roles.title.trackingEm, -0.02);
  assert.equal(lp.roles.title.sizePx, 64);
  assert.equal(lp.roles.title.trackingEm, -0.05);
  assert.deepEqual(lp.roles.body, base.roles.body);
});

test('toCSS is deterministic, strictly scoped, and emits zero color or layout properties', () => {
  const res = TK.resolve({ schemaVersion: 1, typography: { presetId: 'swiss-minimal' } });
  const css1 = TK.toCSS(res);
  const css2 = TK.toCSS(res);
  assert.equal(css1, css2);
  assert.ok(css1.includes('[data-tk-scope="preview"]'));
  assert.ok(css1.includes('font-synthesis: none;'));
  assert.equal(/(^|\s)(margin|padding|gap|color|background|border)\s*:/m.test(css1), false);
  assert.throws(() => TK.toCSS(res, { scope: 'body{} .x' }));
  assert.throws(() => TK.toCSS(res, { scope: 'div; url(x)' }));
});

test('validate rejects bad schemaVersion, missing typography, bad numbers, unsupported weights, and unsafe strings', () => {
  assert.equal(TK.validate(null).ok, false);
  assert.equal(TK.validate({ schemaVersion: 2, typography: {} }).errors[0].code, 'UNSUPPORTED_SCHEMA_VERSION');
  assert.equal(TK.validate({ schemaVersion: 1 }).errors[0].code, 'MISSING_TYPOGRAPHY');
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { sizePx: -1 } } }
  }).ok, false);
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { sizePx: NaN } } }
  }).ok, false);
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { lineHeight: 0 } } }
  }).ok, false);
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { trackingEm: Infinity } } }
  }).ok, false);
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { ja: { family: 'BIZ UDGothic', weight: 300 } } } }
  }).errors[0].code, 'UNSUPPORTED_WEIGHT');
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'functional-clarity', roles: { body: { ja: { weight: 300 } } } }
  }).errors[0].code, 'UNSUPPORTED_WEIGHT');
  assert.equal(TK.validate({
    schemaVersion: 1,
    typography: { presetId: 'original', roles: { body: { ja: { family: 'Arial;color:red' } } } }
  }).ok, false);
});

test('validate preserves unknown sibling namespaces and allows missing preset if effective snapshot exists', () => {
  const v1 = TK.validate({
    schemaVersion: 1,
    color: { seed: '#075056' },
    layout: { measureEm: 35 },
    typography: { presetId: 'original' }
  });
  assert.equal(v1.ok, true);
  assert.deepEqual(v1.preservedNamespaces.sort(), ['color', 'layout']);

  const orig = TK.resolve({ schemaVersion: 1, typography: { presetId: 'original' } });
  const deletedPresetDoc = {
    schemaVersion: 1,
    typography: { presetId: 'deleted-legacy-preset', effective: { roles: orig.roles } }
  };
  const v2 = TK.validate(deletedPresetDoc);
  assert.equal(v2.ok, true);
  assert.equal(v2.warnings.length, 1);
  assert.equal(TK.resolve(deletedPresetDoc).roles.body.ja.family, 'Noto Sans JP');
});

test('loadFonts requests minimal assets, caches composite aliases, and reports failures honestly', async () => {
  TK.resetLoadCache();
  const res = TK.resolve({ schemaVersion: 1, typography: { presetId: 'swiss-minimal' } });
  const fetched = [];
  const appended = [];
  const styleNodes = [];
  const mockDoc = {
    head: {
      appendChild(el) {
        appended.push(el);
        if (el.tagName === 'STYLE') styleNodes.push(el);
        if (typeof el.onload === 'function') queueMicrotask(() => el.onload());
      }
    },
    createElement(tag) {
      const attrs = {};
      return {
        tagName: tag.toUpperCase(),
        textContent: '',
        setAttribute(k, v) { attrs[k] = v; },
        getAttribute(k) { return attrs[k]; }
      };
    },
    querySelector(sel) {
      if (sel === 'style[data-tk-composite]') return styleNodes[0] || null;
      return null;
    },
    fonts: {
      async load(_desc) { return [{ status: 'loaded' }]; },
      ready: Promise.resolve()
    }
  };
  const mockFetch = async (url) => {
    fetched.push(url);
    return {
      ok: true,
      status: 200,
      async text() {
        return `@font-face {\n  font-family: 'Geist Mono';\n  font-weight: 600;\n  src: url(https://fonts.gstatic.com/mock.woff2) format('woff2');\n  unicode-range: U+0000-00FF;\n}`;
      }
    };
  };

  const out1 = await TK.loadFonts(res, { doc: mockDoc, fetchImpl: mockFetch });
  assert.equal(out1.status, 'loaded');
  assert.equal(out1.fallbackActive, false);
  assert.equal(out1.missing.length, 0);
  assert.equal(fetched.length, 1);
  assert.equal(styleNodes.length, 1);
  assert.ok(styleNodes[0].textContent.includes('TK-Latin-GeistMono-w600'));
  assert.ok(styleNodes[0].textContent.includes('font-weight: 700;'));

  // Second call uses cache (no duplicate link or fetch)
  const linkCount = appended.filter(e => e.tagName === 'LINK').length;
  const out2 = await TK.loadFonts(res, { doc: mockDoc, fetchImpl: mockFetch });
  assert.equal(out2.status, 'loaded');
  assert.equal(appended.filter(e => e.tagName === 'LINK').length, linkCount);
  assert.equal(fetched.length, 1);

  // Simulated failure reports missing fonts and fallbackActive
  const fail = await TK.loadFonts(res, { simulateFailure: true });
  assert.equal(fail.status, 'failed');
  assert.equal(fail.fallbackActive, true);
  assert.equal(fail.missing.length, res.requiredAssets.length);
  TK.resetLoadCache();
});

test('CJK font used as Latin face creates Latin-scoped alias without shadowing Japanese family', () => {
  const res = TK.resolve({ schemaVersion: 1, typography: { presetId: 'zen-kaku-current-latin' } });
  assert.ok(res.roles.body.compositeLatinAlias);
  const css = TK.toCSS(res);
  // Must NOT put unrestricted "Noto Sans JP" before "Zen Kaku Gothic New"
  const line = css.split('\n').find(l => l.includes('--tk-body-font:'));
  assert.ok(line.includes('TK-Latin-NotoSansJP-w400'));
  assert.equal(line.indexOf('"Noto Sans JP"'), -1);
  assert.ok(line.includes('"Zen Kaku Gothic New"'));

  const mockCss = [
    `@font-face { font-family: 'Noto Sans JP'; font-weight: 400; src: url(https://x/cjk.woff2) format('woff2'); unicode-range: U+3000-303F, U+4E00-4E05; }`,
    `@font-face { font-family: 'Noto Sans JP'; font-weight: 400; src: url(https://x/mix.woff2) format('woff2'); unicode-range: U+20, U+2027, U+3001-3002, U+3041-307F; }`,
    `@font-face { font-family: 'Noto Sans JP'; font-weight: 400; src: url(https://x/lat.woff2) format('woff2'); unicode-range: U+0000-00FF; }`
  ].join('\n');
  const out = TK.extractCompositeFontFaces(mockCss, 'TK-Latin-NotoSansJP-w400', 300);
  assert.equal(out.includes('cjk.woff2'), false);
  assert.ok(out.includes('mix.woff2'));
  assert.equal(out.includes('3001'), false);
  assert.equal(out.includes('3041'), false);
  assert.ok(out.includes('lat.woff2'));
  assert.ok(out.includes('U+0000-00FF'));
});
