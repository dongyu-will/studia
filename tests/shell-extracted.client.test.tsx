import { render } from "@solidjs/web";
import { createRoot, createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { createScopedSelection, FeedbackDialog } from "../src/components/Shell";
import { createAutoBatch } from "../src/components/VirtualList";
import { StudiaProvider } from "../src/provider";

describe("scoped selection and auto-batch controllers", () => {
  it("tracks scoped multi-selection and tri-state header status", () => {
    let dispose!: () => void;
    const sel = createRoot((d) => {
      dispose = d;
      return createScopedSelection(() => ["a", "b", "c"]);
    });
    try {
      expect(sel.headerChecked()).toBe(false);
      sel.toggle("a");
      flush();
      expect(sel.count()).toBe(1);
      expect(sel.headerChecked()).toBe("indeterminate");
      sel.toggleAll(true);
      flush();
      expect(sel.allSelected()).toBe(true);
      expect(sel.headerChecked()).toBe(true);
      sel.clear();
      flush();
      expect(sel.count()).toBe(0);
    } finally {
      dispose();
    }
  });

  it("tracks incremental auto-batch counts", () => {
    let dispose!: () => void;
    const batch = createRoot((d) => {
      dispose = d;
      return createAutoBatch(() => 5, { initial: 2, step: 2 });
    });
    try {
      expect(batch.visibleCount()).toBe(2);
      expect(batch.hasMore()).toBe(true);
      batch.loadMore();
      flush();
      expect(batch.visibleCount()).toBe(4);
      batch.loadMore();
      flush();
      expect(batch.visibleCount()).toBe(5);
      expect(batch.hasMore()).toBe(false);
      batch.reset();
      flush();
      expect(batch.visibleCount()).toBe(2);
    } finally {
      dispose();
    }
  });

  it("renders FeedbackDialog renderComposer reactively in desktop and mobile modes without warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const [mobile, setMobile] = createSignal(false);
    const [composer, setComposer] = createSignal<(() => unknown) | undefined>(() => () => (
      <div data-testid="custom-composer">Composer A</div>
    ));

    const host = document.createElement("div");
    document.body.appendChild(host);
    const dispose = render(
      () => (
        <StudiaProvider platform={mobile() ? "mobile" : "desktop"}>
          <FeedbackDialog
            open
            mobile={mobile()}
            onOpenChange={() => {}}
            title="Feedback"
            renderComposer={composer() as (() => never) | undefined}
          />
        </StudiaProvider>
      ),
      host,
    );

    try {
      flush();
      expect(document.body.querySelector("[data-testid='custom-composer']")?.textContent).toBe(
        "Composer A",
      );

      setComposer(() => () => <div data-testid="custom-composer">Composer B</div>);
      flush();
      expect(document.body.querySelector("[data-testid='custom-composer']")?.textContent).toBe(
        "Composer B",
      );

      setComposer(undefined);
      flush();
      expect(document.body.querySelector("[data-testid='custom-composer']")).toBeNull();
      expect(document.body.querySelector("textarea")).not.toBeNull();

      setComposer(() => () => <div data-testid="custom-composer">Composer Mobile</div>);
      setMobile(true);
      flush();
      expect(document.body.querySelector("[data-testid='custom-composer']")?.textContent).toBe(
        "Composer Mobile",
      );

      const diagLogs = [...errorSpy.mock.calls, ...warnSpy.mock.calls].map((args) =>
        args.join(" "),
      );
      expect(diagLogs).toEqual([]);
    } finally {
      dispose();
      host.remove();
      document.body.innerHTML = "";
      vi.restoreAllMocks();
    }
  });
});
