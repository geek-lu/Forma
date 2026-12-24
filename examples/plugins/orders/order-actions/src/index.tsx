/**
 * [INPUT]: 依赖 Cordis 的 business.orderDetail/business.locale、slot 与共享 Button/LocaleProvider/useLocale，订单号由列表插槽传入
 * [OUTPUT]: 注册由 LocaleProvider 包裹的 order-actions 操作按钮，点击时调用 ctx.business.orderDetail.open(orderNumber)
 * [POS]: 订单领域的详情命令消费方，导航与数据由详情插件处理
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../../order-detail/src';
import {
    ArrowRightIcon,
    Button,
    LocaleProvider,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

export type OrderActionProps = {orderNumber: string};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

export const name = 'order-actions';
export const inject = ['orderDetail', 'slot', 'locale'];

export function apply(ctx: Context) {
    const {slot} = ctx;
    const orderDetail = ctx.business.orderDetail;
    const {locale} = (ctx as unknown as LocalizedContext).business;
    function DetailAction({orderNumber}: OrderActionProps) {
        const {t} = useLocale();
        return (
            <Button variant="outline" size="sm" onClick={() => orderDetail.open(orderNumber)}>
                <ArrowRightIcon />
                {t('详情', 'Details')}
            </Button>
        );
    }

    function DetailActionRoot(props: OrderActionProps) {
        return (
            <LocaleProvider service={locale}>
                <DetailAction {...props} />
            </LocaleProvider>
        );
    }

    DetailActionRoot.displayName = name;
    slot.register('order-actions', DetailActionRoot);
}
