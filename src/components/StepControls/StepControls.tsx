import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Button } from "../Button/Button";
import { Toolbar, ToolbarGroup, type ToolbarVariant } from "../Toolbar/Toolbar";

function ArrowSvg(props: { dir: "up" | "down" | "left" | "right" }) {
  const path = () => {
    switch (props.dir) {
      case "up":
        return "M12 19V5m0 0-5 5m5-5 5 5";
      case "down":
        return "M12 5v14m0 0 5-5m-5 5-5-5";
      case "left":
        return "M19 12H5m0 0 5 5m-5-5 5-5";
      case "right":
        return "M5 12h14m0 0-5-5m5 5-5 5";
    }
  };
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
      <path d={path()} />
    </svg>
  );
}

function MinusSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ResetSvg() {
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
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export interface StepLiveRegionProps {
  message: string;
  class?: string;
}

/** Visually hidden polite live region for discrete keyboard and single-pointer step updates. */
export function StepLiveRegion(props: StepLiveRegionProps) {
  return (
    <span role="status" aria-live="polite" aria-atomic="true" class={["sr-only", props.class]}>
      {props.message}
    </span>
  );
}

export type StepPairIconStyle = "plus-minus" | "horizontal-arrows" | "vertical-arrows";

export interface StepPairControlProps {
  ariaLabel?: string;
  orientation?: "horizontal" | "vertical";
  variant?: ToolbarVariant;
  iconStyle?: StepPairIconStyle;
  decreaseLabel: string;
  increaseLabel: string;
  decreaseDisabled?: boolean;
  increaseDisabled?: boolean;
  onDecrease: (event: MouseEvent) => void;
  onIncrease: (event: MouseEvent) => void;
  decreaseIcon?: JSX.Element;
  increaseIcon?: JSX.Element;
  resetLabel?: string;
  resetDisabled?: boolean;
  onReset?: (event: MouseEvent) => void;
  resetIcon?: JSX.Element;
  stopPointerPropagation?: boolean;
  stopKeyboardPropagation?: boolean;
  "data-viewport-control"?: string;
  class?: string;
  buttonClass?: string;
}

/** Shared 1D pair stepper primitive built on `Toolbar` and `Button` with WCAG 2.5.8 target sizing. */
export function StepPairControl(props: StepPairControlProps) {
  const stopPointer = (event: PointerEvent) => {
    if (props.stopPointerPropagation !== false) {
      event.stopPropagation();
    }
  };

  const stopKeyDown = (event: KeyboardEvent) => {
    if (props.stopKeyboardPropagation) {
      event.stopPropagation();
    }
  };

  const defaultDecreaseIcon = () => {
    if (props.iconStyle === "horizontal-arrows") return <ArrowSvg dir="left" />;
    if (props.iconStyle === "vertical-arrows") return <ArrowSvg dir="up" />;
    return <MinusSvg />;
  };

  const defaultIncreaseIcon = () => {
    if (props.iconStyle === "horizontal-arrows") return <ArrowSvg dir="right" />;
    if (props.iconStyle === "vertical-arrows") return <ArrowSvg dir="down" />;
    return <PlusSvg />;
  };

  return (
    <Toolbar
      variant={props.variant ?? "surface"}
      orientation={props.orientation ?? "horizontal"}
      aria-label={props.ariaLabel}
      data-viewport-control={props["data-viewport-control"]}
      onPointerDown={stopPointer}
      onKeyDown={stopKeyDown}
      class={["st-step-pair", props.orientation === "vertical" && "flex-col", props.class]}
    >
      <ToolbarGroup class={props.orientation === "vertical" ? "flex-col" : undefined}>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.decreaseDisabled}
          aria-label={props.decreaseLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onDecrease(event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          {props.decreaseIcon ?? defaultDecreaseIcon()}
        </Button>

        <Show when={props.onReset && props.resetLabel}>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            iconOnly
            disabled={props.resetDisabled}
            aria-label={props.resetLabel}
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              props.onReset?.(event);
            }}
            class={["st-step-button", props.buttonClass]}
          >
            {props.resetIcon ?? <ResetSvg />}
          </Button>
        </Show>

        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.increaseDisabled}
          aria-label={props.increaseLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onIncrease(event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          {props.increaseIcon ?? defaultIncreaseIcon()}
        </Button>
      </ToolbarGroup>
    </Toolbar>
  );
}

export interface StepDirectionalPadMode {
  value: string;
  label: string;
  ariaLabel?: string;
}

export interface StepDirectionalPadProps {
  ariaLabel: string;
  variant?: ToolbarVariant;
  floating?: boolean;
  upLabel: string;
  downLabel: string;
  leftLabel: string;
  rightLabel: string;
  upDisabled?: boolean;
  downDisabled?: boolean;
  leftDisabled?: boolean;
  rightDisabled?: boolean;
  onStep: (dx: -1 | 0 | 1, dy: -1 | 0 | 1, event: MouseEvent) => void;
  resetLabel?: string;
  resetDisabled?: boolean;
  onReset?: (event: MouseEvent) => void;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  zoomInDisabled?: boolean;
  zoomOutDisabled?: boolean;
  onZoomIn?: (event: MouseEvent) => void;
  onZoomOut?: (event: MouseEvent) => void;
  modes?: readonly StepDirectionalPadMode[];
  activeMode?: string;
  onModeChange?: (mode: string) => void;
  stopPointerPropagation?: boolean;
  stopKeyboardPropagation?: boolean;
  "data-viewport-control"?: string;
  class?: string;
  buttonClass?: string;
}

/** Shared 2D directional pad primitive for pan/orbit, zoom, and view reset built on `Toolbar` and `Button`. */
export function StepDirectionalPad(props: StepDirectionalPadProps) {
  const stopPointer = (event: PointerEvent) => {
    if (props.stopPointerPropagation !== false) {
      event.stopPropagation();
    }
  };

  const stopKeyDown = (event: KeyboardEvent) => {
    if (props.stopKeyboardPropagation) {
      event.stopPropagation();
    }
  };

  const hasZoom = () => Boolean(props.onZoomIn || props.onZoomOut);

  return (
    <Toolbar
      variant={props.variant ?? "surface"}
      floating={props.floating ?? true}
      aria-label={props.ariaLabel}
      data-viewport-control={props["data-viewport-control"]}
      onPointerDown={stopPointer}
      onKeyDown={stopKeyDown}
      class={["st-step-pad", props.class]}
    >
      <Show when={props.modes && props.modes.length > 0}>
        <ToolbarGroup class="st-step-mode-group">
          <For each={props.modes}>
            {(mode) => (
              <Button
                type="button"
                variant={props.activeMode === mode.value ? "tinted" : "ghost"}
                size="xs"
                aria-pressed={props.activeMode === mode.value ? "true" : "false"}
                aria-label={mode.ariaLabel ?? mode.label}
                onClick={(event: MouseEvent) => {
                  event.stopPropagation();
                  props.onModeChange?.(mode.value);
                }}
                class={["st-step-mode-button", props.buttonClass]}
              >
                {mode.label}
              </Button>
            )}
          </For>
        </ToolbarGroup>
      </Show>

      <ToolbarGroup class="st-step-grid">
        <span aria-hidden="true" />
        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.upDisabled}
          aria-label={props.upLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onStep(0, -1, event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          <ArrowSvg dir="up" />
        </Button>
        <span aria-hidden="true" />

        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.leftDisabled}
          aria-label={props.leftLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onStep(-1, 0, event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          <ArrowSvg dir="left" />
        </Button>

        <Show when={props.onReset && props.resetLabel} fallback={<span aria-hidden="true" />}>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            iconOnly
            disabled={props.resetDisabled}
            aria-label={props.resetLabel}
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              props.onReset?.(event);
            }}
            class={["st-step-button", props.buttonClass]}
          >
            <ResetSvg />
          </Button>
        </Show>

        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.rightDisabled}
          aria-label={props.rightLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onStep(1, 0, event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          <ArrowSvg dir="right" />
        </Button>

        <span aria-hidden="true" />
        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          disabled={props.downDisabled}
          aria-label={props.downLabel}
          onClick={(event: MouseEvent) => {
            event.stopPropagation();
            props.onStep(0, 1, event);
          }}
          class={["st-step-button", props.buttonClass]}
        >
          <ArrowSvg dir="down" />
        </Button>
        <span aria-hidden="true" />
      </ToolbarGroup>

      <Show when={hasZoom()}>
        <ToolbarGroup class="st-step-zoom-group">
          <Show when={props.onZoomOut}>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              iconOnly
              disabled={props.zoomOutDisabled}
              aria-label={props.zoomOutLabel ?? "Zoom out"}
              onClick={(event: MouseEvent) => {
                event.stopPropagation();
                props.onZoomOut?.(event);
              }}
              class={["st-step-button", props.buttonClass]}
            >
              <MinusSvg />
            </Button>
          </Show>
          <Show when={props.onZoomIn}>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              iconOnly
              disabled={props.zoomInDisabled}
              aria-label={props.zoomInLabel ?? "Zoom in"}
              onClick={(event: MouseEvent) => {
                event.stopPropagation();
                props.onZoomIn?.(event);
              }}
              class={["st-step-button", props.buttonClass]}
            >
              <PlusSvg />
            </Button>
          </Show>
        </ToolbarGroup>
      </Show>
    </Toolbar>
  );
}
