import type { JSX } from "@solidjs/web";
import { untrack } from "solid-js";

function invokeRef<T extends HTMLElement>(ref: JSX.Ref<T> | undefined, el: T): void {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(el);
    return;
  }
  if (Array.isArray(ref)) {
    for (const item of ref) {
      invokeRef(item as JSX.Ref<T> | undefined, el);
    }
  }
}

export function composeRefs<T extends HTMLElement>(
  ...refs: Array<JSX.Ref<T> | undefined>
): (el: T) => void {
  return (el: T) => {
    for (const ref of refs) {
      invokeRef(ref, el);
    }
  };
}

export function forwardComposedRef<T extends HTMLElement>(
  getRef: () => JSX.Ref<T> | undefined,
  ...internalRefs: Array<JSX.Ref<T> | undefined>
): (el: T) => void {
  return (el: T) => {
    invokeRef(untrack(getRef), el);
    for (const ref of internalRefs) {
      invokeRef(ref, el);
    }
  };
}

export function callEventHandler<T, E extends Event>(
  handler: JSX.EventHandlerUnion<T, E> | undefined,
  event: E & { currentTarget: T; target: Element },
): void {
  if (!handler) return;
  if (typeof handler === "function") {
    handler(event);
  } else if (Array.isArray(handler) && typeof handler[0] === "function") {
    handler[0](handler[1], event);
  }
}

function mergeDescribedBy(a: unknown, b: unknown): string | undefined {
  const parts: string[] = [];
  for (const val of [a, b]) {
    if (typeof val !== "string") continue;
    for (const token of val.split(/\s+/)) {
      if (token && !parts.includes(token)) {
        parts.push(token);
      }
    }
  }
  return parts.length > 0 ? parts.join(" ") : undefined;
}

const EVENT_HANDLER_RE = /^on[A-Z]/;

/**
 * Reactively merges caller props with `@ui-sdk/solid` trigger props without
 * clobbering refs, `aria-describedby`, or function/tuple event handlers.
 */
export function mergeTriggerProps<T extends Record<string, unknown>>(
  callerProps: T,
  triggerProps?: Record<string, unknown>,
): T {
  if (!triggerProps) return callerProps;

  const read = (prop: PropertyKey): unknown => {
    if (typeof prop !== "string") {
      return Reflect.get(callerProps, prop);
    }
    if (prop === "ref") {
      const callerRef = callerProps.ref as JSX.Ref<HTMLElement> | undefined;
      const triggerRef = triggerProps.ref as JSX.Ref<HTMLElement> | undefined;
      if (!callerRef && !triggerRef) return undefined;
      return composeRefs(callerRef, triggerRef);
    }
    if (prop === "aria-describedby") {
      return mergeDescribedBy(callerProps["aria-describedby"], triggerProps["aria-describedby"]);
    }
    if (EVENT_HANDLER_RE.test(prop)) {
      const callerHandler = callerProps[prop];
      const triggerHandler = triggerProps[prop];
      if (callerHandler === undefined && triggerHandler === undefined) return undefined;
      if (callerHandler !== undefined && triggerHandler === undefined) return callerHandler;
      if (callerHandler === undefined && triggerHandler !== undefined) return triggerHandler;
      return (event: Event & { currentTarget: HTMLElement; target: Element }) => {
        callEventHandler(
          callerHandler as JSX.EventHandlerUnion<HTMLElement, Event> | undefined,
          event,
        );
        callEventHandler(
          triggerHandler as JSX.EventHandlerUnion<HTMLElement, Event> | undefined,
          event,
        );
      };
    }
    return triggerProps[prop] !== undefined ? triggerProps[prop] : callerProps[prop];
  };

  return new Proxy(callerProps, {
    get: (_target, prop) => read(prop),
    has: (target, prop) => prop in target || prop in triggerProps,
    ownKeys: (target) =>
      Array.from(new Set([...Reflect.ownKeys(target), ...Reflect.ownKeys(triggerProps)])),
    getOwnPropertyDescriptor: (target, prop) => {
      if (prop in target || prop in triggerProps) {
        return {
          configurable: true,
          enumerable: true,
          get: () => read(prop),
        };
      }
      return undefined;
    },
  });
}
