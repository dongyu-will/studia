import { createRoot, flush } from "solid-js";
import { describe, expect, it } from "vitest";
import { createScopedSelection } from "../src/components/Shell";
import { createAutoBatch } from "../src/components/VirtualList";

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
});
