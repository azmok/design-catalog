import { mountThemeToggle } from './theme.js';
import { categories, palette, variants, works } from './fixtures.js';

const params = new URLSearchParams(location.search);
const site = document.body.hasAttribute('data-site');
const offline = document.body.hasAttribute('data-offline');
const selectedLayout = params.get('layout');
const variant = offline && variants.some(([key]) => key === selectedLayout) ? selectedLayout : document.body.dataset.variant;
document.body.className = variant;
document.title = site ? 'FORM / ARCHIVE.' : variants.find(([key]) => key === variant)[1] + ' · FORM / ARCHIVE.';
const ja = params.get('lang') === 'ja';
document.documentElement.lang = ja ? 'ja' : 'en';
const t = (en, jp) => ja ? jp : en;
const localized = (pair) => pair[ja ? 1 : 0];
const categoryName = (id) => categories.find(([key]) => key === id)[ja ? 2 : 1];
const number = (i) => String(i).padStart(2, '0');
const access = (work) => work.premium ? t('Premium candidate', '有料候補') : t('Free', '無料');
const pathFor = (layout, search = params) => {
  if (offline) {
    const localSearch = new URLSearchParams(search);
    localSearch.set('layout', layout);
    return '?' + localSearch.toString();
  }
  const query = search.toString();
  return (site ? '/' : '/design-review/' + layout + '/') + (query ? '?' + query : '');
};
const withParam = (name, value) => {
  const search = new URLSearchParams(location.search);
  search.set('theme', document.documentElement.dataset.theme);
  if (value) search.set(name, value);
  else search.delete(name);
  return pathFor(variant, search) + location.hash;
};

const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/></svg>';

function prism() {
  return `<section class="prism" aria-label="${t('Interactive Prismatic Surface exhibit', 'Prismatic Surface のインタラクティブ展示')}">
    <div class="instrument"><span><i></i> ${t('Live exhibit', 'ライブ展示')}</span><span>FA / 001</span></div>
    <div class="prism-field"><div class="orbit" aria-hidden="true"></div><img class="prism-object" src="/assets/prismatic.svg" alt="${t('An indigo optical sculpture with folded, translucent facets', '折り重なる半透明の面を持つ藍色のオブジェ')}"></div>
    <div class="prism-controls">
      <label><span>${t('Angle', '角度')} <output class="angle-value">0°</output></span>
        <input data-knob="angle" type="range" min="-35" max="35" value="0"></label>
      <label><span>${t('Dispersion', '分光')} <output class="hue-value">24%</output></span>
        <input data-knob="hue" type="range" min="0" max="100" value="24"></label>
      <button type="button" data-reset>${t('Reset', 'リセット')}</button>
    </div>
  </section>`;
}

function bindPrism(stage) {
  const angle = stage.querySelector('[data-knob="angle"]');
  const hue = stage.querySelector('[data-knob="hue"]');
  const object = stage.querySelector('.prism-object');
  function update() {
    const dispersion = Number(hue.value);
    object.style.transform = 'rotate(' + angle.value + 'deg)';
    object.style.filter = 'hue-rotate(' + ((dispersion - 24) * 1.5) + 'deg) saturate(' + (0.8 + dispersion / 110) + ')';
    stage.querySelector('.angle-value').value = angle.value + '°';
    stage.querySelector('.hue-value').value = hue.value + '%';
  }
  stage.addEventListener('input', update);
  stage.querySelector('[data-reset]').addEventListener('click', () => {
    angle.value = angle.defaultValue;
    hue.value = hue.defaultValue;
    update();
  });
  update();
}

function chart(values) {
  return `<div class="chart" role="img" aria-label="${t('Sample scores', 'サンプルのスコア')} ${values.join(', ')}">
    ${values.map((value, index) => `<div><b>${value}</b><i style="--value:${value}%"></i><span>${'ABC'[index]}</span></div>`).join('')}
  </div>`;
}

function thumbnail(work) {
  const common = 'class="thumb thumb-' + work.id + '" aria-hidden="true"';
  switch (work.id) {
    case 'swiss-scale':
      return `<div ${common}><span class="type-index">INTER / VARIABLE</span><span class="specimen-thumb">Aa<span>.</span></span><span class="type-index">FORM FOLLOWS FUNCTION.</span></div>`;
    case 'metric-comparison':
      return `<div ${common}><div class="chart-card"><span>Sample scores</span>${chart([58, 76, 92])}</div></div>`;
    case 'editorial-neutral':
      return `<div ${common}>${palette.map((color) => `<i style="--swatch:${color}"></i>`).join('')}</div>`;
    case 'editorial-card':
      return `<div ${common}><div class="mini-card"><i></i><strong>Field notes</strong><span>Light, volume, composition.</span></div></div>`;
    case 'scroll-reveal':
      return `<div ${common}><i></i><i></i><i></i></div>`;
    default:
      return `<div ${common}><img loading="lazy" src="/assets/prismatic.svg" alt=""></div>`;
  }
}

