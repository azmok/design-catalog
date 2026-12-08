# Table Component — AI Specification

## Purpose
A semantic, responsive HTML table whose column widths adapt to content and viewport. Preserve rows/columns on mobile; never convert the table to cards.

## Source of truth
- Design rules: design-systems/information-design/components/table/README.md
- Runtime implementation: templates/table-fit/table-fit.js
- Keep the human rules and this specification synchronized.

## Required behavior
1. Mobile (<640px): allow horizontal scrolling; do not distribute spare width.
2. If every body cell in a column is <=5 grapheme clusters, size to the widest body cell's measured width plus padding; no wrapping.
3. If a column mixes values <=5 graphemes with longer values, use a 5-character-equivalent width; longer values wrap by default.
4. If every body cell is >5 graphemes, size from measured content width, capped by mobileMaxWidth (default 280px); wrapping is allowed.
5. Headers do not participate in the body-cell short/mixed classification. Headers may wrap.
6. Tablet (640–1023px) and Desktop (>=1024px): derive widths from min/max presets, header width, average width, and p90 width. Do not let a single outlier dictate width.
7. Distribute spare width only on Tablet/Desktop. Give longText columns more weight than id/date/status columns.
8. If total width exceeds the viewport, retain widths and rely on the horizontal scroll wrapper.
9. Recalculate after viewport/container resize and table text/row changes.
10. Keep semantic table markup and usable fallback when JS is unavailable.

## Implementation API
    type ColumnType = "id" | "number" | "date" | "status" | "text" | "longText";
    type ColumnOptions = {
      key?: string; type?: ColumnType; minWidth?: number; maxWidth?: number;
      width?: number; mobileWidth?: number; wrap?: boolean; weight?: number;
      shortChars?: number;
    };
    type TableLayoutOptions = {
      selector?: string; columns?: ColumnOptions[];
      mobileBreakpoint?: number; tabletBreakpoint?: number;
      mobileShortChars?: number; mobileMixedChars?: number;
      mobileMaxWidth?: number; tabletMaxWidth?: number;
      desktopMaxWidth?: number; cellPadding?: number; extraWidth?: boolean;
    };

    TableLayout.calculate(table, options): Layout;
    TableLayout.apply(table, layout): Layout;
    TableLayout.fit(table, options): Layout;
    TableLayout.auto(scope, options): { refit(): void; destroy(): void };

## Compatibility
Expose window.TableLayout and retain window.TableFit.fit/auto as aliases. Do not break existing TableFit call sites.

## Acceptance checks
- Empty table / header-only table does not throw.
- Japanese full-width text counts by grapheme and measures by Canvas when available.
- Short-only column width follows longest body value, not header.
- Mixed short/long column uses 5-character width and wraps long values.
- Long-only mobile column is capped by mobileMaxWidth.
- Desktop spare width is preferentially assigned to longText.
- Resize and content mutation trigger recalculation.
- Destroy disconnects observers and resize listeners.
- Existing semantic table remains readable without JS.
