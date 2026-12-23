/**
 * [INPUT]: 依赖 Cordis 注入的 slot、http、store 和清单配置 apiBaseUrl
 * [OUTPUT]: 发布 business.orderDetail 服务、注册 overlays 抽屉，导出订单类型与服务契约
 * [POS]: 订单详情插件入口，装配业务服务和视图
 */

import type {} from '@forma/slot';
import type {DetailContext, OrderDetailConfig} from './types';
import {createOrderDetail} from './service';
import {createOrderDetailDrawer} from './OrderDetailDrawer';

export type {
    Order, OrderItem, OrderDetailConfig, OrderDetailService,
} from './types';

export const name = 'order-detail';
export const inject = ['slot', 'http', 'store'];

export function apply(ctx: DetailContext, {apiBaseUrl = '/api'}: Partial<OrderDetailConfig> = {}) {
    if (!apiBaseUrl.trim()) throw new Error('order-detail.config.apiBaseUrl 不能为空');

    const orderDetail = createOrderDetail(ctx, apiBaseUrl);
    ctx.provide('orderDetail', orderDetail);

    const Drawer = createOrderDetailDrawer(orderDetail, ctx.store);
    ctx.slot.register('overlays', Object.assign(Drawer, {displayName: name}));
}
