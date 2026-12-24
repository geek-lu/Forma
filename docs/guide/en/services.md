# Services

Forma's runtime installs only the Slot service. Everything else a plugin can depend on (`http`, `store`, `router`, `events`, `logger`, or host-defined capabilities) is provided explicitly by the host on the root Context. `@forma-mf/service` bundles the optional utilities the playground uses.

## Installing host services explicitly

`installServices(root, bindings)` from `packages/service/src/install.ts` provides each entry of `bindings` on the root Context with `root.provide(name, value)`. It returns an async disposer that removes the bindings in reverse order exactly once, so repeated calls are safe.

```ts
import {createHttp, createStore, installLogger, installServices} from '@forma-mf/service';
import type {Context} from 'cordis';

export function installHostServices(root: Context) {
    const disposeLogger = installLogger(root);
    const disposeServices = installServices(root, {
        http: createHttp({baseUrl: location.origin}),
        events: root.events,
        store: createStore(),
    });

    return async () => {
        disposeLogger();
        await disposeServices();
    };
}
```

This mirrors `examples/playground/src/services.ts`, which additionally provides a `router` adapter. The default top-level service names recognized by the Loader are `http`, `events`, `store`, `router`, `slot`, and `logger` (`DEFAULT_TOP_LEVEL_SERVICES`). A name that is not in that list (`topLevelServices` can replace the list) is treated as a business service name when plugins inject or provide it.

| Name | Kind in the playground | Provided by |
| --- | --- | --- |
| `slot` | Top-level | Forma itself (`new SlotService(root, 'slot', {exclusive: ['root']})`) |
| `http` | Top-level | `createHttp` from `@forma-mf/service` |
| `store` | Top-level | `createStore` (the playground seeds a shared order store) |
| `router` | Top-level | A host adapter around React Router (see below); not exported by `@forma-mf/service` |
| `events` | Top-level | Cordis's built-in event service, `root.events` |
| `logger` | Top-level | Cordis's built-in logger service, `root.logger`; `installLogger` attaches an output exporter |

## HTTP: createHttp

`createHttp(options?)` (`packages/service/src/http.ts`) returns a small typed wrapper around `fetch`:

```ts
export type HttpOptions = {
    baseUrl?: string | URL;
    fetch?: typeof globalThis.fetch;
    transport?: (request: HttpRequest) => Promise<HttpResponse>;
    requestInterceptors?: readonly HttpRequestInterceptor[];
    responseInterceptors?: readonly HttpResponseInterceptor[];
};

export type HttpService = {
    request<T = unknown>(url: string, options?: HttpRequestOptions): Promise<T>;
    get<T = unknown>(url: string, options?: Omit<HttpRequestOptions, 'method' | 'body'>): Promise<T>;
    post<T = unknown>(url: string, body?: BodyInit | null, options?: Omit<HttpRequestOptions, 'method' | 'body'>): Promise<T>;
};
```

`HttpRequest` is `{url, method, headers: Headers, body?, signal?}`; `HttpRequestOptions` is `{method?, headers?, body?, signal?}`. Relative URLs are resolved with `new URL(url, baseUrl)` when `baseUrl` is set. The default transport calls `fetch` and parses the response: `204` yields `null`, a JSON content type is parsed with `response.json()`, and anything else with `response.text()`. The parsed HTTP status is not interpreted: non-2xx responses do not throw by themselves, and response interceptors decide what counts as a business error.

```ts
import {createHttp} from '@forma-mf/service';

type Order = {orderNumber: string; amount: number};

const http = createHttp({
    baseUrl: 'https://api.example.com/',
    requestInterceptors: [
        request => {
            request.headers.set('x-client', 'forma-host');
            return request;
        },
    ],
    responseInterceptors: [
        response => {
            if (response.status === 401) throw new Error('Unauthorized');
            return response;
        },
    ],
});

const order = await http.get<Order>('/orders/A-001');
const created = await http.post<Order>('/orders', JSON.stringify({orderNumber: 'A-002'}), {
    headers: {'content-type': 'application/json'},
});
```

- Request interceptors receive and return an `HttpRequest`; they may replace the URL, method, headers, body, or signal.
- Response interceptors receive an `HttpResponse` (`{status, statusText, headers, data, raw?}`). `request` returns `result.data` when the final value still looks like an `HttpResponse` (`status` and `data` present), and returns the interceptor's value as-is when it transforms the response into something else. The service tests in `packages/service/tests/service.test.ts` demonstrate this.
- Pass `transport` (or `fetch`) to replace the network layer entirely, which is useful in tests or non-browser hosts.

Plugins consume it through `inject`. `@forma-mf/service` does not augment the Cordis `Context` type, so a plugin types the top-level services it uses (the playground plugins intersect `Context` with the shape they need):

