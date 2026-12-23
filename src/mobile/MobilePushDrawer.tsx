import type { JSX } from "@solidjs/web";
import { createContext, createEffect, createMemo, useContext, type Accessor } from "solid-js";
import {
  createSheetController,
  Sheet,
  SheetBackdrop,
  SheetContent,
  SheetOutlet,
  SheetTitle,
  type SheetContentProps,
  type SheetController,
  type SheetOutletState,
} from "../components/Sheet/Sheet";

export const DEFAULT_MOBILE_PUSH_DRAWER_WIDTH = "min(78vw, 304px)";

const OPEN_MODAL_SELECTOR =
  'dialog[open], [data-slot="dialog-content"][data-open], [data-slot="alert-dialog-content"][data-open], [data-slot="drawer-content"][data-open]';

export type MobilePushDrawerController = SheetController;
export const createMobilePushDrawerController = createSheetController;

interface MobilePushDrawerContextValue {
  controller: Accessor<MobilePushDrawerController>;
  width: Accessor<string>;
}

const MobilePushDrawerContext = createContext<MobilePushDrawerContextValue | null>(null);

export interface MobilePushDrawerOutletProps {
  controller?: MobilePushDrawerController;
  width?: string;
  class?: JSX.ClassValue | ((state: SheetOutletState) => JSX.ClassValue);
  style?: JSX.CSSProperties | string;
  render?: Parameters<typeof SheetOutlet>[0]["render"];
  children?: JSX.Element | ((state: SheetOutletState) => JSX.Element);
}

/** Shifts page chrome or floating headers horizontally in lockstep with a `MobilePushDrawer`. */
export function MobilePushDrawerOutlet(props: MobilePushDrawerOutletProps) {
  const ctx = useContext(MobilePushDrawerContext);
  const controller = () => props.controller ?? ctx?.controller();
  const width = () => props.width ?? ctx?.width() ?? DEFAULT_MOBILE_PUSH_DRAWER_WIDTH;
  const keyframes = createMemo(() => ({
    transform: ["translate3d(0px, 0px, 0px)", `translate3d(${width()}, 0px, 0px)`],
  }));

  return (
    <SheetOutlet
      controller={controller()}
      keyframes={keyframes()}
      class={props.class}
      style={props.style}
      render={props.render}
    >
      {props.children}
    </SheetOutlet>
  );
}

export interface MobilePushDrawerProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  controller?: MobilePushDrawerController;
  ariaLabel: string;
  title?: JSX.Element | string;
  width?: string;
  edgeSwipeOpen?: boolean;
  edgeSwipeZonePx?: number;
  onBeforeEdgeSwipeOpen?: () => boolean;
  preventEdgeSwipe?: boolean;
  initialFocus?: SheetContentProps["initialFocus"];
  finalFocus?: SheetContentProps["finalFocus"];
  keepMounted?: boolean;
  drawerClass?: string;
  stageClass?: string;
  class?: string;
  drawer: JSX.Element;
  children: JSX.Element;
}

/**
 * Left-edge mobile push drawer built on `@ui-sdk/solid/drawer` (`Sheet` + `SheetOutlet`),
 * providing focus trapping, scroll locking, swipe-to-dismiss, and optional edge-swipe open.
 */
export function MobilePushDrawer(props: MobilePushDrawerProps) {
  const fallbackController = createSheetController();
  const activeController = createMemo(() => props.controller ?? fallbackController);
  const drawerWidth = createMemo(() => props.width ?? DEFAULT_MOBILE_PUSH_DRAWER_WIDTH);

  createEffect(
    () => ({
      enabled: Boolean(props.edgeSwipeOpen),
      open: props.open,
      zone: props.edgeSwipeZonePx ?? 28,
    }),
    ({ enabled, open, zone }) => {
      if (!enabled || open || typeof window === "undefined") return;

      let startX = 0;
      let startY = 0;
      let tracking = false;

      const clear = () => {
        tracking = false;
      };

      const onTouchStart = (event: TouchEvent) => {
        if (event.touches.length !== 1) {
          clear();
          return;
        }
        if (document.querySelector(OPEN_MODAL_SELECTOR)) {
          clear();
          return;
        }
        const touch = event.touches[0];
        if (!touch || touch.clientX > zone) {
          clear();
          return;
        }
        startX = touch.clientX;
        startY = touch.clientY;
        tracking = true;
      };

      const onTouchMove = (event: TouchEvent) => {
        if (!tracking) return;
        if (event.touches.length !== 1) {
          clear();
          return;
        }
        const touch = event.touches[0];
        if (!touch) {
          clear();
          return;
        }
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (dx <= 0 || Math.abs(dy) > Math.abs(dx) * 1.15) {
          clear();
          return;
        }
        if (dx >= 24) {
          clear();
          if (props.onBeforeEdgeSwipeOpen && !props.onBeforeEdgeSwipeOpen()) return;
          props.onOpenChange(true);
        }
      };

      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchend", clear, { passive: true });
      window.addEventListener("touchcancel", clear, { passive: true });

      return () => {
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", clear);
        window.removeEventListener("touchcancel", clear);
      };
    },
  );

  return (
    <MobilePushDrawerContext value={{ controller: activeController, width: drawerWidth }}>
      <div
        class={["st-mobile-shell-viewport", props.class]}
        style={{ "--st-mobile-drawer-width": drawerWidth() }}
      >
        <Sheet
          side="left"
          modal={true}
          controller={activeController()}
          open={props.open}
          onOpenChange={props.onOpenChange}
          preventEdgeSwipe={props.preventEdgeSwipe ?? true}
          physics={{ response: 0.28, dampingRatio: 1 }}
        >
          <SheetBackdrop class="st-mobile-push-drawer-backdrop" />
          <SheetContent
            hideHandle
            aria-label={props.ariaLabel}
            initialFocus={props.initialFocus ?? "content"}
            finalFocus={props.finalFocus}
            keepMounted={props.keepMounted}
            style={{ width: drawerWidth() }}
            class={["st-mobile-push-drawer", props.drawerClass]}
          >
            <SheetTitle class="st-sr-only">{props.title ?? props.ariaLabel}</SheetTitle>
            {props.drawer}
          </SheetContent>

          <MobilePushDrawerOutlet class={["st-mobile-push-stage", props.stageClass]}>
            {props.children}
          </MobilePushDrawerOutlet>
        </Sheet>
      </div>
    </MobilePushDrawerContext>
  );
}
