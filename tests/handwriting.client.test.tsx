import { render } from "@solidjs/web";
import { createSignal, flush, untrack } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HandwritingDocument,
  type HandwritingRecognizer,
  type HandwritingTextLine,
} from "../src/components/Handwriting";
import { StudiaProvider } from "../src/provider";

function installRafAndPointerMocks() {
  const rafQueue: FrameRequestCallback[] = [];
  const origRaf = window.requestAnimationFrame;
  const origCancelRaf = window.cancelAnimationFrame;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    rafQueue.push(cb);
    return rafQueue.length;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

  const flushRaf = () => {
    const batch = rafQueue.splice(0, rafQueue.length);
    for (const cb of batch) cb(performance.now());
  };

  return {
    flushRaf,
    restore: () => {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancelRaf;
    },
  };
}

function drawStrokeOnPad(host: HTMLElement, y = 40) {
  const canvas = host.querySelector<HTMLCanvasElement>('[data-scratchpad-layer="live"]');
  expect(canvas).not.toBeNull();
  Object.defineProperty(canvas!, "getBoundingClientRect", {
    value: () => ({ left: 0, top: 0, width: 400, height: 160, right: 400, bottom: 160 }),
    configurable: true,
  });
  const makePointer = (type: string, x: number, py: number) => {
    const ev = new Event(type, { bubbles: true, cancelable: true }) as PointerEvent;
    Object.defineProperties(ev, {
      pointerId: { value: 1 },
      pointerType: { value: "mouse" },
      button: { value: 0 },
      buttons: { value: type === "pointerup" ? 0 : 1 },
      clientX: { value: x },
      clientY: { value: py },
      pressure: { value: 0.5 },
    });
    return ev;
  };
  canvas!.dispatchEvent(makePointer("pointerdown", 20, y));
  canvas!.dispatchEvent(makePointer("pointermove", 80, y));
  canvas!.dispatchEvent(makePointer("pointermove", 140, y + 4));
  canvas!.dispatchEvent(makePointer("pointerup", 140, y + 4));
  flush();
}

