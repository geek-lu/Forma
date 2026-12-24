# 架构与生命周期

Forma 只做四件事：组装一个 Cordis Root Context、提供 Slot 注册表、在清单驱动下管理插件 Fiber、把 Slot 渲染到 React。理解这四件事以及它们之间的边界，就能理解仓库中的大部分代码。

## 仓库地图

| 路径 | 内容 |
| --- | --- |
| `packages/runtime` | `createForma`、Root Context、SlotService 与 Loader 的组装 |
| `packages/loader` | 清单校验、动作规划、入口导入、插件 Fiber 运行时、业务服务命名空间 |
| `packages/slot` | 命名插槽注册表、`SlotService` 与注册清理 |
| `packages/react` | `FormaProvider`、`Manifest`、`Slot` 与错误边界 |
| `packages/service` | 可选的 HTTP、Store、Logger 工具和 `installServices` |
| `examples/playground` | 可运行的真实宿主：React Router、Runtime、顶层服务、页面清单与 Vite 配置 |
| `examples/plugins` | 按业务领域拆分的真实远程插件，每个插件独立构建 |
| `examples/ui` | 宿主与插件共享的 UI 契约，经 SystemJS 提供 |
| `examples/cdn` | 版本化的 `System.register` 插件产物，Playground 与 Pages 构建的插件来源 |
| `.github/workflows/deploy-pages.yml` | 构建并部署 Playground 到 GitHub Pages 的流水线 |

## 各包职责

### @forma-mf/runtime：组装宿主运行时

`packages/runtime/src/Forma.ts` 中的 `Forma` 构造时创建：

- `root = new Context()`；
- `slot = new SlotService(root, 'slot', {exclusive: ['root']})`；
- Loader：`createLoader(root, importModule, entryPolicy, topLevelServices)`；
- 一个 `AsyncDisposableStack`，把 `root.fiber` 与 Loader 的释放登记进去，`dispose()` 时按后进先出释放。

公开入口 `packages/runtime/src/index.ts` 只导出 `createForma`、`Forma`、`FormaOptions`、`EntryPolicy`、`ManifestFailure` 和 `ManifestResult`。`Forma` 暴露 `applyManifest`、`getActiveRecords`、`getFailures`、`getBusinessServices` 和 `dispose`。

### @forma-mf/loader：清单与插件生命周期

`packages/loader/src/loader.ts` 是调度层：校验 Manifest、用队列串行化 `applyManifest`、绑定 revision 与清单指纹、保存最近一次失败。它把执行交给 `packages/loader/src/plugin-runtime.ts` 的 `PluginRuntime`：

- 导入入口并调用 `validatePlugin`（`packages/loader/src/plugin.ts`）校验 `name`、`inject`、`apply`；
- 校验导出的 `name` 与清单目标的 `name` 一致；
- 通过 `packages/loader/src/business.ts` 的 `scopePlugin` 把插件 Context 的 `provide` 和 `inject` 收进 `business:*` 命名空间；
- 用 `root.use(plugin, config)` 创建 Cordis Fiber，等待初次激活，并按动作执行替换、恢复和移除；
- 维护 active record 与业务服务目录。

`packages/loader/src/manifest.ts` 是纯状态转换层：`validateManifest` 负责入口策略、JSON-safe 校验与入口解析，`planManifest` 生成 `install`、`keep`、`replace`、`dispose` 动作，不导入插件也不操作 Fiber。

### @forma-mf/slot：命名插槽注册表

`packages/slot/src/slot-registry.ts` 保存每个 Slot 名称下的注册项，按 `order` 降序、相同 `order` 按注册先后排序，并通过订阅通知变化。`SlotService`（`packages/slot/src/slot-service.ts`）把 `register` 包在 `ctx.effect` 中，因此注册项的生命周期绑定到调用插件的 Fiber。

`createForma` 创建 SlotService 时把 `root` 设为独占 Slot：同一时间只允许一个注册项，重复注册会抛出 `root 不可重复`。其他 Slot 默认可注册多个值。`register` 的第三个参数支持 `{order?: number}`，数值越大越靠前。

