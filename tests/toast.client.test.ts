import { flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { createToaster, createToastFeedback } from "../src/components/Toast/Toast";

describe("createToastFeedback", () => {
  it("supports undo lifecycle, invalidation, and account epoch resets", () => {
    const toaster = createToaster({ duration: 3000 });
    const feedback = createToastFeedback({ toaster, undoLabel: "Undo" });
    const undoFn = vi.fn();

    expect(feedback.hasPendingUndo()).toBe(false);
    const id = feedback.notifyUndo("Deleted item", undoFn, 4000);
    flush();
    expect(typeof id).toBe("string");
    expect(feedback.hasPendingUndo()).toBe(true);

    expect(feedback.triggerLastUndo()).toBe(true);
    flush();
    expect(undoFn).toHaveBeenCalledTimes(1);
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(feedback.triggerLastUndo()).toBe(false);

    const staleUndo = vi.fn();
    feedback.notifyUndo("Second delete", staleUndo, 4000);
    flush();
    feedback.invalidateAllUndoToasts();
    flush();
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(feedback.triggerLastUndo()).toBe(false);
    expect(staleUndo).not.toHaveBeenCalled();

    const accountUndo = vi.fn();
    feedback.notifyUndo("Before switch", accountUndo, 4000);
    flush();
    feedback.resetAccountNotices();
    flush();
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(accountUndo).not.toHaveBeenCalled();
  });
});
