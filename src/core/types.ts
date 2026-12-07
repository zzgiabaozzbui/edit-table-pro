export type RowId = string;
export type ColKey = string;
export type CellKey = string; // `${RowId}:${ColKey}`
export type CellClickHandler = (
  rowId: RowId,
  colKey: ColKey,
  value: string,
) => void;

export function makeCellKey(rowId: RowId, colKey: ColKey): CellKey {
  return `${rowId}:${colKey}`;
}

export type CellPos = {
  rowId: RowId;
  colKey: ColKey;
};

export type ValidationResult = { ok: true } | { ok: false; error: string };

export type CellError =
  | { type: "validation"; msg: string }
  | { type: "api"; msg: string };

export type EditSessionStatus =
  | "idle"
  | "editing"
  | "validating"
  | "error"
  | "committed";

export type EditSession = {
  value: string;
  status: EditSessionStatus;
  errors?: CellError[];
  abort?: AbortController;
};

export type SideEffectContext<T = Record<string, string>> = {
  signal: AbortSignal;
  patchRow: (patch: Partial<T>) => void;
  rowId: RowId;
};

export type SideEffectFn<T = Record<string, string>> = (
  value: string,
  ctx: SideEffectContext<T>,
) => Promise<void>;

/**
 * Column definition for `<EditableTable>`.
 *
 * @example
 * const columns: ColDef<Product>[] = [
 *   { key: "name", type: "text", header: "Name", width: 200 },
 *   { key: "price", type: "number", validate: (v) => (Number(v) >= 0 ? { ok: true } : { ok: false, error: "Must be ≥ 0" }) },
 * ];
 */
export type ColDef<T = Record<string, string>> = {
  /** Property of the row this column reads and writes. */
  key: keyof T & string;
  /** Editor kind. Values are always stored as strings; `type` does not coerce them. `select` needs `options`. */
  type: "text" | "number" | "date" | "select" | "boolean" | "textarea";
  /** Header label. Defaults to `key`. */
  header?: string;
  /** Native tooltip on the header cell. */
  headerTooltip?: string;
  /** Sticky footer summary for this column: auto-computed or custom renderer */
  footer?: "sum" | "count" | "avg" | ((rows: T[]) => string);
  /** Placeholder shown in empty editable cells. */
  placeholder?: string;
  /** Initial width in px; users can resize. Default 150. */
  width?: number;
  /** Text alignment. Default `"left"`. */
  align?: "left" | "center" | "right";
  /** Clip overflowing text with an ellipsis instead of wrapping. */
  ellipsis?: boolean;
  /** Hide the column from the table and from CSV export. */
  hidden?: boolean;
  /** Clicking the header sorts by this column. */
  sortable?: boolean;
  /** Custom sort order. Default: numeric for `type: "number"`, otherwise `localeCompare`. */
  sortComparator?: (a: string, b: string) => number;
  /** Freeze this column to the left/right edge of the horizontal scroll (#15) */
  fixed?: "left" | "right";
  /** `false` = read-only; a function decides per row. Default `true`. */
  editable?: boolean | ((row: T) => boolean);
  /** Choices for `type: "select"`. */
  options?: { label: string; value: string }[];
  /** Sync validation; a value returning `{ ok: false }` shows the error and is not committed. */
  validate?: (value: string, row: T) => ValidationResult;
  /** Transforms the value after validation passes, before it is stored. */
  format?: (value: string) => string;
  /** Async work after the value changes (auto-save, dependent fields); `ctx.signal` aborts stale runs. */
  sideEffect?: {
    trigger: "change" | "blur";
    debounceMs?: number;
    handler: SideEffectFn<T>;
  };
  /** Display-only content (buttons, badges). The cell is not editable, keyboard skips it, CSV export omits it. */
  // biome-ignore lint/suspicious/noExplicitAny: return type is ReactNode in the React layer
  render?: (value: string, row: T, index: number) => any;
  /** Custom editor; call `ctx.commit(value)` to save and register the focus element with `ctx.ref`. */
  // biome-ignore lint/suspicious/noExplicitAny: return type is ReactNode in the React layer
  renderEditor?: (value: string, ctx: RenderEditorContext<T>) => any;
};

export type RenderEditorContext<T> = {
  row: T;
  rowIndex: number;
  /** Cell is not editable on this row (editable(row) === false). */
  disabled: boolean;
  /** Validate/paste error held in the edit session. */
  error?: string;
  /** Calls commitCell; no-op when disabled. */
  commit: (value: string) => void;
  /** Clears the edit session; value returns to the saved one. */
  cancel: () => void;
  /** Registers the focus element into cellRefs (input, button or [tabindex]). */
  ref: (el: HTMLElement | null) => void;
};

export type PasteSkippedCell = {
  reason: "no-column" | "no-row" | "row-not-editable";
  /** 0-based position in the pasted text. */
  line: number;
  col: number;
  value: string;
  /** Only set when reason = "row-not-editable". */
  rowId?: RowId;
  colKey?: string;
};

export type HistoryEntry = {
  type?: never;
  rowId: RowId;
  colKey: ColKey;
  prevValue: string;
  nextValue: string;
  timestamp: number;
};

export type HistoryBatchEntry = {
  type: "batch";
  entries: Array<{
    rowId: RowId;
    colKey: ColKey;
    prevValue: string;
    nextValue: string;
  }>;
  timestamp: number;
};

export type HistoryStructuralEntry<
  T extends Record<string, string> = Record<string, string>,
> = {
  type: "structural";
  op: "remove" | "insert" | "move";
  rows: Array<{
    rowId: RowId;
    index: number;
    row: T;
    /** For op="move": the index the row came from */
    prevIndex?: number;
    /** For op="remove": the row's dirty snapshot, restored on undo */
    dirty?: DirtyRow;
  }>;
  timestamp: number;
};

export type HistoryStackEntry =
  | HistoryEntry
  | HistoryBatchEntry
  | HistoryStructuralEntry;

export type HistoryState = {
  stack: HistoryStackEntry[];
  pointer: number;
};

export type CellRange = {
  rowIndexStart: number;
  rowIndexEnd: number;
  colKey: ColKey;
  colKeys?: ColKey[];
  /** Horizontal fill: last column of the target span (inclusive) */
  targetColKey?: ColKey;
};

export type CellSelectionRange = {
  rowId: RowId;
  rowIndex: number;
  /** Inclusive row-range end; omit for a single-row selection */
  rowIdEnd?: RowId;
  rowIndexEnd?: number;
  colKeyStart: ColKey;
  colKeyEnd: ColKey;
};

export type FillState = {
  mode: "idle" | "dragging";
  sourceCell: CellPos;
  sourceRowIndex: number;
  previewRange: CellRange | null;
  direction: "up" | "down" | "left" | "right" | null;
};

export type DirtyRow = {
  original: Record<ColKey, string>;
  current: Record<ColKey, string>;
};

export type SubmitRow = {
  rowId: RowId;
  changes: Record<ColKey, string>;
};

export type CellCommitInfo = {
  rowId: RowId;
  colKey: ColKey;
  value: string;
};

export type VirtualRange = {
  start: number;
  end: number;
};

export type PinSide = "left" | "right" | undefined;
