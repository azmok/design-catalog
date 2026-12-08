/* TableLayout — content-aware responsive table widths
 * Canonical implementation for design-systems/information-design/components/table.
 * Browser-only enhancement; semantic HTML table remains the source of truth.
 */
(function (root) {
  "use strict";
  if (root.TableLayout) return;

  const DEFAULTS = {
    mobileBreakpoint: 640, tabletBreakpoint: 1024,
    mobileShortChars: 5, mobileMixedChars: 5,
    mobileMaxWidth: 280, tabletMaxWidth: 420,
    desktopMaxWidth: 560, cellPadding: 24, extraWidth: true
  };
  const PRESETS = {
    id: { min: 56, max: 104, weight: 0.5 },
    number: { min: 72, max: 128, weight: 0.5 },
    date: { min: 104, max: 164, weight: 0.7 },
    status: { min: 88, max: 152, weight: 0.7 },
    text: { min: 144, max: 360, weight: 1 },
    longText: { min: 224, max: 560, weight: 2 }
  };
  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

  function graphemes(value) {
    const text = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
    return segmenter ? Array.from(segmenter.segment(text), p => p.segment) : Array.from(text);
  }
  function cellText(cell) {
    return String(cell && cell.textContent || "").replace(/\s+/g, " ").trim();
  }
  function percentile(values, ratio) {
    if (!values.length) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1)];
  }
  function makeMeasurer(table) {
    const doc = table.ownerDocument;
    const canvas = doc.createElement("canvas");
    const ctx = canvas.getContext && canvas.getContext("2d");
    const sample = table.querySelector("tbody td, thead th, td, th");
    const style = sample && doc.defaultView.getComputedStyle(sample);
    const font = style
      ? [style.fontStyle, style.fontVariant, style.fontWeight, style.fontSize, style.fontFamily].join(" ")
      : "14px sans-serif";
    if (ctx) ctx.font = font;
    const size = style ? parseFloat(style.fontSize) || 14 : 14;
    return value => {
      if (ctx) return ctx.measureText(String(value == null ? "" : value)).width;
      return graphemes(value).reduce((sum, char) =>
        sum + (/[^\u0000-\u00ff]/.test(char) ? size : size * 0.56), 0);
    };
  }
  function readColumns(table) {
    const cells = [], lengths = [];
    Array.from(table.rows).forEach(row => {
      const inHead = row.parentElement && row.parentElement.tagName === "THEAD";
      let index = 0;
      Array.from(row.cells).forEach(cell => {
        const span = Math.max(1, cell.colSpan || 1);
        if (span === 1) {
          (cells[index] || (cells[index] = [])).push(cell);
          if (!inHead) (lengths[index] || (lengths[index] = [])).push(graphemes(cellText(cell)).length);
        }
        index += span;
      });
    });
    return { cells, lengths };
  }
  function calculate(table, options) {
    const opts = Object.assign({}, DEFAULTS, options || {});
    const read = readColumns(table);
    const measure = makeMeasurer(table);
    const win = table.ownerDocument.defaultView;
    const viewport = opts.viewportWidth || (win && win.innerWidth) || 1024;
    const device = viewport < opts.mobileBreakpoint ? "mobile"
      : viewport < opts.tabletBreakpoint ? "tablet" : "desktop";
    const columns = [];

    for (let i = 0; i < read.cells.length; i++) {
      const cells = read.cells[i] || [];
      const body = cells.filter(cell => !(cell.parentElement && cell.parentElement.parentElement &&
        cell.parentElement.parentElement.tagName === "THEAD"));
      const values = body.map(cellText);
      const lengths = values.map(value => graphemes(value).length);
      const widths = values.map(measure);
      const headers = cells.filter(cell => cell.parentElement && cell.parentElement.parentElement &&
        cell.parentElement.parentElement.tagName === "THEAD");
      const headerWidth = Math.max(0, ...headers.map(cell => measure(cellText(cell))));
      const maxChars = Math.max(0, ...lengths);
      const minChars = lengths.length ? Math.min(...lengths) : 0;
      const avgWidth = widths.length ? widths.reduce((a, b) => a + b, 0) / widths.length : 0;
      const p90Width = percentile(widths, 0.9);
      const maxContentWidth = Math.max(0, ...widths);
      const column = (opts.columns && opts.columns[i]) || {};
      const type = PRESETS[column.type] ? column.type : "text";
      const preset = PRESETS[type];
      const padding = column.cellPadding == null ? opts.cellPadding : column.cellPadding;
      let width, wrap = column.wrap !== false;

      if (device === "mobile") {
        if (!lengths.length) {
          width = headerWidth + padding;
          wrap = true;
        } else {
        const shortLimit = column.shortChars == null ? opts.mobileShortChars : column.shortChars;
        const mixedLimit = column.mixedChars == null ? opts.mobileMixedChars : column.mixedChars;
        if (maxChars <= shortLimit) {
          width = Math.max(1, maxContentWidth) + padding;
          wrap = false;
        } else if (minChars <= mixedLimit) {
          width = measure("あ".repeat(mixedLimit)) + padding;
          wrap = true;
        } else {
          width = Math.min(maxContentWidth, opts.mobileMaxWidth - padding) + padding;
          wrap = column.wrap !== false;
        }
        }
      } else {
        const min = column.minWidth == null ? preset.min : column.minWidth;
        const max = column.maxWidth == null
          ? Math.min(preset.max, device === "tablet" ? opts.tabletMaxWidth : opts.desktopMaxWidth)
          : column.maxWidth;
        const headerFloor = headerWidth + padding;
        const contentTarget = Math.max(avgWidth * 1.3, p90Width, headerWidth) + padding;
        width = Math.max(min, Math.min(max, contentTarget));
        width = Math.max(width, Math.min(headerFloor, max));
        wrap = column.wrap !== false;
      }
      if (column.width != null) width = column.width;
      if (column.mobileWidth != null && device === "mobile") width = column.mobileWidth;
      if (column.minWidth != null) width = Math.max(width, column.minWidth);
      if (column.maxWidth != null) width = Math.min(width, column.maxWidth);

      columns.push({
        index: i, key: column.key || null, type, width,
        minWidth: column.minWidth || 0,
        maxWidth: column.maxWidth || (device === "tablet" ? Math.min(preset.max, opts.tabletMaxWidth) : device === "desktop" ? Math.min(preset.max, opts.desktopMaxWidth) : Infinity),
        weight: column.weight || preset.weight, wrap,
        maxChars, minChars,
        avgChars: lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0,
        maxContentWidth, headerWidth
      });
    }

    const container = table.parentElement;
    const available = container ? container.clientWidth : viewport;
    let total = columns.reduce((sum, col) => sum + col.width, 0);
    if (opts.extraWidth && device !== "mobile" && available > total) {
      let spare = available - total;
      let active = columns.filter(col => col.width < col.maxWidth);
      while (spare > 1 && active.length) {
        const weightTotal = active.reduce((sum, col) => sum + col.weight, 0);
        let used = 0;
        active.forEach(col => {
          const add = Math.min(spare * col.weight / weightTotal, col.maxWidth - col.width);
          col.width += add;
          used += add;
        });
        if (used < 0.5) break;
        spare -= used;
        active = active.filter(col => col.width + 0.5 < col.maxWidth);
      }
      total = columns.reduce((sum, col) => sum + col.width, 0);
    }
    return { device, viewportWidth: viewport, availableWidth: available, tableWidth: Math.max(total, available), columns };
  }

  function ensureStyle(doc) {
    if (doc.getElementById("table-layout-style")) return;
    const style = doc.createElement("style");
    style.id = "table-layout-style";
    style.textContent = [
      "table[data-table-layout] { border-collapse: collapse; }",
      "table[data-table-layout] th, table[data-table-layout] td { box-sizing: border-box; }",
      "table[data-table-layout] .tl-wrap { white-space: normal !important; overflow-wrap: anywhere; word-break: normal; }",
      "table[data-table-layout] .tl-nowrap { white-space: nowrap !important; }"
    ].join("\n");
    (doc.head || doc.documentElement).appendChild(style);
  }
  function apply(table, layout) {
    if (!table || !layout) return layout;
    const doc = table.ownerDocument;
    ensureStyle(doc);
    table.setAttribute("data-table-layout", layout.device);
    table.style.tableLayout = "fixed";
    table.style.width = layout.tableWidth + "px";
    table.style.minWidth = "100%";

    let group = table.querySelector("colgroup[data-table-layout]");
    if (!group) {
      group = doc.createElement("colgroup");
      group.setAttribute("data-table-layout", "");
      table.insertBefore(group, table.firstChild);
    }
    while (group.children.length < layout.columns.length) group.appendChild(doc.createElement("col"));
    while (group.children.length > layout.columns.length) group.removeChild(group.lastChild);

    layout.columns.forEach((column, index) => {
      group.children[index].style.width = column.width + "px";
      group.children[index].style.minWidth = column.width + "px";
      Array.from(table.rows).forEach(row => {
        let logicalIndex = 0;
        Array.from(row.cells).forEach(cell => {
          if (logicalIndex === index && (cell.colSpan || 1) === 1) {
            const isHeader = row.parentElement && row.parentElement.tagName === "THEAD";
            const shouldWrap = isHeader || column.wrap;
            cell.classList.toggle("tl-wrap", shouldWrap);
            cell.classList.toggle("tl-nowrap", !shouldWrap);
          }
          logicalIndex += Math.max(1, cell.colSpan || 1);
        });
      });
    });
    return layout;
  }
  function fit(table, options) {
    const layout = calculate(table, options);
    apply(table, layout);
    return layout;
  }
  function auto(scope, options) {
    const doc = scope && (scope.ownerDocument || scope) || root.document;
    const selector = options && options.selector || "table";
    const target = scope && scope.querySelectorAll ? scope : doc;
    const tables = Array.from(target.querySelectorAll(selector));
    const cleanups = [];
    tables.forEach(table => {
      let frame = 0, lastSignature = "";
      const run = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = 0;
          const layout = calculate(table, options);
          const signature = layout.device + ":" + layout.columns.map(col => Math.round(col.width)).join(",");
          if (signature !== lastSignature) {
            apply(table, layout);
            lastSignature = signature;
          }
        });
      };
      run();
      const Mutation = doc.defaultView && doc.defaultView.MutationObserver;
      const Resize = doc.defaultView && doc.defaultView.ResizeObserver;
      const mutation = Mutation ? new Mutation(records => {
        const meaningful = records.some(record => {
          if (record.target.closest && record.target.closest("colgroup[data-table-layout]")) return false;
          const changed = [...Array.from(record.addedNodes || []), ...Array.from(record.removedNodes || [])];
          return !changed.length || changed.some(node =>
            !(node.nodeType === 1 && node.matches && node.matches("colgroup[data-table-layout]")));
        });
        if (meaningful) run();
      }) : null;
      if (mutation) mutation.observe(table, { subtree: true, childList: true, characterData: true });
      const resize = Resize ? new Resize(run) : null;
      if (resize && table.parentElement) resize.observe(table.parentElement);
      if (doc.defaultView) doc.defaultView.addEventListener("resize", run, { passive: true });
      cleanups.push(() => {
        if (mutation) mutation.disconnect();
        if (resize) resize.disconnect();
        if (doc.defaultView) doc.defaultView.removeEventListener("resize", run);
        if (frame) cancelAnimationFrame(frame);
      });
    });
    return {
      refit: () => tables.forEach(table => fit(table, options)),
      destroy: () => cleanups.forEach(cleanup => cleanup())
    };
  }
  root.TableLayout = { calculate, apply, fit, auto, version: "2.0.0" };
  root.TableFit = root.TableFit || root.TableLayout;
})(typeof window !== "undefined" ? window : globalThis);
