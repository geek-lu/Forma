// @vitest-environment jsdom
/**
 * [INPUT]: 依赖 React、Cordis、SlotService、Testing Library 和适配器源码入口
 * [OUTPUT]: 验证包入口、只读插槽接口、DOM 层级、订阅更新、错误隔离与 Fiber 清理
 * [POS]: @forma/react 的 DOM 契约测试，使用真实服务，不依赖 playground
 */

import {SlotService} from '@forma/slot';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {Context} from 'cordis';
import {useState, type ComponentType} from 'react';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import * as adapter from '../src/index.js';

const {FormaProvider, Slot} = adapter;

let root: Context;
let slot: SlotService;

type DevGlobal = typeof globalThis & {dev?: boolean};

beforeEach(() => {
    delete (globalThis as DevGlobal).dev;
    root = new Context();
    slot = new SlotService(root, 'slot', {exclusive: ['root']});
});

afterEach(async () => {
    cleanup();
    vi.restoreAllMocks();
    delete (globalThis as DevGlobal).dev;
    await root.fiber.dispose();
});

function mockBounds() {
    return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        x: 10,
        y: 20,
        left: 10,
        top: 20,
        width: 120,
        height: 32,
        right: 130,
        bottom: 52,
        toJSON: () => ({}),
    } as DOMRect);
}

function renderSlot(name = 'root') {
    return render(<FormaProvider slot={slot}><Slot name={name} /></FormaProvider>);
}

function install(name: string, component: ComponentType) {
    return root.use({
        inject: ['slot'],
        apply(ctx: Context) {
            ctx.slot.register(name, component);
        },
    });
}

