# Manifests

A manifest is the host's declarative statement of which plugins should be active. The Loader validates it, resolves its entries, compares it with the current runtime state, and decides what to install, keep, replace, or dispose.

## Manifest shape

```json
{
  "revision": 1,
  "plugins": {
    "order-detail": {
      "name": "order-detail",
      "version": "1.1.0",
      "entry": "/plugins/order-detail/1.1.0/index.js",
      "config": {"apiBaseUrl": "/api"}
    },
    "order-actions": {
      "name": "order-actions",
      "version": "1.1.0",
      "entry": "/plugins/order-actions/1.1.0/index.js"
    }
  }
}
```

| Field | Required | Rules (enforced by `packages/loader/src/manifest.ts`) |
| --- | --- | --- |
| `revision` | Yes for `forma.applyManifest` | Non-negative safe integer. React's `Manifest` fills it when omitted. |
| `plugins` | Yes | Plain object. Each key is a logical id: a non-empty string. |
| `plugins[id].name` | Yes | Non-empty string; must equal the `name` exported by the loaded plugin module. |
| `plugins[id].version` | Yes | Non-empty string. Part of release identity; by repository convention it is also the plugin's package version and CDN directory name. |
| `plugins[id].entry` | Yes | Non-empty string resolved against `entryPolicy` into an allowed `http`/`https` URL. |
| `plugins[id].config` | No | JSON-safe object passed to the plugin's `apply(ctx, config)`. Keys are sorted during normalization; class instances, cycles, and non-finite numbers are rejected. |

`applyManifest` also accepts the manifest as a JSON string; `validateManifest` parses it. Validation errors throw before any plugin is imported or any active Fiber is touched.

## Logical ids and release identity

- The **logical id** is the key under `plugins`. It is the slot in runtime state that Forma tracks: active records are keyed by logical id, and a logical id missing from a newly applied manifest is disposed.
- `name` identifies the plugin itself and must match the module's exported `name`. Mismatches are reported as `export` failures.
- `version` is compared as an opaque string. Changing `name`, `version`, or `config` for an existing logical id produces a `replace`. Changing only the `entry` of the same `name` and `version` is rejected:
  `the same version cannot change its entry`. Publish a new version directory and bump `version` instead.
- Plugin order inside `plugins` is part of manifest identity even though activation itself is dependency-driven.

Reference manifests live in `examples/playground/src/manifests/`: `shared.json` for the persistent shell, and `home.json`, `orders.json`, and `placeholder.json` for route-level plugins.

## Entry resolution and entryPolicy

The host supplies an `EntryPolicy` to `createForma`:

```ts
const entryPolicy = {
    baseUrl: new URL('.', document.baseURI).href, // e.g. "https://app.example.com/forma/"
    allowedOrigins: [location.origin],
};
```

- `baseUrl` must be an absolute `http` or `https` URL. It is the host's chosen resolution base and is independent of where the manifest JSON was fetched from.
- `allowedOrigins` is a list of absolute `http` or `https` URLs; only their `origin` is used. Each resolved entry must have an origin present in the list, compared exactly.
- An entry starting with a single `/` is prefixed with `baseUrl`'s pathname when that pathname is not `/`. For example, with `baseUrl` `https://app.example.com/forma/`, the entry `/plugins/order-detail/1.1.0/index.js` resolves to `https://app.example.com/forma/plugins/order-detail/1.1.0/index.js`. With a root `baseUrl` it stays `/plugins/...` on that origin.
- Relative entries resolve with `new URL(entry, baseUrl)`. Protocol-relative entries (`//cdn.example.com/...`) are not prefixed and must still pass the origin check.
- Cross-origin entries are allowed when their origin is listed, for example `baseUrl: 'https://cdn.example.com/'` with `allowedOrigins: ['https://cdn.example.com']`. The playground's `examples/playground/src/host.ts` derives both values from `document.baseURI` and `location.origin`.

## Versioned System.register entries

Manifest entries point at pre-built plugin bundles, not source files. The repository convention is:

- Webpack builds each plugin as a System.register module (`library: {type: 'system'}`) into `examples/cdn/plugins/<plugin-id>/<version>/index.js`; see [Plugins](./plugins.md).
- The manifest references it by its site-relative path, `/plugins/<plugin-id>/<version>/index.js`. Versioned directories let several versions of the same plugin coexist in `examples/cdn/plugins`.
- The Loader only knows the host's `importModule(entry)` function. The playground's implementation (`examples/playground/src/remote.ts`) loads a vendored SystemJS (`examples/playground/public/system.min.js`), registers shared modules (`react`, `react/jsx-runtime`, `react/jsx-dev-runtime`, `@forma-mf/react`, `@forma-example/ui`), and imports the URL. When an import fails it calls `System.delete(url)` so the same URL can be retried later.

## Revisions and manifest identity

