import type { JSX } from "@solidjs/web";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createEffect, createSignal, Show } from "solid-js";
import {
  AvatarPresetPicker,
  type AvatarColorPreset,
  type AvatarImagePreset,
} from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import {
  confirmAction,
  createDismissGuard,
  type ConfirmDialogOptions,
} from "../Dialog/confirmState";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../Dialog/Dialog";
import { DialogCancelButton, DialogCloseButton } from "../Dialog/DialogParts";

export interface ProfileEditDialogProps<ID extends string = string> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profileKey?: string;
  title?: string;
  description?: string;
  showCloseButton?: boolean;
  closeLabel?: string;
  nickname: string;
  allowNicknameEdit?: boolean;
  nicknameLabel?: string;
  nicknameMaxLength?: number;
  nicknameRequired?: boolean;
  nicknameReadonlyNotice?: string;
  bio: string;
  bioLabel?: string;
  bioPlaceholder?: string;
  bioHint?: string;
  bioMaxLength?: number;
  avatarPreset: ID;
  avatarPickerAriaLabel?: string;
  avatarImageLabel?: string;
  avatarColorLabel?: string;
  imagePresets?: readonly AvatarImagePreset<ID>[];
  colorPresets?: readonly AvatarColorPreset<ID>[];
  imageFallbackText?: string | ((draftNickname: string) => string);
  renderAvatar: (state: { nickname: string; preset: ID }) => JSX.Element;
  settingsHint?: string;
  settingsActionLabel?: string;
  onOpenSettings?: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  discardConfirmTitle?: string;
  discardConfirmDescription?: string;
  discardConfirmLabel?: string;
  discardCancelLabel?: string;
  confirmFn?: (options: ConfirmDialogOptions) => Promise<boolean>;
  onSave: (draft: { nickname: string; bio: string; avatarPreset: ID }) => void;
}