describe("studia-ui/handwriting HandwritingDocument (client)", () => {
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
    const dispose = render(
      () => <StudiaProvider platform="desktop">{node() as never}</StudiaProvider>,
      host,
    );
    cleanups.push(() => {
      dispose();
      host.remove();
    });
    flush();
    return host;
  }

  it("supports empty start, Enter split, Backspace merge, paste splitting, and undo/redo without warnings", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const raf = installRafAndPointerMocks();
    cleanups.push(raf.restore);

    const [lines, setLines] = createSignal<HandwritingTextLine[]>([]);
    const host = mount(() => (
      <HandwritingDocument documentKey="doc-1" lines={lines()} onLinesChange={setLines} />
    ));

    // Empty state button creates a manual line and opens textarea
    const emptyBtn = host.querySelector<HTMLButtonElement>("[data-handwriting-paper] button");
    expect(emptyBtn).not.toBeNull();
    emptyBtn!.click();
    flush();
    raf.flushRaf();

    const editor = host.querySelector<HTMLTextAreaElement>('textarea[aria-label="Edit step"]');
    expect(editor).not.toBeNull();

    editor!.value = "firstsecond";
    editor!.dispatchEvent(new Event("input", { bubbles: true }));
    editor!.setSelectionRange(5, 5);
    flush();

    // Enter splits line at caret
    editor!.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    flush();
    raf.flushRaf();
    expect(untrack(lines).map((l) => l.content)).toEqual(["first", "second"]);

    // Backspace at start merges back into one line
    const editor2 = host.querySelector<HTMLTextAreaElement>('textarea[aria-label="Edit step"]');
    expect(editor2).not.toBeNull();
    editor2!.setSelectionRange(0, 0);
    editor2!.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    flush();
    raf.flushRaf();
    expect(untrack(lines).map((l) => l.content)).toEqual(["firstsecond"]);

    // Multi-line paste splits into lines while keeping $$ blocks intact
    const editor3 = host.querySelector<HTMLTextAreaElement>('textarea[aria-label="Edit step"]');
    const pasteEv = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEv, "clipboardData", {
      value: {
        getData: () => "Step A\n$$\n\\int_0^1 x\\,dx\n$$\nStep B",
      },
    });
    editor3!.value = "";
    editor3!.dispatchEvent(new Event("input", { bubbles: true }));
    editor3!.setSelectionRange(0, 0);
    flush();
    editor3!.dispatchEvent(pasteEv);
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual([
      "Step A",
      "$$\\int_0^1 x\\,dx$$",
      "Step B",
    ]);

    // Undo and redo restore snapshot cleanly
    const undoBtn = host.querySelector<HTMLButtonElement>("[data-handwriting-undo]");
    expect(undoBtn).not.toBeNull();
    undoBtn!.click();
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual(["firstsecond"]);

    const redoBtn = host.querySelector<HTMLButtonElement>("[data-handwriting-redo]");
    expect(redoBtn).not.toBeNull();
    redoBtn!.click();
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual([
      "Step A",
      "$$\\int_0^1 x\\,dx$$",
      "Step B",
    ]);

    expect(warnSpy).not.toHaveBeenCalled();
    expect(errSpy).not.toHaveBeenCalled();
  });

  it("toggles pad collapse while preserving active editor focus and shows ink dot", () => {
    const raf = installRafAndPointerMocks();
    cleanups.push(raf.restore);

    const [lines, setLines] = createSignal<HandwritingTextLine[]>([
      { id: "l1", content: "由已知条件" },
    ]);
    const host = mount(() => (
      <HandwritingDocument
        documentKey="doc-collapse"
        lines={lines()}
        onLinesChange={setLines}
        autoCommit={false}
      />
    ));

    const toggle = host.querySelector<HTMLButtonElement>("[data-handwriting-pad-toggle]");
    expect(toggle).not.toBeNull();
    expect(toggle!.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector("[data-handwriting-dock]")).not.toBeNull();

    // Draw stroke, then collapse -> ink dot appears and dock unmounts
    drawStrokeOnPad(host);
    toggle!.click();
    flush();
    expect(toggle!.getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector("[data-handwriting-dock]")).toBeNull();
    expect(host.querySelector("[data-handwriting-pad-ink-dot]")).not.toBeNull();

    // Start editing line 1, then expand pad -> editor stays open
    const lineBtn = host.querySelector<HTMLElement>('[data-handwriting-line] [role="button"]');
    expect(lineBtn).not.toBeNull();
    lineBtn!.click();
    flush();
    raf.flushRaf();
    expect(host.querySelector('textarea[aria-label="Edit step"]')).not.toBeNull();

    toggle!.click();
    flush();
    expect(toggle!.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector("[data-handwriting-dock]")).not.toBeNull();
    expect(host.querySelector('textarea[aria-label="Edit step"]')).not.toBeNull();
  });

  it("runs injected recognizer, swaps alternates, toggles display math, reverts ink, and retries errors", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldFail = false;

    const recognizer: HandwritingRecognizer = {
      async recognize(strokes) {
        if (shouldFail) {
          throw new Error("boom");
        }
        return {
          lines: [
            {
              strokes: [...strokes],
              choice: {
                content: "$\\frac{1}{2}$",
                kind: "math",
                confidence: 0.92,
                alternate: { content: "二分之一", kind: "zh" },
              },
            },
          ],
          durationMs: 10,
        };
      },
    };

    const [lines, setLines] = createSignal<HandwritingTextLine[]>([]);
    const host = mount(() => (
      <HandwritingDocument
        documentKey="doc-rec"
        lines={lines()}
        onLinesChange={setLines}
        recognizer={recognizer}
        autoCommit={false}
      />
    ));

    // Commit first stroke -> recognized as display math (standalone \frac)
    drawStrokeOnPad(host);
    const convertBtn = host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]");
    expect(convertBtn).not.toBeNull();
    convertBtn!.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(untrack(lines)).toHaveLength(1);
    expect(untrack(lines)[0].content).toBe("$$\\frac{1}{2}$$");

    // Toggle Display -> Inline -> Display
    const displayToggle = host.querySelector<HTMLButtonElement>(
      "[data-handwriting-display-toggle]",
    );
    expect(displayToggle).not.toBeNull();
    displayToggle!.click();
    flush();
    expect(untrack(lines)[0].content).toBe("$\\frac{1}{2}$");

    // 0ms alternate swap to Chinese text and back
    const altToggle = host.querySelector<HTMLButtonElement>("[data-handwriting-alt-toggle]");
    expect(altToggle).not.toBeNull();
    altToggle!.click();
    flush();
    expect(untrack(lines)[0].content).toBe("二分之一");
    host.querySelector<HTMLButtonElement>("[data-handwriting-alt-toggle]")!.click();
    flush();
    expect(untrack(lines)[0].content).toBe("$\\frac{1}{2}$");

    // Revert line strokes back to pad
    const revertBtn = host.querySelector<HTMLButtonElement>("[data-handwriting-revert-ink]");
    expect(revertBtn).not.toBeNull();
    revertBtn!.click();
    flush();
    expect(untrack(lines)).toHaveLength(0);
    expect(host.querySelector("[data-handwriting-commit-newline]")).not.toBeNull();

    // Failing recognition shows error row with Retry and Put back
    shouldFail = true;
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();

    const errorJob = host.querySelector('[data-handwriting-pending-job][data-job-status="error"]');
    expect(errorJob).not.toBeNull();

    shouldFail = false;
    host.querySelector<HTMLButtonElement>("[data-handwriting-retry-job]")!.click();
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(host.querySelector("[data-handwriting-pending-job]")).toBeNull();
    expect(untrack(lines)).toHaveLength(1);
    expect(untrack(lines)[0].content).toBe("$$\\frac{1}{2}$$");

    expect(warnSpy).not.toHaveBeenCalled();
    expect(errSpy).not.toHaveBeenCalled();
  });

  it("ignores unabortable recognition results that resolve after unmount", async () => {
    let resolveDeferred!: (value: Awaited<ReturnType<HandwritingRecognizer["recognize"]>>) => void;
    const onLinesChange = vi.fn();

    const recognizer: HandwritingRecognizer = {
      recognize() {
        return new Promise((resolve) => {
          resolveDeferred = resolve;
        });
      },
    };

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform="desktop">
          <HandwritingDocument
            documentKey="doc-unmount"
            lines={[]}
            onLinesChange={onLinesChange}
            recognizer={recognizer}
            autoCommit={false}
          />
        </StudiaProvider>
      ),
      host,
    );
    flush();

    drawStrokeOnPad(host);
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    flush();

    dispose();
    host.remove();

    resolveDeferred({
      lines: [
        {
          strokes: [],
          choice: { content: "late result", kind: "zh", confidence: 0.9 },
        },
      ],
      durationMs: 5,
    });
    await Promise.resolve();
    await Promise.resolve();
    flush();

    expect(onLinesChange).not.toHaveBeenCalled();
  });

  it("commits concurrent standalone recognition results in submission order and releases buffered jobs on error", async () => {
    const calls: Array<{
      resolve: (value: Awaited<ReturnType<HandwritingRecognizer["recognize"]>>) => void;
      reject: (reason?: unknown) => void;
    }> = [];

    const recognizer: HandwritingRecognizer = {
      recognize() {
        return new Promise((resolve, reject) => {
          calls.push({ resolve, reject });
        });
      },
    };

    const [lines, setLines] = createSignal<HandwritingTextLine[]>([]);
    const host = mount(() => (
      <HandwritingDocument
        documentKey="doc-order"
        lines={lines()}
        onLinesChange={setLines}
        recognizer={recognizer}
        autoCommit={false}
      />
    ));

    // Submit two standalone jobs before either finishes.
    drawStrokeOnPad(host, 30);
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    flush();
    drawStrokeOnPad(host, 70);
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    flush();
    expect(calls).toHaveLength(2);

    // Resolve the second job first; it must wait for the first job.
    calls[1].resolve({
      lines: [{ strokes: [], choice: { content: "second", kind: "zh", confidence: 0.9 } }],
      durationMs: 5,
    });
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(untrack(lines)).toHaveLength(0);

    // Resolving the first job commits both in submission order.
    calls[0].resolve({
      lines: [{ strokes: [], choice: { content: "first", kind: "zh", confidence: 0.9 } }],
      durationMs: 5,
    });
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual(["first", "second"]);

    // Submit two more jobs; if the earlier one rejects after the later one resolves, the later job flushes.
    drawStrokeOnPad(host, 30);
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    flush();
    drawStrokeOnPad(host, 70);
    host.querySelector<HTMLButtonElement>("[data-handwriting-commit-newline]")!.click();
    flush();
    expect(calls).toHaveLength(4);

    calls[3].resolve({
      lines: [{ strokes: [], choice: { content: "fourth", kind: "zh", confidence: 0.9 } }],
      durationMs: 5,
    });
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual(["first", "second"]);

    calls[2].reject(new Error("third failed"));
    await Promise.resolve();
    await Promise.resolve();
    flush();
    expect(untrack(lines).map((l) => l.content)).toEqual(["first", "second", "fourth"]);
    expect(
      host.querySelector('[data-handwriting-pending-job][data-job-status="error"]'),
    ).not.toBeNull();
  });
});
