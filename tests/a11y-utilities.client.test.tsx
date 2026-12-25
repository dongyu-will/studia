import { render } from "@solidjs/web";
import { createRoot, createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SkipLink,
  StudiaProvider,
  createLiquidGlassRef,
  liquidGlass,
  useReducedMotion,
  useRouteFocus,
} from "../src/index";
import { MobileSheet } from "../src/mobile";

const cleanups: Array<() => void> = [];

function mount(ui: () => ReturnType<typeof StudiaProvider>) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const dispose = render(() => ui(), host);
  cleanups.push(() => {
    dispose();
    host.remove();
  });
  return host;
}

function mockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addEventListener: vi.fn((type: string, cb: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.add(cb);
    }),
    removeEventListener: vi.fn((type: string, cb: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.delete(cb);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };

  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => {
      if (query === "(prefers-reduced-motion: reduce)") {
        return mql;
      }
      return {
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  );

  return {
    mql,
    setMatches(next: boolean) {
      matches = next;
      const event = { matches: next, media: mql.media } as MediaQueryListEvent;
      for (const cb of listeners) cb(event);
    },
    listenerCount: () => listeners.size,
  };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("standalone a11y utilities", () => {
  it("SkipLink renders with default href/lang and focuses target landmark without positive tabindex", () => {
    const host = mount(() => (
      <StudiaProvider>
        <SkipLink />
        <main id="main-content">Content</main>
      </StudiaProvider>
    ));

    const link = host.querySelector<HTMLAnchorElement>("a.st-skip-link");
    const main = host.querySelector<HTMLElement>("#main-content");
    expect(link).not.toBeNull();
    expect(link?.getAttribute("href")).toBe("#main-content");
    expect(link?.getAttribute("lang")).toBe("en");
    expect(main).not.toBeNull();

    const clickEvent = new MouseEvent("click", { bubbles: true, cancelable: true });
    link?.dispatchEvent(clickEvent);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(main);
    expect(main?.getAttribute("tabindex")).toBe("-1");
  });

  it("useReducedMotion subscribes to matchMedia changes and cleans up on dispose", () => {
    const media = mockMatchMedia(false);
    let reduced!: () => boolean;

    const dispose = createRoot((d) => {
      reduced = useReducedMotion();
      return d;
    });

    expect(reduced()).toBe(false);
    expect(media.listenerCount()).toBe(1);

    media.setMatches(true);
    flush();
    expect(reduced()).toBe(true);

    media.setMatches(false);
    flush();
    expect(reduced()).toBe(false);

    dispose();
    expect(media.listenerCount()).toBe(0);
  });

  it("useRouteFocus skips initial mount by default and transfers focus on route changes without positive tabindex", async () => {
    const [route, setRoute] = createSignal("overview");
    const host = mount(() => {
      useRouteFocus(route, {
        resolveTarget: () => (route() === "docs" ? "#doc-install-heading" : "#main-content"),
      });
      return (
        <StudiaProvider>
          <main id="main-content">
            <h2 id="doc-install-heading">Install</h2>
          </main>
        </StudiaProvider>
      );
    });

    const heading = host.querySelector<HTMLElement>("#doc-install-heading");
    expect(document.activeElement).not.toBe(heading);

    setRoute("docs");
    flush();
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

    expect(document.activeElement).toBe(heading);
    expect(heading?.getAttribute("tabindex")).toBe("-1");
  });

  it("useRouteFocus cancels pending focus transfer if another element receives focus before the frame runs", async () => {
    const [route, setRoute] = createSignal("overview");
    const host = mount(() => {
      useRouteFocus(route, {
        resolveTarget: () => (route() === "docs" ? "#doc-install-heading" : "#main-content"),
      });
      return (
        <StudiaProvider>
          <button id="user-target" type="button">
            User target
          </button>
          <main id="main-content">
            <h2 id="doc-install-heading">Install</h2>
          </main>
        </StudiaProvider>
      );
    });

    const userTarget = host.querySelector<HTMLButtonElement>("#user-target");
    expect(userTarget).not.toBeNull();

    setRoute("docs");
    flush();

    userTarget?.focus();
    expect(document.activeElement).toBe(userTarget);

    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

    expect(document.activeElement).toBe(userTarget);
  });

  it("MobileSheet forwards initialFocus prop to SheetContent and defaults to content", async () => {
    let customInput: HTMLInputElement | undefined;
    const [open, setOpen] = createSignal(true);

    mount(() => (
      <StudiaProvider platform="mobile">
        <MobileSheet
          open={open()}
          onOpenChange={setOpen}
          ariaLabel="Filters"
          initialFocus={() => customInput}
        >
          <input ref={(el) => (customInput = el)} type="text" aria-label="Filter query" />
        </MobileSheet>
      </StudiaProvider>
    ));

    flush();
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(customInput).toBeDefined();
    expect(document.activeElement).toBe(customInput);
  });

  it("registers zero matchMedia listeners in solid mode and reactively guards interactive glass under prefers-reduced-motion", () => {
    const media = mockMatchMedia(true);

    mount(() => (
      <button
        ref={createLiquidGlassRef(() => ({ enabled: false, interactive: false }))}
        type="button"
      >
        Inactive
      </button>
    ));
    flush();
    expect(media.listenerCount()).toBe(0);

    // StudiaProvider itself subscribes once; solid-mode liquidGlass buttons must add 0 listeners.
    mount(() => (
      <StudiaProvider material="solid">
        <button ref={liquidGlass({ interactive: true })} type="button">
          Solid 1
        </button>
        <button ref={liquidGlass({ interactive: true })} type="button">
          Solid 2
        </button>
      </StudiaProvider>
    ));
    flush();
    const providerBaseline = media.listenerCount();
    expect(providerBaseline).toBe(1);

    const host = mount(() => {
      const ref = createLiquidGlassRef(() => ({ enabled: false, interactive: true }));
      return (
        <button ref={ref} type="button">
          Glass
        </button>
      );
    });

    flush();
    expect(media.listenerCount()).toBe(providerBaseline + 1);
    const button = host.querySelector<HTMLButtonElement>("button");
    expect(button).not.toBeNull();
    expect(button?.classList.contains("st-interactive")).toBe(false);

    button?.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 10, clientY: 10, bubbles: true }),
    );
    expect(button?.getAttribute("data-st-pressed")).toBeNull();
    expect(button?.style.getPropertyValue("--st-px")).toBe("");

    media.setMatches(false);
    flush();
    expect(button?.classList.contains("st-interactive")).toBe(true);

    media.setMatches(true);
    flush();
    expect(button?.classList.contains("st-interactive")).toBe(false);
  });
});
