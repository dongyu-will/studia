import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  root: resolve(import.meta.dirname, "playground"),
  base: "./",
  plugins: [solid(), tailwindcss()],
  optimizeDeps: {
    exclude: ["@ui-sdk/core"],
  },
  resolve: {
    alias: [
      { find: "studia-ui/study", replacement: resolve(import.meta.dirname, "src/study/index.ts") },
      { find: "studia-ui/cards", replacement: resolve(import.meta.dirname, "src/cards/index.ts") },
      {
        find: "studia-ui/optics",
        replacement: resolve(import.meta.dirname, "src/optics/index.ts"),
      },
      {
        find: "studia-ui/provider",
        replacement: resolve(import.meta.dirname, "src/provider/index.ts"),
      },
      {
        find: "studia-ui/icons",
        replacement: resolve(import.meta.dirname, "src/icons/index.ts"),
      },
      {
        find: "studia-ui/rich-input",
        replacement: resolve(import.meta.dirname, "src/components/RichInput/index.ts"),
      },
      {
        find: "studia-ui/scratchpad/core",
        replacement: resolve(import.meta.dirname, "src/components/Scratchpad/core.ts"),
      },
      {
        find: "studia-ui/scratchpad",
        replacement: resolve(import.meta.dirname, "src/components/Scratchpad/index.ts"),
      },
      { find: /^studia-ui$/, replacement: resolve(import.meta.dirname, "src/index.ts") },
    ],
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
