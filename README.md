# Vetra Toast (`vetra-toast`)

Premium **glassmorphism** toast notification library for modern **React** and **Next.js** applications.

- **Frosted Glass UI**: Layered `backdrop-filter` blur, prismatic top specular edge, semantic aura glow, dark / light / system themes, and zero mandatory Tailwind CSS or animation dependencies.
- **Framework-Agnostic Core**: Predictable external store powered by `useSyncExternalStore` with reference-counted pause timers, FIFO queue management, duplicate prevention, and zero memory leaks.
- **Accessibility First**: Semantic `role="status"` / `role="alert"`, `aria-live`, keyboard focus pause, `Escape` dismissal, `prefers-reduced-motion`, and `prefers-reduced-transparency` fallbacks.
- **Next.js App Router Ready**: Ships with `"use client"` on the React entry, SSR-safe hydration mount, and zero top-level browser globals.
- **TypeScript First**: Strict end-to-end TypeScript definitions, tree-shakeable ESM + CJS outputs, and standalone `vetra-toast/styles.css`.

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
      <Toaster
        position="top-right"
        theme="dark"
        duration={4000}
        visibleToasts={4}
      />

      <button onClick={() => toast.success("Profile updated!")}>
        Save Profile
      </button>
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

Fire-and-forget rejections are handled internally so unhandled promise rejections never occur. Use `.unwrap()` when you need the original promise outcome:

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

### Custom React Content, Icons & Action Buttons

```tsx
toast.warning("File moved to trash", {
  description: "You can restore it within 30 days.",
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
| `radius` | `"sm" \| "md" \| "lg" \| "pill"` | `"lg"` | Corner radius preset |
| `size` | `"compact" \| "default" \| "comfortable"` | `"default"` | Spacing & typography density |
| `ambientGlow` | `boolean` | `true` | Toggle semantic corner aura glow |
| `themeTokens` | `VetraThemeTokens` | — | Override `--vt-*` CSS tokens inline via props |
| `animation` | `"spring" \| "slide" \| "fade" \| "zoom" \| "bounce" \| "none"` | `"spring"` | Entrance & exit animation style |
| `iconAnimation` | `"default" \| "subtle" \| "none" \| boolean` | `"default"` | Control animated SVG icon motion |
| `duration` | `number` | `4000` | Default auto-dismiss duration (ms) |
| `visibleToasts` | `number` | `4` | Max simultaneous visible toasts (overflow queues FIFO) |
| `expand` | `boolean` | `true` | Expanded list vs stacked depth mode (expands on hover/focus) |
| `pauseOnHover` | `boolean` | `true` | Pause auto-dismiss while hovering a toast |
| `pauseOnFocus` | `boolean` | `true` | Pause auto-dismiss while focus is inside a toast |
| `swipeToDismiss` | `boolean` | `true` | Pointer/touch swipe gesture to dismiss |
| `swipeDirections` | `SwipeDirection[]` | Position-based | Override allowed swipe directions (`"left" \| "right" \| "up" \| "down"`) |
| `showProgress` | `boolean` | `true` | Render synchronized progress bar |
| `progressPosition` | `"bottom" \| "top"` | `"bottom"` | Progress bar edge placement |
| `progressHeight` | `number` | `3` | Progress bar thickness (px) |
| `closeButton` | `boolean` | `true` | Render accessible close button |
| `closeButtonPosition` | `"top-right" \| "top-left" \| "floating"` | `"top-right"` | Close button placement |
| `showCloseOnHover` | `boolean` | `false` | Fade in close button on hover or keyboard focus |
| `preventDuplicates` | `boolean` | `false` | Deduplicate matching toasts and increment badge counter |
| `richColors` | `boolean` | `false` | Apply subtle semantic tint to glass surface and border |
| `icons` | `ToastIcons` | — | Global custom icons for `success`, `error`, `warning`, `info`, `loading`, and `close` |
| `classNames` | `ToastClassNames` | — | Granular slot class names (`toast`, `title`, `description`, `icon`, `actionButton`, `closeButton`, `progress`, etc.) |
| `hotkey` | `string[]` | `["altKey", "KeyT"]` | Global keyboard shortcut to focus notifications |
| `sound` | `boolean` | `false` | Optional subtle synthesized Web Audio chime |
| `haptic` | `boolean` | `false` | Optional mobile `navigator.vibrate` pulse |
| `onToastShow` | `(toast: ToastRecord) => void` | — | Callback fired whenever a toast becomes visible |
| `toastOptions` | `ToastDefaultOptions` | — | Global & per-variant default options (e.g., `error: { duration: 6000 }`) |
| `gap` | `number` | `12` | Gap between expanded toasts (px) |
| `offset` | `number \| string` | `20` | Distance from viewport edge |
| `portalContainer` | `HTMLElement \| null` | `document.body` | Custom React portal mount target |

---

## Theme Customization (CSS Variables)

Override any `--vt-*` custom property in your stylesheet:

```css
:root {
  --vt-blur: 24px;
  --vt-saturate: 190%;
  --vt-radius: 20px;
  --vt-width: 390px;
  --vt-success: #34d399;
  --vt-error: #fb7185;
  --vt-warning: #fbbf24;
  --vt-info: #38bdf8;
  --vt-loading: #a78bfa;
}
```

---

## Next.js App Router Integration

Mount `<Toaster />` directly inside `app/layout.tsx` (Server Component) and import `"vetra-toast/styles.css"` in `app/globals.css` or `app/layout.tsx`:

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

## React + Vite Integration

Import `vetra-toast/styles.css` in `src/main.tsx` and mount `<Toaster />` in `src/App.tsx`. See [`examples/react-vite`](./examples/react-vite) for a complete runnable starter.

---

## Accessibility

- Error and warning toasts announce with `role="alert"` (`aria-live="assertive"`); success, info, and loading announce with `role="status"` (`aria-live="polite"`).
- Focusing a toast or any button inside it pauses the countdown timer automatically; pressing `Escape` dismisses the focused toast.
- Automatic `@media (prefers-reduced-transparency: reduce)` solid surface fallback and `@media (prefers-reduced-motion: reduce)` gentle fade transitions.

---

## Troubleshooting

- **Styles missing?** Ensure `import "vetra-toast/styles.css";` (or `@import "vetra-toast/styles.css";` in CSS) is loaded once.
- **No blur visible?** Check that colorful/textured content sits behind the toast and OS "Reduce Transparency" is not enabled.
- **Multiple toasts not appearing?** Check `<Toaster />` is rendered once and adjust `visibleToasts` if you expect more simultaneous items.

---

## Monorepo Structure

```text
packages/react/       # Published npm package ("vetra-toast")
apps/playground/      # Next.js 16 + Tailwind CSS v4 interactive playground + Playwright E2E
apps/docs/            # Interactive documentation site
examples/react-vite/  # React 19 + Vite 8 integration example
examples/nextjs-app/  # Next.js 16 App Router integration example
```

## Development Scripts

```bash
pnpm install
pnpm build       # Build all packages, apps, and examples via Turborepo
pnpm test        # Run Vitest unit, integration, SSR, and axe-core tests
pnpm test:e2e    # Run Playwright E2E tests against Next.js playground
pnpm typecheck   # Type-check all workspaces with TypeScript 7
pnpm lint        # Run Biome formatting and lint checks
```

## License

[MIT](./LICENSE)
