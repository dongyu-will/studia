import type { JSX } from "@solidjs/web";
import {
  createTooltipController,
  Tooltip as UiTooltip,
  TooltipArrow as UiTooltipArrow,
  TooltipContent as UiTooltipContent,
  TooltipShortcut as UiTooltipShortcut,
  TooltipTrigger as UiTooltipTrigger,
  type TooltipArrowState,
  type TooltipContentState,
  type TooltipController,
  type TooltipOpenChangeReason,
  type TooltipProps,
  type TooltipShortcutState,
  type TooltipTriggerState,
} from "@ui-sdk/solid/tooltip";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  getOwner,
  omit,
  onCleanup,
  Show,
} from "solid-js";
import { useOptionalStudia } from "../../provider/StudiaProvider";

export { UiTooltip as Tooltip, UiTooltipTrigger as TooltipTrigger };

export type TooltipSide = "top" | "bottom" | "left" | "right";
export type TooltipAlign = "start" | "center" | "end";

const DEFAULT_TOOLTIP_DELAY_MS = 700;

export type TooltipContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiTooltipContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function TooltipContent<Payload = unknown>(props: TooltipContentProps<Payload>) {
  const studia = useOptionalStudia();
  const rest = omit(props, "class");

  return (
    <UiTooltipContent<Payload>
      {...rest}
      {...studia?.scopeAttrs()}
      class={() =>
        props.class
          ? `st-tooltip-content st-popover ${props.class}`
          : "st-tooltip-content st-popover"
      }
    />
  );
}

export interface TooltipShortcutProps extends Omit<
  Parameters<typeof UiTooltipShortcut>[0],
  "class"
> {
  class?: string;
}

export function TooltipShortcut(props: TooltipShortcutProps) {
  const rest = omit(props, "class");
  return (
    <UiTooltipShortcut
      {...rest}
      class={() => (props.class ? `st-tooltip-shortcut ${props.class}` : "st-tooltip-shortcut")}
    />
  );
}

/**
 * Strips button-specific trigger attributes when binding a tooltip trigger
 * to a non-button element (`span`, `h1`, `div`, etc.).
 */
export function nonButtonTooltipProps<T extends Record<string, unknown>>(
  tp: T,
): Omit<T, "type" | "data-slot"> {
  return omit(tp, "type", "data-slot") as unknown as Omit<T, "type" | "data-slot">;
}

function ShortcutList(props: { shortcut?: string; shortcuts?: readonly string[] }) {
  const list = createMemo(() =>
    props.shortcuts && props.shortcuts.length > 0
      ? props.shortcuts
      : props.shortcut
        ? [props.shortcut]
        : [],
  );

  return (
    <Show when={list().length > 0}>
      <span class="inline-flex shrink-0 items-center gap-0.5">
        <For each={list()}>
          {(item, idx) => (
            <>
              <Show when={idx() > 0}>
                <span class="px-0.5 text-[10px] opacity-60" aria-hidden="true">
                  /
                </span>
              </Show>
              <TooltipShortcut shortcut={item} />
            </>
          )}
        </For>
      </span>
    </Show>
  );
}

export interface HintTooltipProps {
  label?: string;
  shortcut?: string;
  shortcuts?: readonly string[];
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  delay?: number;
  closeDelay?: number;
  disabled?: boolean;
  closeOnPress?: boolean;
  type?: "label" | "description";
  onPress?: (event: MouseEvent) => void;
  contentClass?: string;
  render: (props: Record<string, unknown>) => JSX.Element;
}