The Loader serializes calls to `applyManifest` and remembers the last accepted revision together with a fingerprint of the manifest content (revision, plugin order, and each target's name, version, entry, and config). The result has the shape `{revision, accepted, failures}`.

| Incoming revision | Outcome |
| --- | --- |
| Lower than the last accepted revision | Returns `{revision, accepted: false, failures: []}`. Nothing is planned or changed. |
| Equal to the last accepted revision and the fingerprint is identical | Accepted. Unchanged plugins are kept (their `apply` is not run again); any previously failed actions are retried. |
| Equal revision but different content | The call rejects: that revision is already bound to another manifest. |
| Higher than the last accepted revision | Accepted and applied after validation. |
| Manifest fails validation | The call rejects before any import, mount, or dispose; the active state is unchanged. |

On every accepted application, `forma.getFailures()` is replaced with that application's failure list, and `result.failures` carries the same entries.

### React's Manifest component

`packages/react/src/manifest.tsx` adds convenience on top of `applyManifest`:

- `value` is an object `{plugins, revision?}`; `load` is a function `(signal: AbortSignal) => Promise<ManifestValue>`. The request is aborted when the component unmounts or the inputs change.
- The component merges its plugin map over the parent `Manifest`'s plugins: `{...parentPlugins, ...ownPlugins}`. Nested manifests therefore inherit shared plugins, and sibling route manifests swap only their own set.
- When `revision` is omitted, it uses the next integer after the last revision submitted through this `forma` instance, so revisions keep increasing across route changes and remounts. If you pass an explicit `revision`, it must not fall behind that counter.
- A stale submission (`accepted: false`) throws. Plugin failures are passed to `errorFallback` together with a `retry()` callback; without `errorFallback`, the component throws the first failure. While pending it renders `fallback` (or nothing).

Direct `forma.applyManifest` calls do not merge: each call describes the complete desired plugin set, and anything not listed is disposed.

## Planned actions

`planManifest(runtimeState, manifest)` produces one action per logical id:

| Action | When |
| --- | --- |
| `install` | The logical id is not currently active. |
| `keep` | The active target has the same name, version, entry, and config. |
| `replace` | The logical id is active but its name, version, or config differs. |
| `dispose` | The logical id is active but absent from the new manifest. |

## Replacement, failures, and recovery

Each failure is a `ManifestFailure`: `{logicalId, action, target, phase, error}`, where `phase` is one of `import`, `export`, `dependency`, `activate`, `recover`, or `dispose`.

1. **Prepare all changed targets first.** Every install and replace target is imported and its exports validated before any Fiber is released. An `import` failure (module could not be loaded) or `export` failure (bad exports or a `name` mismatch) is recorded, and for a replace the old instance stays untouched.
2. **Execute independent actions.** A failing plugin does not stop the other plugins in the same manifest. A `dispose` failure or a failure to dispose the old Fiber of a replace is reported with phase `dispose`; the replacement candidate is not mounted.
3. **Replace then roll back on failure.** A replace disposes the old Fiber and mounts the candidate. If mounting or activating the candidate fails, the Loader removes the candidate and mounts the old target again using the already-imported old module and old config. The original failure is returned (phase `activate` or `dependency`). If restoring the old target also fails, a second failure with phase `recover` is returned for the same logical id, which then has no active record.
4. **Verify activation.** After all actions, the Loader waits for started Fibers to settle. A newly installed or replaced record that is still not ready has its missing injected services computed: if any are absent the failure phase is `dependency` (the error names the missing keys), otherwise the Fiber's activation error is reported as `activate`. The candidate record is removed. Records that were merely kept are allowed to remain paused and resume when a provider returns.
5. **Report.** Failures are returned in `ManifestResult.failures` and from `forma.getFailures()`. Active records (logical id, target fields, module, Fiber, config) are available from `forma.getActiveRecords()`.

## Complete example

```json
{
  "revision": 4,
  "plugins": {
    "order-detail": {
      "name": "order-detail",
      "version": "1.1.0",
      "entry": "/plugins/order-detail/1.1.0/index.js",
      "config": {"apiBaseUrl": "/api"}
    },
    "order-actions": {
      "name": "order-actions",
      "version": "1.1.0",
      "entry": "/plugins/order-actions/1.1.0/index.js"
    }
  }
}
```

```ts
import {createForma} from '@forma-mf/runtime';
import type {Manifest} from '@forma-mf/loader';

declare const System: {import(url: string): Promise<unknown>};

const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy: {
        baseUrl: 'https://app.example.com/forma/',
        allowedOrigins: ['https://app.example.com'],
    },
});

const manifest: Manifest = {
    revision: 4,
    plugins: {
        'order-detail': {
            name: 'order-detail',
            version: '1.1.0',
            entry: '/plugins/order-detail/1.1.0/index.js',
            config: {apiBaseUrl: '/api'},
        },
        'order-actions': {
            name: 'order-actions',
            version: '1.1.0',
            entry: '/plugins/order-actions/1.1.0/index.js',
        },
    },
};

const result = await forma.applyManifest(manifest);
if (!result.accepted) {
    console.warn('ignored stale manifest revision', result.revision);
}
for (const failure of result.failures) {
    console.error(failure.logicalId, failure.action, failure.phase, failure.error);
}
```

Here the entries resolve to `https://app.example.com/forma/plugins/...`, and `order-detail` receives `{apiBaseUrl: '/api'}` as the second argument to `apply`. The `Manifest` type is exported from `@forma-mf/loader`; hosts using React can pass the same object to `<Manifest value={...}>` without importing the loader's type.
