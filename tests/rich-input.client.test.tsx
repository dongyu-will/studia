import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RichInput, type RichInputField } from "../src/components/RichInput";
import { measureTokenAnchorRect } from "../src/components/RichInput/highlight";
import { StudiaProvider } from "../src/provider";

describe("RichInput deduplication & anchor measurement (client)", () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) {
      cleanups.pop()?.();
    }
    vi.restoreAllMocks();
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

  function typeText(input: HTMLInputElement, nextValue: string) {
    input.value = nextValue;
    input.setSelectionRange(nextValue.length, nextValue.length);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
  }

  it("calls dynamic field.options once per keystroke in uncontrolled mode", () => {
    const optionsSpy = vi.fn(() => [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ]);
    const fields: readonly RichInputField[] = [
      { key: "status", label: "Status", options: optionsSpy },
      { key: "tag", label: "Tag", options: [{ value: "math" }] },
    ];

    const host = mount(() => <RichInput aria-label="Search" fields={fields} />);
    flush();

    const input = host.querySelector("input")!;
    expect(optionsSpy).toHaveBeenCalledTimes(0);

    const sequence = ["s", "st", "status:", "status:o", "status:op", "status:ope", "status:open"];
    for (const next of sequence) {
      typeText(input, next);
    }

    // 5 keystrokes in value mode ("status:", "status:o", "status:op", "status:ope", "status:open")
    expect(optionsSpy).toHaveBeenCalledTimes(5);
  });

  it("calls dynamic field.options once per keystroke in controlled mode", () => {
    const optionsSpy = vi.fn(() => [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ]);
    const fields: readonly RichInputField[] = [
      { key: "status", label: "Status", options: optionsSpy },
      { key: "tag", label: "Tag", options: [{ value: "math" }] },
    ];
    const [value, setValue] = createSignal("");

    const host = mount(() => (
      <RichInput
        aria-label="Search"
        fields={fields}
        value={value()}
        onValueChange={(next) => setValue(next)}
      />
    ));
    flush();

    const input = host.querySelector("input")!;
    expect(optionsSpy).toHaveBeenCalledTimes(0);

    const sequence = ["s", "st", "status:", "status:o", "status:op", "status:ope", "status:open"];
    for (const next of sequence) {
      typeText(input, next);
    }

    expect(untrack(value)).toBe("status:open");
    expect(optionsSpy).toHaveBeenCalledTimes(5);
  });

  it("calls dynamic field.options once per field press in uncontrolled and controlled modes", () => {
    for (const controlled of [false, true]) {
      const optionsSpy = vi.fn(() => [
        { value: "open", label: "Open" },
        { value: "closed", label: "Closed" },
      ]);
      const fields: readonly RichInputField[] = [
        { key: "status", label: "Status", options: optionsSpy },
      ];
      const [value, setValue] = createSignal("");

      const host = mount(() =>
        controlled ? (
          <RichInput
            aria-label="Search"
            fields={fields}
            value={value()}
            onValueChange={(next) => setValue(next)}
          />
        ) : (
          <RichInput aria-label="Search" fields={fields} />
        ),
      );
      flush();

      const input = host.querySelector("input")!;
      input.focus();
      flush();
      typeText(input, "stat");
      expect(optionsSpy).toHaveBeenCalledTimes(0);

      const fieldItem = document.querySelector<HTMLElement>(
        '[role="option"][data-value="__st_rich_field__:status"], [role="option"]',
      );
      expect(fieldItem).not.toBeNull();
      fieldItem!.click();
      flush();

      expect(input.value).toBe("status:");
      expect(optionsSpy).toHaveBeenCalledTimes(1);
      if (controlled) {
        expect(untrack(value)).toBe("status:");
      }

      // Clean up between controlled/uncontrolled sub-runs
      cleanups.pop()?.();
    }
  });

  it("handles controlled rejection in onValueChange without throwing", () => {
    const optionsSpy = vi.fn(() => [{ value: "open", label: "Open" }]);
    const fields: readonly RichInputField[] = [
      { key: "status", label: "Status", options: optionsSpy },
    ];
    const onValueChange = vi.fn();

    const host = mount(() => (
      <RichInput aria-label="Search" fields={fields} value="locked" onValueChange={onValueChange} />
    ));
    flush();

    const input = host.querySelector("input")!;
    expect(() => typeText(input, "status:o")).not.toThrow();
    expect(onValueChange).toHaveBeenCalledWith(
      "status:o",
      expect.objectContaining({ raw: "status:o" }),
    );
    expect(optionsSpy).toHaveBeenCalledTimes(0);
  });

  it("measures token anchor rect in a single TreeWalker pass and avoids redundant scrollLeft writes", () => {
    const container = document.createElement("div");
    const input = document.createElement("input");
    const mirror = document.createElement("div");
    const keySpan = document.createElement("span");
    keySpan.textContent = "status";
    const opSpan = document.createElement("span");
    opSpan.textContent = ":";
    const valSpan = document.createElement("span");
    valSpan.textContent = "open";
    mirror.append(keySpan, opSpan, valSpan);
    container.append(mirror, input);
    document.body.appendChild(container);
    cleanups.push(() => container.remove());

    const baseRect = new DOMRect(10, 20, 300, 32);
    const rangeRect = new DOMRect(42, 22, 48, 20);
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue(baseRect);
    const inputRectSpy = vi.spyOn(input, "getBoundingClientRect").mockReturnValue(baseRect);

    const createWalkerSpy = vi.spyOn(document, "createTreeWalker");
    const origCreateRange = document.createRange.bind(document);
    vi.spyOn(document, "createRange").mockImplementation(() => {
      const range = origCreateRange();
      vi.spyOn(range, "getBoundingClientRect").mockReturnValue(rangeRect);
      return range;
    });

    const events: string[] = [];
    let mirrorScroll = 0;
    Object.defineProperty(input, "scrollLeft", {
      configurable: true,
      get: () => 24,
    });
    Object.defineProperty(mirror, "scrollLeft", {
      configurable: true,
      get: () => mirrorScroll,
      set: (v: number) => {
        events.push(`write-scroll:${v}`);
        mirrorScroll = v;
      },
    });
    vi.spyOn(container, "getBoundingClientRect").mockImplementation(() => {
      events.push("read-base-rect");
      return baseRect;
    });

    const rect1 = measureTokenAnchorRect(input, mirror, 0, 7, container);
    expect(rect1.left).toBe(42);
    expect(rect1.width).toBe(48);
    expect(createWalkerSpy).toHaveBeenCalledTimes(1);
    expect(inputRectSpy).toHaveBeenCalledTimes(0);
    expect(events).toEqual(["write-scroll:24", "read-base-rect"]);

    // Second call with matching scrollLeft should not write mirror.scrollLeft again
    events.length = 0;
    const rect2 = measureTokenAnchorRect(input, mirror, 0, 7, container);
    expect(rect2.left).toBe(42);
    expect(createWalkerSpy).toHaveBeenCalledTimes(2);
    expect(events).toEqual(["read-base-rect"]);
  });

  it("updates active context on caret-only movement and rebuilds lookup when fields change", () => {
    const optionsSpyA = vi.fn((query: string) => [
      { value: "open", label: `Open (${query})` },
      { value: "closed", label: "Closed" },
    ]);
    const optionsSpyB = vi.fn((query: string) => [{ value: "archived", label: `Arch (${query})` }]);
    const [fields, setFields] = createSignal<readonly RichInputField[]>([
      { key: "status", label: "Status", options: optionsSpyA },
    ]);

    const host = mount(() => <RichInput aria-label="Search" fields={fields()} />);
    flush();

    const input = host.querySelector("input")!;
    typeText(input, "status:open extra");
    expect(optionsSpyA).toHaveBeenCalledTimes(0);

    // Move caret inside status:open without changing value
    input.setSelectionRange(9, 9);
    input.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, key: "ArrowLeft" }));
    flush();

    expect(optionsSpyA).toHaveBeenCalledTimes(1);
    expect(optionsSpyA).toHaveBeenLastCalledWith(
      "op",
      expect.objectContaining({ raw: "status:open extra" }),
    );

    // Replace fields reference -> lookup rebuilds and new field options are resolved
    setFields([{ key: "status", label: "Status", options: optionsSpyB }]);
    flush();

    expect(optionsSpyB).toHaveBeenCalledTimes(1);
    expect(optionsSpyB).toHaveBeenLastCalledWith(
      "op",
      expect.objectContaining({ raw: "status:open extra" }),
    );
  });

  it("reactively updates suggestions when a signal read inside dynamic field.options changes", () => {
    const [remoteOptions, setRemoteOptions] = createSignal<
      readonly { value: string; label: string }[]
    >([]);
    const optionsSpy = vi.fn();
    const fields: readonly RichInputField[] = [
      {
        key: "status",
        label: "Status",
        options: (query, parsed) => {
          optionsSpy(query, parsed);
          return remoteOptions();
        },
      },
    ];

    const host = mount(() => <RichInput aria-label="Search" fields={fields} />);
    flush();

    const input = host.querySelector("input")!;
    input.focus();
    flush();

    typeText(input, "status:");
    typeText(input, "status:o");
    expect(optionsSpy).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(0);

    // Simulate asynchronously loaded options arriving without changing the input value
    setRemoteOptions([
      { value: "open", label: "Open" },
      { value: "overdue", label: "Overdue" },
      { value: "draft", label: "Draft" },
    ]);
    flush();

    expect(optionsSpy).toHaveBeenCalledTimes(3);
    const renderedLabels = Array.from(document.querySelectorAll('[role="option"]')).map((el) =>
      el.textContent?.trim(),
    );
    expect(renderedLabels).toEqual(["Open", "Overdue"]);
  });
});
