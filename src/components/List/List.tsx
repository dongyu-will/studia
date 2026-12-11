import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";

export type ListVariant = "grouped" | "inset" | "plain";

function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-list-chevron size-[1em]"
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

export interface ListSectionProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "title"> {
  title?: JSX.Element;
  footer?: JSX.Element;
  class?: string;
  children?: JSX.Element;
}

export function ListSection(props: ListSectionProps) {
  const rest = omit(props, "title", "footer", "class", "children");

  return (
    <section {...rest} class={props.class ? `st-list-section ${props.class}` : "st-list-section"}>
      <Show when={props.title !== undefined}>
        <h3 class="st-list-section-title">{props.title}</h3>
      </Show>
      {props.children}
      <Show when={props.footer !== undefined}>
        <p class="st-list-section-footer">{props.footer}</p>
      </Show>
    </section>
  );
}

export interface ListProps extends JSX.HTMLAttributes<HTMLUListElement> {
  variant?: ListVariant;
  class?: string;
  children?: JSX.Element;
}

export function List(props: ListProps) {
  const rest = omit(props, "variant", "class", "children");

  return (
    <ul
      {...rest}
      data-variant={props.variant ?? "grouped"}
      class={props.class ? `st-list ${props.class}` : "st-list"}
    >
      {props.children}
    </ul>
  );
}

export interface ListItemProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "onClick"> {
  leading?: JSX.Element;
  trailing?: JSX.Element;
  description?: JSX.Element;
  chevron?: boolean;
  interactive?: boolean;
  disabled?: boolean;
  onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>;
  class?: string;
  children?: JSX.Element;
}

export function ListItem(props: ListItemProps) {
  const rest = omit(
    props,
    "leading",
    "trailing",
    "description",
    "chevron",
    "interactive",
    "disabled",
    "onClick",
    "class",
    "children",
  );

  const isInteractive = createMemo(() => Boolean(props.interactive || props.onClick));

  const renderInner = () => (
    <>
      <Show when={props.leading !== undefined}>
        <span class="st-list-leading">{props.leading}</span>
      </Show>
      <span class="st-list-body">
        <span class="st-list-title">{props.children}</span>
        <Show when={props.description !== undefined}>
          <span class="st-list-description">{props.description}</span>
        </Show>
      </span>
      <Show when={props.trailing !== undefined}>
        <span class="st-list-trailing">{props.trailing}</span>
      </Show>
      <Show when={props.chevron}>
        <ChevronRightIcon />
      </Show>
    </>
  );

  return (
    <li class="st-list-entry">
      <Show
        when={isInteractive()}
        fallback={
          <div
            {...(rest as JSX.HTMLAttributes<HTMLDivElement>)}
            data-disabled={props.disabled ? "" : undefined}
            class={["st-list-item", props.class]}
          >
            {renderInner()}
          </div>
        }
      >
        <button
          {...(rest as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
          type="button"
          disabled={props.disabled}
          onClick={(event) => {
            if (typeof props.onClick === "function") {
              props.onClick(event);
            }
          }}
          class={["st-list-item", "st-focus-ring", props.class]}
        >
          {renderInner()}
        </button>
      </Show>
    </li>
  );
}
