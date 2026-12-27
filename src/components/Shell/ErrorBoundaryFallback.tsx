import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { Button } from "../Button/Button";
import { SurfaceCard } from "./SurfaceCard";

function formatErrorDetail(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function WarningCircleSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4" />
      <circle cx="12" cy="16" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RefreshSvg() {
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
      <path d="M18.7 8.2A7.8 7.8 0 1 0 19.6 14M19 4.6V8h-3.4" />
    </svg>
  );
}

export interface ErrorBoundaryFallbackProps {
  error: unknown;
  onReset: () => void;
  fullScreen?: boolean;
  label?: string;
  retryLabel?: string;
  icon?: JSX.Element;
  retryIcon?: JSX.Element;
  secondaryAction?: JSX.Element;
}

/** Centered error boundary recovery card with formatted error detail and retry action. */
export function ErrorBoundaryFallback(props: ErrorBoundaryFallbackProps) {
  const detail = () => formatErrorDetail(props.error).trim();

  return (
    <div
      class={[
        "flex w-full items-center justify-center px-6 py-12",
        props.fullScreen
          ? "min-h-screen bg-st-background text-st-foreground"
          : "min-h-[240px] flex-1",
      ]}
    >
      <SurfaceCard
        padded="lg"
        radius="2xl"
        class="flex w-full max-w-md flex-col items-center text-center"
      >
        <div
          style={{ "background-color": "var(--st-destructive-bg)" }}
          class="flex size-11 items-center justify-center rounded-xl text-st-destructive-text"
          aria-hidden="true"
        >
          <Show when={props.icon} fallback={<WarningCircleSvg />}>
            {props.icon}
          </Show>
        </div>
        <h2
          lang={props.label === undefined ? "en" : undefined}
          class="mt-3.5 text-[15px] font-semibold tracking-[-0.015em] text-st-foreground md:text-sm"
        >
          {props.label ?? "Something went wrong"}
        </h2>
        <Show when={detail()}>
          <p class="mt-2.5 w-full break-words rounded-[10px] bg-st-surface-subtle px-3 py-2 text-xs leading-relaxed text-st-muted">
            {detail()}
          </p>
        </Show>
        <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="primary"
            size="md"
            lang={props.retryLabel === undefined ? "en" : undefined}
            leadingIcon={
              <Show when={props.retryIcon} fallback={<RefreshSvg />}>
                {props.retryIcon}
              </Show>
            }
            onClick={() => props.onReset()}
          >
            {props.retryLabel ?? "Retry"}
          </Button>
          <Show when={props.secondaryAction}>{props.secondaryAction}</Show>
        </div>
      </SurfaceCard>
    </div>
  );
}
