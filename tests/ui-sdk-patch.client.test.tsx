import { createVirtualizer } from "@ui-sdk/core";
import { Calendar } from "@ui-sdk/solid/calendar";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { describe, expect, it } from "vitest";

function mockRectHeight(el: HTMLElement, height: number): void {
  el.getBoundingClientRect = () =>
    ({
      top: 0,
      left: 0,
      right: 100,
      bottom: height,
      width: 100,
      height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
}

describe("patches/ui-sdk-core.patch", () => {
  it("strips the trailing 日 suffix on zh-CN Calendar day labels", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <Calendar defaultMonth="2026-12" locale="zh-CN" />, host);
    try {
      flush();
      const html = host.innerHTML;
      expect(html).not.toMatch(/>\s*\d+日\s*</);
      expect(html).toContain(">1</");
    } finally {
      dispose();
      host.remove();
    }
  });

  it("keeps scrollTop steady when a previously measured row straddling the viewport top expands", () => {
    const scroller = document.createElement("div");
    Object.defineProperties(scroller, {
      clientHeight: { value: 200, configurable: true },
      scrollTop: { value: 0, writable: true, configurable: true },
    });

    const v = createVirtualizer({
      count: () => 5,
      estimate: () => 40,
      key: (i) => `row-${i}`,
    });
    const disconnect = v.connect(scroller);

    const row0 = document.createElement("div");
    const row2 = document.createElement("div");
    mockRectHeight(row0, 40);
    mockRectHeight(row2, 40);
    const u0 = v.measure(0, row0);
    const u2 = v.measure(2, row2);

    // Scroll to 100px: row-0 is [0..40] (fully above), row-2 is [80..120] (straddles offset 100).
    scroller.scrollTop = 100;
    scroller.dispatchEvent(new Event("scroll"));

    // Expanding row-2 (straddling top edge) must NOT shift scrollTop.
    mockRectHeight(row2, 100);
    v.measure(2, row2);
    expect(scroller.scrollTop).toBe(100);

    // Expanding row-0 (fully above offset 100) MUST shift scrollTop by +30.
    mockRectHeight(row0, 70);
    v.measure(0, row0);
    expect(scroller.scrollTop).toBe(130);

    u0();
    u2();
    disconnect();
  });
});
