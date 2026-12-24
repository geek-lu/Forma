/**
 * [INPUT]: 依赖清单校验、计划函数与运行记录类型
 * [OUTPUT]: 验证入口来源、目标字段与增删换版的动作
 * [POS]: @forma-mf/loader 的清单纯函数测试
 */

import {describe, expect, it} from 'vitest';
import type {ActiveRecord, EntryPolicy, Manifest} from '../src/types';
import {planManifest, validateManifest} from '../src/manifest';

const entryPolicy: EntryPolicy = {
    baseUrl: 'https://app.test/manifests/latest.json',
    allowedOrigins: ['https://app.test', 'https://cdn.test'],
};

const counterEntry = '/plugins/counter/1.0.0/index.js';
const counter = {
    name: 'counter',
    version: '1.0.0',
    entry: counterEntry,
};
const resolvedCounter = {
    ...counter,
    entry: new URL(counterEntry, entryPolicy.baseUrl).href,
};

function activeRecord(
    logicalId: string,
    changes: Partial<ActiveRecord> = {},
): ActiveRecord {
    return {
        ...resolvedCounter,
        logicalId,
        config: {},
        module: {name: resolvedCounter.name, inject: [], apply() {}},
        fiber: {} as ActiveRecord['fiber'],
        ...changes,
    };
}

function manifest(plugins: Manifest['plugins'], revision = 1): Manifest {
    return validateManifest({revision, plugins}, entryPolicy);
}

describe('validateManifest', () => {
    it('接受对象和 JSON 字符串形式的有效清单', () => {
        const valid = {revision: 1, plugins: {counter}};
        const resolved = {revision: 1, plugins: {counter: resolvedCounter}};

        expect(validateManifest(valid, entryPolicy)).toEqual(resolved);
        expect(validateManifest(JSON.stringify(valid), entryPolicy)).toEqual(resolved);
    });

    it('拒绝非法 JSON、plugins 不是对象或修订号无效', () => {
        expect(() => validateManifest('{', entryPolicy)).toThrow(/合法 JSON/);
        expect(() => validateManifest({revision: 1, plugin: {counter}}, entryPolicy))
            .toThrow(/plugins/);
        expect(() => validateManifest({revision: 1, plugins: []}, entryPolicy))
            .toThrow(/plugins/);
        expect(() => validateManifest({plugins: {counter}}, entryPolicy))
            .toThrow(/revision/);
        expect(() => validateManifest({revision: -1, plugins: {counter}}, entryPolicy))
            .toThrow(/revision/);
        expect(() => validateManifest({revision: 1.5, plugins: {counter}}, entryPolicy))
            .toThrow(/revision/);
        expect(() => validateManifest({revision: '1', plugins: {counter}}, entryPolicy))
            .toThrow(/revision/);
    });

    it('拒绝缺失或空白的插件字段', () => {
        expect(() => validateManifest({
            revision: 1,
            plugins: {counter: {...counter, entry: ''}},
        }, entryPolicy)).toThrow(/counter.entry/);
        expect(() => validateManifest({
            revision: 1,
            plugins: {counter: {...counter, version: 1}},
        }, entryPolicy)).toThrow(/counter.version/);
    });

    it('以 baseUrl 解析相对 entry，并把归一化 URL 写回目标', () => {
        const resolved = validateManifest({
            revision: 1,
            plugins: {
                counter: {
                    ...counter,
                    entry: './plugins/counter.js',
                },
            },
        }, entryPolicy);

        expect(resolved.plugins.counter.entry)
            .toBe('https://app.test/manifests/plugins/counter.js');
    });

    it('在站点目录 baseUrl 下保留部署前缀', () => {
        const sitePolicy: EntryPolicy = {
            baseUrl: 'https://app.test/Forma/',
            allowedOrigins: ['https://app.test'],
        };
        const resolved = validateManifest({
            revision: 1,
            plugins: {counter},
        }, sitePolicy);

        expect(resolved.plugins.counter.entry)
            .toBe('https://app.test/Forma/plugins/counter/1.0.0/index.js');
    });

    it('在根目录 baseUrl 下保持根路径入口语义', () => {
        const resolved = validateManifest({
            revision: 1,
            plugins: {counter},
        }, {
            baseUrl: 'https://app.test/',
            allowedOrigins: ['https://app.test'],
        });

        expect(resolved.plugins.counter.entry)
            .toBe('https://app.test/plugins/counter/1.0.0/index.js');
    });

    it('允许可信 origin 上的绝对入口，包括配置的 CDN', () => {
        const cdnEntry = 'https://cdn.test/plugins/counter/1.0.0/index.js';
        const resolved = validateManifest({
            revision: 1,
            plugins: {counter: {...counter, entry: cdnEntry}},
        }, entryPolicy);

        expect(resolved.plugins.counter.entry).toBe(cdnEntry);
    });

    it('拒绝非允许 origin、协议相对地址和相似前缀域名', () => {
        const blocked = [
            'https://evil.test/plugins/counter.js',
            'https://cdn.test.evil.test/plugins/counter.js',
            'https://cdn.test@evil.test/plugins/counter.js',
            '//evil.test/plugins/counter.js',
            'javascript:alert(1)',
        ];

        for (const entry of blocked) {
            expect(() => validateManifest({
                revision: 1,
                plugins: {counter: {...counter, entry}},
            }, entryPolicy), entry).toThrow(/来源/);
        }
    });

    it('相对 entry 以 baseUrl 的来源为准，不能用路径跳到其他 origin', () => {
        const cdnOnly: EntryPolicy = {
            baseUrl: 'https://app.test/manifests/latest.json',
            allowedOrigins: ['https://cdn.test'],
        };

        expect(() => validateManifest({
            revision: 1,
            plugins: {counter},
        }, cdnOnly)).toThrow(/app\.test.*不在可信来源列表内/);
        expect(validateManifest({
            revision: 1,
            plugins: {counter: {...counter, entry: '//cdn.test/counter.js'}},
        }, cdnOnly).plugins.counter.entry).toBe('https://cdn.test/counter.js');
    });

    it('拒绝没有绝对 baseUrl 或不支持协议的入口策略', () => {
        expect(() => validateManifest({revision: 1, plugins: {}}, {
            baseUrl: '/manifests/latest.json',
            allowedOrigins: ['https://app.test'],
        })).toThrow(/baseUrl/);
        expect(() => validateManifest({revision: 1, plugins: {}}, {
            baseUrl: 'https://app.test/',
            allowedOrigins: ['javascript:alert(1)'],
        })).toThrow(/http/);
    });
});

