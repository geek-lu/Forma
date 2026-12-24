# Installation

This chapter explains how to use Forma in an existing project. Read the publication status first, because it changes which commands actually work today.

## Current publication status

All Forma packages in this repository are private workspace packages:

- `packages/runtime/package.json`, `packages/loader/package.json`, `packages/slot/package.json`, `packages/react/package.json`, and `packages/service/package.json` each declare `"private": true` and version `0.1.0`.
- They depend on each other through pnpm's `workspace:*` protocol, and their `exports` point at build output (`./dist/index.js` and `./dist/index.d.ts`).
- No `@forma/*` package from this repository is published to the npm registry.

The npm command below is therefore the **intended post-release path**. It does not work today; it is documented so the dependency set is clear.

## Target dependency set

| Package | Why the host needs it |
| --- | --- |
| `@forma/runtime` | `createForma` and the runtime types |
| `@forma/react` | `FormaProvider`, `Manifest`, `Slot` |
| `@forma/slot` | Slot types and the Cordis module augmentation for `ctx.slot` |
| `@forma/service` | Optional host services: HTTP, Store, Logger, `installServices` |
| `cordis` | The plugin kernel; Forma pins `4.0.0-rc.15` |
| `react` and `react-dom` | Peer dependencies of `@forma/react` (`^19.0.0`); the playground uses `^19.3.1` |

`@forma/loader` is also part of the workspace, but it is installed transitively as a dependency of `@forma/runtime` and `@forma/react`. Hosts normally do not list it.

## Installing from npm after publication

Once the packages are published, the intended command is:

```sh
npm install @forma/runtime @forma/react @forma/slot @forma/service cordis@4.0.0-rc.15 react react-dom
```

This is not available yet. Publishing would require removing `"private": true`, replacing the `workspace:*` ranges, building `dist` for every package, and publishing in dependency order (`@forma/loader` and `@forma/slot` first, then `@forma/runtime`, `@forma/react`, `@forma/service`). None of that has been done in this repository.

## Consuming the workspace today

Until publication, consume Forma from inside its pnpm workspace. This is how `examples/playground` does it.

### 1. Build the library packages

Package `exports` resolve to `dist`, so the libraries must be compiled before a host imports them. From the repository root:

```sh
pnpm install
pnpm --filter @forma/playground run build:packages
```

`build:packages` runs each workspace library's `build` script (`tsc -p tsconfig.json`) for `@forma/slot`, `@forma/service`, `@forma/loader`, `@forma/runtime`, and `@forma/react`. Running `pnpm build` also triggers this through the playground's `prebuild` hook.

### 2. Add your host to the workspace

Add your host package directory to `pnpm-workspace.yaml` (for example `apps/*`) and declare Forma dependencies with the `workspace:*` protocol:

```yaml
packages:
  - 'packages/*'
  - 'examples/playground'
  - 'examples/ui'
  - 'examples/plugins/*/*'
  - 'apps/*'
```

```json
{
  "name": "@acme/host",
  "private": true,
  "type": "module",
  "dependencies": {
    "@forma/runtime": "workspace:*",
    "@forma/react": "workspace:*",
    "@forma/slot": "workspace:*",
    "@forma/service": "workspace:*",
    "cordis": "4.0.0-rc.15",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  }
}
```

Then run `pnpm install` at the repository root to link the new package. Plain `npm install` in a separate project cannot consume these packages, and a `file:` link is not a drop-in substitute: the Forma packages depend on each other through `workspace:*` and expose built `dist` files.

As a starting point, copy the structure of `examples/playground`; it shows the full host wiring, Vite configuration, and plugin loading.

## Smallest host wiring

The following host uses Forma directly without the playground's router or UI kit. It assumes a SystemJS-capable loader provides the global `System` and that the referenced plugin has been built into a reachable, versioned entry (see [Plugins](./plugins.md)).

### Create the runtime and install host services

