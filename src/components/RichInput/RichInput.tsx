import {
  Autocomplete as UiAutocomplete,
  AutocompleteClear as UiAutocompleteClear,
  AutocompleteContent as UiAutocompleteContent,
  AutocompleteEmpty as UiAutocompleteEmpty,
  AutocompleteInput as UiAutocompleteInput,
  AutocompleteItem as UiAutocompleteItem,
  AutocompleteLabel as UiAutocompleteLabel,
  AutocompleteList as UiAutocompleteList,
  createAutocompleteController,
  type AutocompleteOpenChangeReason,
  type AutocompleteSubmitDetails,
  type AutocompleteValueChangeDetails,
} from "@ui-sdk/solid/autocomplete";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onCleanup,
  onFlush,
  onSettled,
  omit,
  Show,
} from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";
import type { InputSize } from "../Input/Input";
import {
  createNativeHighlightSync,
  measureTokenAnchorRect,
  supportsNativeInputHighlight,
} from "./highlight";
import {
  applyRichFieldSuggestion,
  applyRichValueSuggestion,
  filterRichFields,
  filterRichOptions,
  getActiveRichContext,
  parseRichQuery,
  type ActiveRichContext,
  type ParsedRichQuery,
  type RichInputField,
  type RichInputOption,
} from "./query";

const FIELD_PREFIX = "__st_rich_field__:";
const VALUE_PREFIX = "__st_rich_opt__:";

type SuggestionEntry =
  | {
      id: string;
      kind: "field";
      field: RichInputField;
      context: Extract<ActiveRichContext, { mode: "field" }>;
    }
  | {
      id: string;
      kind: "value";
      field: RichInputField;
      option: RichInputOption;
      context: Extract<ActiveRichContext, { mode: "value" }>;
    };

function resolveFieldOptions(
  field: RichInputField,
  query: string,
  parsed: ParsedRichQuery,
): readonly RichInputOption[] {
  if (!field.options) return [];
  const raw = typeof field.options === "function" ? field.options(query, parsed) : field.options;
  return filterRichOptions(raw, query);
}

function shouldAutoOpenForContext(ctx: ActiveRichContext): boolean {
  if (ctx.mode === "value") return true;
  return ctx.query.length > 0 || ctx.negated;
}

function renderSlotContent(slot: JSX.Element | (() => JSX.Element) | undefined): JSX.Element {
  return typeof slot === "function" ? slot() : slot;
}

function invokeEventHandler<T, E extends Event>(
  handler: JSX.EventHandlerUnion<T, E> | undefined,
  event: E & { currentTarget: T; target: Element },
): void {
  if (typeof handler === "function") {
    handler(event);
  } else if (Array.isArray(handler) && typeof handler[0] === "function") {
    handler[0](handler[1], event);
  }
}

function invokeInputFocusHandler(
  handler: JSX.FocusEventHandlerUnion<HTMLInputElement, FocusEvent> | undefined,
  event: FocusEvent & { currentTarget: HTMLInputElement; target: Element },
): void {
  if (!(event.target instanceof HTMLInputElement)) return;
  const narrowed = event as FocusEvent & {
    currentTarget: HTMLInputElement;
    target: HTMLInputElement;
  };
  if (typeof handler === "function") {
    handler(narrowed);
  } else if (Array.isArray(handler) && typeof handler[0] === "function") {
    handler[0](handler[1], narrowed);
  }
}

