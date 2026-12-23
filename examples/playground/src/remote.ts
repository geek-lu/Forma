/**
 * [INPUT]: 依赖浏览器 SystemJS、宿主 React、JSX 运行时、@forma/react 与共享 UI
 * [OUTPUT]: 提供只注册一次的宿主共享模块和远程入口导入函数
 * [POS]: 宿主的浏览器模块边界，不管理插件 Fiber 生命周期
 */

import * as formaUi from '@forma-example/ui';
import * as formaReact from '@forma/react';
import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import * as jsxDevRuntime from 'react/jsx-dev-runtime';

declare const System: {
    resolve(name: string): string;
    has(url: string): boolean;
    set(url: string, module: object): unknown;
    get(url: string): unknown;
    import(url: string): Promise<unknown>;
    delete(url: string): unknown;
};

function resolveEntry(entry: string) {
    if (!entry.startsWith('/')) return entry;
    return new URL(`${import.meta.env.BASE_URL}${entry.slice(1)}`, window.location.origin).href;
}

function shareModule(name: string, module: object) {
    const url = System.resolve(name);

    if (System.get(url) === null) {
        System.delete(url);
    }

    if (!System.has(url)) {
        System.set(url, module);
    }
}

let shared = false;

export function shareReactModulesOnce() {
    if (shared) return;
    if (typeof System === 'undefined') {
        throw new Error('SystemJS 未加载，请检查 /system.min.js');
    }

    shareModule('react', React);
    shareModule('react/jsx-runtime', jsxRuntime);
    shareModule('react/jsx-dev-runtime', jsxDevRuntime);
    shareModule('@forma/react', formaReact);
    shareModule('@forma-example/ui', formaUi);
    shared = true;
}

export async function importRemoteModule(url: string): Promise<unknown> {
    if (typeof System === 'undefined') {
        throw new Error('SystemJS 未加载，请检查 /system.min.js');
    }

    shareReactModulesOnce();
    const resolved = resolveEntry(url);
    try {
        return await System.import(resolved);
    } catch (cause) {
        // SystemJS 会缓存失败的导入，清掉该入口才能用原地址重试。
        System.delete(resolved);
        throw cause;
    }
}
