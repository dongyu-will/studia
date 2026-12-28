import type { JSX } from "@solidjs/web";
import { createInputHistory } from "@ui-sdk/core";
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  createTokenInputController,
  fromText,
  toLabel,
  toText,
  type Token,
  type TokenInputController,
  type TokenInputValue,
} from "@ui-sdk/solid/token-input";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuItems,
  TriggerMenuList,
  TriggerMenuSeparator,
  createTriggerMenuController,
  type TriggerDefinition as SdkTriggerDefinition,
  type TriggerMenuData,
  type TriggerMenuDataItem,
  type TriggerMenuSelectDetails,
} from "@ui-sdk/solid/trigger-menu";
import { createEffect, createSignal, For, onSettled, Show } from "solid-js";
import { ChatCloseIcon } from "./icons";

type TriggerDefinition<T = string> = SdkTriggerDefinition<T> & {
  renderIcon?: (value: string) => JSX.Element;
};

function IconSuggestions(props: {
  items: TriggerMenuData<unknown>;
  renderIcon: (value: string) => JSX.Element;
}) {
  function suggestion(item: string | TriggerMenuDataItem<unknown>) {
    const data = typeof item === "string" ? { value: item, label: item } : item;
    return (
      <TriggerMenuItem
        value={data.value}
        label={data.label}
        disabled={data.disabled}
        keywords={data.keywords}
      >
        <TriggerMenuItemIcon>{props.renderIcon(String(data.value))}</TriggerMenuItemIcon>
        {data.label}
      </TriggerMenuItem>
    );
  }
  return (
    <For each={props.items}>
      {(entry) => {
        if (typeof entry === "string" || !("type" in entry)) return suggestion(entry);
        if (entry.type === "separator") return <TriggerMenuSeparator />;
        return (
          <TriggerMenuGroup>
            <Show when={entry.label}>
              <TriggerMenuGroupLabel>{entry.label}</TriggerMenuGroupLabel>
            </Show>
            <For each={entry.items}>{suggestion}</For>
          </TriggerMenuGroup>
        );
      }}
    </For>
  );
}

export {
  fromText,
  toLabel,
  toText,
  type Token,
  type TokenInputController,
  type TokenInputValue,
  type TriggerDefinition,
  type TriggerMenuData,
  type TriggerMenuSelectDetails,
};

export type ChatTokenComposerVariant = "page" | "dock" | "inline";

export interface ChatTokenComposerProps<TValue extends string = string> {
  value: string;
  onValueChange: (text: string) => void;
  onSubmit: (plainText: string, parts: readonly (string | Token)[]) => void;
  triggers?: TriggerDefinition<TValue>[];
  onTriggerSelect?: (value: TValue, details: TriggerMenuSelectDetails<TValue>) => void;
  onPasteImage?: (file: File) => void;
  historyEntries?: readonly string[];
  placeholder?: string;
  ariaLabel?: string;
  variant?: ChatTokenComposerVariant;
  disabled?: boolean;
  allowEmptySubmit?: boolean;
  emptyLabel?: string;
  loadingLabel?: string;
  tokenRemoveAriaLabel?: (token: Token) => string;
  removeTokenIcon?: JSX.Element;
  tokenClass?: string;
  tokenRemoveClass?: string;
  editorClass?: string;
  menuContentClass?: string;
  menuListClass?: string;
  onControllerReady?: (ctrl: TokenInputController) => void;
}

/**
 * Rich token-aware chat input combining `@ui-sdk/solid/token-input`,
 * `@ui-sdk/solid/trigger-menu`, input history, and image paste handling.
 */
