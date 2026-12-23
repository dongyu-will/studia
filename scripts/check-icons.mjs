import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const ICONS_DIR = join(ROOT, "src/icons");
const ICON_BASE = join(ICONS_DIR, "IconBase.tsx");
const ICONS_CSS = join(ROOT, "src/styles/icons.css");

const violations = [];

const isInt = (n) => Math.abs(n - Math.round(n)) < 1e-6;

function tokenizePath(d) {
  const tokens = [];
  const re = /([a-zA-Z])|([-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?)/g;
  let m;
  while ((m = re.exec(d)) !== null) {
    if (m[1]) tokens.push({ type: "cmd", value: m[1] });
    else tokens.push({ type: "num", value: Number(m[2]) });
  }
  return tokens;
}

const ARITY = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };

function extractPathPointsAndOrtho(d) {
  const tokens = tokenizePath(d);
  let cmd = "";
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const xs = [];
  const ys = [];
  const orthoXs = [];
  const orthoYs = [];
  const errors = [];

  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.type === "cmd") {
      cmd = tok.value;
      i += 1;
      if (cmd.toUpperCase() === "Z") {
        cx = sx;
        cy = sy;
        continue;
      }
    } else {
      if (cmd === "M") cmd = "L";
      else if (cmd === "m") cmd = "l";
    }
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;
    const count = ARITY[upper];
    if (!count) {
      errors.push(`unsupported path command "${cmd || tok.value}"`);
      break;
    }
    const nums = [];
    for (let k = 0; k < count && i < tokens.length && tokens[i].type === "num"; k += 1) {
      nums.push(tokens[i].value);
      i += 1;
    }
    if (nums.length < count) {
      errors.push(
        `incomplete arguments for command "${cmd}" (expected ${count}, got ${nums.length})`,
      );
      break;
    }

    if (upper === "M") {
      cx = rel ? cx + nums[0] : nums[0];
      cy = rel ? cy + nums[1] : nums[1];
      sx = cx;
      sy = cy;
      xs.push(cx);
      ys.push(cy);
    } else if (upper === "L" || upper === "T") {
      const nx = rel ? cx + nums[0] : nums[0];
      const ny = rel ? cy + nums[1] : nums[1];
      if (Math.abs(nx - cx) < 1e-6 && Math.abs(ny - cy) > 0.5) orthoXs.push(nx);
      if (Math.abs(ny - cy) < 1e-6 && Math.abs(nx - cx) > 0.5) orthoYs.push(ny);
      cx = nx;
      cy = ny;
      xs.push(cx);
      ys.push(cy);
    } else if (upper === "H") {
      cx = rel ? cx + nums[0] : nums[0];
      orthoYs.push(cy);
      xs.push(cx);
    } else if (upper === "V") {
      cy = rel ? cy + nums[0] : nums[0];
      orthoXs.push(cx);
      ys.push(cy);
    } else if (upper === "C") {
      cx = rel ? cx + nums[4] : nums[4];
      cy = rel ? cy + nums[5] : nums[5];
      xs.push(cx);
      ys.push(cy);
    } else if (upper === "S" || upper === "Q") {
      cx = rel ? cx + nums[2] : nums[2];
      cy = rel ? cy + nums[3] : nums[3];
      xs.push(cx);
      ys.push(cy);
    } else if (upper === "A") {
      cx = rel ? cx + nums[5] : nums[5];
      cy = rel ? cy + nums[6] : nums[6];
      xs.push(cx);
      ys.push(cy);
    }
  }

  return { xs, ys, orthoXs, orthoYs, errors };
}

function stripBalancedTag(src, openRe) {
  let out = src;
  let match;
  while ((match = openRe.exec(out)) !== null) {
    const start = match.index;
    let depth = 1;
    let pos = start + match[0].length;
    const tagRe = /<(\/?)g\b[^>]*>/g;
    tagRe.lastIndex = pos;
    let t;
    while ((t = tagRe.exec(out)) !== null) {
      if (t[1] === "/") {
        depth -= 1;
        if (depth === 0) {
          pos = t.index + t[0].length;
          break;
        }
      } else if (!t[0].endsWith("/>")) {
        depth += 1;
      }
    }
    out = out.slice(0, start) + out.slice(pos);
    openRe.lastIndex = 0;
  }
  return out;
}

