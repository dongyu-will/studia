import type { JSX } from "@solidjs/web";
import { For, Repeat, Show, createMemo, createProjection, createSignal, onSettled } from "solid-js";
import { Button } from "../components/Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../components/Popover/Popover";
import { SurfaceCard } from "../components/Shell/SurfaceCard";
import {
  createStepAnnouncer,
  handleDirectionalKeyStep,
  StepLiveRegion,
} from "../components/StepControls";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import type { BentoGridItem, BentoWidgetSpec } from "./bentoGridMath";
import { formatCardSizeSpan, getCardSizeSpan, type CardSize } from "./cardGridSize";
import type { BentoGridEditorController } from "./createBentoGridEditor";

export interface BentoWidgetBoxSize {
  w: number;
  h: number;
}

const DEFAULT_SIZE_NAMES: Readonly<Record<CardSize, string>> = {
  compact: "小卡 (1×1)",
  wide: "宽卡 (2×1)",
  tall: "竖卡 (1×2)",
  large: "大卡 (2×2)",
};

export interface BentoGridCanvasLabels {
  editHint?: (label: string) => string;
  removeLabel?: (label: string) => string;
  configureLabel?: (label: string) => string;
  sizeGroupLabel?: (label: string) => string;
  sizeOptionLabel?: (label: string, size: CardSize) => string;
  sizeNames?: Partial<Record<CardSize, string>>;
}

function DefaultCloseIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function DefaultSettingsIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

function SizePresetGlyph(props: { size: CardSize }) {
  const isFilled = (col: number, row: number) => {
    const span = getCardSizeSpan(props.size);
    return col < span.colSpan && row < span.rowSpan;
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" class="size-3 shrink-0" fill="currentColor">
      <rect x="1" y="1" width="4.25" height="4.25" rx="1" opacity={isFilled(0, 0) ? 1 : 0.28} />
      <rect x="6.75" y="1" width="4.25" height="4.25" rx="1" opacity={isFilled(1, 0) ? 1 : 0.28} />
      <rect x="1" y="6.75" width="4.25" height="4.25" rx="1" opacity={isFilled(0, 1) ? 1 : 0.28} />
      <rect
        x="6.75"
        y="6.75"
        width="4.25"
        height="4.25"
        rx="1"
        opacity={isFilled(1, 1) ? 1 : 0.28}
      />
    </svg>
  );
}

export interface BentoPlacedCardProps<TWidgetId extends string = string> {
  item: BentoGridItem<TWidgetId>;
  label: string;
  editor: BentoGridEditorController<TWidgetId>;
  originalItems: readonly BentoGridItem<TWidgetId>[];
  originalItemsById?: ReadonlyMap<string, BentoGridItem<TWidgetId>>;
  onRemove: (instanceId: string) => void;
  onNudge?: (instanceId: string, dx: number, dy: number) => boolean;
  onReorder?: (instanceId: string, dir: -1 | 1) => void;
  onSizeChange?: (instanceId: string, size: CardSize) => boolean;
  onAnnounce?: (message: string) => void;
  renderWidget: (
    item: BentoGridItem<TWidgetId>,
    size: BentoWidgetBoxSize | undefined,
  ) => JSX.Element;
  renderSettings?: (item: BentoGridItem<TWidgetId>, close: () => void) => JSX.Element;
  hasSettings?: boolean;
  labels?: BentoGridCanvasLabels;
}

