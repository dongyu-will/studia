import type { ChangeSource } from "@ui-sdk/core";
import type { ButtonActionDetails, ButtonProps as UiButtonProps } from "@ui-sdk/solid/button";
import { Checkbox, CheckboxGroup } from "@ui-sdk/solid/checkbox";
import type { PartProps } from "@ui-sdk/solid/primitive";
import { Radio, RadioGroup } from "@ui-sdk/solid/radio";
import type { JSX } from "@solidjs/web";
import type { Accessor } from "solid-js";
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
  getCachedOptionMinTwoColWidth,
  isOptionLayoutFontsReady,
  measureOptionListMinTwoColWidth,
  optionLayoutFontsVersion,
  resolveAdaptiveOptionColumns,
  setCachedOptionMinTwoColWidth,
  type OptionColumnsMode,
} from "./optionLayout";
import { resolveOptionStatus, type OptionSelectionMode, type OptionStatus } from "./state";

interface OptionListContextValue {
  inList: Accessor<boolean>;
  mode: Accessor<OptionSelectionMode>;
  selected: Accessor<readonly string[]>;
  revealed: Accessor<boolean>;
  correctValues: Accessor<readonly string[] | undefined>;
  disabled: Accessor<boolean>;
  deselectable: Accessor<boolean>;
  selectSingle: (value: string) => void;
  clearSingleSelection: () => void;
}

