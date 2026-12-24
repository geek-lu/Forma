/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、插件从 ctx 读取的 slot/store/business.locale、共享 UI 的 Card/PackageIcon/LocaleProvider/useLocale 与共享订单 Store
 * [OUTPUT]: 导出 home-status 插件协议，向 home-status 插槽注册由 LocaleProvider 包裹的订单状态分布卡片
 * [POS]: 订单领域，首页订单状态分布卡片插件，只读订单 Store 计算各状态数量与占比
 */

import {useCallback, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Card,
    CardContent,
    LocaleProvider,
    PackageIcon,
    cn,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type StoreLike = {
    get<T>(key: string): T | undefined;
    subscribe(listener: () => void): () => void;
};

type OrderLike = {
    status: string;
};

type StatusContext = Context & {
    store: StoreLike;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

const ORDERS_KEY = 'orders';
const EMPTY_ORDERS: OrderLike[] = [];
const STATUS_ROWS: {status: string; bar: string}[] = [
    {status: '待付款', bar: 'bg-rose-500'},
    {status: '待发货', bar: 'bg-amber-500'},
    {status: '已支付', bar: 'bg-sky-500'},
    {status: '已发货', bar: 'bg-violet-500'},
    {status: '已完成', bar: 'bg-emerald-500'},
];

const STATUS_LABELS: Record<string, [string, string]> = {
    '待付款': ['待付款', 'Awaiting payment'],
    '待发货': ['待发货', 'Awaiting shipment'],
    '已支付': ['已支付', 'Paid'],
    '已发货': ['已发货', 'Shipped'],
    '已完成': ['已完成', 'Completed'],
};

function statusLabel(status: string, t: (zh: string, en: string) => string) {
    const labels = STATUS_LABELS[status];
    return labels ? t(labels[0], labels[1]) : status;
}

function createStatusCard({store}: StatusContext) {
    return function StatusCard() {
        const {t} = useLocale();
        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getOrders = useCallback(() => store.get<OrderLike[]>(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
        const orders = useSyncExternalStore(subscribe, getOrders, getOrders);

        return (
            <Card className="h-full min-w-0 gap-0 rounded-xl border-zinc-200 py-0 shadow-xs">
                <CardContent className="flex h-full flex-col p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-medium text-zinc-500">{t('履约概览', 'Fulfilment overview')}</p>
                            <h2 className="mt-1 text-base font-semibold tracking-tight text-zinc-950">{t('订单状态分布', 'Order status distribution')}</h2>
                        </div>
                        <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                            <PackageIcon className="size-4" />
                        </span>
                    </div>

                    <div className="mt-4 grid gap-3.5">
                        {STATUS_ROWS.map(row => {
                            const count = orders.filter(order => order.status === row.status).length;
                            const percent = orders.length === 0 ? 0 : Math.round((count / orders.length) * 100);
                            return (
                                <div key={row.status} className="grid gap-2">
                                    <div className="flex items-center justify-between gap-3 text-xs">
                                        <span className="flex items-center gap-2 font-medium text-zinc-700">
                                            <span className={cn('size-2 rounded-full', row.bar)} />
                                            {statusLabel(row.status, t)}
                                        </span>
                                        <span className="font-medium text-zinc-500 tabular-nums">
                                            {count} {t('笔', 'orders')} · {percent}%
                                        </span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100">
                                        <div
                                            className={cn('h-full rounded-full transition-[width] duration-500', row.bar)}
                                            style={{width: percent + '%'}}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-zinc-200 pt-3 text-xs">
                        <span className="text-zinc-500">{t('订单总数', 'Total orders')}</span>
                        <span className="font-medium text-zinc-900 tabular-nums">{orders.length} {t('笔', 'orders')}</span>
                    </div>
                </CardContent>
            </Card>
        );
    };
}

export const name = 'home-status';
export const inject = ['slot', 'store', 'locale'];

export function apply(ctx: StatusContext) {
    const {locale} = (ctx as unknown as LocalizedContext).business;
    const StatusCard = createStatusCard(ctx);
    function StatusCardRoot() {
        return (
            <LocaleProvider service={locale}>
                <StatusCard />
            </LocaleProvider>
        );
    }
    ctx.slot.register('home-status', Object.assign(StatusCardRoot, {displayName: name}));
}