```tsx
// src/main.tsx
import {FormaProvider, Manifest, Slot} from '@forma/react';
import {createForma} from '@forma/runtime';
import {createHttp, createStore, installServices} from '@forma/service';
import {createRoot} from 'react-dom/client';

declare const System: {import(url: string): Promise<unknown>};

const entryPolicy = {
    baseUrl: new URL('.', document.baseURI).href,
    allowedOrigins: [location.origin],
};

const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy,
});

const disposeServices = installServices(forma.root, {
    http: createHttp({baseUrl: location.origin}),
    events: forma.root.events,
    store: createStore(),
});
```

- `createForma` accepts `importModule`, `entryPolicy`, and an optional `topLevelServices`. It creates the root Cordis `Context`, a Slot service bound to that root, and the Loader (`packages/runtime/src/Forma.ts`).
- `importModule(entry)` receives a resolved absolute entry URL and must return the loaded module namespace. The playground implements it with SystemJS in `examples/playground/src/remote.ts`; that function also registers shared modules (`react`, `react/jsx-runtime`, `react/jsx-dev-runtime`, `@forma/react`, `@forma-example/ui`) once and clears failed SystemJS imports so a retry can succeed.
- `entryPolicy.baseUrl` must be an absolute `http` or `https` URL, and every plugin entry origin must appear in `allowedOrigins`. Leading-slash entries such as `/plugins/hello/1.0.0/index.js` are resolved against `baseUrl`, keeping any deployment path prefix. See [Manifests](./manifests.md).
- Forma does not install `http`, `store`, `router`, `events`, or `logger`. The host chooses them and provides them explicitly with `installServices`. The default top-level service names are `http`, `events`, `store`, `router`, `slot`, and `logger` (`packages/loader/src/business.ts`). Passing `topLevelServices` replaces that list rather than extending it.

### Render the React root with a manifest and a slot

```tsx
const manifest = {
    plugins: {
        hello: {
            name: 'hello',
            version: '1.0.0',
            entry: '/plugins/hello/1.0.0/index.js',
        },
    },
};

createRoot(document.getElementById('root')!).render(
    <FormaProvider forma={forma}>
        <Manifest value={manifest} fallback={<p>Loading plugins...</p>}>
            <Slot name="page" />
        </Manifest>
    </FormaProvider>,
);
```

- `FormaProvider forma={forma}` exposes `forma.slot` and the host's `applyManifest` to the React adapter. The provider also accepts a `slot` prop when you only need to render slots without manifests (`packages/react/src/provider.tsx`).
- `Manifest` accepts either `value` (an object with `plugins` and an optional `revision`) or `load` (an async function receiving an `AbortSignal`). When `revision` is omitted, the component assigns the next revision for this host automatically. It merges its plugin list with any parent `Manifest` and submits the result to `forma.applyManifest` (`packages/react/src/manifest.tsx`).
- `Slot name="page"` renders every component that loaded plugins registered under `page`, passing along any extra props. Plugins in this example must call `ctx.slot.register('page', Component)`.

### Tear down cleanly

```ts
await forma.dispose();      // disposes all plugin Fibers, the Loader, and the root Context
await disposeServices();     // removes services installed with installServices
```

`installServices` returns an async disposer that removes bindings in reverse order and is safe to call more than once. `forma.dispose` refuses manifest applications after disposal. The playground performs both steps in its hot-reload cleanup (`examples/playground/src/main.tsx`).

## Host integration checklist

1. Build the workspace libraries with `pnpm --filter @forma/playground run build:packages`.
2. Add the workspace dependencies and run `pnpm install` at the repository root.
3. Create the runtime with `createForma({importModule, entryPolicy})` and keep the returned `forma` instance for the lifetime of the app.
4. Install the host services plugins will inject.
5. Render `Slot` components inside a `FormaProvider` and a `Manifest` (or call `forma.applyManifest` yourself).
6. Serve plugin entries that match the manifest `entry` paths and origins; register the shared modules those bundles externalize.
7. Dispose Forma and the services on teardown or hot reload.