const [feature, ...collection] = works;
const manifesto = `<strong>Beauty is not decoration.<br>Function is not a compromise.</strong>
  <p data-type="body" lang="ja">美しさは装飾ではない。<br>機能性は美しさを犠牲にする理由ではない。<br>デザインと技術の両方を追求し、触れることそのものが喜びになるデジタル体験を作る。</p>
  <p data-type="body">DISCOVER / EXPERIENCE / UNDERSTAND / CUSTOMIZE / IMPLEMENT</p>
  <p data-type="body" lang="ja">Pinterestのように眺めるだけでも楽しく、shadcn/uiのように実務でも使える。そして、美術館のように一つひとつの作品が丁寧に展示されている。<br>静止画だけでなく全5カテゴリにインタラクティブな体験を用意する。見るためのカタログではなく、触って研究して持ち帰れるカタログ。各コンポーネントを一つの作品として扱う。</p>
  <p data-type="body">Quality principles: Visual Excellence / Functional Elegance / Engineering Craftsmanship.</p>`;

document.querySelector('#app').innerHTML = `
  <div class="shell">
    <header class="masthead">
      <a class="wordmark" href="${pathFor(variant)}"><span class="mark" aria-hidden="true"></span> FORM / ARCHIVE.</a>
      <nav class="primary" aria-label="${t('Site', 'サイト')}">
        <a href="#archive">${t('Archive', 'アーカイブ')}</a>
        <a href="#exhibition">${t('Labs', 'ラボ')}</a>
        <a href="#about">${t('About', 'プロジェクト')}</a>
      </nav>
      <div class="tools">
        <button class="icon" data-search aria-label="${t('Search the archive', 'アーカイブを検索')}">${searchIcon}</button>
        <a class="icon locale" data-locale href="${withParam('lang', ja ? '' : 'ja')}" aria-label="${ja ? 'Switch to English' : '日本語に切り替え'}" lang="${ja ? 'en' : 'ja'}">${ja ? 'EN' : 'JP'}</a>
        <button type="button" class="icon" data-theme-toggle></button>
      </div>
    </header>
    ${site ? '' : `<nav class="review-nav" aria-label="${t('Layout review', 'レイアウト比較')}">
      ${variants.map(([key, name]) => `<a href="${pathFor(key)}" ${key === variant ? 'aria-current="page"' : ''}><span>${key.toUpperCase()}</span> ${name}</a>`).join('')}
    </nav>`}
    <main id="main">
      <div class="hero">
        <div class="hero-intro">
          <p data-type="label" class="eyebrow hero-index"><span></span> ${t('The digital design archive', 'デジタルデザイン・アーカイブ')}</p>
          <h1 data-type="display">${t('Design, in<br> its element<span>.</span>', 'デザインを、<br>その本質から<span>。</span>')}</h1>
          <div class="hero-caption">
            <p data-type="body">${t('An archive of digital craftsmanship.', 'デジタルクラフトのためのアーカイブ。')}</p>
            <div class="hero-actions">
              <a class="action solid" href="#archive">${t('Explore the archive', '作品を探す')}</a>
              <a class="action subtle" href="#exhibition">${t('Open a live demo', 'ライブデモを開く')}</a>
            </div>
          </div>
        </div>
        <div id="exhibition" class="exhibition">
          ${prism()}
          <div class="exhibit-label">
            <div><span data-type="label" class="eyebrow">${t('Featured work', '特集作品')} / 001</span>
            <h2 data-type="heading">Prismatic Surface</h2></div>
            <button data-work="${feature.id}" class="text-link">${t('View exhibit', '展示を見る')}</button>
          </div>
        </div>
      </div>
      <section id="archive" class="archive" aria-labelledby="archive-title">
        <div class="archive-heading">
          <div><p data-type="label" class="eyebrow">${t('The permanent collection', '常設コレクション')}</p>
          <h2 data-type="heading" id="archive-title">${t('Collection', 'コレクション')}<span>.</span></h2></div>
          <span data-type="label" class="collection-count">${t('05 disciplines / 06 works', '5分野 / 6作品')}</span>
        </div>
        <div class="archive-layout">
          <div class="directory">
            <button class="all-works" type="button" data-category="" aria-pressed="true">${t('All works', 'すべての作品')} <span>06</span></button>
            ${categories.map(([id, en, jp], index) => `<button type="button" data-category="${id}" aria-pressed="false"><span>${number(index + 1)}</span> ${t(en, jp)} <span class="category-count">${number(works.filter((work) => work.category === id).length)}</span></button>`).join('')}
          </div>
          <div class="gallery-area">
            <div class="search-panel" hidden><label for="query">${t('Search works', '作品を検索')}</label><input type="search" id="query" placeholder="${t('Title or discipline', '作品名または分野')}"><button data-clear type="button">${t('Clear search', '検索を解除')}</button></div>
            <p id="results" role="status" class="sr-only"></p>
            <div class="gallery">
              ${[...collection, feature].map((work) => `
              <article class="work" data-id="${work.id}">
                <button class="work-button" type="button" data-work="${work.id}">
                  ${thumbnail(work)}
                  <span data-type="label" class="work-meta"><span>${categoryName(work.category)}</span><span>${access(work)}</span></span>
                  <strong data-type="heading">${work.title}</strong>
                  <span data-type="body" class="work-summary">${localized(work.summary)}</span>
                </button>
              </article>`).join('')}
            </div>
            <p id="no-results" hidden>${t('No works match your search.', '一致する作品がありません。')}</p>
          </div>
        </div>
      </section>
      <section id="about" class="about" aria-labelledby="about-title">
        <h2 data-type="heading" id="about-title">${t('About the archive', 'このアーカイブについて')}</h2>
        <div>${manifesto}</div>
      </section>
    </main>
    <footer><span>FORM / ARCHIVE.</span><a href="#about">${t('Manifesto', 'マニフェスト')}</a>${site ? '' : `<span>${t('Phase 1 · Layout review', 'Phase 1・レイアウトレビュー')}</span>`}</footer>
  </div>
  <dialog id="detail" aria-labelledby="detail-title">
    <div class="detail-top"><span data-type="label" class="eyebrow">${t('Work study', '作品研究')}</span><form method="dialog"><button class="action" aria-label="${t('Close exhibit', '展示を閉じる')}">${t('Close', '閉じる')}</button></form></div>
    <div id="detail-body"></div>
  </dialog>`;