function Counter() {
    const [count, setCount] = useState(0);
    return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

describe('FormaProvider 与 Slot', () => {
    it('包入口公开 FormaProvider、Manifest 和 Slot', () => {
        expect(Object.keys(adapter).sort()).toEqual(['FormaProvider', 'Manifest', 'Slot']);
    });

    it('没有 Provider 时提示调用方', () => {
        expect(() => render(<Slot name="root" />)).toThrow(/FormaProvider/);
    });

    it('只提供 getSnapshot 和 subscribe 也能读取并响应注册变化', () => {
        const {getSnapshot, subscribe} = slot;
        slot.register('main', () => <span>已有内容</span>);
        render(
            <FormaProvider slot={{getSnapshot, subscribe}}>
                <Slot name="main" />
            </FormaProvider>,
        );
        expect(screen.getByText('已有内容')).toBeTruthy();

        act(() => slot.register('main', () => <span>新增内容</span>));
        expect(screen.getByText('新增内容')).toBeTruthy();
    });

    it('把 Slot 的附加 props 透传给每个注册组件', () => {
        slot.register('order-actions', ({orderNumber}: {orderNumber: string}) => (
            <button>详情 {orderNumber}</button>
        ));
        render(
            <FormaProvider slot={slot}>
                <Slot name="order-actions" orderNumber="A-001" />
                <Slot name="order-actions" orderNumber="A-002" />
            </FormaProvider>,
        );

        expect(screen.getByRole('button', {name: '详情 A-001'})).toBeTruthy();
        expect(screen.getByRole('button', {name: '详情 A-002'})).toBeTruthy();
    });

    it('空 root 不产生 DOM 节点', () => {
        const {container} = renderSlot();
        expect(container.firstChild).toBeNull();
    });

    it('列表插槽的每个 li 都是 ul 的直接子节点', () => {
        slot.register('menu', () => <li>首页</li>);
        slot.register('menu', () => <li>设置</li>);
        render(
            <FormaProvider slot={slot}>
                <ul><Slot name="menu" /></ul>
            </FormaProvider>,
        );

        const items = screen.getByRole('list').querySelectorAll(':scope > li');
        expect(Array.from(items, item => item.textContent)).toEqual(['首页', '设置']);
    });

    it('先注册 main，直到 root 出现布局才显示内容', () => {
        slot.register('main', Counter);
        const {container} = renderSlot();
        expect(slot.getSnapshot('main')).toHaveLength(1);
        expect(container.firstChild).toBeNull();

        act(() => slot.register('root', () => <Slot name="main" />));
        expect(screen.getByRole('button').textContent).toBe('0');
    });

    it('其他插槽的写入不改变 main 快照，也不触发其组件重渲染', () => {
        const Main = vi.fn(() => <span>正文</span>);
        slot.register('main', Main);
        renderSlot('main');
        const snapshot = slot.getSnapshot('main');
        const renders = Main.mock.calls.length;

        act(() => slot.register('footer', () => <footer />));
        expect(slot.getSnapshot('main')).toBe(snapshot);
        expect(screen.getByText('正文')).toBeTruthy();
        expect(Main).toHaveBeenCalledTimes(renders);
    });

    it('name 改变后订阅新插槽，卸载时取消订阅', () => {
        const unsubscribe = vi.fn();
        const subscribe = slot.subscribe;
        vi.spyOn(slot, 'subscribe').mockImplementation((name, notify) => {
            const stop = subscribe(name, notify);
            return () => {
                stop();
                unsubscribe(name);
            };
        });
        const {rerender, unmount} = renderSlot('main');
        rerender(<FormaProvider slot={slot}><Slot name="footer" /></FormaProvider>);
        expect(unsubscribe).toHaveBeenCalledWith('main');

        act(() => slot.register('footer', () => <footer>页脚</footer>));
        expect(screen.getByText('页脚')).toBeTruthy();
        unmount();
        expect(unsubscribe).toHaveBeenCalledWith('footer');
    });

    it('dev 为真时用顶层浮层绘制彩色边框并用组件名显示归属', () => {
        (globalThis as DevGlobal).dev = true;
        mockBounds();
        const Billing = Object.assign(
            ({text}: {text: string}) => <button>{text}</button>,
            {displayName: 'billing'},
        );
        function Analytics() {
            return <span>分析内容</span>;
        }
        slot.register('main', Billing);
        slot.register('main', Analytics);

        const {container} = render(
            <FormaProvider slot={slot}>
                <Slot name="main" text="账单内容" />
            </FormaProvider>,
        );

        const anchors = [...container.querySelectorAll<HTMLElement>('[data-forma-slot-anchor]')];
        expect(anchors).toHaveLength(2);
        expect(anchors.every(anchor => anchor.style.display === 'contents')).toBe(true);

        const layer = document.querySelector<HTMLElement>('[data-forma-slot-debug-layer]');
        expect(layer?.style.pointerEvents).toBe('none');
        expect(layer?.style.zIndex).toBe('2147483647');

        const frames = [...document.querySelectorAll<HTMLElement>('[data-forma-slot-debug]')];
        expect(frames).toHaveLength(2);
        expect(frames[0]?.getAttribute('data-forma-slot')).toBe('main');
        expect(frames[0]?.getAttribute('data-forma-component')).toBe('billing');
        expect(frames[0]?.style.outline).toContain('solid');
        expect(frames[1]?.getAttribute('data-forma-component')).toBe('Analytics');

        const firstChip = frames[0]?.querySelector<HTMLElement>('[data-forma-slot-label]')!;
        const secondChip = frames[1]?.querySelector<HTMLElement>('[data-forma-slot-label]')!;
        expect(firstChip.textContent).toBe('BIL');
        expect(firstChip.getAttribute('data-full-label')).toBe('billing · main');
        expect(secondChip.textContent).toBe('ANA');
        expect(secondChip.getAttribute('data-full-label')).toBe('Analytics · main');

        act(() => {
            window.dispatchEvent(new MouseEvent('pointermove', {clientX: 110, clientY: 25}));
        });
        expect(firstChip.textContent).toBe('billing · main');
        expect(firstChip.getAttribute('data-hovered')).toBe('true');
        expect(secondChip.textContent).toBe('ANA');

        act(() => {
            window.dispatchEvent(new MouseEvent('pointermove', {clientX: 10, clientY: 300}));
        });
        expect(firstChip.textContent).toBe('BIL');
        expect(firstChip.getAttribute('data-hovered')).toBeNull();
        expect(screen.getByRole('button', {name: '账单内容'})).toBeTruthy();
    });

    it('没有插件归属时角标回退到注册 ID', () => {
        (globalThis as DevGlobal).dev = true;
        mockBounds();
        slot.register('main', () => <span>正文</span>);

        renderSlot('main');

        const chip = document.querySelector<HTMLElement>('[data-forma-slot-label]');
        expect(chip?.textContent).toBe('S0');
        expect(chip?.getAttribute('data-full-label')).toBe('slot-0 · main');
    });

    it('dev 未开启时不添加测量锚点与调试浮层', () => {
        slot.register('main', () => <span>正文</span>);

        const {container} = renderSlot('main');

        expect(container.querySelector('[data-forma-slot-anchor]')).toBeNull();
        expect(document.querySelector('[data-forma-slot-debug-layer]')).toBeNull();
        expect(screen.getByText('正文')).toBeTruthy();
    });

    it('一项渲染失败时保留同一插槽中的其他项', () => {
        const error = new Error('插件渲染失败');
        vi.spyOn(console, 'error').mockImplementation(() => {});
        slot.register('main', () => { throw error; });
        slot.register('main', () => <span>正常内容</span>);

        renderSlot('main');
        expect(screen.getByText('ErrorBoundary')).toBeTruthy();
        expect(screen.getByText('正常内容')).toBeTruthy();
    });
});

describe('插件生命周期与 React 状态', () => {
    it('释放第一个 Fiber 只移除对应组件，第二个同类型组件保留状态', async () => {
        const first = install('main', Counter);
        await first;
        await install('main', Counter);
        renderSlot('main');
        fireEvent.click(screen.getAllByRole('button')[1]);

        await act(() => first.dispose());
        expect(screen.getByRole('button').textContent).toBe('1');
    });

    it('切换布局时保留 main 注册项，但重置 Counter 的局部状态', async () => {
        const counter = install('main', Counter);
        await counter;
        const registration = slot.getSnapshot('main')[0];
        const admin = install('root', () => <main><Slot name="main" /></main>);
        await admin;
        renderSlot();
        fireEvent.click(screen.getByRole('button'));
        expect(screen.getByRole('button').textContent).toBe('1');

        await act(() => admin.dispose());
        expect(screen.queryByRole('button')).toBeNull();
        expect(counter.isReady).toBe(true);
        expect(slot.getSnapshot('main')[0]).toBe(registration);

        await act(async () => {
            await install('root', () => <section><Slot name="main" /></section>);
        });
        expect(screen.getByRole('button').textContent).toBe('0');
        expect(slot.getSnapshot('main')[0]).toBe(registration);
    });
});