export function ChatTokenComposer<TValue extends string = string>(
  props: ChatTokenComposerProps<TValue>,
) {
  const tokenCtrl = createTokenInputController();
  const triggerCtrl = createTriggerMenuController();

  let lastEmittedDraft = "";
  const [tokenValue, setTokenValue] = createSignal<TokenInputValue>([]);

  onSettled(() => {
    props.onControllerReady?.(tokenCtrl);
  });

  createEffect(
    () => props.value,
    (val) => {
      if (val !== lastEmittedDraft) {
        lastEmittedDraft = val;
        setTokenValue(val ? fromText(val) : []);
      }
    },
  );

  const inputHistory = createInputHistory<string>({
    entries: () => props.historyEntries ?? [],
    read: () => toText(tokenValue()),
    write: (text) => {
      lastEmittedDraft = text;
      setTokenValue(text ? fromText(text) : []);
      props.onValueChange(text);
    },
  });

  function handlePaste(event: ClipboardEvent) {
    if (!props.onPasteImage) return;
    const items = event.clipboardData?.items;
    if (items) {
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            event.stopPropagation();
            props.onPasteImage(file);
            return;
          }
        }
      }
    }
    const files = event.clipboardData?.files;
    if (files) {
      for (const file of Array.from(files)) {
        if (file.type.startsWith("image/")) {
          event.preventDefault();
          event.stopPropagation();
          props.onPasteImage(file);
          return;
        }
      }
    }
  }

  return (
    <TokenInput
      value={tokenValue()}
      onValueChange={(next) => {
        const serialized = toText(next);
        lastEmittedDraft = serialized;
        setTokenValue(next);
        props.onValueChange(serialized);
      }}
      onSubmit={(val) => {
        const text = toLabel(val).trim();
        if (text || props.allowEmptySubmit) {
          props.onSubmit(text, val);
        }
      }}
      controller={tokenCtrl}
      submitShortcut="enter"
      tokenDeletion="whole"
      disabled={props.disabled}
      renderToken={(token: Token) => (
        <TokenInputToken class={props.tokenClass ?? "st-chat-token-pill"}>
          <span class="st-chat-token-label truncate">{token.label}</span>
          <TokenInputTokenRemove
            aria-label={
              props.tokenRemoveAriaLabel ? props.tokenRemoveAriaLabel(token) : `移除 ${token.label}`
            }
            class={props.tokenRemoveClass ?? "st-chat-token-remove"}
          >
            <Show when={props.removeTokenIcon} fallback={<ChatCloseIcon class="size-3 shrink-0" />}>
              {props.removeTokenIcon}
            </Show>
          </TokenInputTokenRemove>
        </TokenInputToken>
      )}
    >
      <TokenInputEditor
        aria-label={props.ariaLabel ?? "输入消息"}
        placeholder={props.placeholder}
        onKeyDown={(event) => {
          if (!triggerCtrl.isOpen()) {
            inputHistory.keydown(event);
          }
        }}
        onPaste={handlePaste}
        class={[
          "st-chat-token-editor w-full text-st-foreground",
          props.variant === "page" ? "st-chat-token-editor--page" : "st-chat-token-editor--dock",
          props.editorClass,
        ]}
      />
      <Show when={props.triggers && props.triggers.length > 0}>
        <TriggerMenu
          controller={triggerCtrl}
          triggers={props.triggers ?? []}
          onSelect={(value, details) => props.onTriggerSelect?.(value, details)}
        >
          <TriggerMenuContent
            side="top"
            align="start"
            sideOffset={8}
            class={props.menuContentClass ?? "st-chat-trigger-content"}
          >
            <TriggerMenuList class={props.menuListClass ?? "st-chat-trigger-list"}>
              {(state) => (
                <Show
                  when={
                    props.triggers?.find((trigger) => trigger.char === state.trigger)?.renderIcon
                  }
                  fallback={<TriggerMenuItems items={state.items} />}
                >
                  {(icon) => <IconSuggestions items={state.items} renderIcon={icon()} />}
                </Show>
              )}
            </TriggerMenuList>
            <TriggerMenuEmpty class="st-chat-trigger-empty">
              {(state) =>
                state.loading
                  ? (props.loadingLabel ?? "正在搜索…")
                  : state.empty
                    ? (props.emptyLabel ?? "未找到匹配项")
                    : null
              }
            </TriggerMenuEmpty>
          </TriggerMenuContent>
        </TriggerMenu>
      </Show>
    </TokenInput>
  );
}
