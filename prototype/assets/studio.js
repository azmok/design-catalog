import { mountThemeToggle } from './theme.js';

const fonts = [
  { family: 'DM Sans', query: 'DM+Sans:wght@100..1000' },
  { family: 'Manrope', query: 'Manrope:wght@200..800' },
  { family: 'Space Grotesk', query: 'Space+Grotesk:wght@300..700' },
  { family: 'Playfair Display', query: 'Playfair+Display:wght@400..900' },
  { family: 'Noto Sans JP', query: 'Noto+Sans+JP:wght@100..900', sample: 'デザイン' },
  { family: 'Noto Serif JP', query: 'Noto+Serif+JP:wght@200..900', sample: 'デザイン' },
];

const scopes = {
  site: '.shell',
  display: '[data-type="display"]',
  heading: '#archive-title',
  body: '.hero-caption [data-type="body"]',
  label: '.hero-index',
};

const sliders = [
  { key: 'scale', label: '文字サイズ', min: 75, max: 140, step: 1, unit: '%', initial: 100, css: (value) => value / 100 },
  { key: 'leading', label: '行間', min: .85, max: 2.3, step: .01, unit: '', initial: 1.6 },
  { key: 'tracking', label: '字間', min: -.12, max: .24, step: .005, unit: ' em', initial: 0 },
  { key: 'margin-block', label: 'マージン・上下', min: 0, max: 64, step: 1, unit: ' px', initial: 0 },
  { key: 'margin-inline', label: 'マージン・左右', min: 0, max: 32, step: 1, unit: ' px', initial: 0 },
  { key: 'padding-block', label: 'パディング・上下', min: 0, max: 56, step: 1, unit: ' px', initial: 0 },
  { key: 'padding-inline', label: 'パディング・左右', min: 0, max: 72, step: 1, unit: ' px', initial: 0 },
];

const selectTarget = document.querySelector('#type-target');
const selectFont = document.querySelector('#type-font');
const selectWidth = document.querySelector('#preview-width');
const selectLanguage = document.querySelector('#preview-language');
const status = document.querySelector('#font-status');
const out = document.querySelector('#css-output');
const sliderRoot = document.querySelector('#type-sliders');
const save = document.querySelector('#save-css');
const boxToggle = document.querySelector('#show-box');
const metrics = document.querySelector('#box-output');
const stage = document.querySelector('#preview-stage');
const frame = document.querySelector('#type-preview');

const settings = Object.fromEntries(Object.keys(scopes).map((key) => [key, {}]));
const fontRequests = new Map();
const fontStates = new Map();
let preview;
let previewRevision = 0;
let measurementFrame;

function fontUrl(font) {
  return 'https://fonts.googleapis.com/css2?family=' + font.query + '&display=swap';
}

for (const font of fonts) selectFont.add(new Option(font.family, font.family));

for (const { key, label, min, max, step } of sliders) {
  const field = document.createElement('label');
  field.className = 'studio-slider';
  field.innerHTML = `<span><span>${label}</span><output for="type-${key}"></output></span>
    <input type="range" id="type-${key}" name="${key}" aria-label="${label}" min="${min}" max="${max}" step="${step}">`;
  sliderRoot.append(field);
}

function selectedFont(scope) {
  return fonts.find((font) => font.family === settings[scope].family);
}

function cssText(withImports) {
  const declarations = [];
  const usedFonts = new Set();
  for (const [scope, controls] of Object.entries(settings)) {
    const font = selectedFont(scope);
    if (font) {
      usedFonts.add(font);
      declarations.push(`  --fa-${scope}-family: "${font.family}", var(--fa-default-family);`);
    }
    for (const { key, css, unit } of sliders) {
      if (Object.hasOwn(controls, key)) {
        const value = controls[key];
        declarations.push(`  --fa-${scope}-${key}: ${css ? css(value) : value + unit.trim()};`);
      }
    }
  }
  if (!declarations.length) return '';
  const imports = withImports
    ? [...usedFonts].map((font) => `@import url("${fontUrl(font)}");\n`).join('')
    : '';
  return `${imports}:root {\n${declarations.join('\n')}\n}\n`;
}