const OptionListContext = createContext<OptionListContextValue>({
  inList: () => false,
  mode: () => "single",
  selected: () => [],
  revealed: () => false,
  correctValues: () => undefined,
  disabled: () => false,
  deselectable: () => false,
  selectSingle: () => {},
  clearSingleSelection: () => {},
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

function resolveActionSource(event: MouseEvent): ChangeSource {
  if (!event.isTrusted) return "programmatic";
  if (event.detail === 0) return "keyboard";
  const pointerType = (event as PointerEvent).pointerType;
  if (pointerType === "touch" || pointerType === "pen" || pointerType === "mouse") {
    return pointerType;
  }
  return "mouse";
}

function invokeOptionClick(
  handler: UiButtonProps["onClick"] | undefined,
  event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element },
) {
  if (!handler) return;
  const details: ButtonActionDetails = { source: resolveActionSource(event) };
  if (Array.isArray(handler)) {
    const [fn, data] = handler;
    (
      fn as (
        d: unknown,
        ev: MouseEvent & { currentTarget: HTMLButtonElement; target: Element },
        det: ButtonActionDetails,
      ) => void
    )(data, event, details);
    return;
  }
  if (typeof handler === "function") {
    handler(event, details);
  }
}

function invokeKeyDown<El extends HTMLElement>(
  handler: JSX.EventHandlerUnion<El, KeyboardEvent> | undefined,
  event: KeyboardEvent & { currentTarget: El; target: Element },
) {
  if (!handler) return;
  if (Array.isArray(handler)) {
    const [fn, data] = handler;
    (fn as (d: unknown, ev: KeyboardEvent & { currentTarget: El; target: Element }) => void)(
      data,
      event,
    );
    return;
  }
  if (typeof handler === "function") {
    handler(event);
  }
}

export interface OptionListProps extends Omit<
  PartProps<"div">,
  "class" | "style" | "children" | "onChange" | "onSelect"
> {
  mode?: OptionSelectionMode;
  columns?: OptionColumnsMode;
  cacheKey?: string;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  revealed?: boolean;
  correctValues?: readonly string[];
  disabled?: boolean;
  deselectable?: boolean;
  selectOnArrowNavigation?: boolean;
  style?: JSX.CSSProperties | string;
  class?: string;
  children?: JSX.Element;
}

export function OptionList(props: OptionListProps) {
  const [listEl, setListEl] = createSignal<HTMLDivElement | undefined>(undefined);
  const [internalValue, setInternalValue] = createSignal<string[]>(
    props.defaultValue ? [...props.defaultValue] : [],
  );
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
  const deselectable = createMemo(() => Boolean(props.deselectable));

  const commitValue = (next: string[]) => {
    if (disabled()) return;
    if (props.value === undefined) {
      setInternalValue(next);
    }
    props.onValueChange?.(next);
  };

  const selectSingle = (optionValue: string) => {
    commitValue([optionValue]);
  };

  const clearSingleSelection = () => {
    commitValue([]);
  };

  const handleSingleGroupKeyDown = (
    event: KeyboardEvent & { currentTarget: HTMLDivElement; target: Element },
  ) => {
    invokeKeyDown(props.onKeyDown, event);
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      (event.key !== "Home" && event.key !== "End")
    ) {
      return;
    }
    const el = listEl();
    if (!el) return;
    const buttons = Array.from(
      el.querySelectorAll<HTMLButtonElement>(
        "[data-option-value]:not(:disabled):not([data-disabled])",
      ),
    );
    if (buttons.length === 0) return;
    const targetBtn = event.key === "Home" ? buttons[0] : buttons[buttons.length - 1];
    const targetVal = targetBtn?.getAttribute("data-option-value");
    if (!targetBtn || !targetVal) return;
    event.preventDefault();
    targetBtn.focus();
    if (props.selectOnArrowNavigation !== false && !disabled()) {
      selectSingle(targetVal);
    }
  };

  // Scope cached width thresholds by revealed state because revealed status labels
  // swap out compact shortcut badges and widen option trailing chrome.
  const effectiveCacheKey = createMemo(() => {
    if (!props.cacheKey) return undefined;
    return revealed() ? `${props.cacheKey}\0revealed` : props.cacheKey;
  });

  createEffect(
    () => ({ auto: isAutoColumns(), el: listEl() }),
    ({ auto, el }) => {
      if (!auto || !el) {
        setContainerWidth(0);
        return;
      }
      ensureOptionLayoutFontsTracked();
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

  let prevCacheKey: string | undefined;
  let prevContentGen = -1;
  let prevFontGen = -1;

  createEffect(
    () => ({
      auto: isAutoColumns(),
      el: listEl(),
      cacheKey: effectiveCacheKey(),
      hasWidth: containerWidth() > 0,
      fontGen: optionLayoutFontsVersion(),
      contentGen: contentVersion(),
    }),
    ({ auto, el, cacheKey, hasWidth, fontGen, contentGen }) => {
      if (!auto) {
        prevCacheKey = undefined;
        prevContentGen = -1;
        prevFontGen = -1;
        setMinTwoColWidth(null);
        return;
      }

      const keyChanged = cacheKey !== prevCacheKey;
      const domOrFontChanged =
        !keyChanged && (contentGen !== prevContentGen || fontGen !== prevFontGen);
      prevCacheKey = cacheKey;
      prevContentGen = contentGen;
      prevFontGen = fontGen;

      if (cacheKey && !domOrFontChanged) {
        const cached = getCachedOptionMinTwoColWidth(cacheKey);
        if (cached !== undefined) {
          setMinTwoColWidth(cached);
          return;
        }
      }
      if (keyChanged) {
        setMinTwoColWidth(null);
      }
      if (!hasWidth || !el) return;

      let cancelled = false;
      let rafId = 0;

      const applyMeasured = () => {
        if (cancelled) return false;
        const measured = measureOptionListMinTwoColWidth(el);
        if (measured === null) return false;
        if (cacheKey && isOptionLayoutFontsReady()) {
          setCachedOptionMinTwoColWidth(cacheKey, measured);
        }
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
    "cacheKey",
    "value",
    "defaultValue",
    "onValueChange",
    "revealed",
    "correctValues",
    "disabled",
    "deselectable",
    "selectOnArrowNavigation",
    "onKeyDown",
    "class",
    "children",
    "ref",
  );

  const groupClass = createMemo(() =>
    props.class ? `st-option-list ${props.class}` : "st-option-list",
  );

  return (
    <OptionListContext
      value={{
        inList: () => true,
        mode,
        selected,
        revealed,
        correctValues,
        disabled,
        deselectable,
        selectSingle,
        clearSingleSelection,
      }}
    >
      <Show
        when={mode() === "single"}
        fallback={
          <CheckboxGroup<string>
            {...rest}
            ref={composeRefs(props.ref, setListEl)}
            value={[...selected()]}
            disabled={disabled()}
            onKeyDown={props.onKeyDown}
            onValueChange={(next) => commitValue(next)}
            data-mode={mode()}
            data-columns={resolvedColumns()}
            data-columns-mode={isAutoColumns() ? "auto" : undefined}
            data-revealed={revealed() ? "true" : undefined}
            class={groupClass()}
          >
            {props.children}
          </CheckboxGroup>
        }
      >
        <RadioGroup<string>
          {...rest}
          ref={composeRefs(props.ref, setListEl)}
          value={selected()[0] ?? null}
          disabled={disabled()}
          onKeyDown={handleSingleGroupKeyDown}
          onValueChange={(next, details) => {
            if (details.reason === "list-navigation" && props.selectOnArrowNavigation === false) {
              details.cancel();
              return;
            }
            commitValue(next === null ? [] : [next]);
          }}
          data-mode={mode()}
          data-columns={resolvedColumns()}
          data-columns-mode={isAutoColumns() ? "auto" : undefined}
          data-revealed={revealed() ? "true" : undefined}
          class={groupClass()}
        >
          {props.children}
        </RadioGroup>
      </Show>
    </OptionListContext>
  );
}

export interface OptionItemProps extends Omit<
  PartProps<"button">,
  "class" | "style" | "children" | "value" | "name" | "form" | "onChange" | "onSelect" | "onClick"
> {
  value: string;
  label: string;
  status?: OptionStatus;
  statusLabels?: Partial<Record<"correct" | "incorrect" | "missed", string>>;
  shortcut?: string;
  trailing?: JSX.Element;
  onClick?: UiButtonProps["onClick"];
  style?: JSX.CSSProperties | string;
  class?: string;
  children?: JSX.Element;
}

function OptionItemBody(props: {
  label: string;
  status: OptionStatus;
  statusText: string | undefined;
  shortcut: string | undefined;
  revealed: boolean;
  trailing: JSX.Element | undefined;
  children: JSX.Element | undefined;
}) {
  return (
    <>
      <span aria-hidden="true" class="st-option-marker">
        <Switch fallback={props.label}>
          <Match when={props.status === "correct"}>
            <CheckIcon />
          </Match>
          <Match when={props.status === "incorrect"}>
            <CrossIcon />
          </Match>
          <Match when={props.status === "missed"}>
            <CheckIcon />
          </Match>
        </Switch>
      </span>

      <span class="st-option-content">{props.children}</span>

      <Show when={props.trailing !== undefined || props.statusText !== undefined || props.shortcut}>
        <span class="st-option-trailing">
          <Show when={props.statusText}>
            <span class="st-option-status-text">{props.statusText}</span>
          </Show>
          {props.trailing}
          <Show when={props.shortcut && !props.revealed}>
            <kbd class="st-study-kbd">{props.shortcut}</kbd>
          </Show>
        </span>
      </Show>
    </>
  );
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
    "onKeyDown",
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

  const itemClass = createMemo(() =>
    props.class ? `st-option-item st-focus-ring ${props.class}` : "st-option-item st-focus-ring",
  );

  const handleRadioClick = (
    event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element },
  ) => {
    invokeOptionClick(props.onClick, event);
    if (!event.defaultPrevented && !isDisabled() && ctx.deselectable() && isSelected()) {
      event.preventDefault();
      ctx.clearSingleSelection();
    }
  };

  const handleRadioKeyDown = (
    event: KeyboardEvent & { currentTarget: HTMLButtonElement; target: Element },
  ) => {
    invokeKeyDown(props.onKeyDown, event);
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.key !== "Enter"
    ) {
      return;
    }
    // Intercept Enter on the radio button before UI SDK treats it as implicit form submission.
    event.preventDefault();
    if (event.repeat || isDisabled()) return;
    if (ctx.deselectable() && isSelected()) {
      ctx.clearSingleSelection();
    } else {
      ctx.selectSingle(props.value);
    }
  };

  const handleOptionClick = (
    event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element },
  ) => {
    invokeOptionClick(props.onClick, event);
  };

  return (
    <Switch
      fallback={
        <button
          type="button"
          {...rest}
          role={ctx.mode() === "single" ? "radio" : "checkbox"}
          aria-checked={isSelected() ? "true" : "false"}
          disabled={isDisabled()}
          data-option-value={props.value}
          data-status={status()}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={props.onKeyDown}
          onClick={handleOptionClick}
          class={itemClass()}
        >
          <OptionItemBody
            label={props.label}
            status={status()}
            statusText={statusText()}
            shortcut={props.shortcut}
            revealed={ctx.revealed()}
            trailing={props.trailing}
            children={props.children}
          />
        </button>
      }
    >
      <Match when={ctx.inList() && ctx.mode() === "single"}>
        <Radio
          {...rest}
          value={props.value}
          disabled={isDisabled()}
          data-option-value={props.value}
          data-status={status()}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={handleRadioKeyDown}
          onClick={handleRadioClick}
          class={itemClass()}
        >
          <OptionItemBody
            label={props.label}
            status={status()}
            statusText={statusText()}
            shortcut={props.shortcut}
            revealed={ctx.revealed()}
            trailing={props.trailing}
            children={props.children}
          />
        </Radio>
      </Match>
      <Match when={ctx.inList() && ctx.mode() === "multiple"}>
        <Checkbox
          {...rest}
          value={props.value}
          disabled={isDisabled()}
          data-option-value={props.value}
          data-status={status()}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={props.onKeyDown}
          onClick={handleOptionClick}
          class={itemClass()}
        >
          <OptionItemBody
            label={props.label}
            status={status()}
            statusText={statusText()}
            shortcut={props.shortcut}
            revealed={ctx.revealed()}
            trailing={props.trailing}
            children={props.children}
          />
        </Checkbox>
      </Match>
    </Switch>
  );
}
