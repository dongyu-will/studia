import type { JSX } from "@solidjs/web";
import {
  createViewport,
  css,
  definePrimitive,
  live,
  type CanvasRect,
  type TypesOf,
  type Viewport,
  type ViewportReason,
} from "@ui-sdk/core";
import { usePart, usePrimitive, type PartProps } from "@ui-sdk/solid/primitive";
import { createEffect, createSignal, merge, omit, onSettled, Show } from "solid-js";
import {
  createStepAnnouncer,
  handleDirectionalKeyStep,
  StepDirectionalPad,
  StepLiveRegion,
} from "../StepControls";

export type { CanvasRect, Viewport, ViewportReason };

export interface ReadableFitOptions {
  fullBounds: CanvasRect;
  focusBounds?: CanvasRect | null;
  fallbackAnchorRect?: CanvasRect | null;
  padding?: number;
  focusPadding?: number;
  minReadableZoom?: number;
  maxZoom?: number;
  focusMaxZoom?: number;
  fallbackZoom?: number;
}

export type ReadableFitPlan =
  | { kind: "fit"; bounds: CanvasRect; padding: number; maxZoom: number }
  | { kind: "center"; bounds: CanvasRect; zoom: number };

export function computeRectsBounds(rects: readonly CanvasRect[]): CanvasRect | null {
  if (rects.length === 0) return null;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const rect of rects) {
    if (rect.left < left) left = rect.left;
    if (rect.top < top) top = rect.top;
    if (rect.right > right) right = rect.right;
    if (rect.bottom > bottom) bottom = rect.bottom;
  }
  return { left, top, right, bottom };
}

export function resolveReadableFitPlan(
  params: ReadableFitOptions & { viewportWidth: number; viewportHeight: number },
): ReadableFitPlan {
  const padding = params.padding ?? 28;
  const focusPadding = params.focusPadding ?? 36;
  const minReadableZoom = params.minReadableZoom ?? 0.85;
  const maxZoom = params.maxZoom ?? 1.35;
  const focusMaxZoom = params.focusMaxZoom ?? 1.25;
  const fallbackZoom = params.fallbackZoom ?? 0.95;

  const vw = params.viewportWidth;
  const vh = params.viewportHeight;
  const fullW = Math.max(1, params.fullBounds.right - params.fullBounds.left);
  const fullH = Math.max(1, params.fullBounds.bottom - params.fullBounds.top);
  const estZoom =
    vw > 0 && vh > 0 ? Math.min((vw - 2 * padding) / fullW, (vh - 2 * padding) / fullH) : 1;

  if (estZoom >= minReadableZoom || (!params.focusBounds && !params.fallbackAnchorRect)) {
    return { kind: "fit", bounds: params.fullBounds, padding, maxZoom };
  }

  if (params.focusBounds) {
    const focusW = Math.max(1, params.focusBounds.right - params.focusBounds.left);
    const focusH = Math.max(1, params.focusBounds.bottom - params.focusBounds.top);
    const localEstZoom =
      vw > 0 && vh > 0
        ? Math.min((vw - 2 * focusPadding) / focusW, (vh - 2 * focusPadding) / focusH)
        : 0;

    if (localEstZoom >= minReadableZoom) {
      return {
        kind: "fit",
        bounds: params.focusBounds,
        padding: focusPadding,
        maxZoom: focusMaxZoom,
      };
    }
  }

  return {
    kind: "center",
    bounds: params.fallbackAnchorRect ?? params.focusBounds!,
    zoom: fallbackZoom,
  };
}

export interface GraphCanvasOptions {
  minZoom?: number;
  maxZoom?: number;
  onViewportChange?: (
    viewport: Viewport,
    details: { reason: ViewportReason; event?: Event },
  ) => void;
  onBlankClick?: () => void;
  onDraggingChange?: (dragging: boolean) => void;
  onResize?: (size: { width: number; height: number }) => void;
  interactiveSelector?: string;
  formatZoomMessage?: (zoom: number) => string;
  onStepAnnounce?: (message: string) => void;
}

export interface GraphCanvasState {
  viewport: Viewport;
}

const DEFAULT_INTERACTIVE_SELECTOR = "[data-graph-node], button, a, [data-viewport-control]";
const EDITABLE_TARGET_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""]';
const defaultZoomMessage = (zoom: number) => `Zoom ${Math.round(zoom * 100)}%`;

