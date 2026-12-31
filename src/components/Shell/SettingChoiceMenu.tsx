import type { JSX } from "@solidjs/web";
import { createMemo, createUniqueId, For, Show } from "solid-js";
import { mobileLiquidGlass } from "../../mobile/MobileGlass";
import { MobileTriggerMenu } from "../../mobile/MobileTriggerMenu";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../Menu/Menu";

export interface SettingChoiceOption<T extends string = string> {
  id: T;
  label: string;
}

export interface SettingChoiceMenuProps<T extends string = string> {
  label: string;
  options: readonly SettingChoiceOption<T>[];
  value: NoInfer<T>;
  onChange: (value: NoInfer<T>) => void;
  onSelect?: (value: NoInfer<T>) => void;
  mobile?: "row" | "compact";
  detail?: JSX.Element;
  chevronIcon?: JSX.Element;
  contentClass?: string;
  triggerClass?: string;
}

function DefaultChevronDown() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="size-4 shrink-0"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Adaptive single-choice menu: compact desktop dropdown or liquid-glass mobile trigger menu. */
export function SettingChoiceMenu<T extends string = string>(props: SettingChoiceMenuProps<T>) {
  const selected = createMemo(() => {
    if (props.options.length === 0) {
      throw new Error(`SettingChoiceMenu "${props.label}" requires at least one option`);
    }
    return props.options.find((item) => item.id === props.value) ?? props.options[0]!;
  });
  const triggerLabel = () => `${props.label} ${selected().label}`;

  function renderValue() {
    return (
      <>
        <span>{selected().label}</span>
        <Show when={props.chevronIcon} fallback={<DefaultChevronDown />}>
          {props.chevronIcon}
        </Show>
      </>
    );
  }

  function renderOptions() {
    return (
      <MenuRadioGroup
        aria-label={props.label}
        value={props.value}
        onValueChange={(next) => {
          const option = props.options.find((item) => item.id === next);
          if (option && option.id !== props.value) props.onChange(option.id);
        }}
      >
        <For each={props.options}>
          {(option) => (
            <MenuRadioItem
              value={option.id}
              closeOnSelect
              hideIndicator
              onClick={() => props.onSelect?.(option.id)}
            >
              {option.label}
              <MenuItemIndicator />
            </MenuRadioItem>
          )}
        </For>
      </MenuRadioGroup>
    );
  }

  function MobileTrigger() {
    const glassRef = mobileLiquidGlass({ bezelWidth: 14, interactive: true });
    const detailId = createUniqueId();
    const detail = createMemo(() => props.detail);

    function renderButton() {
      return (
        <MenuTrigger
          ref={glassRef}
          aria-label={triggerLabel()}
          aria-describedby={detail() ? detailId : undefined}
          class={
            props.triggerClass
              ? `st-mobile-glass st-mobile-glass-interactive st-focus-ring-inset inline-flex h-11 w-max shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-st-foreground ${props.triggerClass}`
              : "st-mobile-glass st-mobile-glass-interactive st-focus-ring-inset inline-flex h-11 w-max shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-st-foreground"
          }
        >
          {renderValue()}
        </MenuTrigger>
      );
    }

    return (
      <Show when={props.mobile === "row"} fallback={renderButton()}>
        <label class="flex min-h-14 cursor-pointer items-center justify-between gap-2 text-sm font-medium text-st-foreground">
          <span class="flex min-w-0 flex-col items-start gap-0.5">
            <span>{props.label}</span>
            <Show when={detail()}>
              <span id={detailId} class="text-xs font-normal text-st-muted">
                {detail()}
              </span>
            </Show>
          </span>
          {renderButton()}
        </label>
      </Show>
    );
  }

  return (
    <Show
      when={props.mobile}
      fallback={
        <Menu>
          <MenuTrigger
            aria-label={triggerLabel()}
            class={
              props.triggerClass
                ? `st-button-secondary st-focus-ring inline-flex h-8 w-max min-w-20 shrink-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-xs font-medium text-st-foreground ${props.triggerClass}`
                : "st-button-secondary st-focus-ring inline-flex h-8 w-max min-w-20 shrink-0 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-xs font-medium text-st-foreground"
            }
          >
            {renderValue()}
          </MenuTrigger>
          <MenuContent
            side="bottom"
            align="end"
            sideOffset={4}
            class={props.contentClass ? `min-w-32! ${props.contentClass}` : "min-w-32!"}
          >
            {renderOptions()}
          </MenuContent>
        </Menu>
      }
    >
      <MobileTriggerMenu
        align="end"
        class={
          props.contentClass
            ? `st-mobile-divided-menu ${props.contentClass}`
            : "st-mobile-divided-menu"
        }
        trigger={<MobileTrigger />}
      >
        {renderOptions()}
      </MobileTriggerMenu>
    </Show>
  );
}
