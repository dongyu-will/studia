import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Show } from "solid-js";
import { ChatArrowUpDownIcon, ChatChevronDownIcon } from "./icons";

export type ChatDataTableAlign = "start" | "end";

export interface ChatDataTableColumn<TRow extends Record<string, unknown>> {
  key: keyof TRow & string;
  label: string;
  align?: ChatDataTableAlign;
  numeric?: boolean;
  sortable?: boolean;
  render?: (value: TRow[keyof TRow & string], row: TRow) => JSX.Element;
}

export interface ChatDataTableSort {
  key: string;
  direction: "asc" | "desc";
}

export interface ChatDataTableProps<TRow extends Record<string, unknown>> {
  caption?: string;
  columns: readonly ChatDataTableColumn<TRow>[];
  rows: readonly TRow[];
  rowKey?: (row: TRow, index: number) => string;
  defaultSort?: ChatDataTableSort;
  emptyLabel?: string;
  footer?: JSX.Element;
  class?: string;
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  const na = Number(a);
  const nb = Number(b);
  if (
    a !== "" &&
    b !== "" &&
    a !== null &&
    b !== null &&
    Number.isFinite(na) &&
    Number.isFinite(nb)
  ) {
    return na - nb;
  }
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true });
}

export function ChatDataTable<TRow extends Record<string, unknown>>(
  props: ChatDataTableProps<TRow>,
) {
  const [sort, setSort] = createSignal<ChatDataTableSort | null>((prev) =>
    prev === undefined ? (props.defaultSort ?? null) : prev,
  );

  const sortedRows = createMemo(() => {
    const active = sort();
    const list = [...props.rows];
    if (!active) return list;
    const factor = active.direction === "asc" ? 1 : -1;
    return list.sort((a, b) => compareValues(a[active.key], b[active.key]) * factor);
  });

  function toggleSort(key: string) {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: "asc" };
      if (prev.direction === "asc") return { key, direction: "desc" };
      return null;
    });
  }

  return (
    <div class={["st-chat-table-wrap", props.class]}>
      <Show
        when={sortedRows().length > 0}
        fallback={<div class="st-chat-table-empty">{props.emptyLabel ?? "暂无数据"}</div>}
      >
        <div class="st-chat-table-scroll">
          <table class="st-chat-table">
            <Show when={props.caption}>
              <caption class="st-chat-table-caption">{props.caption}</caption>
            </Show>
            <thead>
              <tr>
                <For each={props.columns}>
                  {(col) => {
                    const isSorted = () => sort()?.key === col.key;
                    const direction = () => (isSorted() ? sort()!.direction : undefined);
                    const ariaSort = () =>
                      direction() === "asc"
                        ? "ascending"
                        : direction() === "desc"
                          ? "descending"
                          : col.sortable
                            ? "none"
                            : undefined;
                    const alignEnd = () => col.align === "end" || Boolean(col.numeric);

                    return (
                      <th
                        scope="col"
                        aria-sort={ariaSort()}
                        class={alignEnd() ? "text-right" : "text-left"}
                      >
                        <Show when={col.sortable} fallback={<span>{col.label}</span>}>
                          <button
                            type="button"
                            onClick={() => toggleSort(col.key)}
                            class={[
                              "st-plain-button st-focus-ring st-chat-table-sort-btn",
                              alignEnd() ? "justify-end" : "justify-start",
                            ]}
                          >
                            <span>{col.label}</span>
                            <Show
                              when={isSorted()}
                              fallback={
                                <ChatArrowUpDownIcon class="size-3 shrink-0 text-st-subtle-foreground" />
                              }
                            >
                              <ChatChevronDownIcon
                                class={[
                                  "st-chat-chevron size-3 shrink-0 text-st-foreground",
                                  direction() === "asc" ? "rotate-180" : "",
                                ]}
                              />
                            </Show>
                          </button>
                        </Show>
                      </th>
                    );
                  }}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={sortedRows()}>
                {(row, idx) => (
                  <tr data-row-key={props.rowKey ? props.rowKey(row, idx()) : String(idx())}>
                    <For each={props.columns}>
                      {(col) => {
                        const alignEnd = () => col.align === "end" || Boolean(col.numeric);
                        const val = () => row[col.key];
                        return (
                          <td
                            data-label={col.label}
                            class={[
                              alignEnd() ? "text-right" : "text-left",
                              col.numeric ? "tabular-nums" : "",
                            ]}
                          >
                            {col.render ? (
                              col.render(val(), row)
                            ) : (
                              <span>{String(val() ?? "—")}</span>
                            )}
                          </td>
                        );
                      }}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>
      <Show when={props.footer}>
        <div class="st-chat-table-footer">{props.footer}</div>
      </Show>
    </div>
  );
}
