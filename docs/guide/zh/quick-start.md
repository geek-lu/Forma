# 快速开始

本页说明如何通过 npm 包在自己的 React 项目中使用 Forma，不需要下载或克隆本仓库。

## 环境要求

- Node.js 22 或更高版本。
- npm 10+ 或 pnpm 12+。
- React 19 与 React DOM 19（官方 peer dependency；React 16.14–18 的手动兼容方案见[常见问题](./faq.md)）。
- 支持 ESM 的打包器，例如 Vite。
- 如果宿主加载 `System.register` 插件产物，还需要 SystemJS 6。

## 1. 安装 npm 包

```sh
npm install @forma-mf/runtime @forma-mf/react @forma-mf/service cordis@4.0.0-rc.15 react react-dom
```

需要编写插件并使用 `ctx.slot` 类型扩展时，再直接安装：

```sh
npm install @forma-mf/slot
```

## 2. 创建运行时

```ts
import {createForma} from '@forma-mf/runtime';

declare const System: {import(url: string): Promise<unknown>};

export const forma = createForma({
    importModule: entry => System.import(entry),
    entryPolicy: {
        baseUrl: new URL('.', document.baseURI).href,
        allowedOrigins: [location.origin],
    },
});
```

`createForma` 会创建 Cordis 根上下文、Slot 服务与 Loader。`importModule` 收到的是解析后的入口 URL；如果全局已经加载 SystemJS，直接使用 `System.import(entry)` 即可。远程插件共享模块的注册方式见[接入你的项目](./installation.md)。

## 3. 在 React 中渲染 Manifest 与 Slot

```tsx
import {createRoot} from 'react-dom/client';
import {FormaProvider, Manifest, Slot} from '@forma-mf/react';
import {forma} from './forma';

const manifest = {
    plugins: {
        // 'my-plugin': {name: 'my-plugin', version: '1.0.0', entry: '/plugins/my-plugin/1.0.0/index.js'},
    },
};

createRoot(document.getElementById('root')!).render(
    <FormaProvider forma={forma}>
        <Manifest value={manifest} fallback={<p>正在加载插件…</p>}>
            <Slot name="page" />
        </Manifest>
    </FormaProvider>,
);
```

Manifest 选择要激活的插件。每个插件入口都是版本化的远程产物，它会构造 Cordis 插件，并把界面注册到 `page` 这类命名 Slot。详见 [Manifest 与入口加载](./manifests.md)和[创建插件](./plugins.md)。

## 4. 按需安装宿主服务

Runtime 不会强制宿主安装 HTTP、Store、Router 等能力，只安装插件实际 `inject` 的服务：

```ts
import {createHttp, createStore, installServices} from '@forma-mf/service';

const disposeServices = installServices(forma.root, {
    http: createHttp({baseUrl: location.origin}),
    events: forma.root.events,
    store: createStore(),
});
```

`slot` 由 `createForma` 自动提供。国际化同样按需启用：向 `createForma` 传入 `i18n: {locale: 'en', fallbackLocale: 'en'}`，插件再通过 `ctx.i18n` 注册自己的命名空间。完整契约见[宿主服务与业务服务](./services.md)。

## 下一步

- [接入你的项目](./installation.md)：完整 npm 依赖集合与宿主接线。
- [架构与生命周期](./architecture.md)：Manifest、Loader、Cordis Fiber、Slot 与服务。
- [创建插件](./plugins.md)：包结构、Webpack 产物、`inject`、Slot 与业务服务。
- [宿主服务与业务服务](./services.md)：HTTP、I18n、Store、Logger、Router 与业务服务边界。

## 本地运行官方 Playground

只有需要浏览源码、运行完整运营台示例或参与 Forma 开发时，才需要克隆仓库。本地开发要求 Node.js 22+ 与 pnpm 12+：

```sh
git clone https://github.com/geek-lu/Forma.git
cd Forma
pnpm install
pnpm dev
```

Playground 会先构建全部示例插件到 `examples/cdn/plugins`，然后启动 Vite 应用。`pnpm build` 用于类型检查并打包站点，`pnpm test` 运行完整测试套件。
