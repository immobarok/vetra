<div align="center">

# Vetra Toast

**Premium glassmorphism toast notifications for modern React and Next.js applications.**

[![npm version](https://img.shields.io/npm/v/vetra-toast?color=38bdf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![Live Playground](https://img.shields.io/badge/Live-Playground-0ea5e9?style=flat-square&logo=vercel&logoColor=white)](https://vetra-toast.vercel.app/)
[![npm downloads](https://img.shields.io/npm/dm/vetra-toast?color=818cf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![TypeScript](https://img.shields.io/badge/TypeScript-First-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-34d399?style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![License: MIT](https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square)](https://github.com/immobarok/vetra-toast/blob/main/LICENSE)

**[Live Playground ↗](https://vetra-toast.vercel.app/)** • [Installation](#installation) • [Quick Start](#quick-start) • [API Reference](#api-reference) • [Customization](#customization) • [Next.js Setup](#nextjs-app-router) • [Accessibility](#accessibility)

</div>

---

## Why Vetra Toast?

- **Signature Frosted Glass UI** — Layered `backdrop-filter` blur, prismatic top specular edge, semantic corner aura, and four glass presets (`subtle`, `frosted`, `crystal`, `solid`).
- **Bespoke Animated SVG Icons** — Hand-crafted micro-animations per variant (spring-drawn success check with sparkles, dual-stroke error shield with micro-shake, warning prism, orbital info glint, and dual-ring gyroscope loader).
- **Zero Runtime Dependencies** — No mandatory Tailwind CSS or animation libraries. Tree-shakeable ESM + CJS with standalone `vetra-toast/styles.css`.
- **Framework-Agnostic Core** — Predictable external store (`useSyncExternalStore`) with FIFO queue promotion, reference-counted multi-reason pause/resume (`hover`, `focus`, `document-hidden`, `swipe`), and duplicate prevention.
- **Next.js App Router & SSR Safe** — Ships `"use client"` on the React entry, defers portal mounting until client hydration, and keeps browser APIs out of module initialization.
- **Accessibility First** — Semantic `role="alert"` / `role="status"`, `aria-live`, `Alt+T` focus hotkey, `Escape` dismissal, `prefers-reduced-motion`, and `prefers-reduced-transparency` fallbacks.
- **Rich Sensory Feedback** — Optional subtle synthesized Web Audio chimes and mobile haptic vibration (`navigator.vibrate`), zero audio asset downloads.

---

## Installation

```bash
pnpm add vetra-toast
```

```bash
npm install vetra-toast
```

```bash
yarn add vetra-toast
```

> **Peer dependencies**: `react >= 18` and `react-dom >= 18` (built and tested with React 19.3+).

---

## Quick Start

Import the stylesheet once in your app entry, mount `<Toaster />` near the root, and call `toast` from anywhere:

```tsx
import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" />

      <button onClick={() => toast.success("Profile updated!")}>
        Save Profile
      </button>
    </>
  );
}
```

---

## Next.js App Router

Mount `<Toaster />` directly inside your Server Component root layout (`app/layout.tsx`) with zero hydration warnings:

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { Toaster } from "vetra-toast";
import "vetra-toast/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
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

Then trigger toasts from any Client Component (`"use client"`):

```tsx
"use client";

import { toast } from "vetra-toast";

export function SaveButton() {
  return (
    <button onClick={() => toast.success("Saved to cloud!")}>
      Save Changes
    </button>
  );
}
```

---

## API Reference

### Variants

```ts
toast("Default notification");
toast.success("Profile updated!", { description: "Your preferences are synced." });
toast.error("Something went wrong!", { description: "Please check your connection." });
toast.warning("Session expiring!", { description: "Sign in again within 2 minutes." });
toast.info("New update available!");
toast.loading("Uploading artifact...");
```

### Promise Notifications

Automatically transitions a single toast from `loading` → `success` or `error`. Rejections are handled internally so fire-and-forget usage never triggers unhandled promise rejections; call `.unwrap()` when you want the original promise result:

```ts
const req = toast.promise(uploadFile(), {
  loading: "Uploading...",
  success: (file) => `Uploaded ${file.name}!`,
  error: (err) => `Upload failed: ${err.message}`,
});

// Optional: await resolved data or catch rejection
// const file = await req.unwrap();
```

### Update, Dismiss & Dismiss All

```ts
const id = toast.loading("Deploying to production...");

toast.update(id, {
  variant: "success",
  title: "Deployment live!",
  description: "All health checks passed.",
});

toast.dismiss(id);
toast.dismissAll();
```

### Action Buttons, Custom Icons & Custom JSX

```tsx
toast.warning("File moved to trash", {
  description: "Restore it within 30 days.",
  action: {
    label: "Undo",
    onClick: () => restoreFile(),
  },
  cancel: {
    label: "Dismiss",
    onClick: () => {},
  },
});

toast.custom(({ dismiss }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
    <strong>Custom Glass Widget</strong>
    <button type="button" onClick={dismiss}>Close</button>
  </div>
));
```

### Duplicate Prevention

```ts
// Global: <Toaster preventDuplicates />
// Or per-toast:
toast.info("Connection restored", {
  dedupe: true,
  dedupeKey: "network-status",
});
```

Repeated triggers increment a sleek `×2`, `×3` counter badge and reset the auto-dismiss timer instead of flooding the screen.

---

## `<Toaster />` Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `position` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"top-right"` | Viewport anchor (auto-centered on mobile `<= 640px`) |
| `theme` | `"dark" \| "light" \| "system"` | `"dark"` | Glassmorphism theme mode |
| `glass` | `"subtle" \| "frosted" \| "crystal" \| "solid"` | `"frosted"` | Glass blur & surface intensity preset |
| `radius` | `"sm" \| "md" \| "lg" \| "pill"` | `"md"` | Corner radius preset |
| `size` | `"compact" \| "default" \| "comfortable"` | `"default"` | Spacing & typography density |
| `animation` | `"spring" \| "slide" \| "fade" \| "zoom" \| "bounce" \| "none"` | `"bounce"` | Entrance & exit animation style |
| `iconAnimation` | `"default" \| "subtle" \| "none" \| boolean` | `"default"` | Control animated SVG icon motion |
| `ambientGlow` | `boolean` | `true` | Semantic corner aura glow behind the icon |
| `richColors` | `boolean` | `false` | Apply subtle semantic tint to glass surface & border |
| `duration` | `number` | `4000` | Default auto-dismiss duration in ms (`Infinity` disables) |
| `visibleToasts` | `number` | `4` | Max visible toasts; overflow queues in FIFO order |
| `expand` | `boolean` | `false` | Stacked depth mode by default (fans open on hover/focus) |
| `showProgress` | `boolean` | `false` | Synchronized countdown progress bar |
| `progressPosition` | `"bottom" \| "top"` | `"bottom"` | Progress bar edge placement |
| `progressHeight` | `number` | `3` | Progress bar height in px |
| `closeButton` | `boolean` | `true` | Render accessible dismiss button |
| `closeButtonPosition` | `"top-right" \| "top-left" \| "floating"` | `"floating"` | Close button placement |
| `showCloseOnHover` | `boolean` | `true` | Reveal close button on hover or keyboard focus |
| `pauseOnHover` | `boolean` | `true` | Pause auto-dismiss timer while hovered |
| `pauseOnFocus` | `boolean` | `true` | Pause auto-dismiss timer while focused |
| `swipeToDismiss` | `boolean` | `true` | Enable pointer/touch swipe dismissal |
| `swipeDirections` | `Array<"left" \| "right" \| "up" \| "down">` | Position-based | Override allowed swipe directions |
| `preventDuplicates` | `boolean` | `false` | Deduplicate matching active toasts globally |
| `hotkey` | `string[]` | `["altKey", "KeyT"]` | Global keyboard shortcut to focus notifications |
| `sound` | `boolean` | `true` | Subtle synthesized Web Audio chime |
| `haptic` | `boolean` | `true` | Mobile `navigator.vibrate` haptic pulse |
| `onToastShow` | `(toast: ToastRecord) => void` | — | Callback fired when a toast becomes visible |
| `themeTokens` | `VetraThemeTokens` | — | Inline CSS custom property overrides |
| `icons` | `ToastIcons` | — | Global custom icons (`success`, `error`, `warning`, `info`, `loading`, `close`) |
| `classNames` | `ToastClassNames` | — | Granular slot class names (`toast`, `title`, `description`, `icon`, `actionButton`, `closeButton`, `progress`, etc.) |
| `toastOptions` | `ToastDefaultOptions` | — | Global & per-variant default options |
| `gap` / `offset` | `number` / `number \| string` | `12` / `20` | Stack gap and viewport offset |
| `portalContainer` | `HTMLElement \| null` | `document.body` | Custom React Portal mount target |

---

## Customization

### Inline Theme Tokens & Per-Variant Defaults

```tsx
<Toaster
  theme="dark"
  glass="crystal"
  radius="lg"
  animation="spring"
  showProgress
  progressPosition="top"
  themeTokens={{
    blur: 28,
    width: 400,
    success: "#10b981",
    error: "#f43f5e",
  }}
  toastOptions={{
    success: { duration: 2500 },
    error: { duration: 6000 },
  }}
/>
```

### CSS Custom Properties

Override any `--vt-*` variable directly in CSS:

```css
:root {
  --vt-blur: 24px;
  --vt-saturate: 195%;
  --vt-radius: 18px;
  --vt-width: 390px;
  --vt-success: #34d399;
  --vt-error: #fb7185;
  --vt-warning: #fbbf24;
  --vt-info: #38bdf8;
  --vt-loading: #a78bfa;
}
```

### Granular Slot Styling (`classNames`)

Style any internal element with Tailwind CSS or CSS Modules:

```tsx
<Toaster
  classNames={{
    toast: "shadow-2xl",
    title: "tracking-tight",
    description: "text-xs opacity-80",
    actionButton: "rounded-full",
    closeButton: "hover:scale-110",
  }}
/>
```

---

## Framework-Agnostic Core (`vetra-toast/core`)

Import the notification store and timer engine without pulling React into non-UI modules:

```ts
import { createToastStore, createToastApi, defaultToastStore } from "vetra-toast/core";

const store = createToastStore({ visibleToasts: 3, defaultDuration: 3500 });
const api = createToastApi(store);
api.success("Triggered outside React");
```

---

## Accessibility

- **Semantic Live Regions**: `error` and `warning` use `role="alert"` (`aria-live="assertive"`); `success`, `info`, and `loading` use `role="status"` (`aria-live="polite"`).
- **Keyboard Control**: Press `Alt+T` to focus active notifications, `Tab` through actions/close buttons with high-visibility focus rings, or press `Escape` to dismiss.
- **Tab Visibility Awareness**: Timers pause automatically when the browser tab goes hidden (`document.visibilitychange`) and resume when returning.
- **OS Preferences**: Automatic `@media (prefers-reduced-transparency: reduce)` solid surface fallback and `@media (prefers-reduced-motion: reduce)` gentle fade transitions.

---

## Author & License

Created by **[Mobarok](https://www.mobarok.me)** ([GitHub @immobarok](https://github.com/immobarok)).

Licensed under the [MIT License](https://github.com/immobarok/vetra-toast/blob/main/LICENSE).
