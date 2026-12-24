/**
 * [INPUT]: 依赖 Vitest、Cordis Context、EventTarget、SlotService 与工作台 app、消息中心 global-reminders 真实入口
 * [OUTPUT]: 验证插件等待服务、激活注册和卸载清理
 * [POS]: playground 的插件生命周期测试，不挂载 React 组件
 */

import {SlotService} from '@forma-mf/slot';
import {Context} from 'cordis';
import {describe, it, expect} from 'vitest';
import * as app from '../../plugins/workspace/app/src';
import * as reminders from '../../plugins/messages/global-reminders/src';

function createLocaleStub() {
    let locale: 'zh' | 'en' = 'zh';
    const listeners = new Set<() => void>();
    return {
        get: () => locale,
        set: (next: 'zh' | 'en') => {
            locale = next;
            listeners.forEach(listener => listener());
        },
        toggle: () => {
            locale = locale === 'zh' ? 'en' : 'zh';
            listeners.forEach(listener => listener());
        },
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}

describe('plugin lifecycle', () => {
    it.each([
        {plugin: reminders, slotName: 'topbar-actions'},
        {plugin: app, slotName: 'root'},
    ])('$plugin.name 等待 slot 服务就绪后再注册', async ({plugin, slotName}) => {
        const root = new Context();
        root.reflect.namespace('business');
        root.provide('business:locale', createLocaleStub());
        // Loader 会把插件业务依赖规范化为 business:*，这里直接使用真实入口时补上同形作用域。
        const fiber = root.use({
            ...plugin,
            inject: plugin.inject.map(name => name === 'slot' ? name : `business:${name}`),
        });
        await fiber;
        expect(fiber.isReady).toBe(false);

        const slot = new SlotService(root, 'slot', {exclusive: ['root']});
        await fiber;
        expect(fiber.isReady).toBe(true);
        expect(slot.getSnapshot(slotName)).toHaveLength(1);

        await fiber.dispose();
        expect(slot.getSnapshot(slotName)).toHaveLength(0);
    });

    it('卸载后不再响应事件', async () => {
        const target = new EventTarget();
        const log: string[] = [];

        const root = new Context();

        const plugin = {
            name: 'ping-plugin',
            apply(ctx: Context) {
                log.push('start');

                ctx.effect(() => {
                    const handler = () => log.push('ping');
                    target.addEventListener('ping', handler)

                    return () => {
                        target.removeEventListener('ping', handler);
                        log.push('stop');
                    }
                })
            }
        };


        const fiber = root.use(plugin)

        await fiber;

        target.dispatchEvent(new Event('ping'));

        await fiber.dispose();

        target.dispatchEvent(new Event('ping'));

        expect(log).toEqual(['start', 'ping', 'stop'])
    })
})
