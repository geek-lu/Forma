# Forma

<p align="center">
  <img src="./docs/forma-badge.svg" alt="Forma 插件运行时" width="360">
</p>

### 🧩 面向前端系统的运行时组合基础设施

**By range**

<p>
  <img alt="许可证" src="https://img.shields.io/badge/license-MIT-111827?style=flat-square">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white">
  <img alt="测试" src="https://img.shields.io/badge/tests-140%20passing-16A34A?style=flat-square">
</p>

Forma 是一个基于 **[Cordis](https://github.com/cordiverse/cordis)**、**React** 和 **SystemJS** 构建的微前端插件运行时。

它为宿主应用提供统一的插件发现、加载、激活、替换和卸载能力。插件通过明确的能力与业务服务协作，界面通过命名插槽组合，页面无需整体重新发布即可持续演进。

> ✨ 运行时组合页面，让插件拥有清晰的边界。

Forma 把前端页面变成一组可以持续演进的运行时组合。宿主拥有页面外壳，团队交付聚焦的插件，运行时决定哪些部分已经就绪、应该显示、可以替换或需要销毁。

<p align="center">
  <img src="./docs/image.png" alt="Forma Playground 运营台，展示多个插件的界面贡献" width="480">
  <img src="./docs/image-light.png" alt="Forma Playground 运营台，展示多个插件的界面贡献" width="480">
  <br><sub>✨ 一个页面，多个插件团队共同贡献 · 🎨 看彩色边框就能认出每块界面的归属</sub>
</p>

## 📦 安装 Forma

在自己的 React 项目里直接使用 npm 包，不需要克隆本仓库。

```bash
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

需要编写插件并使用 `ctx.slot` 类型扩展时，再安装：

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

然后在 React 中用 `FormaProvider`、`Manifest` 和 `Slot` 接入。完整宿主接线见[接入指南](https://geek-lu.github.io/Forma/docs/installation)。

[English](./README.md)

## 🚀 在线体验

👉 [打开在线演示](https://geek-lu.github.io/Forma/)

在自己的项目里使用 Forma 只需要上面的 npm 包；只有想运行这个 Demo 或参与 Forma 开发时，才需要克隆仓库。

💻 本地运行：

```bash
pnpm install
pnpm dev
```

示例是一个由多个独立插件组成的运营台，包含常驻布局、路由级 Manifest、订单列表、订单详情浮层、共享服务和运行时插件替换。

Playground 在开发和生产构建中都会显示 Slot 边框。每条彩色边框都对应一个插件贡献，浮层也包含在内。页面由哪些插件组成，可以直接在界面上看见。

### 👀 一眼能看见什么

| 可见区域 | 它说明了什么 |
| --- | --- |
| 🧱 常驻宿主外壳 | 插件变化时，宿主仍然保持稳定 |
| 🎨 彩色 Slot 边框 | 界面归属清晰可见，不藏在一棵巨大组件树里 |
| ⚡ Runtime activity | Fiber 可以独立就绪、挂载、暂停、替换和销毁 |
| 🔌 共享能力标记 | 插件依赖 `store`、`router`、`orderDetail` 这类明确契约 |

真正有意思的地方在交接。团队把一块区域贡献给命名 Slot，需要协作时发布接口，然后离开页面的其他部分。

## 🧩 当一个页面由多个团队共同维护

页面最初通常是一棵 React 树。产品发展后，不同区域会自然形成不同的团队边界。

- 🧱 工作台团队维护布局和导航。
- 📦 订单团队维护列表、操作列和详情抽屉。
- 📊 数据团队维护指标卡和趋势图。
- 💬 消息团队维护提醒和通知。

每个团队仍然要向同一个页面贡献功能。发布节奏开始分化，小改动需要跨团队协调，一个越来越大的 Bundle 也很难看出每块区域的归属。

这时值得继续追问几个问题：

- 🎯 页面上的这块区域究竟由哪个团队负责？
- 🔁 替换一个能力时，是否必须重新构建整个页面？
- 🧩 订单操作如何通过接口打开详情，而不是约定一组事件名？
- 🧹 路由离开后，哪些插件应该被卸载？

接入 Forma 后，团队可以把页面拆成插件。插件通过 Slot 贡献界面，通过 `ctx.business.orderDetail` 这类业务服务提供稳定接口。宿主负责基础设施，Manifest 选择插件，Loader 管理激活、替换、失败恢复和销毁。Slot 边框让这套页面插件化结构在 Playground 中直接可见。

## 💡 Forma 的设计方式

| 关注点 | Forma 的方式 |
| --- | --- |
| 🧩 界面组合 | 插件注册到命名 Slot |
| 🌱 生命周期 | Cordis 管理依赖激活和销毁 |
| 📡 远程加载 | Manifest 描述版本化 SystemJS 入口 |
| 💬 业务通信 | 消费方依赖 `ctx.business.orderDetail` 这类接口 |
| 🔌 基础能力 | 宿主显式提供 HTTP、I18n、Store、Events、Logger 等服务 |
| 🛟 故障恢复 | Loader 处理版本、替换、失败报告和恢复 |

核心规则只有四条：

```text
界面是插件的贡献。
业务逻辑是插件的能力。
基础设施由宿主提供。
生命周期由插件负责。
```

## 🛠️ 一个真实插件

服务提供方在自己的插件包中发布业务接口：

```ts
export const name = 'order-detail';
export const inject = ['slot', 'http', 'store'];

export function apply(ctx: DetailContext, config: OrderDetailConfig) {
    const orderDetail = createOrderDetail(ctx, config.apiBaseUrl);
    ctx.provide('orderDetail', orderDetail);
    ctx.slot.register('overlays', createOrderDetailDrawer(orderDetail, ctx.store));
}
```

消费方声明依赖并调用公开接口：

```ts
export const inject = ['orderDetail', 'slot'];

export function apply(ctx: Context) {
    const detail = ctx.business.orderDetail;
    ctx.slot.register('order-actions', ({orderNumber}) => (
        <button onClick={() => detail.open(orderNumber)}>详情</button>
    ));
}
```

消费方不需要知道服务由哪个 Fiber 提供。提供方暂时卸载时，Cordis 会暂停依赖插件，服务恢复后再继续激活。

## 🔌 基础能力按需启用

宿主决定哪些共享能力存在。国际化也遵循这个规则。宿主可以默认使用英文，插件各自维护自己的命名空间和语言内容。

```ts
const forma = createForma({
    importModule,
    entryPolicy,
    i18n: {locale: 'en', fallbackLocale: 'en'},
});

export const inject = ['i18n'];

export function apply(ctx: Context) {
    ctx.i18n.register('orders', {
        en: {detail: {title: '订单详情'}},
    });
    ctx.i18n.t('orders.detail.title');
}
```

## ⚡ 一分钟理解运行时

```text
Manifest
   ↓
导入版本化入口
   ↓
激活 Cordis Fiber
   ↓
解析 inject，注册 Slot
   ↓
替换、暂停、恢复或销毁
```

这就是 Forma 的核心形状。页面仍然是 React，插件仍然是小型独立包，运行时为两者提供清晰的生命周期。

## 🏗️ 架构

```text
Manifest
   │
   ▼
@forma-mf/runtime ── 组装宿主运行时
   │
   ▼
@forma-mf/loader ── 加载入口并管理插件 Fiber
   │
   ├── @forma-mf/slot ── 命名插槽注册表
   ├── @forma-mf/react ── React 渲染适配器
   └── @forma-mf/service ── 可选 HTTP、I18n、Store、Events、Logger 工具
```

Forma 不会强制安装所有服务。宿主只选择需要的能力，并将它们注入 Root Context。

## 🌱 基于 Cordis

Forma 使用 [Cordis](https://github.com/cordiverse/cordis) 作为插件内核，而不是重新实现依赖注入与生命周期。每个 Forma 插件都是 Cordis 插件，每个 Forma 运行时都是一棵 Cordis `Context` 树。

![Forma 如何使用 Cordis：包、Cordis 原语与插件生命周期](./docs/cordis-integration.zh-CN.svg)

| Forma 包 | 用到的 Cordis API | 源码 |
| --- | --- | --- |
| `@forma-mf/runtime` | `new Context()`、`root.fiber.dispose()`、`declare module 'cordis'`（`Context.business`） | [`Forma.ts`](./packages/runtime/src/Forma.ts)、[`types.ts`](./packages/runtime/src/types.ts) |
| `@forma-mf/loader` | `root.use(plugin, config)`、`await fiber`、`fiber.isReady`、`fiber.inertia`、`fiber.dispose()`、`root.get()`、`ctx.provide()`、`ctx.effect()` | [`plugin-runtime.ts`](./packages/loader/src/plugin-runtime.ts)、[`business.ts`](./packages/loader/src/business.ts) |
| `@forma-mf/slot` | `extends Service`、`super(ctx, name)`、`ctx.effect()`、`declare module 'cordis'`（`Context.slot`） | [`slot-service.ts`](./packages/slot/src/slot-service.ts) |
| `@forma-mf/service` | `root.provide()`、`root.logger.exporter()`、`CordisLogger.format()` | [`install.ts`](./packages/service/src/install.ts)、[`logger.ts`](./packages/service/src/logger.ts) |

Forma 固定依赖 `cordis@4.0.0-rc.15`（MIT，[cordiverse/cordis](https://github.com/cordiverse/cordis)）。Cordis 负责依赖激活、暂停/恢复与销毁；Forma 在其上补齐 Manifest 驱动加载、`business:*` 服务作用域、Slot 注册与 React 渲染。

## 📦 工作区包

| 包 | 职责 |
| --- | --- |
| `@forma-mf/slot` | 管理 Slot 注册项、订阅和清理 |
| `@forma-mf/react` | 将 Slot 注册项渲染到 React 树 |
| `@forma-mf/loader` | 校验 Manifest、加载入口、激活 Fiber 并报告失败 |
| `@forma-mf/runtime` | 组装宿主运行时并应用 Manifest |
| `@forma-mf/service` | 可选的 HTTP、I18n、Store、Events 和 Logger 服务 |

当前项目以 pnpm workspace 形式维护，源码是 API 的唯一事实来源，npm 发布面仍在整理中。

## ✅ 构建与测试

```bash
# 构建插件和 Playground
pnpm build

# 执行完整测试套件
pnpm test
```

测试覆盖 Slot 所有权、React 挂载、依赖激活、Manifest 替换、失败恢复、业务服务契约、HTTP 乱序响应、共享 Store 和插件销毁。

## 🌍 部署到 GitHub Pages

仓库已经提供 [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)。

1. 将仓库推送到 GitHub。
2. 打开 **Settings → Pages**。
3. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
4. 推送到 `main` 分支，或手动运行 **Deploy playground to GitHub Pages**。

构建会自动处理项目站点路径、用户站点路径、远程插件资产以及刷新子路由所需的 `404.html`。

## 📌 项目状态

🌱 Forma 目前仍处于早期阶段。运行时契约和示例保持小而清晰，稳定版本发布前 API 可能继续演进。

💬 欢迎提交 Issue 和聚焦明确的 Pull Request。修改生命周期或依赖行为时，请同时补充失败测试。

## ☕ 支持 Forma

如果 Forma 对你有帮助，欢迎请 range 喝杯咖啡 ☕。💛

<table>
  <tr>
    <td align="center">
      <img src="./docs/buyMeACoffee/d316468ea1d3f6fe0a1df7ada2157656.jpg" alt="微信支付二维码" width="260">
      <br><sub>💚 微信支付</sub>
    </td>
    <td align="center">
      <img src="./docs/buyMeACoffee/59841d7f27270da3704bbf03e2d9d054.jpg" alt="支付宝二维码" width="260">
      <br><sub>💙 支付宝</sub>
    </td>
  </tr>
</table>

## 📄 License

MIT

<sub>🧩 #微前端 #插件化 #React #Cordis #SystemJS · Built by range.</sub>
