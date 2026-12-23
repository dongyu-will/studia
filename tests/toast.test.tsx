import { renderToString } from "@solidjs/web";
import { describe, expect, it, vi } from "vitest";
import { AppToastHost, createToaster, createToastFeedback } from "../src/components/Toast/Toast";
import { resolveToastPlacement } from "../src/components/Toast/placement";
import { StudiaProvider } from "../src/provider";

describe("resolveToastPlacement", () => {
  it("uses bottom-end on desktop and top-center on mobile by default", () => {
    expect(resolveToastPlacement("desktop")).toEqual({ side: "bottom", align: "end" });
    expect(resolveToastPlacement("mobile")).toEqual({ side: "top", align: "center" });
  });

  it("preserves explicit side and align overrides", () => {
    expect(resolveToastPlacement("mobile", "bottom", "start")).toEqual({
      side: "bottom",
      align: "start",
    });
    expect(resolveToastPlacement("desktop", "top")).toEqual({
      side: "top",
      align: "end",
    });
    expect(resolveToastPlacement("desktop", undefined, "center")).toEqual({
      side: "bottom",
      align: "center",
    });
  });
});

describe("createToastFeedback & AppToastHost", () => {
  it("supports undo lifecycle, invalidation, and account epoch resets", () => {
    const toaster = createToaster({ duration: 3000 });
    const feedback = createToastFeedback({ toaster, undoLabel: "Undo" });
    const undoFn = vi.fn();

    expect(feedback.hasPendingUndo()).toBe(false);
    const id = feedback.notifyUndo("Deleted item", undoFn, 4000);
    expect(typeof id).toBe("string");
    expect(feedback.hasPendingUndo()).toBe(true);

    expect(feedback.triggerLastUndo()).toBe(true);
    expect(undoFn).toHaveBeenCalledTimes(1);
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(feedback.triggerLastUndo()).toBe(false);

    const staleUndo = vi.fn();
    feedback.notifyUndo("Second delete", staleUndo, 4000);
    feedback.invalidateAllUndoToasts();
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(feedback.triggerLastUndo()).toBe(false);
    expect(staleUndo).not.toHaveBeenCalled();

    const accountUndo = vi.fn();
    feedback.notifyUndo("Before switch", accountUndo, 4000);
    feedback.resetAccountNotices();
    expect(feedback.hasPendingUndo()).toBe(false);
    expect(accountUndo).not.toHaveBeenCalled();
  });

  it("renders AppToastHost on desktop and mobile", () => {
    const toaster = createToaster({ duration: 3000 });
    const desktopHtml = renderToString(() => (
      <StudiaProvider platform="desktop">
        <AppToastHost toaster={toaster} ariaLabel="Notifications" />
      </StudiaProvider>
    ));
    const mobileHtml = renderToString(() => (
      <StudiaProvider platform="mobile">
        <AppToastHost toaster={toaster} ariaLabel="Notifications" />
      </StudiaProvider>
    ));
    expect(desktopHtml).toContain("st-toast-region-floating");
    expect(mobileHtml).toContain("st-toast-region-mobile");
  });
});
