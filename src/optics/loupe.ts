import { bindDrag } from "@ui-sdk/core";
import { createEffect, createMemo, createSignal, onSettled, type Accessor } from "solid-js";
import { createDomSpring, type DomSpringFrame } from "./domSpring";
import type { SpringConfig } from "./spring";

export interface CreateLoupeTrackOptions {
  count: Accessor<number>;
  activeIndex: Accessor<number>;
  paddingPx: number;
  dragThresholdPx?: number;
  spring?: SpringConfig;
  onCommit: (index: number, track: HTMLElement) => void;
}

export interface LoupeTrackHandle {
  trackRef: (el: HTMLElement | undefined) => void;
  loupeRef: (el: HTMLElement | undefined) => void;
  pressed: Accessor<boolean>;
  previewIndex: Accessor<number | null>;
  shouldSuppressClick: () => boolean;
  handlers: {
    onPointerDown: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerMove: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerUp: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerCancel: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
  };

  dragging: Accessor<boolean>;
  visible: Accessor<boolean>;
  visualActiveIndex: Accessor<number>;
  onPointerDown: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
}

export function createLoupeTrack(options: CreateLoupeTrackOptions): LoupeTrackHandle {
  const dragThreshold = options.dragThresholdPx ?? 6;
  const paddingPx = options.paddingPx;

  const [trackEl, setTrackEl] = createSignal<HTMLElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const [innerWidth, setInnerWidth] = createSignal(0);
  const [pressed, setPressed] = createSignal(false);
  const [dragging, setDragging] = createSignal(false);
  const [visualIndex, setVisualIndex] = createSignal(-1);

  let loupeEl: HTMLElement | undefined;
  let lastFrame: DomSpringFrame = { x: 0, velocity: 0, scaleX: 1, scaleY: 1 };
  let lastWidth = 0;
  let lastCount = 0;
  let rtl = false;
  let suppressClick = false;
  const logicalIndex = (index: number, count: number) => (rtl ? count - 1 - index : index);
  let lastVisualIndex = -1;
  let hasPlacedInitial = false;
  let drag: { pointerId: number; stop: () => void } | undefined;
  let settleFrame = 0;

  onSettled(() => () => {
    cancelAnimationFrame(settleFrame);
  });

  function applyTransform(frame: DomSpringFrame) {
    lastFrame = frame;
    if (lastWidth > 0) {
      const slot = Math.max(0, Math.min(lastCount - 1, Math.round(frame.x / lastWidth)));
      const index = logicalIndex(slot, lastCount);
      if (lastVisualIndex !== index) {
        lastVisualIndex = index;
        setVisualIndex(index);
      }
    }
    if (!loupeEl) return;
    loupeEl.style.transform = `translate3d(${paddingPx + frame.x}px, 0, 0) scale(${frame.scaleX}, ${frame.scaleY})`;
  }

  function applyWidth(sw: number) {
    lastWidth = sw;
    if (!loupeEl || sw <= 0) return;
    loupeEl.style.width = `${sw}px`;
  }

  const spring = createDomSpring(applyTransform, options.spring);

  createEffect(
    () => trackEl(),
    (el) => {
      if (!el) return;
      const update = () => {
        rtl = getComputedStyle(el).direction === "rtl";
        const w = Math.max(0, el.getBoundingClientRect().width - paddingPx * 2);
        setInnerWidth((prev) => (Math.abs(prev - w) < 0.5 ? prev : w));
      };
      update();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
      ro?.observe(el);
      el.addEventListener("lostpointercapture", lostCapture);
      return () => {
        el.removeEventListener("lostpointercapture", lostCapture);
        ro?.disconnect();
        drag?.stop();
        drag = undefined;
      };
    },
  );

  const slotWidth = createMemo(() => {
    const count = options.count();
    const w = innerWidth();
    if (count <= 0 || w <= 0) return 0;
    return w / count;
  });

  createEffect(
    () => ({
      idx: options.activeIndex(),
      sw: slotWidth(),
      count: options.count(),
    }),
    ({ idx, sw, count }) => {
      lastCount = count;
      applyWidth(sw);
      if (sw <= 0 || drag || idx < 0) return;
      spring.setTarget(logicalIndex(idx, count) * sw, !hasPlacedInitial);
      hasPlacedInitial = true;
    },
  );

  const hasSelection = () => options.activeIndex() >= 0 || pressed();
  const visible = () => slotWidth() > 0 && hasSelection();
  const visualActiveIndex = () => {
    if (!hasSelection()) return -1;
    return visualIndex() < 0 ? options.activeIndex() : visualIndex();
  };
  function loupeRef(el: HTMLElement | undefined) {
    loupeEl = el;
    if (!el) return;
    if (lastWidth > 0) {
      el.style.width = `${lastWidth}px`;
    }
    el.style.transform = `translate3d(${paddingPx + lastFrame.x}px, 0, 0) scale(${lastFrame.scaleX}, ${lastFrame.scaleY})`;
  }

  function onPointerDown(e: PointerEvent & { currentTarget: HTMLElement }) {
    if (drag || !e.isPrimary || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const sw = slotWidth();
    const count = options.count();
    if (sw <= 0 || count <= 1) return;
    const track = e.currentTarget;
    const rect = track.getBoundingClientRect();
    const scale = rect.width / (sw * count + paddingPx * 2);
    const trackX = (e.clientX - rect.left) / scale - paddingPx;
    if (trackX < 0 || trackX >= sw * count) return;

    cancelAnimationFrame(settleFrame);
    suppressClick = false;
    const anchor = Math.floor(trackX / sw) * sw;
    const position = (clientX: number) =>
      Math.max(0, Math.min((count - 1) * sw, anchor + (clientX - e.clientX) / scale));
    function updateHighlight(clientX: number, left: number) {
      // The loupe stops at the track edge, but the pointer can keep moving.
      const localX = (clientX - rect.left) / scale - paddingPx - left;
      const fraction = Math.max(0, Math.min(1, localX / sw));
      loupeEl?.style.setProperty("--lg-grab-x", `${fraction * 100}%`);
    }
    updateHighlight(e.clientX, anchor);
    setPressed(true);
    spring.setTarget(anchor, options.activeIndex() < 0);

    let lastX = anchor;
    let lastTime = e.timeStamp;
    let axis: "x" | "y" | undefined;

    const stop = bindDrag(track, e, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onStart: (move) => {
        axis = Math.abs(move.clientY - e.clientY) > Math.abs(move.clientX - e.clientX) ? "y" : "x";
        if (axis === "y") {
          setPressed(false);
          settle();
          return;
        }
        setDragging(true);
        spring.setDragging(true);
      },
      onMove: ({ x, event }) => {
        if (axis !== "x") return;
        const nextX = position(x);
        updateHighlight(x, nextX);
        const velocity = ((nextX - lastX) * 1000) / Math.max(4, event.timeStamp - lastTime);
        lastX = nextX;
        lastTime = event.timeStamp;
        spring.jumpTo(nextX, velocity);
      },
      onEnd: (up, canceled) => {
        release();
        if (canceled || axis === "y" || count !== options.count() || sw !== slotWidth()) {
          settle();
          return;
        }
        if (axis === "x") {
          // Release can cross a boundary after the last delivered move.
          const x = position(up.clientX);
          const slot = Math.round(x / sw);
          const index = logicalIndex(slot, count);
          suppressClick = true;
          spring.jumpTo(x);
          spring.setTarget(slot * sw);
          if (index !== options.activeIndex()) options.onCommit(index, track);
        }
        // Taps use the native link or SDK click. Reconcile rejected changes after it runs.
        settleFrame = requestAnimationFrame(() => {
          suppressClick = false;
          settle();
        });
      },
    });
    drag = { pointerId: e.pointerId, stop };
  }

  function settle() {
    const current = options.activeIndex();
    if (current >= 0) spring.setTarget(logicalIndex(current, options.count()) * slotWidth());
  }

  function release() {
    drag = undefined;
    setPressed(false);
    setDragging(false);
    spring.setDragging(false);
  }

  function lostCapture(event: PointerEvent) {
    // Touch capture moves from the tapped child to the track when dragging starts.
    if (event.target !== event.currentTarget || event.pointerId !== drag?.pointerId) return;
    drag.stop();
    release();
    settle();
  }

  return {
    trackRef: setTrackEl,
    loupeRef,
    pressed,
    dragging,
    visible,
    visualActiveIndex,
    onPointerDown,
    previewIndex: () => (dragging() ? visualActiveIndex() : null),
    shouldSuppressClick: () => suppressClick,
    // Existing consumers may still spread handlers. bindDrag owns move and release.
    handlers: {
      onPointerDown,
      onPointerMove: () => {},
      onPointerUp: () => {},
      onPointerCancel: () => {},
    },
  };
}
