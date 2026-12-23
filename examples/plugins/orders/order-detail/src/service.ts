/**
 * [INPUT]: 依赖宿主注入的 store、http 与清单 apiBaseUrl
 * [OUTPUT]: 创建本地详情浮层服务，管理当前订单、加载状态和订阅
 * [POS]: 订单详情业务命令实现，不读写 URL，随当前 Fiber 清理
 */

import type {DetailContext, Order, OrderDetailService} from './types';

type Selection = {orderNumber: string};

export function createOrderDetail(ctx: DetailContext, apiBaseUrl: string): OrderDetailService {
    const {store, http} = ctx;
    const listeners = new Set<() => void>();
    let current: Selection | undefined;
    let active = true;

    const notify = () => listeners.forEach(listener => listener());
    const orders = () => store.get<Order[]>('orders') ?? [];
    const findOrder = (id: string) => orders().find(order => order.orderNumber === id);

    function open(orderNumber: string) {
        const id = typeof orderNumber === 'string' ? orderNumber.trim() : '';
        if (!id) throw new Error('订单号不能为空');
        if (!active || id === current?.orderNumber) return;

        current = {orderNumber: id};
        notify();
        void loadOrder(current);
    }

    function close() {
        if (!current) return;
        current = undefined;
        notify();
    }

    async function loadOrder(selection: Selection) {
        const {orderNumber} = selection;
        const cached = findOrder(orderNumber);
        const order = cached ?? await http.get<Order>(
            `${apiBaseUrl}/orders/${encodeURIComponent(orderNumber)}`,
        ).catch(() => undefined);

        if (!active || current !== selection) return;
        if (order?.orderNumber !== orderNumber) return close();
        if (!cached) store.set('orders', [...orders(), order]);
    }

    ctx.effect(() => () => {
        active = false;
        current = undefined;
        listeners.clear();
    });

    return {
        open,
        close,
        getCurrent: () => current?.orderNumber,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}
