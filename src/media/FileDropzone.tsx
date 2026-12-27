import type { JSX } from "@solidjs/web";
import { announce } from "@ui-sdk/core";
import {
  createFileInputController,
  FileInput,
  FileInputDropzone,
  FileInputTrigger,
  formatFileSize,
  type FileInputController,
  type FileInputDropzoneState,
  type FileInputDropzoneTarget,
  type FileInputOptions,
  type FileInputPasteTarget,
  type FileInputState,
  type FileInputValueChangeDetails,
  type FileRejection,
  type FileRejectionReason,
} from "@ui-sdk/solid/file-input";
import { useShortcutHint } from "@ui-sdk/solid/shortcuts";
import { omit, Show } from "solid-js";

export const createFileDropzoneController = createFileInputController;
export { formatFileSize };

export type FileDropzoneController = FileInputController;
export type FileDropzoneState = FileInputDropzoneState;
export type FileDropzoneRootState = FileInputState;
export type FileDropzoneRejectItem = FileRejection;
export type FileDropzoneRejectReason = FileRejectionReason;
export type FileDropzoneChangeDetails = FileInputValueChangeDetails;
export type FileDropzonePasteTarget = FileInputPasteTarget;
export type FileDropzoneTarget = FileInputDropzoneTarget;
export type FileDropzoneVariant = "surface" | "plain";

function mergeClass<S>(
  base: string,
  custom: JSX.ClassValue | ((state: S) => JSX.ClassValue) | undefined,
  state: S,
): JSX.ClassValue {
  if (custom === undefined) return base;
  return [base, typeof custom === "function" ? custom(state) : custom];
}

function announceTransientFiles(
  added: File[],
  details: FileInputValueChangeDetails,
  customAnnouncement?: FileInputOptions["announcement"],
) {
  if (added.length === 0) return;
  const message = customAnnouncement
    ? customAnnouncement({
        reason: details.reason,
        added,
        removed: details.removed,
        rejected: details.rejected,
      })
    : `${added.length} ${added.length === 1 ? "file" : "files"} added.`;
  if (message) {
    announce(message, { priority: "polite" });
  }
}

function UploadIconSvg() {
  return (
    <svg
      aria-hidden="true"
      class="size-7 shrink-0 text-st-subtle-foreground"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 16V4m0 0-4 4m4-4 4 4" />
      <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  );
}

