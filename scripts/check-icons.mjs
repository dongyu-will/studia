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

// 1. Check IconBase 24x24 viewBox
const iconBaseSrc = readFileSync(ICON_BASE, "utf8");
if (!iconBaseSrc.includes('viewBox="0 0 24 24"')) {
  violations.push('src/icons/IconBase.tsx: expected integer canvas viewBox="0 0 24 24"');
}

// 2. Check CSS crispness invariants
const iconsCss = readFileSync(ICONS_CSS, "utf8");
if (/\.st-ic-lum-root\s*\{[^}]*transform:\s*scale\(/s.test(iconsCss)) {
  violations.push(
    "src/styles/icons.css: avoid fractional transform: scale(...) on .st-ic-lum-root",
  );
}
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
for (const swMatch of iconsCss.matchAll(/(?:^|[\s{;])stroke-width:\s*([^;}\n]+?)\s*;/g)) {
  if (swMatch[1] !== "2") {
    const lineNo = iconsCss.slice(0, swMatch.index).split("\n").length;
    violations.push(
      `src/styles/icons.css:${lineNo}: expected uniform stroke-width: 2, got "${swMatch[1]}"`,
    );
  }
}
for (const soMatch of iconsCss.matchAll(/(?:^|[\s{;])stroke-opacity:\s*([^;}\n]+?)\s*;/g)) {
  if (soMatch[1] !== "0" && soMatch[1] !== "1") {
    const lineNo = iconsCss.slice(0, soMatch.index).split("\n").length;
    violations.push(
      `src/styles/icons.css:${lineNo}: use solid color-mix instead of stroke-opacity: ${soMatch[1]}`,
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

console.log(`Studia icon check passed (${iconFiles.length} icon modules audited on 24x24 grid).`);
