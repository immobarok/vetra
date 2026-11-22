# Contributing to Vetra Toast

Thank you for contributing to **Vetra Toast**!

## Prerequisites

- Node.js `>=20.19.0` (LTS recommended)
- pnpm `>=12.0.0`

## Getting Started

```bash
pnpm install
pnpm build
pnpm test
```

## Quality Checks

Before opening a pull request, ensure all checks pass:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
pnpm --filter vetra-toast test:exports
pnpm test:e2e
```

## Guidelines

- Keep `packages/react/src/core/` free of React runtime dependencies and browser globals.
- Maintain strict TypeScript without `any`.
- Follow Biome formatting and accessibility lint rules.
- Add unit, integration, or E2E tests for every new feature or bug fix.
