import {
  createScrollAreaController,
  ScrollArea as UiScrollArea,
  ScrollAreaContent as UiScrollAreaContent,
  ScrollAreaCorner as UiScrollAreaCorner,
  ScrollAreaScrollbar as UiScrollAreaScrollbar,
  ScrollAreaScrollToEnd as UiScrollAreaScrollToEnd,
  ScrollAreaThumb as UiScrollAreaThumb,
  ScrollAreaViewport as UiScrollAreaViewport,
  type ScrollAreaController,
  type ScrollAreaOptions,
  type ScrollAreaScrollbarProps as UiScrollAreaScrollbarProps,
  type ScrollAreaScrollbarState,
  type ScrollAreaScrollOptions,
  type ScrollAreaScrollToEndState,
  type ScrollAreaState,
  type ScrollAreaThumbState,
  type ScrollAreaType,
} from "@ui-sdk/solid/scroll-area";
import { omit } from "solid-js";

export interface ScrollAreaProps extends Omit<Parameters<typeof UiScrollArea>[0], "class"> {
  bordered?: boolean;
  class?: string;
}

export function ScrollArea(props: ScrollAreaProps) {
  const rest = omit(props, "bordered", "class");

  return (
    <UiScrollArea
      {...rest}
      data-bordered={props.bordered === false ? "false" : "true"}
      class={() => (props.class ? `st-scroll-area ${props.class}` : "st-scroll-area")}
    />
  );
}

export interface ScrollAreaViewportProps extends Omit<
  Parameters<typeof UiScrollAreaViewport>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaViewport(props: ScrollAreaViewportProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaViewport
      {...rest}
      class={() =>
        props.class
          ? `st-scroll-area-viewport st-focus-ring ${props.class}`
          : "st-scroll-area-viewport st-focus-ring"
      }
    />
  );
}

export interface ScrollAreaContentProps extends Omit<
  Parameters<typeof UiScrollAreaContent>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaContent(props: ScrollAreaContentProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaContent
      {...rest}
      class={() =>
        props.class ? `st-scroll-area-content ${props.class}` : "st-scroll-area-content"
      }
    />
  );
}

export interface ScrollAreaScrollbarProps extends Omit<
  Parameters<typeof UiScrollAreaScrollbar>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaScrollbar(props: ScrollAreaScrollbarProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaScrollbar
      {...rest}
      class={() =>
        props.class ? `st-scroll-area-scrollbar ${props.class}` : "st-scroll-area-scrollbar"
      }
    />
  );
}

export interface ScrollAreaThumbProps extends Omit<
  Parameters<typeof UiScrollAreaThumb>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaThumb(props: ScrollAreaThumbProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaThumb
      {...rest}
      class={() => (props.class ? `st-scroll-area-thumb ${props.class}` : "st-scroll-area-thumb")}
    />
  );
}

export interface ScrollAreaCornerProps extends Omit<
  Parameters<typeof UiScrollAreaCorner>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaCorner(props: ScrollAreaCornerProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaCorner
      {...rest}
      class={() => (props.class ? `st-scroll-area-corner ${props.class}` : "st-scroll-area-corner")}
    />
  );
}

export interface ScrollAreaScrollToEndProps extends Omit<
  Parameters<typeof UiScrollAreaScrollToEnd>[0],
  "class"
> {
  class?: string;
}

export function ScrollAreaScrollToEnd(props: ScrollAreaScrollToEndProps) {
  const rest = omit(props, "class");

  return (
    <UiScrollAreaScrollToEnd
      {...rest}
      class={() =>
        props.class
          ? `st-scroll-area-jump st-focus-ring ${props.class}`
          : "st-scroll-area-jump st-focus-ring"
      }
    />
  );
}

export {
  createScrollAreaController,
  type ScrollAreaController,
  type ScrollAreaOptions,
  type ScrollAreaScrollbarState,
  type ScrollAreaScrollOptions,
  type ScrollAreaScrollToEndState,
  type ScrollAreaState,
  type ScrollAreaThumbState,
  type ScrollAreaType,
  type UiScrollAreaScrollbarProps,
};
