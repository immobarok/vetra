import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const distDir = resolve(pkgRoot, "dist");

const requiredFiles = [
  "index.js",
  "index.cjs",
  "index.d.ts",
  "core.js",
  "core.cjs",
  "core/index.d.ts",
  "styles.css",
];

for (const file of requiredFiles) {
  const fullPath = resolve(distDir, file);
  assert.equal(existsSync(fullPath), true, `Missing expected dist file: ${file}`);
}

// Verify Next.js App Router 'use client' directive is preserved on React entry, not on core entry.
const esmEntry = readFileSync(resolve(distDir, "index.js"), "utf8");
assert.equal(
  esmEntry.startsWith('"use client";'),
  true,
  'dist/index.js must begin with "use client";',
);

const coreEntry = readFileSync(resolve(distDir, "core.js"), "utf8");
assert.equal(
  coreEntry.includes("react"),
  false,
  "dist/core.js must remain framework-agnostic with zero React imports",
);

// Verify CSS file contains glassmorphism custom properties & media queries.
const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
assert.equal(css.includes("backdrop-filter"), true, "styles.css must include backdrop-filter");
assert.equal(
  css.includes("prefers-reduced-transparency"),
  true,
  "styles.css must include reduced transparency fallback",
);
assert.equal(
  css.includes("prefers-reduced-motion"),
  true,
  "styles.css must include reduced motion support",
);

// Verify live ESM import.
const esm = await import(resolve(distDir, "index.js"));
assert.equal(typeof esm.Toaster, "function", "ESM Toaster export must be a function");
assert.equal(typeof esm.toast, "function", "ESM toast export must be a function");
assert.equal(typeof esm.toast.promise, "function", "ESM toast.promise export must be a function");

// Verify live CJS require.
const require = createRequire(import.meta.url);
const cjs = require(resolve(distDir, "index.cjs"));
assert.equal(typeof cjs.Toaster, "function", "CJS Toaster export must be a function");
assert.equal(typeof cjs.toast, "function", "CJS toast export must be a function");

const coreEsm = await import(resolve(distDir, "core.js"));
const store = coreEsm.createToastStore({ exitDuration: 0 });
const id = store.add({ title: "Smoke test" });
assert.equal(store.getSnapshot().toasts[0]?.id, id);
store.destroy();

console.log("All vetra-toast package export checks passed!");
