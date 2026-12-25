import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const TARGET_DIRS = [join(ROOT, "src/components"), join(ROOT, "src/mobile")];

function collectTsxFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectTsxFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, (match) => " ".repeat(match.length));
}

function lineNumberAt(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

const violations = [];

for (const dir of TARGET_DIRS) {
  for (const file of collectTsxFiles(dir)) {
    const raw = readFileSync(file, "utf8");
    const src = stripComments(raw);
    const rel = relative(ROOT, file).replaceAll("\\", "/");

    for (const directMatch of src.matchAll(/\buseStudia\s*\(\s*\)\s*\.scopeAttrs\s*\(/g)) {
      const line = lineNumberAt(src, directMatch.index);
      violations.push(
        `${rel}:${line}: avoid useStudia().scopeAttrs(); use useOptionalStudia()?.scopeAttrs() so unscoped hosts keep their theme`,
      );
    }

    const bindings = new Set();
    for (const bindMatch of src.matchAll(
      /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*useStudia\s*\(\s*\)/g,
    )) {
      bindings.add(bindMatch[1]);
    }

    for (const ident of bindings) {
      const re = new RegExp(`\\b${ident}\\s*\\.\\s*scopeAttrs\\s*\\(`, "g");
      for (const usage of src.matchAll(re)) {
        const line = lineNumberAt(src, usage.index);
        violations.push(
          `${rel}:${line}: avoid ${ident}.scopeAttrs() from useStudia(); use useOptionalStudia()?.scopeAttrs() so unscoped hosts keep their theme`,
        );
      }
    }
  }
}

if (violations.length > 0) {
  console.error("Studia portal scope check failed:\n" + violations.join("\n"));
  process.exit(1);
}

console.log("Studia portal scope check passed.");
