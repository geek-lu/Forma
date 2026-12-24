// @vitest-environment jsdom
/**
 * [INPUT]: 依赖 createForma、React Router 内存路由、真实 Loader/Fiber、订单领域的三个插件入口、React 适配器、共享 UI 与宿主初始化的订单 Store
 * [OUTPUT]: 验证详情浮层命令、路由独立性、乱序响应、Store、配置恢复、Cordis 激活和卸载
 * [POS]: 真实插件集成测试；http/store/router 由测试在 Root 上灌注，不作为业务插件实现
 */

import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {Fragment, createElement} from 'react';
import {createMemoryRouter} from 'react-router';
import {routerService} from '../src/services';
import {FormaProvider, Slot} from '@forma-mf/react';
import {createForma} from '@forma-mf/runtime';
import type {Forma} from '@forma-mf/runtime';
import {createHttp, type HttpResponse} from '@forma-mf/service';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import * as orderDetail from '../../plugins/orders/order-detail/src';
import * as orderList from '../../plugins/orders/order-list/src';
import * as orderActions from '../../plugins/orders/order-actions/src';
import type {Order} from '../../plugins/orders/order-detail/src';
import {createPlaygroundStore} from '../src/data/orders';
import {installDomMocks} from './dom-mocks';

type OrderId = 'order-detail' | 'order-actions' | 'order-list';

const entryPolicy = {
    baseUrl: 'http://localhost/',
    allowedOrigins: ['http://localhost'],
};

const pluginEntries: Record<string, unknown> = {
    '/plugins/order-detail/1.1.0/index.js': orderDetail,
    '/plugins/order-actions/1.1.0/index.js': orderActions,
    '/plugins/order-list/1.1.0/index.js': orderList,
};

function importModule(entry: string): Promise<unknown> {
    const {pathname} = new URL(entry);
    const plugin = pluginEntries[pathname];
    if (!plugin) return Promise.reject(new Error(`没有模拟入口：${pathname}`));
    return Promise.resolve(plugin);
}

function manifestFor(ids: OrderId[], revision: number) {
    return {
        revision,
        plugins: Object.fromEntries(ids.map(id => [id, {
            name: id,
            version: '1.1.0',
            entry: `/plugins/${id}/1.1.0/index.js`,
        }])),
    };
}

function manifestWithConfig(revision: number, apiBaseUrl: string) {
    return {
        revision,
        plugins: {
            'order-detail': {
                name: 'order-detail', version: '1.1.0',
                entry: '/plugins/order-detail/1.1.0/index.js',
                config: {apiBaseUrl},
            },
            'order-actions': {
                name: 'order-actions', version: '1.1.0',
                entry: '/plugins/order-actions/1.1.0/index.js', config: {},
            },
            'order-list': {
                name: 'order-list', version: '1.1.0',
                entry: '/plugins/order-list/1.1.0/index.js', config: {},
            },
        },
    };
}

function createRouter() {
    const memory = createMemoryRouter([{path: '/order'}], {initialEntries: ['/order']});
    const pushed: string[] = [];
    const replaced: string[] = [];
    memory.subscribe(({historyAction, location}) => {
        if (historyAction === 'PUSH') pushed.push(location.pathname);
        if (historyAction === 'REPLACE') replaced.push(location.pathname);
    });
    return {...routerService(memory), pushed, replaced, dispose: memory.dispose};
}

it('Router service 向插件暴露去除部署 basename 的应用内路径', async () => {
    const memory = createMemoryRouter([{path: '*'}], {
        basename: '/Forma',
        initialEntries: ['/Forma/order'],
    });
    const router = routerService(memory, '/Forma');

    expect(router.getPath()).toBe('/order');
    act(() => router.push('/customers'));
    await waitFor(() => expect(router.getPath()).toBe('/customers'));
    memory.dispose();
});

function createTestHttp() {
    const requests: string[] = [];
    const orders = new Map<string, Order>();
    const http = createHttp({
        transport: async request => {
            requests.push(request.url);
            const order = [...orders.values()].find(item => request.url.endsWith(`/orders/${item.orderNumber}`));
            if (!order) throw new Error(`未找到订单：${request.url}`);
            return {
                status: 200,
                statusText: 'OK',
                headers: new Headers({'content-type': 'application/json'}),
                data: order,
            } satisfies HttpResponse<Order>;
        },
    });
    return {http, requests, orders};
}

function delayNextOrder() {
    let resolve!: (order: Order) => void;
    const pending = new Promise<Order>(finish => { resolve = finish; });
    vi.spyOn(http.http, 'get').mockReturnValueOnce(pending);
    return (order: Order) => act(async () => { resolve(order); });
}

