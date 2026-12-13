import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import * as StudiaIcons from "../src/icons/index";

const { AiIcon, CopyIcon, STUDIA_ICONS, StudiaIcon } = StudiaIcons;

describe("studia-ui/icons", () => {
  it("exports all 24 unique feature-driven icons in canonical order", () => {
    expect(STUDIA_ICONS).toHaveLength(24);
    const names = STUDIA_ICONS.map((entry) => entry.name);
    expect(new Set(names).size).toBe(24);
    for (const entry of STUDIA_ICONS) {
      expect(typeof entry.component).toBe("function");
    }
  });

  it("renders all 24 icons in hybrid, duotone, and luminous modes with clean SVG semantics", () => {
    for (const entry of STUDIA_ICONS) {
      const Icon = entry.component;
      const htmlDefault = renderToString(() => <Icon />);
      expect(htmlDefault).toContain(`data-st-icon="${entry.name}"`);
      expect(htmlDefault).toContain('data-st-mode="duotone"');
      expect(htmlDefault).toContain('data-st-active="false"');
      expect(htmlDefault).toContain('aria-hidden="true"');
      expect(htmlDefault).not.toContain("<defs");

      const htmlActive = renderToString(() => <Icon active />);
      expect(htmlActive).toContain('data-st-mode="luminous"');
      expect(htmlActive).toContain('data-st-active="true"');
      expect(htmlActive).toContain("<defs");

      const htmlDuotoneActive = renderToString(() => <Icon active variant="duotone" />);
      expect(htmlDuotoneActive).toContain('data-st-mode="duotone"');
      expect(htmlDuotoneActive).not.toContain("<defs");

      const htmlLuminous = renderToString(() => <Icon variant="luminous" />);
      expect(htmlLuminous).toContain('data-st-mode="luminous"');
      expect(htmlLuminous).toContain("<defs");
    }
  });

  it("assigns collision-free defs IDs across concurrent luminous renders and supports active copy state", () => {
    const html = renderToString(() => (
      <>
        <AiIcon variant="luminous" size={16} />
        <AiIcon variant="luminous" size={24} />
        <CopyIcon variant="luminous" active />
      </>
    ));
    const ids = [...html.matchAll(/id="(st-ic-[^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(html).toContain('data-st-icon="copy"');
    expect(html).toContain('data-st-mode="luminous"');
    expect(html).toContain('data-st-active="true"');
    expect(html).toContain("st-ic-lum-copy-check");
  });

  it("supports dynamic StudiaIcon dispatch, explicit sizes, accessible labels, and loading state", () => {
    const html = renderToString(() => (
      <>
        <StudiaIcon name="snap-scan" size={24} label="Snap scan question" />
        <AiIcon loading size="lg" />
      </>
    ));
    expect(html).toContain('data-st-icon="snap-scan"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Snap scan question"');
    expect(html).toContain("--st-icon-size:24px");
    expect(html).toContain('data-st-icon="ai"');
    expect(html).toContain('data-st-loading="true"');
  });
});
