import type { JSX } from "@solidjs/web";
import { Button as UiButton } from "@ui-sdk/solid/button";
import { Checkbox, CheckboxIndicator } from "@ui-sdk/solid/checkbox";
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/solid/radio";
import { createMemo, createSignal, createUniqueId, For, onCleanup, Show } from "solid-js";
import { Button } from "../components/Button/Button";
import { Input } from "../components/Input/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/Select/Select";
import { Switch } from "../components/Switch/Switch";
import {
  ChatCheckCircleIcon,
  ChatCloseIcon,
  ChatShieldIcon,
  ChatSlidersIcon,
  ChatWarningCircleIcon,
} from "./icons";

function CheckMarkSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export type ChatApprovalState = "pending" | "approved" | "denied";
export type ChatApprovalSeverity = "default" | "warning" | "destructive";

export interface ChatApprovalDetail {
  label: string;
  value: string;
  mono?: boolean;
}

export interface ChatApprovalCardProps {
  title: string;
  description?: string;
  command?: string;
  details?: readonly ChatApprovalDetail[];
  severity?: ChatApprovalSeverity;
  state?: ChatApprovalState;
  defaultState?: ChatApprovalState;
  onDecision?: (decision: "approved" | "denied") => void | Promise<unknown>;
  approveLabel?: string;
  denyLabel?: string;
  approvedLabel?: string;
  deniedLabel?: string;
  icon?: JSX.Element;
  class?: string;
}

export function ChatApprovalCard(props: ChatApprovalCardProps) {
  const [uncontrolledState, setUncontrolledState] = createSignal<ChatApprovalState>((prev) =>
    prev === undefined ? (props.defaultState ?? "pending") : prev,
  );
  const [pendingDecision, setPendingDecision] = createSignal<"approved" | "denied" | null>(null);
  let disposed = false;
  let decisionSeq = 0;
  onCleanup(() => {
    disposed = true;
  });

  const currentState = () => (props.state !== undefined ? props.state : uncontrolledState());
  const isPending = () => pendingDecision() !== null;
  const severity = () => props.severity ?? "default";

  async function handleDecision(decision: "approved" | "denied") {
    if (currentState() !== "pending" || pendingDecision() !== null) return;
    const result = props.onDecision?.(decision);
    if (result && typeof (result as PromiseLike<unknown>).then === "function") {
      const seq = ++decisionSeq;
      setPendingDecision(decision);
      try {
        await result;
        if (!disposed && seq === decisionSeq && props.state === undefined) {
          setUncontrolledState(decision);
        }
      } catch {
        // Leave the card pending when an async decision fails so the caller can report the error.
      } finally {
        if (!disposed && seq === decisionSeq) {
          setPendingDecision(null);
        }
      }
      return;
    }
    if (props.state === undefined) {
      setUncontrolledState(decision);
    }
  }

  return (
    <section
      data-state={currentState()}
      data-severity={severity()}
      aria-busy={isPending() ? "true" : undefined}
      class={["st-chat-action-card", props.class]}
    >
      <Show
        when={currentState() === "pending"}
        fallback={
          <div class="st-chat-receipt-row">
            <span class="min-w-0 flex-1 truncate text-xs font-medium text-st-foreground">
              {props.title}
            </span>
            <span
              class={[
                "st-chat-status-pill shrink-0",
                currentState() === "approved"
                  ? "st-chat-status-pill--success"
                  : "st-chat-status-pill--muted",
              ]}
            >
              <Show
                when={currentState() === "approved"}
                fallback={<ChatCloseIcon class="size-3 shrink-0" />}
              >
                <ChatCheckCircleIcon class="size-3 shrink-0" />
              </Show>
              <span>
                {currentState() === "approved"
                  ? (props.approvedLabel ?? "已允许")
                  : (props.deniedLabel ?? "已拒绝")}
              </span>
            </span>
          </div>
        }
      >
        <div class="flex items-start gap-2.5">
          <span
            class={[
              "st-chat-action-icon shrink-0",
              severity() === "destructive"
                ? "st-chat-action-icon--danger"
                : severity() === "warning"
                  ? "st-chat-action-icon--warning"
                  : "",
            ]}
          >
            <Show when={props.icon} fallback={<ChatShieldIcon class="size-4 shrink-0" />}>
              {props.icon}
            </Show>
          </span>
          <div class="min-w-0 flex-1">
            <h3 class="text-[13px] font-semibold leading-snug text-st-foreground">{props.title}</h3>
            <Show when={props.description}>
              <p class="mt-0.5 text-xs leading-relaxed text-st-muted">{props.description}</p>
            </Show>
          </div>
        </div>

        <Show when={props.command}>{(cmd) => <pre class="st-chat-code-block">{cmd()}</pre>}</Show>

        <Show when={props.details && props.details.length > 0}>
          <dl class="st-chat-detail-grid">
            <For each={props.details}>
              {(item) => (
                <div class="st-chat-detail-row">
                  <dt class="text-[11px] text-st-subtle-foreground">{item.label}</dt>
                  <dd
                    class={[
                      "min-w-0 break-words text-xs text-st-foreground",
                      item.mono ? "font-mono text-[11px]" : "",
                    ]}
                  >
                    {item.value}
                  </dd>
                </div>
              )}
            </For>
          </dl>
        </Show>

        <div class="flex flex-wrap items-center justify-end gap-2 pt-0.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={isPending()}
            onClick={() => void handleDecision("denied")}
          >
            {props.denyLabel ?? "拒绝"}
          </Button>
          <Button
            variant={severity() === "destructive" ? "destructive" : "primary"}
            size="sm"
            disabled={isPending()}
            onClick={() => void handleDecision("approved")}
          >
            {props.approveLabel ?? "允许执行"}
          </Button>
        </div>
      </Show>
    </section>
  );
}

