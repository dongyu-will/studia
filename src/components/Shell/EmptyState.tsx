import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { StatusDot, type StatusTone } from "./StatusDot";
import { SurfaceCard } from "./SurfaceCard";

export interface EmptyStateProps {
  icon?: JSX.Element;
  badge?: string;
  badgeTone?: StatusTone;
  title: string;
  description?: string;
  actions?: JSX.Element;
  embedded?: boolean;
  /** Compact inset card density suitable for mobile/narrow viewports. */
  compact?: boolean;
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
}

/** Empty / zero-data state card supporting desktop (`default`), inline (`embedded`), and mobile (`compact`) variants. */
export function EmptyState(props: EmptyStateProps) {
  const renderDesktopContent = () => (
    <>
      <Show when={props.icon}>
        <div
          class="flex size-11 items-center justify-center rounded-xl bg-st-surface-subtle text-st-accent-text"
          aria-hidden="true"
        >
          {props.icon}
        </div>
      </Show>

      <Show when={props.badge}>
        <StatusDot tone={props.badgeTone ?? "success"} label={props.badge!} />
      </Show>

      <h2
        class={[
          props.icon || props.badge ? "mt-3.5" : "",
          "text-[15px] font-semibold tracking-[-0.015em] text-st-foreground md:text-sm",
        ]}
      >
        {props.title}
      </h2>

      <Show when={props.description}>
        <p class="mt-1.5 max-w-md text-sm leading-relaxed text-st-muted md:text-xs">
          {props.description}
        </p>
      </Show>

      <Show when={props.actions}>
        <div class="mt-5 flex flex-wrap items-center justify-center gap-2.5">{props.actions}</div>
      </Show>
    </>
  );

  return (
    <Show
      when={!props.compact}
      fallback={
        <SurfaceCard
          padded="none"
          radius="mobile"
          class={["flex flex-col items-center gap-2 px-5 py-7 text-center", props.class]}
        >
          <Show when={props.icon}>
            <span
              class="mb-1 flex size-10 items-center justify-center rounded-2xl bg-st-surface-subtle text-st-subtle-foreground"
              aria-hidden="true"
            >
              {props.icon}
            </span>
          </Show>
          <h3 class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
            {props.title}
          </h3>
          <Show when={props.description}>
            <p class="max-w-xs text-xs leading-relaxed text-st-muted">{props.description}</p>
          </Show>
          <Show when={props.actions}>
            <div class="mt-2 flex flex-wrap items-center justify-center gap-2">{props.actions}</div>
          </Show>
        </SurfaceCard>
      }
    >
      <Show
        when={!props.embedded}
        fallback={
          <div
            class={[
              "flex flex-col items-center justify-center rounded-[10px] bg-st-background/55 px-6 py-12 text-center",
              props.class,
            ]}
          >
            {renderDesktopContent()}
          </div>
        }
      >
        <SurfaceCard
          padded="none"
          radius="2xl"
          class={["flex flex-col items-center justify-center px-6 py-14 text-center", props.class]}
        >
          {renderDesktopContent()}
        </SurfaceCard>
      </Show>
    </Show>
  );
}