function ClearIcon() {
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

function FieldSuggestionRow(props: {
  field: RichInputField;
  renderField?: (field: RichInputField) => JSX.Element;
}) {
  return (
    <Show when={!props.renderField} fallback={props.renderField?.(props.field)}>
      <span class="st-rich-input-item-main">
        <Show when={props.field.icon !== undefined}>
          <span class="st-rich-input-item-icon" aria-hidden="true">
            {renderSlotContent(props.field.icon)}
          </span>
        </Show>
        <span class="st-rich-input-item-label">{props.field.label}</span>
      </span>
      <span class="st-rich-input-item-meta">
        {props.field.description ?? `${props.field.key}:`}
      </span>
    </Show>
  );
}

function ValueSuggestionRow(props: {
  field: RichInputField;
  option: RichInputOption;
  renderOption?: (option: RichInputOption, field: RichInputField) => JSX.Element;
}) {
  return (
    <Show when={!props.renderOption} fallback={props.renderOption?.(props.option, props.field)}>
      <span class="st-rich-input-item-main">
        <Show when={props.option.icon !== undefined}>
          <span class="st-rich-input-item-icon" aria-hidden="true">
            {renderSlotContent(props.option.icon)}
          </span>
        </Show>
        <span class="st-rich-input-item-label">{props.option.label ?? props.option.value}</span>
      </span>
      <Show when={props.option.description}>
        {(desc) => <span class="st-rich-input-item-meta">{desc()}</span>}
      </Show>
    </Show>
  );
}

type UiAutocompleteInputProps = Parameters<typeof UiAutocompleteInput>[0];

export interface RichInputProps extends Omit<
  UiAutocompleteInputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "size"
  | "class"
  | "onInput"
  | "onChange"
  | "onValueChange"
  | "onSubmit"
> {
  fields: readonly RichInputField[];
  type?: "text" | "search";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, parsed: ParsedRichQuery) => void;
  onSubmit?: (value: string, parsed: ParsedRichQuery) => void;
  label?: JSX.Element;
  size?: InputSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  leading?: JSX.Element;
  trailing?: JSX.Element;
  clearable?: boolean;
  clearLabel?: string;
  fieldsLabel?: string;
  emptyText?: string;
  openOnFocus?: boolean;
  autoHighlight?: boolean;
  renderField?: (field: RichInputField) => JSX.Element;
  renderOption?: (option: RichInputOption, field: RichInputField) => JSX.Element;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
  inputClass?: string;
  contentClass?: string;
}