function invokeHandler<E extends Event>(
  handler: JSX.EventHandlerUnion<HTMLDivElement, E> | undefined,
  event: E & { currentTarget: HTMLDivElement; target: Element },
) {
  if (!handler) return;
  if (typeof handler === "function") {
    handler(event);
    return;
  }
  handler[0](handler[1], event);
}

const graphCanvasPrimitive = definePrimitive({
  name: "graph-canvas",
  options: {
    minZoom: "number",
    maxZoom: "number",
    onViewportChange: "callback",
    onBlankClick: "callback",
    onDraggingChange: "callback",
    onResize: "callback",
    interactiveSelector: "string",
    formatZoomMessage: "callback",
    onStepAnnounce: "callback",
  },
  state: (_options: GraphCanvasOptions): GraphCanvasState => ({
    viewport: { x: 0, y: 0, zoom: 1 },
  }),
  live: ["viewport"],
  api: (context) => {
    const viewport = createViewport(context, {
      key: "viewport",
      surface: () => context.element("root"),
      minZoom: () => context.options().minZoom ?? 0.45,
      maxZoom: () => context.options().maxZoom ?? 1.6,
      set: (next, details) => {
        context.store.set({ viewport: next });
        context.options().onViewportChange?.(next, details);
        return true;
      },
      message: (zoom) => {
        const format = context.options().formatZoomMessage;
        return format ? format(zoom) : defaultZoomMessage(zoom);
      },
    });

    function centerOnRect(rect: CanvasRect) {
      const surface = context.element("root");
      if (!surface) return;
      const w = surface.clientWidth;
      const h = surface.clientHeight;
      if (w === 0 || h === 0) return;
      const current = viewport.get();
      const cx = (rect.left + rect.right) / 2;
      const cy = (rect.top + rect.bottom) / 2;
      viewport.setViewport(
        {
          x: w / 2 - cx * current.zoom,
          y: h / 2 - cy * current.zoom,
          zoom: current.zoom,
        },
        { reason: "imperative" },
      );
    }

    const interactiveSelector = () =>
      context.options().interactiveSelector ?? DEFAULT_INTERACTIVE_SELECTOR;

    const announceStep = (message: string) => {
      context.options().onStepAnnounce?.(message);
    };

    function fitReadable(options: ReadableFitOptions) {
      const surface = context.element("root");
      const plan = resolveReadableFitPlan({
        ...options,
        viewportWidth: surface?.clientWidth ?? 0,
        viewportHeight: surface?.clientHeight ?? 0,
      });
      if (plan.kind === "fit") {
        viewport.fit(
          plan.bounds,
          { padding: plan.padding, maxZoom: plan.maxZoom },
          { reason: "imperative" },
        );
        return;
      }
      viewport.zoomTo(plan.zoom, undefined, { reason: "imperative" });
      centerOnRect(plan.bounds);
    }

    return {
      viewport,
      centerOnRect,
      fitReadable,
      interactiveSelector,
      announceStep,
    };
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({
        tabindex: "0",
        role: "region",
        "aria-label": "Graph canvas",
        style: css({
          position: "relative",
          overflow: "clip",
          "touch-action": "none",
        }),
      }),
      on: {
        wheel: (event, { api }) => api.viewport.wheel(event),
        pointerdown: (event, { api }) => {
          const target = event.target as HTMLElement | null;
          const selector = api.interactiveSelector();
          if (selector && target?.closest(selector)) {
            return;
          }
          api.viewport.pointerdown(event);
        },
        keydown: (event, { api, el }) => {
          const target = event.target as HTMLElement | null;
          if (target && target !== el) {
            const selector = api.interactiveSelector();
            if (
              (selector && target.closest(selector)) ||
              target.closest(EDITABLE_TARGET_SELECTOR)
            ) {
              return;
            }
          }
          const handled = handleDirectionalKeyStep(event, {
            onStep: (dx, dy, ev) => {
              const step = ev.shiftKey ? 120 : 48;
              api.viewport.panBy(-dx * step, -dy * step, { reason: "imperative", event: ev });
              const dir = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
              api.announceStep(`Panned ${dir}`);
              return true;
            },
          });
          if (handled) return;
          api.viewport.keydown(event);
        },
      },
    }),
    pane: slot({
      attrs: () => ({
        style: css({
          position: "absolute",
          inset: "0",
          overflow: "scroll",
          "scrollbar-width": "none",
          "touch-action": "none",
          "pointer-events": "none",
        }),
      }),
      bind: (el, { api }) => api.viewport.bindFindable(el),
    }),
    world: slot({
      attrs: () => ({
        style: css({
          position: "absolute",
          left: "0",
          top: "0",
          "pointer-events": "auto",
        }),
      }),
      live: live((state, { api }) => ({
        style: api.viewport.style(state),
      })),
    }),
  }),
});