/** Shared profile editing dialog with avatar preset picker, dirty-state close guard, and optional settings link. */
export function ProfileEditDialog<ID extends string = string>(props: ProfileEditDialogProps<ID>) {
  const [draftNickname, setDraftNickname] = createSignal("");
  const [draftBio, setDraftBio] = createSignal("");
  const [draftPreset, setDraftPreset] = createSignal<string | null>(null);
  const currentPreset = () => (draftPreset() ?? props.avatarPreset) as ID;

  createEffect(
    () =>
      props.open
        ? {
            key: props.profileKey ?? "",
            nickname: props.nickname,
            bio: props.bio,
            preset: props.avatarPreset,
          }
        : null,
    (next, prev) => {
      if (next && (!prev || next.key !== prev.key)) {
        setDraftNickname(next.nickname);
        setDraftBio(next.bio);
        setDraftPreset(next.preset as string);
      }
    },
  );

  const canEditNickname = () => props.allowNicknameEdit ?? true;
  const requireNickname = () => canEditNickname() && (props.nicknameRequired ?? true);

  function isDirty(): boolean {
    const nicknameChanged = canEditNickname() && draftNickname() !== props.nickname;
    return nicknameChanged || draftBio() !== props.bio || currentPreset() !== props.avatarPreset;
  }

  const dismissGuard = createDismissGuard({
    isDirty,
    onDismiss: () => props.onOpenChange(false),
    confirmFn: (options) => (props.confirmFn ?? confirmAction)(options),
    getConfirmOptions: () => ({
      title: props.discardConfirmTitle ?? "Discard unsaved profile changes?",
      description:
        props.discardConfirmDescription ?? "Unsaved profile changes will be lost if you close.",
      confirmLabel: props.discardConfirmLabel ?? "Discard and close",
      cancelLabel: props.discardCancelLabel ?? "Keep editing",
    }),
  });

  function handleSave(event: SubmitEvent) {
    event.preventDefault();
    const trimmedNickname = draftNickname().trim();
    if (requireNickname() && !trimmedNickname) return;
    props.onSave({
      nickname: canEditNickname() ? trimmedNickname : props.nickname,
      bio: draftBio(),
      avatarPreset: currentPreset(),
    });
    props.onOpenChange(false);
  }

  function handleOpenSettings() {
    const openSettings = props.onOpenSettings;
    if (!openSettings) return;
    void dismissGuard.requestDismiss().then((ok) => {
      if (ok) openSettings();
    });
  }

  const resolvedFallbackText = () => {
    const fnOrStr = props.imageFallbackText;
    if (typeof fnOrStr === "function") return fnOrStr(draftNickname());
    return fnOrStr;
  };

  return (
    <Dialog
      open={props.open}
      onOpenChange={(next, details) => {
        if (next) {
          props.onOpenChange(true);
          return;
        }
        dismissGuard.handleOpenChange(next, details);
      }}
    >
      <DialogBackdrop />
      <DialogContent class="max-h-[calc(var(--shell-height,100dvh)*0.90)] w-full max-w-md overflow-y-auto rounded-2xl bg-st-surface p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <DialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
              {props.title ?? "Edit profile"}
            </DialogTitle>
            <Show when={props.description}>
              <DialogDescription class="mt-0.5 text-xs text-st-muted">
                {props.description}
              </DialogDescription>
            </Show>
          </div>
          <Show when={props.showCloseButton}>
            <DialogCloseButton label={props.closeLabel ?? "Close"} />
          </Show>
        </div>

        <form onSubmit={handleSave} class="mt-3.5 flex flex-col gap-3.5">
          <div class="flex items-center gap-3.5 rounded-xl bg-st-surface-subtle/60 p-3">
            {props.renderAvatar({ nickname: draftNickname(), preset: currentPreset() })}
            <AvatarPresetPicker<ID>
              value={currentPreset()}
              onValueChange={(next) => setDraftPreset(next as string)}
              ariaLabel={props.avatarPickerAriaLabel}
              imageLabel={props.avatarImageLabel}
              colorLabel={props.avatarColorLabel}
              imageFallbackText={resolvedFallbackText()}
              imagePresets={props.imagePresets}
              colorPresets={props.colorPresets}
              class="min-w-0 flex-1"
            />
          </div>

          <Show
            when={canEditNickname()}
            fallback={
              <Show when={props.nicknameReadonlyNotice}>
                <p class="rounded-lg bg-st-surface-subtle/60 px-3 py-2 text-xs text-st-muted">
                  {props.nicknameReadonlyNotice}
                </p>
              </Show>
            }
          >
            <Field>
              <FieldLabel class="text-xs font-medium text-st-muted">
                {props.nicknameLabel ?? "Nickname"}
              </FieldLabel>
              <Input
                value={draftNickname()}
                onValueChange={(v) => setDraftNickname(v)}
                required={requireNickname()}
                maxlength={props.nicknameMaxLength}
                class="h-9 rounded-lg text-sm"
              />
            </Field>
          </Show>

          <Field>
            <FieldLabel class="text-xs font-medium text-st-muted">
              {props.bioLabel ?? "Bio"}
            </FieldLabel>
            <Textarea
              value={draftBio()}
              onValueChange={(v) => setDraftBio(v)}
              rows={2}
              maxlength={props.bioMaxLength}
              placeholder={props.bioPlaceholder}
              class="w-full rounded-lg px-3 py-2 text-sm"
            />
            <Show when={props.bioHint || props.bioMaxLength !== undefined}>
              <div class="mt-1 flex items-center justify-between gap-2 text-[11px] text-st-subtle-foreground">
                <span>{props.bioHint ?? ""}</span>
                <Show when={props.bioMaxLength !== undefined}>
                  <span class="tabular-nums">
                    {Array.from(draftBio()).length} / {props.bioMaxLength}
                  </span>
                </Show>
              </div>
            </Show>
          </Field>

          <Show when={props.onOpenSettings}>
            <div class="flex items-center justify-between gap-2 rounded-lg bg-st-surface-subtle/60 px-3 py-2 text-xs text-st-muted">
              <span>{props.settingsHint ?? "More preferences are available in settings"}</span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleOpenSettings}
                class="shrink-0 text-st-accent-text [@media(hover:hover)]:hover:text-st-foreground"
              >
                {props.settingsActionLabel ?? "Open settings →"}
              </Button>
            </div>
          </Show>

          <div class="mt-1 flex items-center justify-end gap-2">
            <DialogCancelButton>{props.cancelLabel ?? "Cancel"}</DialogCancelButton>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={requireNickname() && !draftNickname().trim()}
            >
              {props.saveLabel ?? "Save profile"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
