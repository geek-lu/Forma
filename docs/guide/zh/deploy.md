# 构建、部署与故障排查

本页说明如何构建 Playground、生成并发布 CDN 插件产物，以及部署到 GitHub Pages 时 base path 和 404 回退如何处理。

## 本地构建与测试命令

在仓库根目录执行：

```bash
pnpm install
pnpm test
pnpm build
```

- `pnpm test` 执行 `pnpm exec vitest run`，覆盖 Slot 所有权、React 挂载、依赖激活、Manifest 替换、失败恢复、业务服务、HTTP、Store 和插件释放。
- `pnpm build` 调用 `pnpm --filter @forma-mf/playground build`。Playground 的 `prebuild` 会先运行 `build:packages` 和全部示例插件构建，再运行 `pnpm run typecheck && vite build`。
- 产物位于 `examples/playground/dist`。

下面按顺序展示只构建运行时包、只构建一个插件、启动开发服务器和预览生产构建：

```bash
pnpm --dir examples/playground run build:packages
pnpm --filter @forma-example/order-detail build
pnpm dev
pnpm --filter @forma-mf/playground preview
```

预览子路径构建时，用与构建时相同的 `VITE_BASE_PATH` 启动 `preview`，否则页面资源会按错误的基路径请求。

## 构建产物与 CDN 资源

插件由各自的 Webpack 配置输出为 `System.register` 模块，目录结构是：

```text
examples/cdn/plugins/<plugin-name>/<version>/index.js
```

`examples/playground/vite.config.ts` 中的 `cdnAssets()` 插件会递归读取 `examples/cdn/plugins` 下的所有 `.js` 文件，并按相对于 `examples/cdn` 的路径写入 Playground 构建产物：

```text
examples/playground/dist/
├── index.html
├── 404.html
├── system.min.js
├── favicon.svg
├── assets/
└── plugins/
    ├── order-detail/1.1.0/index.js
    ├── order-list/1.1.0/index.js
    ├── order-actions/1.1.0/index.js
    └── ...其他插件版本目录
```

因此生产构建不依赖 Vite 开发中间件即可加载所有版本化插件。开发与预览时，`serveCdnPlugins()` 中间件把 `/plugins/*` 请求直接映射到 `examples/cdn`，设置 `Content-Type: text/javascript; charset=utf-8` 和 `Cache-Control: no-store`；该中间件会拒绝解析到 `examples/cdn` 目录之外的路径。

`public/system.min.js` 与 `public/favicon.svg` 由 Vite 原样复制到 `dist`。`index.html` 使用 `<base href="%BASE_URL%" />` 和 `<script src="system.min.js"></script>`，让宿主在任意部署路径下都能加载 SystemJS 与远程插件。

## GitHub Pages 工作流

仓库已经提供 `.github/workflows/deploy-pages.yml`。启用步骤：

1. 将仓库推送到 GitHub。
2. 打开仓库的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
4. 推送到 `main` 分支，或手动运行 **Deploy playground to GitHub Pages**。

工作流做四件事：

1. 检出代码，按 `pnpm/action-setup@v4` 安装 pnpm 12.30.1，按 `actions/setup-node@v4` 安装 Node 22，并执行 `pnpm install --frozen-lockfile`。
2. 根据仓库类型设置 `VITE_BASE_PATH`：仓库名以 `.github.io` 结尾时设为 `/`，否则设为 `/<仓库名>/`；然后执行 `pnpm --filter @forma-mf/playground build`。
3. 用 `actions/upload-pages-artifact@v3` 上传 `examples/playground/dist`。
4. 用 `actions/deploy-pages@v4` 发布到 `github-pages` 环境。

工作流拥有 `pages: write` 和 `id-token: write` 权限，并使用 `concurrency: pages` 避免并发部署互相覆盖。

## 站点 base path 与 VITE_BASE_PATH

`examples/playground/vite.config.ts` 对 `base` 的解析顺序是：

1. 如果设置了环境变量 `VITE_BASE_PATH`，直接使用它；
2. 否则读取 `GITHUB_REPOSITORY`（格式为 `owner/repo`），取最后一段 `repo`；
3. 如果 `repo` 存在且不以 `.github.io` 结尾，使用 `/repo/`；否则使用 `/`。

因此：

- 用户站点仓库（例如 `username.github.io`）部署在 `/`。
- 普通项目仓库（例如 `geek-lu/Forma`）部署在 `/Forma/`。
- 你可以在本地或 CI 中用 `VITE_BASE_PATH` 显式覆盖，例如 `VITE_BASE_PATH=/Forma/ pnpm --filter @forma-mf/playground build`。按工作流和 `<base>` 的用法，保留结尾的 `/` 更稳妥。

运行时宿主也围绕 `document.baseURI` 工作：

- `examples/playground/index.html` 设置 `<base href="%BASE_URL%" />`，Vite 会把 `%BASE_URL%` 替换成上面解析出的 `base`。
- `examples/playground/src/main.tsx` 从 `document.baseURI` 取目录路径，去掉结尾的 `/` 后作为 React Router 的 `basename`。
- `examples/playground/src/host.ts` 把 `entryPolicy.baseUrl` 设置为 `new URL('.', document.baseURI).href`；Manifest 中的 `/plugins/...` 入口会按该基路径解析，`allowedOrigins` 仍为当前站点 origin。
- 插件通过 `router.getPath()` / `router.push()` 看到和传递的是剥离部署 basename 之后的应用内路径，因此插件不需要知道站点是部署在 `/` 还是 `/Forma/`。契约见 [宿主服务与业务服务](./services.md)。

## 404 回退与刷新子路由