describe('planManifest', () => {
    it('新增目标时生成 install', () => {
        const actions = planManifest(new Map(), manifest({counter}));

        expect(actions.map(action => action.kind)).toEqual(['install']);
    });

    it('目标身份完全相同时生成 keep', () => {
        const current = new Map([['counter', activeRecord('counter')]]);
        const actions = planManifest(current, manifest({counter}));

        expect(actions.map(action => action.kind)).toEqual(['keep']);
    });

    it('同一逻辑位置更换插件时生成 replace', () => {
        const current = new Map([
            ['layout', activeRecord('layout', {name: 'layout-admin'})],
        ]);
        const target = {
            name: 'layout-workspace',
            version: '1.0.0',
            entry: '/plugins/layout-workspace/1.0.0/index.js',
        };
        const actions = planManifest(current, manifest({layout: target}));

        expect(actions.map(action => action.kind)).toEqual(['replace']);
    });

    it('版本升级时生成 replace', () => {
        const current = new Map([['header', activeRecord('header', {
            name: 'header',
            version: '1.0.0',
            entry: '/plugins/header/1.0.0/index.js',
        })]]);
        const target = {
            name: 'header',
            version: '1.1.0',
            entry: '/plugins/header/1.1.0/index.js',
        };
        const actions = planManifest(current, manifest({header: target}));

        expect(actions.map(action => action.kind)).toEqual(['replace']);
    });

    it('移除目标时生成 dispose', () => {
        const current = new Map([['menu', activeRecord('menu')]]);
        const actions = planManifest(current, manifest({}));

        expect(actions.map(action => action.kind)).toEqual(['dispose']);
    });

    it('同名同版本改写 entry 时拒绝且不改变当前状态', () => {
        const active = activeRecord('counter');
        const current = new Map([['counter', active]]);
        const changedEntry = {...counter, entry: '/plugins/counter/replaced.js'};

        expect(() => planManifest(current, manifest({counter: changedEntry})))
            .toThrow(/同一版本不能修改 entry/);
        expect(current.get('counter')).toBe(active);
        expect(current.size).toBe(1);
    });

    it('无效清单抛错且不改变当前状态', () => {
        const active = activeRecord('menu');
        const current = new Map([['menu', active]]);

        expect(() => {
            const target = validateManifest({
                revision: 1,
                plugins: {counter: {...counter, entry: ''}},
            }, entryPolicy);
            return planManifest(current, target);
        }).toThrow(/counter.entry/);
        expect(current.get('menu')).toBe(active);
        expect(current.size).toBe(1);
    });
});
