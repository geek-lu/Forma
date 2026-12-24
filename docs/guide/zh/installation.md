# 在现有项目中安装

本页说明如何把 Forma 接入一个已有的 React 项目。先说明发布状态，再给出当前可用的 workspace 消费方式，最后给出最小宿主接线。

## 发布状态与安装前提

当前仓库中的 `@forma/runtime`、`@forma/react`、`@forma/slot`、`@forma/loader` 和 `@forma/service` 都是 `"private": true`，**尚未发布到 npm**。因此下面的 npm/pnpm 安装命令是发布后的目标路径，今天直接执行不会成功；这也不代表本地代码不可用。

目标依赖集合如下：

| 依赖 | 作用 | 当前约束 |
| --- | --- | --- |
| `@forma/runtime` | `createForma`、Host 运行时、清单应用 | 仓库版本 `0.1.0` |
| `@forma/react` | `FormaProvider`、`Manifest`、`Slot` | peer 依赖 `react`/`react-dom` `^19.0.0` |
| `@forma/slot` | Slot 类型扩展（`ctx.slot`）与注册表 | 插件也用它获得 `ctx.slot` 的类型 |
| `@forma/service` | 可选的 HTTP、Store、Logger 与 `installServices` | 不自动安装任何服务 |
| `cordis` | 插件内核 | 固定使用 `4.0.0-rc.15` |
| `react`、`react-dom` | 宿主与 React 适配器 | `^19.0.0` |

`@forma/loader` 会作为 `@forma/runtime` 和 `@forma/react` 的内部依赖被解析，宿主通常不需要直接导入它。

## 发布后的安装命令

以下命令只在相关包正式发布到 npm 后可用：

```bash
npm install @forma/runtime @forma/react @forma/slot @forma/service cordis@4.0.0-rc.15 react react-dom
```

或使用 pnpm：

```bash
pnpm add @forma/runtime @forma/react @forma/slot @forma/service cordis@4.0.0-rc.15 react react-dom
```

在这之前，请使用下面的本地 workspace 方式。

## 当前从本地 workspace 消费

Forma 的包入口指向各自的 `dist/index.js` 与 `dist/index.d.ts`，所以消费前必须先安装仓库依赖并构建运行时包：

```bash
cd /path/to/Forma
pnpm install
pnpm --dir examples/playground run build:packages
```

`build:packages` 会依次构建 `@forma/slot`、`@forma/service`、`@forma/loader`、`@forma/runtime` 和 `@forma/react`。修改这些包的源码后需要重新执行，或直接运行 `pnpm build`。

### 方式一：把宿主放进同一个 pnpm workspace

这是当前最稳妥的方式。把宿主包加入一个包含 Forma 包的 pnpm workspace（例如在 Forma 仓库中新增 `apps/my-host` 并把 `apps/*` 加入 `pnpm-workspace.yaml`），然后在宿主 `package.json` 中使用 `workspace:*`：

