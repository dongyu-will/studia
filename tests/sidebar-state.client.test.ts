import { createRoot, createSignal, flush } from "solid-js";
import { expect, it } from "vitest";
import { createSidebarState } from "../src/components/Shell";

it("keeps narrow sidebar overrides temporary across breakpoints and remounts", () => {
  const key = "test:sidebar";
  const [wide, setWide] = createSignal(true);
  const mount = () => createRoot((dispose) => ({ ...createSidebarState(key, wide), dispose }));
  let state = mount();
  try {
    flush();
    expect(state.collapsed()).toBe(false);
    state.onCollapsedChange(true);
    flush();
    setWide(false);
    flush();
    state.onCollapsedChange(false);
    flush();
    expect(state.collapsed()).toBe(false);
    setWide(true);
    flush();
    expect(state.collapsed()).toBe(true);
    state.dispose();
    state = mount();
    flush();
    expect(state.collapsed()).toBe(true);
    state.onCollapsedChange(false);
    flush();
    setWide(false);
    flush();
    expect(state.collapsed()).toBe(true);
    setWide(true);
    flush();
    expect(state.collapsed()).toBe(false);
  } finally {
    state.dispose();
    localStorage.removeItem(key);
  }
});