```ts
import type {Context} from 'cordis';

type Order = {orderNumber: string; amount: number};
type LoaderContext = Context & {
    http: {get<T>(url: string): Promise<T>};
};

export const name = 'orders-loader';
export const inject = ['slot', 'http'];

export function apply(ctx: LoaderContext) {
    const loadOrder = (orderNumber: string) =>
        ctx.http.get<Order>('/orders/' + encodeURIComponent(orderNumber));

    // Call loadOrder from a registered Slot view or a business service method.
}
```

The playground's `order-detail` plugin (`examples/plugins/orders/order-detail/src/service.ts`) uses `ctx.http.get` with the manifest's `apiBaseUrl` config and falls back to cached store data first.

## Store: createStore

`createStore()` (`packages/service/src/store.ts`) returns an in-memory, non-React key-value store:

| Method | Behaviour |
| --- | --- |
| `get<T>(key)` | Returns the value or `undefined` |
| `set<T>(key, value)` | Stores the value; if the previous value is `Object.is`-equal, nothing is notified |
| `delete(key)` | Removes the key and notifies only if it existed |
| `subscribe(listener)` | Registers a `() => void` listener and returns an unsubscribe function |
| `namespace(name)` | Returns a store view whose keys are prefixed with `name + '.'`, sharing the same data and subscriptions |
| `listenerCount()` | Counts subscriptions whose prefix starts with this view's prefix |

There is no persistence and no React dependency. Subscribers are notified with no arguments when a key under their prefix changes, so React components typically read the value again through `useSyncExternalStore`.

```ts
import {createStore} from '@forma-mf/service';

const store = createStore();
const orders = store.namespace('orders');

const unsubscribe = store.subscribe(() => {
    console.log('store changed; current order:', orders.get('A-001'));
});

const order = {status: 'pending'};
orders.set('A-001', order);             // notifies subscribers
orders.set('A-001', order);             // Object.is-equal value: no notification
console.log(store.get('orders.A-001')); // same entry through the root store
orders.delete('A-001');                 // notifies subscribers
unsubscribe();
```

Because `set` compares values with `Object.is`, mutating an object in place and setting it again will not notify anyone; assign a new value instead. Use `namespace` to keep feature keys apart, and unsubscribe when the component or Fiber that subscribed goes away.

In the playground, the host creates a store seeded with demo orders (`examples/playground/src/data/orders.ts`) and plugins read and subscribe to it, for example `home-kpis` (`examples/plugins/dashboard/home-kpis/src/index.tsx`) computes KPIs from `store.get('orders')`.

## Logging: installLogger and createLogger

`packages/service/src/logger.ts` exports two independent helpers.

### installLogger(root, options?)

`installLogger` attaches a formatted exporter to Cordis's root logger and returns a `() => void` disposer. Options:

| Option | Default | Meaning |
| --- | --- | --- |
| `scope` | none | Prefix printed before each record, as `[scope] ` |
| `output` | `console` | Any object with `debug`, `info`, `warn`, `error` methods |
| `colors` | enabled | Set to `false` to disable ANSI colours in exported text |
| `levels` | `{default: 3}` | Level thresholds forwarded to the Cordis formatter |

Records are formatted as `[scope] [logger-name] message` via `CordisLogger.format`. The logger service itself is Cordis's built-in `ctx.logger`; a plugin that declares `inject: ['logger']` can write `ctx.logger.info(...)`, and `ctx.logger('orders')` creates a named logger.

### createLogger(options?)

`createLogger` returns a standalone `Logger` with `debug`, `info`, `warn`, `error`, and `child(scope)`. Options are `{scope?, output?, colors?}`; `colors` defaults to `true` here. `child` composes scopes with `/`. It does not touch Cordis.

```ts
import {createLogger, installLogger} from '@forma-mf/service';
import type {Context} from 'cordis';

export function setupLogging(root: Context) {
    return installLogger(root, {scope: 'forma', colors: false});
}

const log = createLogger({scope: 'host'});
const orderLog = log.child('orders');
orderLog.info('order loaded', {orderNumber: 'A-001'});
```

## Router service contract

`@forma-mf/service` does not export a router. `router` is a top-level service name reserved by the default list, and the host decides how to implement it. The contract used by the playground plugins is defined by `routerService` in `examples/playground/src/services.ts`:

| Member | Signature | Semantics |
| --- | --- | --- |
| `getPath` | `() => string` | Current app path including search, with the deployment basename stripped (for example `/order?tab=2`) |
| `getParam` | `(name: string)` returns a string or `undefined` | Param from the deepest matched route |
| `push` | `(path: string) => void` | Navigate forward to a path |
| `replace` | `(path: string) => void` | Navigate replacing the current history entry |
| `subscribe` | `(listener: () => void) => () => void` | Notify only when the app path (pathname + search) changes |

The playground adapter below is adapted from `examples/playground/src/services.ts` (the error message is shortened). It wraps React Router's browser router and hides the deployment basename from plugins:

