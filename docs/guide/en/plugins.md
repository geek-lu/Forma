# Plugins

A Forma plugin is an ordinary ES module with three exports, loaded at runtime from a versioned `System.register` bundle. It owns its views and business capabilities and relies on Cordis for its lifecycle.

## The plugin protocol

`packages/loader/src/plugin.ts` validates the module namespace returned by the host's `importModule`:

| Export | Type | Rules |
| --- | --- | --- |
| `name` | string | Non-empty; must equal the manifest target's `name`. |
| `inject` | string[] | Service names the plugin depends on. Bare names become business dependencies (`business:<name>`) unless they are top-level service names. |
| `apply` | `(ctx, config) => void` | Called when every injected service is available. `config` is the manifest target's `config` object, or `{}`. |

Resources registered in `apply` should be tied to the plugin's Fiber: `ctx.slot.register` and `ctx.provide` already are, and anything else can use `ctx.effect(() => () => cleanup)`. When the Fiber is disposed, slot registrations disappear and the business service is withdrawn.

A minimal view plugin looks like this:

```tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';

export const name = 'hello';
export const inject = ['slot'];

export function apply(ctx: Context, config: {greeting?: string} = {}) {
    function Hello() {
        return <p>{config.greeting ?? 'Hello from Forma'}</p>;
    }
    Hello.displayName = name;
    ctx.slot.register('page', Hello);
}
```

The `import type {} from '@forma-mf/slot'` line is what brings the `Context.slot` augmentation into TypeScript. Plugins run in the browser and are rendered by React, so `tsx` and the automatic JSX runtime are used throughout the examples.

## Create a plugin package

The repository convention is `examples/plugins/<domain>/<plugin-id>/`; the `examples/plugins/*/*` glob in `pnpm-workspace.yaml` automatically includes new packages in that layout. The walkthrough below creates `order-note` under `examples/plugins/orders/order-note`. The same files work in any package if you adjust the output path in the Webpack config.

### package.json

```json
{
  "name": "@forma-example/order-note",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "typecheck": "tsc -p tsconfig.json",
    "build": "pnpm run typecheck && webpack --config webpack.config.cjs"
  },
  "devDependencies": {
    "@forma-example/ui": "workspace:*",
    "@forma-mf/slot": "workspace:*",
    "@types/react": "^19.3.4",
    "cordis": "4.0.0-rc.15",
    "react": "^19.3.1",
    "esbuild-loader": "^4.3.0",
    "webpack": "5.106.2",
    "webpack-cli": "^6.0.0"
  }
}
```

React, Cordis, `@forma-mf/slot`, and `@forma-example/ui` are development-time inputs only: they are externalized from the bundle and supplied by the host at runtime. If your plugin imports `Slot` from `@forma-mf/react`, also add `"@forma-mf/react": "workspace:*"` to devDependencies. The version field drives the output directory, so bump it whenever the bundle changes.

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "verbatimModuleSyntax": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

### webpack.config.cjs

```js
const path = require('node:path');
const {version} = require('./package.json');

module.exports = {
    mode: 'production',
    entry: './src/index.tsx',
    output: {
        path: path.resolve(__dirname, '../../../cdn/plugins/order-note', version),
        filename: 'index.js',
        library: {type: 'system'},
    },
    externalsType: 'system',
    externals: ['react', 'react/jsx-runtime', '@forma-example/ui'],
    resolve: {extensions: ['.tsx', '.ts', '.js']},
    module: {
        rules: [{
            test: /.tsx?$/,
            exclude: /node_modules/,
            loader: 'esbuild-loader',
            options: {target: 'es2022', jsx: 'automatic'},
        }],
    },
    optimization: {minimize: true},
};
```

Key points:

- `library: {type: 'system'}` emits a System.register bundle; the host loads it through SystemJS.
- Three directories up from `examples/plugins/orders/order-note` is `examples`, so the output lands in `examples/cdn/plugins/order-note/<version>/index.js`. Copy this pattern from `examples/plugins/orders/order-actions/webpack.config.cjs`.
- `externals` keeps host-provided modules out of the bundle. The base list is `react`, `react/jsx-runtime`, and `@forma-example/ui`. Add `@forma-mf/react` when you import `Slot` from it, as `examples/plugins/orders/order-list/webpack.config.cjs` does. Every external must be registered in the host before the plugin is imported; the playground registers `react`, `react/jsx-runtime`, `react/jsx-dev-runtime`, `@forma-mf/react`, and `@forma-example/ui` in `examples/playground/src/remote.ts`. If your plugin externalizes a module the host does not share, loading it fails.

### Install and build

```sh
pnpm install
pnpm --filter @forma-example/order-note build
```

`pnpm install` at the repository root links the new workspace package. The package's `build` script type-checks with `tsc --noEmit` and then runs Webpack, producing `examples/cdn/plugins/order-note/1.0.0/index.js`. The playground's `build:plugins` script rebuilds every package matched by `./examples/plugins/*/*`, so the new plugin is included in `pnpm dev` and `pnpm build` from then on.

## Register a Slot view

A slot is a named list of React components. The plugin that renders a region decides the slot name (for example `examples/plugins/orders/order-list/src/index.tsx` renders `<Slot name="order-actions" orderNumber={order.orderNumber} />`); any plugin can contribute to it.

