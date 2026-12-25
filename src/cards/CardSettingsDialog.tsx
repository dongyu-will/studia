import type { JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../components/Dialog/Dialog";

export interface CardSettingsDialogRenderContext {
  close: () => void;
}

export interface CardSettingsDialogProps {
  title: JSX.Element;
  description?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Custom trigger element. Omit for the default subtle gear icon button;
   * pass `null` when controlling `open` externally (e.g. clicking the whole card).
   */
  trigger?: JSX.Element | null;
  triggerAriaLabel?: string;
  triggerTitle?: string;
  triggerClass?: string;
  contentClass?: string;
  closeLabel?: string;
  showCloseButton?: boolean;
  doneLabel?: JSX.Element;
  resetLabel?: JSX.Element;
  resetDisabled?: boolean;
  onReset?: () => void;
  footer?: JSX.Element;
  children?: JSX.Element | ((ctx: CardSettingsDialogRenderContext) => JSX.Element);
}

export interface CardSettingsFieldProps {
  label: JSX.Element;
  description?: JSX.Element;
  inline?: boolean;
  class?: string;
  children?: JSX.Element;
}

const CARD_INTERACTIVE_SELECTOR =
  'button, a[href], input, textarea, select, label, [role="button"], [role="checkbox"], [role="gridcell"], [contenteditable="true"], [data-card-click-ignore]';

/**
 * Returns `true` when an event target resides inside a nested interactive control
 * within a card, so direct card clicks do not hijack buttons, inputs, or grid cells.
 */
export function isCardInteractiveTarget(
  target: EventTarget | null,
  cardRoot?: EventTarget | null,
): boolean {
  if (!target || typeof (target as Element).closest !== "function") return false;
  const hit = (target as Element).closest(CARD_INTERACTIVE_SELECTOR);
  if (!hit) return false;
  return hit !== cardRoot;
}

function SettingsGearSvg() {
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
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

/**
 * Reusable card-level settings dialog with an optional built-in header gear trigger.
 */
export function CardSettingsDialog(props: CardSettingsDialogProps) {
  const [internalOpen, setInternalOpen] = createSignal<boolean>((prev) =>
    prev === undefined ? Boolean(props.defaultOpen) : prev,
  );
  const isControlled = () => props.open !== undefined;
  const isOpen = () => (isControlled() ? Boolean(props.open) : internalOpen());

  function setOpen(next: boolean) {
    if (!isControlled()) {
      setInternalOpen(next);
    }
    props.onOpenChange?.(next);
  }

  function close() {
    setOpen(false);
  }

  const resolvedTriggerAriaLabel = () =>
    props.triggerAriaLabel ?? (typeof props.title === "string" ? props.title : "Card settings");

  const hasDefaultFooter = () =>
    props.footer === undefined && (props.onReset !== undefined || props.doneLabel !== undefined);

  const renderedBody = () => {
    const body = props.children;
    if (typeof body === "function") {
      return (body as (ctx: CardSettingsDialogRenderContext) => JSX.Element)({ close });
    }
    return body;
  };

  return (
    <>
      <Show when={props.trigger !== null}>
        <Show
          when={props.trigger === undefined}
          fallback={
            <span
              data-bento-ignore=""
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(true);
              }}
            >
              {props.trigger}
            </span>
          }
        >
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            data-card-settings-trigger=""
            data-bento-ignore=""
            aria-haspopup="dialog"
            aria-expanded={isOpen() ? "true" : "false"}
            aria-label={resolvedTriggerAriaLabel()}
            title={props.triggerTitle ?? resolvedTriggerAriaLabel()}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              setOpen(true);
            }}
            class={["st-card-settings-trigger", props.triggerClass]}
          >
            <SettingsGearSvg />
          </Button>
        </Show>
      </Show>

      <Dialog open={isOpen()} onOpenChange={setOpen}>
        <DialogBackdrop />
        <DialogContent
          class={
            props.contentClass
              ? `st-card-settings-dialog ${props.contentClass}`
              : "st-card-settings-dialog"
          }
        >
          <div
            class={
              props.description !== undefined
                ? "flex items-start justify-between gap-2"
                : "flex items-center justify-between gap-2"
            }
          >
            <div class="min-w-0">
              <DialogTitle>{props.title}</DialogTitle>
              <Show when={props.description !== undefined}>
                <DialogDescription class="mt-0.5">{props.description}</DialogDescription>
              </Show>
            </div>
            <Show when={props.showCloseButton !== false}>
              <DialogClose
                icon
                aria-label={props.closeLabel ?? "Close"}
                lang={props.closeLabel === undefined ? "en" : undefined}
              />
            </Show>
          </div>

          <div class="st-card-settings-body">{renderedBody()}</div>

          <Show when={props.footer !== undefined}>
            <div class="st-card-settings-footer">{props.footer}</div>
          </Show>

          <Show when={hasDefaultFooter()}>
            <div class="st-card-settings-footer">
              <Show when={props.onReset !== undefined} fallback={<span />}>
                <Button
                  variant="ghost"
                  size="sm"
                  lang={props.resetLabel === undefined ? "en" : undefined}
                  disabled={props.resetDisabled}
                  onClick={() => props.onReset?.()}
                >
                  {props.resetLabel ?? "Reset"}
                </Button>
              </Show>
              <Button
                variant="primary"
                size="sm"
                lang={props.doneLabel === undefined ? "en" : undefined}
                onClick={close}
              >
                {props.doneLabel ?? "Done"}
              </Button>
            </div>
          </Show>
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * Structured setting row for use inside `CardSettingsDialog`.
 */
export function CardSettingsField(props: CardSettingsFieldProps) {
  return (
    <div
      data-slot="card-settings-field"
      class={[
        "st-card-settings-field",
        props.inline ? "flex items-center justify-between gap-2" : "flex flex-col gap-1",
        props.class,
      ]}
    >
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="text-xs font-medium text-st-foreground">{props.label}</span>
        <Show when={props.description !== undefined}>
          <span class="text-[11px] leading-snug text-st-subtle-foreground">
            {props.description}
          </span>
        </Show>
      </div>
      <div class={props.inline ? "shrink-0" : "min-w-0"}>{props.children}</div>
    </div>
  );
}