function drawBox() {
  if (!preview) return;
  const { doc, win, overlay, padding, margin } = preview;
  const element = doc.querySelector(scopes[selectTarget.value]);
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const style = win.getComputedStyle(element);
  const edges = ['Top', 'Right', 'Bottom', 'Left'];
  const measure = (property) => edges.map((edge) => parseFloat(style[property + edge]) || 0);
  const pads = measure('padding');
  const gaps = measure('margin');
  const px = (number) => Math.round(number * 10) / 10 + 'px';
  const cssEdges = (values) => values.map(px).join(' ');
  const width = rect.width + gaps[1] + gaps[3];
  const height = rect.height + gaps[0] + gaps[2];

  overlay.hidden = !boxToggle.checked;
  Object.assign(overlay.style, {
    top: px(rect.top + win.scrollY - gaps[0]),
    left: px(rect.left + win.scrollX - gaps[3]),
    width: px(width),
    height: px(height),
  });
  margin.style.borderWidth = cssEdges(gaps);
  Object.assign(padding.style, {
    inset: cssEdges(gaps),
    borderWidth: cssEdges(pads),
  });
  const dimension = Math.round(rect.width) + ' × ' + Math.round(rect.height) + ' px';
  metrics.value = selectTarget.value === 'site'
    ? dimension + ' · 外側 ' + cssEdges(gaps) + ' · 内側 ' + cssEdges(pads)
    : dimension + ' · 文字 ' + px(parseFloat(style.fontSize))
      + ' · 行間 ' + (style.lineHeight === 'normal' ? '標準' : px(parseFloat(style.lineHeight)))
      + ' · 字間 ' + (style.letterSpacing === 'normal' ? '標準' : px(parseFloat(style.letterSpacing)));
}

function scheduleMeasurement() {
  cancelAnimationFrame(measurementFrame);
  measurementFrame = requestAnimationFrame(drawBox);
}

function updatePreview() {
  if (preview) preview.typeStyle.textContent = cssText(false);
  out.value = cssText(true);
  save.disabled = !out.value;
  scheduleMeasurement();
}

function showSettings() {
  const scope = selectTarget.value;
  const values = settings[scope];
  const fontState = fontStates.get(scope);
  selectFont.options[0].textContent = scope === 'site' ? 'V1の標準書体' : 'サイト全体の書体を継承';
  selectFont.value = fontState?.pending ?? values.family ?? '';
  status.textContent = fontState?.message ?? '';
  const element = preview?.doc.querySelector(scopes[scope]);
  const style = element && preview.win.getComputedStyle(element);
  const fontSize = parseFloat(style?.fontSize);
  const defaultMetrics = {
    leading: parseFloat(style?.lineHeight) / fontSize,
    tracking: parseFloat(style?.letterSpacing) / fontSize,
    'margin-block': parseFloat(style?.marginBottom),
    'margin-inline': scope === 'site' ? 0 : parseFloat(style?.marginLeft),
    'padding-block': parseFloat(style?.paddingTop),
    'padding-inline': parseFloat(style?.paddingLeft),
  };
  const global = settings.site;
  for (const { key, unit, initial } of sliders) {
    const input = sliderRoot.querySelector('input[name="' + key + '"]');
    const inherited = ['scale', 'leading', 'tracking'].includes(key) ? global[key] : undefined;
    const numericDefault = Number.isFinite(defaultMetrics[key]) ? defaultMetrics[key] : initial;
    input.value = values[key] ?? inherited ?? numericDefault;
    input.closest('label').querySelector('output').value = input.value + unit;
    input.setAttribute('aria-valuetext', input.value + unit);
  }
}

function measureViewport() {
  const available = stage.clientWidth;
  if (!available) return;
  const setting = selectWidth.value;
  const viewport = setting === 'fit' ? Math.max(320, available) : Number(setting);
  const scale = Math.min(1, available / viewport);
  const height = matchMedia('(max-width: 850px)').matches
    ? Math.min(360, Math.round(innerHeight * .4))
    : 700;
  stage.style.height = height + 'px';
  frame.style.width = viewport + 'px';
  frame.style.height = Math.ceil(height / scale) + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  frame.style.marginLeft = Math.max(0, (available - viewport * scale) / 2) + 'px';
  scheduleMeasurement();
}

function reframe() {
  preview?.observer.disconnect();
  preview = undefined;
  previewRevision++;
  for (const [scope, state] of fontStates) {
    if (state.pending) fontStates.delete(scope);
  }
  const url = new URL('/', location.href);
  url.searchParams.set('lang', selectLanguage.value);
  // The shared storage sync handles updates after the frame loads.
  url.searchParams.set('theme', document.documentElement.dataset.theme);
  frame.src = url.href;
}

function loadFont(font, currentPreview) {
  const { doc, fontLoads } = currentPreview;
  if (fontLoads.has(font.family)) return fontLoads.get(font.family);
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = fontUrl(font);
  const load = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('font timeout')), 12000);
    function finish(callback, value) {
      clearTimeout(timeout);
      callback(value);
    }
    link.addEventListener('error', () => finish(reject, new Error('stylesheet unavailable')), { once: true });
    link.addEventListener('load', () => {
      const text = font.sample ?? 'FORM ARCHIVE Typography';
      doc.fonts.load('400 1em "' + font.family + '"', text).then(
        (faces) => faces.length && faces.every((face) => face.status === 'loaded')
          ? finish(resolve)
          : finish(reject, new Error('font unavailable')),
        (error) => finish(reject, error)
      );
    }, { once: true });
    doc.head.append(link);
  }).catch((error) => {
    link.remove();
    fontLoads.delete(font.family);
    throw error;
  });
  fontLoads.set(font.family, load);
  return load;
}

