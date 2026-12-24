# Forma

[中文文档](./README.zh-CN.md)

<p align="center">
  <img src="./docs/forma-badge.svg" alt="Forma plugin runtime" width="360">
</p>

### 🧩 Runtime composition for front-end systems

**By range**

Forma is a small, lifecycle-first micro-frontend foundation built around **[Cordis](https://github.com/cordiverse/cordis)**, **React**, and **SystemJS**.

It gives a host application one stable runtime for discovering, activating, replacing, and unloading independent plugins. Plugins communicate through explicit capabilities and business services, while rendering stays composable through named slots.

> ✨ Compose at runtime. 🧩 Keep ownership explicit. 🚀 Evolve without a full-page reload.

<p>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-111827?style=flat-square">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-140%20passing-16A34A?style=flat-square">
</p>

Forma turns a front-end page into a living composition. The host owns the frame, teams ship focused plugins, and the runtime decides which pieces are ready, visible, replaceable, or gone.

<p align="center">
  <img src="./docs/image.png" alt="Forma Playground showing plugin contributions inside the operations console" width="480">
  <img src="./docs/image-light.png" alt="Forma Playground showing plugin contributions inside the operations console" width="480">
  <br><sub>✨ One page, many plugin owners · 🎨 inspect the colored boundaries to see who contributes what</sub>
</p>

## 📦 Install Forma

Use Forma as npm packages in your own React project — no repository clone required.

```bash
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

Install `@forma-mf/slot` directly when you author plugins and need the `ctx.slot` type augmentation:

```bash
npm install @forma-mf/slot
```

```ts
import {createForma} from '@forma-mf/runtime';

declare const System: {import(url: string): Promise<unknown>};

const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy: {
        baseUrl: new URL('.', document.baseURI).href,
        allowedOrigins: [location.origin],
    },
});
```

Then wrap your React tree with `FormaProvider`, apply a `Manifest`, and render contributions through `Slot`. The [installation guide](https://geek-lu.github.io/Forma/docs/installation) covers the complete host wiring.

## 🚀 Try the demo

The demo is a realistic operations console assembled from independently built plugins.
The npm packages above are all you need to use Forma in your own project; clone the repository only when you want to run this demo or contribute to Forma.

- 🌐 [Open the live demo](https://geek-lu.github.io/Forma/)
- 🧩 [Explore the plugin examples](./examples/plugins)

Run it locally with Node 22+ and pnpm 12+.

```bash
pnpm install
pnpm dev
```

Then open the URL printed by Vite. The playground demonstrates a persistent shell, route-level manifests, an order list, a floating order-detail plugin, shared services, and runtime plugin replacement.

The playground keeps Slot boundaries visible in development and production builds. Each colored outline identifies a plugin contribution, including floating overlays. The page structure becomes inspectable as soon as it is composed from plugins.

### 👀 What you can see in one screen

| Visible surface | What it proves |
| --- | --- |
| 🧱 Persistent shell | The host stays stable while plugins change around it |
| 🎨 Colored Slot outlines | UI ownership is explicit instead of hidden in one component tree |
| ⚡ Runtime activity | Fibers can be ready, mounted, paused, replaced, and disposed independently |
| 🔌 Shared capability badges | Plugins depend on contracts such as `store`, `router`, and `orderDetail` |

The interesting part is the handoff. A team contributes a rectangle to a named Slot, publishes an interface when other teams need it, and leaves the rest of the page alone.

## 🧩 When a page becomes a team boundary

A page often starts as one React tree. Product growth then gives each area a different owner.

- 🧱 The workspace team owns the shell and navigation.
- 📦 The orders team owns the list, actions, and detail drawer.
- 📊 The data team owns KPIs and trends.
- 💬 The messaging team owns reminders and notifications.

Every team still contributes to one page. Release schedules diverge, a small change crosses several ownership boundaries, and one large bundle hides who owns each region.

That leaves a few questions worth asking.

- 🎯 Which team owns this part of the page?
- 🔁 Can one capability be replaced without rebuilding the whole page?
- 🧩 How does an order action open order detail through an interface instead of an event-name agreement?
- 🧹 What should be unloaded when a route no longer needs a plugin?

Forma turns those questions into runtime boundaries. Teams publish plugins, the host provides infrastructure, and named Slots make each visual contribution explicit. Business services create stable interfaces such as `ctx.business.orderDetail`, while the Loader manages activation, replacement, failure recovery, and disposal.

| Concern | Forma's model |
| --- | --- |
| 🧩 Composition | Plugins register UI into named slots |
| 🌱 Lifecycle | Cordis owns dependency activation and disposal |
| 📡 Remote loading | Versioned SystemJS entries are loaded from a manifest |
| 💬 Business communication | Consumers depend on interfaces such as `ctx.business.orderDetail` |
| 🔌 Shared capabilities | The host explicitly provides `http`, `i18n`, `store`, `events`, `logger`, and other services |
| 🛟 Recovery | Manifest revisions, replacement, failure reporting, and restoration are handled by the loader |

The core rule is simple.

```text
Rendering is a contribution.
Business behavior is a capability.
The host owns shared infrastructure.
The plugin owns its lifecycle.
```

## 🛠️ A plugin in practice

A provider publishes a service from its own package.

```ts
export const name = 'order-detail';
export const inject = ['slot', 'http', 'store'];

