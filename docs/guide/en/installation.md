# Use in Your Project

This chapter explains how to add Forma to an existing React project using npm packages. You do not need to download or clone this repository.

## Requirements

- **Node.js 22 or newer.**
- **React 19 and React DOM 19.** `@forma-mf/react` declares both as peer dependencies. Add manual compatibility for React 16.14–18 according to the [FAQ](./faq.md).
- **An ESM-aware bundler** such as Vite.
- **SystemJS 6 or a compatible module loader** if the host loads the versioned `System.register` plugin bundles used by the examples.

## Install packages

```sh
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

Install `@forma-mf/slot` directly when you author plugins and need the `ctx.slot` type augmentation:

```sh
npm install @forma-mf/slot
```

| Package | Why the host needs it |
| --- | --- |
| `@forma-mf/runtime` | `createForma`, host runtime, manifest application |
| `@forma-mf/react` | `FormaProvider`, `Manifest`, `Slot` |
| `@forma-mf/service` | Optional host services: HTTP, I18n, Store, Logger, `installServices` |
| `@forma-mf/slot` | Slot types and `ctx.slot` augmentation when authoring plugins |
| `cordis` | Plugin kernel, pinned to `4.0.0-rc.15` |
| `react`, `react-dom` | Host UI and peer dependencies of `@forma-mf/react` |

`@forma-mf/loader` is installed transitively by `@forma-mf/runtime` and `@forma-mf/react`; hosts normally do not list it directly. All Forma packages are ESM, ship TypeScript declarations, and declare `"type": "module"`. Keep one React copy in the application (the officially supported version is React 19; see the FAQ for older-version compatibility; with Vite, use `resolve.dedupe: ['react', 'react-dom']`).

## Smallest host wiring

The following host uses Forma directly without the playground's router or UI kit. It assumes a SystemJS-capable loader provides the global `System` and that the referenced plugin has been built into a reachable, versioned entry (see [Plugins](./plugins.md)).

### Create the runtime and install host services

```tsx
// src/main.tsx
import {FormaProvider, Manifest, Slot} from '@forma-mf/react';
import {createForma} from '@forma-mf/runtime';
import {createHttp, createStore, installServices} from '@forma-mf/service';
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
- `importModule(entry)` receives a resolved absolute entry URL and must return the loaded module namespace. The playground implements it with SystemJS in `examples/playground/src/remote.ts`; that function also registers shared modules (`react`, `react/jsx-runtime`, `react/jsx-dev-runtime`, `@forma-mf/react`, `@forma-example/ui`) once and clears failed SystemJS imports so a retry can succeed.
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

1. Add the npm dependencies above to your host `package.json` and install them.
2. Keep every `@forma-mf/*` package on the same version; `@forma-mf/loader` arrives transitively.
3. Create the runtime with `createForma({importModule, entryPolicy})` and keep the returned `forma` instance for the lifetime of the app.
4. Install the host services plugins will inject.
5. Render `Slot` components inside a `FormaProvider` and a `Manifest` (or call `forma.applyManifest` yourself).
6. Serve plugin entries that match the manifest `entry` paths and origins; register the shared modules those bundles externalize.
7. Dispose Forma and the services on teardown or hot reload.