mountThemeToggle(document.querySelector('[data-theme-toggle]'), t('Dark theme', 'ダークテーマ'));
document.querySelector('[data-locale]').addEventListener('click', (event) => {
  event.currentTarget.href = withParam('lang', ja ? '' : 'ja');
});
window.addEventListener('form-archive-theme', () => {
  const search = new URLSearchParams(location.search);
  document.querySelector('.wordmark').href = pathFor(variant, search);
  document.querySelectorAll('.review-nav a').forEach((link, index) => {
    link.href = pathFor(variants[index][0], search);
  });
});
bindPrism(document.querySelector('.exhibition .prism'));

let category = '';
const query = document.querySelector('#query');
const searchPanel = document.querySelector('.search-panel');
const cards = [...document.querySelectorAll('.work')];
function filter() {
  const search = query.value.trim().toLowerCase();
  let count = 0;
  for (const card of cards) {
    const work = works.find(({ id }) => card.dataset.id === id);
    const categoryMatches = !category || category === work.category;
    const categoryLabels = categories.find(([key]) => key === work.category).slice(1);
    const searchMatches = [work.title, ...categoryLabels, ...work.summary].join(' ').toLowerCase().includes(search);
    card.hidden = !categoryMatches || !searchMatches;
    if (!card.hidden) count++;
  }
  document.querySelector('#no-results').hidden = count > 0;
  document.querySelector('#results').textContent = t(count + ' works shown', count + '件の作品を表示');
}
document.querySelectorAll('[data-category]').forEach((button) => {
  button.addEventListener('click', () => {
    category = button.dataset.category;
    document.querySelectorAll('[data-category]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    filter();
  });
});
document.querySelector('[data-search]').addEventListener('click', () => {
  searchPanel.hidden = false;
  query.focus();
});
document.querySelector('[data-clear]').addEventListener('click', () => {
  query.value = '';
  filter();
  searchPanel.hidden = true;
  document.querySelector('[data-search]').focus();
});
query.addEventListener('input', filter);

function lab(work) {
  switch (work.id) {
    case feature.id:
      return prism();
    case 'swiss-scale':
      return `<div class="lab lab-type"><p class="live-specimen">Form follows function.</p>
        <div class="lab-tools"><label>${t('Specimen text', '見本のテキスト')} <input data-specimen maxlength="80" value="Form follows function."></label>
        <label>${t('Size', 'サイズ')} <input data-size type="range" min="20" max="86" value="46"></label></div></div>`;
    case 'metric-comparison':
      return `<div class="lab lab-metric"><div class="live-chart">${chart([58, 76, 92])}</div>
        <label>${t('Data fixture', 'サンプルデータ')} <select data-fixture><option value="a">${t('Sample A', '例 A')}</option><option value="b">${t('Sample B', '例 B')}</option></select></label></div>`;
    case 'editorial-neutral':
      return `<div class="lab lab-palette"><div class="color-sample"><strong>Editorial Neutral</strong><output>#F5F4F0</output></div>
        <div class="palette-tools">${palette.map((color, index) => `<button type="button" class="swatch" style="--swatch:${color}" data-color="${color}" aria-label="${color}" aria-pressed="${index === 0}"></button>`).join('')}</div></div>`;
    case 'editorial-card':
      return `<div class="lab lab-card"><div class="mini-card"><i></i><strong>Field notes</strong><span>${t('Light, volume, composition.', '光、量感、構図。')}</span></div>
        <label>${t('Density', '余白の密度')} <select data-density><option value="roomy">${t('Spacious', 'ゆったり')}</option><option value="compact">${t('Compact', 'コンパクト')}</option></select></label></div>`;
    case 'scroll-reveal':
      return `<div class="lab lab-scroll"><div class="scroll-stage" tabindex="0" role="region" aria-label="${t('Scroll Reveal specimen', 'Scroll Reveal の見本')}">
        <div class="scroll-scene"><div class="scroll-composition"><i></i><i></i><i></i></div><span>${t('Scroll inside the exhibit', '展示内をスクロール')}</span></div>
        </div><button type="button" class="action" data-replay>${t('Replay', 'リプレイ')}</button></div>`;
  }
}

const dialog = document.querySelector('#detail');
const detailBody = document.querySelector('#detail-body');
function openWork(work) {
  detailBody.innerHTML = `<p data-type="label" class="eyebrow">${categoryName(work.category)} / ${access(work)}</p>
    <h2 data-type="heading" id="detail-title">${work.title}</h2><p data-type="body">${localized(work.summary)}</p>${lab(work)}
    <h3 data-type="heading">${t('Design notes', 'デザインノート')}</h3><p data-type="body">${localized(work.notes)}</p>
    <h3 data-type="heading">${t('Access', '入手方法')}</h3>
    <p data-type="body">${work.premium
      ? t('Premium candidate. The interactive preview is open for review. The full implementation package is not yet for sale.', '有料候補。インタラクティブなプレビューを試せます。実装パッケージは販売開始前です。')
      : t('Free work. The prototype preview is available now. The reusable package is planned for a later phase.', '無料作品。現在は試作プレビューを利用できます。再利用用のパッケージは後続フェーズを予定しています。')}</p>`;
  dialog.scrollTop = 0;
  dialog.showModal();
  const stage = detailBody.querySelector('.prism');
  if (stage) bindPrism(stage);
  const specimen = detailBody.querySelector('.live-specimen');
  if (specimen) {
    const input = detailBody.querySelector('[data-specimen]');
    const size = detailBody.querySelector('[data-size]');
    input.addEventListener('input', () => { specimen.textContent = input.value; });
    size.addEventListener('input', () => { specimen.style.fontSize = size.value + 'px'; });
  }
  const fixture = detailBody.querySelector('[data-fixture]');
  fixture?.addEventListener('change', () => {
    detailBody.querySelector('.live-chart').innerHTML = chart(fixture.value === 'a' ? [58, 76, 92] : [81, 45, 67]);
  });
  detailBody.querySelectorAll('[data-color]').forEach((swatch, index) => {
    swatch.addEventListener('click', () => {
      const sample = detailBody.querySelector('.color-sample');
      sample.style.background = swatch.dataset.color;
      sample.style.color = index < 3 ? '#171717' : '#F5F4F0';
      sample.querySelector('output').value = swatch.dataset.color;
      detailBody.querySelectorAll('[data-color]').forEach((item) => item.setAttribute('aria-pressed', String(item === swatch)));
    });
  });
  const density = detailBody.querySelector('[data-density]');
  density?.addEventListener('change', () => {
    detailBody.querySelector('.mini-card').classList.toggle('compact', density.value === 'compact');
  });
  const scroll = detailBody.querySelector('.scroll-stage');
  if (scroll) {
    scroll.addEventListener('scroll', () => {
      const progress = scroll.scrollTop / (scroll.scrollHeight - scroll.clientHeight);
      scroll.style.setProperty('--progress', progress);
    });
    detailBody.querySelector('[data-replay]').addEventListener('click', () => { scroll.scrollTop = 0; });
  }
}

document.querySelectorAll('[data-work]').forEach((button) => {
  button.addEventListener('click', () => openWork(works.find(({ id }) => id === button.dataset.work)));
});
document.querySelector('.skip').textContent = t('Skip to content', '本文へ移動');
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
