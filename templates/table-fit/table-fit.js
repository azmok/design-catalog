/* TableFit — 短い列は折らない（クラやん 2026-12-08）
 *
 * あずまの方針（2026-12-08）：シンプルに。「列の中身（見出しの行と colspan のセルは除く）が全部 5 文字以下なら、
 * その列は折らずに一番長い文字の幅にする」。ほかの列はブラウザに任せる。不具合が出たらそのとき考える。
 * 表は横スクロールの箱（.tbl など overflow-x:auto）の中に置く前提。
 *
 * 使い方
 *   TableFit.auto(document, { selector: '.tbl table' });  // 当てはまる表を全部・あとから文字が変わっても
 *   TableFit.fit(tableElement);                          // 1つだけ
 * 5 文字の境目は { maxChars: 5 } で変えられる。
 */
(function (root) {
  'use strict';
  if (root.TableFit) return;
  var len = function (s) { return Array.from(s.replace(/\s+/g, ' ').trim()).length; };

  function fit(t, o) {
    var max = (o && o.maxChars) || 5, cols = [], body = [];
    for (var r = 0; r < t.rows.length; r++) {
      var row = t.rows[r], c = 0, head = row.parentElement && row.parentElement.tagName === 'THEAD';
      for (var i = 0; i < row.cells.length; i++) {
        var cell = row.cells[i], span = cell.colSpan || 1;
        if (span === 1) {
          (cols[c] = cols[c] || []).push(cell);
          if (!head) body[c] = body[c] !== false && len(cell.textContent) <= max;
        }
        c += span;
      }
    }
    for (var j = 0; j < cols.length; j++) {
      var short = body[j] === true;
      for (var k = 0; k < (cols[j] || []).length; k++) cols[j][k].classList.toggle('tf-short', short);
    }
  }

  function auto(scope, o) {
    var doc = scope.ownerDocument || scope, sel = (o && o.selector) || 'table', timer = 0;
    if (!doc.getElementById('table-fit-css')) {
      var st = doc.createElement('style'); st.id = 'table-fit-css'; st.textContent = '.tf-short{white-space:nowrap!important}';
      (doc.head || doc.documentElement).appendChild(st);
    }
    var run = function () { Array.prototype.forEach.call((scope.querySelectorAll ? scope : doc).querySelectorAll(sel), function (t) { fit(t, o); }); };
    // 表の中の文字が変わったら数え直す（class を変えるだけなので、自分の変更では動かない）
    if (typeof MutationObserver === 'function') new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(run, 100); })
      .observe(doc.documentElement, { subtree: true, childList: true, characterData: true });
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', run); else run();
    return { refit: run };
  }

  root.TableFit = { fit: fit, auto: auto, version: '1.0' };
})(typeof window !== 'undefined' ? window : this);