```json
{
  "dependencies": {
    "@forma/runtime": "workspace:*",
    "@forma/react": "workspace:*",
    "@forma/slot": "workspace:*",
    "@forma/service": "workspace:*",
    "cordis": "4.0.0-rc.15",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

`workspace:*` 会被 pnpm 解析到本地包，共享同一套依赖解析，也能避免 React 被装成多份。

### 方式二：在外部项目中使用本地 link

如果暂时不想调整 workspace，可以用 pnpm 的 `link:` 协议指向本地包目录：

```json
{
  "dependencies": {
    "@forma/runtime": "link:../Forma/packages/runtime",
    "@forma/react": "link:../Forma/packages/react",
    "@forma/slot": "link:../Forma/packages/slot",
    "@forma/service": "link:../Forma/packages/service",
    "cordis": "4.0.0-rc.15",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

这里的 `../Forma` 需要替换成你的实际相对路径。由于各 `@forma/*` 包内部通过 `workspace:*` 相互依赖，请先在 Forma 仓库执行 `pnpm install` 和包构建，并保持宿主与 Forma 使用同一个 React 19 版本；如果构建工具出现重复 React 实例，配置 dedupe（Playground 在 `examples/playground/vite.config.ts` 中配置了 `resolve.dedupe: ['react', 'react-dom']`）。不建议使用 `file:` 复制包，因为 `workspace:*` 依赖在独立复制后无法解析。

## 准备远程入口导入与共享模块

Forma 不规定远程模块一定要用 SystemJS，但仓库中的插件产物是 `System.register` 格式，宿主必须提供一个 `importModule(entry): Promise<unknown>` 函数。浏览器宿主需要先加载 SystemJS，并把插件在 Webpack `externals` 中声明的共享模块注册到 SystemJS。Playground 的完整实现在 `examples/playground/src/remote.ts`：它注册 `react`、`react/jsx-runtime`、`react/jsx-dev-runtime`、`@forma/react` 和 `@forma-example/ui`，并在导入失败时清理 SystemJS 的失败缓存以允许重试。

下面是最小宿主中共享 React 与 JSX 运行时的片段：

```ts
import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';

declare const System: {
  resolve(name: string): string;
  has(url: string): boolean;
  get(url: string): unknown;
  set(url: string, module: object): unknown;
  delete(url: string): unknown;
  import(url: string): Promise<unknown>;
};

function share(name: string, module: object) {
  const url = System.resolve(name);
  if (System.get(url) === null) System.delete(url);
  if (!System.has(url)) System.set(url, module);
}

share('react', React);
share('react/jsx-runtime', jsxRuntime);
```

页面 HTML 需要先加载 SystemJS；如果希望相对入口和子路由刷新稳定工作，还要设置站点的 `<base>`：

```html
<base href="/" />
<script src="/system.min.js"></script>
```

部署在子路径时，把 `href` 与脚本路径调整为对应的站点基路径。Playground 的写法是 `<base href="%BASE_URL%" />` 和 `<script src="system.min.js"></script>`（见 `examples/playground/index.html`）。

## 最小宿主接线

下面的 `src/main.tsx` 使用仓库中的 `order-detail` 插件作为远程入口示例。它完成了：创建 Forma、安装宿主服务、创建 React root、用 `FormaProvider` 注入运行时、提交一份清单并渲染 Slot。请把入口地址和 `config` 替换为你实际部署的插件。

```tsx
import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import {createRoot} from 'react-dom/client';
import {createForma} from '@forma/runtime';
import type {EntryPolicy} from '@forma/runtime';
import {FormaProvider, Manifest, Slot} from '@forma/react';
import {createHttp, createStore, installLogger, installServices} from '@forma/service';

declare const System: {
  resolve(name: string): string;
  has(url: string): boolean;
  get(url: string): unknown;
  set(url: string, module: object): unknown;
  delete(url: string): unknown;
  import(url: string): Promise<unknown>;
};

function share(name: string, module: object) {
  const url = System.resolve(name);
  if (System.get(url) === null) System.delete(url);
  if (!System.has(url)) System.set(url, module);
}

share('react', React);
share('react/jsx-runtime', jsxRuntime);

export const importModule = (entry: string) => System.import(entry);

export const entryPolicy: EntryPolicy = {
  baseUrl: new URL('.', document.baseURI).href,
  allowedOrigins: [location.origin],
};

const forma = createForma({importModule, entryPolicy});
const disposeLogger = installLogger(forma.root);
const disposeServices = installServices(forma.root, {
  http: createHttp({baseUrl: location.origin}),
  events: forma.root.events,
  store: createStore(),
});

const manifest = {
  plugins: {
    'order-detail': {
      name: 'order-detail',
      version: '1.1.0',
      entry: '/plugins/order-detail/1.1.0/index.js',
      config: {apiBaseUrl: '/api'},
    },
  },
};

const container = document.getElementById('root');
if (!container) throw new Error('找不到 #root 容器');

createRoot(container).render(
  <FormaProvider forma={forma}>
    <Manifest value={manifest} fallback={<p>正在加载插件…</p>}>
      <Slot name="overlays" />
    </Manifest>
  </FormaProvider>,
);

// 宿主卸载时按创建顺序的反向释放：
// disposeLogger();
// await disposeServices();
// await forma.dispose();
```

这段代码对应的关键契约：

- `createForma` 会自动创建 Cordis Root Context、`slot` 服务和 Loader；宿主不需要自己安装 `slot`。
- `installServices` 把服务注入 Root Context，服务必须在插件激活前安装；`events` 使用 Cordis 内建的 `root.events`，`logger` 由 Cordis 内建，`installLogger` 只配置输出格式。
- `<Manifest value={...}>` 在没有 `revision` 时会自动生成递增的 revision，并把 `plugins` 交给 `forma.applyManifest`；直接调用 `forma.applyManifest` 时必须自己提供 `revision`。
- `entryPolicy.baseUrl` 使用 `new URL('.', document.baseURI).href`，配合页面的 `<base>` 解析清单中的 `/plugins/...` 入口；`allowedOrigins` 必须包含入口解析后的 origin。
- `FormaProvider` 必须包在 `Manifest` 和 `Slot` 外；`Slot` 的每个注册项由独立的错误边界渲染。

## 接入检查清单

- 先构建过本地包，确认 `packages/runtime/dist/index.js` 等入口存在。
- 宿主和插件共享同一份 React 19（或至少保证打包器只解析出一份 React）。
- SystemJS 已在插件导入前加载，并且插件 `externals` 中列出的模块已经在宿主侧共享。
- 清单中每个目标的 `name` 与插件模块导出的 `name` 一致；同一 `name` + `version` 不要修改 `entry`，应提升 `version`。更多规则见 [Manifest 与入口加载](./manifests.md)。
- 宿主卸载时依次释放服务、日志 exporter 与 `forma`，避免 Slot 注册项和 Fiber 泄漏。
