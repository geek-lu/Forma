/**
 * [INPUT]: 依赖 Vitest、Cordis Context 与 @forma-mf/slot 公共入口
 * [OUTPUT]: 验证注册表行为、独占规则和 Cordis Fiber 所有权清理
 * [POS]: @forma-mf/slot 的公共契约测试，覆盖纯数据层与生命周期接入层
 */

import {describe, expect, it} from 'vitest';
import {Context} from 'cordis';
import {
    createSlotRegistry,
    type ISlotRegistry,
    SlotService,
} from '../src/index.js';

const values = (source: Pick<ISlotRegistry, 'getSnapshot'>, slotName: string) => {
    return source.getSnapshot(slotName).map(item => item.value);
};

describe('slot registry', () => {
    it('注册 A、B 后，header 的值是 A、B', () => {
        const registry = createSlotRegistry();

        registry.register('header', 'A');
        registry.register('header', 'B');

        expect(values(registry, 'header')).toEqual(['A', 'B']);
    });

    it('dispose A 后，header 只剩 B', () => {
        const registry = createSlotRegistry();
        const disposeA = registry.register('header', 'A');
        registry.register('header', 'B');

        disposeA();

        expect(values(registry, 'header')).toEqual(['B']);
    });

    it('高 order 的项排在低 order 前面，同权重保持注册顺序', () => {
        const registry = createSlotRegistry();

        registry.register('header', 'A', {order: 1});
        registry.register('header', 'B', {order: 1});
        registry.register('header', 'C', {order: 2});

        expect(values(registry, 'header')).toEqual(['C', 'A', 'B']);
    });

    it('两次 dispose A 只产生一次变化', () => {
        const registry = createSlotRegistry();
        const disposeA = registry.register('header', 'A');
        registry.register('header', 'B');
        let changes = 0;
        registry.subscribe('header', () => changes++);

        disposeA();
        disposeA();

        expect(changes).toBe(1);
        expect(values(registry, 'header')).toEqual(['B']);
    });

    it('订阅 header 时，注册 footer 不会通知 header listener', () => {
        const registry = createSlotRegistry();
        const notifications: string[] = [];

        registry.subscribe('header', () => notifications.push('header'));
        registry.register('header', 'A');
        registry.register('footer', 'B');

        expect(notifications).toEqual(['header']);
    });

    it('取消订阅不移除注册项，后续清理也不再通知', () => {
        const registry = createSlotRegistry();
        let changes = 0;
        const unsubscribe = registry.subscribe('header', () => changes++);
        const disposeRegistration = registry.register('header', 'A');

        expect(changes).toBe(1);
        unsubscribe();
        disposeRegistration();

        expect(values(registry, 'header')).toEqual([]);
        expect(changes).toBe(1);
    });

    it('重复取消订阅安全，重新订阅只通知新 listener', () => {
        const registry = createSlotRegistry();
        let oldChanges = 0;
        let newChanges = 0;
        const unsubscribe = registry.subscribe('header', () => oldChanges++);

        unsubscribe();
        registry.subscribe('header', () => newChanges++);
        unsubscribe();
        registry.register('header', 'A');

        expect(oldChanges).toBe(0);
        expect(newChanges).toBe(1);
    });

    it('没有注册项的插槽返回稳定的空快照', () => {
        const registry = createSlotRegistry();

        expect(registry.getSnapshot('header')).toBe(registry.getSnapshot('header'));
    });

    it('dispose 按注册 ID 删除相同值中的对应项', () => {
        const registry = createSlotRegistry();
        const disposeFirst = registry.register('header', 'A');
        registry.register('header', 'A');

        disposeFirst();

        expect(values(registry, 'header')).toEqual(['A']);
    });

    it('快照不会被后续写入原地修改', () => {
        const registry = createSlotRegistry();
        registry.register('header', 'A');
        const firstSnapshot = registry.getSnapshot('header');

        registry.register('header', 'B');

        expect(firstSnapshot.map(item => item.value)).toEqual(['A']);
        expect(values(registry, 'header')).toEqual(['A', 'B']);
    });

    it('独占插槽拒绝第二次注册并保留原注册项', () => {
        const registry = createSlotRegistry({exclusive: ['root']});
        registry.register('root', 'Admin');

        expect(() => registry.register('root', 'Workspace')).toThrow('root 不可重复');
        expect(values(registry, 'root')).toEqual(['Admin']);
    });

    it('独占插槽释放后允许重新注册', () => {
        const registry = createSlotRegistry({exclusive: ['root']});
        const disposeAdmin = registry.register('root', 'Admin');

        disposeAdmin();
        registry.register('root', 'Workspace');

        expect(values(registry, 'root')).toEqual(['Workspace']);
    });

    it('独占注册失败不通知订阅者，也不消耗序号', () => {
        const registry = createSlotRegistry({exclusive: ['root']});
        registry.register('root', 'Admin');
        let changes = 0;
        registry.subscribe('root', () => changes++);

        expect(() => registry.register('root', 'Workspace')).toThrow();
        registry.register('header', 'Header');

        expect(changes).toBe(0);
        expect(registry.getSnapshot('header')[0]?.id).toBe('slot-1');
    });
});

describe('slot service', () => {
    it('把独占插槽配置传给 Registry', () => {
        const root = new Context();
        const slot = new SlotService(root, 'slot', {exclusive: ['root']});

        slot.register('root', 'Admin');

        expect(() => slot.register('root', 'Workspace')).toThrow('root 不可重复');
        expect(values(slot, 'root')).toEqual(['Admin']);
    });

    it('插件卸载只清理自己注册的内容', async () => {
        const root = new Context();
        const slot = new SlotService(root, 'slot');
        const pluginA = {
            name: 'plugin-a',
            inject: ['slot'],
            apply(ctx: Context) {
                ctx.slot.register('header', 'A');
            },
        };
        const pluginB = {
            name: 'plugin-b',
            inject: ['slot'],
            apply(ctx: Context) {
                ctx.slot.register('header', 'B');
            },
        };

        const fiberA = root.use(pluginA);
        await fiberA;
        expect(values(slot, 'header')).toEqual(['A']);

        const fiberB = root.use(pluginB);
        await fiberB;
        expect(values(slot, 'header')).toEqual(['A', 'B']);

        await fiberA.dispose();
        expect(values(slot, 'header')).toEqual(['B']);

        await fiberB.dispose();
        expect(values(slot, 'header')).toEqual([]);
    });
});