function CameraIconSvg() {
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
      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

export type FileDropzoneTriggerProps = Parameters<typeof FileInputTrigger>[0] & {
  /** Optional Studia button appearance preset. Omit for bare trigger styling. */
  variant?: "primary" | "secondary" | "ghost";
};

export function FileDropzoneTrigger(props: FileDropzoneTriggerProps) {
  const rest = omit(props, "variant", "class");
  return (
    <FileInputTrigger
      {...rest}
      data-variant={props.variant}
      class={(state) => {
        const variantClass =
          props.variant === "primary"
            ? "st-button st-button-sm st-button-primary"
            : props.variant === "secondary"
              ? "st-button st-button-sm st-button-secondary"
              : props.variant === "ghost"
                ? "st-button st-button-sm st-button-ghost"
                : undefined;
        const extra = typeof props.class === "function" ? props.class(state) : props.class;
        if (!variantClass && !extra) return "st-file-dropzone-trigger";
        if (!variantClass) return ["st-file-dropzone-trigger", extra];
        if (!extra) return ["st-file-dropzone-trigger", variantClass];
        return ["st-file-dropzone-trigger", variantClass, extra];
      }}
    />
  );
}

export type FilePickerTriggerProps = Omit<
  FileInputOptions,
  "value" | "defaultValue" | "onValueChange"
> & {
  /** Transient callback invoked with newly accepted files; underlying FileInput resets immediately. */
  onFiles: (files: File[], details: FileInputValueChangeDetails) => void;
  /** Optional Studia button appearance preset. Omit for bare trigger styling. */
  variant?: "primary" | "secondary" | "ghost";
  /** Classes applied to the outer `FileInput` wrapper (defaults to compact inline root). */
  rootClass?: JSX.ClassValue;
  /** Classes applied to the `FileInputTrigger` button. */
  class?: FileDropzoneTriggerProps["class"];
  style?: JSX.CSSProperties | string;
  "aria-label"?: string;
  "aria-busy"?: JSX.AriaAttributes["aria-busy"];
  title?: string;
  onClick?: FileDropzoneTriggerProps["onClick"];
  render?: FileDropzoneTriggerProps["render"];
  /** Omit both `children` and `render` for controller-driven hidden pickers. */
  children?: JSX.Element;
};

/**
 * Transient file picker composed on `@ui-sdk/solid/file-input`.
 * Always resets its controlled value to `[]` via `details.cancel()` so repeated
 * picks of the same file still trigger `onFiles`.
 */
export function FilePickerTrigger(props: FilePickerTriggerProps) {
  return (
    <FileInput
      accept={props.accept}
      multiple={props.multiple}
      maxFiles={props.maxFiles}
      maxSize={props.maxSize}
      minSize={props.minSize}
      capture={props.capture}
      directory={props.directory}
      validate={props.validate}
      disabled={props.disabled}
      required={props.required}
      name={props.name}
      form={props.form}
      announcement={props.announcement}
      debug={props.debug}
      controller={props.controller}
      value={[]}
      onValueChange={(_next, details) => {
        const added = [...details.added];
        details.cancel();
        if (added.length > 0) {
          announceTransientFiles(added, details, props.announcement);
          props.onFiles(added, details);
        }
      }}
      onReject={props.onReject}
      class={() => ["st-file-picker-root", props.rootClass]}
    >
      <Show when={props.children !== undefined || props.render !== undefined}>
        <FileDropzoneTrigger
          variant={props.variant}
          class={props.class}
          style={props.style}
          aria-label={props["aria-label"]}
          aria-busy={props["aria-busy"]}
          title={props.title}
          onClick={props.onClick}
          render={props.render}
        >
          {props.children}
        </FileDropzoneTrigger>
      </Show>
    </FileInput>
  );
}

export type FileDropzoneProps = Omit<FileInputOptions, "capture"> & {
  /** Transient capture callback invoked with newly accepted files. */
  onFiles?: (files: File[], details: FileInputValueChangeDetails) => void;
  /** Drop target scope (`"document"` listens across the entire page). */
  target?: FileInputDropzoneTarget;
  /** Extra clipboard paste target element, selector, accessor, or `"document"`. */
  pasteTarget?: FileInputPasteTarget;
  /** Highlights the dropzone as the active paste target. */
  selected?: boolean;
  /** Visual variant: `"surface"` (dashed card) or `"plain"` (wrapper for custom surfaces). */
  variant?: FileDropzoneVariant;
  /** Classes applied to the outer `FileInput` root wrapper. */
  rootClass?: JSX.ClassValue;
  /** Classes applied to the `FileInputDropzone` surface. */
  class?: JSX.ClassValue | ((state: FileInputDropzoneState) => JSX.ClassValue);
  style?: JSX.CSSProperties | string;
  tabindex?: number | string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  onFocusIn?: JSX.FocusEventHandlerUnion<HTMLDivElement, FocusEvent>;
  onPointerDown?: JSX.EventHandlerUnion<HTMLDivElement, PointerEvent>;
  onClick?: JSX.EventHandlerUnion<HTMLDivElement, MouseEvent>;
  /** Custom inner content. When omitted, renders a default empty-state upload card. */
  children?: JSX.Element | ((state: FileInputDropzoneState) => JSX.Element);
  /** Default empty-state icon slot. */
  icon?: JSX.Element;
  /** Default empty-state heading. */
  title?: string;
  /** Default empty-state helper text (defaults to clipboard paste shortcut hint). */
  description?: string;
  /** Shows the platform-aware `Ctrl+V` / `⌘V` hint in the default empty state. */
  showPasteHint?: boolean;
  /** Label for the default browse trigger button. */
  triggerLabel?: string;
  /** Style variant for the default browse trigger button. */
  triggerVariant?: "primary" | "secondary" | "ghost";
  /** Optional mobile/camera capture mode rendered as a companion button in default empty UI. */
  capture?: "environment" | "user" | boolean;
  /** Label for the optional camera capture button. */
  captureLabel?: string;
  /** Icon slot for the optional camera capture button. */
  captureIcon?: JSX.Element;
};

/**
 * Drag-and-drop + clipboard-paste upload zone composed on `@ui-sdk/solid/file-input`.
 * Supports both standalone empty-state upload cards and plain wrapper mode around
 * `ImageThumbnailStrip` or custom editors.
 */
export function FileDropzone(props: FileDropzoneProps) {
  const pasteShortcut = useShortcutHint("mod+v");
  const fallbackController = createFileInputController();
  const activeController = () => props.controller ?? fallbackController;

  const isTransient = () =>
    props.onFiles !== undefined &&
    props.value === undefined &&
    props.defaultValue === undefined &&
    props.onValueChange === undefined;

  const defaultDescription = () => {
    if (props.description !== undefined) return props.description;
    if (props.showPasteHint === false) return undefined;
    return `Or press ${pasteShortcut.text()} to paste from clipboard`;
  };

  const renderEmptyState = () => (
    <div class="st-file-dropzone-empty">
      {props.icon === undefined ? <UploadIconSvg /> : props.icon}
      <div class="st-file-dropzone-title" lang={props.title === undefined ? "en" : undefined}>
        {props.title ?? "Drop files here"}
      </div>
      <Show when={defaultDescription()}>
        {(text) => (
          <div
            class="st-file-dropzone-description"
            lang={props.description === undefined ? "en" : undefined}
          >
            {text()}
          </div>
        )}
      </Show>
      <div class="st-file-dropzone-actions">
        <FileDropzoneTrigger
          variant={props.triggerVariant ?? "primary"}
          lang={props.triggerLabel === undefined ? "en" : undefined}
        >
          {props.triggerLabel ?? "Choose files"}
        </FileDropzoneTrigger>
        <Show when={props.capture}>
          {(captureMode) => (
            <FilePickerTrigger
              accept={props.accept}
              capture={captureMode()}
              maxSize={props.maxSize}
              minSize={props.minSize}
              validate={props.validate}
              disabled={props.disabled}
              variant="secondary"
              rootClass="st-file-dropzone-camera-root"
              announcement={props.onFiles ? props.announcement : () => null}
              onFiles={(added, details) => {
                if (props.onFiles) {
                  props.onFiles(added, details);
                } else {
                  activeController().addFiles(added);
                }
              }}
              onReject={props.onReject}
            >
              {props.captureIcon === undefined ? <CameraIconSvg /> : props.captureIcon}
              <span lang={props.captureLabel === undefined ? "en" : undefined}>
                {props.captureLabel ?? "Take photo"}
              </span>
            </FilePickerTrigger>
          )}
        </Show>
      </div>
    </div>
  );

  return (
    <FileInput
      accept={props.accept}
      multiple={props.multiple}
      maxFiles={props.maxFiles}
      maxSize={props.maxSize}
      minSize={props.minSize}
      validate={props.validate}
      disabled={props.disabled}
      required={props.required}
      name={props.name}
      form={props.form}
      directory={props.directory}
      announcement={props.announcement}
      debug={props.debug}
      controller={activeController()}
      value={isTransient() ? [] : props.value}
      defaultValue={isTransient() ? undefined : props.defaultValue}
      onValueChange={(next, details) => {
        if (isTransient()) {
          const added = [...details.added];
          details.cancel();
          if (added.length > 0) {
            announceTransientFiles(added, details, props.announcement);
            props.onFiles?.(added, details);
          }
          return;
        }
        props.onValueChange?.(next, details);
        if (props.onFiles && details.added.length > 0) {
          props.onFiles([...details.added], details);
        }
      }}
      onReject={props.onReject}
      class={() => ["st-file-dropzone-root", props.rootClass]}
    >
      <FileInputDropzone
        target={props.target}
        pasteTarget={props.pasteTarget}
        tabindex={props.tabindex}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        onFocusIn={props.onFocusIn}
        onPointerDown={props.onPointerDown}
        onClick={props.onClick}
        style={props.style}
        data-variant={props.variant ?? "surface"}
        data-selected={props.selected ? "" : undefined}
        class={(state) => mergeClass("st-file-dropzone", props.class, state)}
      >
        {(state) =>
          props.children === undefined
            ? renderEmptyState()
            : typeof props.children === "function"
              ? props.children(state)
              : props.children
        }
      </FileInputDropzone>
    </FileInput>
  );
}

export {
  ImageUploadPickerButton,
  ImageUploadTrigger,
  type ImageUploadPickerButtonProps,
  type ImageUploadTriggerProps,
} from "./ImageUploadTrigger";