async function changeFont(scope, family) {
  const request = Symbol();
  fontRequests.set(scope, request);
  const font = fonts.find((entry) => entry.family === family);
  if (!font) {
    delete settings[scope].family;
    fontStates.delete(scope);
    updatePreview();
    showSettings();
    return;
  }
  const currentPreview = preview;
  if (!currentPreview) { showSettings(); return; }
  const revision = previewRevision;
  fontStates.set(scope, { pending: family, message: family + ' を読み込み中…' });
  showSettings();
  try {
    await loadFont(font, currentPreview);
    if (fontRequests.get(scope) !== request || revision !== previewRevision) return;
    settings[scope].family = family;
    fontStates.set(scope, { message: family + ' を適用しました。' });
    updatePreview();
  } catch {
    if (fontRequests.get(scope) !== request || revision !== previewRevision) return;
    fontStates.set(scope, { message: family + ' を読み込めませんでした。適用中の書体を維持しています。' });
  }
  showSettings();
}

function scrollToTarget() {
  if (!preview) return;
  const target = preview.doc.querySelector(scopes[selectTarget.value]);
  if (target) preview.win.scrollTo({ top: target.getBoundingClientRect().top + preview.win.scrollY - 20, behavior: 'instant' });
}

function reset(scope) {
  settings[scope] = {};
  fontRequests.delete(scope);
  fontStates.delete(scope);
}

frame.addEventListener('load', () => {
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc?.body?.hasAttribute('data-site')) return;
  preview?.observer.disconnect();
  selectLanguage.value = doc.documentElement.lang === 'ja' ? 'ja' : 'en';
  const typeStyle = doc.createElement('style');
  const outlineStyle = doc.createElement('style');
  outlineStyle.textContent = `
    .box-preview { position:absolute; pointer-events:none; z-index:2; }
    .box-preview > i { position:absolute; inset:0; box-sizing:border-box; border-style:solid; }
    .box-preview > .box-margin { border-color:#e5a64d40; }
    .box-preview > .box-padding { border-color:#45a99859; outline:1px dashed #45a998; outline-offset:-1px; }
  `;
  doc.head.append(typeStyle, outlineStyle);
  const overlay = doc.createElement('div');
  overlay.className = 'box-preview';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = '<i class="box-margin"></i><i class="box-padding"></i>';
  doc.body.append(overlay);
  const observer = new win.ResizeObserver(scheduleMeasurement);
  observer.observe(doc.body);
  preview = { doc, win, typeStyle, overlay, observer, margin: overlay.firstElementChild, padding: overlay.lastElementChild, fontLoads: new Map() };
  const current = preview;
  for (const scope of Object.keys(scopes)) {
    const font = selectedFont(scope);
    if (font) loadFont(font, current).then(scheduleMeasurement, () => {
      if (preview !== current) return;
      fontStates.set(scope, { message: font.family + ' をこのプレビューで読み込めません。' });
      showSettings();
    });
  }
  measureViewport();
  updatePreview();
  showSettings();
  scrollToTarget();
});

sliderRoot.addEventListener('input', (event) => {
  const input = event.target;
  const slider = sliders.find(({ key }) => key === input.name);
  const value = input.valueAsNumber;
  if (!slider || !Number.isFinite(value) || value < slider.min || value > slider.max) return;
  settings[selectTarget.value][slider.key] = value;
  input.closest('label').querySelector('output').value = value + slider.unit;
  input.setAttribute('aria-valuetext', value + slider.unit);
  updatePreview();
});

selectTarget.addEventListener('change', () => {
  showSettings();
  scrollToTarget();
  scheduleMeasurement();
});
selectFont.addEventListener('change', () => changeFont(selectTarget.value, selectFont.value));
selectWidth.addEventListener('change', measureViewport);
selectLanguage.addEventListener('change', reframe);
boxToggle.addEventListener('change', scheduleMeasurement);
document.querySelector('#reset-target').addEventListener('click', () => {
  reset(selectTarget.value);
  updatePreview();
  showSettings();
});
document.querySelector('#reset-all').addEventListener('click', () => {
  Object.keys(scopes).forEach(reset);
  updatePreview();
  showSettings();
});
save.addEventListener('click', () => {
  const blob = new Blob([cssText(true)], { type: 'text/css;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = url;
  download.download = 'form-archive-typography.css';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

window.addEventListener('resize', measureViewport);
const sizeObserver = new ResizeObserver(measureViewport);
sizeObserver.observe(stage);
mountThemeToggle(document.querySelector('[data-theme-toggle]'), 'ダークテーマ');
window.addEventListener('form-archive-theme', (event) => {
  if (preview) preview.win.dispatchEvent(new StorageEvent('storage', { key: 'form-archive:theme', newValue: event.detail }));
});
showSettings();
measureViewport();
reframe();
