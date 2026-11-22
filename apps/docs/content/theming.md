# Theme Customization

Vetra Toast supports `dark`, `light`, and `system` themes out of the box, powered by CSS custom properties scoped on `[data-vt-toaster]`.

## Core CSS Custom Properties

| Token | Default | Purpose |
| :--- | :--- | :--- |
| `--vt-bg` | Theme-adaptive translucent RGBA | Frosted glass base color |
| `--vt-blur` | `22px` | Backdrop blur radius |
| `--vt-saturate` | `185%` | Backdrop saturation boost |
| `--vt-radius` | `18px` | Card border radius |
| `--vt-width` | `376px` | Max desktop card width |
| `--vt-border` | Translucent hairline | Card border color |
| `--vt-shadow` | Layered ambient shadow | Card elevation |
| `--vt-success` | `#34d399` (dark) / `#059669` (light) | Success semantic accent |
| `--vt-error` | `#fb7185` (dark) / `#e11d48` (light) | Error semantic accent |
| `--vt-warning` | `#fbbf24` (dark) / `#d97706` (light) | Warning semantic accent |
| `--vt-info` | `#38bdf8` (dark) / `#0284c7` (light) | Info semantic accent |
| `--vt-loading` | `#a78bfa` (dark) / `#6366f1` (light) | Loading spinner accent |

## Reduced Transparency & Motion

- `@media (prefers-reduced-transparency: reduce)` automatically switches surfaces to `--vt-bg-solid` and disables `backdrop-filter`.
- `@media (prefers-reduced-motion: reduce)` replaces directional spring slides with calm opacity fades.