export function apply(ctx: DetailContext, config: OrderDetailConfig) {
    const orderDetail = createOrderDetail(ctx, config.apiBaseUrl);
    ctx.provide('orderDetail', orderDetail);
    ctx.slot.register('overlays', createOrderDetailDrawer(orderDetail, ctx.store));
}
```

A consumer declares the dependency and uses the public interface.

```ts
export const inject = ['orderDetail', 'slot'];

export function apply(ctx: Context) {
    const detail = ctx.business.orderDetail;
    ctx.slot.register('order-actions', ({orderNumber}) => (
        <button onClick={() => detail.open(orderNumber)}>详情</button>
    ));
}
```

The consumer does not know which Fiber provides the service. If that provider disappears, Cordis pauses the dependent plugin and resumes it when the capability returns.

## 🔌 Capabilities stay opt-in

The host decides which shared capabilities exist. Internationalization follows the same rule. A host can enable English by default, while each plugin keeps its own namespace and messages.

```ts
const forma = createForma({
    importModule,
    entryPolicy,
    i18n: {locale: 'en', fallbackLocale: 'en'},
});

export const inject = ['i18n'];

export function apply(ctx: Context) {
    ctx.i18n.register('orders', {
        en: {detail: {title: 'Order details'}},
    });
    ctx.i18n.t('orders.detail.title');
}
```

## ⚡ Runtime in one minute

```text
manifest
   ↓
import a versioned entry
   ↓
activate a Cordis Fiber
   ↓
resolve inject + register Slots
   ↓
replace, pause, recover, or dispose
```

This is the useful shape of Forma. The page is still React, the plugin is still a small package, and the runtime gives both of them a precise lifecycle.

## 🏗️ Architecture

```text
Manifest
   │
   ▼
@forma-mf/runtime ── assembles the host context
   │
   ▼
@forma-mf/loader ── resolves entries and manages plugin Fibers
   │
   ├── @forma-mf/slot ── named UI contribution registry
   ├── @forma-mf/react ── React rendering adapter
   └── @forma-mf/service ── optional HTTP, I18n, Store, Events, and Logger utilities