let forma: Forma;
let store: ReturnType<typeof createPlaygroundStore>;
let http: ReturnType<typeof createTestHttp>;
let router: ReturnType<typeof createRouter>;
installDomMocks();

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

const row = (orderNumber: string) => {
    const element = document.querySelector<HTMLElement>(`[aria-label="订单 ${orderNumber}"]`);
    if (!element) throw new Error(`找不到订单行：${orderNumber}`);
    return element;
};
const detailButton = (orderNumber: string) => {
    const button = [...row(orderNumber).querySelectorAll<HTMLButtonElement>('button')]
        .find(item => item.textContent?.includes('详情'));
    if (!button) throw new Error(`找不到订单 ${orderNumber} 的详情按钮`);
    return button;
};
const orderRows = () => screen.getAllByRole('row').filter(item => item.hasAttribute('aria-label'));

function renderOrders() {
    return render(createElement(
        FormaProvider,
        {slot: forma.slot},
        createElement(Fragment, null,
            createElement(Slot, {name: 'page'}),
            createElement(Slot, {name: 'overlays'}),
        ),
    ));
}

beforeEach(() => {
    store = createPlaygroundStore();
    http = createTestHttp();
    router = createRouter();
    forma = createForma({importModule, entryPolicy});
    forma.root.provide('http', http.http);
    forma.root.provide('store', store);
    forma.root.provide('router', router);
    forma.root.provide('business:locale', createLocaleStub());
});

afterEach(async () => {
    cleanup();
    await forma.dispose();
    router.dispose();
});