### @forma-mf/react：React 适配层

`packages/react/src/provider.tsx` 提供 `FormaProvider`，它接受 `forma`（同时提供 Slot 与清单提交能力）或仅提供 `slot`（仅渲染插槽）两种互斥形式。

`packages/react/src/manifest.tsx` 提供 `Manifest`：

- 接受同步的 `value` 或接收 `AbortSignal` 的异步 `load`；
- 合并父级清单与当前清单的 `plugins`，同一 logicalId 由子级覆盖；
- 省略 `revision` 时按当前 `forma` 自动递增；
- 提交给 `forma.applyManifest`，成功后向子树提供新的清单上下文；
- 等待时显示 `fallback`，失败时显示 `errorFallback`（属性为 `error`、`failures`、`retry`），未提供 `errorFallback` 时直接抛出错误。

`packages/react/src/slot.tsx` 的 `Slot` 通过 `useSyncExternalStore` 订阅 Slot 快照并渲染注册项；每个注册项包在独立的 `ErrorBoundary` 中。`globalThis.dev === true` 时，它额外通过 Portal 绘制不拦截交互的彩色边框与组件名角标。`examples/playground/src/main.tsx` 打开了这个开关，因此演示站在线上也显示 Slot 边界。

### @forma-mf/service：可选能力工具箱

`packages/service/src/index.ts` 导出 HTTP、Store、Logger 和 `installServices`。Runtime 不会自动安装这些能力；宿主决定安装哪些、以什么实现安装。`installServices` 只是逐个调用 `root.provide(name, value)` 并返回一个逆序释放器。

## 从 Manifest 到界面的一条完整链路

1. 宿主调用 `createForma({importModule, entryPolicy})`，得到 Root Context、SlotService 和 Loader。宿主随后通过 `installServices` 注入 HTTP、Store、Router 等顶层服务。
2. React 根渲染 `<FormaProvider forma={forma}>`。页面上的 `<Manifest value={...}>` 或 `<Manifest load={...}>` 解析清单，合并父级插件，生成 revision 并调用 `forma.applyManifest`。
3. Loader 校验 Manifest：检查字段、JSON-safe 配置、入口 URL 和 `allowedOrigins`，然后按现有 active record 规划 `install`、`keep`、`replace`、`dispose`。
4. PluginRuntime 并行导入需要的入口，校验插件导出，校验 `name` 与清单一致，并通过 `scopePlugin` 包装插件。
5. Cordis 用 `root.use(plugin, config)` 创建 Fiber。Cordis 根据 `inject` 等待依赖服务；依赖齐全后执行 `apply(ctx, config)`。
6. 插件在 `apply` 中调用 `ctx.provide('orderDetail', service)` 发布业务服务，调用 `ctx.slot.register('overlays', Component)` 贡献视图，或用 `ctx.effect` 管理自己的资源。
7. `SlotService` 更新注册表并通知订阅者；`<Slot name="overlays" />` 通过 `useSyncExternalStore` 得到新的快照并渲染组件。界面从不直接导入远程插件实现。

## 顶层服务与业务服务的边界

| 类别 | 谁提供 | 如何声明与访问 | 例子 |
| --- | --- | --- | --- |
| 顶层服务 | 宿主显式安装，或 Cordis/Forma 内建 | `inject: ['http']`，直接使用 `ctx.http` 或 `ctx.slot` | `slot`、`http`、`store`、`events`、`router`、`logger` |
| 业务服务 | 插件通过 `ctx.provide` 发布 | 提供方调用 `ctx.provide('orderDetail', service)`；消费方 `inject: ['orderDetail']`，读取 `ctx.business.orderDetail` | `orderDetail`、`locale` |

`packages/loader/src/business.ts` 的默认顶层服务名是：

```ts
const DEFAULT_TOP_LEVEL_SERVICES = [
  'http', 'events', 'store', 'router', 'slot', 'logger',
] as const;
```

