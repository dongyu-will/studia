import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal } from "solid-js";
import { Button } from "../components/Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../components/Popover/Popover";
import { Toggle, ToggleGroup } from "../components/Toggle/Toggle";
import { useOptionalStudia } from "../provider";
import type { BentoWidgetSpec } from "./bentoGridMath";
import { formatCardSizeSpan } from "./cardGridSize";
import type { BentoGridEditorController } from "./createBentoGridEditor";

export interface BentoWidgetCategory<TCategory extends string = string> {
  id: TCategory;
  label: string;
}

export interface BentoWidgetDockLabels {
  triggerLabel?: string;
  triggerAriaLabel?: string;
  categoryGroupAriaLabel?: string;
  noSpaceNotice?: string;
  allowMultipleBadge?: string;
  addButton?: string;
  addedButton?: string;
  addWidgetAriaLabel?: (label: string) => string;
  addedWidgetAriaLabel?: (label: string) => string;
}

export interface BentoWidgetDockProps<
  TWidgetId extends string = string,
  TCategory extends string = string,
> {
  editor: BentoGridEditorController<TWidgetId>;
  /** Override the editor's widget list to customize the catalog order or subset. */
  widgets?: readonly BentoWidgetSpec<TWidgetId>[];
  categories?: readonly BentoWidgetCategory<TCategory>[];
  canAddWidget?: (widgetId: TWidgetId) => boolean;
  onAddWidget?: (widgetId: TWidgetId) => boolean;
  triggerIcon?: JSX.Element;
  chevronIcon?: JSX.Element;
  labels?: BentoWidgetDockLabels;
  class?: string;
}

function DefaultGridIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0 text-st-accent-text"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function DefaultChevronIcon(props: { rotated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      class={[
        "size-3 shrink-0 text-st-subtle-foreground transition-transform duration-150",
        props.rotated ? "rotate-180" : "",
      ]}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function BentoWidgetDock<
  TWidgetId extends string = string,
  TCategory extends string = string,
