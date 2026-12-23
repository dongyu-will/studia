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

  it("publishes the controller once and drops queued scroll updates after SSR", async () => {
    const onScrollStateChange = vi.fn();
    const onControllerReady = vi.fn((controller: VirtualListController) => controller.refresh());
    renderToString(() => (
      <VirtualList
        items={["one"]}
        getKey={(item) => item}
        renderItem={(item) => item}
        onControllerReady={onControllerReady}
        onScrollStateChange={onScrollStateChange}
      />
    ));
    expect(onControllerReady).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(onScrollStateChange).not.toHaveBeenCalled();
  });

  it("renders virtualized viewport items with keys and exposes controller", () => {
    let controller: VirtualListController | undefined;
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
          onControllerReady={(ctrl) => {
            controller = ctrl;
          }}
          renderItem={(item, idx) => (
            <div data-item-id={item.id}>
              #{idx() + 1} {item.title}
            </div>
          )}
        />
      </StudiaProvider>
    ));

    expect(controller).toBeDefined();
    expect(typeof controller!.scrollToIndex).toBe("function");
    expect(typeof controller!.scrollToKey).toBe("function");
    expect(html).toContain("data-virtual-list");
    expect(html).toContain('data-virtual-index="0"');
    expect(html).toContain("Question 1");
  });
});
