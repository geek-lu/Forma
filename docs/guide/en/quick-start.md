# Quick Start

This chapter shows how to use Forma in your own React project through npm packages. You do not need to download or clone this repository.

## Requirements

- Node.js 22 or newer.
- npm 10+ or pnpm 12+.
- React 19 and React DOM 19 (official peer dependencies; see the [FAQ](./faq.md) for manual React 16.14–18 compatibility).
- An ESM-aware bundler such as Vite.
- SystemJS 6 if the host loads `System.register` plugin bundles.

## 1. Install the packages

```sh
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

Install `@forma-mf/slot` explicitly when you author plugins and need the `ctx.slot` type augmentation:

```sh
npm install @forma-mf/slot
```

## 2. Create the runtime

```ts
import {createForma} from '@forma-mf/runtime';

declare const System: {import(url: string): Promise<unknown>};

export const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy: {
        baseUrl: new URL('.', document.baseURI).href,
        allowedOrigins: [location.origin],
    },
});
```

`createForma` creates the Cordis root context, the Slot service, and the loader. The `importModule` callback receives a resolved entry URL; when SystemJS is available globally, `System.import(entry)` is enough. See [Installation](./installation.md) for registering the shared modules used by remote plugin bundles.

## 3. Render a manifest and slot in React

```tsx
import {createRoot} from 'react-dom/client';
import {FormaProvider, Manifest, Slot} from '@forma-mf/react';
import {forma} from './forma';

const manifest = {
    plugins: {
        // 'my-plugin': {name: 'my-plugin', version: '1.0.0', entry: '/plugins/my-plugin/1.0.0/index.js'},
    },
};

createRoot(document.getElementById('root')!).render(
    <FormaProvider forma={forma}>
        <Manifest value={manifest} fallback={<p>Loading plugins…</p>}>
            <Slot name="page" />
        </Manifest>
    </FormaProvider>,
);
```

The manifest selects the plugins to activate. Each plugin entry is a versioned remote bundle that builds a Cordis plugin and registers its UI into Slots such as `page`. See [Manifests](./manifests.md) and [Build a Plugin](./plugins.md).

## 4. Add optional host services

The runtime does not force HTTP, Store, Router, or other capabilities on the host. Install only the services your plugins inject:

```ts
import {createHttp, createStore, installServices} from '@forma-mf/service';

const disposeServices = installServices(forma.root, {
    http: createHttp({baseUrl: location.origin}),
    events: forma.root.events,
    store: createStore(),
});
```

`slot` is provided by `createForma`. Internationalization is opt-in as well: pass `i18n: {locale: 'en', fallbackLocale: 'en'}` to `createForma`, then plugins register their own namespaces through `ctx.i18n`. See [Services](./services.md) for the full service contracts.

## Next steps

- [Installation](./installation.md) — the complete npm dependency set and host wiring.
- [Architecture](./architecture.md) — manifests, loaders, Cordis Fibers, Slots, and services.
- [Build a Plugin](./plugins.md) — package layout, Webpack output, `inject`, Slots, and business services.
- [Services](./services.md) — HTTP, I18n, Store, Logger, Router, and business service boundaries.

## Run the official playground locally

Cloning the repository is only needed to browse the source, run the full operations-console demo, or contribute to Forma. Node.js 22+ and pnpm 12+ are required:

```sh
git clone https://github.com/geek-lu/Forma.git
cd Forma
pnpm install
pnpm dev
```

The playground builds every example plugin into `examples/cdn/plugins` and serves the Vite app. Run `pnpm build` to type-check and bundle the site, and `pnpm test` to execute the complete test suite.