>(props: BentoWidgetDockProps<TWidgetId, TCategory>) {
  const studia = useOptionalStudia();
  const platform = () => studia?.platform();
  const [galleryOpen, setGalleryOpen] = createSignal(false);
  const widgets = () => props.widgets ?? props.editor.widgetList;

  const visibleCategories = createMemo(() =>
    (props.categories ?? []).filter((cat) =>
      widgets().some((widget) => widget.category === cat.id),
    ),
  );

  const [selectedCategory, setSelectedCategory] = createSignal<TCategory | undefined>(undefined);

  const activeCategory = createMemo(() => {
    const visible = visibleCategories();
    if (visible.length === 0) return undefined;
    const current = selectedCategory();
    if (current && visible.some((cat) => cat.id === current)) {
      return current;
    }
    return visible[0].id;
  });

  const filteredWidgets = createMemo(() => {
    const cat = activeCategory();
    if (!cat) return widgets();
    return widgets().filter((widget) => widget.category === cat);
  });

  function checkCanAdd(id: TWidgetId): boolean {
    if (props.canAddWidget) return props.canAddWidget(id);
    return props.editor.canAddWidget(id);
  }

  function handleAddWidget(id: TWidgetId) {
    const added = props.onAddWidget ? props.onAddWidget(id) : props.editor.addWidget(id);
    if (added) {
      props.editor.dismissDockNotice();
    } else {
      props.editor.showDockNotice(
        props.labels?.noSpaceNotice ?? "画布暂无空位，可先调整或移出其他卡片",
      );
    }
  }

  return (
    <div data-bento-widget-dock="" class={["inline-flex items-center gap-1.5", props.class ?? ""]}>
      <Show when={props.editor.dockNotice()}>
        {(notice) => (
          <span
            role="status"
            aria-live="polite"
            style={{ "background-color": "var(--st-destructive-bg)" }}
            class={
              platform() === "desktop"
                ? "inline rounded-md px-2 py-0.5 text-xs text-st-destructive-text"
                : platform() === "mobile"
                  ? "hidden rounded-md px-2 py-0.5 text-xs text-st-destructive-text"
                  : "hidden rounded-md px-2 py-0.5 text-xs text-st-destructive-text sm:inline"
            }
          >
            {notice()}
          </span>
        )}
      </Show>

      <Popover open={galleryOpen()} onOpenChange={setGalleryOpen}>
        <PopoverTrigger
          aria-label={props.labels?.triggerAriaLabel ?? "打开组件库目录"}
          lang={props.labels?.triggerAriaLabel === undefined ? "zh-CN" : undefined}
          class="st-focus-ring inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-st-border bg-st-surface px-2.5 text-xs font-medium text-st-foreground transition-colors hover:bg-st-surface-hover"
        >
          <Show when={props.triggerIcon !== undefined} fallback={<DefaultGridIcon />}>
            {props.triggerIcon}
          </Show>
          <span lang={props.labels?.triggerLabel === undefined ? "zh-CN" : undefined}>
            {props.labels?.triggerLabel ?? "组件库"} ({props.editor.addableWidgetIds().length})
          </span>
          <Show
            when={props.chevronIcon !== undefined}
            fallback={<DefaultChevronIcon rotated={galleryOpen()} />}
          >
            <span
              class={[
                "inline-flex shrink-0 transition-transform duration-150",
                galleryOpen() ? "rotate-180" : "",
              ]}
            >
              {props.chevronIcon}
            </span>
          </Show>
        </PopoverTrigger>

        <PopoverContent
          side="bottom"
          align="end"
          sideOffset={8}
          class="st-floating w-[min(92vw,540px)]! max-w-[min(92vw,540px)]! rounded-2xl p-3"
        >
          <Show when={visibleCategories().length > 0 || props.editor.dockNotice()}>
            <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <Show when={visibleCategories().length > 0}>
                <ToggleGroup
                  aria-label={props.labels?.categoryGroupAriaLabel ?? "组件分类"}
                  lang={props.labels?.categoryGroupAriaLabel === undefined ? "zh-CN" : undefined}
                  deselectable={false}
                  value={activeCategory() ? [activeCategory()!] : []}
                  onValueChange={([next]) => {
                    const matched = visibleCategories().find((cat) => cat.id === next);
                    if (matched) setSelectedCategory(() => matched.id);
                  }}
                  class="flex! flex-wrap items-center gap-1 border-0! bg-transparent! p-0!"
                >
                  <For each={visibleCategories()}>
                    {(cat) => (
                      <Toggle
                        value={cat.id}
                        class="ms-0! inline-flex! h-6! min-h-0! cursor-pointer items-center! rounded-full! border-transparent! bg-transparent! px-2.5! text-xs! font-normal! text-st-muted shadow-none! transition-colors hover:bg-st-surface-hover! hover:text-st-foreground data-pressed:bg-st-accent-bg! data-pressed:font-medium! data-pressed:text-st-accent-text!"
                      >
                        {cat.label}
                      </Toggle>
                    )}
                  </For>
                </ToggleGroup>
              </Show>

              <Show when={props.editor.dockNotice()}>
                {(notice) => (
                  <span
                    role="status"
                    aria-live="polite"
                    style={{ "background-color": "var(--st-destructive-bg)" }}
                    class="rounded-md px-2 py-0.5 text-xs text-st-destructive-text"
                  >
                    {notice()}
                  </span>
                )}
              </Show>
            </div>
          </Show>

          <div
            class={
              platform() === "desktop"
                ? "grid max-h-[min(56dvh,360px)] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5"
                : platform() === "mobile"
                  ? "grid max-h-[min(56dvh,360px)] grid-cols-1 gap-1.5 overflow-y-auto pr-0.5"
                  : "grid max-h-[min(56dvh,360px)] grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2"
            }
          >
            <For each={filteredWidgets()}>
              {(spec) => {
                const canAdd = () => checkCanAdd(spec.id);
                const addAriaLabel = () =>
                  canAdd()
                    ? (props.labels?.addWidgetAriaLabel?.(spec.label) ?? `添加 ${spec.label}`)
                    : (props.labels?.addedWidgetAriaLabel?.(spec.label) ??
                      `${spec.label} 已在画布`);

                return (
                  <div
                    onPointerDown={(e) => {
                      if (!canAdd() || e.pointerType === "touch") return;
                      props.editor.startDockAdd(e, spec.id);
                      setGalleryOpen(false);
                    }}
                    class={[
                      "flex items-start justify-between gap-2.5 rounded-[10px] bg-st-surface-subtle p-2.5 transition-colors hover:bg-st-surface-hover",
                      canAdd() ? "cursor-grab select-none active:cursor-grabbing" : "",
                    ]}
                  >
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-1.5">
                        <span class="truncate text-xs font-medium text-st-foreground">
                          {spec.label}
                        </span>
                        <span class="shrink-0 tabular-nums text-[10.5px] text-st-subtle-foreground">
                          {formatCardSizeSpan(spec.defaultSize)}
                        </span>
                        <Show when={spec.allowMultiple}>
                          <span
                            lang={
                              props.labels?.allowMultipleBadge === undefined ? "zh-CN" : undefined
                            }
                            class="shrink-0 rounded-full bg-st-surface px-1.5 py-0.5 text-[10px] text-st-subtle-foreground"
                          >
                            {props.labels?.allowMultipleBadge ?? "可多放"}
                          </span>
                        </Show>
                      </div>
                      <Show when={spec.description}>
                        <p class="mt-0.5 line-clamp-1 text-xs text-st-subtle-foreground">
                          {spec.description}
                        </p>
                      </Show>
                    </div>
                    <Button
                      variant={canAdd() ? "secondary" : "ghost"}
                      size="xs"
                      disabled={!canAdd()}
                      aria-label={addAriaLabel()}
                      lang={
                        (
                          canAdd()
                            ? props.labels?.addButton === undefined
                            : props.labels?.addedButton === undefined
                        )
                          ? "zh-CN"
                          : undefined
                      }
                      onPointerDown={(e: PointerEvent) => e.stopPropagation()}
                      onClick={(e: MouseEvent) => {
                        e.stopPropagation();
                        handleAddWidget(spec.id);
                      }}
                      class="h-6.5 shrink-0 whitespace-nowrap px-2 text-xs"
                    >
                      {canAdd()
                        ? (props.labels?.addButton ?? "+ 添加")
                        : (props.labels?.addedButton ?? "已在画布")}
                    </Button>
                  </div>
                );
              }}
            </For>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
