# Limitations

Knowing what the library does *not* support helps you decide whether it is the right fit and plan alternatives.

---

## All cell values must be strings

`T` must satisfy `Record<string, string>`. Every cell value — including numbers, dates, and booleans — is stored and managed as a string.

**Impact:** You must convert your data before passing it to `initialData`, and convert back before saving.

```ts
// Convert on load
const rows = apiRows.map(r => ({
  ...r,
  price: String(r.price),
  active: r.active ? '1' : '0',
}))

// Convert on save
const payload = changes.map(c => ({
  ...c,
  price: Number(c.price),
  active: c.active === '1',
}))
```

**Why:** Storing everything as a string avoids type coercion bugs, simplifies the cell editing lifecycle (inputs are always strings), and makes undo/redo trivially serializable.

---

## Fixed row height

Every row has the same height (`rowHeight`, or the default for `size`). Variable or auto-sized row heights are not supported. A `textarea` cell shows its value on one line and opens a floating editor for multi-line text.

---

## No per-column filter

`searchable` adds one search box that matches across all columns. There is no filter per column yet ([#62](https://github.com/zzgiabaozzbui/edit-table-pro/issues/62)). Filter `initialData` (or the controlled `value`) yourself if you need it now.

Sorting is client-side only: set `sortable` on a column. Server-side sort or filter means fetching new rows and passing them in with `ref.setData(rows)` or the controlled `value`.

---

## No column reordering

Columns can be resized by dragging the header edge, and hidden, shown or pinned left/right from the header menu, but not dragged to a new position. Change the order of your `columns` array instead.

---

## No virtualized columns

Only rows are virtualized. All visible columns are rendered for each visible row. For tables with 50+ columns, this may cause frame rate drops during scroll.

---

## No async validation

`validate` is synchronous. For server-side uniqueness checks or async lookups, use `sideEffect` with `trigger: 'blur'` and update a sibling status column instead of writing back into the validated cell's error state.

---

## No tree / grouped rows

Hierarchical (parent-child) rows, row groups, pivot and master-detail are not supported. The table renders a flat list.

---

## No cell merging

`colspan` / `rowspan` style merged cells are not supported.

---

## No pinned rows

With `sticky`, the header row stays visible while scrolling, and `footer` on a column adds a sticky summary row. Pinning arbitrary data rows to the top or bottom is not supported.

---

## No built-in pagination

The virtual list handles large datasets without pagination — but the entire dataset lives in memory. For data fetched page by page from a server, append rows as the user scrolls (`appendRows` from context) or replace the data with `ref.setData(rows)`.

---

## No formulas or `.xlsx` export

Cells hold plain values; there is no formula engine. Export is CSV only (UTF-8 with BOM, opens in Excel).

---

## No context menu

Right-click does not open a copy / paste / fill menu yet. Use the keyboard shortcuts (`Ctrl+C`, `Ctrl+V`, `Ctrl+D`, `Ctrl+R`) or the fill handle.

---

## When to use an alternative

Consider a full-featured grid library (AG Grid, Handsontable) if you need:

- Server-side row model with sorting, filtering and pagination UI
- Tree / grouped rows, pivot, master-detail
- Cell merging or pinned data rows
- Column drag-to-reorder
- Excel-like formula evaluation or `.xlsx` export
- Variable row height

For a read-only table with a fully custom look, a headless library such as TanStack Table is a better fit.

edit-table-pro is best suited for **data-entry forms as tables** — a bounded dataset where users need to edit many rows quickly, with validation, auto-save, undo/redo, and fill-down support.
