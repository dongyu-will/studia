import { describe, expect, expectTypeOf, it } from "vitest";
import {
  ACCENT_MODES,
  buildStudiaScopeAttrs,
  resolveAccent,
  resolveMaterial,
  resolvePlatform,
  resolveTheme,
  type MaterialCapabilities,
  type MaterialMode,
} from "../src/provider/platform";

describe("resolvePlatform", () => {
  it("honors explicit overrides regardless of viewport metrics", () => {
    expect(resolvePlatform("desktop", { width: 375, coarsePointer: true })).toBe("desktop");
    expect(resolvePlatform("mobile", { width: 1440, coarsePointer: false })).toBe("mobile");
  });

  it("uses fallback when metrics are unavailable (SSR)", () => {
    expect(resolvePlatform("auto", undefined)).toBe("desktop");
    expect(resolvePlatform("auto", undefined, "mobile")).toBe("mobile");
  });

  it("resolves widths below 768px as mobile regardless of pointer type", () => {
    expect(resolvePlatform("auto", { width: 390, coarsePointer: true })).toBe("mobile");
    expect(resolvePlatform("auto", { width: 767, coarsePointer: false })).toBe("mobile");
  });

  it("resolves tablet widths (768-1023px) by pointer capability", () => {
    expect(resolvePlatform("auto", { width: 768, coarsePointer: true })).toBe("mobile");
    expect(resolvePlatform("auto", { width: 1023, coarsePointer: true })).toBe("mobile");
    expect(resolvePlatform("auto", { width: 768, coarsePointer: false })).toBe("desktop");
    expect(resolvePlatform("auto", { width: 1023, coarsePointer: false })).toBe("desktop");
  });

  it("resolves 1024px and wider as desktop even on touch laptops", () => {
    expect(resolvePlatform("auto", { width: 1024, coarsePointer: true })).toBe("desktop");
    expect(resolvePlatform("auto", { width: 1440, coarsePointer: false })).toBe("desktop");
  });
});

describe("resolveTheme", () => {
  it("resolves system preference and explicit overrides", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});

const FULL_CAPABILITIES: MaterialCapabilities = {
  backdropFilter: true,
  reducedTransparency: false,
  reducedMotion: false,
  moreContrast: false,
  opticsEnabled: true,
};

describe("resolveMaterial", () => {
  it("offers only solid and glass on both platforms", () => {
    expectTypeOf<MaterialMode>().toEqualTypeOf<"solid" | "glass">();
    expect(resolveMaterial("solid", FULL_CAPABILITIES)).toBe("solid");
    expect(resolveMaterial("glass", FULL_CAPABILITIES)).toBe("glass");
  });

  it("keeps CSS glass when optical enhancement is unavailable", () => {
    expect(
      resolveMaterial("glass", {
        ...FULL_CAPABILITIES,
        opticsEnabled: false,
        reducedMotion: true,
      }),
    ).toBe("glass");
  });

  it("falls back to solid when transparency, contrast preference, or background blur disallows glass", () => {
    expect(resolveMaterial("glass", { ...FULL_CAPABILITIES, reducedTransparency: true })).toBe(
      "solid",
    );
    expect(resolveMaterial("glass", { ...FULL_CAPABILITIES, moreContrast: true })).toBe("solid");
    expect(resolveMaterial("glass", { ...FULL_CAPABILITIES, backdropFilter: false })).toBe("solid");
  });
});

describe("resolveAccent", () => {
  it("defaults to blue and honors explicit presets", () => {
    expect(ACCENT_MODES).toContain("teal");
    expect(resolveAccent(undefined)).toBe("blue");
    expect(resolveAccent("teal")).toBe("teal");
    expect(resolveAccent("amber")).toBe("amber");
    expect(resolveAccent("graphite")).toBe("graphite");
  });
});

describe("buildStudiaScopeAttrs", () => {
  it("always includes data-studia-root and data-transparent for portaled overlays", () => {
    expect(
      buildStudiaScopeAttrs({
        platform: "mobile",
        theme: "dark",
        material: "glass",
        accent: "amber",
        optics: true,
      }),
    ).toEqual({
      "data-studia-root": "",
      "data-transparent": "true",
      "data-platform": "mobile",
      "data-theme": "dark",
      "data-material": "glass",
      "data-accent": "amber",
      "data-optics": "on",
    });

    expect(
      buildStudiaScopeAttrs({
        platform: "desktop",
        theme: "light",
        material: "solid",
        accent: "blue",
        optics: false,
      }),
    ).toEqual({
      "data-studia-root": "",
      "data-transparent": "true",
      "data-platform": "desktop",
      "data-theme": "light",
      "data-material": "solid",
      "data-accent": "blue",
      "data-optics": "off",
    });
  });
});
