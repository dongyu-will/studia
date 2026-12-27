// Forked from kubai-icons (MIT) — Copyright (c) 2026 Kubai087 and the Kubai Icons contributors
// Browser runtime attaching motion and trigger listeners to rendered <svg> icon elements.

import { VARIANTS } from "./color";
import { animateDuotone } from "./duotone";
import { animateLine, LINE_STROKE, LINE_VARIANTS, lineIconMarkup, lineStill } from "./line";
import { DURATION, EASE, interp, PHASE } from "./motion";
import type { KubaiController, KubaiIconData, KubaiTrigger, KubaiVariant } from "./types";

function isReducedMotion(): boolean {
  try {
    return (
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  } catch {
    return false;
  }
}

const getNow = (): number => (typeof performance !== "undefined" ? performance.now() : Date.now());

export interface AnimateOptions {
  readonly state?: Record<string, unknown>;
  readonly variant?: string;
}

/**
 * Attaches motion to a rendered <svg> icon across layered, duotone, and line styles.
 */
export function animate(
  svg: Element,
  icon: KubaiIconData,
  options: AnimateOptions = {},
): KubaiController {
  if (icon.style === "duotone") return animateDuotone(svg, icon);
  if (icon.style === "line") return animateLine(svg, icon, { variant: options.variant });

  const raf = (fn: (time: number) => void): number | ReturnType<typeof setTimeout> =>
    typeof requestAnimationFrame === "function"
      ? requestAnimationFrame(fn)
      : setTimeout(() => fn(getNow()), 16);
  const caf = (id: number | ReturnType<typeof setTimeout>): void => {
    if (typeof cancelAnimationFrame === "function" && typeof id === "number") {
      cancelAnimationFrame(id);
    } else {
      clearTimeout(id);
    }
  };

  const E: Record<string, Element> = {};
  for (const el of svg.querySelectorAll("[data-n]")) {
    const key = el.getAttribute("data-n");
    if (key) E[key] = el;
  }

  const clips: [Element, Element][] = [];
  for (const el of svg.querySelectorAll("[mask]")) {
    const maskVal = el.getAttribute("mask") ?? "";
    const id = (maskVal.match(/url\(#([^)]+)\)/) ?? [])[1];
    const shape = id ? svg.querySelector(`mask[id="${id}"] path`) : null;
    if (shape && shape.getAttribute("d") === el.getAttribute("d")) clips.push([el, shape]);
  }

  const unders: [Element, Element][] = [];
  for (const under of svg.querySelectorAll("[data-under]")) {
    const fill = svg.querySelector(`[data-over="${under.getAttribute("data-under")}"]`);
    if (fill) unders.push([fill, under]);
  }

  let on = false;
  let s: Record<string, unknown> = { ...options.state };
  let frame: number | ReturnType<typeof setTimeout> = 0;
  let playTimer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let cur: Record<string, unknown> = icon.target ? icon.target(false, s) : {};

  const phaseStore = globalThis as Record<symbol, { out: boolean; e: number } | undefined>;

  const paint = (phase?: { out: boolean; e: number }) => {
    phaseStore[PHASE] = phase;
    icon.draw?.(cur, E, {});
    phaseStore[PHASE] = undefined;
    for (const [el, shape] of clips) {
      const d = el.getAttribute("d");
      if (d && shape.getAttribute("d") !== d) shape.setAttribute("d", d);
    }
    for (const [fill, under] of unders) {
      for (const attr of ["d", "transform"] as const) {
        const v = fill.getAttribute(attr);
        if (v === under.getAttribute(attr)) continue;
        if (v === null) under.removeAttribute(attr);
        else under.setAttribute(attr, v);
      }
    }
  };

  const go = (instant?: boolean) => {
    const to = icon.target ? icon.target(on, s) : {};
    caf(frame);
    if (instant || isReducedMotion()) {
      cur = to;
      paint();
      return;
    }
    const from = cur;
    const t0 = getNow();
    const tick = (t: number) => {
      if (stopped) return;
      const k = Math.min(1, Math.max(0, ((typeof t === "number" ? t : getNow()) - t0) / DURATION));
      const e = EASE(k);
      cur = interp(from, to, e) as Record<string, unknown>;
      paint({ out: !on, e });
      if (k < 1) frame = raf(tick);
    };
    frame = raf(tick);
  };

  const clearPlayTimer = () => {
    if (playTimer !== undefined) {
      clearTimeout(playTimer);
      playTimer = undefined;
    }
  };

  if (Object.keys(s).length) go(true);

  return {
    hover(next: boolean, instant?: boolean): void {
      clearPlayTimer();
      if (Boolean(next) !== on) {
        on = Boolean(next);
        go(instant);
      }
    },
    play(): void {
      if (isReducedMotion()) return;
      clearPlayTimer();
      on = true;
      go(false);
      playTimer = setTimeout(() => {
        playTimer = undefined;
        if (stopped) return;
        on = false;
        go(false);
      }, DURATION + 120);
    },
    state(next: Record<string, unknown>, instant?: boolean): void {
      s = { ...s, ...next };
      go(instant);
    },
    get hovered() {
      return on;
    },
    get active() {
      return Boolean(s.active);
    },
    svg,
    destroy(): void {
      stopped = true;
      clearPlayTimer();
      caf(frame);
    },
  };
}

const CARRIERS = [
  "[data-kubai-trigger]",
  "button",
  "a[href]",
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="switch"]',
  '[role="option"]',
].join(", ");

const STATE_GLYPH = /^(check|circle|dot|chevrons?-[a-z-]+|loader(-[a-z-]+)?)$/;

/** Resolves the element whose hover/focus drives the icon's motion. */
export function triggerHost(
  el: Element,
  icon: KubaiIconData,
  trigger: KubaiTrigger = "hover",
): Element | null {
  if (trigger === "none") return null;
  if (trigger === "parent") return el.closest("[data-kubai-trigger]") ?? el.parentElement ?? el;
  if (trigger !== "auto") return el;
  if (STATE_GLYPH.test(icon.name) || el.closest("[data-kubai-still]")) return null;
  return el.closest(CARRIERS);
}

const isDisabled = (el: Element): boolean => {
  try {
    return el.matches(':disabled, [aria-disabled="true"]');
  } catch {
    return false;
  }
};

/** Wires pointer, keyboard focus, and tap listeners on target to an icon controller. */
export function bindTrigger(
  target: Element,
  ctl: KubaiController,
  icon: KubaiIconData,
  onToggle?: (next: boolean) => void,
): () => void {
  let count = 0;
  let focused = false;
  let touchTimer: ReturnType<typeof setTimeout> | undefined;

  const enter = (e: Event) => {
    const pe = e as PointerEvent;
    if (pe.pointerType && pe.pointerType !== "mouse") return;
    if (target !== ctl.svg && isDisabled(target)) return;
    count += 1;
    ctl.hover(true);
  };

  const leave = (e: Event) => {
    const pe = e as PointerEvent;
    if (!pe.pointerType || pe.pointerType === "mouse") {
      count = Math.max(0, count - 1);
      if (!count) ctl.hover(false);
    }
  };

  const focus = (e: Event) => {
    let visible = true;
    try {
      visible = (e.target as Element).matches(":focus-visible");
    } catch {
      /* older browsers */
    }
    if (!visible || focused || (target !== ctl.svg && isDisabled(target))) return;
    focused = true;
    count += 1;
    ctl.hover(true);
  };

  const blur = () => {
    if (!focused) return;
    focused = false;
    count = Math.max(0, count - 1);
    if (!count) ctl.hover(false);
  };

  const click = (e: Event) => {
    if (target !== ctl.svg && isDisabled(target)) return;
    if (icon.tap) {
      const next = !ctl.active;
      if (onToggle) onToggle(next);
      else ctl.state({ active: next });
      return;
    }
    const pe = e as PointerEvent;
    if (pe.pointerType && pe.pointerType !== "mouse") {
      ctl.hover(true);
      if (touchTimer !== undefined) clearTimeout(touchTimer);
      touchTimer = setTimeout(() => {
        touchTimer = undefined;
        ctl.hover(false);
      }, DURATION + 240);
    }
  };

  const handlers: Record<string, EventListener> = {
    pointerenter: enter,
    pointerleave: leave,
    focusin: focus,
    focusout: blur,
    click,
  };

  const off = () => {
    if (touchTimer !== undefined) {
      clearTimeout(touchTimer);
      touchTimer = undefined;
    }
    for (const type of Object.keys(handlers)) {
      target.removeEventListener(type, run);
    }
  };

  const run: EventListener = (e) => {
    if (ctl.svg && !ctl.svg.isConnected) off();
    else handlers[e.type](e);
  };

  for (const type of Object.keys(handlers)) {
    target.addEventListener(type, run);
  }
  return off;
}

/** Sets inherited CSS variant variables for layered icons within root. */
export function setVariant(root: HTMLElement, variant: KubaiVariant): void {
  const vars = VARIANTS[variant];
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
}

export { badgeStyle, uid } from "./icon";
export { lineIconMarkup, lineStill, LINE_VARIANTS, LINE_STROKE };
export { VARIANTS };
