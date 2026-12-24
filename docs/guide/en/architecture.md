# Architecture

Forma is deliberately small. The runtime owns composition and lifecycle; it does not own routing, data fetching, or UI styling. This chapter maps the repository and traces how a manifest becomes rendered React.

## Repository map

```text
packages/                 reusable runtime packages
  runtime/                createForma, Forma implementation, public runtime types
  loader/                 manifest validation/planning, plugin validation, Fiber runtime, business scoping
  slot/                   slot registry and SlotService
  react/                  FormaProvider, Manifest, Slot, internal ErrorBoundary
  service/                optional HTTP, Store, Logger, installServices
examples/
  playground/             runnable host: Vite app, manifests, React Router setup, GitHub Pages demo
  plugins/<domain>/<id>/  independent plugin packages (dashboard, orders, messages, workspace, ...)
  cdn/plugins/<id>/<ver>/ built System.register plugin entries
  ui/                     @forma-example/ui, shared demo UI contract
.github/workflows/        deploy-pages.yml
docs/                     README assets and this guide
```

## Package responsibilities

### @forma-mf/runtime

`packages/runtime/src/Forma.ts` implements the `Forma` class, and `src/index.ts` exports `createForma`:

- creates one root Cordis `Context` (`new Context()`);
- constructs the Slot service as `new SlotService(root, 'slot', {exclusive: ['root']})`, so the `root` slot accepts only one registration at a time;
- creates the Loader with `createLoader(root, importModule, entryPolicy, topLevelServices)`;
- registers disposal of the root Fiber and the Loader on an `AsyncDisposableStack` used by `dispose()`;
- exposes `applyManifest`, `getActiveRecords`, `getFailures`, `getBusinessServices`, and `dispose`.

### @forma-mf/loader

- `manifest.ts`: pure validation and planning. Validates a manifest object or JSON string, normalizes entries into URLs, enforces `entryPolicy`, and computes install/keep/replace/dispose actions from the current records.
- `plugin.ts`: `loadPlugin` and `validatePlugin` check that a module exports `name` (non-empty string), `inject` (string array), and `apply` (function).
- `business.ts`: `DEFAULT_TOP_LEVEL_SERVICES`, name normalization, and the plugin scoping proxy that intercepts `ctx.provide`.
- `plugin-runtime.ts`: imports entries, validates plugin exports, mounts and disposes Fibers, tracks active records and business services, verifies activation, and restores old targets when a replacement fails.
- `loader.ts`: serializes `applyManifest` calls through a promise queue, binds revisions to manifest content, and returns `ManifestResult`.

### @forma-mf/slot

`slot-registry.ts` is a dependency-free registry: each registration has an `id`, `value`, `order`, and `sequence`; snapshots are immutable arrays sorted by descending `order` and then by registration sequence. `slot-service.ts` wraps the registry in a Cordis `Service` named `slot` and binds `register` to the calling plugin's Fiber through `this.ctx.effect(...)`, so registrations disappear when the Fiber is disposed.

### @forma-mf/react

- `provider.tsx`: `FormaProvider` supplies `Slot` with a reader (`getSnapshot`, `subscribe`) and `Manifest` with the host's `applyManifest`.
- `manifest.tsx`: `Manifest` loads or accepts a manifest, merges it with the parent manifest scope, tracks revisions per host, applies it, and renders `fallback` or `errorFallback` states.
- `slot.tsx`: `Slot` subscribes to a named slot with `useSyncExternalStore` and renders each registration as a React component inside an `ErrorBoundary`. When `globalThis.dev === true`, it also renders a fixed-position debug overlay that outlines each contribution and labels it by component `displayName`, without intercepting pointer events.
- `ErrorBoundary.tsx`: internal per-registration error boundary (not exported).

### @forma-mf/service

An opt-in toolbox, never installed automatically by the runtime: `createHttp` (`http.ts`), `createStore` (`store.ts`), `createLogger` and `installLogger` (`logger.ts`), and `installServices` (`install.ts`). See [Services](./services.md).

## Manifest to React flow