describe('订单业务插件的六类传参链路', () => {
    it('按清单装载三个真实插件，详情服务与插槽注册就绪', async () => {
        const result = await forma.applyManifest(manifestFor(
            ['order-detail', 'order-actions', 'order-list'],
            1,
        ));

        expect(result).toEqual({revision: 1, accepted: true, failures: []});
        expect([...forma.getActiveRecords().keys()].sort()).toEqual([
            'order-actions', 'order-detail', 'order-list',
        ]);
        expect(forma.root.business.orderDetail?.getCurrent()).toBeUndefined();
        expect(forma.slot.getSnapshot('page')).toHaveLength(1);
        expect(forma.slot.getSnapshot('overlays')).toHaveLength(1);
        expect(forma.slot.getSnapshot('order-actions')).toHaveLength(1);

        renderOrders();
        expect(screen.getByRole('heading', {name: '全部订单'})).toBeTruthy();
        expect(orderRows().map(item => item.getAttribute('aria-label'))).toEqual([
            '订单 A-001', '订单 A-002', '订单 A-003', '订单 A-004',
            '订单 A-005', '订单 A-006', '订单 A-007', '订单 A-008',
        ]);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('操作列只需要详情命令和插槽，打开与关闭浮层都不改 URL', async () => {
        expect(orderActions.inject).toEqual(['orderDetail', 'slot', 'locale']);
        await forma.applyManifest(manifestFor(['order-list', 'order-detail'], 1));
        renderOrders();
        const detail = forma.root.business.orderDetail!;

        expect(() => detail.open(' ')).toThrow('订单号不能为空');
        act(() => detail.open(' A-001 '));
        act(() => detail.open('A-001'));
        expect(router.pushed).toEqual([]);
        expect(detail.getCurrent()).toBe('A-001');
        expect(screen.getByRole('dialog').textContent).toContain('张三');
        expect(row('A-001').getAttribute('aria-current')).toBe('true');

        act(() => detail.close());
        act(() => detail.close());
        expect(router.replaced).toEqual([]);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(row('A-001').getAttribute('aria-current')).toBeNull();
    });

    it('切换后再次打开同一订单，第一次请求的迟到响应不能写回 Store', async () => {
        await forma.applyManifest(manifestFor(['order-detail'], 1));
        const detail = forma.root.business.orderDetail!;
        const order = {orderNumber: 'A-900', customer: '新客户', amount: 99, status: '待发货'};
        const finishFirst = delayNextOrder();
        http.orders.set(order.orderNumber, order);

        detail.open('A-900');
        detail.open('A-001');
        detail.open('A-900');
        await waitFor(() => expect(detail.getCurrent()).toBe('A-900'));
        await finishFirst({...order, customer: '旧客户'});

        expect(store.get<Order[]>('orders')?.filter(item => item.orderNumber === 'A-900')).toEqual([order]);
    });

    it('请求失败后回到列表，同一订单可以重试，卸载后旧命令和迟到响应失效', async () => {
        await forma.applyManifest(manifestFor(['order-detail'], 1));
        const detail = forma.root.business.orderDetail!;
        detail.open('A-900');
        await waitFor(() => expect(router.getPath()).toBe('/order'));
        expect(detail.getCurrent()).toBeUndefined();

        const finish = delayNextOrder();
        detail.open('A-900');
        expect(detail.getCurrent()).toBe('A-900');
        await forma.applyManifest(manifestFor([], 2));
        detail.close();
        detail.open('A-001');
        await finish({orderNumber: 'A-900', customer: '旧客户', amount: 99, status: '待发货'});

        expect(router.getPath()).toBe('/order');
        expect(store.get<Order[]>('orders')).toHaveLength(8);
    });

    it('操作列调用详情服务并高亮当前行', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-actions', 'order-list'], 1));
        renderOrders();

        fireEvent.click(detailButton('A-001'));
        expect(screen.getByRole('dialog', {name: '订单详情'}).textContent).toContain('A-001');
        expect(screen.getByRole('dialog').textContent).toContain('张三');
        expect(router.pushed).toEqual([]);
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-001');
        expect(row('A-001').getAttribute('aria-current')).toBe('true');

        fireEvent.click(detailButton('A-002'));
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        expect(screen.getByRole('dialog').textContent).toContain('A-002');
        expect(screen.getByRole('dialog').textContent).toContain('李四');
        expect(router.pushed).toEqual([]);
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-002');
        expect(row('A-001').getAttribute('aria-current')).toBeNull();
        expect(row('A-002').getAttribute('aria-current')).toBe('true');

        fireEvent.click(detailButton('A-002'));
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-002');

        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', {name: '关闭'}));
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(forma.root.business.orderDetail?.getCurrent()).toBeUndefined();
        expect(router.replaced).toEqual([]);
        expect(row('A-002').getAttribute('aria-current')).toBeNull();
    });

    it('详情浮层不响应 URL 变化，关闭浮层也不改变路由', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-list'], 1));
        renderOrders();

        act(() => forma.root.business.orderDetail!.open('A-003'));
        expect(screen.getByRole('dialog', {name: '订单详情'}).textContent).toContain('王五');
        expect(router.getPath()).toBe('/order');

        act(() => router.push('/order/A-004'));
        expect(screen.getByRole('dialog').textContent).toContain('王五');
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-003');

        act(() => forma.root.business.orderDetail!.close());
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(router.getPath()).toBe('/order/A-004');
    });

    it('列表和详情订阅同一份顶层 Store 快照', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-actions', 'order-list'], 1));
        renderOrders();
        fireEvent.click(detailButton('A-001'));

        act(() => {
            const orders = store.get<Order[]>('orders') ?? [];
            store.set('orders', orders.map(order => order.orderNumber === 'A-001'
                ? {...order, customer: '张三（已改）', status: '已发货'}
                : order));
        });

        expect(screen.getByRole('dialog').textContent).toContain('张三（已改）');
        expect(screen.getByRole('dialog').textContent).toContain('已发货');
        expect(row('A-001').textContent).toContain('张三（已改）');
        expect(row('A-001').textContent).toContain('已发货');
    });

    it('Store 缺少订单时用注入的 http 拉取，并按清单配置的 apiBaseUrl 写回共享 Store', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-actions', 'order-list'], 1));
        renderOrders();
        http.orders.set('A-900', {orderNumber: 'A-900', customer: '新客户', amount: 99, status: '待发货'});
        const service = forma.root.business.orderDetail;
        expect(service).toBeTruthy();

        await act(async () => {
            service!.open('A-900');
            await new Promise(resolve => setTimeout(resolve, 0));
        });

        expect(http.requests).toEqual(['/api/orders/A-900']);
        expect(store.get<Order[]>('orders')?.map(order => order.orderNumber))
            .toEqual(['A-001', 'A-002', 'A-003', 'A-004', 'A-005', 'A-006', 'A-007', 'A-008', 'A-900']);
        expect(screen.getByRole('dialog').textContent).toContain('新客户');
        expect(detailButton('A-900')).toBeTruthy();
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-900');
    });

    it('列表卸载后详情仍能读取顶层 Store 中的订单', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-actions', 'order-list'], 1));
        renderOrders();
        fireEvent.click(detailButton('A-001'));

        let result: Awaited<ReturnType<Forma['applyManifest']>> | undefined;
        await act(async () => {
            result = await forma.applyManifest(manifestFor(['order-detail', 'order-actions'], 2));
        });

        expect(result?.failures).toEqual([]);
        expect(forma.getActiveRecords().has('order-list')).toBe(false);
        expect(screen.queryByRole('heading', {name: '全部订单'})).toBeNull();
        expect(screen.getByRole('dialog').textContent).toContain('A-001');
        expect(screen.getByRole('dialog').textContent).toContain('张三');
        expect(store.get<Order[]>('orders')).toHaveLength(8);
    });

    it('卸载详情插件会清理命令服务、抽屉并暂停依赖方，共享 Store 数据保留', async () => {
        await forma.applyManifest(manifestFor(['order-detail', 'order-actions', 'order-list'], 1));
        renderOrders();
        fireEvent.click(detailButton('A-001'));
        expect(store.listenerCount()).toBe(2);

        let result: Awaited<ReturnType<Forma['applyManifest']>> | undefined;
        await act(async () => {
            result = await forma.applyManifest(manifestFor(['order-actions', 'order-list'], 2));
        });

        expect(result?.failures).toEqual([]);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(forma.getActiveRecords().has('order-detail')).toBe(false);
        expect(forma.root.business.orderDetail).toBeUndefined();
        expect(forma.getActiveRecords().has('order-list')).toBe(true);
        expect(forma.getActiveRecords().get('order-list')?.fiber.isReady).toBe(false);
        await waitFor(() => expect(store.listenerCount()).toBe(0));
        expect(store.get<Order[]>('orders')).toHaveLength(8);
        expect(screen.queryByRole('heading', {name: '全部订单'})).toBeNull();

        await act(async () => {
            result = await forma.applyManifest(manifestFor(['order-actions'], 3));
        });
        expect(result?.failures).toEqual([]);
        await waitFor(() => expect(store.listenerCount()).toBe(0));
        expect(store.get<Order[]>('orders')).toHaveLength(8);
    });

    it('配置变化替换详情 Fiber，候选激活失败时用旧配置恢复', async () => {
        const first = await forma.applyManifest(manifestWithConfig(1, '/api'));
        expect(first.failures).toEqual([]);
        const oldFiber = forma.getActiveRecords().get('order-detail')?.fiber;

        const changed = await forma.applyManifest(manifestWithConfig(2, '/v2'));
        expect(changed.failures).toEqual([]);
        expect(forma.getActiveRecords().get('order-detail')?.fiber).not.toBe(oldFiber);

        const failed = await forma.applyManifest(manifestWithConfig(3, ''));
        expect(failed.failures.map(item => item.phase)).toEqual(['activate']);
        expect(forma.getFailures().map(item => item.phase)).toEqual(['activate']);

        http.orders.set('A-901', {orderNumber: 'A-901', customer: '恢复客户', amount: 1, status: '待发货'});
        await act(async () => {
            forma.root.business.orderDetail?.open('A-901');
            await new Promise(resolve => setTimeout(resolve, 0));
        });
        expect(http.requests).toEqual(['/v2/orders/A-901']);
    });

    it('操作列先注册，详情服务移除后暂停，重新提供时复用同一 Fiber', async () => {
        const ids: OrderId[] = ['order-actions', 'order-list', 'order-detail'];
        const result = await forma.applyManifest(manifestFor(ids, 1));
        expect(result.failures).toEqual([]);
        const actions = forma.getActiveRecords().get('order-actions')!.fiber;
        expect(actions.isReady).toBe(true);
        expect(forma.slot.getSnapshot('order-actions')).toHaveLength(1);

        const paused = await forma.applyManifest(manifestFor(['order-actions', 'order-list'], 2));
        expect(paused.failures).toEqual([]);
        expect(actions.isReady).toBe(false);
        expect(forma.slot.getSnapshot('order-actions')).toHaveLength(0);

        const resumed = await forma.applyManifest(manifestFor(ids, 3));
        expect(resumed.failures).toEqual([]);
        expect(forma.getActiveRecords().get('order-actions')?.fiber).toBe(actions);
        expect(actions.isReady).toBe(true);
        expect(forma.slot.getSnapshot('order-actions')).toHaveLength(1);
        renderOrders();
        fireEvent.click(detailButton('A-001'));
        expect(screen.getByRole('dialog').textContent).toContain('张三');
        expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-001');
    });

    it('清单装载后仍缺少顶层能力，报告依赖并清理未激活的候选', async () => {
        await forma.dispose();
        forma = createForma({importModule, entryPolicy});
        const missing = await forma.applyManifest(manifestFor(['order-detail'], 1));
        expect(missing.failures).toHaveLength(1);
        expect(missing.failures[0]).toMatchObject({logicalId: 'order-detail', phase: 'dependency'});
        expect(missing.failures[0]?.error.message).toContain('http');
        expect(forma.getActiveRecords().size).toBe(0);
    });
});
