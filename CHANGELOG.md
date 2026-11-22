# Changelog

All notable changes to **vetra-toast** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-22

### Added
- Framework-agnostic `ToastStore` and `PauseableTimer` notification engine with FIFO queue promotion, reference-counted multi-reason pause/resume, duplicate prevention, and leak-free timer cleanup.
- Full imperative API: `toast()`, `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`, `toast.loading()`, `toast.promise()`, `toast.update()`, `toast.dismiss()`, `toast.dismissAll()`, and `toast.custom()`.
- Accessible `<Toaster />` React component using `useSyncExternalStore`, React Portals, hydration-safe SSR rendering, and Next.js App Router `"use client"` support.
- Premium glassmorphism design system (`vetra-toast/styles.css`) supporting dark, light, and system themes, `--vt-*` CSS custom properties, 6 viewport positions, responsive mobile centering, reduced transparency fallbacks, and reduced motion transitions.
- Swipe-to-dismiss pointer gesture, synchronized progress bars, action/cancel buttons, custom icons, and duplicate count badges.
- Interactive Next.js 16 + Tailwind CSS v4 playground, interactive documentation site, React + Vite example, Next.js App Router example, unit/integration/a11y/SSR tests, and Playwright E2E tests.