export interface ChatOptionItem {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface ChatOptionListProps {
  title: string;
  description?: string;
  options: readonly ChatOptionItem[];
  multiple?: boolean;
  instantSubmit?: boolean;
  submittedValues?: readonly string[];
  defaultSubmittedValues?: readonly string[];
  onSubmit?: (values: string[]) => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  receiptLabel?: string;
  class?: string;
}

export function ChatOptionList(props: ChatOptionListProps) {
  const titleId = `st-chat-opt-title-${createUniqueId()}`;
  const [singleDraft, setSingleDraft] = createSignal<string | null>(null);
  const [multiDraft, setMultiDraft] = createSignal<string[]>([]);
  const [uncontrolledSubmitted, setUncontrolledSubmitted] = createSignal<readonly string[] | null>(
    (prev) => (prev === undefined ? (props.defaultSubmittedValues ?? null) : prev),
  );

  const submitted = () =>
    props.submittedValues !== undefined ? props.submittedValues : uncontrolledSubmitted();
  const isMultiple = () => Boolean(props.multiple);
  const isInstant = () => !isMultiple() && Boolean(props.instantSubmit);

  const chosenLabels = createMemo(() => {
    const vals = submitted() ?? [];
    return vals.map((val) => props.options.find((o) => o.value === val)?.label ?? val);
  });

  function commit(values: string[]) {
    if (values.length === 0) return;
    if (props.submittedValues === undefined) {
      setUncontrolledSubmitted(values);
    }
    props.onSubmit?.(values);
  }

  function toggleMulti(value: string, checked: boolean) {
    setMultiDraft((prev) => {
      if (checked) return prev.includes(value) ? prev : [...prev, value];
      return prev.filter((item) => item !== value);
    });
  }

  const canConfirm = () => (isMultiple() ? multiDraft().length > 0 : singleDraft() !== null);

  return (
    <section
      aria-labelledby={titleId}
      data-settled={submitted() !== null ? "true" : undefined}
      class={["st-chat-action-card", props.class]}
    >
      <Show
        when={submitted() === null}
        fallback={
          <div class="st-chat-receipt-row">
            <div class="flex min-w-0 flex-1 flex-col gap-1">
              <span id={titleId} class="text-xs font-medium text-st-muted">
                {props.title}
              </span>
              <div class="flex flex-wrap items-center gap-1.5">
                <For each={chosenLabels()}>
                  {(label) => (
                    <span class="st-chat-status-pill st-chat-status-pill--success">
                      <ChatCheckCircleIcon class="size-3 shrink-0" />
                      <span>{label}</span>
                    </span>
                  )}
                </For>
              </div>
            </div>
            <Show when={props.receiptLabel}>
              <span class="shrink-0 text-[11px] text-st-subtle-foreground">
                {props.receiptLabel}
              </span>
            </Show>
          </div>
        }
      >
        <div class="flex flex-col gap-0.5">
          <h3 id={titleId} class="text-[13px] font-semibold leading-snug text-st-foreground">
            {props.title}
          </h3>
          <Show when={props.description}>
            <p class="text-xs leading-relaxed text-st-muted">{props.description}</p>
          </Show>
        </div>

        <Show
          when={isMultiple()}
          fallback={
            <Show
              when={isInstant()}
              fallback={
                <RadioGroup
                  aria-labelledby={titleId}
                  value={singleDraft()}
                  onValueChange={(next) => setSingleDraft(next)}
                  class="flex flex-col gap-1.5"
                >
                  <For each={props.options}>
                    {(opt) => (
                      <label
                        class="st-chat-option-row"
                        data-disabled={opt.disabled ? "" : undefined}
                      >
                        <Radio
                          value={opt.value}
                          disabled={opt.disabled}
                          class="st-focus-ring st-chat-radio"
                        >
                          <RadioIndicator class="st-chat-radio-dot" />
                        </Radio>
                        <div class="min-w-0 flex-1">
                          <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-medium text-st-foreground">{opt.label}</span>
                            <Show when={opt.badge}>
                              <span class="st-chat-option-badge">{opt.badge}</span>
                            </Show>
                          </div>
                          <Show when={opt.description}>
                            <p class="mt-0.5 text-[11px] leading-snug text-st-subtle-foreground">
                              {opt.description}
                            </p>
                          </Show>
                        </div>
                      </label>
                    )}
                  </For>
                </RadioGroup>
              }
            >
              <div class="flex flex-col gap-1.5">
                <For each={props.options}>
                  {(opt) => (
                    <UiButton
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => commit([opt.value])}
                      class="st-plain-button st-focus-ring st-chat-option-row st-chat-option-row--instant w-full text-left"
                    >
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-xs font-medium text-st-foreground">{opt.label}</span>
                          <Show when={opt.badge}>
                            <span class="st-chat-option-badge">{opt.badge}</span>
                          </Show>
                        </div>
                        <Show when={opt.description}>
                          <p class="mt-0.5 text-[11px] leading-snug text-st-subtle-foreground">
                            {opt.description}
                          </p>
                        </Show>
                      </div>
                    </UiButton>
                  )}
                </For>
              </div>
            </Show>
          }
        >
          <div class="flex flex-col gap-1.5">
            <For each={props.options}>
              {(opt) => (
                <label class="st-chat-option-row" data-disabled={opt.disabled ? "" : undefined}>
                  <Checkbox
                    checked={multiDraft().includes(opt.value)}
                    disabled={opt.disabled}
                    onCheckedChange={(checked) => toggleMulti(opt.value, checked === true)}
                    class="st-focus-ring st-chat-checkbox"
                  >
                    <CheckboxIndicator class="st-chat-checkbox-indicator">
                      <CheckMarkSvg />
                    </CheckboxIndicator>
                  </Checkbox>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-medium text-st-foreground">{opt.label}</span>
                      <Show when={opt.badge}>
                        <span class="st-chat-option-badge">{opt.badge}</span>
                      </Show>
                    </div>
                    <Show when={opt.description}>
                      <p class="mt-0.5 text-[11px] leading-snug text-st-subtle-foreground">
                        {opt.description}
                      </p>
                    </Show>
                  </div>
                </label>
              )}
            </For>
          </div>
        </Show>

        <Show when={!isInstant() || props.onCancel}>
          <div class="flex flex-wrap items-center justify-end gap-2 pt-0.5">
            <Show when={props.onCancel}>
              <Button variant="secondary" size="sm" onClick={() => props.onCancel?.()}>
                {props.cancelLabel ?? "取消"}
              </Button>
            </Show>
            <Show when={!isInstant()}>
              <Button
                variant="primary"
                size="sm"
                disabled={!canConfirm()}
                onClick={() => {
                  if (isMultiple()) commit(multiDraft());
                  else if (singleDraft() !== null) commit([singleDraft()!]);
                }}
              >
                {isMultiple() && multiDraft().length > 0
                  ? `${props.confirmLabel ?? "确认选择"} (${multiDraft().length})`
                  : (props.confirmLabel ?? "确认选择")}
              </Button>
            </Show>
          </div>
        </Show>
      </Show>
    </section>
  );
}

