import { Button as UiButton } from "@ui-sdk/solid/button";
import type { ComponentProps, Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  Match,
  omit,
  Show,
  Switch,
  useContext,
} from "solid-js";
import { composeRefs } from "../optics";
import {
  ensureOptionLayoutFontsTracked,
  measureOptionListMinTwoColWidth,
  optionLayoutFontsVersion,
  resolveAdaptiveOptionColumns,
  type OptionColumnsMode,
} from "./optionLayout";
import {
  resolveOptionStatus,
  toggleOptionSelection,
  type OptionSelectionMode,
  type OptionStatus,
} from "./state";

type UiButtonProps = ComponentProps<typeof UiButton>;

interface RegisteredOption {
  value: string;
  disabled: boolean;
}

interface OptionListContextValue {
  mode: Accessor<OptionSelectionMode>;
  selected: Accessor<readonly string[]>;
  revealed: Accessor<boolean>;
  correctValues: Accessor<readonly string[] | undefined>;
  disabled: Accessor<boolean>;
  tabStopValue: Accessor<string | null>;
  register: (entry: RegisteredOption) => () => void;
  toggle: (value: string) => void;
}

const OptionListContext = createContext<OptionListContextValue>({
  mode: () => "single",
  selected: () => [],
  revealed: () => false,
  correctValues: () => undefined,
  disabled: () => false,
  tabStopValue: () => null,
  register: () => () => {},
  toggle: () => {},
});

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.8em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.8em]"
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

