import { render } from "@solidjs/web";
import { MenuItem } from "@ui-sdk/solid/menu";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobileGlassMenuTrigger, MobileTriggerMenu } from "../src/mobile";
import { StudiaProvider } from "../src/provider";

describe("MobileTriggerMenu lifecycle cleanup (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
  });

  it("detaches the capture click listener from the menu popup on unmount", () => {
    const added: Array<{
      target: HTMLElement;
      listener: EventListenerOrEventListenerObject;
      options: boolean | AddEventListenerOptions | undefined;
    }> = [];
    const removed: Array<{
      target: HTMLElement;
      listener: EventListenerOrEventListenerObject;
      options: boolean | EventListenerOptions | undefined;
    }> = [];

    const origAdd = HTMLElement.prototype.addEventListener;
    const origRemove = HTMLElement.prototype.removeEventListener;

    vi.spyOn(HTMLElement.prototype, "addEventListener").mockImplementation(function (
      this: HTMLElement,
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) {
      if (type === "click" && options === true) {
        added.push({ target: this, listener, options });
      }
      return origAdd.call(this, type, listener, options);
    });

    vi.spyOn(HTMLElement.prototype, "removeEventListener").mockImplementation(function (
      this: HTMLElement,
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ) {
      if (type === "click" && options === true) {
        removed.push({ target: this, listener, options });
      }
      return origRemove.call(this, type, listener, options);
    });

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="mobile">
          <MobileTriggerMenu
            align="end"
            trigger={<MobileGlassMenuTrigger aria-label="Menu" icon={<span>M</span>} />}
          >
            <MenuItem value="a">Action A</MenuItem>
          </MobileTriggerMenu>
        </StudiaProvider>
      ),
      host,
    );
    let disposed = false;
    cleanups.push(() => {
      if (!disposed) {
        dispose();
      }
      host.remove();
    });
    flush();

    const trigger = host.querySelector<HTMLButtonElement>('button[aria-label="Menu"]');
    expect(trigger).not.toBeNull();
    trigger!.click();
    flush();

    const popup = document.body.querySelector<HTMLElement>(".st-trigger-menu");
    expect(popup).not.toBeNull();

    const popupAdds = added.filter((entry) => entry.target === popup);
    expect(popupAdds.length).toBeGreaterThanOrEqual(1);
    const boundHandler = popupAdds[popupAdds.length - 1]!.listener;

    dispose();
    disposed = true;
    flush();

    const popupRemovals = removed.filter(
      (entry) =>
        entry.target === popup && entry.listener === boundHandler && entry.options === true,
    );
    expect(popupRemovals.length).toBeGreaterThanOrEqual(1);
  });
});