export type ChatElicitationFieldType = "text" | "number" | "select" | "boolean";

export interface ChatElicitationSelectOption {
  value: string;
  label: string;
}

export interface ChatElicitationField {
  name: string;
  label: string;
  type: ChatElicitationFieldType;
  description?: string;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string | number | boolean;
  options?: readonly ChatElicitationSelectOption[];
}

export type ChatElicitationValues = Record<string, string | number | boolean>;
export type ChatElicitationState = "pending" | "submitted" | "declined";

export interface ChatElicitationFormProps {
  title: string;
  description?: string;
  sourceLabel?: string;
  fields: readonly ChatElicitationField[];
  state?: ChatElicitationState;
  defaultState?: ChatElicitationState;
  submittedValues?: ChatElicitationValues;
  onSubmit?: (values: ChatElicitationValues) => void;
  onDecline?: () => void;
  submitLabel?: string;
  declineLabel?: string;
  submittedLabel?: string;
  declinedLabel?: string;
  requiredErrorLabel?: string;
  class?: string;
}

function buildInitialValues(fields: readonly ChatElicitationField[]): ChatElicitationValues {
  const initial: ChatElicitationValues = {};
  for (const field of fields) {
    if (field.defaultValue !== undefined) {
      initial[field.name] = field.defaultValue;
    } else if (field.type === "boolean") {
      initial[field.name] = false;
    } else {
      initial[field.name] = "";
    }
  }
  return initial;
}

