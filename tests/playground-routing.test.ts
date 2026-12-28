import { describe, expect, it } from "vitest";
import {
  ALL_EXAMPLES,
  categoriesForSection,
  DOC_SECTIONS,
  examplesForSection,
  parseHashToSelection,
  selectionToHash,
  type CatalogSelection,
} from "../playground/src/CatalogDirectory";

describe("playground hash routing", () => {
  it("round-trips overview and docs routes", () => {
    const overview: CatalogSelection = { kind: "overview" };
    expect(selectionToHash(overview)).toBe("#/");
    expect(parseHashToSelection("")).toEqual(overview);
    expect(parseHashToSelection("#")).toEqual(overview);
    expect(parseHashToSelection("#/")).toEqual(overview);

    const docsRoot: CatalogSelection = { kind: "docs" };
    expect(selectionToHash(docsRoot)).toBe("#/docs");
    expect(parseHashToSelection("#/docs")).toEqual(docsRoot);

    for (const section of DOC_SECTIONS) {
      const docSelection: CatalogSelection = { kind: "docs", activeSectionId: section.id };
      const hash = selectionToHash(docSelection);
      expect(hash).toBe(`#/docs/${section.id}`);
      expect(parseHashToSelection(hash)).toEqual(docSelection);
    }
  });

  it("round-trips every flattened component route in order", () => {
    expect(ALL_EXAMPLES.length).toBeGreaterThan(20);
    for (const entry of ALL_EXAMPLES) {
      const selection: CatalogSelection = {
        kind: "component",
        category: entry.category,
        example: entry.example,
      };
      const hash = selectionToHash(selection);
      expect(hash).toBe(`#/components/${entry.example.id}`);
      const parsed = parseHashToSelection(hash);
      expect(parsed.kind).toBe("component");
      if (parsed.kind === "component") {
        expect(parsed.category.id).toBe(entry.category.id);
        expect(parsed.example.id).toBe(entry.example.id);
      }
    }
  });

  it("splits components into core, extensions, and icons sections with shorthand hashes", () => {
    expect(categoriesForSection("core").map((c) => c.id)).toEqual([
      "inputs",
      "navigation",
      "data",
      "overlays",
      "materials",
    ]);
    expect(categoriesForSection("extensions").map((c) => c.id)).toEqual([
      "cards",
      "layout-editors",
      "study",
      "app-shell-media",
      "chat-suite",
      "mobile-suite",
      "study-styles",
    ]);
    expect(examplesForSection("core")).toHaveLength(24);
    expect(examplesForSection("extensions")).toHaveLength(19);
    expect(examplesForSection("icons")).toHaveLength(2);

    const coreStart = parseHashToSelection("#/core");
    expect(coreStart.kind).toBe("component");
    if (coreStart.kind === "component") {
      expect(coreStart.category.group).toBe("core");
      expect(coreStart.example.id).toBe("buttons");
    }

    const extStart = parseHashToSelection("#/extensions");
    expect(extStart.kind).toBe("component");
    if (extStart.kind === "component") {
      expect(extStart.category.group).toBe("extensions");
      expect(extStart.example.id).toBe("progress-breakdown-card");
    }

    const legacyOverview = parseHashToSelection("#/components/overview-cards");
    expect(legacyOverview.kind).toBe("component");
    if (legacyOverview.kind === "component") {
      expect(legacyOverview.example.id).toBe("progress-breakdown-card");
    }

    const legacyActions = parseHashToSelection("#/components/home-action-cards");
    expect(legacyActions.kind).toBe("component");
    if (legacyActions.kind === "component") {
      expect(legacyActions.example.id).toBe("action-list-card");
    }

    const iconStart = parseHashToSelection("#/icons");
    expect(iconStart.kind).toBe("component");
    if (iconStart.kind === "component") {
      expect(iconStart.category.group).toBe("icons");
      expect(iconStart.example.id).toBe("icons-wall");
    }
  });

  it("falls back safely on unknown routes", () => {
    expect(parseHashToSelection("#/components/non-existent")).toEqual({ kind: "overview" });
    expect(parseHashToSelection("#/unknown/path")).toEqual({ kind: "overview" });
    expect(parseHashToSelection("#/docs/unknown-section")).toEqual({ kind: "docs" });
  });
});
