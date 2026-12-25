import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { githubInstall, localInstall, tailwindInstall } from "../playground/src/quickstart/install";

function source(path: string) {
  return readFileSync(resolve(import.meta.dirname, "..", path), "utf8").replaceAll("\r\n", "\n");
}

describe("copyable host setup", () => {
  const readme = source("README.md");

  it.each([
    "vite.config.ts",
    "app.css",
    "modular.css",
    "Settings.tsx",
    "Mobile.tsx",
    "Dashboard.tsx",
  ])("keeps the README block in sync with %s", (file) => {
    const code = source(`playground/src/quickstart/${file}`).trimEnd();
    const fence = "```";
    expect(readme).toContain(`${fence}${file.split(".").at(-1)}\n${code}\n${fence}`);
  });

  it("uses the modular core cascade layer imports in the playground", () => {
    const modularHeader = source("playground/src/quickstart/modular.css")
      .split("\n")
      .slice(0, 3)
      .join("\n");
    const playgroundCss = source("playground/src/index.css");
    expect(playgroundCss.startsWith(`${modularHeader}\n`)).toBe(true);
    expect(playgroundCss).toContain("@source");
  });

  it("matches install commands to the tested SDK versions", () => {
    const { devDependencies } = JSON.parse(source("package.json"));
    for (const command of [localInstall, githubInstall]) {
      expect(readme).toContain(command);
      for (const name of ["@ui-sdk/core", "@ui-sdk/solid"]) {
        expect(command).toContain(`${name}@${devDependencies[name]}`);
      }
    }
    expect(readme).toContain(tailwindInstall);
  });
});