export type GraphCanvasApi = TypesOf<typeof graphCanvasPrimitive>["api"];

function bindWindowPointerRelease(onRelease: () => void): () => void {
  const handle = () => onRelease();
  window.addEventListener("pointerup", handle, { once: true });
  window.addEventListener("pointercancel", handle, { once: true });
  return () => {
    window.removeEventListener("pointerup", handle);
    window.removeEventListener("pointercancel", handle);
  };
}

export function GraphCanvas(
  props: GraphCanvasOptions &
    Omit<PartProps<"div", GraphCanvasState>, "children"> & {
      children: JSX.Element;
      overlay?: JSX.Element;
      worldClass?: string;
      showViewportControls?: boolean;
      showZoomControls?: boolean;
      showResetControl?: boolean;
      viewportControlsLabel?: string;
      onApiReady?: (api: GraphCanvasApi) => void;
    },
) {
  const announcer = createStepAnnouncer();
  const handle = usePrimitive(graphCanvasPrimitive, () => ({
    minZoom: props.minZoom,
    maxZoom: props.maxZoom,
    onViewportChange: props.onViewportChange,
    onBlankClick: props.onBlankClick,
    onDraggingChange: props.onDraggingChange,
    interactiveSelector: props.interactiveSelector,
    formatZoomMessage: props.formatZoomMessage,
    onStepAnnounce: (msg: string) => {
      announcer.announce(msg);
      props.onStepAnnounce?.(msg);
    },
  }));

  createEffect(
    () => handle.api,
    (api) => {
      props.onApiReady?.(api);
    },
  );

  const rest = omit(
    props,
    "minZoom",
    "maxZoom",
    "onViewportChange",
    "onBlankClick",
    "onDraggingChange",
    "onResize",
    "interactiveSelector",
    "formatZoomMessage",
    "onStepAnnounce",
    "children",
    "overlay",
    "worldClass",
    "showViewportControls",
    "showZoomControls",
    "showResetControl",
    "viewportControlsLabel",
    "onApiReady",
    "onPointerDown",
    "onPointerMove",
    "onPointerUp",
    "onPointerCancel",
    "onClick",
    "ref",
  );

  let downPoint: { x: number; y: number } | null = null;
  let moved = false;
  let stopDragRelease: (() => void) | null = null;
  const [dragging, setDragging] = createSignal(false);
  const [rootEl, setRootEl] = createSignal<HTMLDivElement | undefined>(undefined);

  createEffect(dragging, (next) => {
    props.onDraggingChange?.(next);
  });

  createEffect(
    () => ({ el: rootEl(), hasHandler: Boolean(props.onResize) }),
    ({ el, hasHandler }) => {
      if (!el || !hasHandler || typeof ResizeObserver === "undefined") return;
      let lastWidth = -1;
      let lastHeight = -1;
      const observer = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect) return;
        const width = Math.round(rect.width);
        const height = Math.round(rect.height);
        if (Math.abs(width - lastWidth) < 2 && Math.abs(height - lastHeight) < 2) return;
        lastWidth = width;
        lastHeight = height;
        props.onResize?.({ width, height });
      });
      observer.observe(el);
      return () => observer.disconnect();
    },
  );

  onSettled(() => () => {
    stopDragRelease?.();
    stopDragRelease = null;
  });

  const isInteractiveTarget = (target: EventTarget | null) => {
    const selector = props.interactiveSelector ?? DEFAULT_INTERACTIVE_SELECTOR;
    return selector ? Boolean((target as HTMLElement | null)?.closest(selector)) : false;
  };

  const rootProps = merge(rest, {
    ref: (el: HTMLDivElement) => {
      setRootEl(el);
      if (typeof props.ref === "function") {
        props.ref(el);
      }
    },
    onPointerDown: (e: PointerEvent & { currentTarget: HTMLDivElement; target: Element }) => {
      invokeHandler(props.onPointerDown, e);
      if (e.defaultPrevented) return;
      if (!isInteractiveTarget(e.target)) {
        downPoint = { x: e.clientX, y: e.clientY };
        moved = false;
        if (e.pointerType !== "touch" && e.button === 0) {
          setDragging(true);
          stopDragRelease?.();
          stopDragRelease = bindWindowPointerRelease(() => {
            stopDragRelease = null;
            setDragging(false);
            downPoint = null;
          });
        }
      }
    },
    onPointerMove: (e: PointerEvent & { currentTarget: HTMLDivElement; target: Element }) => {
      invokeHandler(props.onPointerMove, e);
      if (e.defaultPrevented) return;
      if (downPoint && Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y) > 5) {
        moved = true;
      }
    },
    onPointerUp: (e: PointerEvent & { currentTarget: HTMLDivElement; target: Element }) => {
      invokeHandler(props.onPointerUp, e);
      stopDragRelease?.();
      stopDragRelease = null;
      setDragging(false);
      downPoint = null;
    },
    onPointerCancel: (e: PointerEvent & { currentTarget: HTMLDivElement; target: Element }) => {
      invokeHandler(props.onPointerCancel, e);
      stopDragRelease?.();
      stopDragRelease = null;
      setDragging(false);
      downPoint = null;
      moved = false;
    },
    onClick: (e: MouseEvent & { currentTarget: HTMLDivElement; target: Element }) => {
      invokeHandler(props.onClick, e);
      if (e.defaultPrevented || isInteractiveTarget(e.target)) {
        moved = false;
        return;
      }
      if (!moved) {
        props.onBlankClick?.();
      }
      moved = false;
    },
    get children() {
      return (
        <>
          {usePart(
            handle,
            "pane",
            undefined,
            {
              get children() {
                return usePart(
                  handle,
                  "world",
                  undefined,
                  {
                    get class() {
                      return props.worldClass;
                    },
                    get children() {
                      return props.children;
                    },
                  },
                  "div",
                );
              },
            },
            "div",
          )}
          {props.overlay}
          <Show when={props.showViewportControls !== false}>
            <StepDirectionalPad
              data-viewport-control=""
              ariaLabel={props.viewportControlsLabel ?? "Canvas viewport controls"}
              upLabel="Pan up"
              downLabel="Pan down"
              leftLabel="Pan left"
              rightLabel="Pan right"
              resetLabel={props.showResetControl !== false ? "Reset view" : undefined}
              zoomInLabel={props.showZoomControls !== false ? "Zoom in" : undefined}
              zoomOutLabel={props.showZoomControls !== false ? "Zoom out" : undefined}
              onStep={(dx, dy, event) => {
                const step = event.shiftKey ? 120 : 48;
                handle.api.viewport.panBy(-dx * step, -dy * step, {
                  reason: "imperative",
                  event,
                });
                const dir = dx < 0 ? "left" : dx > 0 ? "right" : dy < 0 ? "up" : "down";
                announcer.announce(`Panned ${dir}`);
              }}
              onReset={
                props.showResetControl !== false
                  ? (event) => {
                      handle.api.viewport.setViewport(
                        { x: 0, y: 0, zoom: 1 },
                        { reason: "imperative", event },
                      );
                      announcer.announce("View reset");
                    }
                  : undefined
              }
              onZoomIn={
                props.showZoomControls !== false
                  ? (event) => {
                      handle.api.viewport.zoomBy(1.2, undefined, { reason: "imperative", event });
                      const zoom = handle.api.viewport.get().zoom;
                      announcer.announce(
                        props.formatZoomMessage
                          ? props.formatZoomMessage(zoom)
                          : defaultZoomMessage(zoom),
                      );
                    }
                  : undefined
              }
              onZoomOut={
                props.showZoomControls !== false
                  ? (event) => {
                      handle.api.viewport.zoomBy(1 / 1.2, undefined, {
                        reason: "imperative",
                        event,
                      });
                      const zoom = handle.api.viewport.get().zoom;
                      announcer.announce(
                        props.formatZoomMessage
                          ? props.formatZoomMessage(zoom)
                          : defaultZoomMessage(zoom),
                      );
                    }
                  : undefined
              }
              class="absolute bottom-2.5 left-2.5 z-10"
            />
          </Show>
          <StepLiveRegion message={announcer.message()} />
        </>
      );
    },
  }) as PartProps<"div", GraphCanvasState>;

  return usePart(handle, "root", undefined, rootProps, "div");
}