/** Single placed widget card inside `BentoGridCanvas` with drag move, discrete preset switching, settings popover, and keyboard controls. */
export function BentoPlacedCard<TWidgetId extends string = string>(
  props: BentoPlacedCardProps<TWidgetId>,
) {
  let cardEl: HTMLDivElement | undefined;
  let widgetBodyEl: HTMLDivElement | undefined;
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [boxSize, setBoxSize] = createSignal<BentoWidgetBoxSize | undefined>(undefined);
  // Keep the renderer mounted when a save replaces the item or a size preset changes its dimensions.
  const content = createProjection(() => ({ item: props.item, size: boxSize() }), null, {
    key: "instanceId",
  });

  onSettled(() => {
    if (!widgetBodyEl) return;
    let pendingFrame: number | undefined;
    const cancelPending = () => {
      if (pendingFrame !== undefined && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(pendingFrame);
        pendingFrame = undefined;
      }
    };
    const isHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";
    const commitRect = (width: number, height: number) => {
      if (width <= 0 || height <= 0 || isHidden()) return;
      const w = Math.round(width);
      const h = Math.round(height);
      setBoxSize((prev) => (prev?.w === w && prev.h === h ? prev : { w, h }));
    };
    const measureBody = () => {
      if (!widgetBodyEl || isHidden() || typeof getComputedStyle !== "function") return;
      const style = getComputedStyle(widgetBodyEl);
      const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
      const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
      commitRect(widgetBodyEl.clientWidth - padX, widgetBodyEl.clientHeight - padY);
    };
    const onVisibilityChange = () => {
      if (isHidden()) {
        cancelPending();
        return;
      }
      measureBody();
    };
    measureBody();
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            cancelPending();
            if (isHidden()) return;
            const rect = entries[0]?.contentRect;
            if (!rect || rect.width <= 0 || rect.height <= 0) return;
            const w = Math.round(rect.width);
            const h = Math.round(rect.height);
            // Switching to the compact label can resize the same grid row in WebKit.
            pendingFrame = requestAnimationFrame(() => {
              pendingFrame = undefined;
              if (isHidden()) return;
              setBoxSize((prev) => (prev?.w === w && prev.h === h ? prev : { w, h }));
            });
          })
        : undefined;
    ro?.observe(widgetBodyEl);
    return () => {
      ro?.disconnect();
      cancelPending();
      if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
    };
  });

  const itemSpan = createMemo(() => getCardSizeSpan(props.item.size));
  const supportedSizes = createMemo(() => props.editor.getWidgetSizes(props.item.widgetId));
  const hasMultipleSizes = () => supportedSizes().length > 1;

  const isSelected = () =>
    props.editor.editMode() && props.editor.selectedInstanceId() === props.item.instanceId;
  const isCompactEdit = () => props.editor.editMode() && (boxSize()?.w ?? Infinity) < 150;
  const compactPillAlignClass = () =>
    props.item.col === 0
      ? "left-0"
      : props.item.col + itemSpan().colSpan >= props.editor.cols
        ? "right-0"
        : "left-1/2 -translate-x-1/2";
  const isInteracting = () => Boolean(props.editor.activeInteraction());
  const isDraggingThis = () =>
    props.editor.activeInteraction()?.instanceId === props.item.instanceId;

  const isPreviewMoved = () => {
    if (props.editor.previewItems() === null) return false;
    const orig = props.originalItemsById
      ? props.originalItemsById.get(props.item.instanceId)
      : props.originalItems.find((i) => i.instanceId === props.item.instanceId);
    return (
      !orig ||
      orig.col !== props.item.col ||
      orig.row !== props.item.row ||
      orig.size !== props.item.size
    );
  };

  const responsiveColSpanClass = () => {
    const { colSpan, rowSpan } = itemSpan();
    const narrow = colSpan === 2 ? "@[460px]:col-span-2" : "@[460px]:col-span-1";
    const medium = colSpan === 2 && rowSpan === 1 ? "@[660px]:col-span-2" : "@[660px]:col-span-1";
    return `${narrow} ${medium}`;
  };

  const responsiveRowHeightClass = () => (itemSpan().rowSpan === 1 ? "h-[144px]" : "h-[276px]");

  const sizeName = (size: CardSize) => props.labels?.sizeNames?.[size] ?? DEFAULT_SIZE_NAMES[size];
  const removeText = () => props.labels?.removeLabel?.(props.label) ?? `移出 ${props.label}`;
  const configText = () => props.labels?.configureLabel?.(props.label) ?? `配置 ${props.label}`;
  const sizeGroupText = () =>
    props.labels?.sizeGroupLabel?.(props.label) ?? `切换 ${props.label} 尺寸`;
  const sizeOptionText = (size: CardSize) =>
    props.labels?.sizeOptionLabel?.(props.label, size) ?? `${props.label} ${sizeName(size)}`;

  const performSizeChange = (size: CardSize): boolean => {
    const changeFn = props.onSizeChange ?? props.editor.setWidgetSize;
    const changed = changeFn(props.item.instanceId, size);
    if (changed) {
      props.onAnnounce?.(`${props.label} ${sizeName(size)}`);
    }
    return changed;
  };

  const cycleSize = (dir: -1 | 1): boolean => {
    const sizes = supportedSizes();
    if (sizes.length <= 1) return false;
    const currentIdx = Math.max(0, sizes.indexOf(props.item.size));
    for (let offset = 1; offset < sizes.length; offset += 1) {
      const nextIdx = (currentIdx + dir * offset + sizes.length) % sizes.length;
      const candidate = sizes[nextIdx];
      if (props.editor.canSetWidgetSize(props.item.instanceId, candidate)) {
        return performSizeChange(candidate);
      }
    }
    return false;
  };

  const performMove = (dx: number, dy: number): boolean => {
    let moved = false;
    if (props.onNudge) {
      moved = props.onNudge(props.item.instanceId, dx, dy);
    }
    if (!moved && dx === 0 && dy !== 0 && props.onReorder) {
      props.onReorder(props.item.instanceId, dy < 0 ? -1 : 1);
      moved = true;
    }
    if (moved) {
      const updated = props.editor
        .displayedItems()
        .find((x) => x.instanceId === props.item.instanceId);
      if (updated) {
        props.onAnnounce?.(`${props.label} 第 ${updated.row + 1} 行第 ${updated.col + 1} 列`);
      }
    }
    return moved;
  };

  return (
    <div
      ref={(el) => {
        cardEl = el;
      }}
      data-selected={isSelected() ? "true" : undefined}
      data-editing={props.editor.editMode() ? "true" : undefined}
      role={props.editor.editMode() ? "region" : undefined}
      tabindex={props.editor.editMode() ? 0 : undefined}
      aria-label={
        props.editor.editMode()
          ? (props.labels?.editHint?.(props.label) ??
            `${props.label}，方向键移动，Shift+左右方向键切换尺寸，Delete 移出`)
          : undefined
      }
      onFocus={() => {
        if (props.editor.editMode()) props.editor.setSelectedInstanceId(props.item.instanceId);
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (!props.editor.editMode() || e.target !== e.currentTarget) return;
        if (e.key === "Escape") {
          e.preventDefault();
          props.editor.setSelectedInstanceId(null);
          return;
        }
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          if (props.editor.selectedInstanceId() === props.item.instanceId) {
            props.editor.setSelectedInstanceId(null);
          }
          props.onRemove(props.item.instanceId);
          return;
        }
        if (e.shiftKey) {
          if (hasMultipleSizes() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
            e.preventDefault();
            const changed = cycleSize(e.key === "ArrowRight" ? 1 : -1);
            if (changed) props.editor.focusSelectedCard();
          }
          return;
        }
        if (!props.onNudge) return;
        handleDirectionalKeyStep(e, {
          shiftKey: false,
          onStep: (dx, dy) => {
            const moved = performMove(dx, dy);
            if (moved) props.editor.focusSelectedCard();
            return true;
          },
        });
      }}
      style={{
        "--st-grid-row": `${props.item.row + 1} / span ${itemSpan().rowSpan}`,
        "--st-grid-col": `${props.item.col + 1} / span ${itemSpan().colSpan}`,
      }}
      class={[
        "st-bento-cell st-focus-ring group/card relative flex min-w-0 flex-col rounded-2xl transition-opacity",
        props.editor.editMode()
          ? "min-h-0 [grid-row:var(--st-grid-row)] [grid-column:var(--st-grid-col)]"
          : [
              responsiveRowHeightClass(),
              responsiveColSpanClass(),
              "@[720px]:h-auto @[720px]:min-h-0 @[720px]:[grid-row:var(--st-grid-row)] @[720px]:[grid-column:var(--st-grid-col)]",
            ],
        props.editor.editMode() ? "hover:z-30 focus-within:z-30" : "",
        isSelected() ? "z-30" : "",
        isDraggingThis() ? "opacity-45 ring-2 ring-st-focus/40 rounded-2xl" : "",
        isPreviewMoved() && !isDraggingThis() ? "z-10" : "",
      ]}
    >
      <SurfaceCard
        padded="none"
        radius="2xl"
        class={[
          "@container/widget relative flex h-full min-h-0 flex-col overflow-hidden transition-colors",
          props.editor.editMode()
            ? isSelected()
              ? "border-solid! border-st-focus! ring-2 ring-st-focus/25"
              : "border-dashed! border-st-border-strong hover:border-st-focus/75"
            : "",
        ]}
      >
        <div
          ref={(el) => {
            widgetBodyEl = el;
          }}
          data-widget-body=""
          onClick={(e: MouseEvent) => {
            if (!props.editor.editMode()) return;
            e.stopPropagation();
            const willSelect = props.editor.selectedInstanceId() !== props.item.instanceId;
            props.editor.setSelectedInstanceId(willSelect ? props.item.instanceId : null);
            if (willSelect) {
              cardEl?.focus({ preventScroll: true });
            }
          }}
          onPointerDown={(e: PointerEvent) => props.editor.startCardMove(e, props.item)}
          class={[
            "flex min-h-0 flex-1 flex-col",
            props.editor.editMode() && !isCompactEdit()
              ? "px-4 pt-8 pb-7"
              : itemSpan().colSpan >= 2
                ? "p-4"
                : "p-3.5 @max-[238px]/widget:p-3",
            props.editor.editMode()
              ? [
                  "cursor-grab select-none active:cursor-grabbing [&>*]:pointer-events-none",
                  isSelected() ? "touch-none" : "touch-pan-y",
                ]
              : "",
          ]}
        >
          <Show
            when={!isCompactEdit()}
            fallback={
              <div class="flex h-full items-center justify-center text-center text-xs font-medium text-st-foreground">
                {props.label}
              </div>
            }
          >
            {props.renderWidget(content.item, content.size)}
          </Show>
        </div>
      </SurfaceCard>

      <Show when={props.editor.editMode()}>
        <HintTooltip
          label={removeText()}
          disabled={isInteracting()}
          onPress={(e: MouseEvent) => {
            e.stopPropagation();
            if (props.editor.selectedInstanceId() === props.item.instanceId) {
              props.editor.setSelectedInstanceId(null);
            }
            props.onRemove(props.item.instanceId);
          }}
          render={(tp) => (
            <Button
              {...tp}
              type="button"
              data-edit-remove=""
              aria-label={removeText()}
              // Prevent mousedown focus so WebKit does not focus the ancestor tabindex="0" cell and shift the canvas before click completes.
              onMouseDown={(e: MouseEvent) => {
                e.preventDefault();
                if (typeof tp.onMouseDown === "function") {
                  (tp.onMouseDown as (event: MouseEvent) => void)(e);
                }
              }}
              onPointerDown={(e: PointerEvent) => e.stopPropagation()}
              class={[
                "st-plain-button absolute! -top-1.5 -left-1.5 z-30 inline-flex! items-center! justify-center! rounded-full! border border-st-border-strong bg-st-surface-elevated! p-0! text-xs leading-none text-st-muted shadow-sm transition-[background-color,border-color,color,opacity] duration-150 ease-out hover:border-st-destructive-border! hover:bg-st-destructive-bg! hover:text-st-destructive-text!",
                isCompactEdit() ? "size-6" : "size-5.5 [@media(pointer:coarse)]:size-9",
                isInteracting()
                  ? "pointer-events-none opacity-0"
                  : "opacity-95 group-hover/card:opacity-100",
              ]}
            >
              <DefaultCloseIcon />
            </Button>
          )}
        />

        <Show when={props.hasSettings && props.renderSettings}>
          <Popover open={settingsOpen()} onOpenChange={setSettingsOpen}>
            <PopoverTrigger
              aria-label={configText()}
              onPointerDown={(e: PointerEvent) => e.stopPropagation()}
              class={[
                "st-plain-button absolute! -top-1.5 -right-1.5 z-30 inline-flex! size-5.5 cursor-pointer items-center! justify-center! rounded-full! border border-st-border-strong bg-st-surface-elevated! p-0! text-st-muted shadow-sm transition-[background-color,border-color,color,opacity] hover:border-st-focus! hover:bg-st-accent-bg! hover:text-st-accent-text! [@media(pointer:coarse)]:size-9",
                itemSpan().colSpan > 1
                  ? "@max-[720px]:right-16 [@media(pointer:coarse)]:@max-[720px]:right-22"
                  : "",
                isInteracting()
                  ? "pointer-events-none opacity-0"
                  : "opacity-95 group-hover/card:opacity-100",
              ]}
            >
              <DefaultSettingsIcon />
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="end"
              sideOffset={8}
              class="st-floating w-64 rounded-2xl p-3"
            >
              {props.renderSettings?.(props.item, () => setSettingsOpen(false))}
            </PopoverContent>
          </Popover>
        </Show>

        <Show when={hasMultipleSizes() && (!isCompactEdit() || isSelected())}>
          <div
            data-edit-size=""
            role="group"
            aria-label={sizeGroupText()}
            // Prevent mousedown focus so WebKit does not focus the ancestor tabindex="0" cell and shift the canvas before click completes.
            onMouseDown={(e: MouseEvent) => e.preventDefault()}
            onPointerDown={(e: PointerEvent) => e.stopPropagation()}
            class={[
              "absolute inline-flex items-center gap-0.5 rounded-full border border-st-border-strong bg-st-surface-elevated p-0.5 shadow-sm transition-opacity duration-150 ease-out",
              isCompactEdit()
                ? ["top-full z-40 mt-1.5", compactPillAlignClass()]
                : "-right-1.5 -bottom-1.5 z-30",
              isInteracting()
                ? "pointer-events-none opacity-0"
                : "opacity-95 group-hover/card:opacity-100",
            ]}
          >
            <For each={supportedSizes()}>
              {(preset) => {
                const isActive = () => props.item.size === preset;
                const canSwitch = () =>
                  isActive() || props.editor.canSetWidgetSize(props.item.instanceId, preset);
                return (
                  <button
                    type="button"
                    data-size-option={preset}
                    aria-pressed={isActive() ? "true" : "false"}
                    aria-label={sizeOptionText(preset)}
                    title={sizeName(preset)}
                    disabled={!canSwitch()}
                    onClick={(e: MouseEvent) => {
                      e.stopPropagation();
                      if (isActive()) return;
                      performSizeChange(preset);
                    }}
                    class={[
                      "inline-flex size-5.5 cursor-pointer items-center justify-center rounded-full border-0 p-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-st-focus disabled:cursor-not-allowed disabled:opacity-35 [@media(pointer:coarse)]:size-8",
                      isActive()
                        ? "bg-st-accent-bg text-st-accent-text"
                        : "bg-transparent text-st-muted [@media(hover:hover)]:hover:bg-st-surface-hover [@media(hover:hover)]:hover:text-st-foreground",
                    ]}
                  >
                    <SizePresetGlyph size={preset} />
                  </button>
                );
              }}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  );
}