function addArcExtrema(x1, y1, rxIn, ryIn, phiDeg, largeArc, sweep, x2, y2, addPt) {
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-6 || ry < 1e-6 || (Math.abs(x1 - x2) < 1e-6 && Math.abs(y1 - y2) < 1e-6)) {
    return;
  }
  const phi = (phiDeg * Math.PI) / 180;
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = cosP * dx + sinP * dy;
  const y1p = -sinP * dx + cosP * dy;

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const x1p2 = x1p * x1p;
  const y1p2 = y1p * y1p;
  const lambda = x1p2 / rx2 + y1p2 / ry2;
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }

  const rxSq = rx * rx;
  const rySq = ry * ry;
  const num = Math.max(0, rxSq * rySq - rxSq * y1p2 - rySq * x1p2);
  const den = rxSq * y1p2 + rySq * x1p2;
  const factor = den < 1e-9 ? 0 : Math.sqrt(num / den) * (largeArc === sweep ? -1 : 1);
  const cxp = (factor * rx * y1p) / ry;
  const cyp = (-factor * ry * x1p) / rx;

  const cx = cosP * cxp - sinP * cyp + (x1 + x2) / 2;
  const cy = sinP * cxp + cosP * cyp + (y1 + y2) / 2;

  const vecAngle = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const a = Math.acos(Math.max(-1, Math.min(1, dot / (len || 1))));
    return ux * vy - uy * vx < 0 ? -a : a;
  };

  const t1 = vecAngle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = vecAngle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;

  const steps = 24;
  for (let k = 1; k < steps; k += 1) {
    const t = t1 + (dt * k) / steps;
    const xr = rx * Math.cos(t);
    const yr = ry * Math.sin(t);
    addPt(cx + cosP * xr - sinP * yr, cy + sinP * xr + cosP * yr);
  }
}

