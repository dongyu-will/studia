import { renderToString } from "@solidjs/web";
import { describe, expect, it, vi } from "vitest";
import { StudiaProvider } from "../src/index";
import {
  areVirtualKeysEqual,
  VirtualList,
  type VirtualListController,
} from "../src/components/VirtualList";

describe("areVirtualKeysEqual", () => {
  it("returns true for matching keys and false on length or order changes", () => {
    expect(areVirtualKeysEqual(["q-1", "q-2"], ["q-1", "q-2"])).toBe(true);
    expect(areVirtualKeysEqual([], [])).toBe(true);
    expect(areVirtualKeysEqual(["q-1", "q-2"], ["q-1"])).toBe(false);
    expect(areVirtualKeysEqual(["q-1", "q-2"], ["q-2", "q-1"])).toBe(false);
    expect(areVirtualKeysEqual(["q-1", "q-2"], ["q-1", "q-3"])).toBe(false);
  });
});

describe("VirtualList SSR", () => {
  it.each([
    [undefined, 5],
    [0, 1],
    [2, 3],
  ] as const)("renders the first row plus overscan=%s", (overscan, count) => {
    const html = renderToString(() => (
      <VirtualList
        items={Array.from({ length: 10 }, (_, i) => String(i))}
        getKey={(item) => item}
        overscan={overscan}
        renderItem={(item) => item}
      />
    ));
    expect(html.match(/data-virtual-index=/g)).toHaveLength(count);
  });

  it("renders virtualized viewport items on SSR without invoking onControllerReady synchronously", async () => {
    const onScrollStateChange = vi.fn();
    const onControllerReady = vi.fn((controller: VirtualListController) => controller.refresh());
    const items = Array.from({ length: 20 }, (_, i) => ({
      id: `q-${i + 1}`,
      title: `Question ${i + 1}`,
    }));

    const html = renderToString(() => (
      <StudiaProvider platform="desktop">
        <VirtualList
          items={items}
          getKey={(item) => item.id}
          resetKey="list-a"
          onControllerReady={onControllerReady}
          onScrollStateChange={onScrollStateChange}
          renderItem={(item, idx) => (
            <div data-item-id={item.id}>
              #{idx() + 1} {item.title}
            </div>
          )}
        />
      </StudiaProvider>
    ));

    expect(onControllerReady).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(onScrollStateChange).not.toHaveBeenCalled();
    expect(html).toContain("data-virtual-list");
    expect(html).toContain('data-virtual-index="0"');
    expect(html).toContain("Question 1");
  });
});
