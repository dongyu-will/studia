import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const STYLES_DIR = join(ROOT, "src/styles");
const CSS_DIRS = [STYLES_DIR, join(ROOT, "playground/src")];

function collectCssFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectCssFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

const cssFiles = CSS_DIRS.flatMap((dir) => collectCssFiles(dir));
const violations = [];

for (const file of cssFiles) {
  const rel = relative(ROOT, file).replaceAll("\\", "/");
  const allowHex = rel === "src/styles/tokens.css";
  const lines = readFileSync(file, "utf8").split("\n");
  let braceDepth = 0;
  const mediaHoverDepths = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (/@media\b[^{]*hover\s*:\s*hover/.test(line)) {
      mediaHoverDepths.push(braceDepth + 1);
    }

    if (
      /:hover\b/.test(line) &&
      !/@media\b/.test(line) &&
      !trimmed.startsWith("/*") &&
      !trimmed.startsWith("*") &&
      mediaHoverDepths.length === 0
    ) {
      violations.push(`${rel}:${i + 1}: wrap :hover rules inside @media (hover: hover) { ... }`);
    }

    if (!allowHex && /#[0-9a-fA-F]{3,8}\b/.test(line)) {
      violations.push(
        `${rel}:${i + 1}: avoid hex literals outside src/styles/tokens.css; use var(--st-...)`,
      );
    }

    if (/\bfont-weight\s*:\s*(?:800|900)\b/i.test(line)) {
      violations.push(`${rel}:${i + 1}: avoid 800/900 font-weight; keep weights <= 700`);
    }

    for (const ch of line) {
      if (ch === "{") braceDepth += 1;
      else if (ch === "}") braceDepth -= 1;
    }
    while (
      mediaHoverDepths.length > 0 &&
      braceDepth < mediaHoverDepths[mediaHoverDepths.length - 1]
    ) {
      mediaHoverDepths.pop();
    }
  }
}

const extractVars = (block) => new Set([...block.matchAll(/--([a-z0-9-]+)\s*:/g)].map((m) => m[1]));

const tokensCss = readFileSync(join(STYLES_DIR, "tokens.css"), "utf8");
const lightBlock = /\/\*\s*studia:light-tokens\s*\*\/\s*[\s\S]*?\{([\s\S]*?)\n\}/.exec(tokensCss);
const darkBlock = /\/\*\s*studia:dark-tokens\s*\*\/\s*[\s\S]*?\{([\s\S]*?)\n\}/.exec(tokensCss);

if (!lightBlock || !darkBlock) {
  violations.push(
    "src/styles/tokens.css: missing /* studia:light-tokens */ or /* studia:dark-tokens */ block",
  );
} else {
  const lightVars = extractVars(lightBlock[1]);
  const darkVars = extractVars(darkBlock[1]);
  for (const name of lightVars) {
    if (name.startsWith("st-") && !darkVars.has(name)) {
      violations.push(`src/styles/tokens.css: dark mode missing semantic token '--${name}'`);
    }
  }
  for (const name of darkVars) {
    if (name.startsWith("st-") && !lightVars.has(name)) {
      violations.push(`src/styles/tokens.css: light mode missing semantic token '--${name}'`);
    }
  }
}

if (violations.length > 0) {
  console.error("Studia token check failed:\n" + violations.join("\n"));
  process.exit(1);
}

console.log("Studia token check passed.");