function getPathVisualBbox(d) {
  const tokens = tokenizePath(d);
  let cmd = "";
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCpX = 0;
  let prevCpY = 0;
  let prevCmd = "";
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const add = (x, y) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.type === "cmd") {
      cmd = tok.value;
      i += 1;
      if (cmd.toUpperCase() === "Z") {
        cx = sx;
        cy = sy;
        prevCmd = "Z";
        continue;
      }
    } else {
      if (cmd === "M") cmd = "L";
      else if (cmd === "m") cmd = "l";
    }
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;
    const count = ARITY[upper] ?? 0;
    const nums = [];
    for (let k = 0; k < count && i < tokens.length && tokens[i].type === "num"; k += 1) {
      nums.push(tokens[i].value);
      i += 1;
    }
    if (nums.length < count) break;

    if (upper === "M" || upper === "L") {
      cx = rel ? cx + nums[0] : nums[0];
      cy = rel ? cy + nums[1] : nums[1];
      if (upper === "M") {
        sx = cx;
        sy = cy;
      }
      add(cx, cy);
    } else if (upper === "H") {
      cx = rel ? cx + nums[0] : nums[0];
      add(cx, cy);
    } else if (upper === "V") {
      cy = rel ? cy + nums[0] : nums[0];
      add(cx, cy);
    } else if (upper === "C") {
      const x0 = cx;
      const y0 = cy;
      const x1 = rel ? cx + nums[0] : nums[0];
      const y1 = rel ? cy + nums[1] : nums[1];
      const x2 = rel ? cx + nums[2] : nums[2];
      const y2 = rel ? cy + nums[3] : nums[3];
      cx = rel ? cx + nums[4] : nums[4];
      cy = rel ? cy + nums[5] : nums[5];
      for (const t of [0.25, 0.5, 0.75, 1]) {
        const mt = 1 - t;
        add(
          mt ** 3 * x0 + 3 * mt ** 2 * t * x1 + 3 * mt * t ** 2 * x2 + t ** 3 * cx,
          mt ** 3 * y0 + 3 * mt ** 2 * t * y1 + 3 * mt * t ** 2 * y2 + t ** 3 * cy,
        );
      }
      prevCpX = x2;
      prevCpY = y2;
    } else if (upper === "S" || upper === "Q") {
      const x0 = cx;
      const y0 = cy;
      const cpX =
        upper === "S"
          ? prevCmd === "C" || prevCmd === "S"
            ? 2 * x0 - prevCpX
            : x0
          : rel
            ? cx + nums[0]
            : nums[0];
      const cpY =
        upper === "S"
          ? prevCmd === "C" || prevCmd === "S"
            ? 2 * y0 - prevCpY
            : y0
          : rel
            ? cy + nums[1]
            : nums[1];
      const x2 = rel ? cx + nums[2] : nums[2];
      const y2 = rel ? cy + nums[3] : nums[3];
      cx = x2;
      cy = y2;
      if (upper === "Q") {
        for (const t of [0.25, 0.5, 0.75, 1]) {
          const mt = 1 - t;
          add(
            mt ** 2 * x0 + 2 * mt * t * cpX + t ** 2 * cx,
            mt ** 2 * y0 + 2 * mt * t * cpY + t ** 2 * cy,
          );
        }
      } else {
        const x2c = rel ? x0 + nums[0] : nums[0];
        const y2c = rel ? y0 + nums[1] : nums[1];
        for (const t of [0.25, 0.5, 0.75, 1]) {
          const mt = 1 - t;
          add(
            mt ** 3 * x0 + 3 * mt ** 2 * t * cpX + 3 * mt * t ** 2 * x2c + t ** 3 * cx,
            mt ** 3 * y0 + 3 * mt ** 2 * t * cpY + 3 * mt * t ** 2 * y2c + t ** 3 * cy,
          );
        }
        prevCpX = x2c;
        prevCpY = y2c;
      }
    } else if (upper === "T") {
      cx = rel ? cx + nums[0] : nums[0];
      cy = rel ? cy + nums[1] : nums[1];
      add(cx, cy);
    } else if (upper === "A") {
      const x0 = cx;
      const y0 = cy;
      cx = rel ? cx + nums[5] : nums[5];
      cy = rel ? cy + nums[6] : nums[6];
      addArcExtrema(x0, y0, nums[0], nums[1], nums[2], nums[3], nums[4], cx, cy, add);
      add(cx, cy);
    }
    prevCmd = upper;
  }

  return { minX, minY, maxX, maxY };
}

