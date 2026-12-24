# 快速开始

本页从获取代码开始，带你启动 Forma 的 Playground，并运行构建与测试。

## 环境准备

- Node.js 22 或更高版本。
- pnpm 12 或更高版本。仓库根目录 `package.json` 通过 `packageManager` 固定了 `pnpm@12.30.1`，`.github/workflows/deploy-pages.yml` 也使用 Node 22 与 pnpm 12.30.1。
- 一个支持 ES2022 和 SystemJS 的现代浏览器。

仓库使用 pnpm workspace（配置见 `pnpm-workspace.yaml`），包含 `packages/*`、`examples/playground`、`examples/ui` 和 `examples/plugins/*/*`。请使用 pnpm 安装依赖并运行脚本：根目录脚本本身调用 `pnpm --filter`，而且 `package.json` 通过 `devEngines.packageManager` 约束包管理器，`npm install` 或 `npm run` 都可能被 npm 直接拒绝。

## 获取代码并安装依赖

直接克隆仓库，或从 GitHub 下载 ZIP 后解压：

```bash
git clone <仓库地址> Forma
cd Forma
pnpm install
```

如果你已经拿到源码目录，只需在仓库根目录执行：

```bash
pnpm install
```

## 启动开发环境

```bash
pnpm dev
```

根目录的 `dev` 脚本执行 `pnpm --filter @forma/playground dev`。Playground 还定义了 `predev`，会先重新构建运行时包与所有示例插件，然后启动 Vite。首次启动会比后续启动慢一些，因为需要先产出各插件的 System.register 文件。打开终端中 Vite 输出的地址即可访问运营台。

开发服务器会通过 `examples/playground/vite.config.ts` 中的中间件，把 `/plugins/*` 请求映射到本地的 `examples/cdn` 目录；因此修改或重新构建插件后，不需要重启 Vite 也能读取新的插件文件。

## 构建与测试

下面两条命令分别用于构建与运行测试：

```bash
pnpm build
pnpm test
```

根目录的 `build` 脚本调用 `pnpm --filter @forma/playground build`。Playground 的 `prebuild` 先执行 `build:packages` 和全部示例插件的构建，然后执行 `tsc -p tsconfig.json` 与 `vite build`。构建产物位于 `examples/playground/dist`，其中包含 CDN 插件文件、`system.min.js` 和供静态站点回退使用的 `404.html`。

如果要单独构建运行时包，可以执行：

```bash
pnpm --dir examples/playground run build:packages
```

## Playground 展示了什么

Playground 是一个由独立插件组成的运营台，入口在 `examples/playground/src/main.tsx`，页面路由在 `examples/playground/src/app.tsx`。

- **常驻壳层与页面清单。** `examples/playground/src/pages/layout.tsx` 用 `shared.json` 装配常驻布局与全局浮层；`home.json`、`orders.json`、`placeholder.json` 分别描述各页面需要的插件。页面切换时，子页面的 `Manifest` 会合并父级清单并提交给 Loader。
- **界面由插件贡献。** 订单列表、订单操作、订单详情浮层、首页指标卡、侧边栏和工作区标签都来自 `examples/plugins/` 下的独立插件。订单列表在自己的页面中渲染 `order-actions` Slot，订单操作插件把详情操作委托给业务服务。
- **业务服务协作。** `examples/plugins/orders/order-detail/src/index.tsx` 提供 `ctx.business.orderDetail`，`order-actions` 与 `order-list` 通过 `ctx.business.orderDetail.open(orderNumber)` 调用，不依赖事件名或组件层级。
- **宿主服务显式安装。** `examples/playground/src/services.ts` 安装 HTTP、Events、Store、Router，并通过 `installLogger` 配置日志输出。
- **运行时替换与失败恢复。** `examples/cdn/plugins/` 保留了不同版本的插件产物，清单切换版本或配置时 Loader 会执行替换、恢复和销毁。具体规则见 [Manifest 与入口加载](./manifests.md)。

Playground 在 `examples/playground/src/main.tsx` 中设置了 `globalThis.dev = true`，因此开发和生产构建都会显示 Slot 调试边框：每个注册项有彩色边框和组件名角标，浮层也包含在内。调试层通过 Portal 绘制，不接收指针事件。它用于在界面上直接看出每块区域由哪个插件贡献；接入自己的宿主时，不要设置 `globalThis.dev` 即可关闭。

## 下一步

- 想把 Forma 接入已有项目：阅读[在现有项目中安装](./installation.md)。
- 想理解 Loader、Cordis Fiber 与 Slot 如何协作：阅读[架构与生命周期](./architecture.md)。
- 想编写并发布远程插件：阅读[创建插件](./plugins.md)。
