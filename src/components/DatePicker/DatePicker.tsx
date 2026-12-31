import type { JSX } from "@solidjs/web";
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker as UiDatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from "@ui-sdk/solid/date-picker";
import { Show } from "solid-js";
import { useOptionalStudia } from "../../provider";

function DefaultCalendarIcon() {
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
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

function DefaultPrevIcon() {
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
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function DefaultNextIcon() {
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
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export interface DatePickerProps {
  value: string | null;
  onValueChange: (value: string | null) => void;
  locale?: string;
  weekdayFormat?: "narrow" | "short" | "long";
  disabled?: boolean;
  placeholder?: string;
  inputAriaLabel?: string;
  triggerAriaLabel?: string;
  contentAriaLabel?: string;
  prevMonthAriaLabel?: string;
  nextMonthAriaLabel?: string;
  calendarIcon?: JSX.Element;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  class?: string;
  inputClass?: string;
  contentClass?: string;
}

/** Styled ISO date picker wrapping `@ui-sdk/solid/date-picker` with portal scoping and semantic tokens. */
export function DatePicker(props: DatePickerProps) {
  const studia = useOptionalStudia();

  return (
    <UiDatePicker
      locale={props.locale ?? "zh-CN"}
      weekdayFormat={props.weekdayFormat ?? "narrow"}
      disabled={props.disabled}
      value={props.value}
      onValueChange={(next) => {
        if (next === null) {
          props.onValueChange(null);
        } else if (typeof next === "string") {
          props.onValueChange(next || null);
        }
      }}
      class={props.class ?? "w-40!"}
    >
      <DatePickerInput
        aria-label={props.inputAriaLabel ?? "Date"}
        placeholder={props.placeholder}
        class={
          props.inputClass ??
          "h-9! rounded-lg! border-st-border! bg-st-surface! text-xs! text-st-foreground! tabular-nums"
        }
      />
      <DatePickerTrigger
        aria-label={props.triggerAriaLabel ?? "Open calendar"}
        class="border-0! bg-transparent! text-st-muted! [@media(hover:hover)]:hover:bg-st-surface-hover! [@media(hover:hover)]:hover:text-st-foreground!"
      >
        <Show when={props.calendarIcon !== undefined} fallback={<DefaultCalendarIcon />}>
          {props.calendarIcon}
        </Show>
      </DatePickerTrigger>
      <DatePickerContent
        {...studia?.scopeAttrs()}
        aria-label={props.contentAriaLabel ?? "Choose date"}
        class={props.contentClass ?? "rounded-xl! p-3!"}
      >
        <div class="mb-2 flex items-center justify-between gap-1">
          <CalendarPrevious
            aria-label={props.prevMonthAriaLabel ?? "Previous month"}
            class="inline-flex size-7 items-center justify-center rounded-md border-0! bg-transparent! text-st-muted! [@media(hover:hover)]:hover:bg-st-surface-hover! [@media(hover:hover)]:hover:text-st-foreground!"
          >
            <Show when={props.prevIcon !== undefined} fallback={<DefaultPrevIcon />}>
              {props.prevIcon}
            </Show>
          </CalendarPrevious>
          <CalendarHeading class="text-xs! font-semibold text-st-foreground tabular-nums" />
          <CalendarNext
            aria-label={props.nextMonthAriaLabel ?? "Next month"}
            class="inline-flex size-7 items-center justify-center rounded-md border-0! bg-transparent! text-st-muted! [@media(hover:hover)]:hover:bg-st-surface-hover! [@media(hover:hover)]:hover:text-st-foreground!"
          >
            <Show when={props.nextIcon !== undefined} fallback={<DefaultNextIcon />}>
              {props.nextIcon}
            </Show>
          </CalendarNext>
        </div>
        <CalendarGrid>
          <CalendarWeekdays>
            {(index) => (
              <CalendarWeekday
                index={index}
                class="text-[11px]! font-medium text-st-subtle-foreground!"
              />
            )}
          </CalendarWeekdays>
          <CalendarWeeks>
            {(cell) => (
              <CalendarDay
                value={cell.date}
                class="rounded-md! text-xs! text-st-foreground! tabular-nums [@media(hover:hover)]:hover:bg-st-surface-hover! data-outside:text-st-subtle-foreground/45! data-selected:bg-st-accent! data-selected:font-semibold data-selected:text-st-on-accent!"
              >
                {Number(cell.date.slice(8))}
              </CalendarDay>
            )}
          </CalendarWeeks>
        </CalendarGrid>
      </DatePickerContent>
    </UiDatePicker>
  );
}
