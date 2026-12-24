# Introduction to Forma

Forma is a lifecycle-first micro-frontend foundation for React applications. It gives a host application one stable runtime for discovering, activating, replacing, and unloading independent plugins. Plugins publish UI through named slots and expose business behavior through explicit services, while the host keeps ownership of shared infrastructure.

Forma is built on three existing tools instead of replacing them: **Cordis** provides the plugin kernel and dependency lifecycle, **React** renders the host and plugin views, and **SystemJS** loads versioned remote plugin bundles at runtime.

## The problem Forma solves

A page often starts as one React tree. As it grows, every area acquires a different owner:

- The workspace team owns the shell and navigation.
- The orders team owns the list, actions, and detail drawer.
- The data team owns KPIs and trends.
- The messaging team owns reminders and notifications.

Every team still contributes to one page, but release schedules diverge, a small change crosses ownership boundaries, and one large bundle hides who owns each region. The usual questions are:

- Which team owns this part of the page?
- Can one capability be replaced without rebuilding the whole page?
- How does an order action open order detail through an interface instead of an event-name agreement?
- What should be unloaded when a route no longer needs a plugin?

Forma turns those questions into runtime boundaries:

| Concern | Forma's model |
| --- | --- |
| Composition | Plugins register React components into named slots |
| Lifecycle | Cordis activates, pauses, resumes, and disposes plugin Fibers |
| Remote loading | Versioned System.register bundles are loaded from a manifest |
| Business communication | Consumers depend on interfaces such as `ctx.business.orderDetail` |
| Shared capabilities | The host explicitly provides `http`, `store`, `router`, `events`, and `logger` |
| Recovery | Manifest revisions, replacement, failure reporting, and restoration are handled by the loader |

The core rule is short:

```text
Rendering is a contribution.
Business behavior is a capability.
The host owns shared infrastructure.
The plugin owns its lifecycle.
```

## Architecture at a glance

```text
Manifest (JSON or React <Manifest>)
   |
   v
@forma-mf/runtime  createForma() -> root Context, SlotService, Loader
   |
   v
@forma-mf/loader   validates manifests, imports entries, plans install/keep/replace/dispose
   |
   v
Cordis Fiber    one per plugin; dependency-driven activation, pause, resume, disposal
   |
   +-- @forma-mf/slot     named UI contribution registry, bound to the plugin Fiber
   +-- @forma-mf/react    FormaProvider, Manifest, Slot render the registry in React
   +-- @forma-mf/service  optional HTTP, Store, and Logger utilities plus installServices
```

| Package | Path | Responsibility |
| --- | --- | --- |
| `@forma-mf/runtime` | `packages/runtime` | Assembles the root Cordis `Context`, the Slot service, and the Loader; exposes `createForma` |
| `@forma-mf/loader` | `packages/loader` | Validates manifests, resolves entries, imports plugins, scopes business services, and manages Fibers |
| `@forma-mf/slot` | `packages/slot` | Registers, orders, and cleans up contributions by slot name |
| `@forma-mf/react` | `packages/react` | Provides `FormaProvider`, `Manifest`, and `Slot` for React trees |
| `@forma-mf/service` | `packages/service` | Optional host utilities: `createHttp`, `createStore`, `createLogger`, `installLogger`, `installServices` |

`@forma-mf/loader` is not normally listed in a host's dependencies. It is installed transitively as a dependency of `@forma-mf/runtime` and `@forma-mf/react`.

## The runtime model in one example

A provider publishes a business capability and contributes a view. This is an excerpt from `examples/plugins/orders/order-detail/src/index.tsx`:

```ts
export const name = 'order-detail';
export const inject = ['slot', 'http', 'store'];

export function apply(ctx: DetailContext, {apiBaseUrl = '/api'}: Partial<OrderDetailConfig> = {}) {
    const orderDetail = createOrderDetail(ctx, apiBaseUrl);
    ctx.provide('orderDetail', orderDetail);
    ctx.slot.register('overlays', Object.assign(Drawer, {displayName: name}));
}
```

A consumer declares the dependency and calls the public interface. This is an excerpt from `examples/plugins/orders/order-actions/src/index.tsx`:

```tsx
export const name = 'order-actions';
export const inject = ['orderDetail', 'slot'];

export function apply(ctx: Context) {
    const orderDetail = ctx.business.orderDetail;
    function DetailAction({orderNumber}: {orderNumber: string}) {
        return <Button onClick={() => orderDetail.open(orderNumber)}>Details</Button>;
    }
    ctx.slot.register('order-actions', DetailAction);
}
```

The consumer never imports the provider implementation, and it does not know which Fiber provides the service. If the provider is unloaded, Cordis pauses the consumer and resumes it when the capability returns.

## What Forma does not provide

- **A bundler or dev server.** Plugins are built by their own Webpack configurations into System.register bundles; the example host uses Vite.
- **A router implementation.** `router` is a top-level service name whose contract is implemented by the host. The playground adapter lives in `examples/playground/src/services.ts`.
- **Its own event bus.** `events` is Cordis's built-in event service. Forma only reserves the name as a top-level service.
- **A UI kit.** `@forma-example/ui` in `examples/ui` is shared demo UI, not part of the Forma runtime contract.

## Who each guide section is for

| Section | What it covers | Best for |
| --- | --- | --- |
| [Quick Start](./quick-start.md) | Installing the npm packages and creating a minimal host | Developers using Forma in their own React project |
| [Installation](./installation.md) | Dependency set, optional services, and the smallest host wiring | Host application developers integrating Forma |
| [Architecture](./architecture.md) | Repository map, package responsibilities, data flow, service scoping, lifecycle | Anyone integrating, reviewing, or extending the runtime |
| [Manifests](./manifests.md) | Manifest format, entry policy, revisions, replacement and failure recovery | Host operators and release owners |
| [Plugins](./plugins.md) | Authoring a plugin package, webpack build, slots, and business services | Teams building and shipping plugins |
| [Services](./services.md) | Host-installed services, HTTP, Store, Logger, router contract, events | Host and plugin developers choosing shared capabilities |
| [Deploy](./deploy.md) | Build artifacts, GitHub Pages, base paths, 404 fallback, verification | Maintainers and release engineers |
| [FAQ](./faq.md) | React version requirements, package naming, Node environment, and dependency choices | Readers checking compatibility before integrating |

## Project status

Forma is an early open-source foundation. Runtime contracts and examples are intentionally small so the lifecycle model stays visible, and APIs may evolve before the first stable release. Forma pins `cordis@4.0.0-rc.15` and targets React 19; see the [FAQ](./faq.md) for manual compatibility with React 16.14–18. The repository, not this guide, is the source of truth when they disagree.
