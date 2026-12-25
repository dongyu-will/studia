import {
  buildLiquidGlassMaps,
  detectSvgBackdropSupport,
  quantizeGlassDimension,
} from "./refraction";

const SVG_NS = "http://www.w3.org/2000/svg";

export interface LiquidGlassFilterParams {
  width: number;
  height: number;
  radius: number;
  bezelWidth: number;
  strength: number;
  blur: number;
  dispersion: number;
  theme: "light" | "dark";
  ior?: number;
  thickness?: number;
  saturation?: number;
  specular?: number;
}

export interface LiquidGlassFilterHandle {
  id: string;
  release: () => void;
}

interface PoolEntry {
  key: string;
  id: string;
  el: SVGFilterElement;
  refs: number;
}

const pool = new Map<string, PoolEntry>();
let filterSeq = 0;
let poolSvg: SVGSVGElement | null = null;
let poolDefs: SVGDefsElement | null = null;

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function ensurePoolDefs(): SVGDefsElement | null {
  if (typeof document === "undefined" || !document.body) return null;
  if (!poolSvg || !poolSvg.isConnected) {
    poolSvg = svgEl("svg", {
      width: 0,
      height: 0,
      "aria-hidden": "true",
      "data-st-filter-pool": "",
      class: "st-filter-pool",
      style: "position:fixed;pointer-events:none;overflow:hidden",
    });
    poolDefs = svgEl("defs", {});
    poolSvg.appendChild(poolDefs);
    document.body.appendChild(poolSvg);
  }
  return poolDefs;
}

function cleanupEmptyPool() {
  if (pool.size === 0 && poolSvg) {
    poolSvg.remove();
    poolSvg = null;
    poolDefs = null;
  }
}

function buildFilterElement(
  id: string,
  params: LiquidGlassFilterParams,
  dispUrl: string,
  specUrl: string,
  scale: number,
): SVGFilterElement {
  const d = params.dispersion;
  const filter = svgEl("filter", {
    id,
    x: 0,
    y: 0,
    width: "100%",
    height: "100%",
    "color-interpolation-filters": "sRGB",
  });

  filter.appendChild(
    svgEl("feGaussianBlur", {
      in: "SourceGraphic",
      stdDeviation: params.blur,
      result: "blurred",
    }),
  );

  filter.appendChild(
    svgEl("feImage", {
      href: dispUrl,
      x: 0,
      y: 0,
      width: "100%",
      height: "100%",
      preserveAspectRatio: "none",
      result: "dispMap",
    }),
  );

  const channels: readonly [string, number, string][] = [
    ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", 1 + d, "R"],
    ["0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", 1, "G"],
    ["0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", 1 - d, "B"],
  ];

  for (const [matrix, mult, tag] of channels) {
    filter.appendChild(
      svgEl("feDisplacementMap", {
        in: "blurred",
        in2: "dispMap",
        scale: (scale * mult).toFixed(3),
        xChannelSelector: "R",
        yChannelSelector: "G",
        result: `disp${tag}`,
      }),
    );
    filter.appendChild(
      svgEl("feColorMatrix", {
        in: `disp${tag}`,
        type: "matrix",
        values: matrix,
        result: `chan${tag}`,
      }),
    );
  }

  filter.appendChild(
    svgEl("feBlend", {
      in: "chanR",
      in2: "chanG",
      mode: "screen",
      result: "chanRG",
    }),
  );
  filter.appendChild(
    svgEl("feBlend", {
      in: "chanRG",
      in2: "chanB",
      mode: "screen",
      result: "dispersed",
    }),
  );

  filter.appendChild(
    svgEl("feColorMatrix", {
      in: "dispersed",
      type: "saturate",
      values: params.saturation ?? 1.38,
      result: "sat",
    }),
  );

  filter.appendChild(
    svgEl("feImage", {
      href: specUrl,
      x: 0,
      y: 0,
      width: "100%",
      height: "100%",
      preserveAspectRatio: "none",
      result: "specMap",
    }),
  );

  filter.appendChild(
    svgEl("feComposite", {
      in: "specMap",
      in2: "sat",
      operator: "over",
    }),
  );

  return filter;
}

/**
 * Acquires (or deduplicates and shares) a pooled SVG `<filter>` in the singleton DOM pool.
 * Calling `release()` decrements the ref count and prunes unused filters automatically.
 */
export function acquireLiquidGlassFilter(
  params: LiquidGlassFilterParams,
): LiquidGlassFilterHandle | null {
  if (typeof document === "undefined" || !detectSvgBackdropSupport()) {
    return null;
  }

  const w = quantizeGlassDimension(params.width);
  const h = quantizeGlassDimension(params.height);
  const r = Math.max(0, Math.round(params.radius));
  const bezel = Math.max(2, Math.round(params.bezelWidth));
  const key = [
    w,
    h,
    r,
    bezel,
    params.strength.toFixed(2),
    params.blur.toFixed(2),
    params.dispersion.toFixed(3),
    params.theme,
    params.ior ?? 1.5,
    params.thickness ?? 14,
    params.saturation ?? 1.38,
    params.specular,
  ].join(":");

  let entry = pool.get(key);
  if (!entry) {
    const maps = buildLiquidGlassMaps({
      width: w,
      height: h,
      radius: r,
      bezelWidth: bezel,
      strength: params.strength,
      theme: params.theme,
      ior: params.ior,
      thickness: params.thickness,
      specular: params.specular,
    });
    if (!maps) return null;

    const defs = ensurePoolDefs();
    if (!defs) return null;

    const id = `st-pool-${++filterSeq}`;
    const el = buildFilterElement(id, params, maps.dispUrl, maps.specUrl, maps.scale);
    defs.appendChild(el);
    entry = { key, id, el, refs: 0 };
    pool.set(key, entry);
  }

  entry.refs += 1;
  let released = false;

  return {
    id: entry.id,
    release: () => {
      if (released) return;
      released = true;
      const current = pool.get(key);
      if (!current) return;
      current.refs -= 1;
      if (current.refs <= 0) {
        current.el.remove();
        pool.delete(key);
        cleanupEmptyPool();
      }
    },
  };
}

export function getActiveFilterPoolStats(): { filterCount: number; totalRefs: number } {
  let totalRefs = 0;
  for (const entry of pool.values()) {
    totalRefs += entry.refs;
  }
  return { filterCount: pool.size, totalRefs };
}