1. **Submit.** A React `Manifest` component or direct `forma.applyManifest(manifest)` call submits `{revision, plugins}`. React `Manifest` merges the parent scope's plugins with its own before submitting.
2. **Validate and plan.** The Loader parses and validates the manifest against `entryPolicy`, rejects stale or re-bound revisions, and compares the target plugin map with current active records to produce `install`, `keep`, `replace`, and `dispose` actions.
3. **Import and validate exports.** For every install/replace target, `PluginRuntime` calls the host's `importModule(entry)` in parallel, then validates the module's `name/inject/apply` exports and checks that the exported `name` equals the manifest target `name`. The plugin is wrapped by the business-scoping proxy.
4. **Mount a Cordis Fiber.** For each install or replace, the Loader disposes the previous Fiber (if any) and calls `root.use(plugin, config)`, creating a Cordis Fiber. The Fiber is stored in the active record for the logical id.
5. **Activate.** Cordis activates the Fiber when every service named in its normalized `inject` list is available. `apply(ctx, config)` runs and typically calls `ctx.slot.register(...)` and/or `ctx.provide(...)`.
6. **Verify.** After all actions, the Loader waits for in-flight Fibers to settle. A new record that is still not ready is reported as a `dependency` or `activate` failure and removed; a replacement is restored from its old module.
7. **Render.** React's `Slot` reads the slot snapshot and renders the registered components; the contributions update reactively whenever the registry changes.

## Top-level services vs business services

Forma distinguishes two service scopes:

- **Top-level services** are host infrastructure. The default names are `http`, `events`, `store`, `router`, `slot`, and `logger` (`DEFAULT_TOP_LEVEL_SERVICES` in `packages/loader/src/business.ts`). Plugins inject them by their plain name and read them directly on the context, for example `ctx.http`, `ctx.store`, `ctx.slot`, or `ctx.router`.
- **Business services** are capabilities published by plugins. Any provided name that is not a top-level name is normalized to `business:<name>`; the plugin's `inject` entries are normalized the same way.

For example, a plugin that declares:

```ts
export const inject = ['slot', 'http', 'orderDetail'];
```

receives `slot` and `http` as top-level services and depends on `business:orderDetail`, which it reads as `ctx.business.orderDetail`. The provider writes `ctx.provide('orderDetail', service)`; the Loader proxy prefixes it and rejects attempts to provide a top-level name. The Loader registers the `business` namespace on the root context with `root.reflect.namespace('business')`, which is what makes `ctx.business.<name>` a projection of the `business:<name>` services. `forma.getBusinessServices()` lists currently provided business service names (without the prefix).

The host declares its choices explicitly. If you pass `topLevelServices` to `createForma`, that array **replaces** the default list; include every name that should remain top-level. Everything else a plugin provides becomes a business service.

## Dependencies, pause, resume, and disposal

- **Activation follows dependencies.** A plugin Fiber stays pending while an injected service is missing. When another Fiber provides the missing service, Cordis activates the pending Fiber automatically. Manifest ordering does not matter: all changed plugins are mounted before the Loader verifies activation.
- **Pause and resume.** If a provider disappears, Cordis pauses dependent Fibers. When a provider with the same service name returns, Cordis resumes the same Fiber instead of re-running the manifest action. The Loader's post-apply verification deliberately does not remove `keep` records that are merely paused; it only reports and removes newly installed or replaced records that fail to become ready.
- **What the consumer sees.** A plugin declared with `inject: ['orderDetail', 'slot']` can only run while `business:orderDetail` exists. The consumer in `examples/plugins/orders/order-actions/src/index.tsx` calls `ctx.business.orderDetail.open(orderNumber)` and never imports the provider implementation.
- **Per-plugin cleanup.** Anything registered through `ctx.effect` runs when the Fiber is disposed. Slot registration and business service publication both use effects, so a disposed plugin's views unmount and its capability is withdrawn without host code.
- **Replacement.** When a logical id changes target, the Loader prepares and validates the candidate first, then disposes the old Fiber and mounts the new one. If the candidate fails, the old module and configuration are mounted again (see [Manifests](./manifests.md)).
- **Removal.** Logical ids missing from the newly applied manifest are disposed. In the React `Manifest`, a nested manifest inherits the parent's plugins, so route changes replace only the route's own set.
- **Whole-runtime disposal.** `forma.dispose()` disposes the Loader (which disposes every active plugin Fiber) and then the root Context Fiber. After disposal starts, `applyManifest` rejects. Concurrent `applyManifest` calls are queued and applied one at a time.
- **Failure containment.** Plugin import, activation, or dependency failures become `ManifestFailure` records rather than unhandled exceptions, and React isolates each slot registration in its own error boundary.
