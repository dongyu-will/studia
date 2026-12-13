import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, Show } from "solid-js";
import type { StudiaIconMode, StudiaIconName, StudiaIconProps, StudiaIconSize } from "./types";

const SIZE_MAP: Record<Exclude<StudiaIconSize, number>, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
};

function resolveSizePx(size: StudiaIconSize | undefined): number | undefined {
  if (size === undefined) return undefined;
  return typeof size === "number" ? size : SIZE_MAP[size];
}

export interface IconBaseProps extends StudiaIconProps {
  name: StudiaIconName;
  durationMs?: number;
  luminous?: () => JSX.Element;
  children: JSX.Element;
}

/** Shared SVG shell driving duotone/luminous state transitions, size tokens, and one-shot pulse triggers. */
export function IconBase(props: IconBaseProps) {
  let svgEl: SVGSVGElement | undefined;
  let initialized = false;
  let prevActive = false;
  let prevTrigger: number | boolean | undefined;

  const mode = createMemo<StudiaIconMode>(() => {
    if (props.variant === "duotone") return "duotone";
    if (props.variant === "luminous") return "luminous";
    return props.active ? "luminous" : "duotone";
  });

  const mergedStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    const px = resolveSizePx(props.size);
    const custom = props.style;
    if (px === undefined) return custom;
    return { ...custom, "--st-icon-size": `${px}px` } as JSX.CSSProperties;
  });

  createEffect(
    () => ({
      active: Boolean(props.active),
      trigger: props.trigger,
      animated: props.animated !== false,
    }),
    ({ active, trigger, animated }) => {
      if (!initialized) {
        initialized = true;
        prevActive = active;
        prevTrigger = trigger;
        return;
      }

      const becameActive = active && !prevActive;
      const triggerFired =
        trigger !== prevTrigger && (typeof trigger === "number" ? trigger > 0 : Boolean(trigger));

      prevActive = active;
      prevTrigger = trigger;

      if (!animated || (!becameActive && !triggerFired) || !svgEl) return;

      const el = svgEl;
      el.removeAttribute("data-st-anim");
      void el.getBoundingClientRect();
      el.setAttribute("data-st-anim", "true");

      const timer = setTimeout(() => {
        el.removeAttribute("data-st-anim");
      }, props.durationMs ?? 560);

      return () => {
        clearTimeout(timer);
        el.removeAttribute("data-st-anim");
      };
    },
  );

  return (
    <svg
      ref={(el) => {
        svgEl = el;
      }}
      viewBox="1.5 1.5 17 17"
      fill="none"
      data-st-icon={props.name}
      data-st-mode={mode()}
      data-st-active={props.active ? "true" : "false"}
      data-st-loading={props.loading ? "true" : undefined}
      data-st-animated={props.animated === false ? "false" : "true"}
      aria-hidden={props.label ? undefined : "true"}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      class={["st-icon", props.class]}
      style={mergedStyle()}
    >
      <Show when={mode() === "luminous" && props.luminous} fallback={props.children}>
        <g class="st-ic-lum-root">{props.luminous?.()}</g>
      </Show>
    </svg>
  );
}
