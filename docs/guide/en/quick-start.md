# Quick Start

This chapter gets the repository running locally: install dependencies, start the example host (the playground), and run the test suite.

## Prerequisites

- **Node.js 22 or newer.** The CI workflow uses Node 22 (`.github/workflows/deploy-pages.yml`).
- **pnpm 12 or newer.** The root `package.json` pins `pnpm@12.30.1` through `packageManager` and `devEngines`; CI installs pnpm `12.30.1`.
- A modern browser for the demo, and Git to clone the repository.

## Install dependencies with pnpm

```sh
git clone <repository-url> Forma
cd Forma
pnpm install
```

The repository is a pnpm workspace. `pnpm-workspace.yaml` includes `packages/*`, `examples/playground`, `examples/ui`, and `examples/plugins/*/*`, and the packages reference each other through the `workspace:*` protocol.

Use pnpm for installation and scripts:

- `pnpm install` installs and links the whole workspace from `pnpm-lock.yaml`. CI uses `pnpm install --frozen-lockfile`.
- `npm install` is not supported for this repository: npm cannot resolve the `workspace:*` dependency protocol, and the root scripts delegate to pnpm. The documented commands are therefore `pnpm install`, `pnpm dev`, `pnpm build`, and `pnpm test`. The npm-style forms `npm run dev`, `npm run build`, and `npm run test` only shell out to pnpm from the root scripts, so they still require pnpm and a successful `pnpm install` first.

## Run the development server

```sh
pnpm dev
```

The root `dev` script runs `pnpm --filter @forma/playground dev`. The playground's `predev` hook first runs `build:plugins`, which:

1. builds the workspace libraries with TypeScript (`@forma/slot`, `@forma/service`, `@forma/loader`, `@forma/runtime`, `@forma/react`);
2. builds every plugin under `examples/plugins/*/*` with Webpack into `examples/cdn/plugins/<plugin-id>/<version>/index.js`.

Vite then serves the playground. Open the URL it prints. In development the playground serves `/plugins/*` directly from `examples/cdn` through a middleware defined in `examples/playground/vite.config.ts`.

## Build and test

```sh
# Type-check and bundle the playground plus every plugin it loads
pnpm build

# Run the Vitest suite across the repository
pnpm test

# Serve the production build locally after pnpm build
pnpm --filter @forma/playground preview
```

- `pnpm build` runs `pnpm --filter @forma/playground build`. The playground's `prebuild` hook rebuilds the libraries and plugins, then `build` runs `tsc -p tsconfig.json` for type checking and `vite build`. The output lands in `examples/playground/dist`, with plugin entries embedded under `dist/plugins` and a `404.html` copied from `index.html`.
- `pnpm test` runs `pnpm exec vitest run` from the repository root. The suite covers slot ownership, React mounting, dependency activation, manifest replacement and rollback, business service contracts, HTTP services, and disposal.

## What the playground demonstrates

The playground in `examples/playground` is a working host, not a toy:

- **A persistent shell.** `src/pages/layout.tsx` applies `src/manifests/shared.json` and renders the `root` and `overlays` slots. The `app` plugin registers the admin shell into `root`.
- **Route-level manifests.** `src/pages/home.tsx` applies `home.json`; `src/pages/order.tsx` and `src/pages/placeholder.tsx` load their manifests asynchronously with `<Manifest load={...}>`. Navigating between routes installs and disposes route-scoped plugins.
- **An order flow split across plugins.** `order-list` renders rows and a nested `order-actions` slot; `order-actions` calls `ctx.business.orderDetail.open(orderNumber)`; the `order-detail` plugin provides that service and registers the floating drawer into `overlays`.
- **Shared host services.** `src/services.ts` installs `http`, `events`, `store`, and `router` on the Forma root context and installs the logger exporter. Plugins consume them through `inject`.
- **Versioned remote entries.** Plugins are loaded from `examples/cdn/plugins` through SystemJS; `src/remote.ts` registers the shared modules (`react`, `react/jsx-runtime`, `react/jsx-dev-runtime`, `@forma/react`, `@forma-example/ui`) before importing any entry.
- **Visible Slot boundaries.** `src/main.tsx` sets `globalThis.dev = true`, so every Slot registration is outlined and labeled in development and production builds.
- **Hooks for integration testing.** `examples/playground/tests` exercises the host and plugin contracts with Vitest.

## Where to go next

- Integrating Forma into your own project: [Installation](./installation.md).
- Understanding the runtime: [Architecture](./architecture.md).
- Authoring a plugin: [Plugins](./plugins.md).
- Publishing the demo: [Deploy](./deploy.md).
