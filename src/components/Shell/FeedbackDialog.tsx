import type { JSX } from "@solidjs/web";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createMemo, For, Show } from "solid-js";
import { MobileSheet } from "../../mobile/MobileSheet";
import { Button } from "../Button/Button";
import { createDismissGuard, type ConfirmDialogOptions } from "../Dialog/confirmState";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../Dialog/Dialog";
import { DialogActionButton, DialogCloseButton } from "../Dialog/DialogParts";
import { Input } from "../Input/Input";
import { SegmentedControl, SegmentedControlItem } from "../SegmentedControl/SegmentedControl";
import { StatusDot, type StatusTone } from "./StatusDot";

export interface FeedbackCategoryOption {
  id: string;
  label: JSX.Element;
  icon?: JSX.Element;
}

export interface FeedbackHistoryItem {
  id: string;
  categoryLabel: string;
  statusLabel: string;
  statusTone: StatusTone;
  timeLabel: string;
  subtitle?: string;
  reply?: string;
  replyPrefix?: string;
  detail?: string;
  canWithdraw?: boolean;
  withdrawing?: boolean;
  attachments?: JSX.Element;
}

export interface FeedbackDialogTabsConfig {
  value: "compose" | "history";
  onChange: (next: "compose" | "history") => void;
  ariaLabel?: string;
  composeLabel?: string;
  historyLabel?: string;
}

export interface FeedbackDialogTitleFieldConfig {
  label: JSX.Element;
  name?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
}

export interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: JSX.Element;
  triggerAriaLabel?: string;
  triggerClass?: JSX.ClassValue;
  title: JSX.Element;
  titleIcon?: JSX.Element;
  subtitle?: JSX.Element;
  /** Defaults to false so workspaces can reserve close icons for immersive previews. */
  showCloseButton?: boolean;
  closeLabel?: string;
  mobile?: boolean;
  contentClass?: string;
  scrollClass?: string;
  isDirty?: () => boolean;
  confirmDiscard?: (options: ConfirmDialogOptions) => Promise<boolean>;
  dismissConfirmOptions?: () => ConfirmDialogOptions;
  tabs?: FeedbackDialogTabsConfig;
  categories?: readonly FeedbackCategoryOption[];
  category?: string;
  onCategoryChange?: (id: string) => void;
  categoryLabel?: string;
  categoryAriaLabel?: string;
  categoryStyle?: "segmented" | "pills";
  categoryFieldName?: string;
  titleField?: FeedbackDialogTitleFieldConfig;
  detailLabel?: JSX.Element;
  detailName?: string;
  detailValue?: string;
  onDetailChange?: (value: string) => void;
  detailPlaceholder?: string;
  detailRows?: number;
  detailMaxLength?: number;
  detailRequired?: boolean;
  detailHint?: JSX.Element;
  contextBadge?: JSX.Element;
  renderComposer?: () => JSX.Element;
  honeypotName?: string;
  honeypotValue?: string;
  onHoneypotChange?: (value: string) => void;
  errorBanner?: JSX.Element;
  statusNotice?: JSX.Element;
  diagnosticsSlot?: JSX.Element;
  footerStart?: JSX.Element;
  footerEnd?: JSX.Element;
  submitLabel?: JSX.Element;
  submitIcon?: JSX.Element;
  submitting?: boolean;
  submitDisabled?: boolean;
  onSubmit?: (event: SubmitEvent & { currentTarget: HTMLFormElement }) => void;
  onFormInput?: () => void;
  composeFallback?: JSX.Element;
  historyItems?: readonly FeedbackHistoryItem[];
  historyHeader?: JSX.Element;
  historyEmptyText?: JSX.Element;
  withdrawLabel?: string;
  withdrawingLabel?: string;
  onWithdraw?: (id: string) => void;
  showHistoryBelowCompose?: boolean;
}

