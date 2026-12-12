import { describe, expect, it } from "vitest";
import {
  buildStudiaScopeAttrs,
  resolveAccent,
  resolveMaterial,
  resolvePlatform,
  resolveTheme,
  type MaterialCapabilities,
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
  it("preserves expressive, classic, glass, and solid when capabilities are supported", () => {
    expect(resolveMaterial("expressive", FULL_CAPABILITIES)).toBe("expressive");
    expect(resolveMaterial("classic", FULL_CAPABILITIES)).toBe("classic");
    expect(resolveMaterial("glass", FULL_CAPABILITIES)).toBe("glass");
    expect(resolveMaterial("solid", FULL_CAPABILITIES)).toBe("solid");
  });

  it("degrades expressive down to calm glass on reducedMotion, moreContrast, or optics off while preserving classic", () => {
    expect(resolveMaterial("expressive", { ...FULL_CAPABILITIES, reducedMotion: true })).toBe(
      "glass",
    );
    expect(resolveMaterial("expressive", { ...FULL_CAPABILITIES, moreContrast: true })).toBe(
      "glass",
    );
    expect(resolveMaterial("expressive", { ...FULL_CAPABILITIES, opticsEnabled: false })).toBe(
      "glass",
    );
    expect(resolveMaterial("classic", { ...FULL_CAPABILITIES, opticsEnabled: false })).toBe(
      "classic",
    );
  });

  it("degrades expressive, glass, and classic down to solid on reducedTransparency or no backdrop-filter", () => {
    expect(resolveMaterial("expressive", { ...FULL_CAPABILITIES, reducedTransparency: true })).toBe(
      "solid",
    );
    expect(resolveMaterial("glass", { ...FULL_CAPABILITIES, reducedTransparency: true })).toBe(
      "solid",
    );
    expect(resolveMaterial("classic", { ...FULL_CAPABILITIES, reducedTransparency: true })).toBe(
      "solid",
    );
    expect(resolveMaterial("expressive", { ...FULL_CAPABILITIES, backdropFilter: false })).toBe(
      "solid",
    );
    expect(resolveMaterial("glass", { ...FULL_CAPABILITIES, backdropFilter: false })).toBe("solid");
    expect(resolveMaterial("classic", { ...FULL_CAPABILITIES, backdropFilter: false })).toBe(
      "solid",
    );
  });

  it("honors explicit solid regardless of capabilities", () => {
    expect(resolveMaterial("solid", FULL_CAPABILITIES)).toBe("solid");
  });
});

describe("resolveAccent", () => {
  it("defaults to Apple system blue and honors explicit presets", () => {
    expect(resolveAccent(undefined)).toBe("blue");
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
        material: "expressive",
        accent: "amber",
        optics: true,
      }),
    ).toEqual({
      "data-studia-root": "",
      "data-transparent": "true",
      "data-platform": "mobile",
      "data-theme": "dark",
      "data-material": "expressive",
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
