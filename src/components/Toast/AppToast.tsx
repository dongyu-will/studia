import type { JSX } from "@solidjs/web";
import {
  Toast as UiToast,
  ToastAction as UiToastAction,
  ToastDescription as UiToastDescription,
  ToastProgress as UiToastProgress,
  ToastRegion as UiToastRegion,
  ToastTitle as UiToastTitle,
  type ToastData,
  type Toaster,
} from "@ui-sdk/solid/toast";
import { Show } from "solid-js";
import { useOptionalStudia } from "../../provider";
import type { ToastAlign, ToastSide } from "./placement";

function DefaultToastIcon(props: { type: ToastData<JSX.Element>["type"] }) {
  return (
    <Show
      when={props.type !== "loading"}
      fallback={
        <svg
          aria-hidden="true"
          class="st-toast-inverted-icon motion-safe:animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      }
    >
      <Show when={props.type === "success"}>
        <svg
          aria-hidden="true"
          class="st-toast-inverted-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 9.5-4.5 4.5-2.5-2.5" />
        </svg>
      </Show>
      <Show when={props.type === "warning"}>
        <svg
          aria-hidden="true"
          class="st-toast-inverted-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      </Show>
      <Show when={props.type === "error"}>
        <svg
          aria-hidden="true"
          class="st-toast-inverted-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="m14.5 9.5-5 5" />
          <path d="m9.5 9.5 5 5" />
        </svg>
      </Show>
      <Show when={props.type !== "success" && props.type !== "warning" && props.type !== "error"}>
        <svg
          aria-hidden="true"
          class="st-toast-inverted-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      </Show>
    </Show>
  );
}

export interface AppToastHostProps {
  toaster?: Toaster<JSX.Element>;
  progress?: "none" | "action";
  desktopSide?: ToastSide;
  desktopAlign?: ToastAlign;
  desktopMaxVisible?: number;
  mobileSide?: ToastSide;
  mobileAlign?: ToastAlign;
  mobileMaxVisible?: number;
  ariaLabel?: string;
  renderIcon?: (type: ToastData<JSX.Element>["type"]) => JSX.Element;
  class?: string;
}

/** Adaptive inverted floating toast host supporting desktop HUD and mobile liquid-glass pill mode. */
export function AppToastHost(props: AppToastHostProps) {
  const studia = useOptionalStudia();
  const isMobile = () => (studia?.platform() ?? "desktop") === "mobile";

  const renderCard = (item: ToastData<JSX.Element>) => {
    const isGlass = () => isMobile() && item.data === "glass";
    return (
      <UiToast
        data-variant={isGlass() ? "glass" : "inverted"}
        class={() =>
          isGlass() ? "st-toast st-toast-inverted st-mobile-glass" : "st-toast st-toast-inverted"
        }
      >
        <Show
          when={props.renderIcon !== undefined}
          fallback={<DefaultToastIcon type={item.type} />}
        >
          {props.renderIcon?.(item.type)}
        </Show>
        <div class="st-toast-inverted-copy">
          <UiToastTitle />
          <UiToastDescription />
        </div>
        <UiToastAction class="st-toast-inverted-action" />
        <Show when={props.progress === "action" && item.action && !isGlass()}>
          <UiToastProgress class="st-toast-progress st-toast-action-progress" />
        </Show>
      </UiToast>
    );
  };

  return (
    <UiToastRegion
      toaster={props.toaster}
      {...studia?.scopeAttrs()}
      side={isMobile() ? (props.mobileSide ?? "bottom") : (props.desktopSide ?? "top")}
      align={isMobile() ? (props.mobileAlign ?? "center") : (props.desktopAlign ?? "center")}
      maxVisible={isMobile() ? (props.mobileMaxVisible ?? 1) : (props.desktopMaxVisible ?? 3)}
      aria-label={props.ariaLabel ?? "通知"}
      class={() =>
        [
          "st-toast-region st-toast-region-floating print:hidden",
          isMobile() ? "st-toast-region-mobile" : "",
          props.class ?? "",
        ]
          .filter(Boolean)
          .join(" ")
      }
    >
      {renderCard}
    </UiToastRegion>
  );
}
