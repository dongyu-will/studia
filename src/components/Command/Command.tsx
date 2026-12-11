import {
  Command as UiCommand,
  CommandEmpty as UiCommandEmpty,
  CommandGroup as UiCommandGroup,
  CommandGroupLabel as UiCommandGroupLabel,
  CommandInput as UiCommandInput,
  CommandItem as UiCommandItem,
  CommandItemIcon as UiCommandItemIcon,
  CommandItems,
  CommandItemText as UiCommandItemText,
  CommandList as UiCommandList,
  CommandPage,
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
  type CommandItemIconProps as UiCommandItemIconProps,
  type CommandItemIconState,
  type CommandItemProps as UiCommandItemProps,
  type CommandItemState,
  type CommandItemTextState,
  type CommandListState,
  type CommandOptions,
  type CommandPageProps,
  type CommandPagesChangeReason,
  type CommandProps as UiCommandProps,
  type CommandQueryChangeReason,
  type CommandShortcutProps as UiCommandShortcutProps,
  type CommandShortcutState,
  type CommandState,
  type CommandStatusState,
  type CommandValueChangeDetails,
  type CommandValueChangeReason,
} from "@ui-sdk/solid/command";
import { omit } from "solid-js";

export interface CommandProps extends Omit<UiCommandProps, "class"> {
  bordered?: boolean;
  class?: string;
}

export function Command(props: CommandProps) {
  const rest = omit(props, "bordered", "class");

  return (
    <UiCommand
      {...rest}
      data-bordered={props.bordered === false ? "false" : "true"}
      class={() => (props.class ? `st-command ${props.class}` : "st-command")}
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

export interface CommandItemProps extends Omit<
  UiCommandItemProps & Parameters<typeof UiCommandItem>[0],
  "class"
> {
  class?: string;
}

export function CommandItem(props: CommandItemProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandItem
      {...rest}
      class={() => (props.class ? `st-command-item ${props.class}` : "st-command-item")}
    />
  );
}

export interface CommandItemTextProps extends Omit<
  Parameters<typeof UiCommandItemText>[0],
  "class"
> {
  class?: string;
}

export function CommandItemText(props: CommandItemTextProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandItemText
      {...rest}
      class={() => (props.class ? `st-command-item-text ${props.class}` : "st-command-item-text")}
    />
  );
}

export interface CommandItemIconProps extends Omit<
  Parameters<typeof UiCommandItemIcon>[0],
  "class"
> {
  class?: string;
}

export function CommandItemIcon(props: CommandItemIconProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandItemIcon
      {...rest}
      class={() => (props.class ? `st-command-item-icon ${props.class}` : "st-command-item-icon")}
    />
  );
}

export interface CommandShortcutProps extends Omit<
  Parameters<typeof UiCommandShortcut>[0],
  "class"
> {
  class?: string;
}

export function CommandShortcut(props: CommandShortcutProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandShortcut
      {...rest}
      class={() => (props.class ? `st-command-shortcut ${props.class}` : "st-command-shortcut")}
    />
  );
}

export interface CommandGroupProps extends Omit<Parameters<typeof UiCommandGroup>[0], "class"> {
  class?: string;
}

export function CommandGroup(props: CommandGroupProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandGroup
      {...rest}
      class={() => (props.class ? `st-command-group ${props.class}` : "st-command-group")}
    />
  );
}

export interface CommandGroupLabelProps extends Omit<
  Parameters<typeof UiCommandGroupLabel>[0],
  "class"
> {
  class?: string;
}

export function CommandGroupLabel(props: CommandGroupLabelProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandGroupLabel
      {...rest}
      class={() =>
        props.class ? `st-command-group-label ${props.class}` : "st-command-group-label"
      }
    />
  );
}

export interface CommandSeparatorProps extends Omit<
  Parameters<typeof UiCommandSeparator>[0],
  "class"
> {
  class?: string;
}

export function CommandSeparator(props: CommandSeparatorProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandSeparator
      {...rest}
      class={() => (props.class ? `st-command-separator ${props.class}` : "st-command-separator")}
    />
  );
}

export interface CommandEmptyProps extends Omit<Parameters<typeof UiCommandEmpty>[0], "class"> {
  class?: string;
}

export function CommandEmpty(props: CommandEmptyProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandEmpty
      {...rest}
      class={() => (props.class ? `st-command-empty ${props.class}` : "st-command-empty")}
    />
  );
}

export interface CommandStatusProps extends Omit<Parameters<typeof UiCommandStatus>[0], "class"> {
  class?: string;
}

export function CommandStatus(props: CommandStatusProps) {
  const rest = omit(props, "class");

  return (
    <UiCommandStatus
      {...rest}
      class={() => (props.class ? `st-command-status ${props.class}` : "st-command-status")}
    />
  );
}

export {
  CommandItems,
  CommandPage,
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
  type CommandItemIconState,
  type CommandItemState,
  type CommandItemTextState,
  type CommandListState,
  type CommandOptions,
  type CommandPageProps,
  type CommandPagesChangeReason,
  type CommandQueryChangeReason,
  type CommandShortcutState,
  type CommandState,
  type CommandStatusState,
  type CommandValueChangeDetails,
  type CommandValueChangeReason,
  type UiCommandItemIconProps,
  type UiCommandItemProps,
  type UiCommandShortcutProps,
};
