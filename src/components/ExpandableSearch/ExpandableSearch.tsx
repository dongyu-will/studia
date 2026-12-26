import type { JSX } from "@solidjs/web";
import { Input, InputClear, InputGroup } from "@ui-sdk/solid/input";
import { createEffect, createMemo, createSignal, createUniqueId, Show, untrack } from "solid-js";
import { composeRefs } from "../../internal/compose";
import { Button } from "../Button/Button";
import { HintTooltip } from "../Tooltip/Tooltip";

export interface ExpandableSearchProps {
  value: string;
  onValueChange: (next: string) => void;
  placeholder: string;
  ariaLabel: string;
  clearAriaLabel?: string;
  tooltipLabel?: string;
  shortcut?: string;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
  size?: "sm" | "base" | "md";
  triggerVariant?: "ghost" | "secondary";
  expandedWidthClass?: string;
  icon?: JSX.Element;
  class?: string;
}

const SIZE_CONFIG = {
  sm: {
    height: "h-8.5",
    collapsedWidth: "w-8.5",
    triggerWidth: "w-[calc(2.125rem-2px)]",
    expandedWidth: "w-44 sm:w-56",
  },
  base: {
    height: "h-9",
    collapsedWidth: "w-9",
    triggerWidth: "w-[calc(2.25rem-2px)]",
    expandedWidth: "w-48 sm:w-60",
  },
  md: {
    height: "h-9.5",
    collapsedWidth: "w-9.5",
    triggerWidth: "w-[calc(2.375rem-2px)]",
    expandedWidth: "w-52 sm:w-64",
  },
} as const;

function SearchSvg() {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ClearSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.75em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ExpandableSearch(props: ExpandableSearchProps) {
  const [internalOpen, setInternalOpen] = createSignal(false);
  const [statusAnnouncement, setStatusAnnouncement] = createSignal("");
  const inputId = `st-expandable-search-input-${createUniqueId()}`;
  let inputEl: HTMLInputElement | undefined;
  let triggerEl: HTMLButtonElement | undefined;
  let groupEl: HTMLDivElement | undefined;

  const isControlled = () => props.open !== undefined;
  const isOpen = () => (isControlled() ? Boolean(props.open) : internalOpen());
  const setOpen = (next: boolean) => {
    if (!isControlled()) {
      setInternalOpen(next);
    }
    props.onOpenChange?.(next);
  };
  const hasValue = createMemo(() => props.value.trim().length > 0);
  const isExpanded = () => isOpen() || hasValue();
  const sizeSpec = () => SIZE_CONFIG[props.size ?? "md"];

  createEffect(
    () => isOpen(),
    (open, prev) => {
      if (open && !prev) {
        const rafId = requestAnimationFrame(() => inputEl?.focus());
        return () => cancelAnimationFrame(rafId);
      }
    },
  );

  createEffect(hasValue, (nextHasValue, prevHasValue) => {
    if (prevHasValue && !nextHasValue) {
      setStatusAnnouncement("Search cleared");
      if (untrack(isOpen) && !groupEl?.contains(document.activeElement)) {
        setOpen(false);
      }
    } else if (nextHasValue) {
      setStatusAnnouncement("");
    }
  });

  return (
    <InputGroup
      ref={(el) => {
        groupEl = el;
      }}
      data-expanded={isExpanded() ? "true" : "false"}
      data-trigger-variant={props.triggerVariant ?? "secondary"}
      onFocusOut={(e) => {
        const next = e.relatedTarget as Node | null;
        if (!groupEl?.contains(next) && !props.value.trim()) {
          setOpen(false);
        }
      }}
      class={[
        "st-input-group st-expandable-search relative rounded-lg",
        sizeSpec().height,
        isExpanded()
          ? (props.expandedWidthClass ?? sizeSpec().expandedWidth)
          : sizeSpec().collapsedWidth,
        props.class,
      ]}
    >
      <HintTooltip
        label={props.tooltipLabel ?? props.ariaLabel}
        shortcut={props.shortcut}
        side="bottom"
        disabled={isExpanded()}
        onPress={() => {
          if (!isExpanded()) {
            setOpen(true);
          }
          inputEl?.focus();
        }}
        render={(tp) => (
          <Button
            unstyled
            {...tp}
            ref={composeRefs(tp.ref as ((el: HTMLButtonElement) => void) | undefined, (el) => {
              triggerEl = el;
            })}
            type="button"
            aria-label={props.ariaLabel}
            aria-expanded={isExpanded() ? "true" : "false"}
            aria-controls={inputId}
            tabindex={isExpanded() ? -1 : 0}
            class={[
              "st-plain-button inline-flex! h-full! shrink-0 cursor-pointer items-center! justify-center! rounded-lg! bg-transparent! p-0! text-st-muted shadow-none! transition-colors hover:text-st-foreground",
              sizeSpec().triggerWidth,
              isExpanded() ? "text-st-subtle-foreground" : "",
            ]}
          >
            <Show when={props.icon !== undefined} fallback={<SearchSvg />}>
              {props.icon}
            </Show>
          </Button>
        )}
      />

      <Input
        ref={(el) => {
          inputEl = el;
        }}
        id={inputId}
        type="search"
        aria-label={props.ariaLabel}
        inert={!isExpanded()}
        aria-hidden={!isExpanded() ? "true" : undefined}
        tabindex={isExpanded() ? 0 : -1}
        value={props.value}
        onValueChange={(v) => props.onValueChange(v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            props.onValueChange("");
            setOpen(false);
            if (triggerEl) {
              triggerEl.focus();
            } else {
              inputEl?.blur();
            }
          }
        }}
        placeholder={props.placeholder}
        class={[
          "st-input text-xs transition-opacity duration-150",
          sizeSpec().height,
          isExpanded() ? "opacity-100" : "pointer-events-none opacity-0",
        ]}
      />

      <InputClear
        aria-label={props.clearAriaLabel ?? "Clear search"}
        class={isExpanded() ? "st-input-clear st-focus-ring" : "st-input-clear hidden!"}
      >
        <ClearSvg />
      </InputClear>
      <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {statusAnnouncement()}
      </span>
    </InputGroup>
  );
}