export function RichInput(props: RichInputProps) {
  const studia = useStudia();
  const isMobile = () => studia.platform() === "mobile";
  const [nativeHighlight, setNativeHighlight] = createSignal(false);
  const highlightSync = createNativeHighlightSync();
  const controller = createAutocompleteController();

  const [uncontrolledValue, setUncontrolledValue] = createSignal(props.defaultValue ?? "");
  const currentValue = () => (props.value !== undefined ? props.value : uncontrolledValue());

  const [caret, setCaret] = createSignal(0);
  const [composing, setComposing] = createSignal(false);
  const [popupOpen, setPopupOpen] = createSignal(false);
  const [groupEl, setGroupEl] = createSignal<HTMLDivElement | undefined>(undefined, {
    ownedWrite: true,
  });

  let inputEl: HTMLInputElement | undefined;
  let mirrorEl: HTMLDivElement | undefined;
  let suppressNextClose = false;

  const rest = omit(
    props,
    "fields",
    "type",
    "value",
    "defaultValue",
    "onValueChange",
    "onSubmit",
    "label",
    "size",
    "invalid",
    "disabled",
    "readOnly",
    "required",
    "name",
    "form",
    "leading",
    "trailing",
    "clearable",
    "clearLabel",
    "fieldsLabel",
    "emptyText",
    "openOnFocus",
    "autoHighlight",
    "renderField",
    "renderOption",
    "class",
    "inputClass",
    "contentClass",
    "ref",
    "onKeyUp",
    "onClick",
    "onFocus",
    "onSelect",
    "onScroll",
    "onCompositionStart",
    "onCompositionEnd",
  );

  onSettled(() => {
    if (supportsNativeInputHighlight()) {
      setNativeHighlight(true);
    }
    setCaret(inputEl ? (inputEl.selectionStart ?? inputEl.value.length) : currentValue().length);
  });

  createEffect(
    () => undefined,
    () => {
      const el = inputEl;
      if (!el) return;
      const doc = el.ownerDocument;
      const onReset = (event: Event) => {
        if (event.target !== el.form) return;
        if (props.value === undefined || props.defaultValue !== undefined) return;
        const expected = currentValue();
        queueMicrotask(() => {
          if (el.isConnected && el.value !== expected) {
            el.value = expected;
          }
          syncMirrorScroll();
        });
      };
      doc.addEventListener("reset", onReset, true);
      return () => doc.removeEventListener("reset", onReset, true);
    },
  );

  const parsed = createMemo(() => parseRichQuery(currentValue(), props.fields));
  const activeContext = createMemo(() =>
    getActiveRichContext(currentValue(), caret(), props.fields),
  );

  const suggestions = createMemo<readonly SuggestionEntry[]>(() => {
    const ctx = activeContext();
    if (ctx.mode === "field") {
      const matched = filterRichFields(props.fields, ctx.query, ctx.negated);
      return matched.map((field) => ({
        id: `${FIELD_PREFIX}${field.key}`,
        kind: "field",
        field,
        context: ctx,
      }));
    }
    const options = resolveFieldOptions(ctx.field, ctx.query, parsed());
    return options.map((option, index) => ({
      id: `${VALUE_PREFIX}${index}:${option.value}`,
      kind: "value",
      field: ctx.field,
      option,
      context: ctx,
    }));
  });

  const isEditable = () => !props.disabled && !props.readOnly;
  const hasSuggestions = () => suggestions().length > 0;
  const shouldAutoHighlight = () => {
    if (props.autoHighlight === false) return false;
    return shouldAutoOpenForContext(activeContext());
  };
  const effectiveOpen = () => isEditable() && popupOpen() && hasSuggestions() && !composing();

  const headerTitle = createMemo(() => {
    const ctx = activeContext();
    if (ctx.mode === "value") return ctx.field.label;
    return props.fieldsLabel ?? "Filters";
  });

  const popupAnchor = createMemo(() => {
    const staticCtx = activeContext();
    const staticContainer = groupEl();
    if (isMobile()) return staticContainer ?? null;
    return {
      getBoundingClientRect: () =>
        measureTokenAnchorRect(
          inputEl,
          mirrorEl,
          staticCtx.anchorStart,
          staticCtx.anchorEnd,
          staticContainer,
        ),
    };
  });

  const glassRef = liquidGlass({
    get enabled() {
      return isMobile();
    },
    bezelWidth: 16,
    strength: 0.9,
    blur: 2.0,
    dispersion: 0.06,
    get radius() {
      return isMobile() ? 22 : 14;
    },
  });

  function syncMirrorScroll() {
    if (mirrorEl && inputEl && mirrorEl.scrollLeft !== inputEl.scrollLeft) {
      mirrorEl.scrollLeft = inputEl.scrollLeft;
    }
  }

  function syncCaretFromDom() {
    if (!inputEl) return;
    const pos = inputEl.selectionStart ?? inputEl.value.length;
    setCaret(pos);
    syncMirrorScroll();
  }

  function commitValue(nextValue: string, nextCaret: number) {
    if (props.value === undefined) {
      setUncontrolledValue(nextValue);
    }
    setCaret(nextCaret);
    const nextParsed = parseRichQuery(nextValue, props.fields);
    props.onValueChange?.(nextValue, nextParsed);

    onFlush(() => {
      const accepted = currentValue();
      if (inputEl) {
        if (inputEl.value !== accepted) {
          inputEl.value = accepted;
        }
        const nextPos = accepted === nextValue ? nextCaret : Math.min(nextCaret, accepted.length);
        try {
          inputEl.setSelectionRange(nextPos, nextPos);
        } catch {
          // Ignore selection errors when input is detached or non-selectable.
        }
      }
      syncMirrorScroll();
    });
  }

  createEffect(
    () => ({
      native: nativeHighlight(),
      tokens: parsed().tokens,
      value: currentValue(),
    }),
    ({ native, tokens }) => {
      if (native && inputEl) {
        highlightSync.update(inputEl, tokens);
      } else {
        highlightSync.clear();
      }
      syncMirrorScroll();
    },
  );

  onCleanup(() => {
    highlightSync.clear();
  });

  function handleAutocompleteValueChange(next: string, details: AutocompleteValueChangeDetails) {
    if (details.reason === "item-press") {
      details.cancel();
      const itemId = details.item?.value;
      const picked = itemId ? suggestions().find((entry) => entry.id === itemId) : undefined;
      if (!picked) return;

      if (picked.kind === "field") {
        const res = applyRichFieldSuggestion(currentValue(), picked.context, picked.field);
        const nextParsed = parseRichQuery(res.value, props.fields);
        const nextOptions = resolveFieldOptions(picked.field, "", nextParsed);
        suppressNextClose = nextOptions.length > 0;
        commitValue(res.value, res.caret);
        setPopupOpen(nextOptions.length > 0);
        return;
      }

      const res = applyRichValueSuggestion(currentValue(), picked.context, picked.option.value);
      suppressNextClose = false;
      commitValue(res.value, res.caret);
      setPopupOpen(false);
      return;
    }

    if (details.reason === "clear-press") {
      suppressNextClose = false;
      commitValue("", 0);
      setPopupOpen(Boolean(props.openOnFocus ?? true) && props.fields.length > 0);
      return;
    }

    if (details.reason === "reset") {
      suppressNextClose = false;
      if (props.value === undefined) {
        setUncontrolledValue(next);
      }
      setCaret(next.length);
      props.onValueChange?.(next, parseRichQuery(next, props.fields));
      setPopupOpen(false);
      syncMirrorScroll();
      return;
    }

    if (details.reason === "input-change") {
      const domCaret = inputEl?.selectionStart ?? next.length;
      if (props.value === undefined) {
        setUncontrolledValue(next);
      }
      setCaret(domCaret);
      const nextParsed = parseRichQuery(next, props.fields);
      props.onValueChange?.(next, nextParsed);
      syncMirrorScroll();

      if (!details.composing) {
        const nextCtx = getActiveRichContext(next, domCaret, props.fields);
        const nextHasItems =
          nextCtx.mode === "value"
            ? resolveFieldOptions(nextCtx.field, nextCtx.query, nextParsed).length > 0
            : filterRichFields(props.fields, nextCtx.query, nextCtx.negated).length > 0;
        if (shouldAutoOpenForContext(nextCtx) && nextHasItems) {
          setPopupOpen(true);
        } else if (
          nextCtx.mode === "field" &&
          (!nextHasItems || (nextCtx.query === "" && !nextCtx.negated))
        ) {
          setPopupOpen(false);
        }
      }
    }
  }

  function handleOpenChange(
    nextOpen: boolean,
    details: { reason: AutocompleteOpenChangeReason; cancel: () => void },
  ) {
    if (!nextOpen && details.reason === "item-press" && suppressNextClose) {
      suppressNextClose = false;
      details.cancel();
      setPopupOpen(true);
      return;
    }
    suppressNextClose = false;

    if (nextOpen && details.reason === "input-change") {
      if (!shouldAutoOpenForContext(activeContext()) || !hasSuggestions()) {
        details.cancel();
        return;
      }
    }

    if (nextOpen && details.reason === "trigger-focus") {
      if (props.openOnFocus === false || !hasSuggestions()) {
        details.cancel();
        return;
      }
    }

    setPopupOpen(nextOpen);
  }

  function handleSubmit(submittedValue: string, _details: AutocompleteSubmitDetails) {
    props.onSubmit?.(submittedValue, parseRichQuery(submittedValue, props.fields));
  }

  return (
    <UiAutocomplete
      controller={controller}
      value={currentValue()}
      defaultValue={props.defaultValue ?? (props.value === undefined ? "" : undefined)}
      open={effectiveOpen()}
      filter={false}
      autoHighlight={shouldAutoHighlight()}
      openOnFocus={props.openOnFocus ?? true}
      disabled={props.disabled}
      readOnly={props.readOnly}
      required={props.required}
      name={props.name}
      form={props.form}
      onValueChange={handleAutocompleteValueChange}
      onOpenChange={handleOpenChange}
      onSubmit={handleSubmit}
    >
      <Show when={props.label !== undefined}>
        <UiAutocompleteLabel class="st-select-label">{props.label}</UiAutocompleteLabel>
      </Show>
      <div
        ref={setGroupEl}
        data-slot="input-group"
        data-size={props.size ?? "md"}
        data-invalid={props.invalid ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        data-rich-mirror={nativeHighlight() ? undefined : "true"}
        class={["st-input-group st-rich-input-group", props.class]}
      >
        <Show when={props.leading !== undefined}>
          <span class="st-input-affix">{props.leading}</span>
        </Show>

        <div class="st-rich-input-stage">
          <Show when={!nativeHighlight()}>
            <div
              ref={(el) => {
                mirrorEl = el;
              }}
              aria-hidden="true"
              class="st-rich-input-mirror"
            >
              <For each={parsed().tokens}>
                {(token) => (
                  <span data-token={token.kind} data-field={token.fieldKey}>
                    {token.raw}
                  </span>
                )}
              </For>
            </div>
          </Show>

          <UiAutocompleteInput
            {...rest}
            type={props.type === "search" ? "search" : "text"}
            ref={composeRefs(
              (el: HTMLInputElement) => {
                inputEl = el;
              },
              props.ref as ((el: HTMLInputElement) => void) | undefined,
            )}
            aria-invalid={props.invalid ? "true" : props["aria-invalid"]}
            class={["st-input-group-control st-rich-input-control", props.inputClass]}
            onCompositionStart={(e) => {
              setComposing(true);
              invokeEventHandler(props.onCompositionStart, e);
            }}
            onCompositionEnd={(e) => {
              setComposing(false);
              syncCaretFromDom();
              invokeEventHandler(props.onCompositionEnd, e);
            }}
            onKeyUp={(e) => {
              syncCaretFromDom();
              invokeEventHandler(props.onKeyUp, e);
            }}
            onClick={(e) => {
              syncCaretFromDom();
              if (isEditable() && activeContext().mode === "value" && hasSuggestions()) {
                setPopupOpen(true);
              }
              invokeEventHandler(props.onClick, e);
            }}
            onFocus={(e) => {
              syncCaretFromDom();
              invokeInputFocusHandler(props.onFocus, e);
            }}
            onSelect={(e) => {
              syncCaretFromDom();
              invokeEventHandler(props.onSelect, e);
            }}
            onScroll={(e) => {
              syncMirrorScroll();
              invokeEventHandler(props.onScroll, e);
            }}
          />
        </div>

        <Show when={props.clearable && currentValue().length > 0}>
          <UiAutocompleteClear class="st-input-clear" aria-label={props.clearLabel ?? "Clear"}>
            <ClearIcon />
          </UiAutocompleteClear>
        </Show>

        <Show when={props.trailing !== undefined}>
          <span class="st-input-affix">{props.trailing}</span>
        </Show>
      </div>

      <UiAutocompleteContent
        {...studia.scopeAttrs()}
        ref={glassRef}
        anchor={popupAnchor()}
        align="start"
        side="bottom"
        sideOffset={6}
        data-rich-anchor={isMobile() ? "full" : "caret"}
        class={() =>
          props.contentClass
            ? `st-select-content st-popover st-rich-input-content ${props.contentClass}`
            : "st-select-content st-popover st-rich-input-content"
        }
      >
        <div class="st-rich-input-header">{headerTitle()}</div>
        <UiAutocompleteEmpty class="st-combobox-empty">
          {props.emptyText ?? "No matches"}
        </UiAutocompleteEmpty>
        <UiAutocompleteList class="st-combobox-list st-rich-input-list">
          <For each={suggestions()}>
            {(entry) => (
              <UiAutocompleteItem
                value={entry.id}
                disabled={entry.kind === "value" ? entry.option.disabled : false}
                class="st-select-item st-rich-input-item"
              >
                <Show
                  when={entry.kind === "field"}
                  fallback={
                    <ValueSuggestionRow
                      field={entry.field}
                      option={(entry as Extract<SuggestionEntry, { kind: "value" }>).option}
                      renderOption={props.renderOption}
                    />
                  }
                >
                  <FieldSuggestionRow field={entry.field} renderField={props.renderField} />
                </Show>
              </UiAutocompleteItem>
            )}
          </For>
        </UiAutocompleteList>
      </UiAutocompleteContent>
    </UiAutocomplete>
  );
}