function getIconVisualBbox(fnBody, isLuminous) {
  const pathVars = new Map();
  for (const m of fnBody.matchAll(/const\s+(\w+D)\s*=\s*\n?\s*"(M[^"]+)"/g)) {
    pathVars.set(m[1], m[2]);
  }

  let visible = fnBody.replace(/<defs>[\s\S]*?<\/defs>/g, "");
  visible = stripBalancedTag(visible, /<g\s+clip-path=[^>]*>/g);
  visible = stripBalancedTag(visible, /<g\s+class="st-ic-(?:lum-)?star-rays"[^>]*>/g);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const expand = (x0, y0, x1, y1, pad) => {
    if (x0 - pad < minX) minX = x0 - pad;
    if (y0 - pad < minY) minY = y0 - pad;
    if (x1 + pad > maxX) maxX = x1 + pad;
    if (y1 + pad > maxY) maxY = y1 + pad;
  };

  const STROKED_CLASSES =
    /\bst-ic-(?:body|tint|detail|cut-stroke|stroke|stroke-muted|ai-lobe|book-r|bank-top|bank-mid|settings-hole|search-lens|search-handle|scratch-rim|scratch-curve|scan-frame|scan-line|mic-stand|calc-limits|calc-int|prob-axis|prob-curve|la-brackets|history-arc|history-hands|target-ring)\b/;
  const UNSTROKED_OVERRIDES = /\bst-ic-home-door\b/;

  for (const m of visible.matchAll(/<(rect|circle|line|path)\b([^<>]*?)>/g)) {
    const tag = m[1];
    const attrs = m[2];
    if (attrs.includes("st-ic-copy-check") || attrs.includes("st-ic-lum-copy-check")) continue;

    let stroked = false;
    if (isLuminous) {
      stroked = /\bstroke=/.test(attrs) && !/\bstroke="none"/.test(attrs);
    } else {
      const cls = /\bclass="([^"]+)"/.exec(attrs)?.[1] ?? "";
      const hasStrokedClass = STROKED_CLASSES.test(cls) && !UNSTROKED_OVERRIDES.test(cls);
      const hasExplicitStroke =
        /\bstroke-width=/.test(attrs) ||
        (/\bstroke=/.test(attrs) && !/\bstroke="none"/.test(attrs));
      stroked = hasStrokedClass || hasExplicitStroke;
    }
    const pad = stroked ? 1 : 0;

    if (tag === "rect") {
      const x = Number(/\bx="([^"]+)"/.exec(attrs)?.[1]);
      const y = Number(/\by="([^"]+)"/.exec(attrs)?.[1]);
      const w = Number(/\bwidth="([^"]+)"/.exec(attrs)?.[1]);
      const h = Number(/\bheight="([^"]+)"/.exec(attrs)?.[1]);
      if (!Number.isFinite(x)) continue;
      const rot = /\btransform="rotate\(([^)]+)\)"/.exec(attrs)?.[1];
      if (rot) {
        const [deg, rcx = 0, rcy = 0] = rot
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        const rad = (deg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const corners = [
          [x - pad, y - pad],
          [x + w + pad, y - pad],
          [x + w + pad, y + h + pad],
          [x - pad, y + h + pad],
        ];
        for (const [px, py] of corners) {
          const rx = rcx + (px - rcx) * cos - (py - rcy) * sin;
          const ry = rcy + (px - rcx) * sin + (py - rcy) * cos;
          expand(rx, ry, rx, ry, 0);
        }
      } else {
        expand(x, y, x + w, y + h, pad);
      }
    } else if (tag === "circle") {
      const cx = Number(/\bcx="([^"]+)"/.exec(attrs)?.[1]);
      const cy = Number(/\bcy="([^"]+)"/.exec(attrs)?.[1]);
      const r = Number(/\br="([^"]+)"/.exec(attrs)?.[1]);
      if (Number.isFinite(cx)) expand(cx - r, cy - r, cx + r, cy + r, pad);
    } else if (tag === "line") {
      const x1 = Number(/\bx1="([^"]+)"/.exec(attrs)?.[1]);
      const y1 = Number(/\by1="([^"]+)"/.exec(attrs)?.[1]);
      const x2 = Number(/\bx2="([^"]+)"/.exec(attrs)?.[1]);
      const y2 = Number(/\by2="([^"]+)"/.exec(attrs)?.[1]);
      if (Number.isFinite(x1)) {
        expand(Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2), pad);
      }
    } else if (tag === "path") {
      const inlineD = /\bd="([^"]+)"/.exec(attrs)?.[1];
      const varName = /\bd=\{(\w+D)\}/.exec(attrs)?.[1];
      const d = inlineD ?? (varName ? pathVars.get(varName) : undefined);
      if (!d) continue;
      const b = getPathVisualBbox(d);
      if (Number.isFinite(b.minX)) expand(b.minX, b.minY, b.maxX, b.maxY, pad);
    }
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    w: maxX - minX,
    h: maxY - minY,
  };
}

function extractExportedIconFunctions(filePath) {
  const src = readFileSync(filePath, "utf8");
  const out = [];
  const matches = [...src.matchAll(/export function (\w+)\([^)]*\)\s*\{/g)];
  for (let i = 0; i < matches.length; i += 1) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : src.length;
    out.push({ name: matches[i][1], body: src.slice(start, end) });
  }
  return out;
}

// 1. Check IconBase 24x24 viewBox
const iconBaseSrc = readFileSync(ICON_BASE, "utf8");
if (!iconBaseSrc.includes('viewBox="0 0 24 24"')) {
  violations.push('src/icons/IconBase.tsx: expected integer canvas viewBox="0 0 24 24"');
}

// 2. Check CSS crispness invariants across icons.css and any imported icon sub-sheets
function collectIconCssFiles(entryPath, seen = new Set()) {
  if (seen.has(entryPath)) return [];
  seen.add(entryPath);
  const src = readFileSync(entryPath, "utf8");
  const out = [{ path: entryPath, src }];
  const baseDir = join(entryPath, "..");
  for (const m of src.matchAll(/@import\s+"\.\/([^"]+\.css)"\s*;/g)) {
    out.push(...collectIconCssFiles(join(baseDir, m[1]), seen));
  }
  return out;
}

