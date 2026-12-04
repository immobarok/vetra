import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = import.meta.dirname;

function formatCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/@media\s*\(/g, "@media(")
    .replace(/\band\s*\(/g, "and (")
    .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, "#$1$2$3")
    .replace(/(^|[:\s,(])0+(\.\d+)/g, "$1$2")
    .replace(/\{/g, "{\n  ")
    .replace(/;/g, ";\n  ")
    .replace(/}/g, "\n}\n")
    .replace(/\n +\n/g, "\n")
    .trim();
}

function copyStylesPlugin(): Plugin {
  return {
    name: "vetra-copy-styles",
    closeBundle() {
      const distDir = resolve(rootDir, "dist");
      mkdirSync(distDir, { recursive: true });
      const rawCss = readFileSync(resolve(rootDir, "styles/vetra-toast.css"), "utf8");
      writeFileSync(resolve(distDir, "styles.css"), `${formatCss(rawCss)}\n`, "utf8");
      writeFileSync(resolve(distDir, "styles.css.d.ts"), "export {};\n", "utf8");
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStylesPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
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
