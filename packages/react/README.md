# Vetra Toast

Premium glassmorphism toast notifications for React & Next.js. Zero runtime dependencies.

[![npm version](https://img.shields.io/npm/v/vetra-toast?color=38bdf8&style=flat-square)](https://www.npmjs.com/package/vetra-toast)
[![Live Playground](https://img.shields.io/badge/Live-Playground-0ea5e9?style=flat-square)](https://vetra-toast.vercel.app/)
[![License: MIT](https://img.shields.io/badge/license-MIT-a78bfa?style=flat-square)](https://github.com/immobarok/vetra-toast/blob/main/LICENSE)

## Install

```bash
npm install vetra-toast
```

## Quick Start

```tsx
import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" />
      <button onClick={() => toast.success("Profile updated!")}>
        Show Toast
      </button>
    </>
  );
}
```

## Usage

```ts
toast("Default notification");
toast.success("Saved!", { description: "Your changes are live." });
toast.error("Something went wrong");
toast.warning("Storage almost full");
toast.info("New update available");

toast.promise(saveData(), {
  loading: "Saving...",
  success: "Saved!",
  error: "Failed to save",
});

toast.dismissAll();
```

## Docs & Playground

- **Live Playground**: https://vetra-toast.vercel.app/
- **Full Documentation & API**: https://github.com/immobarok/vetra-toast

## License

MIT © [Mobarok](https://www.mobarok.me)
