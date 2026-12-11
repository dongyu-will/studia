import {
  Calendar as UiCalendar,
  CalendarDay as UiCalendarDay,
  CalendarGrid as UiCalendarGrid,
  CalendarHeading as UiCalendarHeading,
  CalendarMonthSelect as UiCalendarMonthSelect,
  CalendarNext as UiCalendarNext,
  CalendarPrevious as UiCalendarPrevious,
  CalendarWeekday as UiCalendarWeekday,
  CalendarWeekdays as UiCalendarWeekdays,
  CalendarWeeks as UiCalendarWeeks,
  CalendarYearSelect as UiCalendarYearSelect,
  createCalendarController,
  type CalendarAnchorChangeReason,
  type CalendarApi,
  type CalendarChangeOptions,
  type CalendarController,
  type CalendarDayProps as UiCalendarDayProps,
  type CalendarDayState,
  type CalendarFocusedChangeReason,
  type CalendarGridCell,
  type CalendarGridProps as UiCalendarGridProps,
  type CalendarGridState,
  type CalendarHeadingState,
  type CalendarMode,
  type CalendarMonthChangeReason,
  type CalendarOptions,
  type CalendarSelectOption,
  type CalendarSelectState,
  type CalendarState,
  type CalendarStepState,
  type CalendarValue,
  type CalendarValueChangeReason,
  type CalendarWeekdayProps as UiCalendarWeekdayProps,
  type CalendarWeekdayState,
  type DateMatcher,
  type DateMatchers,
  type ISOMonth,
} from "@ui-sdk/solid/calendar";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.1"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.1"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export interface CalendarProps extends Omit<Parameters<typeof UiCalendar>[0], "class"> {
  bordered?: boolean;
  class?: string;
}

export function Calendar(props: CalendarProps) {
  const rest = omit(props, "bordered", "class");

  return (
    <UiCalendar
      {...rest}
      data-bordered={props.bordered === false ? "false" : "true"}
      class={() => (props.class ? `st-calendar ${props.class}` : "st-calendar")}
    />
  );
}

export interface CalendarHeadingProps extends Omit<
  Parameters<typeof UiCalendarHeading>[0],
  "class"
> {
  class?: string;
}

export function CalendarHeading(props: CalendarHeadingProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarHeading
      {...rest}
      class={() => (props.class ? `st-calendar-heading ${props.class}` : "st-calendar-heading")}
    />
  );
}

export interface CalendarMonthSelectProps extends Omit<
  Parameters<typeof UiCalendarMonthSelect>[0],
  "class"
> {
  class?: string;
}

export function CalendarMonthSelect(props: CalendarMonthSelectProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarMonthSelect
      {...rest}
      class={() =>
        props.class
          ? `st-calendar-select st-focus-ring ${props.class}`
          : "st-calendar-select st-focus-ring"
      }
    />
  );
}

export interface CalendarYearSelectProps extends Omit<
  Parameters<typeof UiCalendarYearSelect>[0],
  "class"
> {
  class?: string;
}

export function CalendarYearSelect(props: CalendarYearSelectProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarYearSelect
      {...rest}
      class={() =>
        props.class
          ? `st-calendar-select st-focus-ring ${props.class}`
          : "st-calendar-select st-focus-ring"
      }
    />
  );
}

export interface CalendarStepProps extends Omit<
  Parameters<typeof UiCalendarPrevious>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: CalendarStepState) => JSX.Element);
}

export function CalendarPrevious(props: CalendarStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiCalendarPrevious
      {...rest}
      class={() =>
        props.class
          ? `st-calendar-step st-focus-ring ${props.class}`
          : "st-calendar-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronLeftIcon />
        </Show>
      )}
    </UiCalendarPrevious>
  );
}

export function CalendarNext(props: CalendarStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiCalendarNext
      {...rest}
      class={() =>
        props.class
          ? `st-calendar-step st-focus-ring ${props.class}`
          : "st-calendar-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronRightIcon />
        </Show>
      )}
    </UiCalendarNext>
  );
}

export interface CalendarGridProps extends Omit<Parameters<typeof UiCalendarGrid>[0], "class"> {
  class?: string;
}

export function CalendarGrid(props: CalendarGridProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarGrid
      {...rest}
      class={() => (props.class ? `st-calendar-grid ${props.class}` : "st-calendar-grid")}
    />
  );
}

export interface CalendarWeekdaysProps extends Omit<
  Parameters<typeof UiCalendarWeekdays>[0],
  "class"
> {
  class?: string;
}

export function CalendarWeekdays(props: CalendarWeekdaysProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarWeekdays
      {...rest}
      class={props.class ? `st-calendar-weekdays ${props.class}` : "st-calendar-weekdays"}
    />
  );
}

export interface CalendarWeekdayProps extends Omit<
  Parameters<typeof UiCalendarWeekday>[0],
  "class"
> {
  class?: string;
}

export function CalendarWeekday(props: CalendarWeekdayProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarWeekday
      {...rest}
      class={() => (props.class ? `st-calendar-weekday ${props.class}` : "st-calendar-weekday")}
    />
  );
}

export interface CalendarWeeksProps extends Omit<Parameters<typeof UiCalendarWeeks>[0], "class"> {
  class?: string;
}

export function CalendarWeeks(props: CalendarWeeksProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarWeeks
      {...rest}
      class={props.class ? `st-calendar-weeks ${props.class}` : "st-calendar-weeks"}
    />
  );
}

export interface CalendarDayProps extends Omit<Parameters<typeof UiCalendarDay>[0], "class"> {
  class?: string;
}

export function CalendarDay(props: CalendarDayProps) {
  const rest = omit(props, "class");

  return (
    <UiCalendarDay
      {...rest}
      class={() =>
        props.class
          ? `st-calendar-day st-focus-ring ${props.class}`
          : "st-calendar-day st-focus-ring"
      }
    />
  );
}

export {
  createCalendarController,
  type CalendarAnchorChangeReason,
  type CalendarApi,
  type CalendarChangeOptions,
  type CalendarController,
  type CalendarDayState,
  type CalendarFocusedChangeReason,
  type CalendarGridCell,
  type CalendarGridState,
  type CalendarHeadingState,
  type CalendarMode,
  type CalendarMonthChangeReason,
  type CalendarOptions,
  type CalendarSelectOption,
  type CalendarSelectState,
  type CalendarState,
  type CalendarStepState,
  type CalendarValue,
  type CalendarValueChangeReason,
  type CalendarWeekdayState,
  type DateMatcher,
  type DateMatchers,
  type ISOMonth,
  type UiCalendarDayProps,
  type UiCalendarGridProps,
  type UiCalendarWeekdayProps,
};
