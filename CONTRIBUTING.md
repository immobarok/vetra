# Contributing to Vetra Toast

Thank you for your interest in contributing to **Vetra Toast**! Whether you are fixing a bug, adding a feature, improving accessibility, reducing bundle size, or enhancing the docs and playground, every contribution is welcome.

Please read our [Code of Conduct](./CODE_OF_CONDUCT.md) before participating.

---

## Ways to Contribute

- **Report bugs** using the [Bug Report template](https://github.com/immobarok/vetra-toast/issues/new?template=bug_report.yml).
- **Propose features** using the [Feature Request template](https://github.com/immobarok/vetra-toast/issues/new?template=feature_request.yml).
- **Pick up open issues** labeled `good first issue` or `help wanted`.
- **Improve documentation & examples** in `README.md`, `apps/playground/src/app/docs`, or `examples/`.

---

## Prerequisites

- **Node.js** `>= 20.19.0` (LTS recommended)
- **pnpm** `>= 12.0.0` (`corepack enable` or `npm i -g pnpm`)

---

## Local Setup

1. **Fork** the repository on GitHub and **clone** your fork:

   ```bash
   git clone https://github.com/<your-username>/vetra-toast.git
   cd vetra-toast
   ```

2. **Install dependencies**:

   ```bash
   pnpm install
   ```

3. **Build the library and start the interactive playground**:

   ```bash
   pnpm build
   pnpm dev
   ```

   Open `http://localhost:3100` for the Playground and `http://localhost:3100/docs` for the Documentation site.

4. **Create a feature branch** from `main`:

   ```bash
   git checkout -b feat/your-feature-name
   # or: fix/short-bug-description
   ```

---

## Monorepo Structure

```text
packages/react/       # Published npm package ("vetra-toast" + "vetra-toast/core")
apps/playground/      # Next.js 16 interactive playground, /docs site, and Playwright E2E
examples/react-vite/  # React + Vite integration example
examples/nextjs-app/  # Next.js App Router integration example
```

---

## Quality Checks

Before opening a Pull Request, make sure every check passes from the repo root:

```bash
pnpm verify           # Runs lint, typecheck, build, and unit/component/a11y tests
pnpm test:exports     # Verifies ESM, CJS, "use client", CSS, and zero-React core exports
pnpm test:e2e         # Optional: Playwright end-to-end tests against the playground
```

To auto-fix formatting or lint issues with Biome:

```bash
pnpm lint:fix
```

---

## Engineering Guidelines

- **Zero runtime dependencies**: `packages/react/package.json` must remain free of runtime `dependencies`.
- **Framework-agnostic core**: Keep `packages/react/src/core/` free of React imports and browser globals.
- **Tree-shaking & bundle size**: Annotate top-level pure helper/singleton calls with `/* @__PURE__ */` and avoid bloating the minified bundle or CSS.
- **Strict TypeScript**: Avoid `any` and keep exported types clean and well-documented.
- **Accessibility**: Preserve ARIA live regions (`role="alert"` / `role="status"`), keyboard shortcuts (`Alt+T` / `Esc`), and `prefers-reduced-motion` / `prefers-reduced-transparency` behavior.
- **Tests**: Add unit, component, SSR, or a11y tests (`packages/react/tests/`) for every bug fix or new feature.

---

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/) for clear changelogs:

- `feat:` — new feature (e.g. `feat: add unstyled toast mode`)
- `fix:` — bug fix (e.g. `fix: keep ToastItem memo stable across renders`)
- `perf:` — bundle size or runtime performance improvement
- `docs:` — README, docs site, or example changes
- `test:` — adding or updating tests
- `chore:` — tooling, CI, or dependency updates

---

## Submitting a Pull Request

1. Push your branch to your fork:
   ```bash
   git push origin feat/your-feature-name
   ```
2. Open a Pull Request against `main` and complete the PR checklist.
3. Wait for GitHub Actions CI (`verify` + `e2e`) to pass and respond to review feedback.

Thank you for helping make **Vetra Toast** better!
