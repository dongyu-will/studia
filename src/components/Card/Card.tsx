import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  interactive?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function Card(props: CardProps) {
  const rest = omit(props, "padding", "interactive", "class", "children");

  return (
    <div
      {...rest}
      data-padding={props.padding ?? "md"}
      data-interactive={props.interactive ? "true" : undefined}
      class={props.class ? `st-surface st-card ${props.class}` : "st-surface st-card"}
    >
      {props.children}
    </div>
  );
}

export interface CardSlotProps extends JSX.HTMLAttributes<HTMLDivElement> {
  class?: string;
  children?: JSX.Element;
}

export function CardHeader(props: CardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={props.class ? `st-card-header ${props.class}` : "st-card-header"}>
      {props.children}
    </div>
  );
}

export interface CardTitleProps extends JSX.HTMLAttributes<HTMLHeadingElement> {
  class?: string;
  children?: JSX.Element;
}

export function CardTitle(props: CardTitleProps) {
  const rest = omit(props, "class", "children");
  return (
    <h3 {...rest} class={props.class ? `st-card-title ${props.class}` : "st-card-title"}>
      {props.children}
    </h3>
  );
}

export interface CardDescriptionProps extends JSX.HTMLAttributes<HTMLParagraphElement> {
  class?: string;
  children?: JSX.Element;
}

export function CardDescription(props: CardDescriptionProps) {
  const rest = omit(props, "class", "children");
  return (
    <p {...rest} class={props.class ? `st-card-description ${props.class}` : "st-card-description"}>
      {props.children}
    </p>
  );
}

export function CardContent(props: CardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={props.class ? `st-card-content ${props.class}` : "st-card-content"}>
      {props.children}
    </div>
  );
}

export function CardFooter(props: CardSlotProps) {
  const rest = omit(props, "class", "children");
  return (
    <div {...rest} class={props.class ? `st-card-footer ${props.class}` : "st-card-footer"}>
      {props.children}
    </div>
  );
}
