import { createEffect, createMemo, createSignal, type Accessor } from "solid-js";
import { createDomSpring, type DomSpringFrame, type SpringConfig } from "./spring";

export interface CreateLoupeTrackOptions {
  count: Accessor<number>;
  activeIndex: Accessor<number>;
  paddingPx: number;
  dragThresholdPx?: number;
  spring?: SpringConfig;
  onCommit: (index: number) => void;
}

export interface LoupeTrackHandle {
  trackRef: (el: HTMLElement | undefined) => void;
  loupeRef: (el: HTMLDivElement | undefined) => void;
  dragging: Accessor<boolean>;
  previewIndex: Accessor<number | null>;
  visible: Accessor<boolean>;
  visualActiveIndex: Accessor<number>;
  shouldSuppressClick: () => boolean;
  handlers: {
    onPointerDown: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerMove: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerUp: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
    onPointerCancel: (e: PointerEvent & { currentTarget: HTMLElement }) => void;
  };
}

/**
 * Shared Solid 2.0 track behavior primitive for sliding + draggable liquid-glass loupes.
 * Discrete states (`dragging`, `previewIndex`, `visible`) stay reactive while 60fps
 * spring motion writes `translate3d` / `scale` directly to the loupe element.
 */
export function createLoupeTrack(options: CreateLoupeTrackOptions): LoupeTrackHandle {
  const dragThreshold = options.dragThresholdPx ?? 6;
  const paddingPx = options.paddingPx;

  const [trackEl, setTrackEl] = createSignal<HTMLElement | undefined>(undefined);
  const [innerWidth, setInnerWidth] = createSignal(0);
  const [dragging, setDragging] = createSignal(false);
  const [previewIndex, setPreviewIndex] = createSignal<number | null>(null);

  let loupeEl: HTMLDivElement | undefined;
  let lastFrame: DomSpringFrame = { x: 0, velocity: 0, scaleX: 1, scaleY: 1 };
  let lastWidth = 0;
  let hasPlacedInitial = false;
  let suppressClickUntil = 0;
  let gesture: {
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    rect: DOMRect;
    slotWidth: number;
    count: number;
    isRtl: boolean;
    active: boolean;
  } | null = null;

  function isElementRtl(el: HTMLElement | undefined): boolean {
    if (!el || typeof getComputedStyle !== "function") return false;
    return getComputedStyle(el).direction === "rtl";
  }

  function applyTransform(frame: DomSpringFrame) {
    lastFrame = frame;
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
        const w = Math.max(0, el.getBoundingClientRect().width - paddingPx * 2);
        setInnerWidth((prev) => (Math.abs(prev - w) < 0.5 ? prev : w));
      };
      update();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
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
      cnt: options.count(),
      isDragging: dragging(),
      el: trackEl(),
    }),
    ({ idx, sw, cnt, isDragging, el }) => {
      applyWidth(sw);
      if (sw <= 0 || isDragging || idx < 0) return;
      const visualIdx = isElementRtl(el) ? Math.max(0, cnt - 1 - idx) : idx;
      spring.setTarget(visualIdx * sw, !hasPlacedInitial);
      hasPlacedInitial = true;
    },
  );

  const visible = () => slotWidth() > 0 && (options.activeIndex() >= 0 || dragging());
  const visualActiveIndex = () => previewIndex() ?? options.activeIndex();
  const shouldSuppressClick = () => Date.now() < suppressClickUntil;

  function loupeRef(el: HTMLDivElement | undefined) {
    loupeEl = el;
    if (!el) return;
    if (lastWidth > 0) {
      el.style.width = `${lastWidth}px`;
    }
    el.style.transform = `translate3d(${paddingPx + lastFrame.x}px, 0, 0) scale(${lastFrame.scaleX}, ${lastFrame.scaleY})`;
  }

  function handlePointerDown(e: PointerEvent & { currentTarget: HTMLElement }) {
    if (gesture) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const sw = slotWidth();
    const count = options.count();
    if (sw <= 0 || count <= 1) return;

    const isRtl = isElementRtl(e.currentTarget);
    const curIdx = options.activeIndex();
    const visualIdx = curIdx >= 0 ? (isRtl ? count - 1 - curIdx : curIdx) : 0;
    const startOffset = visualIdx * sw;

    gesture = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: startOffset,
      lastTime: Date.now(),
      rect: e.currentTarget.getBoundingClientRect(),
      slotWidth: sw,
      count,
      isRtl,
      active: false,
    };
  }

  function handlePointerMove(e: PointerEvent & { currentTarget: HTMLElement }) {
    if (!gesture || gesture.pointerId !== e.pointerId) return;
    const dx = e.clientX - gesture.startX;
    const dy = e.clientY - gesture.startY;

    if (!gesture.active) {
      if (Math.abs(dx) < dragThreshold || Math.abs(dx) < Math.abs(dy) * 0.85) {
        return;
      }
      gesture.active = true;
      setDragging(true);
      spring.setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors in headless synthetic events
      }
    }

    const maxOffset = Math.max(0, (gesture.count - 1) * gesture.slotWidth);
    const rawX = e.clientX - gesture.rect.left - paddingPx - gesture.slotWidth * 0.5;
    const clampedX = Math.max(0, Math.min(maxOffset, rawX));
    const now = Date.now();
    const dt = Math.max(4, now - gesture.lastTime);
    const vel = ((clampedX - gesture.lastX) / dt) * 1000;

    gesture.lastX = clampedX;
    gesture.lastTime = now;
    spring.jumpTo(clampedX, vel);

    const visualSlot = Math.max(
      0,
      Math.min(gesture.count - 1, Math.round(clampedX / gesture.slotWidth)),
    );
    const hoverIdx = gesture.isRtl ? gesture.count - 1 - visualSlot : visualSlot;
    setPreviewIndex(hoverIdx);
  }

  function finishDrag(e: PointerEvent & { currentTarget: HTMLElement }, commit: boolean) {
    if (!gesture || gesture.pointerId !== e.pointerId) return;
    const g = gesture;
    gesture = null;
    if (!g.active) return;

    try {
      if (e.currentTarget.hasPointerCapture(g.pointerId)) {
        e.currentTarget.releasePointerCapture(g.pointerId);
      }
    } catch {
      // Ignore capture errors
    }

    suppressClickUntil = Date.now() + 260;
    const curIdx = options.activeIndex();
    const visualSlot = Math.max(0, Math.min(g.count - 1, Math.round(g.lastX / g.slotWidth)));
    const targetIdx = commit
      ? g.isRtl
        ? g.count - 1 - visualSlot
        : visualSlot
      : Math.max(0, curIdx);

    setDragging(false);
    spring.setDragging(false);
    setPreviewIndex(null);
    const finalVisualIdx = g.isRtl ? g.count - 1 - targetIdx : targetIdx;
    spring.setTarget(finalVisualIdx * g.slotWidth);

    if (commit) {
      options.onCommit(targetIdx);
    }
  }

  return {
    trackRef: setTrackEl,
    loupeRef,
    dragging,
    previewIndex,
    visible,
    visualActiveIndex,
    shouldSuppressClick,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: (e) => finishDrag(e, true),
      onPointerCancel: (e) => finishDrag(e, false),
    },
  };
}