`normalizeServiceName` 的规则很简单：名字已经在顶层服务集合中时保持不变，否则加上 `business:` 前缀。`scopePlugin` 会规范化插件的 `inject`，并拦截插件的 `provide`：

- 插件不能提供顶层服务，否则抛出 `插件不能提供顶层服务：<name>`。
- 插件执行 `ctx.provide('orderDetail', service)` 时，实际注册为 `business:orderDetail`，同时出现在 `forma.getBusinessServices()` 中。
- 消费方写 `inject: ['orderDetail']` 即可，Loader 会把它规范化为 `business:orderDetail`；消费方通过 `ctx.business.orderDetail` 读取，不需要知道提供方是哪个 Fiber。

`createForma` 的 `topLevelServices` 可选参数会整体替换默认列表。如果宿主安装了自定义顶层服务（例如 `auth`），并希望插件以 `inject: ['auth']`、`ctx.auth` 使用它，需要把它与仍要保留的默认名一起传入：

```ts
const forma = createForma({
  importModule,
  entryPolicy,
  topLevelServices: ['http', 'events', 'store', 'router', 'slot', 'logger', 'auth'],
});
```

## 依赖激活、暂停与恢复

每个 Forma 插件在 Cordis 中对应一个 Fiber。`inject` 中的名字是 Fiber 的服务依赖：

- 依赖尚未提供时，Fiber 处于 PENDING；Cordis 先保留它，等服务出现后再执行 `apply`。因此清单中插件的顺序不要求提供方一定排在消费方前面。
- 提供方被卸载时，Cordis 会暂停依赖它的 Fiber；提供方重新出现后，同一个 Fiber 可以恢复执行。Loader 对清单中的 `keep` 动作不会把暂时暂停的消费者当作失败，而是保留记录等待恢复。
- 新安装或替换的插件如果结束时仍未就绪，Loader 会清理候选并报告 `dependency` 失败，错误信息列出缺失的 `inject` 名称。若 `keep` 的消费者在重新激活时抛错，Loader 会移除它的记录并报告 `activate` 失败，下一次清单提交可以重试。

这就是为什么业务调用应该依赖 `ctx.business.orderDetail` 而不是约定事件名：提供方暂时下线时，依赖它的消费方会被暂停，提供方回来后再继续，而不是在服务缺失时继续运行。

## 替换、失败恢复与释放

`planManifest` 会根据逻辑 ID 生成四种动作：

- `install`：逻辑 ID 尚未激活；
- `keep`：名称、版本、入口和配置均未变化；
- `replace`：同一逻辑 ID 的插件身份、版本、入口或配置发生变化；
- `dispose`：当前清单不再包含该逻辑 ID。

替换时，Loader 会先导入并校验候选模块，再释放旧 Fiber。候选导入或导出校验失败时，旧实例保持运行；候选激活或依赖检查失败时，Loader 清理候选，并用旧模块与旧配置恢复旧插件。若恢复也失败，失败列表会同时包含原始失败与 `recover` 阶段失败，且不再保留该逻辑 ID 的 active record。失败项的具体字段和清单行为见 [Manifest 与入口加载](./manifests.md)。

资源释放统一通过 Cordis 的 effect 机制完成：

- `SlotService.register` 使用 `ctx.effect`，Fiber 销毁时自动移除注册项；
- `ctx.on` / `ctx.once` 注册的事件监听会在插件卸载时移除；
- 插件自定义的定时器、订阅、DOM 监听器应写成 `ctx.effect(() => () => cleanup())`，不要依赖外部手动卸载；
- `loader.dispose()` 会拒绝新的清单、等待已入队的清单完成并释放全部 active record；`forma.dispose()` 再用 `AsyncDisposableStack` 释放 Loader 与 Root Context。

`examples/playground/src/main.tsx` 的热更新清理顺序是：卸载 React root、释放 Router、等待 `forma.dispose()`、再释放宿主服务，覆盖了视图、路由、插件和服务的完整所有权链。
