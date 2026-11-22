import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = import.meta.dirname;

function copyStylesPlugin(): Plugin {
  return {
    name: "vetra-copy-styles",
    closeBundle() {
      const distDir = resolve(rootDir, "dist");
      mkdirSync(distDir, { recursive: true });
      copyFileSync(resolve(rootDir, "styles/vetra-toast.css"), resolve(distDir, "styles.css"));
      writeFileSync(resolve(distDir, "styles.css.d.ts"), "export {};\n", "utf8");
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStylesPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        index: resolve(rootDir, "src/index.ts"),
        core: resolve(rootDir, "src/core/index.ts"),
      },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => (format === "es" ? `${entryName}.js` : `${entryName}.cjs`),
    },
    rolldownOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
      output: {
        banner: (chunk) => (chunk.name === "index" ? '"use client";\n' : ""),
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