export interface OptionListProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  mode?: OptionSelectionMode;
  columns?: OptionColumnsMode;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  revealed?: boolean;
  correctValues?: readonly string[];
  disabled?: boolean;
  deselectable?: boolean;
  selectOnArrowNavigation?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function OptionList(props: OptionListProps) {
  let listEl: HTMLDivElement | undefined;
  const [internalValue, setInternalValue] = createSignal<string[]>(
    props.defaultValue ? [...props.defaultValue] : [],
  );
  const [focusedValue, setFocusedValue] = createSignal<string | null>(null);
  const [registered, setRegistered] = createSignal<RegisteredOption[]>([]);
  const [containerWidth, setContainerWidth] = createSignal(0);
  const [minTwoColWidth, setMinTwoColWidth] = createSignal<number | null>(null);
  const [contentVersion, setContentVersion] = createSignal(0);

  const mode = createMemo<OptionSelectionMode>(() => props.mode ?? "single");
  const isAutoColumns = createMemo(() => props.columns === "auto");
  const resolvedColumns = createMemo<1 | 2>(() =>
    isAutoColumns()
      ? resolveAdaptiveOptionColumns(containerWidth(), minTwoColWidth())
      : props.columns === 2
        ? 2
        : 1,
  );
  const selected = createMemo<readonly string[]>(() =>
    props.value !== undefined ? props.value : internalValue(),
  );
  const revealed = createMemo(() => Boolean(props.revealed));
  const correctValues = createMemo(() => props.correctValues);
  const disabled = createMemo(() => Boolean(props.disabled));

  const register = (entry: RegisteredOption) => {
    setRegistered((prev) => [...prev, entry]);
    return () => {
      setRegistered((prev) => prev.filter((item) => item !== entry));
    };
  };

  const tabStopValue = createMemo<string | null>(() => {
    if (mode() !== "single") return null;
    const enabledItems = registered().filter((item) => !item.disabled);
    if (enabledItems.length === 0) return null;
    const focused = focusedValue();
    if (focused && enabledItems.some((item) => item.value === focused)) {
      return focused;
    }
    const active = enabledItems.find((item) => selected().includes(item.value));
    return active ? active.value : enabledItems[0].value;
  });

  const toggle = (optionValue: string) => {
    if (disabled()) return;
    setFocusedValue(optionValue);
    const next = toggleOptionSelection(
      selected(),
      optionValue,
      mode(),
      Boolean(props.deselectable),
    );
    if (props.value === undefined) {
      setInternalValue(next);
    }
    props.onValueChange?.(next);
  };

  const handleKeyDown = (
    event: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element },
  ) => {
    if (Array.isArray(props.onKeyDown)) {
      const [handler, data] = props.onKeyDown;
      (
        handler as (
          d: unknown,
          ev: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element },
        ) => void
      )(data, event);
    } else if (typeof props.onKeyDown === "function") {
      props.onKeyDown(event);
    }
    if (event.defaultPrevented || mode() !== "single" || !listEl) return;

    const direction =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : event.key === "Home"
            ? "home"
            : event.key === "End"
              ? "end"
              : null;
    if (direction === null) return;

    const buttons = Array.from(
      listEl.querySelectorAll<HTMLButtonElement>("[data-option-value]:not(:disabled)"),
    );
    if (buttons.length === 0) return;

    const currentIdx = buttons.findIndex((btn) => btn === document.activeElement);
    let targetIdx = 0;
    if (direction === "home") {
      targetIdx = 0;
    } else if (direction === "end") {
      targetIdx = buttons.length - 1;
    } else if (currentIdx === -1) {
      targetIdx = direction > 0 ? 0 : buttons.length - 1;
    } else {
      targetIdx = (currentIdx + direction + buttons.length) % buttons.length;
    }

    const nextBtn = buttons[targetIdx];
    const nextVal = nextBtn?.getAttribute("data-option-value");
    if (!nextBtn || !nextVal) return;

    event.preventDefault();
    setFocusedValue(nextVal);
    nextBtn.focus();
    if (props.selectOnArrowNavigation !== false && !disabled()) {
      toggle(nextVal);
    }
  };

  const handleFocusOut = (
    event: FocusEvent & { currentTarget: HTMLDivElement; target: Element },
  ) => {
    if (Array.isArray(props.onFocusOut)) {
      const [handler, data] = props.onFocusOut;
      (
        handler as (
          d: unknown,
          ev: FocusEvent & { currentTarget: HTMLDivElement; target: Element },
        ) => void
      )(data, event);
    } else if (typeof props.onFocusOut === "function") {
      props.onFocusOut(event);
    }
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setFocusedValue(null);
    }
  };

  createEffect(
    () => isAutoColumns(),
    (auto) => {
      if (!auto || !listEl) {
        setContainerWidth(0);
        return;
      }
      ensureOptionLayoutFontsTracked();
      const el = listEl;
      const syncWidth = (rawWidth: number) => {
        const next = Math.round(rawWidth);
        setContainerWidth((prev) => (prev === next ? prev : next));
      };
      syncWidth(el.getBoundingClientRect().width);

      let resizeObserver: ResizeObserver | undefined;
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            syncWidth(entry.contentRect.width);
          }
        });
        resizeObserver.observe(el);
      }

      let mutationObserver: MutationObserver | undefined;
      if (typeof MutationObserver !== "undefined") {
        mutationObserver = new MutationObserver(() => {
          setContentVersion((v) => v + 1);
        });
        mutationObserver.observe(el, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }

      return () => {
        resizeObserver?.disconnect();
        mutationObserver?.disconnect();
      };
    },
  );

  createEffect(
    () => ({
      auto: isAutoColumns(),
      count: registered().length,
      hasWidth: containerWidth() > 0,
      fontGen: optionLayoutFontsVersion(),
      contentGen: contentVersion(),
    }),
    ({ auto, count, hasWidth }) => {
      if (!auto) {
        setMinTwoColWidth(null);
        return;
      }
      if (count < 2) {
        setMinTwoColWidth(Number.POSITIVE_INFINITY);
        return;
      }
      if (!hasWidth || !listEl) return;

      let cancelled = false;
      let rafId = 0;

      const applyMeasured = () => {
        if (cancelled || !listEl) return false;
        const measured = measureOptionListMinTwoColWidth(listEl);
        if (measured === null) return false;
        setMinTwoColWidth(measured);
        return true;
      };

      queueMicrotask(() => {
        if (cancelled || applyMeasured()) return;
        rafId = requestAnimationFrame(() => {
          applyMeasured();
        });
      });

      return () => {
        cancelled = true;
        if (rafId) cancelAnimationFrame(rafId);
      };
    },
  );

  const rest = omit(
    props,
    "mode",
    "columns",
    "value",
    "defaultValue",
    "onValueChange",
    "revealed",
    "correctValues",
    "disabled",
    "deselectable",
    "selectOnArrowNavigation",
    "class",
    "children",
    "onKeyDown",
    "onFocusOut",
    "ref",
  );

  return (
    <OptionListContext
      value={{
        mode,
        selected,
        revealed,
        correctValues,
        disabled,
        tabStopValue,
        register,
        toggle,
      }}
    >
      <div
        {...rest}
        ref={composeRefs(props.ref, (el) => {
          listEl = el;
        })}
        role={props.role ?? (mode() === "single" ? "radiogroup" : "group")}
        data-slot="option-list"
        data-mode={mode()}
        data-columns={resolvedColumns()}
        data-columns-mode={isAutoColumns() ? "auto" : undefined}
        data-revealed={revealed() ? "true" : undefined}
        onKeyDown={handleKeyDown}
        onFocusOut={handleFocusOut}
        class={props.class ? `st-option-list ${props.class}` : "st-option-list"}
      >
        {props.children}
      </div>
    </OptionListContext>
  );
}

