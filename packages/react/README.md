# vetra-toast

Premium glassmorphism toast notification library for modern React and Next.js applications.

## Install

```bash
npm install vetra-toast
```

## Usage

```tsx
import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" duration={4000} visibleToasts={4} />
      <button onClick={() => toast.success("Profile updated!")}>Notify</button>
    </>
  );
}
```

## Features

- Frosted glassmorphism UI with dark, light, and system themes
- `success`, `error`, `warning`, `info`, `loading`, `promise`, `custom`, `update`, `dismiss`, `dismissAll`
- 6 positions + responsive mobile layout
- Synchronized progress bar, pause on hover, pause on focus, pause on background tab, swipe-to-dismiss
- Stacking + FIFO queue management + duplicate prevention
- Accessible (`role="alert"` / `role="status"`, `Escape` dismiss, reduced motion & reduced transparency)
- SSR-safe & Next.js App Router compatible (`"use client"` included)
- Zero runtime dependencies

## License

MIT
