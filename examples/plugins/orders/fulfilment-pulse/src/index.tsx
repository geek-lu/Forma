/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、插件从 ctx 读取的 slot/router/store/business.locale、共享 UI 的 Button/PackageIcon/LocaleProvider/useLocale 与共享订单快照
 * [OUTPUT]: 导出 fulfilment-pulse 插件协议，向 sidebar-insights 注册由 LocaleProvider 包裹的实时履约进度摘要
 * [POS]: 订单领域，侧边栏业务摘要插件，只读订单 Store 并展示履约进度、待发货与待付款数量
 */

import {useCallback, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    LocaleProvider,
    PackageIcon,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type StoreLike = {
    get<T>(key: string): T | undefined;
    subscribe(listener: () => void): () => void;
};

type PulseContext = Context & {
    router: RouterLike;
    store: StoreLike;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type OrderLike = {
    orderNumber: string;
    status: string;
};

const ORDERS_KEY = 'orders';
const EMPTY_ORDERS: OrderLike[] = [];

export const name = 'fulfilment-pulse';
export const inject = ['slot', 'router', 'store', 'locale'];

function createFulfilmentPulse({router, store}: PulseContext) {
    return function FulfilmentPulse() {
        const {t} = useLocale();
        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getOrders = useCallback(() => store.get<OrderLike[]>(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
        const orders = useSyncExternalStore(subscribe, getOrders, getOrders);

        const count = (status: string) => orders.filter(order => order.status === status).length;
        const total = orders.length;
        const completed = count('已完成');
        const pending = count('待发货');
        const unpaid = count('待付款');
        const shipped = count('已发货');
        const progress = total === 0 ? 0 : Math.round(((completed + shipped) / total) * 100);

        return (
            <section aria-label={t('履约摘要', 'Fulfilment summary')} className="px-2.5 pb-2">
                <div className="rounded-lg border border-sidebar-border bg-background p-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground">
                            <PackageIcon className="size-3.5" />
                            {t('履约进度', 'Fulfilment progress')}
                        </h2>
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="h-auto gap-0 p-0 text-[11px] font-medium"
                            onClick={() => router.push('/order')}
                        >
                            {t('查看订单', 'View orders')}
                        </Button>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="text-xl leading-none font-semibold tracking-tight text-foreground tabular-nums">{progress}%</span>
                        <span className="text-[11px] text-muted-foreground tabular-nums">{t('已完成', 'Completed')} {completed}/{total}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-[width] duration-300"
                            style={{width: progress + '%'}}
                        />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                        <span className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-500" />
                            {t('待发货', 'Awaiting shipment')}
                            <b className="font-semibold text-foreground tabular-nums">{pending}</b>
                        </span>
                        <span className="inline-flex min-w-0 items-center gap-1 whitespace-nowrap">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-rose-500" />
                            {t('待付款', 'Awaiting payment')}
                            <b className="font-semibold text-foreground tabular-nums">{unpaid}</b>
                        </span>
                    </div>
                </div>
            </section>
        );
    };
}

export function apply(ctx: PulseContext) {
    const {locale} = (ctx as unknown as LocalizedContext).business;
    const FulfilmentPulse = createFulfilmentPulse(ctx);
    function FulfilmentPulseRoot() {
        return (
            <LocaleProvider service={locale}>
                <FulfilmentPulse />
            </LocaleProvider>
        );
    }
    ctx.slot.register('sidebar-insights', Object.assign(FulfilmentPulseRoot, {displayName: name}));
}
