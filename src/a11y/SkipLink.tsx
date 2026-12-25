import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { callEventHandler } from "../internal/compose";
import { prefersReducedMotion } from "./useReducedMotion";
import { focusRouteTarget } from "./useRouteFocus";

export interface SkipLinkProps extends Omit<
  JSX.AnchorHTMLAttributes<HTMLAnchorElement>,
  "class" | "children" | "href"
> {
  /** Destination anchor href (defaults to `"#main-content"`). */
  href?: string;
  /** Convenience target element ID; overrides `href` with `#${targetId}` when provided. */
  targetId?: string;
  class?: JSX.HTMLAttributes<HTMLAnchorElement>["class"];
  children?: JSX.Element;
}

/**
 * Visually hidden skip link revealed on keyboard focus to bypass repeated navigation blocks
 * (WCAG 2.2 SC 2.4.1, Advisory Technique C6). Safe for both standard and hash-routed apps.
 */
export function SkipLink(props: SkipLinkProps) {
  const rest = omit(props, "href", "targetId", "class", "children", "onClick", "lang");
  const resolvedHref = () =>
    props.targetId ? `#${props.targetId}` : (props.href ?? "#main-content");
  const resolvedLang = () => props.lang ?? (props.children === undefined ? "en" : undefined);

  const handleClick: JSX.EventHandler<HTMLAnchorElement, MouseEvent> = (event) => {
    callEventHandler(props.onClick, event);
    if (event.defaultPrevented) return;

    const href = resolvedHref();
    if (!href.startsWith("#") || href.length <= 1) return;

    const targetId = href.slice(1);
    const target = typeof document !== "undefined" ? document.getElementById(targetId) : null;
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
    focusRouteTarget(target, { preventScroll: true });
  };

  return (
    <a
      {...rest}
      href={resolvedHref()}
      lang={resolvedLang()}
      onClick={handleClick}
      class={["st-skip-link st-focus-ring", props.class]}
    >
      {props.children ?? "Skip to main content"}
    </a>
  );
}