`vite.config.ts` 的 `cdnAssets()` 在 `writeBundle` 阶段把生成的 `index.html` 复制为 `404.html`。GitHub Pages 对不存在的路径返回这个页面，而不是平台默认的 404；页面中的 `<base>` 与 BrowserRouter 的 `basename` 会让应用重新启动并解析当前子路由（例如 `/Forma/order`）。因此直接访问或刷新子路由不会丢失站点资源。

如果使用其他静态托管平台，需要自行配置等价的 SPA 回退：所有未匹配的请求返回站点的 `index.html`。Forma 本身不提供服务器端路由。

## 生产环境验证步骤

1. 执行 `pnpm build` 后检查产物：

```bash
test -f examples/playground/dist/index.html
test -f examples/playground/dist/404.html
test -f examples/playground/dist/system.min.js
find examples/playground/dist/plugins -name index.js | sort
```

2. 在本地按部署基路径预览。例如项目站点：

```bash
VITE_BASE_PATH=/Forma/ pnpm --filter @forma-mf/playground build
VITE_BASE_PATH=/Forma/ pnpm --filter @forma-mf/playground preview
```

3. 打开页面，进入订单页并刷新，确认：

- 首页、订单页和未知路径都能加载，刷新子路由不会出现平台默认 404。
- 网络面板中插件入口请求形如 `/Forma/plugins/order-detail/1.1.0/index.js`，返回 JavaScript 且状态为 200。
- 页面上的 Slot 调试边框可见（Playground 设置 `globalThis.dev = true`）；关掉这个开关后不应再出现调试层。
- 组件、静态资源和插件入口都位于当前 `base` 下，没有请求到域名根路径的 `/assets` 或 `/plugins`。

## 常见故障排查

### 页面提示“SystemJS 未加载”

宿主必须在任何插件导入前加载 SystemJS。检查 `index.html` 是否包含 `system.min.js` 的脚本标签，以及构建产物中是否有该文件。Playground 的 `examples/playground/src/remote.ts` 在 `System` 不存在时会抛出这个错误。

### Manifest 失败：入口来源不在可信来源列表

检查 `entryPolicy.baseUrl` 与 `allowedOrigins`：两者都必须是绝对 HTTP(S) URL；解析后的入口 origin 必须精确出现在 `allowedOrigins` 中。使用相对或站内入口时，`baseUrl` 的 origin 也必须在列表内。若插件托管在独立 CDN，把 CDN origin 加入 `allowedOrigins`。

### 插件依赖未就绪或一直不激活

`forma.getFailures()` 中 `phase: 'dependency'` 的错误会列出缺失的服务名：

- 顶层服务是否已在创建清单前通过 `installServices` 安装；自定义顶层服务是否加入 `createForma` 的 `topLevelServices`（该参数会替换默认列表）。
- 业务服务提供方是否在同一份清单中，且确实调用了 `ctx.provide('name', value)`。
- 消费方 `inject` 使用的是服务名（例如 `orderDetail`），而不是 `business:orderDetail`；两者都能被规范化，但通常写前者即可。
- 提供方暂时不存在时，Cordis 会暂停消费方而不是报错；下一次清单提交或提供方恢复后，Fiber 会继续。

### 刷新子路由出现 404

先确认 `examples/playground/dist/404.html` 存在，再确认 GitHub Pages 的 Source 是 **GitHub Actions**（不是从分支目录直接发布）。如果托管在其他平台，需要配置 SPA 回退到 `index.html`。

### 静态资源或插件入口 404

最常见原因是 `VITE_BASE_PATH` 与实际部署路径不一致。项目站点的值应类似 `/Forma/`，用户站点为 `/`，并保留结尾斜杠。还要确认 Manifest 的 `entry` 指向的 `<plugin>/<version>` 目录确实存在于 `examples/cdn/plugins`，并且构建产物 `dist/plugins` 中包含它；修改版本后需要重新构建。

### revision 相关错误

- **“清单 revision N 已过期”**：这份清单的 revision 小于 Loader 已接受的最新值，返回 `accepted: false`。更新到更大的 revision 再提交。
- **“revision N 已绑定到另一份清单”**：同一个 revision 被用于不同内容、不同入口或不同插件顺序。改用新的 revision；重试同一份失败清单时保持 revision 与内容完全一致。
- **“同一版本不能修改 entry”**：同一 `name` + `version` 下更换入口 URL 被拒绝。提升 `version`，把产物放到新的版本目录，并更新清单中的 `entry`。

### 插件导出无效或 name 不一致

Loader 在 `export` 阶段校验插件，要求模块导出非空字符串 `name`、字符串数组 `inject` 和函数 `apply`，且 `name` 必须与 Manifest 目标的 `name` 相同。检查 Webpack 是否以 `library.type: 'system'` 输出，以及模块是否真的导出了这些成员。

### 抛出“root 不可重复”

`root` 是 `createForma` 创建的独占 Slot，只允许一个注册项。让一个插件负责布局注册，其他插件使用各自的 Slot；替换布局时通过相同 logicalId 的新版本触发 Loader 的 `replace`，不要同时注册两个 `root`。

### 出现重复 React 或共享模块未定义

插件的 `externals` 必须与宿主的 SystemJS 共享模块完全对应。检查 `examples/playground/src/remote.ts` 的注册列表，以及插件的 `webpack.config.cjs`；Playground 在 `vite.config.ts` 中使用 `resolve.dedupe: ['react', 'react-dom']` 避免重复 React。独立宿主也应固定同一份 React（官方为 React 19；低版本见 FAQ），并让所有运行时共享模块在首次 `System.import` 前完成注册。
