/**
 * [INPUT]: 依赖 Cordis 的 business.orderDetail、slot 与共享 Button，订单号由列表插槽传入
 * [OUTPUT]: 注册 order-actions 操作按钮，点击时调用 ctx.business.orderDetail.open(orderNumber)
 * [POS]: 订单领域的详情命令消费方，导航与数据由详情插件处理
 */

import type {Context} from 'cordis';
import type {} from '@forma/slot';
import type {} from '../../order-detail/src';
import {ArrowRightIcon, Button} from '@forma-example/ui';

export type OrderActionProps = {orderNumber: string};

export const name = 'order-actions';
export const inject = ['orderDetail', 'slot'];

export function apply(ctx: Context) {
    const {slot} = ctx;
    const orderDetail = ctx.business.orderDetail;
    function DetailAction({orderNumber}: OrderActionProps) {
        return (
            <Button variant="outline" size="sm" onClick={() => orderDetail.open(orderNumber)}>
                <ArrowRightIcon />
                详情
            </Button>
        );
    }

    DetailAction.displayName = name;
    slot.register('order-actions', DetailAction);
}
