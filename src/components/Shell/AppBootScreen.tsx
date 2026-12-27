import type { JSX } from "@solidjs/web";
import { Match, onSettled, Switch } from "solid-js";
import { Button } from "../Button/Button";
import { createBootShellController } from "./bootShellState";
import { ErrorBoundaryFallback } from "./ErrorBoundaryFallback";

export interface AppBootScreenProps {
  /** Localized status message shown after the fast-boot grace period. */
  statusLabel?: string;
  /** Heading shown when startup exceeds `stallMs`. */
  stalledLabel?: string;
  /** Helper copy shown below `stalledLabel` when startup stalls. */
  stalledDetail?: string;
  /** Label for the retry action button in the stalled view. */
  retryLabel?: string;
  /** Label for the reload action button in the stalled view. */
  reloadLabel?: string;
  /** Fast-boot grace period before revealing the loading indicator. Defaults to 250 ms. */
  graceMs?: number;
  /** Threshold before showing the stalled fallback view. Defaults to 6000 ms. */
  stallMs?: number;
  /** Optional custom icon slot forwarded to `ErrorBoundaryFallback`. */
  icon?: JSX.Element;
  /** Optional custom retry icon slot forwarded to `ErrorBoundaryFallback`. */
  retryIcon?: JSX.Element;
  /** Uses full-viewport height when true (default). Set false to embed in a container. */
  fullScreen?: boolean;
  /** Re-runs the stalled auth bootstrap or session preloaders. */
  onRetry?: () => void;
  /** Escape hatch that reloads the page (defaults to `window.location.reload`). */
  onReload?: () => void;
  /** Additional classes applied to the outer container. */
  class?: JSX.ClassValue;
}

/** Staged startup shell transitioning smoothly from fast-boot grace to loading and stalled recovery. */
export function AppBootScreen(props: AppBootScreenProps) {
  const controller = createBootShellController({
    graceMs: () => props.graceMs,
    stallMs: () => props.stallMs,
    autoStart: false,
    onRetry: () => props.onRetry?.(),
    onReload: () => {
      if (props.onReload) {
        props.onReload();
      } else if (typeof window !== "undefined") {
        window.location.reload();
      }
    },
  });

  onSettled(() => {
    controller.start();
    return () => controller.dispose();
  });

  const heightClass = () => (props.fullScreen === false ? "min-h-[240px] flex-1" : "min-h-dvh");

  return (
    <Switch>
      <Match when={controller.phase() === "grace"}>
        <div
          class={[heightClass(), "bg-st-background", props.class]}
          aria-busy="true"
          data-boot-phase="grace"
        />
      </Match>
      <Match when={controller.phase() === "loading"}>
        <div
          class={[
            "st-boot-screen flex flex-col items-center justify-center bg-st-background px-6 text-st-foreground",
            heightClass(),
            props.class,
          ]}
          aria-busy="true"
          role="status"
          aria-live="polite"
          data-boot-phase="loading"
        >
          <div class="flex items-center gap-2.5 text-xs text-st-subtle-foreground">
            <span
              aria-hidden="true"
              class="size-2 shrink-0 rounded-full bg-st-accent motion-safe:animate-pulse"
            />
            <span lang={props.statusLabel === undefined ? "en" : undefined}>
              {props.statusLabel ?? "Loading…"}
            </span>
          </div>
        </div>
      </Match>
      <Match when={controller.phase() === "stalled"}>
        <div
          class={[
            "st-boot-screen flex w-full flex-col items-center justify-center bg-st-background text-st-foreground",
            heightClass(),
            props.class,
          ]}
          role="status"
          aria-live="polite"
          data-boot-phase="stalled"
        >
          <ErrorBoundaryFallback
            label={props.stalledLabel ?? "Taking longer than expected"}
            error={
              props.stalledDetail ??
              "Network or local storage is slow to respond. Retry or reload the page."
            }
            retryLabel={props.retryLabel}
            icon={props.icon}
            retryIcon={props.retryIcon}
            onReset={() => controller.retry()}
            secondaryAction={
              <Button
                variant="secondary"
                size="md"
                lang={props.reloadLabel === undefined ? "en" : undefined}
                onClick={() => controller.reload()}
              >
                {props.reloadLabel ?? "Reload page"}
              </Button>
            }
          />
        </div>
      </Match>
    </Switch>
  );
}
