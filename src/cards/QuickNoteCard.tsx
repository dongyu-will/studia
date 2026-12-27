import type { JSX } from "@solidjs/web";
import { createSignal, omit, Show } from "solid-js";

export const QUICK_NOTE_SIZES = ["compact", "wide", "tall"] as const;
export type QuickNoteCardSize = (typeof QUICK_NOTE_SIZES)[number];

export interface QuickNoteCardProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title?: JSX.Element;
  icon?: JSX.Element | null;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  maxLength?: number;
  readOnly?: boolean;
  disabled?: boolean;
  footer?: JSX.Element;
  size?: QuickNoteCardSize;
  surface?: "card" | "plain";
  class?: string;
}

function DefaultNoteSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M15 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  );
}

export function QuickNoteCard(props: QuickNoteCardProps) {
  const rest = omit(
    props,
    "title",
    "icon",
    "value",
    "defaultValue",
    "onValueChange",
    "placeholder",
    "ariaLabel",
    "maxLength",
    "readOnly",
    "disabled",
    "footer",
    "size",
    "surface",
    "class",
  );

  const [internalValue, setInternalValue] = createSignal<string>((prev) =>
    prev === undefined ? (props.defaultValue ?? "") : prev,
  );
  const isValueControlled = () => props.value !== undefined;
  const currentValue = () => (isValueControlled() ? (props.value ?? "") : internalValue());

  const surfaceMode = () => props.surface ?? "card";

  function updateValue(next: string) {
    const bounded =
      props.maxLength !== undefined && props.maxLength >= 0 ? next.slice(0, props.maxLength) : next;
    if (!isValueControlled()) {
      setInternalValue(bounded);
    }
    props.onValueChange?.(bounded);
  }

  return (
    <section
      {...rest}
      data-slot="quick-note-card"
      data-surface={surfaceMode()}
      data-size={props.size}
      class={[
        "@container/st-card st-home-card gap-1.5",
        surfaceMode() === "card" ? "st-surface" : "",
        props.class,
      ]}
    >
      <div class="flex shrink-0 items-center justify-between gap-2">
        <span class="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-st-foreground">
          <Show when={props.icon !== null}>
            <span class="flex shrink-0 items-center text-st-accent-text" aria-hidden="true">
              <Show when={props.icon !== undefined} fallback={<DefaultNoteSvg />}>
                {props.icon}
              </Show>
            </span>
          </Show>
          <span class="truncate" lang={props.title === undefined ? "en" : undefined}>
            {props.title ?? "Quick note"}
          </span>
        </span>

        <Show when={props.maxLength !== undefined}>
          <span class="shrink-0 text-[11px] text-st-subtle-foreground tabular-nums">
            {currentValue().length}/{props.maxLength}
          </span>
        </Show>
      </div>

      <textarea
        value={currentValue()}
        onInput={(event) => updateValue(event.currentTarget.value)}
        placeholder={props.placeholder ?? "Write a note…"}
        aria-label={
          props.ariaLabel ?? (typeof props.title === "string" ? props.title : "Quick note")
        }
        lang={
          props.placeholder === undefined ||
          (props.ariaLabel === undefined && typeof props.title !== "string")
            ? "en"
            : undefined
        }
        maxlength={props.maxLength}
        readonly={props.readOnly}
        disabled={props.disabled}
        class="st-quick-note-input"
      />

      <Show when={props.footer !== undefined}>
        <div class="flex shrink-0 items-center justify-between gap-2">{props.footer}</div>
      </Show>
    </section>
  );
}