```

Forma does not force every application to install every service. The host chooses the capabilities it needs and provides them to the root context.

## 🌱 Built on Cordis

Forma uses [Cordis](https://github.com/cordiverse/cordis) as its plugin kernel instead of reimplementing dependency injection or lifecycle. Each Forma plugin is a Cordis plugin, and each Forma runtime is a single Cordis `Context` tree.

![How Forma uses Cordis: packages, Cordis primitives, and plugin lifecycle](./docs/cordis-integration.svg)

| Forma package | Cordis API in use | Source |
| --- | --- | --- |
| `@forma-mf/runtime` | `new Context()`, `root.fiber.dispose()`, `declare module 'cordis'` (`Context.business`) | [`Forma.ts`](./packages/runtime/src/Forma.ts), [`types.ts`](./packages/runtime/src/types.ts) |
| `@forma-mf/loader` | `root.use(plugin, config)`, `await fiber`, `fiber.isReady`, `fiber.inertia`, `fiber.dispose()`, `root.get()`, `ctx.provide()`, `ctx.effect()` | [`plugin-runtime.ts`](./packages/loader/src/plugin-runtime.ts), [`business.ts`](./packages/loader/src/business.ts) |
| `@forma-mf/slot` | `extends Service`, `super(ctx, name)`, `ctx.effect()`, `declare module 'cordis'` (`Context.slot`) | [`slot-service.ts`](./packages/slot/src/slot-service.ts) |
| `@forma-mf/service` | `root.provide()`, `root.logger.exporter()`, `CordisLogger.format()` | [`install.ts`](./packages/service/src/install.ts), [`logger.ts`](./packages/service/src/logger.ts) |

Forma pins `cordis@4.0.0-rc.15` (MIT, [cordiverse/cordis](https://github.com/cordiverse/cordis)). Cordis owns dependency activation, pause/resume, and disposal; Forma adds manifest-driven loading, `business:*` service scoping, Slot registration, and React rendering on top.

## 📦 Workspace packages

| Package | Responsibility |
| --- | --- |
| `@forma-mf/slot` | Register, observe, and clean up contributions by slot name |
| `@forma-mf/react` | Render slot registrations and connect them to React |
| `@forma-mf/loader` | Validate manifests, load entries, activate Fibers, and report failures |
| `@forma-mf/runtime` | Assemble the host runtime and apply manifests |
| `@forma-mf/service` | Optional host-installed HTTP, I18n, Store, Events, and Logger services |

The packages are currently maintained as a pnpm workspace. The repository is the source of truth for the API while the package publishing surface is being finalized.

## ✅ Build and test

```bash
# Type-check and build every example plugin plus the playground
pnpm build

# Run the complete test suite
pnpm test
```

The test suite covers slot ownership, React mounting, dependency activation, manifest replacement, rollback behavior, business service contracts, asynchronous HTTP responses, and plugin disposal.

## 🌍 Deploy the playground

The repository includes a GitHub Pages workflow at [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml).

1. Push the repository to GitHub.
2. In **Settings → Pages**, choose **GitHub Actions** as the source.
3. Push to `main`, or run **Deploy playground to GitHub Pages** manually.

The Vite build detects a normal project-site repository and uses `/<repository>/` as its base path. A `username.github.io` user-site repository uses `/`. You can override either behavior with `VITE_BASE_PATH`.

The production build embeds the versioned plugin entries under `/plugins`, so the deployed demo does not depend on the Vite development middleware.

## 📌 Project status

🌱 Forma is an early open-source foundation. The runtime contracts and examples are intentionally small so the lifecycle model stays visible. APIs may evolve before the first stable release.

💬 Issues and focused pull requests are welcome. Please include a failing test when changing lifecycle or dependency behavior.

## ☕ Support Forma

If Forma is useful to you, a cup of coffee ☕ helps keep the project moving. 💛

<table>
  <tr>
    <td align="center">
      <img src="./docs/buyMeACoffee/d316468ea1d3f6fe0a1df7ada2157656.jpg" alt="WeChat Pay QR code" width="260">
      <br><sub>💚 WeChat Pay</sub>
    </td>
    <td align="center">
      <img src="./docs/buyMeACoffee/59841d7f27270da3704bbf03e2d9d054.jpg" alt="Alipay QR code" width="260">
      <br><sub>💙 Alipay</sub>
    </td>
  </tr>
</table>

## 📄 License

MIT

<sub>🧩 #MicroFrontends #React #Cordis #SystemJS · Built by range.</sub>