/** Domain-agnostic feedback dialog/sheet supporting category selection, optional history tab, and dirty-close guards. */
export function FeedbackDialog(props: FeedbackDialogProps) {
  const dismissGuard = createMemo(() => {
    if (!props.isDirty) return null;
    return createDismissGuard({
      isDirty: () => Boolean(props.isDirty?.()),
      onDismiss: () => props.onOpenChange(false),
      confirmFn: props.confirmDiscard,
      getConfirmOptions: () =>
        props.dismissConfirmOptions?.() ?? {
          title: "Discard unsaved feedback?",
          description: "Your draft will be cleared if you close now.",
          confirmLabel: "Discard",
          cancelLabel: "Keep editing",
        },
    });
  });

  function handleOpenChange(next: boolean, details?: { cancel?: () => void }) {
    if (next) {
      props.onOpenChange(true);
      return;
    }
    const guard = dismissGuard();
    if (guard) {
      guard.handleOpenChange(next, details);
      return;
    }
    props.onOpenChange(false);
  }

  const isHistoryTab = () => Boolean(props.tabs && props.tabs.value === "history");
  const historyList = () => props.historyItems ?? [];
  const hasAnyWithdrawing = () => historyList().some((item) => item.withdrawing);

  function renderTabs() {
    return (
      <Show when={props.tabs}>
        {(tabsCfg) => (
          <SegmentedControl
            aria-label={tabsCfg().ariaLabel ?? "Feedback view"}
            value={tabsCfg().value}
            onValueChange={(next) => {
              if (next === "compose" || next === "history") {
                tabsCfg().onChange(next);
              }
            }}
            class={props.mobile ? "mt-2 w-full" : "mt-4 w-full"}
          >
            <SegmentedControlItem value="compose" class="flex-1">
              {tabsCfg().composeLabel ?? "Submit feedback"}
            </SegmentedControlItem>
            <SegmentedControlItem value="history" class="flex-1">
              {tabsCfg().historyLabel ?? "History"}
            </SegmentedControlItem>
          </SegmentedControl>
        )}
      </Show>
    );
  }

  function renderCategories() {
    return (
      <Show when={props.categories && props.categories.length > 0}>
        <Show
          when={props.categoryStyle === "pills"}
          fallback={
            <Field>
              <FieldLabel class="text-xs font-medium text-st-muted">
                {props.categoryLabel ?? "Category"}
              </FieldLabel>
              <SegmentedControl
                aria-label={props.categoryAriaLabel ?? props.categoryLabel ?? "Category"}
                value={props.category ?? props.categories?.[0]?.id ?? ""}
                onValueChange={(next) => {
                  if (next) props.onCategoryChange?.(next);
                }}
                class="w-full"
              >
                <For each={props.categories}>
                  {(item) => (
                    <SegmentedControlItem value={item.id} class="flex-1">
                      <span class="inline-flex items-center justify-center gap-1.5">
                        <Show when={item.icon}>{item.icon}</Show>
                        <span>{item.label}</span>
                      </span>
                    </SegmentedControlItem>
                  )}
                </For>
              </SegmentedControl>
            </Field>
          }
        >
          <fieldset disabled={props.submitting} class="grid grid-cols-2 gap-2.5">
            <legend class="sr-only">
              {props.categoryAriaLabel ?? props.categoryLabel ?? "Category"}
            </legend>
            <For each={props.categories}>
              {(item) => {
                const selected = () => (props.category ?? props.categories?.[0]?.id) === item.id;
                return (
                  <label
                    class={[
                      "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border font-medium transition-colors focus-within:outline-2 focus-within:outline-st-focus",
                      selected()
                        ? "border-st-accent bg-st-accent-bg text-st-accent-text"
                        : "border-st-border bg-st-surface-subtle text-st-muted",
                    ]}
                  >
                    <input
                      type="radio"
                      class="sr-only"
                      name={props.categoryFieldName ?? "category"}
                      value={item.id}
                      checked={selected()}
                      onChange={() => props.onCategoryChange?.(item.id)}
                    />
                    <Show when={item.icon}>{item.icon}</Show>
                    <span>{item.label}</span>
                  </label>
                );
              }}
            </For>
          </fieldset>
        </Show>
      </Show>
    );
  }

  function renderHistoryItems() {
    return (
      <div class="flex flex-col gap-2">
        <For each={historyList()}>
          {(item) => (
            <div class="rounded-lg bg-st-surface-subtle px-3 py-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="rounded-md bg-st-surface px-1.5 py-0.5 text-xs font-medium text-st-muted">
                    {item.categoryLabel}
                  </span>
                  <StatusDot tone={item.statusTone} label={item.statusLabel} />
                  <span class="text-xs text-st-subtle-foreground tabular-nums">
                    {item.timeLabel}
                  </span>
                </div>
                <Show when={item.canWithdraw && props.onWithdraw}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={props.submitting || hasAnyWithdrawing()}
                    onClick={() => props.onWithdraw?.(item.id)}
                    class={
                      props.mobile
                        ? "min-h-11 px-2 text-xs text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-destructive-text"
                        : "h-6 px-1.5 text-xs text-st-subtle-foreground [@media(hover:hover)]:hover:text-st-destructive-text"
                    }
                  >
                    {item.withdrawing
                      ? (props.withdrawingLabel ?? "Withdrawing…")
                      : (props.withdrawLabel ?? "Withdraw")}
                  </Button>
                </Show>
              </div>
              <Show when={item.subtitle}>
                <div class="mt-1.5 truncate text-xs text-st-subtle-foreground">{item.subtitle}</div>
              </Show>
              <Show when={item.reply}>
                <p class="mt-2 text-xs whitespace-pre-wrap text-st-muted">
                  {item.replyPrefix ?? "Reply"} {item.reply}
                </p>
              </Show>
              <Show when={item.detail}>
                <p class="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-st-foreground">
                  {item.detail}
                </p>
              </Show>
              <Show when={item.attachments}>
                <div class="mt-2">{item.attachments}</div>
              </Show>
            </div>
          )}
        </For>
      </div>
    );
  }

  function renderBody() {
    return (
      <Show when={!props.composeFallback} fallback={props.composeFallback}>
        <Show when={props.errorBanner}>{props.errorBanner}</Show>

        <Show when={!isHistoryTab()}>
          <form
            onSubmit={(e) => props.onSubmit?.(e)}
            onInput={() => props.onFormInput?.()}
            novalidate={Boolean(props.titleField)}
            class="mt-4 flex flex-col gap-3.5"
          >
            <Show when={props.honeypotName}>
              {(hpName) => (
                <input
                  type="text"
                  name={hpName()}
                  value={props.honeypotValue ?? ""}
                  onInput={(e) => props.onHoneypotChange?.(e.currentTarget.value)}
                  class="st-sr-only"
                  tabindex={-1}
                  autocomplete="off"
                  aria-hidden="true"
                />
              )}
            </Show>

            {renderCategories()}

            <Show when={props.titleField}>
              {(tf) => (
                <Field>
                  <FieldLabel class="text-xs font-medium text-st-muted">{tf().label}</FieldLabel>
                  <Input
                    name={tf().name ?? "title"}
                    required={tf().required}
                    maxlength={tf().maxLength}
                    disabled={props.submitting}
                    value={tf().value}
                    onValueChange={(v) => tf().onValueChange(v)}
                    placeholder={tf().placeholder}
                    class={props.mobile ? "h-11 text-base" : "h-9 text-sm"}
                  />
                </Field>
              )}
            </Show>

            <Field>
              <Show when={props.detailLabel !== undefined}>
                <FieldLabel class="text-xs font-medium text-st-muted">
                  {props.detailLabel}
                </FieldLabel>
              </Show>
              <Show when={props.contextBadge}>
                <div class="mb-2 inline-flex max-w-full items-center rounded-lg bg-st-surface-subtle px-2.5 py-1 text-xs font-medium text-st-muted">
                  <span class="truncate">{props.contextBadge}</span>
                </div>
              </Show>
              <Show
                when={props.renderComposer}
                fallback={
                  <Textarea
                    name={props.detailName ?? "detail"}
                    value={props.detailValue ?? ""}
                    maxlength={props.detailMaxLength}
                    required={props.detailRequired}
                    disabled={props.submitting}
                    onValueChange={(v) => props.onDetailChange?.(v)}
                    rows={props.detailRows ?? 4}
                    placeholder={props.detailPlaceholder}
                    class={["w-full leading-relaxed", props.mobile ? "text-base" : "text-sm"]}
                  />
                }
              >
                {(composer) => composer()()}
              </Show>
              <Show when={props.detailHint}>
                <p class="mt-1.5 text-xs text-st-subtle-foreground">{props.detailHint}</p>
              </Show>
            </Field>

            <Show when={props.submitLabel || props.footerStart || props.footerEnd}>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <Show when={props.submitLabel}>
                    <DialogActionButton
                      mobile={props.mobile}
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={props.submitting || props.submitDisabled}
                    >
                      <Show when={props.submitIcon}>{props.submitIcon}</Show>
                      <span>{props.submitLabel}</span>
                    </DialogActionButton>
                  </Show>
                  {props.footerStart}
                </div>
                <Show when={props.footerEnd}>{props.footerEnd}</Show>
              </div>
            </Show>

            <Show when={props.statusNotice}>{props.statusNotice}</Show>
            <Show when={props.diagnosticsSlot}>{props.diagnosticsSlot}</Show>
          </form>
        </Show>

        <Show when={isHistoryTab() && !props.errorBanner && historyList().length === 0}>
          <p class="py-12 text-center text-xs text-st-subtle-foreground">
            {props.historyEmptyText ?? "No feedback yet."}
          </p>
        </Show>

        <Show when={(isHistoryTab() || props.showHistoryBelowCompose) && historyList().length > 0}>
          <div class="mt-4 border-t border-st-separator pt-3.5">
            <Show when={props.historyHeader}>
              <div class="mb-2 text-xs font-medium text-st-subtle-foreground">
                {props.historyHeader}
              </div>
            </Show>
            {renderHistoryItems()}
          </div>
        </Show>
      </Show>
    );
  }

  return (
    <Show
      when={props.mobile}
      fallback={
        <Dialog open={props.open} onOpenChange={handleOpenChange}>
          <Show when={props.trigger}>
            <DialogTrigger aria-label={props.triggerAriaLabel} class={props.triggerClass}>
              {props.trigger}
            </DialogTrigger>
          </Show>
          <DialogBackdrop />
          <DialogContent
            class={
              props.contentClass ??
              "flex max-h-[85dvh] w-xl max-w-[calc(100vw-2rem)] flex-col overflow-hidden p-5"
            }
          >
            <div class="flex shrink-0 items-start justify-between gap-3">
              <div class="min-w-0">
                <DialogTitle class="flex items-center gap-2 text-sm font-semibold text-st-foreground">
                  <Show when={props.titleIcon}>{props.titleIcon}</Show>
                  <span class="truncate">{props.title}</span>
                </DialogTitle>
                <Show when={props.subtitle}>
                  <DialogDescription class="mt-0.5 truncate text-xs text-st-muted">
                    {props.subtitle}
                  </DialogDescription>
                </Show>
              </div>
              <Show when={props.showCloseButton}>
                <DialogCloseButton label={props.closeLabel ?? "Close"} />
              </Show>
            </div>
            {renderTabs()}
            <div class={props.scrollClass ?? "min-h-0 flex-1 overflow-y-auto overscroll-contain"}>
              {renderBody()}
            </div>
          </DialogContent>
        </Dialog>
      }
    >
      <MobileSheet
        open={props.open}
        onOpenChange={(next, details) => handleOpenChange(next, details)}
        title={typeof props.title === "string" ? props.title : undefined}
        subtitle={typeof props.subtitle === "string" ? props.subtitle : undefined}
        ariaLabel={typeof props.title === "string" ? props.title : "Feedback"}
      >
        {renderTabs()}
        {renderBody()}
      </MobileSheet>
    </Show>
  );
}
