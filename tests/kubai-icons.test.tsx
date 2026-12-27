import { renderToString } from "@solidjs/web";
import { describe, expect, it } from "vitest";
import {
  EFFECTS,
  KubaiIcon,
  createKubaiIcon,
  duo,
  duoMarkup,
  icon,
  impulse,
  line,
  lineStill,
  parseSvgFragment,
  scalePath,
  settle,
  toSvg,
  type KubaiLineDef,
} from "../src/icons/kubai/index";

const BELL_DEF: KubaiLineDef = {
  fx: [
    { t: "wiggle", on: ["body", "rim"], o: [12, 2], deg: 8 },
    { t: "wiggle", on: ["clapper"], o: [12, 2], deg: 11, delay: 50 },
  ],
  w: {
    "1.5": {
      o: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          tint: true,
          d: "M4.75 10C4.75 6 8 2.75 12 2.75C16 2.75 19.25 6 19.25 10V16H4.75Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M2.75 16H21.25" },
        {
          key: "clapper",
          part: "#2",
          k: "solid",
          lit: true,
          d: "M10 19.5A2 2 0 0 0 14 19.5Z",
        },
      ],
      f: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          d: "M4.75 10C4.75 6 8 2.75 12 2.75C16 2.75 19.25 6 19.25 10V16H4.75Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M2.75 16H21.25" },
        { key: "clapper", part: "#2", k: "solid", d: "M10 19.5A2 2 0 0 0 14 19.5Z" },
      ],
    },
    "2": {
      o: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          tint: true,
          d: "M5 10C5 6.134 8.134 3 12 3C15.866 3 19 6.134 19 10V16H5Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M3 16H21" },
        { key: "clapper", part: "#2", k: "solid", lit: true, d: "M10 19.5A2 2 0 0 0 14 19.5Z" },
      ],
      f: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          d: "M5 10C5 6.134 8.134 3 12 3C15.866 3 19 6.134 19 10V16H5Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M3 16H21" },
        { key: "clapper", part: "#2", k: "solid", d: "M10 19.5A2 2 0 0 0 14 19.5Z" },
      ],
    },
    "2.5": {
      o: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          tint: true,
          d: "M5.25 10C5.25 6.27 8.27 3.25 12 3.25C15.73 3.25 18.75 6.27 18.75 10V16H5.25Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M3.25 16H20.75" },
        { key: "clapper", part: "#2", k: "solid", lit: true, d: "M10 19.5A2 2 0 0 0 14 19.5Z" },
      ],
      f: [
        {
          key: "body",
          part: "#0",
          k: "shell",
          d: "M5.25 10C5.25 6.27 8.27 3.25 12 3.25C15.73 3.25 18.75 6.27 18.75 10V16H5.25Z",
        },
        { key: "rim", part: "#1", k: "line", d: "M3.25 16H20.75" },
        { key: "clapper", part: "#2", k: "solid", d: "M10 19.5A2 2 0 0 0 14 19.5Z" },
      ],
    },
  },
};

const MASKED_DEF: KubaiLineDef = {
  w: {
    "2": {
      o: [
        { key: "frame", part: "#0", k: "shell", tint: true, d: "M4 4H20V20H4Z" },
        { key: "badge", part: "#1", k: "solid", gap: true, d: "M14 14H21V21H14Z" },
      ],
      f: [
        { key: "frame", part: "#0", k: "shell", d: "M4 4H20V20H4Z" },
        { key: "badge", part: "#1", k: "solid", gap: true, d: "M14 14H21V21H14Z" },
      ],
    },
  },
};

const bellData = line("bell", BELL_DEF);
const maskedData = line("masked", MASKED_DEF);
const Bell = createKubaiIcon("Bell", bellData);

describe("studia-ui/icons/kubai (SSR & core)", () => {
  it("renders inline line icons across all 4 variants and strokes with Studia surface token", () => {
    const variants = ["outline", "line-duo", "fill", "solid-tint"] as const;
    const strokes = [1.5, 2, 2.5] as const;

    for (const variant of variants) {
      const html = renderToString(() => <Bell variant={variant} strokeWidth={2} />);
      expect(html).toContain('data-kubai-icon="bell"');
      expect(html).toContain('viewBox="0 0 24 24"');
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("__K__");
      if (variant === "line-duo" || variant === "solid-tint") {
        expect(html).toContain("var(--st-surface, Canvas)");
      }
    }

    for (const strokeWidth of strokes) {
      const html = renderToString(() => <Bell variant="outline" strokeWidth={strokeWidth} />);
      expect(html).toContain(`stroke-width="${strokeWidth}"`);
    }
  });

  it("generates collision-free mask IDs across concurrent SSR renders and accessible titles", () => {
    const html = renderToString(() => (
      <>
        <KubaiIcon icon={maskedData} variant="solid-tint" label="Masked badge" size={20} />
        <KubaiIcon icon={maskedData} variant="solid-tint" size="lg" />
        <KubaiIcon icon={bellData} variant="fill" title="Alerts" />
      </>
    ));
    const maskIds = [...html.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
    expect(maskIds.length).toBeGreaterThanOrEqual(2);
    expect(new Set(maskIds).size).toBe(maskIds.length);
    for (const id of maskIds) {
      expect(id).not.toContain(":");
      expect(html).toContain(`url(#${id})`);
    }
    expect(html).toContain('role="img"');
    expect(html).toContain("<title>Masked badge</title>");
    expect(html).toContain("<title>Alerts</title>");
    expect(html).toContain('width="20"');
    expect(html).toContain('width="24"');
  });

  it("renders duo and layered icon adapters and supports headless serializers and spring math", () => {
    const duoDef = {
      key: "square",
      layers: [
        { n: 0, d: "M2 2H14V14H2Z", tone: "b" },
        { n: 1, d: "M5 5H11V11H5Z", gap: 1 },
      ],
    };
    const duoIconData = duo("tile", duoMarkup(duoDef));
    const duoHtml = renderToString(() => <KubaiIcon icon={duoIconData} size="sm" />);
    expect(duoHtml).toContain('viewBox="0 0 16 16"');
    expect(duoHtml).toContain("var(--st-surface, Canvas)");

    const layeredIcon = icon(
      "dot",
      '<circle data-n="c" cx="15" cy="12" r="5" fill="currentColor"/>',
      (h) => ({ r: h ? 6 : 5 }),
      () => {},
    );
    expect(renderToString(() => <KubaiIcon icon={layeredIcon} variant="soft" />)).toContain(
      'data-kubai-style="layered"',
    );

    const staticSvg = lineStill(BELL_DEF, {
      s: 2,
      variant: "solid-tint",
      color: "#2563EB",
      size: 32,
      id: "bell-static",
    });
    expect(staticSvg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(staticSvg).toContain('width="32"');
    expect(staticSvg).not.toContain("data-l=");

    const serialized = toSvg(bellData, { size: 28, variant: "line-duo", title: "Alerts" });
    expect(serialized).toContain('role="img"');
    expect(serialized).toContain("<title>Alerts</title>");

    const nodes = parseSvgFragment('<g data-l="a"><path d="M0 0L10 10"/></g>');
    expect(nodes).toHaveLength(1);
    expect(typeof nodes[0]).toBe("object");

    expect(scalePath("M12 4L16 12", 0.5, 1, 12, 12)).toBe("M12 4L14 12");
    expect(impulse(0)).toBe(0);
    expect(settle(0)).toBe(1);
    expect(EFFECTS.bounce.pose({ t: "bounce" }, 100, 0, 1).y).not.toBe(0);
  });
});
