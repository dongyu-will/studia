import {
  byCell,
  createGridFocus,
  definePrimitive,
  selects,
  type GridCell,
  type GridFocusReason,
} from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps } from "@ui-sdk/solid/primitive";
import { omit } from "solid-js";

export type { GridCell, GridFocusReason };

export interface HeatmapGridOptions {
  rows: number;
  cols: number;
  defaultActive?: GridCell | null;
  isCellDisabled?: (cell: GridCell) => boolean;
  onActiveChange?: (cell: GridCell) => void;
}

export interface HeatmapGridState {
  active: GridCell | null;
}

const heatmapGridPrimitive = definePrimitive({
  name: "heatmap-grid",
  options: {
    rows: "number",
    cols: "number",
    defaultActive: "value",
    isCellDisabled: "callback",
    onActiveChange: "callback",
  },
  state: (options: HeatmapGridOptions): HeatmapGridState => ({
    active: options.defaultActive ?? null,
  }),
  api: (context) => {
    const disabledCells = new Map<string, boolean>();
    const boundCells = new Map<string, { el: HTMLElement; row: number; col: number }>();
    let syncQueued = false;

    const cellKey = (row: number, col: number) => `${row}:${col}`;

    const isDisabled = (cell: GridCell) => {
      const k = cellKey(cell.row, cell.col);
      if (context.options().isCellDisabled?.(cell)) return true;
      if (disabledCells.get(k) === true) return true;
      const entry = boundCells.get(k);
      return Boolean(
        entry &&
        ((entry.el as HTMLButtonElement).disabled ||
          entry.el.getAttribute("aria-disabled") === "true"),
      );
    };

    const grid = createGridFocus(context, {
      key: "active",
      rows: () => context.options().rows,
      cols: () => context.options().cols,
      disabled: isDisabled,
      onMove: (cell) => context.options().onActiveChange?.(cell),
    });

    const syncTabStops = () => {
      if (syncQueued) return;
      syncQueued = true;
      queueMicrotask(() => {
        syncQueued = false;
        const state = context.store.get();
        if (state.active !== null) return;
        for (const entry of boundCells.values()) {
          const nextTabIndex = grid.tabIndex(state, { row: entry.row, col: entry.col });
          if (entry.el.getAttribute("tabindex") !== nextTabIndex) {
            entry.el.setAttribute("tabindex", nextTabIndex);
          }
        }
      });
    };

    const setCellDisabled = (row: number, col: number, disabled: boolean) => {
      const k = cellKey(row, col);
      const prev = disabledCells.get(k) ?? false;
      if (prev === disabled) return;
      disabledCells.set(k, disabled);
      if (boundCells.size > 0) {
        syncTabStops();
      }
    };

    const bindCell = (el: HTMLElement, row: number, col: number) => {
      const k = cellKey(row, col);
      const entry = { el, row, col };
      boundCells.set(k, entry);
      syncTabStops();
      return () => {
        if (boundCells.get(k) === entry) {
          boundCells.delete(k);
          syncTabStops();
        }
      };
    };

    return { grid, setCellDisabled, bindCell };
  },
  slots: (slot) => ({
    grid: slot({
      role: "grid",
      keys: { none: "Focus stays on a cell, whose keydown handles them." },
    }),
    row: slot({
      role: "row",
    }),
    cell: slot<{ id: string; row: number; col: number; disabled?: boolean }>({
      props: { id: "string", row: "number", col: "number", disabled: "boolean" },
      role: "gridcell",
      focus: "roving",
      selects: selects({ active: byCell }),
      keys: [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
        "mod+Home",
        "mod+End",
        "PageUp",
        "PageDown",
      ],
      attrs: (state, { props, api }) => {
        api.setCellDisabled(props.row, props.col, Boolean(props.disabled));
        return {
          type: "button",
          tabindex: api.grid.tabIndex(state, { row: props.row, col: props.col }),
        };
      },
      on: {
        keydown: (event, { api }) => {
          api.grid.keydown(event);
        },
        pointerdown: (event, { api, props }) => {
          api.grid.focus({ row: props.row, col: props.col }, { reason: "item-press", event });
        },
      },
      bind: (el, { api, props }) => {
        const cleanTrack = api.bindCell(el, props.row, props.col);
        const cleanGrid = api.grid.bind(el, { row: props.row, col: props.col });
        return () => {
          cleanGrid();
          cleanTrack();
        };
      },
    }),
  }),
});

export function HeatmapGrid(props: HeatmapGridOptions & PartProps<"div", HeatmapGridState>) {
  const handle = usePrimitive(heatmapGridPrimitive, () => ({
    rows: props.rows,
    cols: props.cols,
    defaultActive: props.defaultActive,
    isCellDisabled: props.isCellDisabled,
    onActiveChange: props.onActiveChange,
  }));
  const rest = omit(props, "rows", "cols", "defaultActive", "isCellDisabled", "onActiveChange");
  return usePart(handle, "grid", undefined, rest, "div");
}

export function HeatmapRow(props: PartProps<"div", HeatmapGridState>) {
  return usePart(heatmapGridPrimitive, "row", undefined, props, "div");
}

export function HeatmapCell(
  props: { id: string; row: number; col: number } & Omit<
    PartProps<"button", HeatmapGridState>,
    "id"
  >,
) {
  const rest = omit(props, "id", "row", "col");
  return usePart(
    heatmapGridPrimitive,
    "cell",
    () => ({ id: props.id, row: props.row, col: props.col, disabled: Boolean(props.disabled) }),
    rest,
    "button",
  );
}
