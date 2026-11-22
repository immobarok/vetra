import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
  "styles.css.d.ts",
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

// Verify core entry and all shared core chunks have zero React imports.
const coreFiles = readdirSync(distDir).filter((f) => f.startsWith("core") && f.endsWith(".js"));
for (const coreFile of coreFiles) {
  const code = readFileSync(resolve(distDir, coreFile), "utf8");
  assert.equal(
    code.includes('from "react"') || code.includes("from 'react'"),
    false,
    `dist/${coreFile} must remain framework-agnostic with zero React imports`,
  );
}

// Verify CSS file contains glassmorphism custom properties & accessibility media queries.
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

// Verify live ESM import and singleton store identity across index.js and core.js.
const esm = await import(resolve(distDir, "index.js"));
const coreEsm = await import(resolve(distDir, "core.js"));
assert.equal(typeof esm.Toaster, "function", "ESM Toaster export must be a function");
assert.equal(typeof esm.toast, "function", "ESM toast export must be a function");
assert.equal(typeof esm.toast.promise, "function", "ESM toast.promise export must be a function");
assert.equal(
  esm.defaultToastStore,
  coreEsm.defaultToastStore,
  "index.js and core.js must share the same defaultToastStore singleton",
);

// Verify live CJS require.
const require = createRequire(import.meta.url);
const cjs = require(resolve(distDir, "index.cjs"));
assert.equal(typeof cjs.Toaster, "function", "CJS Toaster export must be a function");
assert.equal(typeof cjs.toast, "function", "CJS toast export must be a function");

const store = coreEsm.createToastStore({ exitDuration: 0 });
const id = store.add({ title: "Smoke test" });
assert.equal(store.getSnapshot().toasts[0]?.id, id);
store.destroy();

console.log("All vetra-toast package export checks passed!");
