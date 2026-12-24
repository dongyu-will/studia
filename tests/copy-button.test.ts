import { createRoot, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { copyTextToClipboard, resolveCopyText } from "../src/components/CopyButton/clipboard";
import {
  createCopyFlag,
  createCopyKey,
  createTransientTimer,
} from "../src/components/CopyButton/copyState";

describe("CopyButton clipboard helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resolves static strings and lazy getter functions", () => {
    expect(resolveCopyText("∫ x dx")).toBe("∫ x dx");
    expect(resolveCopyText(() => "e^x + C")).toBe("e^x + C");
  });

  it("uses navigator.clipboard.writeText when available", async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    const ok = await copyTextToClipboard("copied-value");
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith("copied-value");
  });

  it("returns false cleanly when neither clipboard API nor DOM is available", async () => {
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("document", undefined);

    const ok = await copyTextToClipboard("fallback-value");
    expect(ok).toBe(false);
  });

  it("returns false when clipboard.writeText rejects without a DOM fallback", async () => {
    const writeText = vi.fn(async () => {
      throw new Error("Permission denied");
    });
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    vi.stubGlobal("document", undefined);

    const ok = await copyTextToClipboard("blocked");
    expect(ok).toBe(false);
  });
});

describe("copyState reactive helpers", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("schedules, replaces, and clears transient timers on disposal", () => {
    vi.useFakeTimers();
    const calls: string[] = [];

    createRoot((dispose) => {
      const timer = createTransientTimer();
      timer.schedule(() => calls.push("first"), 500);
      timer.schedule(() => calls.push("second"), 300);
      vi.advanceTimersByTime(350);
      expect(calls).toEqual(["second"]);

      timer.schedule(() => calls.push("cancelled"), 500);
      dispose();
      vi.advanceTimersByTime(600);
      expect(calls).toEqual(["second"]);
    });
  });

  it("manages createCopyFlag success, auto-reset, persistent mode, errors, and disposal", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const copiedEvents: string[] = [];
    const errorEvents: string[] = [];

    await createRoot(async (dispose) => {
      const flag = createCopyFlag({
        durationMs: 1000,
        onCopied: (text) => copiedEvents.push(text),
        onCopyError: (text) => errorEvents.push(text),
      });

      expect(flag.copied()).toBe(false);
      const ok = await flag.copy(() => "alpha");
      flush();
      expect(ok).toBe(true);
      expect(flag.copied()).toBe(true);
      expect(copiedEvents).toEqual(["alpha"]);

      vi.advanceTimersByTime(1000);
      flush();
      expect(flag.copied()).toBe(false);

      // Persistent mode (durationMs <= 0) requires explicit reset()
      const persistent = createCopyFlag({ durationMs: 0 });
      await persistent.copy("beta");
      flush();
      vi.advanceTimersByTime(5000);
      flush();
      expect(persistent.copied()).toBe(true);
      persistent.reset();
      flush();
      expect(persistent.copied()).toBe(false);

      // Error path notifies callback without setting copied state
      vi.stubGlobal("navigator", {});
      vi.stubGlobal("document", undefined);
      const failed = await flag.copy("gamma");
      flush();
      expect(failed).toBe(false);
      expect(flag.copied()).toBe(false);
      expect(errorEvents).toEqual(["gamma"]);

      dispose();
    });

    // Disposal while copy promise is pending skips state updates and callbacks
    let resolvePending: (() => void) | undefined;
    const pendingWrite = vi.fn(
      () =>
        new Promise<void>((res) => {
          resolvePending = res;
        }),
    );
    vi.stubGlobal("navigator", { clipboard: { writeText: pendingWrite } });
    const afterDisposeCopied: string[] = [];
    let pendingPromise: Promise<boolean> | undefined;

    createRoot((dispose) => {
      const flag = createCopyFlag({ onCopied: (text) => afterDisposeCopied.push(text) });
      pendingPromise = flag.copy("late");
      dispose();
    });

    resolvePending?.();
    expect(await pendingPromise).toBe(false);
    expect(afterDisposeCopied).toEqual([]);
  });

  it("isolates keys and guards rapid key switches in createCopyKey", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    await createRoot(async (dispose) => {
      const state = createCopyKey<"a" | "b">({ durationMs: 1000 });
      expect(await state.copy("a", "text-a")).toBe(true);
      flush();
      expect(state.copiedKey()).toBe("a");
      expect(state.isCopied("a")).toBe(true);
      expect(state.isCopied("b")).toBe(false);

      vi.advanceTimersByTime(600);
      expect(await state.copy("b", "text-b")).toBe(true);
      flush();
      expect(state.copiedKey()).toBe("b");
      expect(state.isCopied("a")).toBe(false);
      expect(state.isCopied("b")).toBe(true);

      // Original timer window elapsed; key "b" must still remain active until its own 1000ms.
      vi.advanceTimersByTime(500);
      flush();
      expect(state.copiedKey()).toBe("b");

      vi.advanceTimersByTime(500);
      flush();
      expect(state.copiedKey()).toBeNull();
      dispose();
    });
  });
});
