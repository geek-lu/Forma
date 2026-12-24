/**
 * [INPUT]: 依赖宿主模块导出值与 Plugin 协议
 * [OUTPUT]: 提供远程插件导入和 name、inject、apply 校验
 * [POS]: @forma-mf/loader 的插件协议守门层
 */

import type {Plugin} from './types.js';

function describe(value: unknown) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
}

function invalidExport(url: string, reason: string): never {
    throw new Error(`插件导出无效：${url}（${reason}）`);
}

export async function loadPlugin(url: string, importModule: (url: string) => Promise<unknown>) {
    return validatePlugin(await importModule(url), url);
}

export function validatePlugin(input: unknown, url: string): Plugin {
    const plugin = input as Partial<Plugin> | null;
    if (plugin === null || typeof plugin !== 'object') {
        invalidExport(url, `模块导出应为包含 name、inject、apply 的对象，实际为 ${describe(plugin)}`);
    }
    if (typeof plugin.name !== 'string') {
        invalidExport(url, `name 应为非空字符串，实际为 ${describe(plugin.name)}`);
    }
    if (!plugin.name.trim()) {
        invalidExport(url, 'name 不能为空白字符串');
    }
    if (!Array.isArray(plugin.inject)) {
        invalidExport(url, `inject 应为字符串数组，实际为 ${describe(plugin.inject)}`);
    }
    const badKey = plugin.inject.findIndex(key => typeof key !== 'string');
    if (badKey !== -1) {
        invalidExport(url, `inject[${badKey}] 应为字符串，实际为 ${describe(plugin.inject[badKey])}`);
    }
    if (typeof plugin.apply !== 'function') {
        invalidExport(url, `apply 应为函数，实际为 ${describe(plugin.apply)}`);
    }
    return {name: plugin.name, inject: plugin.inject, apply: plugin.apply};
}
