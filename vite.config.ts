import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig, type Alias } from "vite";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createPackageExportAliases(rootDir: string): Alias[] {
  const pkg = JSON.parse(readFileSync(resolve(rootDir, "package.json"), "utf8")) as {
    name: string;
    exports: Record<string, string | { default?: string; types?: string }>;
  };

  const aliases: Alias[] = [];
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targetPath = typeof target === "string" ? target : target.default;
    if (!targetPath) continue;
    const specifier = subpath === "." ? pkg.name : `${pkg.name}/${subpath.slice(2)}`;
    aliases.push({
      find: new RegExp(`^${escapeRegex(specifier)}$`),
      replacement: resolve(rootDir, targetPath),
    });
  }
  return aliases;
}

export default defineConfig({
  root: resolve(import.meta.dirname, "playground"),
  base: "./",
  plugins: [solid(), tailwindcss()],
  optimizeDeps: {
    exclude: ["@ui-sdk/core"],
  },
  resolve: {
    alias: createPackageExportAliases(import.meta.dirname),
  },
  server: {
    port: 4173,
  },
  build: {
    outDir: resolve(import.meta.dirname, "dist-playground"),
    emptyOutDir: true,
    modulePreload: false,
  },
});
