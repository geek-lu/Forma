/**
 * [INPUT]: 依赖 createForma、真实 Cordis Context、SlotService 类型扩展和假插件
 * [OUTPUT]: 验证 Runtime 的清单幂等、修订顺序、失败恢复、清理与整体释放
 * [POS]: @forma-mf/runtime 的集成测试，使用真实 Loader、Slot 与 Cordis Fiber
 */

import type {Context, Fiber} from 'cordis';
import type {EntryPolicy, Plugin} from '@forma-mf/loader';
import type {} from '@forma-mf/slot';
import {afterEach, describe, expect, it} from 'vitest';
import {createForma} from '../src';
import type {Forma} from '../src';

declare module 'cordis' {
    interface BusinessServices {
        orders: {id: number};
    }
    interface Events {
        'probe:ping'(): void;
    }
}

const entryPolicy: EntryPolicy = {
    baseUrl: 'https://runtime.test/manifests/latest.json',
    allowedOrigins: ['https://runtime.test'],
};

type Calls = {apply: number; dispose: number};

function createPlugin(name: string, calls: Calls, slotName?: string): Plugin {
    return {
        name,
        inject: ['slot'],
        apply(ctx) {
            calls.apply++;
            if (slotName) ctx.slot.register(slotName, name);
            ctx.effect(() => () => calls.dispose++);
        },
    };
}

function target(name: string, entry = `/${name}/1.0.0/index.js`) {
    return {name, version: '1.0.0', entry};
}

function release(name: string, version: string, entry = `/${name}/${version}/index.js`) {
    return {name, version, entry};
}

function manifest(plugins: Record<string, ReturnType<typeof target>>, revision = 1) {
    return {revision, plugins};
}