const iconCssFiles = collectIconCssFiles(ICONS_CSS);
const iconsCss = iconCssFiles.map((f) => f.src).join("\n");
for (const selector of [
  ".st-ic-body",
  ".st-ic-tint",
  ".st-ic-detail",
  ".st-ic-cut-stroke",
  ".st-ic-stroke",
  ".st-ic-stroke-muted",
]) {
  const re = new RegExp(`\\.st-icon\\s+${selector.replace(".", "\\.")}\\s*\\{([^}]+)\\}`);
  const match = re.exec(iconsCss);
  if (!match || !/stroke-width:\s*2\s*;/.test(match[1])) {
    violations.push(`src/styles/icons.css: ${selector} must declare even stroke-width: 2;`);
  }
}
for (const { path: cssPath, src: cssSrc } of iconCssFiles) {
  const relCss = relative(ROOT, cssPath).replaceAll("\\", "/");
  if (/\.st-ic-lum-root\s*\{[^}]*transform:\s*scale\(/s.test(cssSrc)) {
    violations.push(`${relCss}: avoid fractional transform: scale(...) on .st-ic-lum-root`);
  }
  for (const swMatch of cssSrc.matchAll(/(?:^|[\s{;])stroke-width:\s*([^;}\n]+?)\s*;/g)) {
    if (swMatch[1] !== "2") {
      const lineNo = cssSrc.slice(0, swMatch.index).split("\n").length;
      violations.push(`${relCss}:${lineNo}: expected uniform stroke-width: 2, got "${swMatch[1]}"`);
    }
  }
  for (const soMatch of cssSrc.matchAll(/(?:^|[\s{;])stroke-opacity:\s*([^;}\n]+?)\s*;/g)) {
    if (soMatch[1] !== "0" && soMatch[1] !== "1") {
      const lineNo = cssSrc.slice(0, soMatch.index).split("\n").length;
      violations.push(
        `${relCss}:${lineNo}: use solid color-mix instead of stroke-opacity: ${soMatch[1]}`,
      );
    }
  }
  for (const bareVarMatch of cssSrc.matchAll(/var\(\s*(--st-[a-z0-9-]+)\s*\)/g)) {
    const lineNo = cssSrc.slice(0, bareVarMatch.index).split("\n").length;
    violations.push(
      `${relCss}:${lineNo}: standalone icons.css must provide a fallback for var(${bareVarMatch[1]}, ...)`,
    );
  }
}

// 3. Audit all icon modules
const iconFiles = readdirSync(ICONS_DIR)
  .filter(
    (f) =>
      f.endsWith(".tsx") &&
      f !== "IconBase.tsx" &&
      f !== "registry.tsx" &&
      !f.endsWith(".test.tsx"),
  )
  .sort();

for (const file of iconFiles) {
  const full = join(ICONS_DIR, file);
  const rel = relative(ROOT, full);
  const src = readFileSync(full, "utf8");
  const isLuminous = file.startsWith("luminous");

  if (!isLuminous && src.includes("<defs")) {
    violations.push(`${rel}: duotone icon must not emit <defs>`);
  }
  if (isLuminous) {
    if (src.includes("<radialGradient")) {
      violations.push(`${rel}: avoid milky <radialGradient> fills; use crisp linear gradients`);
    }
    const fnCount = [...src.matchAll(/export function \w+Luminous\(/g)].length;
    const uidCount = [...src.matchAll(/nextIconUid\(\)/g)].length;
    if (fnCount === 0 || uidCount < fnCount) {
      violations.push(`${rel}: every *Luminous component must call nextIconUid()`);
    }
  }

  // Strip clipPath blocks and linearGradient elements for geometric checks
  for (const trMatch of src.matchAll(/\btransform="translate\(([^)]+)\)"/g)) {
    const coords = trMatch[1]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    if (coords.some((n) => !Number.isFinite(n) || !isInt(n))) {
      const lineNo = src.slice(0, trMatch.index).split("\n").length;
      violations.push(
        `${rel}:${lineNo}: avoid fractional transform="translate(${trMatch[1]})" wrapper`,
      );
    }
  }
  for (const swMatch of src.matchAll(/\bstroke-width="([^"]+)"/g)) {
    if (swMatch[1] !== "2") {
      const lineNo = src.slice(0, swMatch.index).split("\n").length;
      violations.push(`${rel}:${lineNo}: expected uniform stroke-width="2", got "${swMatch[1]}"`);
    }
  }
  const visibleSrc = src
    .replace(/<clipPath[\s\S]*?<\/clipPath>/g, "")
    .replace(/<linearGradient[\s\S]*?<\/linearGradient>/g, "");

  // Collect const *D path definitions for this file
  const pathVars = new Map();
  for (const m of src.matchAll(/const\s+(\w+D)\s*=\s*\n?\s*"(M[^"]+)"/g)) {
    pathVars.set(m[1], m[2]);
  }

  // Check geometric tags
  for (const tagMatch of visibleSrc.matchAll(/<(rect|circle|line|path)\b([^<>]*?)>/g)) {
    const tagName = tagMatch[1];
    const attrs = tagMatch[2];
    const lineNo = visibleSrc.slice(0, tagMatch.index).split("\n").length;

    if (tagName === "rect") {
      const x = /\bx="([^"]+)"/.exec(attrs)?.[1];
      const y = /\by="([^"]+)"/.exec(attrs)?.[1];
      const w = /\bwidth="([^"]+)"/.exec(attrs)?.[1];
      const h = /\bheight="([^"]+)"/.exec(attrs)?.[1];
      if (x && y && w && h) {
        const xn = Number(x);
        const yn = Number(y);
        const wn = Number(w);
        const hn = Number(h);
        if (xn < 1 || yn < 1 || xn + wn > 23 || yn + hn > 23) {
          violations.push(`${rel}:${lineNo}: <rect> reaches outside safe [1..23] bounds`);
        }
        const isRotated = attrs.includes("rotate(");
        const cx = xn + wn / 2;
        if (!isRotated && wn >= 10 && Math.abs(cx - 12) <= 1.2 && Math.abs(cx - 12) >= 1e-6) {
          violations.push(
            `${rel}:${lineNo}: wide centered <rect x="${x}" width="${w}"> center (${cx}) must equal 12`,
          );
        }
        if (!isLuminous && !isRotated && wn >= 4 && hn >= 4) {
          if (!isInt(xn) || !isInt(yn) || !isInt(wn) || !isInt(hn)) {
            violations.push(
              `${rel}:${lineNo}: <rect x="${x}" y="${y}" width="${w}" height="${h}"> should align to integer 24px grid`,
            );
          }
        }
      }
    } else if (tagName === "circle") {
      const cx = Number(/\bcx="([^"]+)"/.exec(attrs)?.[1] ?? "12");
      const cy = Number(/\bcy="([^"]+)"/.exec(attrs)?.[1] ?? "12");
      const r = Number(/\br="([^"]+)"/.exec(attrs)?.[1] ?? "0");
      if (cx - r < 1 || cy - r < 1 || cx + r > 23 || cy + r > 23) {
        violations.push(`${rel}:${lineNo}: <circle> reaches outside safe [1..23] bounds`);
      }
    } else if (tagName === "line") {
      const x1 = Number(/\bx1="([^"]+)"/.exec(attrs)?.[1]);
      const y1 = Number(/\by1="([^"]+)"/.exec(attrs)?.[1]);
      const x2 = Number(/\bx2="([^"]+)"/.exec(attrs)?.[1]);
      const y2 = Number(/\by2="([^"]+)"/.exec(attrs)?.[1]);
      for (const coord of [x1, y1, x2, y2]) {
        if (coord < 1 || coord > 23) {
          violations.push(`${rel}:${lineNo}: <line> reaches outside safe [1..23] bounds`);
          break;
        }
      }
      if (!isLuminous) {
        if (Math.abs(x1 - x2) < 1e-6 && !isInt(x1)) {
          violations.push(`${rel}:${lineNo}: vertical <line> x="${x1}" must sit on integer`);
        }
        if (Math.abs(y1 - y2) < 1e-6 && !isInt(y1)) {
          violations.push(`${rel}:${lineNo}: horizontal <line> y="${y1}" must sit on integer`);
        }
      }
    } else if (tagName === "path") {
      const inlineD = /\bd="([^"]+)"/.exec(attrs)?.[1];
      const varName = /\bd=\{(\w+D)\}/.exec(attrs)?.[1];
      const d = inlineD ?? (varName ? pathVars.get(varName) : undefined);
      if (!d) continue;
      const { xs, ys, orthoXs, orthoYs, errors } = extractPathPointsAndOrtho(d);
      for (const err of errors) {
        violations.push(`${rel}:${lineNo}: <path> ${err}`);
      }
      for (const x of xs) {
        if (x < 0.8 || x > 23.2) {
          violations.push(`${rel}:${lineNo}: <path> x=${x} reaches outside safe bounds`);
          break;
        }
      }
      for (const y of ys) {
        if (y < 0.8 || y > 23.2) {
          violations.push(`${rel}:${lineNo}: <path> y=${y} reaches outside safe bounds`);
          break;
        }
      }
      if (!isLuminous && !attrs.includes("rotate(")) {
        for (const ox of orthoXs) {
          if (!isInt(ox)) {
            violations.push(
              `${rel}:${lineNo}: vertical stroke segment at x=${ox} off integer grid`,
            );
            break;
          }
        }
        for (const oy of orthoYs) {
          if (!isInt(oy)) {
            violations.push(
              `${rel}:${lineNo}: horizontal stroke segment at y=${oy} off integer grid`,
            );
            break;
          }
        }
      }
    }
  }
}

