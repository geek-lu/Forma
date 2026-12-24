# Forma 简介

Forma 是一个基于 Cordis、React 和 SystemJS 的微前端插件运行时，面向由多个团队或多个发布单元共同维护同一页面的前端系统。它把页面拆成独立插件：插件通过命名 Slot 贡献界面，通过业务服务暴露能力，宿主应用提供基础设施，Manifest 决定当前需要加载哪些插件。

当前仓库处于早期阶段，运行时契约和示例保持小而清晰，API 可能继续演进。Forma 通过 npm 提供 `@forma-mf/runtime`、`@forma-mf/react`、`@forma-mf/service`、`@forma-mf/slot` 与 `@forma-mf/loader` 等包；宿主项目可以直接安装使用，不需要克隆本仓库。

## 为什么需要 Forma

一个页面最初通常是一棵 React 树。产品发展后，工作台、订单、数据看板和消息等区域会自然形成不同的团队边界。所有团队仍然要修改同一个页面，于是出现几个具体问题：

- 页面上的某块区域由哪个团队负责，构建产物里看不出来。
- 替换一个能力是否必须重新构建并发布整个页面。
- 订单操作如何通过稳定接口打开详情，而不是约定一组容易失效的事件名。
- 路由离开后哪些插件应该被卸载，提供方暂时不可用时消费方如何等待。

Forma 把这些边界落到运行时：

- **界面是插件的贡献。** 插件调用 `ctx.slot.register()` 向命名 Slot 注册视图，React 侧的 `Slot` 负责渲染。
- **业务逻辑是插件的能力。** 插件通过 `ctx.provide('orderDetail', service)` 发布业务服务，消费方声明 `inject: ['orderDetail']` 后读取 `ctx.business.orderDetail`。
- **基础设施由宿主提供。** 宿主显式安装 HTTP、Store、Events、Router 等顶层服务，Runtime 不会擅自安装全部能力。
- **生命周期由 Cordis Fiber 管理。** 插件声明依赖，Cordis 负责等待、激活、暂停、恢复和销毁；Loader 负责 Manifest 校验、导入、替换、失败报告和释放。

## 架构一览

```text
Manifest（revision + plugins）
   │
   ▼
@forma-mf/runtime ── createForma：root Context + SlotService + Loader
   │
   ▼
@forma-mf/loader ── 校验清单、规划动作、导入入口、管理插件 Fiber
   │
   ├── Cordis Context ── 依赖注入与 Fiber 生命周期
   ├── @forma-mf/slot ── 命名插槽注册表与清理
   ├── @forma-mf/react ── FormaProvider、Manifest、Slot
   └── @forma-mf/service ── 可选 HTTP、Store、Logger、installServices
```

宿主提供 `importModule(entry)` 决定远程入口如何导入；Playground 使用 SystemJS，并通过 `examples/playground/src/remote.ts` 注册 React、JSX 运行时、`@forma-mf/react` 和共享 UI 模块。Loader 负责把 Manifest 中的逻辑插件目标变成 Cordis Fiber，并把失败汇总为 `ManifestFailure`。

## 本指南的阅读路线

| 文档 | 适合谁读 | 解决的问题 |
| --- | --- | --- |
| [快速开始](./quick-start.md) | 准备使用 Forma 的 React 开发者 | 通过 npm 安装、创建运行时并渲染第一个 Slot |
| [在现有项目中安装](./installation.md) | 准备接入 Forma 的宿主开发者 | 完整依赖集合、可选服务与最小宿主接线 |
| [架构与生命周期](./architecture.md) | 需要理解运行时行为的人 | 仓库地图、包职责、服务边界、依赖与释放流程 |
| [Manifest 与入口加载](./manifests.md) | 维护清单、版本和发布策略的人 | 清单结构、logicalId、revision、entryPolicy 与失败恢复 |
| [创建插件](./plugins.md) | 开发远程插件的团队 | 包结构、Webpack System 产物、插件协议、Slot 与业务服务 |
| [宿主服务与业务服务](./services.md) | 宿主与插件接口设计者 | HTTP、Store、Logger、Router、Events 及业务服务边界 |
| [构建、部署与故障排查](./deploy.md) | 维护演示站和发布流水线的人 | CDN 产物、GitHub Pages、base path、404 回退与排查 |
| [常见问题](./faq.md) | 接入前确认兼容性的开发者 | React 版本要求、包名、Node 环境与依赖选择 |

## 开始前需要知道

在已有项目中使用 Forma 需要 Node.js 22+、React 19（官方支持版本；React 16.14–18 的手动兼容方案见[常见问题](./faq.md)），以及 npm 10+ 或 pnpm 12+；安装 npm 包后即可创建运行时并接入 React。只有运行官方 Playground 或参与仓库开发时，才需要克隆仓库并使用 pnpm 12+（根目录 `package.json` 固定了 `pnpm@12.30.1`，GitHub Pages 工作流使用 Node 22 与 pnpm 12.30.1）。

如果你想把 Forma 接入自己的项目，请从[快速开始](./quick-start.md)或[在现有项目中安装](./installation.md)进入；如果想先看运行效果，可以打开[在线演示](https://geek-lu.github.io/Forma/)。
