/**
 * [INPUT]: 依赖 Cordis Context 与插件协议
 * [OUTPUT]: 规范化业务服务名称，并把插件 Context 限制在 business 命名空间
 * [POS]: @forma-mf/loader 的插件边界层，保证所有插件服务经过统一作用域
 */

import type {Plugin} from './types.js';

export const DEFAULT_TOP_LEVEL_SERVICES = [
    'http', 'events', 'store', 'router', 'slot', 'logger',
] as const;

export type BusinessServiceListener = (name: string, value: unknown) => void;

export function normalizeServiceName(name: string, topLevel: ReadonlySet<string>): string {
    if (name.startsWith('business:')) return name;
    if (topLevel.has(name)) return name;
    return `business:${name}`;
}

export function displayServiceName(name: string): string {
    return name.startsWith('business:') ? name.slice('business:'.length) : name;
}

export function scopePlugin(
    plugin: Plugin,
    topLevel: ReadonlySet<string>,
    onProvide: BusinessServiceListener,
    onDispose: BusinessServiceListener,
): Plugin {
    const inject = plugin.inject.map(name => normalizeServiceName(name, topLevel));

    return {
        ...plugin,
        inject,
        apply(ctx, config) {
            const scoped = new Proxy(ctx, {
                get(target, property, receiver) {
                    if (property !== 'provide') return Reflect.get(target, property, target);
                    return (name: string, value?: unknown, check?: () => boolean) => {
                        if (topLevel.has(name)) {
                            throw new Error(`插件不能提供顶层服务：${name}`);
                        }
                        const canonical = normalizeServiceName(name, topLevel);
                        const dispose = target.provide(canonical, value, check);
                        const businessName = displayServiceName(canonical);
                        const business = canonical.startsWith('business:');
                        let active = business;
                        if (business) {
                            onProvide(businessName, value);
                            ctx.effect(() => () => {
                                if (!active) return;
                                active = false;
                                onDispose(businessName, value);
                            });
                        }
                        return async () => {
                            if (active) {
                                active = false;
                                onDispose(businessName, value);
                            }
                            await dispose();
                        };
                    };
                },
            });
            return plugin.apply(scoped, config);
        },
    };
}
