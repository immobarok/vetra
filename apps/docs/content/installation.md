# Installation & Setup

## Install Package

```bash
pnpm add vetra-toast
```

## Peer Dependencies

- `react`: `^18.0.0 || ^19.0.0` (React 19.3+ primary target)
- `react-dom`: `^18.0.0 || ^19.0.0`

## Import Stylesheet

Vetra Toast ships a self-contained CSS file (`vetra-toast/styles.css`) with zero Tailwind CSS or animation library requirements:

```tsx
import "vetra-toast/styles.css";
```

In Next.js App Router, you can import it in `app/layout.tsx` or via `@import "vetra-toast/styles.css";` in `app/globals.css`.
