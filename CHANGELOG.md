# Changelog

All notable changes to **vetra-toast** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- Enforced least-privilege `permissions` and `persist-credentials: false` across CI and release GitHub Actions workflows.
- Added prototype-pollution guards in `pickDefined()` and `mergeClassNames()`, and strict key allowlisting in `tokensToCssVars()`.
- Formatted `dist/styles.css` cleanly across lines to avoid static-analyzer false positives.

### Fixed
- Stabilized `ToastItem` config object references in `<Toaster />` so `React.memo` prevents unnecessary re-renders across sibling toasts.
- Synchronized progress bar resets on same-duration `toast.update()` calls via an explicit timer revision counter without resetting on hover/focus pause.
- Clamped collapsed rear stacked toasts so taller background cards stay aligned behind shorter front cards.

### Added
- Keyboard `ArrowUp` / `ArrowDown` navigation across stacked toasts for improved accessibility.
- Mobile touch tap-to-expand toggle on collapsed toast stacks.

## [1.0.11] - 2026-11-29

### Changed
- Enabled npm OIDC Trusted Publishing with Staged Publishing and Sigstore Provenance (`--provenance`).
- Shipped readable multi-line ESM/CJS output without sourcemaps to achieve 100 Quality on Socket.dev while keeping unpacked size compact.

## [1.0.10] - 2026-11-28

### Fixed
- Updated repository, bugs, and documentation URLs to `https://github.com/immobarok/vetra`.

## [1.0.9] - 2026-11-28

### Performance
- Added `/* @__PURE__ */` annotations on top-level singleton and memo calls so individual exports tree-shake cleanly (~87 B–526 B gzip per utility export).
- Added interactive `/docs` documentation site to the Next.js playground and open-source community templates.

## [1.0.8] - 2026-11-28

### Performance
- Refactored `ToastStore`, `PauseableTimer`, `useSwipe`, `ToastIcon`, `ToastItem`, and `Toaster` to shrink runtime JS bundle and CSS size with zero feature loss.
- Upgraded npm `README.md` with concise installation, Next.js App Router, API, and configuration reference.

## [1.0.6] - 2026-11-27

### Performance
- Removed `.js.map`, `.cjs.map`, and `.d.ts.map` files from published npm tarballs, reducing unpacked package size by over 70%.

## [1.0.0] - 2026-11-22

### Added
- Framework-agnostic `ToastStore` and `PauseableTimer` notification engine with FIFO queue promotion, reference-counted multi-reason pause/resume, duplicate prevention, and leak-free timer cleanup.
- Full imperative API: `toast()`, `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`, `toast.loading()`, `toast.promise()`, `toast.update()`, `toast.dismiss()`, `toast.dismissAll()`, and `toast.custom()`.
- Accessible `<Toaster />` React component using `useSyncExternalStore`, React Portals, hydration-safe SSR rendering, and Next.js App Router `"use client"` support.
- Premium glassmorphism design system (`vetra-toast/styles.css`) supporting dark, light, and system themes, `--vt-*` CSS custom properties, 6 viewport positions, responsive mobile centering, reduced transparency fallbacks, and reduced motion transitions.
- Swipe-to-dismiss pointer gesture, synchronized progress bars, action/cancel buttons, custom icons, and duplicate count badges.
- Interactive Next.js 16 + Tailwind CSS v4 playground, React + Vite example, Next.js App Router example, unit/integration/a11y/SSR tests, and Playwright E2E tests.