```tsx
// examples/plugins/orders/order-note/src/index.tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {Button} from '@forma-example/ui';

export const name = 'order-note';
export const inject = ['slot'];

type OrderNoteActionProps = {orderNumber: string};

export function apply(ctx: Context) {
    function OrderNoteAction({orderNumber}: OrderNoteActionProps) {
        return (
            <Button variant="outline" size="sm" onClick={() => console.info('selected order', orderNumber)}>
                Select order
            </Button>
        );
    }

    OrderNoteAction.displayName = name;
    ctx.slot.register('order-actions', OrderNoteAction);
}
```

- `ctx.slot.register(slotName, value, options?)` accepts the component and an optional `{order?: number}`. Registrations are sorted by descending `order`, then by registration sequence. The component receives all props passed to the matching host `<Slot>` (minus `name`).
- `displayName` is not required, but the Slot debug overlay uses it (or the function name) as the owner label when `globalThis.dev === true`.
- The registration is owned by the calling plugin's Fiber. When the plugin is replaced, removed, or the runtime is disposed, the view disappears from the slot automatically.
- The default runtime marks the `root` slot as exclusive (`new SlotService(root, 'slot', {exclusive: ['root']})`); registering a second component into `root` while one is present throws. All other slot names accept any number of registrations.
- Each registration renders inside its own React error boundary, so one broken view does not blank its siblings.

## Provide a business service

A plugin becomes a capability provider by calling `ctx.provide(name, value)`. Names that are not top-level service names are stored under `business:<name>` and appear in `forma.getBusinessServices()`.

```ts
// examples/plugins/orders/order-notes/src/types.ts
export type OrderNotesService = {
    add(orderNumber: string, note: string): void;
    list(orderNumber: string): readonly string[];
};

declare module 'cordis' {
    interface BusinessServices {
        orderNotes: OrderNotesService;
    }
    interface Context {
        business: BusinessServices;
    }
}
```

```tsx
// examples/plugins/orders/order-notes/src/index.tsx
import type {Context} from 'cordis';
import type {OrderNotesService} from './types';

export type {OrderNotesService} from './types';

export const name = 'order-notes';
export const inject = [];

export function apply(ctx: Context) {
    const notes = new Map<string, string[]>();

    const orderNotes: OrderNotesService = {
        add(orderNumber, note) {
            notes.set(orderNumber, [...(notes.get(orderNumber) ?? []), note]);
        },
        list(orderNumber) {
            return notes.get(orderNumber) ?? [];
        },
    };

    ctx.provide('orderNotes', orderNotes);
}
```

The declaration merging tells TypeScript that `ctx.business.orderNotes` exists. That is the same pattern used by `examples/plugins/orders/order-detail/src/types.ts`, which adds `orderDetail` to `BusinessServices`.

## Consume ctx.business.*

Consumers depend on the interface, not on the provider's implementation. They list the business service by its bare name in `inject` and read it from `ctx.business`:

```tsx
// examples/plugins/orders/order-note/src/index.tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../order-notes/src';

export const name = 'order-note';
export const inject = ['orderNotes', 'slot'];

export function apply(ctx: Context) {
    const orderNotes = ctx.business.orderNotes;

    function AddFollowUp({orderNumber}: {orderNumber: string}) {
        return (
            <button type="button" onClick={() => orderNotes.add(orderNumber, 'Follow up')}>
                Add follow-up note
            </button>
        );
    }

    AddFollowUp.displayName = name;
    ctx.slot.register('order-actions', AddFollowUp);
}
```

- The Loader normalizes `inject: ['orderNotes', 'slot']` to `['business:orderNotes', 'slot']`, so Cordis only activates the consumer while `business:orderNotes` is provided. If the provider is unloaded, the consumer pauses; if the provider returns, Cordis resumes the same Fiber.
- `slot` and the other default top-level names are injected by their plain names and read directly on the context (`ctx.slot`, `ctx.store`, `ctx.http`, `ctx.router`, `ctx.events`, `ctx.logger`).
- A plugin cannot provide a top-level service name: the Loader's scoping proxy throws when `ctx.provide` is called with one of the top-level names.
- In the playground, `order-actions` consumes `orderDetail` this way; see `examples/plugins/orders/order-actions/src/index.tsx`.

## Ship the plugin through a manifest

Building the bundle does not activate it. Add a target to a manifest file used by the host (for the playground, one of `examples/playground/src/manifests/*.json`):

```json
"order-note": {
  "name": "order-note",
  "version": "1.0.0",
  "entry": "/plugins/order-note/1.0.0/index.js"
}
```

The logical id can be any non-empty string, but by convention it matches the plugin id. The target `name` must equal the exported `name`, and the entry path must match the Webpack output directory for that version. The manifest entry must be placed in a manifest whose plugins intersect the slot you registered into; for example, `order-actions` only exists while a plugin that renders that slot is active.

## Plugin development checklist

1. Create the package under `examples/plugins/<domain>/<plugin-id>` with `package.json`, `tsconfig.json`, `webpack.config.cjs`, and `src/index.tsx`.
2. Run `pnpm install` once so the workspace links the new package.
3. Export `name`, `inject`, and `apply`; register views with `ctx.slot.register` and publish capabilities with `ctx.provide`.
4. Build with `pnpm --filter @forma-example/<package-name> build` and confirm the versioned file exists under `examples/cdn/plugins/<plugin-id>/<version>/index.js`.
5. Add the manifest target and load it through a `Manifest` component or `forma.applyManifest`.
