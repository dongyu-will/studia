import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { callEventHandler } from "../internal/compose";
import {
  FileDropzoneTrigger,
  FilePickerTrigger,
  type FileDropzoneTriggerProps,
  type FilePickerTriggerProps,
} from "./FileDropzone";

function ImageIconSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 15-4.5-4.5L7 20" />
    </svg>
  );
}

export interface ImageUploadTriggerProps {
  busy?: boolean;
  label?: string;
  busyLabel?: string;
  variant?: "ghost" | "secondary" | "primary";
  disabled?: boolean;
  icon?: JSX.Element;
  /** Stops click propagation so nested triggers do not focus parent dropzones. Defaults to true. */
  stopPropagation?: boolean;
  class?: FileDropzoneTriggerProps["class"];
  style?: JSX.CSSProperties | string;
  title?: string;
  "aria-label"?: string;
  onClick?: FileDropzoneTriggerProps["onClick"];
  children?: JSX.Element;
}

/** Compact image-upload button bound to a surrounding `FileDropzone` context. */
export function ImageUploadTrigger(props: ImageUploadTriggerProps) {
  const variant = () => props.variant ?? "ghost";
  const isDefaultText = () =>
    props.busy ? props.busyLabel === undefined : props.label === undefined;
  const text = () =>
    props.busy ? (props.busyLabel ?? "Processing…") : (props.label ?? "Upload image");

  return (
    <FileDropzoneTrigger
      variant={variant()}
      disabled={props.disabled || props.busy}
      aria-label={props["aria-label"] ?? (props.children === undefined ? text() : undefined)}
      aria-busy={props.busy ? "true" : undefined}
      title={props.title}
      style={props.style}
      onClick={(event) => {
        if (props.stopPropagation !== false) {
          event.stopPropagation();
        }
        callEventHandler(props.onClick, event);
      }}
      class={(state) => {
        const extra = typeof props.class === "function" ? props.class(state) : props.class;
        return extra === undefined ? "st-upload-trigger" : ["st-upload-trigger", extra];
      }}
    >
      <Show when={props.children === undefined} fallback={props.children}>
        {props.icon === undefined ? <ImageIconSvg /> : props.icon}
        <span lang={isDefaultText() ? "en" : undefined}>{text()}</span>
      </Show>
    </FileDropzoneTrigger>
  );
}

export interface ImageUploadPickerButtonProps {
  onFiles: FilePickerTriggerProps["onFiles"];
  onReject?: FilePickerTriggerProps["onReject"];
  accept?: FilePickerTriggerProps["accept"];
  multiple?: FilePickerTriggerProps["multiple"];
  maxFiles?: FilePickerTriggerProps["maxFiles"];
  maxSize?: FilePickerTriggerProps["maxSize"];
  minSize?: FilePickerTriggerProps["minSize"];
  capture?: FilePickerTriggerProps["capture"];
  validate?: FilePickerTriggerProps["validate"];
  disabled?: boolean;
  busy?: boolean;
  label?: string;
  busyLabel?: string;
  variant?: "ghost" | "secondary" | "primary";
  icon?: JSX.Element;
  rootClass?: FilePickerTriggerProps["rootClass"];
  class?: FilePickerTriggerProps["class"];
  style?: JSX.CSSProperties | string;
  title?: string;
  "aria-label"?: string;
  announcement?: FilePickerTriggerProps["announcement"];
  controller?: FilePickerTriggerProps["controller"];
  onClick?: FilePickerTriggerProps["onClick"];
  children?: JSX.Element;
}

/** Standalone compact transient image picker with busy state and unified upload trigger sizing. */
export function ImageUploadPickerButton(props: ImageUploadPickerButtonProps) {
  const variant = () => props.variant ?? "ghost";
  const isDefaultText = () =>
    props.busy ? props.busyLabel === undefined : props.label === undefined;
  const text = () =>
    props.busy ? (props.busyLabel ?? "Processing…") : (props.label ?? "Upload image");

  return (
    <FilePickerTrigger
      variant={variant()}
      accept={props.accept ?? "image/*"}
      multiple={props.multiple}
      maxFiles={props.maxFiles}
      maxSize={props.maxSize ?? 10 * 1024 * 1024}
      minSize={props.minSize}
      capture={props.capture}
      validate={props.validate}
      disabled={props.disabled || props.busy}
      announcement={props.announcement}
      controller={props.controller}
      onFiles={(files, details) => props.onFiles(files, details)}
      onReject={props.onReject}
      aria-label={props["aria-label"] ?? (props.children === undefined ? text() : undefined)}
      aria-busy={props.busy ? "true" : undefined}
      title={props.title}
      style={props.style}
      onClick={props.onClick}
      rootClass={props.rootClass}
      class={(state) => {
        const extra = typeof props.class === "function" ? props.class(state) : props.class;
        return extra === undefined ? "st-upload-trigger" : ["st-upload-trigger", extra];
      }}
    >
      <Show when={props.children === undefined} fallback={props.children}>
        {props.icon === undefined ? <ImageIconSvg /> : props.icon}
        <span lang={isDefaultText() ? "en" : undefined}>{text()}</span>
      </Show>
    </FilePickerTrigger>
  );
}
