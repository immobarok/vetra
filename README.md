<div align="center">

# Vetra Toast (`vetra-toast`)

**Premium glassmorphism toast notification library for modern React and Next.js applications.**

[![npm version](https://img.shields.io/npm/v/vetra-toast?color=38bdf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![Live Playground](https://img.shields.io/badge/Live-Playground-0ea5e9?style=flat-square&logo=vercel&logoColor=white)](https://vetra-toast.vercel.app/)
[![npm downloads](https://img.shields.io/npm/dm/vetra-toast?color=818cf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![TypeScript](https://img.shields.io/badge/TypeScript-First-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-34d399?style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![License: MIT](https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square)](./LICENSE)

**[Try the Live Interactive Playground →](https://vetra-toast.vercel.app/)**

</div>

---

## Highlights

- **Signature Frosted Glass UI** — Layered `backdrop-filter` blur, prismatic specular edge, semantic corner aura, and 4 glass presets (`subtle`, `frosted`, `crystal`, `solid`).
- **Bespoke Animated SVG Icons** — Custom micro-animated icons for `success`, `error`, `warning`, `info`, and `loading` with zero icon library dependencies.
- **Zero Runtime Dependencies** — No mandatory Tailwind CSS or animation library. Tree-shakeable ESM + CJS with standalone `vetra-toast/styles.css`.
- **Framework-Agnostic Core** — External store powered by `useSyncExternalStore` with FIFO queue promotion, reference-counted pause/resume (`hover`, `focus`, `document-hidden`, `swipe`), duplicate prevention, and zero memory leaks.
- **Next.js App Router Ready** — Ships `"use client"` on the React entry, SSR-safe hydration mount, and zero browser globals during module initialization.
- **Accessibility First** — Semantic `role="alert"` / `role="status"`, `aria-live`, `Alt+T` focus hotkey, `Escape` dismissal, `prefers-reduced-motion`, and `prefers-reduced-transparency` fallbacks.

---

## Installation

```bash
pnpm add vetra-toast
# or
npm install vetra-toast
# or
yarn add vetra-toast
```

---

## Quick Start

```tsx
import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" />
      <button onClick={() => toast.success("Profile updated!")}>Save Profile</button>
    </>
  );
}
```

---

## Notification Variants & API

```ts
toast("Default notification");
toast.success("Profile updated!");
toast.error("Something went wrong!");
toast.warning("Session expiring!");
toast.info("New update available!");
toast.loading("Uploading...");
```

### Promise Notifications

```ts
const pending = toast.promise(uploadFile(), {
  loading: "Uploading...",
  success: (res) => `Uploaded ${res.name}!`,
  error: (err) => `Upload failed: ${err.message}`,
});

// Optional: await original result or catch rejection
// const file = await pending.unwrap();
```

### Update, Dismiss & Dismiss All

```ts
const id = toast.loading("Deploying build...");

toast.update(id, {
  variant: "success",
  title: "Deployment live!",
  description: "Production rolled out in 18s.",
});

toast.dismiss(id);
toast.dismissAll();
```

### Action Buttons & Custom Content

```tsx
toast.warning("File moved to trash", {
  description: "You can restore it within 30 days.",
  action: { label: "Undo", onClick: () => restoreFile() },
  cancel: { label: "Dismiss", onClick: () => {} },
});

toast.custom(({ dismiss }) => (
  <div>
    <strong>Custom Glass Card</strong>
    <button onClick={dismiss}>Close</button>
  </div>
));
```

---

## `<Toaster />` Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `position` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"top-right"` | Default screen anchor |
| `theme` | `"dark" \| "light" \| "system"` | `"dark"` | Glassmorphism theme mode |
| `glass` | `"subtle" \| "frosted" \| "crystal" \| "solid"` | `"frosted"` | Glass blur & surface intensity preset |
| `radius` | `"sm" \| "md" \| "lg" \| "pill"` | `"md"` | Corner radius preset |
| `size` | `"compact" \| "default" \| "comfortable"` | `"default"` | Spacing & typography density |
| `ambientGlow` | `boolean` | `true` | Toggle semantic corner aura glow |
| `themeTokens` | `VetraThemeTokens` | — | Override `--vt-*` CSS tokens inline via props |
| `animation` | `"spring" \| "slide" \| "fade" \| "zoom" \| "bounce" \| "none"` | `"bounce"` | Entrance & exit animation style |
| `iconAnimation` | `"default" \| "subtle" \| "none" \| boolean` | `"default"` | Control animated SVG icon motion |
| `duration` | `number` | `4000` | Default auto-dismiss duration (ms) |
| `visibleToasts` | `number` | `4` | Max simultaneous visible toasts (overflow queues FIFO) |
| `expand` | `boolean` | `false` | Expanded list vs stacked depth mode (expands on hover/focus) |
| `pauseOnHover` | `boolean` | `true` | Pause auto-dismiss while hovering a toast |
| `pauseOnFocus` | `boolean` | `true` | Pause auto-dismiss while focus is inside a toast |
| `swipeToDismiss` | `boolean` | `true` | Pointer/touch swipe gesture to dismiss |
| `swipeDirections` | `SwipeDirection[]` | Position-based | Override allowed swipe directions (`"left" \| "right" \| "up" \| "down"`) |
| `showProgress` | `boolean` | `false` | Render synchronized progress bar |
| `progressPosition` | `"bottom" \| "top"` | `"bottom"` | Progress bar edge placement |
| `progressHeight` | `number` | `3` | Progress bar thickness (px) |
| `closeButton` | `boolean` | `true` | Render accessible close button |
| `closeButtonPosition` | `"top-right" \| "top-left" \| "floating"` | `"floating"` | Close button placement |
| `showCloseOnHover` | `boolean` | `true` | Fade in close button on hover or keyboard focus |
| `preventDuplicates` | `boolean` | `false` | Deduplicate matching toasts and increment badge counter |
| `richColors` | `boolean` | `false` | Apply subtle semantic tint to glass surface and border |
| `icons` | `ToastIcons` | — | Global custom icons for `success`, `error`, `warning`, `info`, `loading`, and `close` |
| `classNames` | `ToastClassNames` | — | Granular slot class names (`toast`, `title`, `description`, `icon`, `actionButton`, `closeButton`, `progress`, etc.) |
| `hotkey` | `string[]` | `["altKey", "KeyT"]` | Global keyboard shortcut to focus notifications |
| `sound` | `boolean` | `true` | Optional subtle synthesized Web Audio chime |
| `haptic` | `boolean` | `true` | Optional mobile `navigator.vibrate` pulse |
| `onToastShow` | `(toast: ToastRecord) => void` | — | Callback fired whenever a toast becomes visible |
| `toastOptions` | `ToastDefaultOptions` | — | Global & per-variant default options (e.g., `error: { duration: 6000 }`) |
| `gap` | `number` | `12` | Gap between expanded toasts (px) |
| `offset` | `number \| string` | `20` | Distance from viewport edge |
| `portalContainer` | `HTMLElement \| null` | `document.body` | Custom React portal mount target |

---

## Next.js App Router Integration

```tsx
// app/layout.tsx
import { Toaster } from "vetra-toast";
import "vetra-toast/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" theme="system" />
      </body>
    </html>
  );
}
```

---

## Monorepo Structure

```text
packages/react/       # Published npm package ("vetra-toast")
apps/playground/      # Next.js 16 + Tailwind CSS v4 interactive playground, /docs & Playwright E2E
examples/react-vite/  # React 19 + Vite 8 integration example
examples/nextjs-app/  # Next.js 16 App Router integration example
```

## Development Scripts

```bash
pnpm install
pnpm build        # Build all packages, apps, and examples via Turborepo
pnpm test         # Run Vitest unit, integration, SSR, and axe-core tests
pnpm test:exports # Verify published ESM, CJS, CSS, and core exports
pnpm test:e2e     # Run Playwright E2E tests against Next.js playground
pnpm typecheck    # Type-check all workspaces with TypeScript
pnpm lint         # Run Biome formatting and lint checks
```

## Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) and [Code of Conduct](./CODE_OF_CONDUCT.md) before opening an issue or pull request.

- Report a bug or request a feature via [GitHub Issues](https://github.com/immobarok/vetra-toast/issues)
- Security vulnerabilities should be reported privately per [SECURITY.md](./SECURITY.md)

## Author & License

Created by **[Mobarok](https://www.mobarok.me)** ([GitHub @immobarok](https://github.com/immobarok)).

[MIT](./LICENSE)
