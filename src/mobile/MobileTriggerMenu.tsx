import type { JSX } from "@solidjs/web";
import { createMenuController, Menu, MenuContent } from "@ui-sdk/solid/menu";
import { onCleanup } from "solid-js";

export interface MobileTriggerMenuProps {
  trigger: JSX.Element;
  align: "start" | "end";
  class?: string;
  children: JSX.Element;
}

const TRIGGER_HEIGHT = 44;

/** Trigger-to-menu morphing glass menu container with repeat-tap capture guard. */
export function MobileTriggerMenu(props: MobileTriggerMenuProps) {
  const controller = createMenuController();
  let press: { x: number; y: number; time: number } | undefined;
  let popup: HTMLElement | undefined;

  // The first row replaces the trigger; catch a repeat tap before the SDK selects that row.
  function handleRepeat(event: MouseEvent) {
    if (!press || !event.detail || event.timeStamp - press.time > 400) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > TRIGGER_HEIGHT / 2) return;
    event.preventDefault();
    event.stopPropagation();
    controller.close();
  }

  function bindPopup(element: HTMLElement | undefined) {
    popup?.removeEventListener("click", handleRepeat, true);
    popup = element;
    popup?.addEventListener("click", handleRepeat, true);
  }

  onCleanup(() => bindPopup(undefined));

  return (
    <Menu
      controller={controller}
      onOpenChange={(open, { event }) => {
        press =
          open && event instanceof MouseEvent && (event.detail || event.type === "pointerdown")
            ? { x: event.clientX, y: event.clientY, time: event.timeStamp }
            : undefined;
      }}
    >
      {props.trigger}
      <MenuContent
        ref={bindPopup}
        side="bottom"
        align={props.align}
        sideOffset={-TRIGGER_HEIGHT}
        class={["st-mobile-glass-menu st-trigger-menu", props.class]}
      >
        {props.children}
      </MenuContent>
    </Menu>
  );
}
