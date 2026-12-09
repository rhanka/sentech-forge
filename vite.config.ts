import { defineConfig, type Plugin } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import path from "path";

// DiagramSceneFigure runs its foldable layout in a module worker it resolves
// with `new URL("./diagramLayout.worker.js", import.meta.url)`. Vite's
// dependency optimizer prebundles the design system but cannot rewrite that
// URL, so in dev the browser asks for the worker inside `.vite/deps`, where
// it does not exist. Point those requests back at the shipped worker file.
function dsDiagramLayoutWorker(): Plugin {
  return {
    name: "ds-diagram-layout-worker",
    apply: "serve",
    enforce: "pre",
    resolveId(id) {
      if (!id.includes(".vite/deps/diagramLayout.worker.js")) return null;
      const queryAt = id.indexOf("?");
      const query = queryAt === -1 ? "" : id.slice(queryAt);
      return (
        path.resolve(
          __dirname,
          "node_modules/@sentropic/design-system-svelte/dist/diagramLayout.worker.js",
        ) + query
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base: "/",
  server: {
    host: "::",
    port: 8080,
  },
  optimizeDeps: {
    // The worker shim above imports this entry, so prebundle it with the
    // rest instead of discovering it mid-load.
    include: ["@sentropic/diagram-canvas/sceneLayoutWorker"],
  },
  plugins: [dsDiagramLayoutWorker(), svelte()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  assetsInclude: ['**/*.md'],
}));
