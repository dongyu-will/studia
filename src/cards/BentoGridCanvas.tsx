import type { JSX } from "@solidjs/web";
import { For, Repeat, Show, createMemo, createProjection, createSignal, onSettled } from "solid-js";
import { Button } from "../components/Button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../components/Popover/Popover";
import { SurfaceCard } from "../components/Shell/SurfaceCard";
import {
  createStepAnnouncer,
  handleDirectionalKeyStep,
  StepLiveRegion,
  StepPairControl,
} from "../components/StepControls";
import { HintTooltip } from "../components/Tooltip/Tooltip";
import type { BentoGridItem, BentoWidgetSpec } from "./bentoGridMath";
import type { BentoGridEditorController } from "./createBentoGridEditor";

export interface BentoWidgetBoxSize {
  w: number;
  h: number;
}

export interface BentoGridCanvasLabels {
  editHint?: (label: string) => string;
  removeLabel?: (label: string) => string;
  configureLabel?: (label: string) => string;
  moveLeftLabel?: (label: string) => string;
  moveRightLabel?: (label: string) => string;
  moveUpLabel?: (label: string) => string;
  moveDownLabel?: (label: string) => string;
  decreaseWidthLabel?: (label: string) => string;
  increaseWidthLabel?: (label: string) => string;
  decreaseHeightLabel?: (label: string) => string;
  increaseHeightLabel?: (label: string) => string;
  resizeTooltip?: string;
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

export interface BentoPlacedCardProps<TWidgetId extends string = string> {
  item: BentoGridItem<TWidgetId>;
  label: string;
  editor: BentoGridEditorController<TWidgetId>;
  originalItems: readonly BentoGridItem<TWidgetId>[];
  originalItemsById?: ReadonlyMap<string, BentoGridItem<TWidgetId>>;
  onRemove: (instanceId: string) => void;
  onNudge?: (instanceId: string, dx: number, dy: number) => boolean;
  onReorder?: (instanceId: string, dir: -1 | 1) => void;
  onResize?: (instanceId: string, dw: number, dh: number) => boolean;
  onAnnounce?: (message: string) => void;
  renderWidget: (
    item: BentoGridItem<TWidgetId>,
    size: BentoWidgetBoxSize | undefined,
  ) => JSX.Element;
  renderSettings?: (item: BentoGridItem<TWidgetId>, close: () => void) => JSX.Element;
  hasSettings?: boolean;
  labels?: BentoGridCanvasLabels;
}

/** Single placed widget card inside `BentoGridCanvas` with drag, resize, settings popover, and keyboard controls. */
export function BentoPlacedCard<TWidgetId extends string = string>(
  props: BentoPlacedCardProps<TWidgetId>,
) {
  let cardEl: HTMLDivElement | undefined;
  let widgetBodyEl: HTMLDivElement | undefined;
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [boxSize, setBoxSize] = createSignal<BentoWidgetBoxSize | undefined>(undefined);
  // Keep the renderer mounted when a save replaces the item or a resize changes its dimensions.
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

  const isSelected = () =>
    props.editor.editMode() && props.editor.selectedInstanceId() === props.item.instanceId;
  const isInteracting = () => Boolean(props.editor.activeInteraction());
  const isDraggingThis = () =>
    props.editor.activeInteraction()?.instanceId === props.item.instanceId;

  const orderIdx = createMemo(
    () => props.editor.orderedIndexById().get(props.item.instanceId) ?? -1,
  );
  const isFirstInOrder = () => orderIdx() <= 0;
  const isLastInOrder = () => {
    const idx = orderIdx();
    return idx < 0 || idx >= props.editor.orderedDisplayedItems().length - 1;
  };

  const isPreviewMoved = () => {
    if (props.editor.previewItems() === null) return false;
    const orig = props.originalItemsById
      ? props.originalItemsById.get(props.item.instanceId)
      : props.originalItems.find((i) => i.instanceId === props.item.instanceId);
    return (
      !orig ||
      orig.col !== props.item.col ||
      orig.row !== props.item.row ||
      orig.colSpan !== props.item.colSpan ||
      orig.rowSpan !== props.item.rowSpan
    );
  };

  const responsiveColSpanClass = () => {
    const narrow = props.item.colSpan >= 2 ? "@[460px]:col-span-2" : "@[460px]:col-span-1";
    const medium =
      props.item.colSpan >= 3 || (props.item.colSpan === 2 && props.item.rowSpan === 1)
        ? "@[660px]:col-span-2"
        : "@[660px]:col-span-1";
    return `${narrow} ${medium}`;
  };

  const responsiveRowHeightClass = () => {
    if (props.item.rowSpan === 1) return "h-[144px]";
    if (props.item.rowSpan === 2) return "h-[276px]";
    if (props.item.rowSpan === 3) return "h-[396px]";
    return "h-[516px]";
  };

  const removeText = () => props.labels?.removeLabel?.(props.label) ?? `移出 ${props.label}`;
  const configText = () => props.labels?.configureLabel?.(props.label) ?? `配置 ${props.label}`;
  const moveLeftText = () => props.labels?.moveLeftLabel?.(props.label) ?? `左移 ${props.label}`;
  const moveRightText = () => props.labels?.moveRightLabel?.(props.label) ?? `右移 ${props.label}`;
  const moveUpText = () => props.labels?.moveUpLabel?.(props.label) ?? `上移 ${props.label}`;
  const moveDownText = () => props.labels?.moveDownLabel?.(props.label) ?? `下移 ${props.label}`;
  const decreaseWidthText = () =>
    props.labels?.decreaseWidthLabel?.(props.label) ?? `减小 ${props.label} 宽度`;
  const increaseWidthText = () =>
    props.labels?.increaseWidthLabel?.(props.label) ?? `增加 ${props.label} 宽度`;
  const decreaseHeightText = () =>
    props.labels?.decreaseHeightLabel?.(props.label) ?? `减小 ${props.label} 高度`;
  const increaseHeightText = () =>
    props.labels?.increaseHeightLabel?.(props.label) ?? `增加 ${props.label} 高度`;

  const canShrinkWidth = () => props.editor.canResizeWidget(props.item.instanceId, -1, 0);
  const canGrowWidth = () => props.editor.canResizeWidget(props.item.instanceId, 1, 0);
  const canShrinkHeight = () => props.editor.canResizeWidget(props.item.instanceId, 0, -1);
  const canGrowHeight = () => props.editor.canResizeWidget(props.item.instanceId, 0, 1);

  const performResize = (dw: number, dh: number): boolean => {
    const resizeFn = props.onResize ?? props.editor.resizeWidget;
    const resized = resizeFn(props.item.instanceId, dw, dh);
    if (resized) {
      const updated = props.editor
        .displayedItems()
        .find((x) => x.instanceId === props.item.instanceId);
      const w = updated?.colSpan ?? props.item.colSpan + dw;
      const h = updated?.rowSpan ?? props.item.rowSpan + dh;
      props.onAnnounce?.(`${props.label} ${w}×${h}`);
    }
    return resized;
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
      role={props.editor.editMode() ? "region" : undefined}
      tabindex={props.editor.editMode() ? 0 : undefined}
      aria-label={
        props.editor.editMode()
          ? (props.labels?.editHint?.(props.label) ??
            `${props.label}，方向键移动，Shift+方向键调整大小，Delete 移出`)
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
        if (
          handleDirectionalKeyStep(e, {
            shiftKey: true,
            onStep: (dx, dy) => {
              const resized = performResize(dx, dy);
              if (resized) props.editor.focusSelectedCard();
              return true;
            },
          })
        ) {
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
        "--st-grid-row": `${props.item.row + 1} / span ${props.item.rowSpan}`,
        "--st-grid-col": `${props.item.col + 1} / span ${props.item.colSpan}`,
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
            props.item.colSpan >= 2 ? "p-4" : "p-3.5 @max-[238px]/widget:p-3",
            props.editor.editMode()
              ? [
                  "cursor-grab select-none active:cursor-grabbing [&>*]:pointer-events-none",
                  isSelected() ? "touch-none" : "touch-pan-y",
                ]
              : "",
          ]}
        >
          <Show
            when={!props.editor.editMode() || (boxSize()?.w ?? Infinity) >= 150}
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
              onPointerDown={(e: PointerEvent) => e.stopPropagation()}
              class={[
                "st-plain-button absolute! -top-1.5 -left-1.5 z-30 inline-flex! size-5.5 items-center! justify-center! rounded-full! border border-st-border-strong bg-st-surface-elevated! p-0! text-xs leading-none text-st-muted shadow-sm transition-[background-color,border-color,color,opacity] duration-150 ease-out hover:border-st-destructive-border! hover:bg-st-destructive-bg! hover:text-st-destructive-text! [@media(pointer:coarse)]:size-9",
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
                props.item.colSpan > 1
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

        <Show when={props.onNudge || props.onReorder}>
          <div
            data-edit-move=""
            onPointerDown={(e: PointerEvent) => e.stopPropagation()}
            class={[
              "absolute -top-2 z-30 flex items-center gap-1",
              props.hasSettings && props.renderSettings ? "right-7" : "right-1.5",
              isInteracting() ? "pointer-events-none opacity-0" : "opacity-100",
            ]}
          >
            <Show when={props.onNudge}>
              <StepPairControl
                ariaLabel={`${props.label} 水平移动`}
                iconStyle="horizontal-arrows"
                decreaseLabel={moveLeftText()}
                increaseLabel={moveRightText()}
                decreaseDisabled={props.item.col <= 0}
                increaseDisabled={props.item.col + props.item.colSpan >= props.editor.cols}
                onDecrease={() => {
                  performMove(-1, 0);
                }}
                onIncrease={() => {
                  performMove(1, 0);
                }}
              />
            </Show>
            <StepPairControl
              ariaLabel={`${props.label} 垂直移动`}
              iconStyle="vertical-arrows"
              decreaseLabel={moveUpText()}
              increaseLabel={moveDownText()}
              decreaseDisabled={
                !props.onNudge ? isFirstInOrder() : props.item.row <= 0 && isFirstInOrder()
              }
              increaseDisabled={!props.onNudge && isLastInOrder()}
              onDecrease={() => {
                performMove(0, -1);
              }}
              onIncrease={() => {
                performMove(0, 1);
              }}
            />
          </div>
        </Show>

        <div
          data-edit-resize=""
          onPointerDown={(e: PointerEvent) => {
            if (e.target instanceof Element && e.target.closest("button")) return;
            props.editor.startCardResize(e, props.item);
          }}
          class={[
            "absolute -right-1.5 -bottom-1.5 z-30 flex items-center gap-1 transition-opacity duration-150 ease-out",
            isInteracting()
              ? "pointer-events-none opacity-0"
              : "opacity-95 group-hover/card:opacity-100",
          ]}
        >
          <StepPairControl
            ariaLabel={`${props.label} 调整宽度`}
            iconStyle="plus-minus"
            decreaseLabel={decreaseWidthText()}
            increaseLabel={increaseWidthText()}
            decreaseDisabled={!canShrinkWidth()}
            increaseDisabled={!canGrowWidth()}
            onDecrease={() => {
              performResize(-1, 0);
            }}
            onIncrease={() => {
              performResize(1, 0);
            }}
          />
          <StepPairControl
            ariaLabel={`${props.label} 调整高度`}
            iconStyle="vertical-arrows"
            decreaseLabel={decreaseHeightText()}
            increaseLabel={increaseHeightText()}
            decreaseDisabled={!canShrinkHeight()}
            increaseDisabled={!canGrowHeight()}
            onDecrease={() => {
              performResize(0, -1);
            }}
            onIncrease={() => {
              performResize(0, 1);
            }}
          />
          <span
            aria-hidden="true"
            title={props.labels?.resizeTooltip ?? "拖动调整卡片宽高"}
            lang={props.labels?.resizeTooltip === undefined ? "zh-CN" : undefined}
            class="flex size-6 touch-none cursor-nwse-resize items-center justify-center rounded-full border border-st-border-strong bg-st-surface-elevated text-st-muted shadow-sm [@media(pointer:coarse)]:size-9"
          >
            <svg
              viewBox="0 0 10 10"
              fill="none"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              class="size-2.5 [@media(pointer:coarse)]:size-3"
              aria-hidden="true"
            >
              <path d="M8.5 3.5L3.5 8.5M8.5 7L7 8.5" />
            </svg>
          </span>
        </div>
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
  onResize?: (instanceId: string, dw: number, dh: number) => boolean;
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
              ? "grid-cols-[repeat(var(--st-bento-cols),minmax(0,1fr))] auto-rows-[var(--st-bento-row)]"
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
                onResize={props.onResize ?? props.editor.resizeWidget}
                onAnnounce={announcer.announce}
                renderWidget={props.renderWidget}
                renderSettings={props.renderSettings}
                hasSettings={props.hasSettings?.(item().widgetId)}
                labels={props.labels}
              />
            )}
          </For>

          <Show when={props.editor.editMode() && props.editor.ghostRect()}>
            {(ghost) => (
              <div
                style={{
                  "--st-grid-row": `${ghost().row + 1} / span ${ghost().rowSpan}`,
                  "--st-grid-col": `${ghost().col + 1} / span ${ghost().colSpan}`,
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
                  {ghost().colSpan}×{ghost().rowSpan}
                </span>
              </div>
            )}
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
        {(floating) => (
          <div
            style={{
              left: `${floating().pos.x + 12}px`,
              top: `${floating().pos.y + 12}px`,
            }}
            class="st-floating pointer-events-none fixed z-50 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium text-st-foreground ring-1 ring-st-focus/50"
          >
            <span>{widgets()[floating().widgetId]?.label ?? floating().widgetId}</span>
            <span class="tabular-nums text-[10.5px] text-st-accent-text">
              {widgets()[floating().widgetId]?.defaultW}×{widgets()[floating().widgetId]?.defaultH}
            </span>
          </div>
        )}
      </Show>
    </>
  );
}
