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
import { createOptionEliminateGesture } from "./optionEliminateGesture";
import { composeRefs } from "../internal/compose";
import { createAdaptiveOptionColumns, type OptionColumnsMode } from "./optionLayout";
import { resolveOptionStatus, type OptionSelectionMode, type OptionStatus } from "./state";

interface OptionListContextValue {
  isEliminated: (value: string) => boolean;
  compact: Accessor<boolean>;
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
  isEliminated: () => false,
  compact: () => false,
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
      data-status-icon="check"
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
      data-status-icon="cross"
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
  readExternalCache?: (key: string) => number | undefined;
  writeExternalCache?: (key: string, width: number) => void;
  compact?: boolean;
  eliminable?: boolean;
  eliminatedValues?: readonly string[];
  defaultEliminatedValues?: readonly string[];
  onEliminatedValuesChange?: (values: string[]) => void;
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
  const [listEl, setListEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });
  const [internalValue, setInternalValue] = createSignal<string[]>((prev) =>
    prev === undefined ? (props.defaultValue ? [...props.defaultValue] : []) : prev,
  );

  const mode = createMemo<OptionSelectionMode>(() => props.mode ?? "single");
  const isAutoColumns = createMemo(() => props.columns === "auto");
  const selected = createMemo<readonly string[]>(() =>
    props.value !== undefined ? props.value : internalValue(),
  );
  const revealed = createMemo(() => Boolean(props.revealed));
  const correctValues = createMemo(() => props.correctValues);
  const disabled = createMemo(() => Boolean(props.disabled));
  const deselectable = createMemo(() => Boolean(props.deselectable));

  const [localExcluded, setLocalExcluded] = createSignal<string[]>((prev) =>
    prev === undefined
      ? props.defaultEliminatedValues
        ? [...props.defaultEliminatedValues]
        : []
      : prev,
  );
  const excluded = () => props.eliminatedValues ?? localExcluded();
  const canEliminate = () => Boolean(props.eliminable && !disabled() && !revealed());
  const isEliminated = (id: string) =>
    Boolean(props.eliminable && !revealed() && !selected().includes(id) && excluded().includes(id));
  function toggleExcluded(id: string) {
    if (!canEliminate() || selected().includes(id)) return;
    const next = excluded().includes(id) ? excluded().filter((x) => x !== id) : [...excluded(), id];
    if (props.eliminatedValues === undefined) setLocalExcluded(next);
    props.onEliminatedValuesChange?.(next);
  }
  // Delegate on the group so consumer-supplied item handlers remain intact.
  createEffect(
    () => (canEliminate() ? listEl() : undefined),
    (el) => {
      if (!el) return;
      const gesture = createOptionEliminateGesture({
        canEliminate,
        isEliminated,
        onToggle: toggleExcluded,
      });
      const controller = new AbortController();
      const options = { signal: controller.signal };
      function option(event: Event) {
        const button =
          event.target instanceof Element
            ? event.target.closest<HTMLButtonElement>("[data-option-value]")
            : null;
        if (!button || button.matches(":disabled,[data-disabled]") || event.defaultPrevented)
          return;
        return button.dataset.optionValue;
      }
      el.addEventListener(
        "pointerdown",
        (e) => {
          const id = option(e);
          if (id !== undefined) gesture.onPointerDown(id, e);
        },
        options,
      );
      el.addEventListener("pointermove", gesture.onPointerMove, options);
      el.addEventListener("pointerup", gesture.onPointerUp, options);
      el.addEventListener("pointercancel", gesture.onPointerCancel, options);
      el.addEventListener("pointerleave", gesture.onPointerLeave, options);
      el.addEventListener(
        "contextmenu",
        (e) => {
          const id = option(e);
          if (id !== undefined) gesture.onContextMenu(id, e);
        },
        options,
      );
      el.addEventListener(
        "click",
        (e) => {
          const id = option(e);
          if (id !== undefined) gesture.onClick(id, e);
        },
        { ...options, capture: true },
      );
      el.addEventListener(
        "keydown",
        (e) => {
          const id = option(e);
          if (id !== undefined && e.key === "Delete" && !e.repeat) {
            e.preventDefault();
            toggleExcluded(id);
          }
        },
        options,
      );
      return () => {
        controller.abort();
        gesture.cancel();
      };
    },
  );

  // Scope cached width thresholds by revealed state because revealed status labels
  // swap out compact shortcut badges and widen option trailing chrome.
  const effectiveCacheKey = createMemo(() => {
    if (!props.cacheKey) return undefined;
    const key = props.compact ? `${props.cacheKey}\0compact` : props.cacheKey;
    return revealed() ? `${key}\0revealed` : key;
  });

  const adaptive = createAdaptiveOptionColumns({
    enabled: isAutoColumns,
    container: listEl,
    cacheKey: () => {
      const key = effectiveCacheKey();
      if (key === undefined) {
        // Unkeyed lists cannot rely on effectiveCacheKey transitions to capture
        // wider trailing chrome when revealed status labels appear.
        revealed();
      }
      return key;
    },
    observeMutations: true,
    readExternalCache: (key) => props.readExternalCache?.(key),
    writeExternalCache: (key, width) => props.writeExternalCache?.(key, width),
  });

  const resolvedColumns = createMemo<1 | 2>(() =>
    isAutoColumns() ? adaptive.columns() : props.columns === 2 ? 2 : 1,
  );

  const commitValue = (next: string[]) => {
    if (disabled()) return;
    const restoring = next.find(isEliminated);
    if (restoring !== undefined) {
      toggleExcluded(restoring);
      return;
    }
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

  const rest = omit(
    props,
    "mode",
    "columns",
    "cacheKey",
    "readExternalCache",
    "writeExternalCache",
    "eliminable",
    "eliminatedValues",
    "defaultEliminatedValues",
    "onEliminatedValuesChange",
    "compact",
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
        isEliminated,
        compact: () => Boolean(props.compact),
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
  marker?: JSX.Element;
  statusLabels?: Partial<Record<"eliminated" | "correct" | "incorrect" | "missed", string>>;
  shortcut?: string;
  trailing?: JSX.Element;
  onClick?: UiButtonProps["onClick"];
  style?: JSX.CSSProperties | string;
  class?: string;
  children?: JSX.Element;
}

function OptionItemBody(props: {
  marker?: JSX.Element;
  compact: boolean;
  label: string;
  status: OptionStatus;
  statusText: string | undefined;
  statusTextLang?: string;
  shortcut: string | undefined;
  revealed: boolean;
  trailing: JSX.Element | undefined;
  children: JSX.Element | undefined;
}) {
  const showTrailingStatusIcon = () =>
    props.compact &&
    (props.status === "correct" || props.status === "incorrect" || props.status === "missed");

  return (
    <>
      <span aria-hidden="true" class="st-option-marker">
        <Show
          when={props.marker === undefined && !props.compact}
          fallback={props.marker ?? props.label}
        >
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
        </Show>
      </span>

      <span class="st-option-content">{props.children}</span>

      <Show
        when={
          props.trailing !== undefined ||
          props.statusText !== undefined ||
          props.shortcut ||
          showTrailingStatusIcon()
        }
      >
        <span class="st-option-trailing">
          <Show when={props.statusText}>
            <span class="st-option-status-text" lang={props.statusTextLang}>
              {props.statusText}
            </span>
          </Show>
          <Show when={showTrailingStatusIcon()}>
            <span aria-hidden="true" class="st-option-status-icon">
              <Switch>
                <Match when={props.status === "correct" || props.status === "missed"}>
                  <CheckIcon />
                </Match>
                <Match when={props.status === "incorrect"}>
                  <CrossIcon />
                </Match>
              </Switch>
            </span>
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
    "marker",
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
    if (ctx.isEliminated(props.value)) return props.statusLabels?.eliminated ?? "已排除";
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

  const statusTextLang = createMemo(() => {
    if (ctx.isEliminated(props.value)) {
      return props.statusLabels?.eliminated === undefined ? "zh-CN" : undefined;
    }
    switch (status()) {
      case "correct":
        return props.statusLabels?.correct === undefined ? "zh-CN" : undefined;
      case "incorrect":
        return props.statusLabels?.incorrect === undefined ? "zh-CN" : undefined;
      case "missed":
        return props.statusLabels?.missed === undefined ? "zh-CN" : undefined;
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
          data-compact={ctx.compact() || undefined}
          data-eliminated={ctx.isEliminated(props.value) ? "" : undefined}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={props.onKeyDown}
          onClick={handleOptionClick}
          class={itemClass()}
        >
          <OptionItemBody
            compact={ctx.compact()}
            marker={props.marker}
            label={props.label}
            status={status()}
            statusText={statusText()}
            statusTextLang={statusTextLang()}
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
          data-compact={ctx.compact() || undefined}
          data-eliminated={ctx.isEliminated(props.value) ? "" : undefined}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={handleRadioKeyDown}
          onClick={handleRadioClick}
          class={itemClass()}
        >
          <OptionItemBody
            compact={ctx.compact()}
            marker={props.marker}
            label={props.label}
            status={status()}
            statusText={statusText()}
            statusTextLang={statusTextLang()}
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
          data-compact={ctx.compact() || undefined}
          data-eliminated={ctx.isEliminated(props.value) ? "" : undefined}
          data-selected={isSelected() ? "true" : undefined}
          data-revealed={ctx.revealed() ? "true" : undefined}
          onKeyDown={props.onKeyDown}
          onClick={handleOptionClick}
          class={itemClass()}
        >
          <OptionItemBody
            compact={ctx.compact()}
            marker={props.marker}
            label={props.label}
            status={status()}
            statusText={statusText()}
            statusTextLang={statusTextLang()}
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