export function HintTooltip(props: HintTooltipProps) {
  const isDisabled = () => Boolean(props.disabled) || !props.label?.trim();
  const primaryShortcut = () =>
    props.shortcut ?? (props.shortcuts && props.shortcuts[0]) ?? undefined;

  return (
    <UiTooltip
      delay={props.delay ?? DEFAULT_TOOLTIP_DELAY_MS}
      closeDelay={props.closeDelay}
      shortcut={primaryShortcut()}
      disabled={isDisabled()}
      closeOnPress={props.closeOnPress}
      type={props.type}
    >
      <UiTooltipTrigger
        onClick={props.onPress}
        render={(triggerProps) => props.render(triggerProps)}
      />
      <TooltipContent
        side={props.side ?? "top"}
        align={props.align ?? "center"}
        sideOffset={props.sideOffset ?? 6}
        class={props.contentClass}
      >
        <span>{props.label ?? ""}</span>
        <ShortcutList shortcut={props.shortcut} shortcuts={props.shortcuts} />
      </TooltipContent>
    </UiTooltip>
  );
}

export interface SharedTooltipPayload {
  label: string;
  shortcut?: string;
  shortcuts?: readonly string[];
}

export type SharedTooltipController = ReturnType<
  typeof createTooltipController<SharedTooltipPayload>
>;

export function createSharedTooltip(): SharedTooltipController {
  return createTooltipController<SharedTooltipPayload>();
}

export interface SharedTooltipProps {
  controller: SharedTooltipController;
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  delay?: number;
  closeDelay?: number;
  closeOnPress?: boolean;
  type?: "label" | "description";
  contentClass?: string;
  onOpenChange?: TooltipProps["onOpenChange"];
  onOpenChangeComplete?: TooltipProps["onOpenChangeComplete"];
  onContentPointerEnter?: (event: PointerEvent) => void;
  onContentPointerLeave?: (event: PointerEvent) => void;
}

export function SharedTooltip(props: SharedTooltipProps) {
  return (
    <UiTooltip
      controller={props.controller}
      delay={props.delay ?? DEFAULT_TOOLTIP_DELAY_MS}
      closeDelay={props.closeDelay}
      closeOnPress={props.closeOnPress}
      type={props.type}
      onOpenChange={props.onOpenChange}
      onOpenChangeComplete={props.onOpenChangeComplete}
    >
      <TooltipContent<SharedTooltipPayload>
        side={props.side ?? "top"}
        align={props.align ?? "center"}
        sideOffset={props.sideOffset ?? 6}
        class={props.contentClass}
        onPointerEnter={props.onContentPointerEnter}
        onPointerLeave={props.onContentPointerLeave}
      >
        {(state) => (
          <>
            <span>{state.payload?.label ?? ""}</span>
            <ShortcutList shortcut={state.payload?.shortcut} shortcuts={state.payload?.shortcuts} />
          </>
        )}
      </TooltipContent>
    </UiTooltip>
  );
}

export interface DelegatedTooltipOptions {
  /** Milliseconds before pointer hover opens the tooltip. Defaults to 450. */
  openDelay?: number;
  /** Milliseconds before leaving trigger closes the tooltip so pointer can enter it. Defaults to 120. */
  closeDelay?: number;
  /** Detects keyboard-originated focus so clicks/taps never pin a focus tooltip. Defaults to `:focus-visible`. */
  isKeyboardFocus?: (el: HTMLElement) => boolean;
}

export interface DelegatedTooltip {
  controller: SharedTooltipController;
  tooltipProps: Pick<
    SharedTooltipProps,
    "controller" | "onOpenChange" | "onContentPointerEnter" | "onContentPointerLeave"
  >;
  openFromPointer: (
    el: HTMLElement,
    payload: SharedTooltipPayload,
    opts?: { pointerType?: string; validate?: () => boolean },
  ) => void;
  openFromFocus: (
    el: HTMLElement,
    payload: SharedTooltipPayload,
    opts?: { keyboardOnly?: boolean },
  ) => void;
  scheduleClose: (pointerType?: string) => void;
  clear: () => void;
}

function defaultIsKeyboardFocus(el: HTMLElement): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Imperative hover/focus coordinator for delegated SharedTooltip containers
 * (e.g. trees, heatmaps), supporting WCAG 2.2 SC 1.4.13 hover persistence,
 * Escape dismissal reset, touch ignore, and keyboard-only focus triggers.
 */
