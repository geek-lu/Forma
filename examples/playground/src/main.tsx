/**
 * [INPUT]: 依赖 #root、Tailwind 样式、Forma、宿主服务、FormaProvider 与 接收宿主插槽的 createRoutes
 * [OUTPUT]: 挂载同一个浏览器路由、Forma、React 根和在线 Slot 调试边界
 * [POS]: 浏览器启动入口，热更新时释放视图、路由、插件及宿主服务
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import {FormaProvider} from '@forma-mf/react';
import {createForma} from '@forma-mf/runtime';
import {createRoot} from 'react-dom/client';
import {createBrowserRouter, RouterProvider} from 'react-router';
import {createRoutes} from './app';
import {entryPolicy, importModule} from './host';
import {installPlaygroundServices} from './services';
import './styles.css';

// Playground 需要在在线演示中展示每个插件的 Slot 边界。
globalThis.dev = true;

const basePath = new URL('.', document.baseURI).pathname.replace(/\/$/, '') || '/';

const container = document.getElementById('root');
if (!container) throw new Error('找不到 #root 容器');

const forma = createForma({
    importModule,
    entryPolicy,
    i18n: {locale: 'en', fallbackLocale: 'en'},
});
const router = createBrowserRouter(createRoutes(forma.slot), {basename: basePath});
const services = installPlaygroundServices(forma.root, router, basePath);
const root = createRoot(container);
root.render(
    <FormaProvider forma={forma}>
        <RouterProvider router={router} />
    </FormaProvider>,
);

if (import.meta.hot) {
    import.meta.hot.dispose(async () => {
        root.unmount();
        router.dispose();
        await forma.dispose();
        await services.dispose();
    });
}
