# FAQ

## Can I use Forma with React 18 or older?

Forma currently **officially declares and verifies React 19**. The peer dependency range of `@forma-mf/react` for `react` and `react-dom` is `^19.0.0`.

React 18 and older are not officially supported out of the box, but you can add compatibility yourself as described below. The lowest version discussed is **React 16.14**; versions below 16.14 do not provide the modern JSX runtime and are not considered.

| React version | Compatibility approach |
| --- | --- |
| React 19 | Officially supported; install and use directly |
| React 18 | Already has `useSyncExternalStore` and `react/jsx-runtime`; you usually only need to bypass the peer check and verify the app yourself |
| React 17 / 16.14 | Has `react/jsx-runtime` but lacks `useSyncExternalStore`; add the official shim and patch the adapter |
| Below 16.14 | No `react/jsx-runtime`; outside the compatibility scope |

## How do I add compatibility for an older React version?

### 1. Install the official compatibility package

```sh
npm install use-sync-external-store
```

### 2. Point `@forma-mf/react` at the shim

The current adapter imports `useSyncExternalStore` directly from `react`, so change that single import in `dist/slot.js` to `use-sync-external-store/shim`.

With pnpm:

```sh
pnpm patch @forma-mf/react@0.1.0
```

Open the patch directory printed by the command and edit `dist/slot.js`:

```diff
-import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, } from 'react';
+import { useCallback, useEffect, useLayoutEffect, useRef, useState, } from 'react';
+import {useSyncExternalStore} from 'use-sync-external-store/shim';
```

Commit the patch:

```sh
pnpm patch-commit <path printed by pnpm>
```

With npm or yarn, use `patch-package`:

```sh
npm install --legacy-peer-deps
npm install -D patch-package use-sync-external-store
# edit node_modules/@forma-mf/react/dist/slot.js with the same diff as above
npx patch-package @forma-mf/react
```

Add `"postinstall": "patch-package"` to `package.json` so the patch is applied after every install.

`use-sync-external-store` defers to the native implementation on React 18/19 and uses its fallback hook on React 16.14/17, where the native hook does not exist.

### 3. Notes for React 16 hosts

- Use React 16.14 (the final 16.x release) or another 16.x release no older than that, and keep `react` and `react-dom` on the same version.
- React 16 has no `createRoot`; mount with `ReactDOM.render(...)`. The `createRoot` examples in this guide target React 18+.
- TypeScript projects should use `@types/react` and `@types/react-dom` matching their React version.
- Keep one copy of React and let the host and plugins load it through the same shared modules.
- Use a bundler that resolves `react/jsx-runtime` (Vite, Webpack, esbuild, and similar tools).

This is a user-maintained compatibility approach, outside the official React 19 support matrix. Recheck the patch after upgrading `@forma-mf/react`. React 18 can first try bypassing only the peer check; if runtime or type issues appear, apply the steps above.

## Which Node.js version is required?

Node.js 22 or newer is recommended. Forma packages are ESM, so the consuming project needs an ESM-aware bundler such as Vite and a runtime that supports ES2022.

## Why are the packages named `@forma-mf/*`?

The `@forma` scope was already taken on npm, so the runtime packages are published under the `@forma-mf` scope: `@forma-mf/runtime`, `@forma-mf/react`, `@forma-mf/service`, and so on. Use the full package name for installation and imports.

## Which npm packages are required?

A host needs at least `@forma-mf/runtime`, `@forma-mf/react`, the `react` and `react-dom` peer dependencies, and the plugin kernel `cordis`. `@forma-mf/service` is an optional host-service toolbox. Install `@forma-mf/slot` directly when authoring plugins that need the `ctx.slot` type augmentation; otherwise it usually arrives transitively with the runtime packages.
