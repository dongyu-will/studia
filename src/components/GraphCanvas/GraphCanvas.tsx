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
import { createEffect, createSignal, merge, omit, onSettled } from "solid-js";

export type { CanvasRect, Viewport, ViewportReason };

export interface GraphCanvasOptions {
  minZoom?: number;
  maxZoom?: number;
  onViewportChange?: (
    viewport: Viewport,
    details: { reason: ViewportReason; event?: Event },
  ) => void;
  onBlankClick?: () => void;
  onDraggingChange?: (dragging: boolean) => void;
  interactiveSelector?: string;
  formatZoomMessage?: (zoom: number) => string;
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
    interactiveSelector: "string",
    formatZoomMessage: "callback",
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

    return {
      viewport,
      centerOnRect,
      interactiveSelector,
    };
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({
        tabindex: "0",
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
      onApiReady?: (api: GraphCanvasApi) => void;
    },
) {
  const handle = usePrimitive(graphCanvasPrimitive, () => ({
    minZoom: props.minZoom,
    maxZoom: props.maxZoom,
    onViewportChange: props.onViewportChange,
    onBlankClick: props.onBlankClick,
    onDraggingChange: props.onDraggingChange,
    interactiveSelector: props.interactiveSelector,
    formatZoomMessage: props.formatZoomMessage,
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
    "interactiveSelector",
    "formatZoomMessage",
    "children",
    "overlay",
    "worldClass",
    "onApiReady",
    "onPointerDown",
    "onPointerMove",
    "onPointerUp",
    "onPointerCancel",
    "onClick",
  );

  let downPoint: { x: number; y: number } | null = null;
  let moved = false;
  let stopDragRelease: (() => void) | null = null;
  const [dragging, setDragging] = createSignal(false);

  createEffect(dragging, (next) => {
    props.onDraggingChange?.(next);
  });

  onSettled(() => () => {
    stopDragRelease?.();
    stopDragRelease = null;
  });

  const isInteractiveTarget = (target: EventTarget | null) => {
    const selector = props.interactiveSelector ?? DEFAULT_INTERACTIVE_SELECTOR;
    return selector ? Boolean((target as HTMLElement | null)?.closest(selector)) : false;
  };

  const rootProps = merge(rest, {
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
        </>
      );
    },
  }) as PartProps<"div", GraphCanvasState>;

  return usePart(handle, "root", undefined, rootProps, "div");
}
