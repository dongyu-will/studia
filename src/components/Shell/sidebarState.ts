import { createLocalStorage } from "@ui-sdk/core";
import { createSignal } from "solid-js";

/** Bind to SidebarShell's collapsed and onCollapsedChange. Narrow overrides last until the breakpoint changes. */
export function createSidebarState(storageKey: string, isWide: () => boolean = () => true) {
  const storage = createLocalStorage(storageKey);
  let wideCollapsed = storage.get() === "true";
  const [collapsed, setCollapsed] = createSignal(() => (isWide() ? wideCollapsed : true));

  function onCollapsedChange(next: boolean) {
    if (isWide()) {
      wideCollapsed = next;
      storage.set(String(next));
    }
    setCollapsed(next);
  }

  return { collapsed, onCollapsedChange };
}
