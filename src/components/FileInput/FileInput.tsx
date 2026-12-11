import {
  createFileInputController,
  FileInput as UiFileInput,
  FileInputDropzone as UiFileInputDropzone,
  FileInputItem as UiFileInputItem,
  FileInputItemRemove as UiFileInputItemRemove,
  FileInputList as UiFileInputList,
  FileInputTrigger as UiFileInputTrigger,
  formatFileSize,
  relativePath,
  type FileInputApi,
  type FileInputChange,
  type FileInputChangeOptions,
  type FileInputController,
  type FileInputDropzoneProps as UiFileInputDropzoneProps,
  type FileInputDropzoneState,
  type FileInputDropzoneTarget,
  type FileInputItemProps as UiFileInputItemProps,
  type FileInputItemRemoveState,
  type FileInputItemState,
  type FileInputOptions,
  type FileInputPasteTarget,
  type FileInputState,
  type FileInputTriggerProps as UiFileInputTriggerProps,
  type FileInputValueChangeDetails,
  type FileInputValueChangeReason,
  type FileLike,
  type FileRejection,
  type FileRejectionReason,
  type FileRules,
} from "@ui-sdk/solid/file-input";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

function RemoveIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface FileInputProps extends Omit<Parameters<typeof UiFileInput>[0], "class"> {
  class?: string;
}

export function FileInput(props: FileInputProps) {
  const rest = omit(props, "class");

  return (
    <UiFileInput
      {...rest}
      class={() => (props.class ? `st-file-input ${props.class}` : "st-file-input")}
    />
  );
}

export interface FileInputDropzoneProps extends Omit<
  Parameters<typeof UiFileInputDropzone>[0],
  "class"
> {
  class?: string;
}

export function FileInputDropzone(props: FileInputDropzoneProps) {
  const rest = omit(props, "class");

  return (
    <UiFileInputDropzone
      {...rest}
      class={() =>
        props.class
          ? `st-file-input-dropzone st-focus-ring ${props.class}`
          : "st-file-input-dropzone st-focus-ring"
      }
    />
  );
}

export interface FileInputTriggerProps extends Omit<
  Parameters<typeof UiFileInputTrigger>[0],
  "class"
> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  class?: string;
}

export function FileInputTrigger(props: FileInputTriggerProps) {
  const rest = omit(props, "variant", "size", "class");

  return (
    <UiFileInputTrigger
      {...rest}
      data-variant={props.variant ?? "secondary"}
      data-size={props.size ?? "sm"}
      class={() =>
        props.class
          ? `st-button st-file-input-trigger st-focus-ring ${props.class}`
          : "st-button st-file-input-trigger st-focus-ring"
      }
    />
  );
}

export interface FileInputListProps extends Omit<Parameters<typeof UiFileInputList>[0], "class"> {
  class?: string;
}

export function FileInputList(props: FileInputListProps) {
  const rest = omit(props, "class");

  return (
    <UiFileInputList
      {...rest}
      class={() => (props.class ? `st-file-input-list ${props.class}` : "st-file-input-list")}
    />
  );
}

export interface FileInputItemProps extends Omit<Parameters<typeof UiFileInputItem>[0], "class"> {
  class?: string;
}

export function FileInputItem(props: FileInputItemProps) {
  const rest = omit(props, "class");

  return (
    <UiFileInputItem
      {...rest}
      class={() =>
        props.class
          ? `st-file-input-item st-focus-ring ${props.class}`
          : "st-file-input-item st-focus-ring"
      }
    />
  );
}

export interface FileInputItemRemoveProps extends Omit<
  Parameters<typeof UiFileInputItemRemove>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: FileInputItemRemoveState) => JSX.Element);
}

export function FileInputItemRemove(props: FileInputItemRemoveProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiFileInputItemRemove
      {...rest}
      class={() =>
        props.class
          ? `st-file-input-item-remove st-focus-ring ${props.class}`
          : "st-file-input-item-remove st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <RemoveIcon />
        </Show>
      )}
    </UiFileInputItemRemove>
  );
}

export {
  createFileInputController,
  formatFileSize,
  relativePath,
  type FileInputApi,
  type FileInputChange,
  type FileInputChangeOptions,
  type FileInputController,
  type FileInputDropzoneState,
  type FileInputDropzoneTarget,
  type FileInputItemRemoveState,
  type FileInputItemState,
  type FileInputOptions,
  type FileInputPasteTarget,
  type FileInputState,
  type FileInputValueChangeDetails,
  type FileInputValueChangeReason,
  type FileLike,
  type FileRejection,
  type FileRejectionReason,
  type FileRules,
  type UiFileInputDropzoneProps,
  type UiFileInputItemProps,
  type UiFileInputTriggerProps,
};
