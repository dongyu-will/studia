import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@ui-sdk/solid/alert-dialog";
import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";
import { createEffect, createSignal, Show } from "solid-js";
import { useOptionalStudia } from "../../provider";
import { Button } from "../Button/Button";
import { defaultConfirmController, type ConfirmController } from "./confirmState";

export interface ConfirmDialogHostProps {
  controller?: ConfirmController;
  defaultConfirmLabel?: string;
  defaultCancelLabel?: string;
  phrasePrompt?: (phrase: string) => string;
}

/** Mounted host for queued destructive and phrase-confirmed dialogs driven by `createConfirmController`. */
export function ConfirmDialogHost(props: ConfirmDialogHostProps) {
  const studia = useOptionalStudia();
  const [typed, setTyped] = createSignal("");
  const ctrl = () => props.controller ?? defaultConfirmController;
  const entry = () => ctrl().active();

  createEffect(
    () => ctrl(),
    (controller) => controller.registerHost(),
  );

  createEffect(
    () => entry()?.id ?? null,
    () => {
      setTyped("");
    },
  );

  return (
    <Show when={entry()} keyed>
      {(current) => {
        const phrase = () => current.options.confirmPhrase?.trim() || "";
        const isDestructive = () => Boolean(current.options.destructive || phrase());
        const canConfirm = () => !phrase() || typed().trim() === phrase();
        const confirmLabel = () =>
          current.options.confirmLabel ?? props.defaultConfirmLabel ?? "Confirm";
        const cancelLabel = () =>
          current.options.cancelLabel ?? props.defaultCancelLabel ?? "Cancel";
        const formatPrompt = (requiredPhrase: string) =>
          current.options.confirmPhrasePrompt?.(requiredPhrase) ??
          props.phrasePrompt?.(requiredPhrase) ??
          `Type "${requiredPhrase}" to confirm`;

        return (
          <AlertDialog
            open
            onOpenChange={(next) => {
              if (!next) ctrl().resolve(current, false);
            }}
          >
            <AlertDialogBackdrop {...studia?.scopeAttrs()} />
            <AlertDialogContent
              {...studia?.scopeAttrs()}
              class="max-h-[85dvh] w-[420px] max-w-[calc(100vw-2rem)] overflow-y-auto p-5"
            >
              <AlertDialogTitle class="text-[15px] font-semibold tracking-[-0.015em] text-st-foreground">
                {current.options.title}
              </AlertDialogTitle>
              <Show when={current.options.description}>
                <AlertDialogDescription class="mt-1.5 text-xs leading-relaxed text-st-muted max-sm:text-sm">
                  {current.options.description}
                </AlertDialogDescription>
              </Show>
              <Show when={phrase()}>
                {(requiredPhrase) => (
                  <Field class="mt-3">
                    <FieldLabel class="text-xs text-st-muted">
                      {formatPrompt(requiredPhrase())}
                    </FieldLabel>
                    <Input
                      value={typed()}
                      onValueChange={setTyped}
                      placeholder={current.options.confirmPhrasePlaceholder ?? requiredPhrase()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && canConfirm()) {
                          e.preventDefault();
                          ctrl().resolve(current, true);
                        }
                      }}
                      class="mt-1 h-8 w-full rounded-lg text-xs max-sm:h-11 max-sm:text-base"
                    />
                  </Field>
                )}
              </Show>
              <div class="mt-4 flex items-center justify-end gap-2">
                <AlertDialogClose
                  data-variant="tinted"
                  onClick={() => ctrl().resolve(current, false)}
                  class="st-button st-focus-ring h-8 rounded-lg px-3 text-xs max-sm:min-h-11"
                >
                  {cancelLabel()}
                </AlertDialogClose>
                <Button
                  variant={isDestructive() ? "secondary" : "primary"}
                  size="sm"
                  disabled={!canConfirm()}
                  data-agent-confirm={phrase() ? confirmLabel() : undefined}
                  onClick={() => {
                    if (canConfirm()) ctrl().resolve(current, true);
                  }}
                  class={[
                    "h-8! px-3! max-sm:min-h-11",
                    isDestructive() &&
                      "border-st-destructive-border! bg-st-destructive-bg! text-st-destructive-text! disabled:opacity-45 [@media(hover:hover)]:hover:opacity-90",
                  ]}
                >
                  {confirmLabel()}
                </Button>
              </div>
            </AlertDialogContent>
          </AlertDialog>
        );
      }}
    </Show>
  );
}
