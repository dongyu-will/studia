import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  VirtualList,
  type VirtualListController,
  type VirtualListScrollState,
} from "../src/components/VirtualList/VirtualList";
import { StudiaProvider } from "../src/provider";

describe("VirtualList client behavior & incremental scroll ticks", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
  });

  function mount(node: () => unknown) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(() => <StudiaProvider>{node() as never}</StudiaProvider>, host);
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    return host;
  }

  it("invokes onControllerReady inside createEffect so signal writes succeed", () => {
    const [ctrl, setCtrl] = createSignal<VirtualListController | undefined>(undefined);
    mount(() => (
      <VirtualList
        items={["a", "b", "c"]}
        getKey={(item) => item}
        onControllerReady={(next) => setCtrl(next)}
        renderItem={(item) => <div>{item}</div>}
      />
    ));
    flush();
    const resolved = untrack(ctrl);
    expect(resolved).toBeDefined();
    expect(typeof resolved!.scrollToKey).toBe("function");
    expect(typeof resolved!.scrollToIndex).toBe("function");
    expect(typeof resolved!.refresh).toBe("function");
  });

  it("does not re-run getKey on scroll ticks and deduplicates identical scroll state payloads", async () => {
    const getKey = vi.fn((item: { id: string }) => item.id);
    const onScrollStateChange = vi.fn<(state: VirtualListScrollState) => void>();
    const items = Array.from({ length: 50 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i}` }));
    let controller: VirtualListController | undefined;

    const host = mount(() => (
      <VirtualList
        items={items}
        getKey={getKey}
        onControllerReady={(next) => {
          controller = next;
        }}
        onScrollStateChange={onScrollStateChange}
        renderItem={(item) => <div>{item.label}</div>}
      />
    ));

    flush();
    await Promise.resolve();
    const callsAfterMount = getKey.mock.calls.length;
    const scrollCallsAfterMount = onScrollStateChange.mock.calls.length;
    expect(callsAfterMount).toBe(items.length);

    const scroller = host.querySelector<HTMLDivElement>("[data-virtual-list]")!;
    scroller.dispatchEvent(new Event("scroll"));
    scroller.dispatchEvent(new Event("scroll"));
    controller?.refresh();
    flush();
    await Promise.resolve();

    expect(getKey.mock.calls.length).toBe(callsAfterMount);
    expect(onScrollStateChange.mock.calls.length).toBe(scrollCallsAfterMount);
  });

  it("uses first-match index semantics for duplicate keys in keepKeys and scrollToKey", () => {
    let controller: VirtualListController | undefined;
    const items = [
      { id: "dup", label: "First" },
      { id: "other", label: "Other" },
      { id: "dup", label: "Second" },
    ];
    const keepKeys = () => ["dup"] as const;

    const host = mount(() => (
      <VirtualList
        items={items}
        getKey={(item) => item.id}
        keepKeys={keepKeys}
        overscan={0}
        onControllerReady={(next) => {
          controller = next;
        }}
        renderItem={(item) => <div>{item.label}</div>}
      />
    ));

    flush();
    expect(controller).toBeDefined();
    expect(() => controller!.scrollToKey("dup")).not.toThrow();
    expect(host.querySelector('[data-virtual-index="0"]')).not.toBeNull();
  });

  it("invalidates virtual snapshots when only keepKeys changes on stable items", () => {
    const items = Array.from({ length: 50 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i}` }));
    const [keepKeys, setKeepKeys] = createSignal<readonly string[]>(["row-40"]);

    const host = mount(() => (
      <VirtualList
        items={items}
        getKey={(item) => item.id}
        keepKeys={keepKeys}
        overscan={0}
        renderItem={(item) => <div>{item.label}</div>}
      />
    ));

    flush();
    expect(host.querySelector('[data-virtual-index="40"]')).not.toBeNull();
    expect(host.querySelector('[data-virtual-index="30"]')).toBeNull();

    setKeepKeys(["row-30"]);
    flush();
    expect(host.querySelector('[data-virtual-index="40"]')).toBeNull();
    expect(host.querySelector('[data-virtual-index="30"]')).not.toBeNull();
  });
});
