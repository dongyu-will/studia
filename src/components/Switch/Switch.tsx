import {
  createSwitchController,
  Switch as UiSwitch,
  SwitchThumb as UiSwitchThumb,
  type SwitchCheckedChangeReason,
  type SwitchState,
} from "@ui-sdk/solid/switch";
import type { ChangeDetails } from "@ui-sdk/core";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, createUniqueId, omit, Show } from "solid-js";
import { callEventHandler } from "../../internal/compose";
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
  const [uncontrolledChecked, setUncontrolledChecked] = createSignal<boolean>((prev) =>
    prev === undefined ? Boolean(props.defaultChecked ?? false) : prev,
  );
  const [springPos, setSpringPos] = createSignal<SpringState>(
    (prev) =>
      prev ?? {
        value: (props.checked ?? props.defaultChecked) ? 1 : 0,
        velocity: 0,
      },
  );
  const [engaged, setEngaged] = createSignal(false);

  createEffect(
    () => ({
      active: opticsActive(),
      target: (props.checked ?? uncontrolledChecked()) ? 1 : 0,
      isPressed: pressed(),
    }),
    (next) => {
      if (!next.active) {
        setEngaged(false);
        setSpringPos({ value: next.target, velocity: 0 });
        return;
      }

      let rafId = 0;
      let lastTime = performance.now();

      const tick = (now: number) => {
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        const updated = stepSpring(springPos(), next.target, dt, SPRING_PRESETS.loupe);
        if (isSpringSettled(updated, next.target)) {
          setSpringPos({ value: next.target, velocity: 0 });
          setEngaged(next.isPressed);
          return;
        }
        setSpringPos(updated);
        setEngaged(true);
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
    if (!details.canceled && props.checked === undefined) {
      setUncontrolledChecked(checked);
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
      class={() => {
        const parts = ["st-switch st-focus-ring"];
        if (props.children === undefined && props.class) parts.push(props.class);
        if (props.trackClass) parts.push(props.trackClass);
        return parts.join(" ");
      }}
      onPointerDown={(event) => {
        if (!props.disabled && !props.readOnly) {
          setPressed(true);
          setEngaged(true);
        }
        callEventHandler(props.onPointerDown, event);
      }}
      onPointerUp={(event) => {
        setPressed(false);
        callEventHandler(props.onPointerUp, event);
      }}
      onPointerCancel={(event) => {
        setPressed(false);
        callEventHandler(props.onPointerCancel, event);
      }}
      onPointerLeave={(event) => {
        setPressed(false);
        callEventHandler(props.onPointerLeave, event);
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
