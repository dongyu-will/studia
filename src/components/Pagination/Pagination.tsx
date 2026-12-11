import {
  createPaginationController,
  Pagination as UiPagination,
  PaginationEllipsis as UiPaginationEllipsis,
  PaginationFirst as UiPaginationFirst,
  PaginationItem as UiPaginationItem,
  PaginationLast as UiPaginationLast,
  PaginationLink as UiPaginationLink,
  PaginationList as UiPaginationList,
  PaginationNext as UiPaginationNext,
  PaginationPrevious as UiPaginationPrevious,
  paginationRange,
  type PaginationChangeOptions,
  type PaginationController,
  type PaginationLinkProps as UiPaginationLinkProps,
  type PaginationLinkState,
  type PaginationOptions,
  type PaginationPageChangeReason,
  type PaginationRangeItem,
  type PaginationRangeOptions,
  type PaginationState,
  type PaginationStepState,
} from "@ui-sdk/solid/pagination";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

function ChevronLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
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

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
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

function ChevronsLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m11 17-5-5 5-5" />
      <path d="m18 17-5-5 5-5" />
    </svg>
  );
}

function ChevronsRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 17 5-5-5-5" />
      <path d="m13 17 5-5-5-5" />
    </svg>
  );
}

export interface PaginationProps extends Omit<Parameters<typeof UiPagination>[0], "class"> {
  class?: string;
}

export function Pagination(props: PaginationProps) {
  const rest = omit(props, "class");

  return (
    <UiPagination
      {...rest}
      class={() => (props.class ? `st-pagination ${props.class}` : "st-pagination")}
    />
  );
}

export interface PaginationListProps extends Omit<Parameters<typeof UiPaginationList>[0], "class"> {
  class?: string;
}

export function PaginationList(props: PaginationListProps) {
  const rest = omit(props, "class");

  return (
    <UiPaginationList
      {...rest}
      class={() => (props.class ? `st-pagination-list ${props.class}` : "st-pagination-list")}
    />
  );
}

export interface PaginationItemProps extends Omit<Parameters<typeof UiPaginationItem>[0], "class"> {
  class?: string;
}

export function PaginationItem(props: PaginationItemProps) {
  const rest = omit(props, "class");

  return (
    <UiPaginationItem
      {...rest}
      class={() => (props.class ? `st-pagination-item ${props.class}` : "st-pagination-item")}
    />
  );
}

export interface PaginationLinkProps extends Omit<Parameters<typeof UiPaginationLink>[0], "class"> {
  class?: string;
}

export function PaginationLink(props: PaginationLinkProps) {
  const rest = omit(props, "class");

  return (
    <UiPaginationLink
      {...rest}
      class={() =>
        props.class
          ? `st-pagination-link st-focus-ring ${props.class}`
          : "st-pagination-link st-focus-ring"
      }
    />
  );
}

export interface PaginationStepProps extends Omit<
  Parameters<typeof UiPaginationPrevious>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: PaginationStepState) => JSX.Element);
}

export function PaginationPrevious(props: PaginationStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiPaginationPrevious
      {...rest}
      aria-label={props["aria-label"] ?? "Previous page"}
      class={() =>
        props.class
          ? `st-pagination-step st-focus-ring ${props.class}`
          : "st-pagination-step st-focus-ring"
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
    </UiPaginationPrevious>
  );
}

export function PaginationNext(props: PaginationStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiPaginationNext
      {...rest}
      aria-label={props["aria-label"] ?? "Next page"}
      class={() =>
        props.class
          ? `st-pagination-step st-focus-ring ${props.class}`
          : "st-pagination-step st-focus-ring"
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
    </UiPaginationNext>
  );
}

export function PaginationFirst(props: PaginationStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiPaginationFirst
      {...rest}
      aria-label={props["aria-label"] ?? "First page"}
      class={() =>
        props.class
          ? `st-pagination-step st-focus-ring ${props.class}`
          : "st-pagination-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronsLeftIcon />
        </Show>
      )}
    </UiPaginationFirst>
  );
}

export function PaginationLast(props: PaginationStepProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiPaginationLast
      {...rest}
      aria-label={props["aria-label"] ?? "Last page"}
      class={() =>
        props.class
          ? `st-pagination-step st-focus-ring ${props.class}`
          : "st-pagination-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ChevronsRightIcon />
        </Show>
      )}
    </UiPaginationLast>
  );
}

export interface PaginationEllipsisProps extends Omit<
  Parameters<typeof UiPaginationEllipsis>[0],
  "class"
> {
  class?: string;
}

export function PaginationEllipsis(props: PaginationEllipsisProps) {
  const rest = omit(props, "class");

  return (
    <UiPaginationEllipsis
      {...rest}
      class={() =>
        props.class ? `st-pagination-ellipsis ${props.class}` : "st-pagination-ellipsis"
      }
    />
  );
}

export {
  createPaginationController,
  paginationRange,
  type PaginationChangeOptions,
  type PaginationController,
  type PaginationLinkState,
  type PaginationOptions,
  type PaginationPageChangeReason,
  type PaginationRangeItem,
  type PaginationRangeOptions,
  type PaginationState,
  type PaginationStepState,
  type UiPaginationLinkProps,
};