export function createDelegatedTooltip(options?: DelegatedTooltipOptions): DelegatedTooltip {
  const openDelay = options?.openDelay ?? 450;
  const closeDelay = options?.closeDelay ?? 120;
  const isKeyboardFocus = options?.isKeyboardFocus ?? defaultIsKeyboardFocus;
  const controller = createSharedTooltip();

  let activeEl: HTMLElement | null = null;
  let source: "pointer" | "focus" | null = null;
  let pointerInTooltip = false;
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  const clearOpenTimer = () => {
    if (openTimer !== undefined) {
      clearTimeout(openTimer);
      openTimer = undefined;
    }
  };

  const clearCloseTimer = () => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }
  };

  const resetState = () => {
    clearOpenTimer();
    clearCloseTimer();
    activeEl = null;
    source = null;
    pointerInTooltip = false;
  };

  const clear = () => {
    resetState();
    controller.close();
  };

  const openFromPointer: DelegatedTooltip["openFromPointer"] = (el, payload, opts) => {
    if (opts?.pointerType === "touch") return;
    clearCloseTimer();
    if (source === "focus" && el === activeEl) return;
    if (el === activeEl && (controller.isOpen() || openTimer !== undefined)) return;
    clearOpenTimer();
    activeEl = el;
    source = "pointer";
    if (controller.isOpen()) {
      void controller.open({ anchor: el, payload });
      return;
    }
    openTimer = setTimeout(() => {
      openTimer = undefined;
      if (activeEl === el && el.isConnected && (!opts?.validate || opts.validate())) {
        void controller.open({ anchor: el, payload });
      }
    }, openDelay);
  };

  const openFromFocus: DelegatedTooltip["openFromFocus"] = (el, payload, opts) => {
    if (opts?.keyboardOnly !== false && !isKeyboardFocus(el)) {
      clear();
      return;
    }
    clearOpenTimer();
    clearCloseTimer();
    activeEl = el;
    source = "focus";
    void controller.open({ anchor: el, payload });
  };

  const scheduleClose: DelegatedTooltip["scheduleClose"] = (pointerType) => {
    if (pointerType === "touch") return;
    clearOpenTimer();
    if (source === "focus" || pointerInTooltip) return;
    if (!controller.isOpen()) {
      activeEl = null;
      source = null;
      return;
    }
    clearCloseTimer();
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      if (!pointerInTooltip && source !== "focus") {
        clear();
      }
    }, closeDelay);
  };

  const handleContentPointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointerInTooltip = true;
    clearCloseTimer();
  };

  const handleContentPointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointerInTooltip = false;
    if (source !== "focus") {
      scheduleClose();
    }
  };

  const handleOpenChange: NonNullable<SharedTooltipProps["onOpenChange"]> = (open) => {
    if (!open) {
      resetState();
    }
  };

  if (getOwner()) {
    onCleanup(clear);
  }

  return {
    controller,
    tooltipProps: {
      controller,
      onOpenChange: handleOpenChange,
      onContentPointerEnter: handleContentPointerEnter,
      onContentPointerLeave: handleContentPointerLeave,
    },
    openFromPointer,
    openFromFocus,
    scheduleClose,
    clear,
  };
}

export function SharedTooltipTrigger(props: {
  controller: SharedTooltipController;
  label?: string;
  shortcut?: string;
  shortcuts?: readonly string[];
  onPress?: (event: MouseEvent) => void;
  render: (props: Record<string, unknown>) => JSX.Element;
}) {
  const cleanLabel = () => props.label?.trim() ?? "";

  return (
    <Show
      when={cleanLabel().length > 0}
      fallback={props.render(props.onPress ? { onClick: props.onPress } : {})}
    >
      <UiTooltipTrigger
        controller={props.controller}
        payload={{
          label: cleanLabel(),
          shortcut: props.shortcut,
          shortcuts: props.shortcuts,
        }}
        onClick={props.onPress}
        render={(triggerProps) => props.render(triggerProps)}
      />
    </Show>
  );
}