export function ChatElicitationForm(props: ChatElicitationFormProps) {
  const uid = createUniqueId();
  const [values, setValues] = createSignal<ChatElicitationValues>((prev) =>
    prev === undefined ? buildInitialValues(props.fields) : prev,
  );
  const [didAttemptSubmit, setDidAttemptSubmit] = createSignal(false);
  const [uncontrolledState, setUncontrolledState] = createSignal<ChatElicitationState>((prev) =>
    prev === undefined ? (props.defaultState ?? "pending") : prev,
  );

  const currentState = () => (props.state !== undefined ? props.state : uncontrolledState());
  const effectiveValues = () => props.submittedValues ?? values();

  const fieldErrors = createMemo<Record<string, string>>(() => {
    if (!didAttemptSubmit()) return {};
    const errors: Record<string, string> = {};
    const current = values();
    for (const field of props.fields) {
      if (!field.required) continue;
      const val = current[field.name];
      if (field.type === "boolean") continue;
      if (val === undefined || val === null || String(val).trim() === "") {
        errors[field.name] = props.requiredErrorLabel ?? "请填写此项";
      }
    }
    return errors;
  });

  function updateField(name: string, next: string | number | boolean) {
    setValues((prev) => ({ ...prev, [name]: next }));
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setDidAttemptSubmit(true);
    const current = values();
    const hasMissing = props.fields.some((field) => {
      if (!field.required || field.type === "boolean") return false;
      const val = current[field.name];
      return val === undefined || val === null || String(val).trim() === "";
    });
    if (hasMissing) return;

    const normalized: ChatElicitationValues = {};
    for (const field of props.fields) {
      const val = current[field.name];
      if (field.type === "number" && val !== "" && val !== undefined) {
        const num = Number(val);
        normalized[field.name] = Number.isFinite(num) ? num : "";
      } else {
        normalized[field.name] = val ?? (field.type === "boolean" ? false : "");
      }
    }
    if (props.state === undefined) setUncontrolledState("submitted");
    props.onSubmit?.(normalized);
  }

  function handleDecline() {
    if (props.state === undefined) setUncontrolledState("declined");
    props.onDecline?.();
  }

  function displayValue(field: ChatElicitationField, val: string | number | boolean | undefined) {
    if (field.type === "boolean") return val ? "是" : "否";
    if (field.type === "select") {
      return field.options?.find((o) => o.value === String(val))?.label ?? String(val ?? "—");
    }
    const text = String(val ?? "").trim();
    return text || "—";
  }

  return (
    <section data-state={currentState()} class={["st-chat-action-card", props.class]}>
      <Show
        when={currentState() === "pending"}
        fallback={
          <div class="flex flex-col gap-2">
            <div class="st-chat-receipt-row">
              <span class="min-w-0 flex-1 truncate text-xs font-medium text-st-foreground">
                {props.title}
              </span>
              <span
                class={[
                  "st-chat-status-pill shrink-0",
                  currentState() === "submitted"
                    ? "st-chat-status-pill--success"
                    : "st-chat-status-pill--muted",
                ]}
              >
                <Show
                  when={currentState() === "submitted"}
                  fallback={<ChatCloseIcon class="size-3 shrink-0" />}
                >
                  <ChatCheckCircleIcon class="size-3 shrink-0" />
                </Show>
                <span>
                  {currentState() === "submitted"
                    ? (props.submittedLabel ?? "已提交")
                    : (props.declinedLabel ?? "已跳过")}
                </span>
              </span>
            </div>
            <Show when={currentState() === "submitted"}>
              <dl class="st-chat-detail-grid">
                <For each={props.fields}>
                  {(field) => (
                    <div class="st-chat-detail-row">
                      <dt class="text-[11px] text-st-subtle-foreground">{field.label}</dt>
                      <dd class="min-w-0 break-words text-xs text-st-foreground">
                        {displayValue(field, effectiveValues()[field.name])}
                      </dd>
                    </div>
                  )}
                </For>
              </dl>
            </Show>
          </div>
        }
      >
        <div class="flex items-start gap-2.5">
          <span class="st-chat-action-icon shrink-0">
            <ChatSlidersIcon class="size-4 shrink-0" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-[13px] font-semibold leading-snug text-st-foreground">
                {props.title}
              </h3>
              <Show when={props.sourceLabel}>
                <span class="st-chat-option-badge">{props.sourceLabel}</span>
              </Show>
            </div>
            <Show when={props.description}>
              <p class="mt-0.5 text-xs leading-relaxed text-st-muted">{props.description}</p>
            </Show>
          </div>
        </div>

        <form novalidate onSubmit={handleSubmit} class="flex flex-col gap-3">
          <For each={props.fields}>
            {(field) => {
              const fieldId = `st-chat-elicit-${uid}-${field.name}`;
              const descId = `${fieldId}-desc`;
              const errId = `${fieldId}-err`;
              const errorText = () => fieldErrors()[field.name];
              const describedBy = () => {
                const ids: string[] = [];
                if (field.description) ids.push(descId);
                if (errorText()) ids.push(errId);
                return ids.length > 0 ? ids.join(" ") : undefined;
              };

              return (
                <Show
                  when={field.type !== "boolean"}
                  fallback={
                    <div class="flex flex-col gap-1">
                      <div class="flex items-center justify-between gap-3 rounded-lg bg-st-surface-subtle/60 px-3 py-2">
                        <div class="min-w-0">
                          <label for={fieldId} class="block text-xs font-medium text-st-foreground">
                            {field.label}
                          </label>
                          <Show when={field.description}>
                            <p id={descId} class="text-[11px] text-st-subtle-foreground">
                              {field.description}
                            </p>
                          </Show>
                        </div>
                        <Switch
                          id={fieldId}
                          checked={Boolean(values()[field.name])}
                          onCheckedChange={(checked) => updateField(field.name, checked)}
                        />
                      </div>
                    </div>
                  }
                >
                  <div class="flex flex-col gap-1">
                    <label for={fieldId} class="text-xs font-medium text-st-foreground">
                      {field.label}
                      <Show when={field.required}>
                        <span class="st-chat-tone-danger ml-0.5" aria-hidden="true">
                          *
                        </span>
                      </Show>
                    </label>
                    <Show when={field.description}>
                      <p id={descId} class="text-[11px] text-st-subtle-foreground">
                        {field.description}
                      </p>
                    </Show>

                    <Show
                      when={field.type === "select"}
                      fallback={
                        <Input
                          id={fieldId}
                          type={field.type === "number" ? "number" : "text"}
                          value={String(values()[field.name] ?? "")}
                          placeholder={field.placeholder}
                          required={field.required}
                          invalid={Boolean(errorText())}
                          aria-describedby={describedBy()}
                          onValueChange={(next) => updateField(field.name, next)}
                        />
                      }
                    >
                      <Select
                        items={[...(field.options ?? [])]}
                        value={String(values()[field.name] ?? "")}
                        onValueChange={(next) => {
                          if (typeof next === "string") updateField(field.name, next);
                        }}
                      >
                        <SelectTrigger
                          id={fieldId}
                          aria-invalid={errorText() ? "true" : undefined}
                          aria-describedby={describedBy()}
                        >
                          <SelectValue placeholder={field.placeholder ?? "请选择"} />
                        </SelectTrigger>
                        <SelectContent>
                          <For each={field.options ?? []}>
                            {(opt) => <SelectItem value={opt.value}>{opt.label}</SelectItem>}
                          </For>
                        </SelectContent>
                      </Select>
                    </Show>

                    <Show when={errorText()}>
                      {(err) => (
                        <p id={errId} class="st-chat-field-error">
                          <ChatWarningCircleIcon class="size-3 shrink-0" />
                          <span>{err()}</span>
                        </p>
                      )}
                    </Show>
                  </div>
                </Show>
              );
            }}
          </For>

          <div class="flex flex-wrap items-center justify-end gap-2 pt-0.5">
            <Show when={props.onDecline}>
              <Button type="button" variant="secondary" size="sm" onClick={handleDecline}>
                {props.declineLabel ?? "跳过"}
              </Button>
            </Show>
            <Button type="submit" variant="primary" size="sm">
              {props.submitLabel ?? "提交"}
            </Button>
          </div>
        </form>
      </Show>
    </section>
  );
}
