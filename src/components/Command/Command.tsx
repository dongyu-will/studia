import {
  Command as UiCommand,
  CommandEmpty as UiCommandEmpty,
  CommandGroup as UiCommandGroup,
  CommandGroupLabel as UiCommandGroupLabel,
  CommandInput as UiCommandInput,
  CommandItem as UiCommandItem,
  CommandItemIcon as UiCommandItemIcon,
  CommandItems as UiCommandItems,
  CommandItemText as UiCommandItemText,
  CommandList as UiCommandList,
  CommandPage as UiCommandPage,
  CommandSeparator as UiCommandSeparator,
  CommandShortcut as UiCommandShortcut,
  CommandStatus as UiCommandStatus,
  createCommandController,
  type CommandActionDetails,
  type CommandApi,
  type CommandChangeOptions,
  type CommandController,
  type CommandData,
  type CommandDataGroup,
  type CommandDataItem,
  type CommandEmptyState,
  type CommandInputState,
  type CommandItemIconProps,
  type CommandItemIconState,
  type CommandItemProps,
} from "@ui-sdk/solid/command";
import type { JSX } from "@solidjs/web";
import { For, omit, onFlush, Show } from "solid-js";
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "../Dialog/Dialog";
import { Toggle, ToggleGroup } from "../Toggle/Toggle";

export {
  createCommandController,
  UiCommandEmpty as CommandEmpty,
  UiCommandGroup as CommandGroup,
  UiCommandGroupLabel as CommandGroupLabel,
  UiCommandItem as CommandItem,
  UiCommandItemIcon as CommandItemIcon,
  UiCommandItems as CommandItems,
  UiCommandItemText as CommandItemText,
  UiCommandPage as CommandPage,
  UiCommandSeparator as CommandSeparator,
  UiCommandShortcut as CommandShortcut,
  UiCommandStatus as CommandStatus,
};

function DefaultSearchIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-command-search-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export interface CommandProps extends Omit<Parameters<typeof UiCommand>[0], "class"> {
  compact?: boolean;
  class?: string;
}

/** @deprecated Use `CommandProps` instead. */
export type StudiaCommandProps = CommandProps;

export function Command(props: CommandProps) {
  const rest = omit(props, "compact", "class");

  return (
    <UiCommand
      {...rest}
      class={() => {
        const base = props.compact ? "st-command st-compact-command" : "st-command";
        return props.class ? `${base} ${props.class}` : base;
      }}
    />
  );
}

export interface CommandInputProps extends Omit<Parameters<typeof UiCommandInput>[0], "class"> {
  class?: string;
}

export function CommandInput(props: CommandInputProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandInput
      {...rest}
      class={() => (props.class ? `st-command-input ${props.class}` : "st-command-input")}
    />
  );
}

export interface CommandListProps extends Omit<Parameters<typeof UiCommandList>[0], "class"> {
  class?: string;
}

export function CommandList(props: CommandListProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandList
      {...rest}
      class={() => (props.class ? `st-command-list ${props.class}` : "st-command-list")}
    />
  );
}

export interface CommandScopeOption<T extends string = string> {
  id: T;
  label: JSX.Element;
}

export interface CommandScopeBarProps<T extends string = string> {
  scopes: readonly CommandScopeOption<T>[];
  value: T;
  onValueChange: (next: T) => void;
  ariaLabel?: string;
  fallbackValue?: T;
  class?: string;
  itemClass?: string;
}

/** Compact scope filter bar placed below the CommandDialog search header. */
export function CommandScopeBar<T extends string = string>(props: CommandScopeBarProps<T>) {
  return (
    <ToggleGroup
      aria-label={props.ariaLabel ?? "Filter search scope"}
      variant="ghost"
      size="sm"
      deselectable={false}
      value={[props.value]}
      onValueChange={(vals) => {
        const next = (vals[0] as T | undefined) ?? props.fallbackValue ?? props.scopes[0]?.id;
        if (next !== undefined && next !== props.value) {
          props.onValueChange(next);
        }
      }}
      class={
        props.class
          ? `flex flex-wrap items-center gap-1 border-b border-st-separator bg-st-surface-subtle px-3 py-1.5 ${props.class}`
          : "flex flex-wrap items-center gap-1 border-b border-st-separator bg-st-surface-subtle px-3 py-1.5"
      }
    >
      <For each={props.scopes}>
        {(item) => (
          <Toggle
            value={item.id}
            variant="ghost"
            size="sm"
            class={
              props.itemClass
                ? `h-6 min-h-0 rounded-md px-2 py-0 text-xs font-medium text-st-muted data-pressed:bg-st-accent-bg data-pressed:font-semibold data-pressed:text-st-accent-text ${props.itemClass}`
                : "h-6 min-h-0 rounded-md px-2 py-0 text-xs font-medium text-st-muted data-pressed:bg-st-accent-bg data-pressed:font-semibold data-pressed:text-st-accent-text"
            }
          >
            {item.label}
          </Toggle>
        )}
      </For>
    </ToggleGroup>
  );
}

