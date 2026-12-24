# 常见问题

## React 18 或更低版本可以使用 Forma 吗？

Forma 当前**官方声明并验证的是 React 19**：`@forma-mf/react` 的 peer dependency 是 `react`、`react-dom` 的 `^19.0.0`。

React 18 及更低版本不属于开箱即用的官方支持组合，但可以通过下面的方式自行兼容。最低只讨论到 **React 16.14**；16.14 以下没有新的 JSX runtime，不考虑兼容。

| React 版本 | 兼容思路 |
| --- | --- |
| React 19 | 官方支持，直接安装使用 |
| React 18 | 已具备 `useSyncExternalStore` 和 `react/jsx-runtime`，通常只需绕过 peer dependency 检查并自行验证 |
| React 17 / 16.14 | 有 `react/jsx-runtime`，但缺少 `useSyncExternalStore`，需要引入官方 shim 并给适配器打补丁 |
| 低于 16.14 | 没有 `react/jsx-runtime`，不在兼容范围内 |

## 低版本 React 怎么补兼容？

### 1. 安装官方兼容包

```sh
npm install use-sync-external-store
```

### 2. 让 `@forma-mf/react` 使用 shim

当前适配器直接从 `react` 导入 `useSyncExternalStore`，所以需要把 `dist/slot.js` 里的这一处引用改到 `use-sync-external-store/shim`。

使用 pnpm：

```sh
pnpm patch @forma-mf/react@0.1.0
```

打开终端打印出的补丁目录，编辑 `dist/slot.js`：

```diff
-import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, } from 'react';
+import { useCallback, useEffect, useLayoutEffect, useRef, useState, } from 'react';
+import {useSyncExternalStore} from 'use-sync-external-store/shim';
```

保存后提交补丁：

```sh
pnpm patch-commit <终端打印的补丁目录>
```

使用 npm / yarn 时可以用 `patch-package`：

```sh
npm install --legacy-peer-deps
npm install -D patch-package use-sync-external-store
# 编辑 node_modules/@forma-mf/react/dist/slot.js，修改内容与上面的 diff 相同
npx patch-package @forma-mf/react
```

然后在 `package.json` 增加 `"postinstall": "patch-package"`，让每次安装后自动应用补丁。

`use-sync-external-store` 在 React 18/19 中会优先使用原生实现；React 16.14/17 因为原生没有这个 Hook，会使用兼容实现。

### 3. React 16 宿主的注意事项

- 使用 React 16.14（16.x 最后一个版本）或更高的 16.x，并保证 `react` 与 `react-dom` 版本一致。
- React 16 没有 `createRoot`，入口需要使用 `ReactDOM.render(...)`；文档中的 `createRoot` 示例适用于 React 18+。
- TypeScript 项目请使用与 React 版本匹配的 `@types/react`、`@types/react-dom`。
- 只保留一份 React，并让宿主和插件通过同一套共享模块加载。
- 使用支持解析 `react/jsx-runtime` 的打包器（Vite、Webpack、esbuild 等）。

这套方式属于使用方自行维护的兼容方案，不在官方 React 19 支持矩阵内；升级 `@forma-mf/react` 后需要重新检查补丁。React 18 可以先尝试仅绕过 peer 检查；如果运行时或类型出现问题，再按上面的方式处理。

## 需要什么 Node.js 版本？

建议使用 Node.js 22 或更高版本。Forma 的 npm 包是 ESM，使用方应准备支持 ESM 的构建工具（例如 Vite），并确保运行时支持 ES2022。

## 为什么包名是 `@forma-mf/*`？

`@forma` scope 已被占用，因此运行时包统一发布在 `@forma-mf` scope 下，例如 `@forma-mf/runtime`、`@forma-mf/react`、`@forma-mf/service`。安装和导入时请使用完整包名。

## 哪些 npm 包是必须安装的？

宿主至少需要 `@forma-mf/runtime`、`@forma-mf/react`，以及 peer dependency `react`、`react-dom` 和插件内核 `cordis`。`@forma-mf/service` 是可选的服务工具箱；编写插件并需要 `ctx.slot` 类型扩展时再直接安装 `@forma-mf/slot`，否则它通常会随运行时包自动安装。
