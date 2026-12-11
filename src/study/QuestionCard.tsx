import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type QuestionCardPadding = "sm" | "md" | "lg";

export interface QuestionCardProps extends JSX.HTMLAttributes<HTMLElement> {
  padding?: QuestionCardPadding;
  compact?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function QuestionCard(props: QuestionCardProps) {
  const rest = omit(props, "padding", "compact", "class", "children");

  return (
    <article
      {...rest}
      data-slot="question-card"
      data-padding={props.padding ?? "md"}
      data-compact={props.compact ? "true" : undefined}
      class={
        props.class ? `st-surface st-question-card ${props.class}` : "st-surface st-question-card"
      }
    >
      {props.children}
    </article>
  );
}

export interface QuestionCardSlotProps extends JSX.HTMLAttributes<HTMLDivElement> {
  class?: string;
  children?: JSX.Element;
}

export function QuestionCardHeader(props: QuestionCardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-header"
      class={props.class ? `st-question-card-header ${props.class}` : "st-question-card-header"}
    >
      {props.children}
    </div>
  );
}

export interface QuestionCardMetaProps extends JSX.HTMLAttributes<HTMLDivElement> {
  index?: JSX.Element;
  class?: string;
  children?: JSX.Element;
}

export function QuestionCardMeta(props: QuestionCardMetaProps) {
  const rest = omit(props, "index", "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-meta"
      class={props.class ? `st-question-card-meta ${props.class}` : "st-question-card-meta"}
    >
      <Show when={props.index !== undefined}>
        <span class="st-question-card-index">{props.index}</span>
      </Show>
      {props.children}
    </div>
  );
}

export function QuestionCardActions(props: QuestionCardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-actions"
      class={props.class ? `st-question-card-actions ${props.class}` : "st-question-card-actions"}
    >
      {props.children}
    </div>
  );
}

export function QuestionCardStem(props: QuestionCardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-stem"
      class={props.class ? `st-question-card-stem ${props.class}` : "st-question-card-stem"}
    >
      {props.children}
    </div>
  );
}

export function QuestionCardBody(props: QuestionCardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-body"
      class={props.class ? `st-question-card-body ${props.class}` : "st-question-card-body"}
    >
      {props.children}
    </div>
  );
}

export function QuestionCardFooter(props: QuestionCardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div
      {...rest}
      data-slot="question-card-footer"
      class={props.class ? `st-question-card-footer ${props.class}` : "st-question-card-footer"}
    >
      {props.children}
    </div>
  );
}
