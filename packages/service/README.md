# @forma-mf/service

Optional host services for Forma: HTTP, I18n, Store, Logger, and `installServices`.

## Install

```sh
npm install @forma-mf/service cordis
```

```ts
import {createHttp, createStore, installServices} from '@forma-mf/service';

const disposeServices = installServices(forma.root, {
    http: createHttp({baseUrl: location.origin}),
    store: createStore(),
});
```

Read the [Forma guide](https://github.com/geek-lu/Forma#readme) for service contracts.
