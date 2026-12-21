/* Color Kit — 配色エンジンの操作パネル（どのアプリにも差し込めるプラグイン）。クラやん 2026-12-21
 * Swiss / Mix / Avant-garde と「崩し幅」で紙・墨・主色・副色を作り、案を選ばせる。式は core/engine.js だけ。ここに色の式を書かない。
 *
 *   const panel = ColorKitPanel.mount(el, {
 *     engine,                        // ColorKit.create(model, C)
 *     getPrimary: () => '#37308E',   // 「今の主色」で使う、今の主色
 *     onApply(p),                    // 案を押した。p は engine.generate の1件
 *     onFavorite(p, name),           // ☆ を押した
 *     isActive(p), isFavorite(p),    // 印を付けるための問い合わせ
 *     storageKey,                    // 設定を覚える localStorage のキー（省略可）
 *     onRange(input, reset)          // スライダーを足したときの通知（省略可。2回タップで戻すなど）
 *   });
 *   panel.refresh()                  // 印だけ付け直す（案は作り直さない）
 *
 * 見た目は本体の CSS 変数（--fg・--panel・--line・--muted）に従う。
 */
(function (root) {
  'use strict';
  const LEVELS = [[15, 'Swiss'], [50, 'Mix'], [85, 'Avant-garde']];
  const INKS = [['auto', 'おまかせ'], ['neutral', '色なし'], ['colored', '色付き'], ['none', '主色を深く']];
  const ROLES = [['paper', '紙'], ['ink', '墨'], ['primary', '主色'], ['secondary', '副色']];
  const HEX = /^#[0-9a-f]{6}$/i;
  const DEFAULTS = { tension: 15, source: 'free', hue: 25, primary: null, accents: 1, ink: 'auto', seed: 1 };
  const CSS = `
.cke{display:grid;gap:12px;font-size:12px}
.cke-row{display:grid;gap:5px}.cke-row>b{font-weight:600}
.cke-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.cke .cke-seg button{border:0;border-radius:0;min-height:40px;padding:4px 6px;font:inherit;background:transparent;color:var(--fg);white-space:nowrap;box-shadow:none;cursor:pointer}
.cke .cke-seg button+button{border-left:1px solid var(--line)}
.cke .cke-seg button[aria-pressed=true]{background:var(--fg);color:var(--panel)}
.cke-head{display:flex;justify-content:space-between;align-items:baseline}
.cke-head output{font-weight:700;font-variant-numeric:tabular-nums}
.cke input[type=range]{width:100%;min-height:30px;margin:0}
.cke-ends{display:flex;justify-content:space-between;color:var(--muted);font-size:11px}
.cke-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.cke-card{position:relative;min-width:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--panel)}
.cke-card.on{border-color:var(--fg);box-shadow:inset 0 0 0 1px var(--fg)}
.cke .cke-pick{display:block;width:100%;min-height:0;padding:0;border:0;border-radius:0;background:none;color:var(--fg);text-align:left;font:inherit;box-shadow:none;cursor:pointer;white-space:normal}
.cke-strip{display:flex;height:52px;border-bottom:1px solid var(--line)}.cke-strip i{display:block}
.cke-meta{display:block;padding:7px 46px 8px 8px;min-height:46px;font-size:11px;line-height:1.45;font-variant-numeric:tabular-nums}
.cke-meta small{display:block;color:var(--muted);font-size:11px}
.cke .cke-fav{position:absolute;right:2px;bottom:2px;width:44px;min-width:44px;min-height:44px;padding:0;border:0;background:none;color:var(--fg);font-size:20px;line-height:1;box-shadow:none;cursor:pointer}
.cke .cke-fav:disabled{opacity:1;cursor:default}
.cke .cke-again{min-height:44px;border:1px solid var(--fg);border-radius:8px;background:var(--fg);color:var(--panel);font:inherit;font-weight:700;cursor:pointer}
.cke-note{margin:0;color:var(--muted);line-height:1.6}
.cke button:focus-visible{outline:2px solid var(--fg);outline-offset:-3px}`;

  function clean(v) { // 保存されていた設定。形の合わない値は既定に戻す
    const s = Object.assign({}, DEFAULTS, v && typeof v === 'object' ? v : {});
    const num = (x, lo, hi, d) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : d);
    s.tension = num(s.tension, 0, 100, DEFAULTS.tension);
    s.hue = num(s.hue, 0, 359, DEFAULTS.hue);
    s.seed = num(s.seed, 1, 1e9, 1);
    s.accents = s.accents === 2 ? 2 : 1;
    if (!INKS.some(([k]) => k === s.ink)) s.ink = 'auto';
    if (!HEX.test(s.primary || '')) s.primary = null;
    if (!['free', 'hue', 'fixed'].includes(s.source) || (s.source === 'fixed' && !s.primary)) s.source = 'free';
    return Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, s[k]]));
  }
  const levelName = (t) => (t >= 70 ? 'Avant-garde' : t >= 35 ? 'Mix' : 'Swiss');
  const nameOf = (p) => `${levelName(p.tension)} ${p.tension} ${p.primary}`;

  function mount(host, o) {
    const eng = o.engine, doc = host.ownerDocument;
    if (!doc.getElementById('cke-css')) {
      const st = doc.createElement('style'); st.id = 'cke-css'; st.textContent = CSS; doc.head.append(st);
    }
    let st = DEFAULTS, list = [];
    try { st = clean(JSON.parse(localStorage.getItem(o.storageKey))); } catch (e) { st = clean(null); }
    const save = () => { if (o.storageKey) try { localStorage.setItem(o.storageKey, JSON.stringify(st)); } catch (e) { /* 保存できない環境では覚えない */ } };
    const seg = (key, label, items) => `<div class="cke-row"><b>${label}</b><div class="cke-seg" role="group" aria-label="${label}">${items.map(([v, n]) => `<button type="button" data-cke="${key}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
    host.classList.add('cke');
    host.innerHTML = seg('level', '方向', LEVELS)
      + '<div class="cke-row"><div class="cke-head"><label data-for="tension">崩し幅</label><output></output></div><input type="range" data-cke-range="tension" min="0" max="100" step="1" aria-label="崩し幅"><div class="cke-ends"><span>典型的なスイス</span><span>大胆・前衛的</span></div></div>'
      + seg('source', '主色', [['free', 'おまかせ'], ['hue', '色相で選ぶ'], ['fixed', '今の主色']])
      + '<div class="cke-row" data-cke-hue><div class="cke-head"><label data-for="hue">主色の色相</label><output></output></div><input type="range" data-cke-range="hue" min="0" max="359" step="1" aria-label="主色の色相"></div>'
      + seg('accents', '強い色の数', [[1, '1色'], [2, '2色']])
      + seg('ink', '墨（文字の色）', INKS)
      + '<button type="button" class="cke-again" data-cke="again">別の案を出す</button><div class="cke-list" aria-live="polite"></div>'
      + '<p class="cke-note">案を押すと、紙・墨・主色・副色がまとめて変わる。☆ でお気に入りに入る。</p>';
    const q = (s) => host.querySelector(s), box = q('.cke-list');
    const range = { tension: q('[data-cke-range=tension]'), hue: q('[data-cke-range=hue]') };

    function sync() {
      for (const b of host.querySelectorAll('.cke-seg button')) {
        const k = b.dataset.cke, v = b.dataset.v;
        b.setAttribute('aria-pressed', String(k === 'level' ? +v === st.tension : String(st[k]) === v));
      }
      for (const k of ['tension', 'hue']) {
        range[k].value = st[k];
        range[k].closest('.cke-row').querySelector('output').textContent = k === 'hue' ? st.hue + '°' : String(st.tension);
      }
      q('[data-cke-hue]').hidden = st.source !== 'hue';
      const fixed = q('[data-cke=source][data-v=fixed]');
      fixed.textContent = st.source === 'fixed' ? st.primary : '今の主色';
    }
    function draw() {
      box.innerHTML = list.map((p, i) => {
        const a = eng.areaPercent(p.area) || { paper: 40, ink: 20, primary: 25, secondary: 15 };
        const strip = ROLES.map(([k]) => `<i style="width:${a[k]}%;background:${p[k]}"></i>`).join('');
        const label = `案 ${i + 1}：` + ROLES.map(([k, n]) => `${n} ${p[k]}`).join('、');
        return `<div class="cke-card"><button type="button" class="cke-pick" data-pick="${i}" aria-label="${label}"><span class="cke-strip" aria-hidden="true">${strip}</span><span class="cke-meta">${p.primary}<small>らしさ ${p.score}</small></span></button><button type="button" class="cke-fav" data-fav="${i}"></button></div>`;
      }).join('') || '<p class="cke-note">条件に合う案が出なかった。主色か墨を変えて試す。</p>';
      refresh();
    }
    function refresh() {
      for (const card of box.querySelectorAll('.cke-card')) {
        const pick = card.querySelector('[data-pick]'), fav = card.querySelector('[data-fav]'), p = list[+pick.dataset.pick];
        const on = !!o.isActive?.(p), kept = !!o.isFavorite?.(p);
        card.classList.toggle('on', on); pick.setAttribute('aria-pressed', String(on));
        fav.textContent = kept ? '★' : '☆'; fav.disabled = kept;
        fav.setAttribute('aria-label', `案 ${+fav.dataset.fav + 1} ` + (kept ? 'はお気に入りに入っている' : 'をお気に入りに入れる'));
      }
    }
    function run() {
      list = eng.generate({
        primary: st.source === 'fixed' ? st.primary : null, hue: st.source === 'hue' ? st.hue : null,
        accents: st.accents, ink: st.ink, seed: st.seed, tension: st.tension, n: 8
      });
      save(); sync(); draw();
    }
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.pick) { o.onApply?.(list[+b.dataset.pick]); refresh(); return; }
      if (b.dataset.fav) { const p = list[+b.dataset.fav]; o.onFavorite?.(p, nameOf(p)); refresh(); return; }
      const k = b.dataset.cke, v = b.dataset.v;
      if (k === 'again') st.seed = Math.floor(Math.random() * 1e6) + 1;
      else if (k === 'level') st.tension = +v;
      else if (k === 'accents') st.accents = +v;
      else if (k === 'ink') st.ink = v;
      else if (k === 'source') {
        if (v === 'fixed') { const c = o.getPrimary?.(); if (!HEX.test(c || '')) return; st.primary = c.toUpperCase(); }
        st.source = v;
      } else return;
      run();
    });
    for (const [k, el] of Object.entries(range)) {
      el.addEventListener('input', () => { st[k] = +el.value; sync(); });
      el.addEventListener('change', () => { st[k] = +el.value; run(); });
      o.onRange?.(el, () => { st[k] = DEFAULTS[k]; run(); });
    }
    run();
    return { refresh, getState: () => Object.assign({}, st) };
  }

  const API = { mount, levelName, nameOf, clean, version: '1.0.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.ColorKitPanel = API;
})(typeof window !== 'undefined' ? window : globalThis);