export function TruncatedTextTooltip(props: {
  label: string;
  side?: TooltipSide;
  align?: TooltipAlign;
  sideOffset?: number;
  delay?: number;
  as?: "span" | "h1" | "div";
  class?: JSX.HTMLAttributes<HTMLElement>["class"];
  contentClass?: string;
  children?: JSX.Element;
}) {
  const [textEl, setTextEl] = createSignal<HTMLElement | undefined>(undefined);
  const [isTruncated, setIsTruncated] = createSignal(false);

  const measureOverflow = (el: HTMLElement | undefined) => {
    if (!el) {
      setIsTruncated(false);
      return;
    }
    setIsTruncated(el.scrollWidth > el.clientWidth);
  };

  createEffect(
    () => [textEl(), props.label] as const,
    ([el]) => {
      measureOverflow(el);
      if (!el) return;

      const cleanups: Array<() => void> = [];
      if (typeof ResizeObserver !== "undefined") {
        const resizeObserver = new ResizeObserver(() => measureOverflow(el));
        resizeObserver.observe(el);
        cleanups.push(() => resizeObserver.disconnect());
      }
      if (typeof MutationObserver !== "undefined") {
        const mutationObserver = new MutationObserver(() => measureOverflow(el));
        mutationObserver.observe(el, {
          characterData: true,
          childList: true,
          subtree: true,
        });
        cleanups.push(() => mutationObserver.disconnect());
      }

      return () => {
        for (const cleanup of cleanups) cleanup();
      };
    },
  );

  const focusableTabIndex = () => (isTruncated() && props.label.trim().length > 0 ? 0 : undefined);

  return (
    <UiTooltip
      delay={props.delay ?? DEFAULT_TOOLTIP_DELAY_MS}
      disabled={!props.label.trim()}
      type="label"
      onOpenChange={(open, details) => {
        const el = textEl();
        if (open && el) {
          const truncated = el.scrollWidth > el.clientWidth;
          setIsTruncated(truncated);
          if (!truncated) {
            details.cancel();
          }
        }
      }}
    >
      <UiTooltipTrigger
        render={(tp) => {
          const clean = nonButtonTooltipProps(tp);
          const refHandler = (el: HTMLElement) => {
            setTextEl(el);
            const tpRef = (clean as { ref?: (el: HTMLElement) => void }).ref;
            if (typeof tpRef === "function") {
              tpRef(el);
            }
          };
          if (props.as === "h1") {
            return (
              <h1
                {...(clean as JSX.HTMLAttributes<HTMLHeadingElement>)}
                ref={refHandler}
                tabindex={focusableTabIndex()}
                class={props.class}
              >
                {props.children ?? props.label}
              </h1>
            );
          }
          if (props.as === "div") {
            return (
              <div
                {...(clean as JSX.HTMLAttributes<HTMLDivElement>)}
                ref={refHandler}
                tabindex={focusableTabIndex()}
                class={props.class}
              >
                {props.children ?? props.label}
              </div>
            );
          }
          return (
            <span
              {...(clean as JSX.HTMLAttributes<HTMLSpanElement>)}
              ref={refHandler}
              tabindex={focusableTabIndex()}
              class={props.class}
            >
              {props.children ?? props.label}
            </span>
          );
        }}
      />
      <TooltipContent
        side={props.side ?? "top"}
        align={props.align ?? "center"}
        sideOffset={props.sideOffset ?? 6}
        class={props.contentClass}
      >
        {props.label}
      </TooltipContent>
    </UiTooltip>
  );
}

export {
  createTooltipController,
  UiTooltipArrow as TooltipArrow,
  type TooltipArrowState,
  type TooltipContentState,
  type TooltipController,
  type TooltipOpenChangeReason,
  type TooltipProps,
  type TooltipShortcutState,
  type TooltipTriggerState,
};