if (violations.length > 0) {
  console.error("Studia icon check failed:\n" + violations.join("\n"));
  process.exit(1);
}

// 4. Verify duotone vs luminous painted outer visual bounding-box parity
const duotoneFns = iconFiles
  .filter(
    (f) => !f.startsWith("luminous") && f !== "types.ts" && f !== "uid.ts" && f !== "index.ts",
  )
  .flatMap((f) => extractExportedIconFunctions(join(ICONS_DIR, f)));
const luminousFns = new Map(
  iconFiles
    .filter((f) => f.startsWith("luminous"))
    .flatMap((f) => extractExportedIconFunctions(join(ICONS_DIR, f)))
    .map((fn) => [fn.name, fn]),
);

const PARITY_TOLERANCE = 0.65;
for (const duoFn of duotoneFns) {
  const lumName = duoFn.name.replace(/Icon$/, "Luminous");
  const lumFn = luminousFns.get(lumName);
  if (!lumFn) {
    violations.push(`src/icons: missing luminous counterpart "${lumName}" for ${duoFn.name}`);
    continue;
  }
  const bd = getIconVisualBbox(duoFn.body, false);
  const bl = getIconVisualBbox(lumFn.body, true);
  const diffs = [
    Math.abs(bl.w - bd.w),
    Math.abs(bl.h - bd.h),
    Math.abs(bl.minX - bd.minX),
    Math.abs(bl.maxX - bd.maxX),
    Math.abs(bl.minY - bd.minY),
    Math.abs(bl.maxY - bd.maxY),
  ];
  if (diffs.some((d) => d > PARITY_TOLERANCE)) {
    violations.push(
      `${duoFn.name} vs ${lumName}: painted outer bounds mismatch ` +
        `(duo=${bd.w.toFixed(2)}x${bd.h.toFixed(2)} [${bd.minX.toFixed(2)}..${bd.maxX.toFixed(2)}, ${bd.minY.toFixed(2)}..${bd.maxY.toFixed(2)}] vs ` +
        `lum=${bl.w.toFixed(2)}x${bl.h.toFixed(2)} [${bl.minX.toFixed(2)}..${bl.maxX.toFixed(2)}, ${bl.minY.toFixed(2)}..${bl.maxY.toFixed(2)}])`,
    );
  }
}

if (violations.length > 0) {
  console.error("Studia icon check failed:\n" + violations.join("\n"));
  process.exit(1);
}

console.log(
  `Studia icon check passed (${iconFiles.length} icon modules audited on 24x24 grid, ${duotoneFns.length} duotone/luminous pairs matched).`,
);
