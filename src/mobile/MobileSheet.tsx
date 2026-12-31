import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import {
  Sheet,
  SheetBackdrop,
  SheetContent,
  SheetHandle,
  SheetTitle,
  type SheetContentProps,
  type SheetProps,
} from "../components/Sheet/Sheet";

export interface MobileSheetProps {
  open: boolean;
  onOpenChange: (
    next: boolean,
    details?: Parameters<NonNullable<SheetProps["onOpenChange"]>>[1],
  ) => void;
  ariaLabel: string;
  title?: JSX.Element | string;
  subtitle?: JSX.Element | string;
  titleAction?: JSX.Element;
  expandable?: boolean;
  handleAriaLabel?: string;
  /** Controls modal isolation (`aria-modal`, outside `inert`, scroll lock). Defaults to `true`. */
  modal?: SheetProps["modal"];
  /** Initial focus target forwarded to `SheetContent`. Defaults to `"content"`. */
  initialFocus?: SheetContentProps["initialFocus"];
  finalFocus?: () => HTMLElement | undefined;
  class?: string;
  /** Additional classes for the scrollable content below the fixed heading. */
  bodyClass?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  children: JSX.Element;
}

/** Standard bottom-sheet presentation for mobile views with grabber, safe-area scroll body, and optional snap expansion. */
export function MobileSheet(props: MobileSheetProps) {
  return (
    <Sheet
      side="bottom"
      modal={props.modal ?? true}
      expandable={props.expandable}
      open={props.open}
      onOpenChange={props.onOpenChange}
      physics={{ response: 0.28, dampingRatio: 1 }}
    >
      <SheetBackdrop />
      <SheetContent
        hideHandle
        aria-label={props.ariaLabel}
        initialFocus={props.initialFocus ?? "content"}
        finalFocus={props.finalFocus}
        class={["st-mobile-sheet-surface st-sheet-inset", props.class ?? ""]}
      >
        <Show
          when={props.expandable}
          fallback={<div class="st-sheet-grabber" aria-hidden="true" />}
        >
          <SheetHandle
            aria-label={props.handleAriaLabel ?? "调整面板高度"}
            lang={props.handleAriaLabel === undefined ? "zh-CN" : undefined}
          />
        </Show>

        <div class="st-sheet-heading flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1">
            <Show
              when={props.title}
              fallback={<SheetTitle class="sr-only">{props.ariaLabel}</SheetTitle>}
            >
              <SheetTitle class="truncate">{props.title}</SheetTitle>
            </Show>
            <Show when={props.subtitle}>
              <p class="mt-0.5 truncate text-xs text-st-muted tabular-nums">{props.subtitle}</p>
            </Show>
          </div>
          {props.titleAction}
        </div>

        <div class={["st-sheet-body", props.bodyClass]}>{props.children}</div>
      </SheetContent>
    </Sheet>
  );
}
