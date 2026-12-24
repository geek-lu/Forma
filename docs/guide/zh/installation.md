# 接入你的项目

本页说明如何通过 npm 包把 Forma 接入已有的 React 项目，不需要下载或克隆本仓库。

## 环境要求

- **Node.js 22 或更高版本。**
- **React 19 与 React DOM 19。** `@forma-mf/react` 将两者声明为 peer dependency。React 16.14–18 需要按[常见问题](./faq.md)自行补兼容。
- **支持 ESM 的打包器**，例如 Vite。
- 如果宿主加载示例中的版本化 `System.register` 插件产物，还需要 **SystemJS 6** 或兼容的模块加载器。

## 安装 npm 包

```sh
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

需要编写插件并使用 `ctx.slot` 类型扩展时，再直接安装：

```sh
npm install @forma-mf/slot
```

| 包 | 宿主要它的原因 |
| --- | --- |
| `@forma-mf/runtime` | `createForma`、宿主运行时与清单应用 |
| `@forma-mf/react` | `FormaProvider`、`Manifest`、`Slot` |
| `@forma-mf/service` | 可选的 HTTP、I18n、Store、Logger 与 `installServices` |
| `@forma-mf/slot` | 编写插件时使用的 Slot 类型与 `ctx.slot` 类型扩展 |
| `cordis` | 插件内核，固定使用 `4.0.0-rc.15` |
| `react`、`react-dom` | 宿主 UI 与 `@forma-mf/react` 的 peer dependency |

`@forma-mf/loader` 会由 `@forma-mf/runtime` 和 `@forma-mf/react` 作为依赖自动安装，宿主通常不需要直接列出。所有 Forma 包都是 ESM，附带 TypeScript 声明并使用 `"type": "module"`。请保证应用中只有一份 React（官方支持 React 19；低版本兼容见 FAQ；使用 Vite 时配置 `resolve.dedupe: ['react', 'react-dom']`）。

## 准备远程入口导入与共享模块

Forma 不规定远程模块一定要用 SystemJS，但仓库中的插件产物是 `System.register` 格式，宿主必须提供一个 `importModule(entry): Promise<unknown>` 函数。浏览器宿主需要先加载 SystemJS，并把插件在 Webpack `externals` 中声明的共享模块注册到 SystemJS。Playground 的完整实现在 `examples/playground/src/remote.ts`：它注册 `react`、`react/jsx-runtime`、`react/jsx-dev-runtime`、`@forma-mf/react` 和 `@forma-example/ui`，并在导入失败时清理 SystemJS 的失败缓存以允许重试。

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
import {createForma} from '@forma-mf/runtime';
import type {EntryPolicy} from '@forma-mf/runtime';
import {FormaProvider, Manifest, Slot} from '@forma-mf/react';
import {createHttp, createStore, installLogger, installServices} from '@forma-mf/service';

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

- 已通过 npm 安装依赖，并确认所有 `@forma-mf/*` 包版本一致。
- 宿主和插件共享同一份 React（官方为 React 19；至少保证打包器只解析出一份 React）。
- SystemJS 已在插件导入前加载，并且插件 `externals` 中列出的模块已经在宿主侧共享。
- 清单中每个目标的 `name` 与插件模块导出的 `name` 一致；同一 `name` + `version` 不要修改 `entry`，应提升 `version`。更多规则见 [Manifest 与入口加载](./manifests.md)。
- 宿主卸载时依次释放服务、日志 exporter 与 `forma`，避免 Slot 注册项和 Fiber 泄漏。
