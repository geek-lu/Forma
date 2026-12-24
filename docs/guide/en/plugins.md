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

In your own project, create a standalone plugin package directory such as `plugins/order-note/`. The location is a convention, not a requirement, and the plugin does **not** belong inside the Forma repository. The files in this walkthrough can be placed anywhere in your application or workspace.

If your project uses a workspace, add the plugin directory to your own workspace configuration (pnpm: `pnpm-workspace.yaml`; npm/yarn: the root `package.json` `workspaces` field).

```text
my-app/
├─ src/                 host application
└─ plugins/
   └─ order-note/       standalone plugin package
      ├─ package.json
      ├─ tsconfig.json
      ├─ webpack.config.cjs
      └─ src/index.tsx
```

Only when contributing an official example back to the Forma repository should you place a plugin under `examples/plugins/<domain>/<plugin-id>/`. The repository's `pnpm-workspace.yaml` already includes `examples/plugins/*/*`, so new examples there are picked up automatically; this rule has nothing to do with plugins in your own project.

### package.json

```json
{
  "name": "order-note",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "typecheck": "tsc -p tsconfig.json",
    "build": "tsc -p tsconfig.json && webpack --config webpack.config.cjs"
  },
  "devDependencies": {
    "@forma-mf/slot": "^0.1.0",
    "@types/react": "^19.3.4",
    "cordis": "4.0.0-rc.15",
    "react": "^19.3.1",
    "esbuild-loader": "^4.3.0",
    "webpack": "5.106.2",
    "webpack-cli": "^6.0.0"
  }
}
```

React, Cordis, the Forma type packages, and your build tooling are development-time inputs only: React and other shared runtime modules are externalized from the bundle and supplied by the host. If your plugin imports `Slot` from `@forma-mf/react`, also add it to devDependencies. If you use your own component library, externalize it in the same way and share it from the host. The version field drives the output directory, so bump it whenever the bundle changes.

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
        path: path.resolve(__dirname, 'dist', version),
        filename: 'index.js',
        library: {type: 'system'},
    },
    externalsType: 'system',
    externals: ['react', 'react/jsx-runtime'],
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
- The output lands in `plugins/order-note/dist/<version>/index.js`. Your web server or CDN must expose that file at the URL used by the manifest, for example by mapping `plugins/order-note/dist/` to `/plugins/order-note/`, which makes the entry `/plugins/order-note/1.0.0/index.js`.
- `externals` keeps host-provided modules out of the bundle. The base list is `react` and `react/jsx-runtime`. Add `@forma-mf/react` when you import `Slot` or another runtime export from it. Every external must be registered in the host before the plugin is imported. The playground's `examples/playground/src/remote.ts` shows one SystemJS setup; your host can use its own module loader as long as it supplies the same shared modules. If your plugin externalizes a module the host does not share, loading it fails.

### Install and build

```sh
npm install
npm run build
```

`npm install` (or `pnpm install`) inside your project installs the dependencies. The package's `build` script type-checks with `tsc --noEmit` and then runs Webpack, producing `plugins/order-note/dist/1.0.0/index.js`. If the plugin is part of your own workspace, build it with `pnpm --filter order-note build`. Running `pnpm build` in the Forma repository only builds the official examples and demo site; it does not build plugins in your application.

## Register a Slot view

A slot is a named list of React components. The plugin that renders a region decides the slot name (for example `examples/plugins/orders/order-list/src/index.tsx` renders `<Slot name="order-actions" orderNumber={order.orderNumber} />`); any plugin can contribute to it.

```tsx
// plugins/order-note/src/index.tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';

export const name = 'order-note';
export const inject = ['slot'];

type OrderNoteActionProps = {orderNumber: string};

export function apply(ctx: Context) {
    function OrderNoteAction({orderNumber}: OrderNoteActionProps) {
        return (
            <button type="button" onClick={() => console.info('selected order', orderNumber)}>
                Select order
            </button>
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
// plugins/order-notes/src/types.ts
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
// plugins/order-notes/src/index.tsx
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
// plugins/order-follow-up/src/index.tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../../order-notes/src';

export const name = 'order-follow-up';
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

Building the bundle does not activate it. Add a target to a manifest file used by your host. The playground's `examples/playground/src/manifests/*.json` files are examples only; your host can keep manifests as JSON files, generate them at build time, or pass an object directly to `forma.applyManifest`:

```json
"order-note": {
  "name": "order-note",
  "version": "1.0.0",
  "entry": "/plugins/order-note/1.0.0/index.js"
}
```

The logical id can be any non-empty string, but by convention it matches the plugin id. The target `name` must equal the exported `name`, and the entry path must match the Webpack output directory for that version. The manifest entry must be placed in a manifest whose plugins intersect the slot you registered into; for example, `order-actions` only exists while a plugin that renders that slot is active.

## Plugin development checklist

1. Create a standalone package directory in your own project (for example `plugins/order-note/`) with `package.json`, `tsconfig.json`, `webpack.config.cjs`, and `src/index.tsx`. Add it to your project's own workspace configuration if you use one. Only contribute to `examples/plugins/<domain>/<plugin-id>/` when adding an official example to the Forma repository.
2. Install the dependencies in your project (and link the package if using a workspace).
3. Export `name`, `inject`, and `apply`; register views with `ctx.slot.register` and publish capabilities with `ctx.provide`.
4. Build the plugin package and confirm the versioned file exists at your configured output path. Expose it at the URL written in the manifest `entry`.
5. Add the manifest target and load it through a `Manifest` component or `forma.applyManifest`.
