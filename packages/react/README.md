<div align="center">

# Vetra Toast

**Glassmorphism toast notifications for React & Next.js — zero runtime dependencies.**

[![npm version](https://img.shields.io/npm/v/vetra-toast?color=38bdf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![npm downloads](https://img.shields.io/npm/dm/vetra-toast?color=818cf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-34d399?style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178c6?style=flat-square)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square)](https://github.com/immobarok/vetra-toast/blob/main/LICENSE)

**[Live Playground ↗](https://vetra-toast.vercel.app/)** · [Installation](#installation) · [Quick Start](#quick-start) · [API](#api) · [Configuration](#configuration) · [Customization](#customization) · [Accessibility](#accessibility)

</div>

---

## Highlights

- **Frosted Glass UI** — Layered `backdrop-filter` blur, prismatic specular edge, semantic glow, and 4 presets (`subtle`, `frosted`, `crystal`, `solid`).
- **Animated SVG Icons** — Hand-crafted micro-animations for `success`, `error`, `warning`, `info`, and `loading` (`default`, `subtle`, or `none`).
- **Next.js App Router & SSR Safe** — Ships `"use client"` on the React entry, mounts portals after hydration, and supports `vetra-toast/core` outside React.
- **Smart Lifecycle** — FIFO queue promotion, multi-reason pause/resume (`hover`, `focus`, `swipe`, `document-hidden`), and duplicate deduplication with count badges.
- **Rich Interactions** — Directional swipe-to-dismiss, optional progress bar, synthesized Web Audio chimes, and mobile haptic feedback.
- **Accessible by Default** — Semantic `role="status"` / `role="alert"`, `aria-live`, `Alt+T` focus hotkey, `Escape` dismiss, plus `prefers-reduced-motion` and `prefers-reduced-transparency` support.

---

## Installation

```bash
npm install vetra-toast
# or
pnpm add vetra-toast
# or
yarn add vetra-toast
```

> Peer dependencies: `react >= 18` and `react-dom >= 18` (tested on React 18 & 19).

---

## Quick Start

Import the stylesheet once, render `<Toaster />` at the root, and call `toast` anywhere:

```tsx
import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" />
      <button onClick={() => toast.success("Profile updated!")}>
        Save Changes
      </button>
    </>
  );
}
```

### Next.js App Router

Mount `<Toaster />` directly inside `app/layout.tsx` (Server Component) and trigger `toast()` from any Client Component:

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

## API

### Variants & Descriptions

```ts
toast("Default notification");
toast.success("Saved!", { description: "Your workspace settings are synced." });
toast.error("Upload failed", { description: "Please check your connection." });
toast.warning("Storage at 90%");
toast.info("New version available");
const id = toast.loading("Publishing package...");
```

### Promise Lifecycle

Automatically transitions from `loading` to `success` or `error`:

```ts
const result = toast.promise(saveProfile(), {
  loading: "Saving profile...",
  success: (user) => ({
    title: "Profile saved",
    description: `Welcome back, ${user.name}`,
  }),
  error: (err) => `Failed: ${err instanceof Error ? err.message : "Unknown error"}`,
});

const user = await result.unwrap();
```

### Actions, Updates & Dismissal

```ts
const id = toast("Message archived", {
  action: { label: "Undo", onClick: () => restoreMessage() },
  cancel: { label: "Dismiss", onClick: () => toast.dismiss(id) },
});

toast.update(id, { variant: "success", title: "Message restored" });
toast.dismiss(id);
toast.dismissAll();
```

### Custom Renderer

```tsx
toast.custom(({ dismiss }) => (
  <div>
    <strong>Custom Toast</strong>
    <button onClick={dismiss}>Close</button>
  </div>
));
```

### Headless Core (`vetra-toast/core`)

Use the framework-agnostic store and API from non-React modules (API clients, workers, middleware):

```ts
import { toast, createToastStore, createToastApi } from "vetra-toast/core";
```

---

## Configuration

Common `<Toaster />` props (most can also be overridden per toast):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"top-right"` | Viewport corner/edge |
| `theme` | `"dark" \| "light" \| "system"` | `"dark"` | Glass color scheme |
| `glass` | `"subtle" \| "frosted" \| "crystal" \| "solid"` | `"frosted"` | Glass blur & opacity preset |
| `radius` | `"sm" \| "md" \| "lg" \| "pill"` | `"md"` | Corner radius preset |
| `size` | `"compact" \| "default" \| "comfortable"` | `"default"` | Card density |
| `animation` | `"slide" \| "fade" \| "zoom" \| "bounce" \| "none"` | `"bounce"` | Enter/exit motion preset |
| `iconAnimation` | `"default" \| "subtle" \| "none" \| false` | `"default"` | Variant icon choreography |
| `duration` | `number` | `4000` | Auto-dismiss delay in ms (`0` or `Infinity` disables) |
| `visibleToasts` | `number` | `4` | Max simultaneous visible toasts before queuing |
| `expand` | `boolean` | `false` | Always expand stack instead of compact depth mode |
| `showProgress` | `boolean` | `false` | Show synced countdown progress bar |
| `closeButtonPosition` | `"floating" \| "top-right" \| "top-left"` | `"floating"` | Close button placement |
| `preventDuplicates` | `boolean` | `false` | Dedupe identical toasts and show `×N` badge |
| `richColors` | `boolean` | `false` | Subtle semantic color tint on glass surface |
| `sound` / `haptic` | `boolean` | `true` | Web Audio chime & mobile vibration feedback |

---

## Customization

Customize CSS tokens, slot class names, icons, and per-variant defaults without fighting specificity:

```tsx
<Toaster
  theme="system"
  glass="crystal"
  richColors
  showProgress
  themeTokens={{ blur: 26, radius: 16, width: 400, success: "#10b981" }}
  classNames={{ toast: "my-toast", title: "my-title", actionButton: "my-btn" }}
  toastOptions={{
    success: { duration: 2500 },
    error: { duration: 6000, glass: "solid" },
  }}
/>
```

---

## Accessibility

- Uses `role="alert"` (`aria-live="assertive"`) for `error` / `warning` and `role="status"` (`aria-live="polite"`) for other variants.
- Press `Alt + T` (configurable via `hotkey`) to focus the active toast; press `Escape` to dismiss.
- Respects `prefers-reduced-motion` and `prefers-reduced-transparency` automatically.

---

## Links & License

- **Live Playground**: https://vetra-toast.vercel.app/
- **Full Documentation & Source**: https://github.com/immobarok/vetra-toast
- **License**: [MIT](https://github.com/immobarok/vetra-toast/blob/main/LICENSE) © [Mobarok](https://www.mobarok.me)