export interface BentoGridCanvasProps<TWidgetId extends string = string> {
  editor: BentoGridEditorController<TWidgetId>;
  widgets?: Record<TWidgetId, BentoWidgetSpec<TWidgetId>>;
  originalItems?: readonly BentoGridItem<TWidgetId>[];
  /** Defaults to the editor's column count. */
  cols?: number;
  rowHeightCss?: string;
  onRemove?: (instanceId: string) => void;
  onNudge?: (instanceId: string, dx: number, dy: number) => boolean;
  onReorder?: (instanceId: string, dir: -1 | 1) => void;
  onSizeChange?: (instanceId: string, size: CardSize) => boolean;
  renderWidget: (
    item: BentoGridItem<TWidgetId>,
    size: BentoWidgetBoxSize | undefined,
  ) => JSX.Element;
  renderSettings?: (item: BentoGridItem<TWidgetId>, close: () => void) => JSX.Element;
  hasSettings?: (widgetId: TWidgetId) => boolean;
  labels?: BentoGridCanvasLabels;
  emptyFallback?: JSX.Element;
  class?: string;
}

/** The editor supplies the grid geometry, registry and actions unless explicitly overridden. */
export function BentoGridCanvas<TWidgetId extends string = string>(
  props: BentoGridCanvasProps<TWidgetId>,
) {
  const cols = () => props.cols ?? props.editor.cols;
  const widgets = () => props.widgets ?? props.editor.widgets;
  const originalItems = () => props.originalItems ?? props.editor.items();
  const originalItemsById = createMemo(() => {
    const items = originalItems();
    const map = new Map<string, BentoGridItem<TWidgetId>>();
    for (const item of items) {
      map.set(item.instanceId, item);
    }
    return map;
  });
  const announcer = createStepAnnouncer();

  return (
    <>
      <StepLiveRegion message={announcer.message()} />
      <Show
        when={props.editor.displayedItems().length > 0 || props.editor.editMode()}
        fallback={props.emptyFallback}
      >
        <div
          ref={(el) => {
            props.editor.setGridCanvasEl(el);
          }}
          onClick={(e: MouseEvent) => {
            if (props.editor.editMode() && e.target === e.currentTarget) {
              props.editor.setSelectedInstanceId(null);
            }
          }}
          style={{
            "--st-bento-cols": cols(),
            gap: `${props.editor.gapPx}px`,
            "--st-bento-row":
              props.rowHeightCss ?? "clamp(124px, calc((100dvh - 156px) / 5), 156px)",
          }}
          class={[
            "st-bento-grid relative grid",
            props.editor.editMode()
              ? "grid-cols-[repeat(var(--st-bento-cols),minmax(0,1fr))] auto-rows-[var(--st-bento-row)] @max-[640px]:pt-11 @max-[640px]:pb-10"
              : [
                  "grid-cols-1 @[720px]:grid-cols-[repeat(var(--st-bento-cols),minmax(0,1fr))] @[720px]:auto-rows-[var(--st-bento-row)]",
                  cols() > 1 && "@[460px]:grid-cols-2",
                ],
            props.class ?? "",
          ]}
        >
          <Show when={props.editor.editMode()}>
            <Repeat count={cols() * props.editor.canvasRows()}>
              {(idx) => (
                <div
                  style={{
                    "--st-grid-row": `${Math.floor(idx / cols()) + 1}`,
                    "--st-grid-col": `${(idx % cols()) + 1}`,
                  }}
                  class="pointer-events-none min-h-0 rounded-2xl border border-dashed border-st-separator/75 bg-st-surface-subtle/20 [grid-row:var(--st-grid-row)] [grid-column:var(--st-grid-col)]"
                />
              )}
            </Repeat>
          </Show>

          <For each={props.editor.orderedDisplayedItems()} keyed={(item) => item.instanceId}>
            {(item) => (
              <BentoPlacedCard
                item={item()}
                label={widgets()[item().widgetId]?.label ?? item().widgetId}
                editor={props.editor}
                originalItems={originalItems()}
                originalItemsById={originalItemsById()}
                onRemove={props.onRemove ?? props.editor.removeWidget}
                onNudge={props.onNudge ?? props.editor.nudgeWidget}
                onReorder={props.onReorder ?? props.editor.reorderWidget}
                onSizeChange={props.onSizeChange ?? props.editor.setWidgetSize}
                onAnnounce={announcer.announce}
                renderWidget={props.renderWidget}
                renderSettings={props.renderSettings}
                hasSettings={props.hasSettings?.(item().widgetId)}
                labels={props.labels}
              />
            )}
          </For>

          <Show when={props.editor.editMode() && props.editor.ghostRect()}>
            {(ghost) => {
              const span = () => getCardSizeSpan(ghost().size);
              return (
                <div
                  style={{
                    "--st-grid-row": `${ghost().row + 1} / span ${span().rowSpan}`,
                    "--st-grid-col": `${ghost().col + 1} / span ${span().colSpan}`,
                  }}
                  class={[
                    "pointer-events-none relative z-20 rounded-2xl border-2 [grid-row:var(--st-grid-row)] [grid-column:var(--st-grid-col)]",
                    ghost().valid
                      ? "border-st-focus bg-st-accent-bg/45"
                      : "border-st-destructive-border bg-st-destructive-bg/50",
                  ]}
                >
                  <span
                    class={[
                      "absolute right-2 bottom-2 rounded-md px-1.5 py-0.5 tabular-nums text-[10.5px] font-semibold shadow-xs",
                      ghost().valid
                        ? "bg-st-surface-elevated/90 text-st-accent-text"
                        : "bg-st-surface-elevated/90 text-st-destructive-text",
                    ]}
                  >
                    {formatCardSizeSpan(ghost().size)}
                  </span>
                </div>
              );
            }}
          </Show>
        </div>
      </Show>

      <Show
        when={
          props.editor.activeInteraction()?.kind === "add" && props.editor.pointerPos()
            ? {
                widgetId: props.editor.activeInteraction()!.widgetId,
                pos: props.editor.pointerPos()!,
              }
            : null
        }
      >
        {(floating) => {
          const spec = () => widgets()[floating().widgetId];
          return (
            <div
              style={{
                left: `${floating().pos.x + 12}px`,
                top: `${floating().pos.y + 12}px`,
              }}
              class="st-floating pointer-events-none fixed z-50 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium text-st-foreground ring-1 ring-st-focus/50"
            >
              <span>{spec()?.label ?? floating().widgetId}</span>
              <Show when={spec()}>
                {(s) => (
                  <span class="tabular-nums text-[10.5px] text-st-accent-text">
                    {formatCardSizeSpan(s().defaultSize)}
                  </span>
                )}
              </Show>
            </div>
          );
        }}
      </Show>
    </>
  );
}