```ts
import type {createBrowserRouter} from 'react-router';

type Router = ReturnType<typeof createBrowserRouter>;

export function routerService(router: Router, basename = '/') {
    const basePath = basename === '/' ? '' : basename.endsWith('/') ? basename.slice(0, -1) : basename;
    const getPath = () => {
        const {pathname, search} = router.state.location;
        const appPath = basePath && (pathname === basePath || pathname.startsWith(basePath + '/'))
            ? pathname.slice(basePath.length) || '/'
            : pathname;
        return appPath + search;
    };

    function navigate(path: string, replace: boolean) {
        const url = new URL(path, window.location.href);
        if (url.origin !== window.location.origin) throw new Error('Router only allows same-origin navigation');
        const next = url.pathname + url.search;
        if (next === getPath() && router.state.navigation.state === 'idle') return;
        void router.navigate(next, {replace});
    }

    return {
        getPath,
        getParam: (name: string) => router.state.matches.at(-1)?.params[name],
        push: (path: string) => navigate(path, false),
        replace: (path: string) => navigate(path, true),
        subscribe(listener: () => void) {
            let path = getPath();
            return router.subscribe(() => {
                const next = getPath();
                if (path === next) return;
                path = next;
                listener();
            });
        },
    };
}
```

The playground installs the adapter with `installServices(root, {..., router})` and uses the same React Router instance that renders the host. Plugins declare `inject: ['router']` and type their own view of the contract, as in `examples/plugins/workspace/workspace-switcher/src/index.tsx`:

```tsx
type RouterLike = {push(path: string): void};
type FooterContext = Context & {router: RouterLike};

export const name = 'go-to-orders';
export const inject = ['slot', 'router'];

export function apply(ctx: FooterContext) {
    function GoToOrders() {
        return <button type="button" onClick={() => ctx.router.push('/order')}>Orders</button>;
    }
    ctx.slot.register('sidebar-footer', GoToOrders);
}
```

`workspace-switcher`, `global-search`, `task-notifications`, `home-page`, and others call `router.push`, `router.replace`, `router.getPath`, `router.getParam`, and `router.subscribe` the same way.

## Events and when to use business services instead

Forma has no event bus of its own. Cordis builds one into every Context (`root.events`, typed as `EventsService`), with `ctx.on`, `ctx.once`, `ctx.emit`, `ctx.parallel`, `ctx.serial`, `ctx.bail`, and `ctx.waterfall`. `events` is in the Loader's default top-level service list, so a plugin's `inject: ['events']` resolves to that built-in service rather than a business service. The playground passes `events: root.events` to `installServices` to make the binding explicit; plugins can then read `ctx.events`.

```ts
declare module 'cordis' {
    interface Events {
        'orders:refresh'(source: string): void;
    }
}

export const name = 'order-watcher';
export const inject = ['events'];

export function apply(ctx: Context) {
    ctx.on('orders:refresh', source => {
        console.info('orders changed by', source);
    });
}

export function requestRefresh(ctx: Context) {
    ctx.emit('orders:refresh', 'toolbar');
}
```

Listeners registered with `ctx.on` on a plugin's context are scoped to that plugin's Fiber and are removed on disposal; declare names in the Cordis `Events` interface to keep payloads typed.

### Choosing between a business service and an event

| Question | Business service (`ctx.business.*`) | Event (`ctx.emit` / `ctx.on`) |
| --- | --- | --- |
| Does the caller need a result or an error it can handle? | Yes: methods return values and throw | No: dispatch does not promise a listener handled anything |
| Is there one owner of the capability? | Yes: one provider per service name | No: zero or many listeners |
| Should the caller pause when the capability disappears? | Yes: Cordis waits on `inject` and pauses the consumer | No: the listener silently receives nothing |
| Is the contract discoverable and typed? | Yes: an exported interface plus `BusinessServices` augmentation | Weaker: event names and payloads need separate augmentation |
| Typical use | Commands and queries such as `orderDetail.open(orderNumber)` or `orderNotes.add(...)` | Side-line notifications such as analytics pings or refresh hints |

The playground's order flow deliberately uses a business service: `order-actions` calls `ctx.business.orderDetail.open(orderNumber)` and the `order-list` plugin observes the same `orderDetail` interface through `subscribe` and `getCurrent`. No event names are involved, so replacing the detail plugin only requires providing the same service interface.

## Service naming quick reference

| Service name | Where it comes from | How a plugin consumes it |
| --- | --- | --- |
| `http`, `store`, `router`, `events`, `logger`, `slot` | Top-level names (default `topLevelServices`) | `inject: ['http']`, then `ctx.http` |
| Any other name provided by a plugin | Business scope: `business:<name>` | `inject: ['orderNotes']`, then `ctx.business.orderNotes` |
| A host-defined top-level name | Pass it in `topLevelServices` and provide it with `installServices` | `inject: ['name']`, then `ctx.name` |