export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: JSX.Element;
  placeholder?: string;
  inputAriaLabel?: string;
  searchIcon?: JSX.Element | null;
  headerActions?: JSX.Element;
  scopes?: readonly CommandScopeOption<string>[];
  scope?: string;
  onScopeChange?: (next: string) => void;
  scopeAriaLabel?: string;
  scopeBarClass?: string;
  footer?: JSX.Element;
  onAction?: (value: string, details: CommandActionDetails) => void;
  closeOnAction?: boolean;
  controller?: CommandController;
  filter?: CommandProps["filter"];
  query?: string;
  defaultQuery?: string;
  onQueryChange?: CommandProps["onQueryChange"];
  anchored?: boolean;
  instant?: boolean;
  commandClass?: string;
  headerClass?: string;
  inputClass?: string;
  class?: string;
  children?: JSX.Element;
}

export function CommandDialog(props: CommandDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={(next) => props.onOpenChange(next)}>
      <DialogBackdrop data-motion-instant={props.instant ? "" : undefined} />
      <DialogContent
        anchored={props.anchored ?? true}
        data-motion-instant={props.instant ? "" : undefined}
        class={
          props.class ? `st-command-dialog-content ${props.class}` : "st-command-dialog-content"
        }
      >
        <DialogTitle class="st-sr-only">{props.title ?? "Command palette"}</DialogTitle>
        <Command
          controller={props.controller}
          filter={props.filter}
          query={props.query}
          defaultQuery={props.defaultQuery}
          onQueryChange={props.onQueryChange}
          class={props.commandClass}
          onAction={(value, details) => {
            if (props.closeOnAction === false || details.event?.defaultPrevented) {
              props.onAction?.(value, details);
              return;
            }
            props.onOpenChange(false);
            if (props.onAction) {
              const run = props.onAction;
              onFlush(() => run(value, details));
            }
          }}
        >
          <div
            class={
              props.headerClass
                ? `st-command-dialog-header ${props.headerClass}`
                : "st-command-dialog-header"
            }
          >
            <Show when={props.searchIcon !== null}>
              <Show when={props.searchIcon !== undefined} fallback={<DefaultSearchIcon />}>
                <span class="st-command-search-icon" aria-hidden="true">
                  {props.searchIcon}
                </span>
              </Show>
            </Show>
            <CommandInput
              aria-label={props.inputAriaLabel ?? "Search commands"}
              placeholder={props.placeholder ?? "Type a command or search…"}
              class={props.inputClass}
            />
            <Show when={props.headerActions !== undefined}>
              <div class="st-command-dialog-header-actions">{props.headerActions}</div>
            </Show>
          </div>
          <Show when={props.scopes && props.scope !== undefined && props.onScopeChange}>
            <CommandScopeBar
              scopes={props.scopes!}
              value={props.scope!}
              onValueChange={(next) => props.onScopeChange?.(next)}
              ariaLabel={props.scopeAriaLabel}
              class={props.scopeBarClass}
            />
          </Show>
          {props.children}
          <Show when={props.footer !== undefined}>
            <div class="st-command-dialog-footer">{props.footer}</div>
          </Show>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export {
  type CommandActionDetails,
  type CommandApi,
  type CommandChangeOptions,
  type CommandController,
  type CommandData,
  type CommandDataGroup,
  type CommandDataItem,
  type CommandEmptyState,
  type CommandInputState,
  type CommandItemIconProps,
  type CommandItemIconState,
  type CommandItemProps,
};
