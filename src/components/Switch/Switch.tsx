import {
  createSwitchController,
  Switch as UiSwitch,
  SwitchThumb as UiSwitchThumb,
  type SwitchCheckedChangeReason,
  type SwitchState,
} from "@ui-sdk/solid/switch";
import type { ChangeDetails } from "@ui-sdk/core";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  Show,
  untrack,
} from "solid-js";
import {
  isSpringSettled,
  liquidGlass,
  SPRING_PRESETS,
  stepSpring,
  type SpringState,
} from "../../optics";
import { useStudia } from "../../provider";

type UiSwitchProps = Parameters<typeof UiSwitch>[0];

export interface SwitchProps extends Omit<UiSwitchProps, "class" | "children"> {
  optics?: boolean;
  class?: string;
  trackClass?: string;
  children?: JSX.Element;
}

export function Switch(props: SwitchProps) {
  const studia = useStudia();

  const opticsActive = createMemo(() => {
    if (props.optics === false) return false;
    return studia.optics();
  });

  const [pressed, setPressed] = createSignal(false);
  const initialChecked = untrack(() => Boolean(props.checked ?? props.defaultChecked ?? false));
  const [checkedForSpring, setCheckedForSpring] = createSignal(initialChecked);
  const [springPos, setSpringPos] = createSignal<SpringState>({
    value: initialChecked ? 1 : 0,
    velocity: 0,
  });
  const [engaged, setEngaged] = createSignal(false);

  createEffect(
    () => props.checked,
    (controlled) => {
      if (controlled !== undefined) {
        setCheckedForSpring(controlled);
      }
    },
  );

  createEffect(
    () => ({
      active: opticsActive(),
      target: checkedForSpring() ? 1 : 0,
      isPressed: pressed(),
    }),
    (next) => {
      if (!next.active) {
        setEngaged(false);
        setSpringPos({ value: next.target, velocity: 0 });
        return;
      }

      if (isSpringSettled(springPos(), next.target) && !next.isPressed) {
        setEngaged(false);
        return;
      }

      setEngaged(true);
      let rafId = 0;
      let lastTime = performance.now();

      const tick = (now: number) => {
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        const updated = stepSpring(springPos(), next.target, dt, SPRING_PRESETS.loupe);
        setSpringPos(updated);

        if (isSpringSettled(updated, next.target) && !pressed()) {
          setEngaged(false);
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    },
  );

  const rest = omit(
    props,
    "optics",
    "class",
    "trackClass",
    "children",
    "onCheckedChange",
    "onPointerDown",
    "onPointerUp",
    "onPointerCancel",
    "onPointerLeave",
  );

  const handleCheckedChange = (
    checked: boolean,
    details: ChangeDetails<SwitchCheckedChangeReason>,
  ) => {
    props.onCheckedChange?.(checked, details);
    if (!details.canceled && untrack(() => props.checked) === undefined) {
      setCheckedForSpring(checked);
    }
  };

  const thumbGlassRef = liquidGlass({
    get enabled() {
      return opticsActive() && (engaged() || pressed());
    },
    bezelWidth: 8,
    strength: 1.25,
    blur: 0.6,
    dispersion: 0.09,
  });

  const thumbStyle = createMemo<JSX.CSSProperties | undefined>(() => {
    if (!opticsActive()) return undefined;
    const pos = springPos();
    const speedStretch = Math.min(0.22, Math.abs(pos.velocity) * 0.018);
    const pressScale = pressed() ? 1.22 : 1 + speedStretch;
    const scaleY = pressed() ? 1.16 : Math.max(0.92, 1 - speedStretch * 0.3);

    return {
      transform: `translate3d(calc((var(--st-switch-width) - var(--st-switch-thumb-width) - var(--st-switch-pad) * 2 - 2px) * ${pos.value.toFixed(4)}), 0, 0) scale(${pressScale.toFixed(4)}, ${scaleY.toFixed(4)})`,
    };
  });

  const labelId = `studia-switch-label-${createUniqueId()}`;

  const renderControl = () => (
    <UiSwitch
      {...rest}
      aria-labelledby={
        props["aria-labelledby"] ??
        (props["aria-label"] === undefined && props.children !== undefined ? labelId : undefined)
      }
      onCheckedChange={handleCheckedChange}
      data-optics-active={opticsActive() ? "true" : "false"}
      class={() =>
        props.trackClass ? `st-switch st-focus-ring ${props.trackClass}` : "st-switch st-focus-ring"
      }
      onPointerDown={(event) => {
        if (!props.disabled && !props.readOnly) {
          setPressed(true);
          setEngaged(true);
        }
        if (typeof props.onPointerDown === "function") {
          props.onPointerDown(event);
        }
      }}
      onPointerUp={(event) => {
        setPressed(false);
        if (typeof props.onPointerUp === "function") {
          props.onPointerUp(event);
        }
      }}
      onPointerCancel={(event) => {
        setPressed(false);
        if (typeof props.onPointerCancel === "function") {
          props.onPointerCancel(event);
        }
      }}
      onPointerLeave={(event) => {
        setPressed(false);
        if (typeof props.onPointerLeave === "function") {
          props.onPointerLeave(event);
        }
      }}
    >
      <UiSwitchThumb
        ref={thumbGlassRef}
        class="st-switch-thumb"
        data-loupe-engaged={engaged() || pressed() ? "true" : "false"}
        style={thumbStyle()}
      />
    </UiSwitch>
  );

  return (
    <Show when={props.children !== undefined} fallback={renderControl()}>
      <label
        class={props.class ? `st-switch-row ${props.class}` : "st-switch-row"}
        data-disabled={props.disabled ? "" : undefined}
      >
        <span id={labelId}>{props.children}</span>
        {renderControl()}
      </label>
    </Show>
  );
}

export { createSwitchController, type SwitchCheckedChangeReason, type SwitchState };
