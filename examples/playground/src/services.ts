/**
 * [INPUT]: 依赖 @forma-mf/service、宿主订单 Store、React Router 实例和 Root Context
 * [OUTPUT]: 注入共享服务，将去除部署 basename 的 React Router 应用内路径、导航与订阅能力暴露给插件
 * [POS]: 宿主服务装配层，隔离 Pages 部署前缀与插件路由契约，路由实例的生命周期由 main.tsx 管理
 */

import {createHttp, installLogger, installServices} from '@forma-mf/service';
import type {Context} from 'cordis';
import type {createBrowserRouter} from 'react-router';
import {createPlaygroundStore} from './data/orders';

type Router = ReturnType<typeof createBrowserRouter>;

export function routerService(router: Router, basename = '/') {
    const basePath = basename === '/' ? '' : basename.replace(/\/$/, '');
    const getPath = () => {
        const {pathname, search} = router.state.location;
        const appPath = basePath && (pathname === basePath || pathname.startsWith(basePath + '/'))
            ? pathname.slice(basePath.length) || '/'
            : pathname;
        return appPath + search;
    };

    function navigate(path: string, replace: boolean) {
        const url = new URL(path, window.location.href);
        if (url.origin !== window.location.origin) throw new Error('Router 只允许站内导航');
        const next = url.pathname + url.search;
        if (next === getPath() && router.state.navigation.state === 'idle') return;
        void router.navigate(next, {replace});
    }

    return {
        getPath,
        getParam: (name: string) => router.state.matches.at(-1)?.params[name],
        push: (path: string) => navigate(path, false),
        replace: (path: string) => navigate(path, true),
        subscribe(listener: () => void) {
            let path = getPath();
            return router.subscribe(() => {
                const next = getPath();
                if (path === next) return;
                path = next;
                listener();
            });
        },
    };
}

export function installPlaygroundServices(root: Context, browserRouter: Router, basename = '/') {
    const router = routerService(browserRouter, basename);
    const disposeLogger = installLogger(root);
    const disposeServices = installServices(root, {
        http: createHttp({baseUrl: location.origin}),
        events: root.events,
        store: createPlaygroundStore(),
        router,
    });
    return {
        router,
        async dispose() {
            disposeLogger();
            await disposeServices();
        },
    };
}