export interface OptionItemProps extends Omit<UiButtonProps, "class" | "children" | "value"> {
  value: string;
  label: string;
  status?: OptionStatus;
  statusLabels?: Partial<Record<"correct" | "incorrect" | "missed", string>>;
  shortcut?: string;
  trailing?: JSX.Element;
  class?: string;
  children?: JSX.Element;
}

export function OptionItem(props: OptionItemProps) {
  const ctx = useContext(OptionListContext);
  const rest = omit(
    props,
    "value",
    "label",
    "status",
    "statusLabels",
    "shortcut",
    "trailing",
    "class",
    "children",
    "disabled",
    "onClick",
    "tabindex",
  );

  const isSelected = createMemo(() => ctx.selected().includes(props.value));
  const isDisabled = createMemo(() => Boolean(props.disabled || ctx.disabled()));
  const status = createMemo<OptionStatus>(() => {
    if (props.status !== undefined) return props.status;
    return resolveOptionStatus({
      value: props.value,
      selected: ctx.selected(),
      correctValues: ctx.correctValues(),
      revealed: ctx.revealed(),
    });
  });

  createEffect(
    () => ({ value: props.value, disabled: isDisabled() }),
    (entry) => ctx.register(entry),
  );

  const statusText = createMemo(() => {
    switch (status()) {
      case "correct":
        return props.statusLabels?.correct ?? "正确";
      case "incorrect":
        return props.statusLabels?.incorrect ?? "错选";
      case "missed":
        return props.statusLabels?.missed ?? "漏选";
      default:
        return undefined;
    }
  });

  return (
    <UiButton
      {...rest}
      role={ctx.mode() === "single" ? "radio" : "checkbox"}
      aria-checked={isSelected() ? "true" : "false"}
      tabindex={
        props.tabindex ??
        (ctx.mode() === "single" ? (ctx.tabStopValue() === props.value ? 0 : -1) : undefined)
      }
      disabled={isDisabled()}
      data-slot="option-item"
      data-option-value={props.value}
      data-status={status()}
      data-selected={isSelected() ? "true" : undefined}
      data-revealed={ctx.revealed() ? "true" : undefined}
      onClick={(event, ...args) => {
        if (Array.isArray(props.onClick)) {
          const [handler, data] = props.onClick;
          (handler as (d: unknown, ev: MouseEvent, ...rest: unknown[]) => void)(
            data,
            event,
            ...args,
          );
        } else if (typeof props.onClick === "function") {
          (props.onClick as (ev: MouseEvent, ...rest: unknown[]) => void)(event, ...args);
        }
        if (event.defaultPrevented || isDisabled()) return;
        ctx.toggle(props.value);
      }}
      class={() =>
        props.class ? `st-option-item st-focus-ring ${props.class}` : "st-option-item st-focus-ring"
      }
    >
      <span aria-hidden="true" class="st-option-marker">
        <Switch fallback={props.label}>
          <Match when={status() === "correct"}>
            <CheckIcon />
          </Match>
          <Match when={status() === "incorrect"}>
            <CrossIcon />
          </Match>
          <Match when={status() === "missed"}>
            <CheckIcon />
          </Match>
        </Switch>
      </span>

      <span class="st-option-content">{props.children}</span>

      <Show when={props.trailing !== undefined || statusText() !== undefined || props.shortcut}>
        <span class="st-option-trailing">
          <Show when={statusText()}>
            <span class="st-option-status-text">{statusText()}</span>
          </Show>
          {props.trailing}
          <Show when={props.shortcut && !ctx.revealed()}>
            <kbd class="st-study-kbd">{props.shortcut}</kbd>
          </Show>
        </span>
      </Show>
    </UiButton>
  );
}
