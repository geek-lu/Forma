/**
 * [INPUT]: 依赖 createLoader、真实 Cordis Context、假插件和假模块导入器
 * [OUTPUT]: 验证清单执行、延迟激活与依赖诊断、Fiber 生命周期、失败恢复、逐项提交和串行化行为
 * [POS]: @forma-mf/loader 的执行层回归测试，不访问浏览器或网络
 */

import {afterEach, describe, expect, it} from 'vitest';
import {Context} from 'cordis';
import {createLoader} from '../src/loader';
import type {EntryPolicy, Plugin, PluginTarget} from '../src/types';

const entryPolicy: EntryPolicy = {
    baseUrl: 'https://plugins.test/manifests/latest.json',
    allowedOrigins: ['https://plugins.test'],
};

function createPlugin(name: string, calls: {apply: number; dispose: number}): Plugin {
    return {
        name,
        inject: [],
        apply(ctx) {
            calls.apply++;
            ctx.effect(() => () => calls.dispose++);
        },
    };
}

function target(name: string, version: string, entry: string) {
    return {name, version, entry};
}

function manifest(plugins: Record<string, PluginTarget>, revision = 1) {
    return {revision, plugins};
}

describe('createLoader', () => {
    const loaders: ReturnType<typeof createLoader>[] = [];
    const roots: Context[] = [];

    function setup(importModule: (entry: string) => Promise<unknown>) {
        const root = new Context();
        const loader = createLoader(
            root,
            entry => importModule(new URL(entry).pathname),
            entryPolicy,
        );
        roots.push(root);
        loaders.push(loader);
        return {root, loader};
    }

    afterEach(async () => {
        await Promise.all(loaders.splice(0).map(loader => loader.dispose()));
        await Promise.all(roots.splice(0).map(root => root.fiber.dispose()));
    });

    it('安装插件并保留 active record', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let imported = 0;
        const {loader} = setup(async () => {
            imported++;
            return plugin;
        });

        const result = await loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/counter/1.0.0.js'),
        }));

        const active = loader.getActiveRecords().get('counter');
        expect(result).toEqual({revision: 1, accepted: true, failures: []});
        expect(imported).toBe(1);
        expect(calls.apply).toBe(1);
        expect(active?.name).toBe('counter');
        expect(active?.entry).toBe('https://plugins.test/counter/1.0.0.js');
        expect(active?.fiber.isReady).toBe(true);
    });

    it('并行导入入口，按清单顺序注册 Fiber', async () => {
        const entries: string[] = [];
        let finish!: (plugin: Plugin) => void;
        const first = new Promise<Plugin>(resolve => { finish = resolve; });
        const calls = {apply: 0, dispose: 0};
        const {loader} = setup(async entry => {
            entries.push(entry);
            if (entry === '/one') return first;
            return createPlugin('two', calls);
        });
        const result = loader.applyManifest(manifest({
            one: target('one', '1', '/one'),
            two: target('two', '1', '/two'),
        }));
        await Promise.resolve();
        const started = [...entries];
        finish(createPlugin('one', calls));
        expect((await result).failures).toEqual([]);
        expect(started).toEqual(['/one', '/two']);
        expect([...loader.getActiveRecords().keys()]).toEqual(['one', 'two']);
    });

    it('逆序注册多级依赖，等待异步提供方唤醒整条链', async () => {
        const calls: string[] = [];
        const plugins: Record<string, Plugin> = {
            '/view': {name: 'view', inject: ['data'], apply() { calls.push('view'); }},
            '/data': {name: 'data', inject: ['api'], async apply(ctx) {
                await new Promise(resolve => setTimeout(resolve, 5));
                calls.push('data');
                ctx.provide('data', {});
            }},
            '/api': {name: 'api', inject: [], apply(ctx) {
                calls.push('api');
                ctx.provide('api', {});
            }},
        };
        const {loader} = setup(async entry => plugins[entry]);
        const result = await loader.applyManifest(manifest({
            view: target('view', '1', '/view'),
            data: target('data', '1', '/data'),
            api: target('api', '1', '/api'),
        }));
        expect(result.failures).toEqual([]);
        expect(calls).toEqual(['api', 'data', 'view']);
        expect(loader.getActiveRecords().get('view')?.fiber.isReady).toBe(true);
    });

    it('相互等待时报告各自未就绪的服务，清掉候选并允许同修订重试', async () => {
        const a: Plugin = {name: 'a', inject: ['b'], apply(ctx) { ctx.provide('a', {}); }};
        const b: Plugin = {name: 'b', inject: ['a'], apply(ctx) { ctx.provide('b', {}); }};
        const {loader} = setup(async entry => entry === '/a' ? a : b);
        const plan = manifest({a: target('a', '1', '/a'), b: target('b', '1', '/b')});
        const result = await loader.applyManifest(plan);
        expect(result.failures.map(item => [item.logicalId, item.phase])).toEqual([
            ['a', 'dependency'], ['b', 'dependency'],
        ]);
        expect(result.failures[0].error.message).toContain('b');
        expect(result.failures[1].error.message).toContain('a');
        expect(loader.getActiveRecords().size).toBe(0);

        b.inject = [];
        expect((await loader.applyManifest(plan)).failures).toEqual([]);
        expect(loader.getFailures()).toEqual([]);
        expect(loader.getActiveRecords().size).toBe(2);
    });

    it('消费方被唤醒后抛错，保留提供方并报告真实激活错误', async () => {
        const consumer: Plugin = {
            name: 'consumer', inject: ['api'], apply() { throw new Error('consumer failed'); },
        };
        const provider: Plugin = {
            name: 'provider', inject: [], apply(ctx) { ctx.provide('api', {}); },
        };
        const {loader} = setup(async entry => entry === '/consumer' ? consumer : provider);
        const result = await loader.applyManifest(manifest({
            consumer: target('consumer', '1', '/consumer'),
            provider: target('provider', '1', '/provider'),
        }));
        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({logicalId: 'consumer', phase: 'activate'});
        expect(result.failures[0].error.message).toBe('consumer failed');
        expect([...loader.getActiveRecords().keys()]).toEqual(['provider']);
    });

    it('保留的消费者重新激活失败时清理记录，下一次可重试', async () => {
        let broken = false;
        const consumer: Plugin = {
            name: 'view', inject: ['api'], apply() {
                if (broken) throw new Error('reload failed');
            },
        };
        const provider: Plugin = {
            name: 'api', inject: [], apply(ctx) { ctx.provide('api', {}); },
        };
        const {loader} = setup(async entry => entry === '/view' ? consumer : provider);
        const view = target('view', '1', '/view');
        const api = target('api', '1', '/api');
        await loader.applyManifest(manifest({view, api}));
        await loader.applyManifest(manifest({view}, 2));
        broken = true;
        const result = await loader.applyManifest(manifest({view, api}, 3));
        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({logicalId: 'view', action: 'keep', phase: 'activate'});
        expect(loader.getActiveRecords().has('view')).toBe(false);
        broken = false;
        expect((await loader.applyManifest(manifest({view, api}, 3))).failures).toEqual([]);
        expect(loader.getActiveRecords().get('view')?.fiber.isReady).toBe(true);
    });

    it('替换候选始终缺依赖时，恢复旧模块和旧配置', async () => {
        const versions: unknown[] = [];
        const old: Plugin = {name: 'panel', inject: [], apply(_, config) { versions.push(config.api); }};
        const next: Plugin = {name: 'panel', inject: ['absent'], apply() { versions.push('new'); }};
        const {loader} = setup(async entry => entry === '/old' ? old : next);
        await loader.applyManifest(manifest({
            panel: {...target('panel', '1', '/old'), config: {api: '/v1'}},
        }));
        const result = await loader.applyManifest(manifest({panel: target('panel', '2', '/next')}, 2));
        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({action: 'replace', phase: 'dependency'});
        expect(versions).toEqual(['/v1', '/v1']);
        expect(loader.getActiveRecords().get('panel')?.version).toBe('1');
    });

    it('替换缺少服务时先恢复旧提供方，等异步消费方重新就绪再返回', async () => {
        const plugins: Record<string, Plugin> = {
            '/view': {name: 'view', inject: ['api'], async apply() {
                await new Promise(resolve => setTimeout(resolve, 5));
            }},
            '/old': {name: 'api', inject: [], apply(ctx) { ctx.provide('api', {}); }},
            '/next': {name: 'api', inject: ['absent'], apply() {}},
        };
        const {loader} = setup(async entry => plugins[entry]);
        const view = target('view', '1', '/view');
        await loader.applyManifest(manifest({view, api: target('api', '1', '/old')}));
        const original = loader.getActiveRecords().get('view')!.fiber;
        const result = await loader.applyManifest(manifest({view, api: target('api', '2', '/next')}, 2));

        expect(result.failures.map(item => item.phase)).toEqual(['dependency']);
        expect(loader.getActiveRecords().get('api')?.version).toBe('1');
        expect(loader.getActiveRecords().get('view')?.fiber).toBe(original);
        expect(original.isReady).toBe(true);
    });

    it('重复应用相同清单不会重复导入或激活', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let imported = 0;
        const {loader} = setup(async () => {
            imported++;
            return plugin;
        });
        const targetManifest = manifest({
            counter: target('counter', '1.0.0', '/counter/1.0.0.js'),
        });

        await loader.applyManifest(targetManifest);
        const firstFiber = loader.getActiveRecords().get('counter')?.fiber;
        const repeated = await loader.applyManifest(targetManifest);

        expect(repeated.accepted).toBe(true);
        expect(repeated.failures).toEqual([]);
        expect(imported).toBe(1);
        expect(calls.apply).toBe(1);
        expect(loader.getActiveRecords().get('counter')?.fiber).toBe(firstFiber);
    });

    it('拒绝同 revision 的不同清单且不导入候选', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let imported = 0;
        const {loader} = setup(async () => {
            imported++;
            return plugin;
        });
        const first = manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
        }, 7);
        await loader.applyManifest(first);
        const active = loader.getActiveRecords().get('counter');

        await expect(loader.applyManifest(manifest({
            counter: target('counter', '1.1.0', '/counter-1.1.0.js'),
        }, 7))).rejects.toThrow(/revision 7.*另一份清单/);

        expect(imported).toBe(1);
        expect(loader.getActiveRecords().get('counter')).toBe(active);
        expect(calls.dispose).toBe(0);
    });

    it('同 revision 的插件动作顺序也属于清单身份', async () => {
        let imported = 0;
        const {loader} = setup(async () => {
            imported++;
            return createPlugin('plugin', {apply: 0, dispose: 0});
        });
        await loader.applyManifest(manifest({
            first: target('plugin', '1.0.0', '/first.js'),
            second: target('plugin', '1.0.0', '/second.js'),
        }, 8));

        await expect(loader.applyManifest(manifest({
            second: target('plugin', '1.0.0', '/second.js'),
            first: target('plugin', '1.0.0', '/first.js'),
        }, 8))).rejects.toThrow(/revision 8.*另一份清单/);

        expect(imported).toBe(2);
        expect(loader.getActiveRecords().get('first')?.entry)
            .toBe('https://plugins.test/first.js');
        expect(loader.getActiveRecords().get('second')?.entry)
            .toBe('https://plugins.test/second.js');
    });

    it('同 revision 同内容可以重试先前失败的动作', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let shouldFail = true;
        const {loader} = setup(async () => {
            if (shouldFail) throw new Error('temporary import failure');
            return plugin;
        });
        const targetManifest = manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
        }, 9);

        const first = await loader.applyManifest(targetManifest);
        shouldFail = false;
        const retry = await loader.applyManifest({
            revision: 9,
            plugins: {
                counter: {
                    entry: '/counter.js',
                    version: '1.0.0',
                    name: 'counter',
                },
            },
        });

        expect(first.failures[0]?.phase).toBe('import');
        expect(retry).toMatchObject({revision: 9, accepted: true, failures: []});
        expect(calls.apply).toBe(1);
        expect(loader.getActiveRecords().has('counter')).toBe(true);
    });

    it('新增第二个逻辑 ID 时保留第一个 Fiber', async () => {
        const counterCalls = {apply: 0, dispose: 0};
        const layoutCalls = {apply: 0, dispose: 0};
        const plugins = {
            '/counter.js': createPlugin('counter', counterCalls),
            '/layout.js': createPlugin('layout-admin', layoutCalls),
        };
        const {loader} = setup(async entry => plugins[entry as keyof typeof plugins]);
        const counterTarget = target('counter', '1.0.0', '/counter.js');

        await loader.applyManifest(manifest({counter: counterTarget}));
        const counterFiber = loader.getActiveRecords().get('counter')?.fiber;
        await loader.applyManifest(manifest({
            counter: counterTarget,
            layout: target('layout-admin', '1.0.0', '/layout.js'),
        }, 2));

        expect(loader.getActiveRecords().get('counter')?.fiber).toBe(counterFiber);
        expect(loader.getActiveRecords().has('layout')).toBe(true);
        expect(counterCalls.apply).toBe(1);
        expect(layoutCalls.apply).toBe(1);
    });

    it('移除插件后删除记录，重复清单不会再次 dispose', async () => {
        const counterCalls = {apply: 0, dispose: 0};
        const menuCalls = {apply: 0, dispose: 0};
        const plugins = {
            '/counter.js': createPlugin('counter', counterCalls),
            '/menu.js': createPlugin('menu', menuCalls),
        };
        const {loader} = setup(async entry => plugins[entry as keyof typeof plugins]);
        const counterTarget = target('counter', '1.0.0', '/counter.js');
        const menuTarget = target('menu', '1.0.0', '/menu.js');

        await loader.applyManifest(manifest({counter: counterTarget, menu: menuTarget}));
        const counterFiber = loader.getActiveRecords().get('counter')?.fiber;
        await loader.applyManifest(manifest({counter: counterTarget}, 2));
        await loader.applyManifest(manifest({counter: counterTarget}));

        expect(menuCalls.dispose).toBe(1);
        expect(counterCalls.dispose).toBe(0);
        expect(loader.getActiveRecords().has('menu')).toBe(false);
        expect(loader.getActiveRecords().get('counter')?.fiber).toBe(counterFiber);
    });

    it('先验证替换候选，再释放旧 Fiber', async () => {
        const oldCalls = {apply: 0, dispose: 0};
        const nextCalls = {apply: 0, dispose: 0};
        const oldPlugin = createPlugin('header', oldCalls);
        const nextPlugin = createPlugin('header', nextCalls);
        let oldWasActiveDuringImport = false;
        const {loader} = setup(async entry => {
            if (entry === '/header/1.1.0.js') {
                oldWasActiveDuringImport = oldCalls.dispose === 0;
                return nextPlugin;
            }
            return oldPlugin;
        });

        await loader.applyManifest(manifest({
            header: target('header', '1.0.0', '/header/1.0.0.js'),
        }));
        await loader.applyManifest(manifest({
            header: target('header', '1.1.0', '/header/1.1.0.js'),
        }, 2));

        expect(oldWasActiveDuringImport).toBe(true);
        expect(oldCalls.dispose).toBe(1);
        expect(nextCalls.apply).toBe(1);
        expect(loader.getActiveRecords().get('header')?.version).toBe('1.1.0');
    });

    it('替换候选导入失败时保留旧实例并返回 import 失败项', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('header', calls);
        const {loader} = setup(async entry => {
            if (entry === '/header/1.1.0.js') throw new Error('network failed');
            return plugin;
        });
        await loader.applyManifest(manifest({
            header: target('header', '1.0.0', '/header/1.0.0.js'),
        }));
        const oldRecord = loader.getActiveRecords().get('header');

        const result = await loader.applyManifest(manifest({
            header: target('header', '1.1.0', '/header/1.1.0.js'),
        }, 2));

        expect(result.accepted).toBe(true);
        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({
            logicalId: 'header',
            action: 'replace',
            phase: 'import',
            target: {version: '1.1.0', entry: 'https://plugins.test/header/1.1.0.js'},
        });
        expect(result.failures[0]?.error.message).toBe('network failed');
        expect(loader.getFailures()).toEqual(result.failures);
        expect(loader.getActiveRecords().get('header')).toBe(oldRecord);
        expect(oldRecord?.fiber.isReady).toBe(true);
        expect(calls.dispose).toBe(0);
    });

    it('拒绝无效插件导出和 name 不匹配，并返回 export 失败项', async () => {
        const {loader} = setup(async entry => {
            if (entry === '/invalid.js') return {name: 'counter'};
            return createPlugin('other', {apply: 0, dispose: 0});
        });

        const invalid = await loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/invalid.js'),
        }));
        expect(invalid.failures).toHaveLength(1);
        expect(invalid.failures[0]).toMatchObject({
            logicalId: 'counter',
            action: 'install',
            phase: 'export',
        });
        expect(invalid.failures[0]?.error.message).toMatch(/inject/);

        const mismatch = await loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/mismatch.js'),
        }, 2));
        expect(mismatch.failures).toHaveLength(1);
        expect(mismatch.failures[0]?.phase).toBe('export');
        expect(mismatch.failures[0]?.error.message).toMatch(/name.*不一致/);
        expect(loader.getActiveRecords().size).toBe(0);
    });

    it('插件激活失败时返回 activate 失败项且不提交 active record', async () => {
        let cleanup = 0;
        const plugin: Plugin = {
            name: 'broken',
            inject: [],
            apply(ctx) {
                ctx.effect(() => () => cleanup++);
                throw new Error('apply failed');
            },
        };
        const {loader} = setup(async () => plugin);

        const result = await loader.applyManifest(manifest({
            broken: target('broken', '1.0.0', '/broken.js'),
        }));

        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({
            logicalId: 'broken',
            action: 'install',
            phase: 'activate',
        });
        expect(result.failures[0]?.error.message).toBe('apply failed');
        expect(loader.getActiveRecords().size).toBe(0);
        expect(cleanup).toBe(1);
        expect(loader.getFailures()).toEqual(result.failures);
    });

    it('替换候选激活失败后清理候选，并用保留模块恢复旧版本', async () => {
        const oldCalls = {apply: 0, dispose: 0};
        let oldImports = 0;
        let failedCleanup = 0;
        const oldPlugin = createPlugin('header', oldCalls);
        const failedPlugin: Plugin = {
            name: 'header',
            inject: [],
            apply(ctx) {
                ctx.effect(() => () => failedCleanup++);
                throw new Error('candidate apply failed');
            },
        };
        const {loader} = setup(async entry => {
            if (entry === '/header/1.1.0.js') return failedPlugin;
            oldImports++;
            return oldPlugin;
        });
        await loader.applyManifest(manifest({
            header: target('header', '1.0.0', '/header/1.0.0.js'),
        }));
        const firstRecord = loader.getActiveRecords().get('header');

        const result = await loader.applyManifest(manifest({
            header: target('header', '1.1.0', '/header/1.1.0.js'),
        }, 2));

        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({
            logicalId: 'header',
            action: 'replace',
            phase: 'activate',
            target: {version: '1.1.0'},
        });
        expect(result.failures[0]?.error.message).toBe('candidate apply failed');
        expect(oldImports).toBe(1);
        expect(oldCalls.apply).toBe(2);
        expect(oldCalls.dispose).toBe(1);
        expect(failedCleanup).toBe(1);
        const restored = loader.getActiveRecords().get('header');
        expect(restored?.version).toBe('1.0.0');
        expect(restored?.module).toBe(firstRecord?.module);
        expect(restored?.fiber).not.toBe(firstRecord?.fiber);
        expect(restored?.fiber.isReady).toBe(true);
        expect(loader.getFailures()).toEqual(result.failures);
    });

    it('旧版本恢复也失败时报告 activate 与 recover，并移除 active record', async () => {
        const oldCalls = {apply: 0, dispose: 0};
        let failRestore = false;
        let failedCleanup = 0;
        const oldPlugin: Plugin = {
            name: 'header',
            inject: [],
            apply(ctx) {
                oldCalls.apply++;
                if (failRestore) throw new Error('restore failed');
                ctx.effect(() => () => oldCalls.dispose++);
            },
        };
        const failedPlugin: Plugin = {
            name: 'header',
            inject: [],
            apply(ctx) {
                ctx.effect(() => () => failedCleanup++);
                throw new Error('candidate apply failed');
            },
        };
        const {loader} = setup(async entry => entry === '/header/1.1.0.js'
            ? failedPlugin
            : oldPlugin);
        await loader.applyManifest(manifest({
            header: target('header', '1.0.0', '/header/1.0.0.js'),
        }));
        failRestore = true;

        const result = await loader.applyManifest(manifest({
            header: target('header', '1.1.0', '/header/1.1.0.js'),
        }, 2));

        expect(result.failures.map(item => item.phase)).toEqual(['activate', 'recover']);
        expect(result.failures[0]?.error.message).toBe('candidate apply failed');
        expect(result.failures[1]).toMatchObject({
            logicalId: 'header',
            target: {version: '1.0.0'},
        });
        expect(result.failures[1]?.error.message).toBe('restore failed');
        expect(oldCalls.dispose).toBe(1);
        expect(failedCleanup).toBe(1);
        expect(loader.getActiveRecords().has('header')).toBe(false);
        expect(loader.getFailures()).toEqual(result.failures);
    });

    it('多项清单逐项提交：第一项成功、第二项失败，后续独立项继续执行', async () => {
        const firstCalls = {apply: 0, dispose: 0};
        const thirdCalls = {apply: 0, dispose: 0};
        const {loader} = setup(async entry => {
            if (entry === '/broken.js') throw new Error('middle import failed');
            return entry === '/first.js'
                ? createPlugin('first', firstCalls)
                : createPlugin('third', thirdCalls);
        });

        const result = await loader.applyManifest(manifest({
            first: target('first', '1.0.0', '/first.js'),
            broken: target('broken', '1.0.0', '/broken.js'),
            third: target('third', '1.0.0', '/third.js'),
        }));

        expect(result.accepted).toBe(true);
        expect(result.failures).toHaveLength(1);
        expect(result.failures[0]).toMatchObject({
            logicalId: 'broken',
            action: 'install',
            phase: 'import',
        });
        expect(loader.getActiveRecords().get('first')?.version).toBe('1.0.0');
        expect(loader.getActiveRecords().has('broken')).toBe(false);
        expect(loader.getActiveRecords().get('third')?.version).toBe('1.0.0');
        expect(firstCalls.apply).toBe(1);
        expect(thirdCalls.apply).toBe(1);
        expect(loader.getFailures().map(item => item.logicalId)).toEqual(['broken']);

        const recovered = await loader.applyManifest(manifest({
            first: target('first', '1.0.0', '/first.js'),
            third: target('third', '1.0.0', '/third.js'),
        }, 2));
        expect(recovered.failures).toEqual([]);
        expect(loader.getFailures()).toEqual([]);
        expect(loader.getActiveRecords().has('first')).toBe(true);
    });

    it('多项清单中的激活失败同样不阻止后续项', async () => {
        const badPlugin: Plugin = {
            name: 'bad',
            inject: [],
            apply() {
                throw new Error('bad activation');
            },
        };
        const lastCalls = {apply: 0, dispose: 0};
        const {loader} = setup(async entry => entry === '/bad.js'
            ? badPlugin
            : createPlugin('last', lastCalls));

        const result = await loader.applyManifest(manifest({
            bad: target('bad', '1.0.0', '/bad.js'),
            last: target('last', '1.0.0', '/last.js'),
        }));

        expect(result.failures.map(item => [
            item.logicalId,
            item.phase,
        ])).toEqual([['bad', 'activate']]);
        expect(loader.getActiveRecords().has('bad')).toBe(false);
        expect(loader.getActiveRecords().has('last')).toBe(true);
        expect(lastCalls.apply).toBe(1);
    });

    it('无效清单不会导入插件或改变当前记录', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let imported = 0;
        const {loader} = setup(async () => {
            imported++;
            return plugin;
        });
        await loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
        }));
        const oldRecord = loader.getActiveRecords().get('counter');
        const importsBefore = imported;

        await expect(loader.applyManifest({
            revision: 2,
            plugins: {
                counter: {name: 'counter', version: '', entry: '/bad.js'},
            },
        })).rejects.toThrow(/counter.version/);

        expect(imported).toBe(importsBefore);
        expect(loader.getActiveRecords().get('counter')).toBe(oldRecord);
        expect(calls.dispose).toBe(0);
    });

    it('串行处理并发清单，最终状态对应后提交的清单', async () => {
        const firstCalls = {apply: 0, dispose: 0};
        const secondCalls = {apply: 0, dispose: 0};
        const firstPlugin = createPlugin('first', firstCalls);
        const secondPlugin = createPlugin('second', secondCalls);
        let signalImportStarted!: () => void;
        let finishFirstImport!: (plugin: Plugin) => void;
        const importStarted = new Promise<void>(resolve => {
            signalImportStarted = resolve;
        });
        const {loader} = setup(async entry => {
            if (entry === '/first.js') {
                signalImportStarted();
                return new Promise<unknown>(resolve => {
                    finishFirstImport = resolve as (plugin: Plugin) => void;
                });
            }
            return secondPlugin;
        });

        const firstApply = loader.applyManifest(manifest({
            app: target('first', '1.0.0', '/first.js'),
        }));
        await importStarted;
        const secondApply = loader.applyManifest(manifest({
            app: target('second', '1.0.0', '/second.js'),
        }, 2));
        finishFirstImport(firstPlugin);
        await Promise.all([firstApply, secondApply]);

        expect(firstCalls.dispose).toBe(1);
        expect(secondCalls.apply).toBe(1);
        expect(loader.getActiveRecords().get('app')?.name).toBe('second');
    });

    it('前一个清单失败后继续执行已排队的清单', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        const {loader} = setup(async entry => {
            if (entry === '/broken.js') throw new Error('import failed');
            return plugin;
        });

        const failedApply = loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/broken.js'),
        }));
        const nextApply = loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
        }, 2));

        const failed = await failedApply;
        expect(failed.accepted).toBe(true);
        expect(failed.failures[0]?.phase).toBe('import');
        expect(failed.failures[0]?.error.message).toBe('import failed');
        await expect(nextApply).resolves.toMatchObject({accepted: true, failures: []});
        expect(calls.apply).toBe(1);
        expect(loader.getActiveRecords().has('counter')).toBe(true);
    });

    it('dispose 等待已接收的清单完成，并拒绝之后的新清单', async () => {
        const calls = {apply: 0, dispose: 0};
        const plugin = createPlugin('counter', calls);
        let signalImportStarted!: () => void;
        let finishImport!: (value: unknown) => void;
        const importStarted = new Promise<void>(resolve => {
            signalImportStarted = resolve;
        });
        const {loader} = setup(async () => {
            signalImportStarted();
            return new Promise(resolve => {
                finishImport = resolve;
            });
        });

        const applying = loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
        }));
        await importStarted;
        const disposing = loader.dispose();
        await expect(loader.applyManifest(manifest({}))).rejects.toThrow(/释放/);
        finishImport(plugin);
        await Promise.all([applying, disposing]);

        expect(calls.apply).toBe(1);
        expect(calls.dispose).toBe(1);
        expect(loader.getActiveRecords().size).toBe(0);
    });

    it('dispose 释放全部插件并清空记录', async () => {
        const counterCalls = {apply: 0, dispose: 0};
        const menuCalls = {apply: 0, dispose: 0};
        const plugins = {
            '/counter.js': createPlugin('counter', counterCalls),
            '/menu.js': createPlugin('menu', menuCalls),
        };
        const {loader} = setup(async entry => plugins[entry as keyof typeof plugins]);
        await loader.applyManifest(manifest({
            counter: target('counter', '1.0.0', '/counter.js'),
            menu: target('menu', '1.0.0', '/menu.js'),
        }));

        await Promise.all([loader.dispose(), loader.dispose()]);

        expect(counterCalls.dispose).toBe(1);
        expect(menuCalls.dispose).toBe(1);
        expect(loader.getActiveRecords().size).toBe(0);
        await expect(loader.applyManifest(manifest({}))).rejects.toThrow(/释放/);
    });
});