describe('createForma', () => {
    const formas: Forma[] = [];

    function createFixture(importModule: (pathname: string) => Promise<unknown>) {
        const forma = createForma({
            importModule: entry => importModule(new URL(entry).pathname),
            entryPolicy,
        });
        formas.push(forma);
        return forma;
    }

    afterEach(async () => {
        await Promise.all(formas.splice(0).map(forma => forma.dispose()));
    });

    it('宿主启用 i18n 后，插件可注册自己的命名空间', async () => {
        let translated = '';
        const plugin: Plugin = {
            name: 'localized',
            inject: ['i18n'],
            apply(ctx) {
                ctx.i18n.register('orders', {
                    en: {detail: {title: 'Order'}},
                    zh: {detail: {title: '订单'}},
                });
                translated = ctx.i18n.t('orders.detail.title');
            },
        };
        const forma = createForma({
            importModule: async () => plugin,
            entryPolicy,
            i18n: {locale: 'zh', fallbackLocale: 'en'},
        });
        formas.push(forma);

        await forma.applyManifest(manifest({localized: target('localized')}));
        expect(translated).toBe('订单');
        expect(forma.root.i18n.t('orders.detail.title')).toBe('订单');
        expect(forma.getBusinessServices()).toEqual([]);
    });

    it('未配置 i18n 时不向 Root Context 注入国际化服务', () => {
        const forma = createFixture(async () => ({
            name: 'unused',
            inject: [],
            apply() {},
        }));

        expect(forma.root.i18n).toBeUndefined();
    });

    it('将插件服务收进 business 命名空间并提供注册目录', async () => {
        const provided = {id: 7};
        let consumed: {id: number} | undefined;
        const provider: Plugin = {
            name: 'orders',
            inject: [],
            apply(ctx) {
                ctx.provide('orders', provided);
            },
        };
        const consumer: Plugin = {
            name: 'consumer',
            inject: ['orders'],
            apply(ctx) {
                consumed = ctx.business.orders;
            },
        };
        const forma = createFixture(async entry => entry.includes('/orders/') ? provider : consumer);

        const installed = await forma.applyManifest(manifest({
            orders: target('orders'),
            consumer: target('consumer'),
        }));

        expect(installed.failures).toEqual([]);
        expect(consumed).toBe(provided);
        expect(forma.root.business.orders).toBe(provided);
        expect(forma.getBusinessServices()).toEqual(['orders']);

        await forma.applyManifest(manifest({}, 2));
        expect(forma.root.business.orders).toBeUndefined();
        expect(forma.getBusinessServices()).toEqual([]);
    });

    it('每次只创建一个 root，并绑定自己的 slot 服务', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls, 'counter');
        const first = createFixture(async () => plugin);
        const second = createFixture(async () => plugin);

        expect(first.root.fiber.uid).toBe(0);
        expect(first.root).not.toBe(second.root);
        expect(first.slot).not.toBe(second.slot);

        await first.applyManifest(manifest({counter: target('counter')}));
        expect(first.root.slot.getSnapshot('counter')).toHaveLength(1);
        expect(first.slot.getSnapshot('counter')).toHaveLength(1);
        expect(second.slot.getSnapshot('counter')).toHaveLength(0);
    });

    it('相同清单连续应用两次，插件 apply 只执行一次', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls, 'counter');
        const forma = createFixture(async () => plugin);
        const targetManifest = manifest({counter: target('counter')});

        const first = await forma.applyManifest(targetManifest);
        const second = await forma.applyManifest(targetManifest);

        expect(first).toMatchObject({revision: 1, accepted: true, failures: []});
        expect(second).toMatchObject({revision: 1, accepted: true, failures: []});
        expect(calls.apply).toBe(1);
        expect(calls.dispose).toBe(0);
        expect(forma.slot.getSnapshot('counter')).toHaveLength(1);
    });

    it('清单校验失败时 slot snapshot 保持不变', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls, 'counter');
        let imported = 0;
        const forma = createFixture(async () => {
            imported++;
            return plugin;
        });

        await forma.applyManifest(manifest({counter: target('counter')}));
        const snapshot = forma.slot.getSnapshot('counter');
        expect(snapshot).toHaveLength(1);

        await expect(forma.applyManifest({
            revision: 2,
            plugins: {
                counter: {name: 'counter', version: '', entry: '/bad.js'},
            },
        })).rejects.toThrow(/counter.version/);

        expect(forma.slot.getSnapshot('counter')).toEqual(snapshot);
        expect(imported).toBe(1);
        expect(calls.apply).toBe(1);
        expect(calls.dispose).toBe(0);
    });

    it('拒绝 Runtime 配置范围之外的入口来源', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls, 'counter');
        let imported = 0;
        const forma = createFixture(async () => {
            imported++;
            return plugin;
        });
        await forma.applyManifest(manifest({counter: target('counter')}));
        const active = forma.getActiveRecords().get('counter');

        await expect(forma.applyManifest({
            revision: 2,
            plugins: {
                counter: {
                    name: 'counter',
                    version: '1.1.0',
                    entry: 'https://evil.test/counter.js',
                },
            },
        })).rejects.toThrow(/不在可信来源列表内/);

        expect(imported).toBe(1);
        expect(forma.getActiveRecords().get('counter')).toBe(active);
        expect(forma.slot.getSnapshot('counter')).toHaveLength(1);
    });

    it('旧布局的候选激活失败后清理候选并恢复独占 root', async () => {
        const oldCalls = {apply: 0, dispose: 0};
        const failedCalls = {apply: 0, dispose: 0};
        const oldLayout = createPlugin('layout-admin', oldCalls, 'root');
        const failedLayout: Plugin = {
            name: 'layout-workspace',
            inject: ['slot'],
            apply(ctx) {
                failedCalls.apply++;
                ctx.slot.register('root', 'layout-workspace');
                ctx.effect(() => () => failedCalls.dispose++);
                throw new Error('layout apply failed');
            },
        };
        const forma = createFixture(async entry => entry === '/layout-workspace.js'
            ? failedLayout
            : oldLayout);

        await forma.applyManifest(manifest({
            layout: release('layout-admin', '1.0.0', '/layout-admin.js'),
        }));
        expect(forma.slot.getSnapshot('root').map(item => item.value))
            .toEqual(['layout-admin']);

        const result = await forma.applyManifest(manifest({
            layout: release('layout-workspace', '1.0.0', '/layout-workspace.js'),
        }, 2));

        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({
            logicalId: 'layout',
            action: 'replace',
            phase: 'activate',
            target: {name: 'layout-workspace', version: '1.0.0'},
        });
        expect(forma.slot.getSnapshot('root').map(item => item.value))
            .toEqual(['layout-admin']);
        expect(forma.getActiveRecords().get('layout')?.name).toBe('layout-admin');
        expect(forma.getActiveRecords().get('layout')?.fiber.isReady).toBe(true);
        expect(oldCalls.apply).toBe(2);
        expect(failedCalls.dispose).toBe(1);
    });

    it('逆序返回的旧修订不会覆盖较新的目标', async () => {
        const olderCalls = {apply: 0, dispose: 0};
        const newerCalls = {apply: 0, dispose: 0};
        const olderPlugin = createPlugin('header', olderCalls, 'header');
        const newerPlugin = createPlugin('header', newerCalls, 'header');
        const imported: string[] = [];
        const forma = createFixture(async pathname => {
            imported.push(pathname);
            return pathname.includes('1.1.0') ? newerPlugin : olderPlugin;
        });

        let resolveOlder!: (value: unknown) => void;
        let resolveNewer!: (value: unknown) => void;
        const olderResponse = new Promise<unknown>(resolve => {
            resolveOlder = resolve;
        });
        const newerResponse = new Promise<unknown>(resolve => {
            resolveNewer = resolve;
        });

        const olderRequest = olderResponse.then(value => forma.applyManifest(value));
        const newerRequest = newerResponse.then(value => forma.applyManifest(value));

        resolveNewer(manifest({
            header: release('header', '1.1.0', '/header/1.1.0/index.js'),
        }, 11));
        const newerResult = await newerRequest;
        expect(newerResult).toEqual({revision: 11, accepted: true, failures: []});

        resolveOlder(manifest({
            header: release('header', '1.0.0', '/header/1.0.0/index.js'),
        }, 10));
        const olderResult = await olderRequest;

        expect(olderResult).toEqual({revision: 10, accepted: false, failures: []});
        expect(forma.getActiveRecords().get('header')?.version).toBe('1.1.0');
        expect(forma.slot.getSnapshot('header').map(item => item.value))
            .toEqual(['header']);
        expect(imported).toEqual(['/header/1.1.0/index.js']);
        expect(olderCalls.apply).toBe(0);
        expect(newerCalls.apply).toBe(1);

        const reconnect = await forma.applyManifest(manifest({
            header: release('header', '1.1.0', '/header/1.1.0/index.js'),
        }, 11));
        expect(reconnect).toMatchObject({revision: 11, accepted: true, failures: []});
        expect(imported).toEqual(['/header/1.1.0/index.js']);
        expect(newerCalls.apply).toBe(1);
    });

    it('连续 20 轮安装、触发、卸载后资源回到基线', async () => {
        let eventResponses = 0;
        let applies = 0;
        let disposes = 0;
        const fibers: Fiber[] = [];
        const probe: Plugin = {
            name: 'probe',
            inject: ['slot'],
            apply(ctx) {
                applies++;
                ctx.slot.register('probe', 'probe');
                ctx.on('probe:ping', () => eventResponses++);
                ctx.effect(() => () => disposes++);
            },
        };
        const forma = createFixture(async () => probe);

        for (let round = 0; round < 20; round++) {
            const install = await forma.applyManifest(manifest({
                probe: target('probe'),
            }, round * 2 + 1));
            expect(install).toMatchObject({accepted: true, failures: []});
            expect(forma.getActiveRecords().size).toBe(1);
            expect(forma.slot.getSnapshot('probe')).toHaveLength(1);
            fibers.push(forma.getActiveRecords().get('probe')!.fiber);

            const before = eventResponses;
            forma.root.emit('probe:ping');
            expect(eventResponses).toBe(before + 1);

            const uninstall = await forma.applyManifest(manifest({}, round * 2 + 2));
            expect(uninstall).toMatchObject({accepted: true, failures: []});
            expect(forma.getActiveRecords().size).toBe(0);
            expect(forma.slot.getSnapshot('probe')).toHaveLength(0);
            expect(forma.getFailures()).toEqual([]);

            const after = eventResponses;
            forma.root.emit('probe:ping');
            expect(eventResponses).toBe(after);
        }

        expect(applies).toBe(20);
        expect(disposes).toBe(20);
        expect(eventResponses).toBe(20);
        expect(fibers.every(fiber => fiber.uid === null)).toBe(true);
    });

    it('dispose() 后所有插件 Fiber 都已释放', async () => {
        const counterCalls = {apply: 0, dispose: 0};
        const layoutCalls = {apply: 0, dispose: 0};
        const plugins: Record<string, Plugin> = {
            '/counter.js': createPlugin('counter', counterCalls, 'counter'),
            '/layout.js': createPlugin('layout', layoutCalls, 'layout'),
        };
        const forma = createFixture(async pathname => plugins[pathname]);

        await forma.applyManifest(manifest({
            counter: target('counter', '/counter.js'),
            layout: target('layout', '/layout.js'),
        }));
        expect(counterCalls.apply).toBe(1);
        expect(layoutCalls.apply).toBe(1);

        await forma.dispose();

        expect(counterCalls.dispose).toBe(1);
        expect(layoutCalls.dispose).toBe(1);
        expect(forma.slot.getSnapshot('counter')).toHaveLength(0);
        expect(forma.slot.getSnapshot('layout')).toHaveLength(0);
        await expect(forma.applyManifest(manifest({}))).rejects.toThrow(/释放/);
    });
});
