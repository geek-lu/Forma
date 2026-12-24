/**
 * [INPUT]: 依赖 Cordis 注入的 slot、http、store、business.locale、清单配置 apiBaseUrl 与共享 LocaleProvider
 * [OUTPUT]: 发布 business.orderDetail 服务、注册由 LocaleProvider 包裹的 overlays 抽屉，导出订单类型与服务契约
 * [POS]: 订单详情插件入口，装配业务服务和视图
 */

import type {} from '@forma-mf/slot';
import {LocaleProvider, type LocaleService} from '@forma-example/ui';
import type {DetailContext, OrderDetailConfig} from './types';
import {createOrderDetail} from './service';
import {createOrderDetailDrawer} from './OrderDetailDrawer';

export type {
    Order, OrderItem, OrderDetailConfig, OrderDetailService,
} from './types';

export const name = 'order-detail';
export const inject = ['slot', 'http', 'store', 'locale'];

type LocalizedContext = DetailContext & {
    business: {locale: LocaleService};
};

export function apply(ctx: DetailContext, {apiBaseUrl = '/api'}: Partial<OrderDetailConfig> = {}) {
    if (!apiBaseUrl.trim()) throw new Error('order-detail.config.apiBaseUrl 不能为空');

    const orderDetail = createOrderDetail(ctx, apiBaseUrl);
    ctx.provide('orderDetail', orderDetail);

    const {locale} = (ctx as unknown as LocalizedContext).business;
    const Drawer = createOrderDetailDrawer(orderDetail, ctx.store);
    function OrderDetailRoot() {
        return (
            <LocaleProvider service={locale}>
                <Drawer />
            </LocaleProvider>
        );
    }
    ctx.slot.register('overlays', Object.assign(OrderDetailRoot, {displayName: name}));
}
