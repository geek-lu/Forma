# @forma/runtime

Lifecycle-first runtime composition foundation for React micro-frontends: `createForma` assembles the Cordis root context, Slot service, optional I18n service, and manifest loader.

## Install

```sh
npm install @forma/runtime @forma/react @forma/service cordis@4.0.0-rc.15 react react-dom
```

## Usage

```ts
import {createForma} from '@forma/runtime';

declare const System: {import(url: string): Promise<unknown>};

export const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy: {
        baseUrl: new URL('.', document.baseURI).href,
        allowedOrigins: [location.origin],
    },
});
```

Read the [Forma guide](https://github.com/geek-lu/Forma#readme) for manifests, plugins, services, and deployment.
