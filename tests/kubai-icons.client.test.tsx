import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { KubaiIcon, line } from "../src/icons/kubai/index";

const bellIcon = line("bell", {
  fx: [
    { t: "wiggle", on: ["body"], o: [12, 2], deg: 8 },
    { t: "wiggle", on: ["clapper"], o: [12, 2], deg: 11, delay: 50 },
  ],
  w: {
    "2": {
      o: [
        { key: "body", part: "#0", k: "shell", tint: true, d: "M5 10A7 7 0 0 1 19 10V16H5Z" },
        { key: "clapper", part: "#1", k: "solid", lit: true, d: "M10 19A2 2 0 0 0 14 19Z" },
      ],
      f: [
        { key: "body", part: "#0", k: "shell", d: "M5 10A7 7 0 0 1 19 10V16H5Z" },
        { key: "clapper", part: "#1", k: "solid", d: "M10 19A2 2 0 0 0 14 19Z" },
      ],
    },
  },
});

describe("studia-ui/icons/kubai (client DOM)", () => {
  it("renders real SVG-namespaced elements declaratively without innerHTML", () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const dispose = render(
      () => <KubaiIcon icon={bellIcon} variant="solid-tint" size={24} />,
      container,
    );

    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg!.namespaceURI).toBe("http://www.w3.org/2000/svg");

    const paths = svg!.querySelectorAll("path");
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(path.namespaceURI).toBe("http://www.w3.org/2000/svg");
    }
    expect(svg!.querySelectorAll("[data-l]").length).toBeGreaterThan(0);

    dispose();
    container.remove();
  });

  it("handles playTrigger, parent hover triggers, disabled guard, and animated=false", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    document.body.appendChild(container);
    const [playCount, setPlayCount] = createSignal(0);

    const dispose = render(
      () => (
        <div>
          <button type="button" data-kubai-trigger="true" id="enabled-btn">
            <KubaiIcon icon={bellIcon} trigger="parent" playTrigger={playCount()} />
          </button>
          <button type="button" data-kubai-trigger="true" id="disabled-btn" disabled>
            <KubaiIcon icon={bellIcon} trigger="parent" />
          </button>
          <KubaiIcon icon={bellIcon} animated={false} playTrigger={playCount()} />
        </div>
      ),
      container,
    );

    const enabledBtn = container.querySelector("#enabled-btn")!;
    const disabledBtn = container.querySelector("#disabled-btn")!;
    const enabledSvg = enabledBtn.querySelector("svg")!;
    const disabledSvg = disabledBtn.querySelector("svg")!;

    expect(enabledSvg.getAttribute("data-variant")).toBe("outline");

    enabledBtn.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(120);
    expect(enabledSvg.querySelector('[data-l="body"]')?.getAttribute("transform")).toBeTruthy();

    disabledBtn.dispatchEvent(new Event("pointerenter"));
    vi.advanceTimersByTime(120);
    expect(disabledSvg.querySelector('[data-l="body"]')?.getAttribute("transform")).toBeNull();

    setPlayCount(1);
    vi.advanceTimersByTime(80);
    expect(enabledSvg.querySelector('[data-l="clapper"]')?.getAttribute("transform")).toBeTruthy();

    dispose();
    container.remove();
    vi.useRealTimers();
  });
});
