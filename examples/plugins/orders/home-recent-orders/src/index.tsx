/**
 * [INPUT]: 依赖 Cordis 注入的 slot/router/store/orderDetail/business.locale、共享 UI 与 LocaleProvider/useLocale 及订单类型契约
 * [OUTPUT]: 导出 home-recent-orders 插件协议，向 home-recent-orders 插槽注册由 LocaleProvider 包裹的最近订单卡片并调用 business.orderDetail
 * [POS]: 订单领域，首页最近订单卡片插件，订阅订单 Store，通过 orderDetail 打开详情
 */

import {useCallback, useMemo, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../../order-detail/src';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    Badge,
    Button,
    Card,
    LocaleProvider,
    cn,
    useLocale,
    type Locale,
    type LocaleService,
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type StoreLike = {
    get<T>(key: string): T | undefined;
    subscribe(listener: () => void): () => void;
};

type OrderLike = {
    orderNumber: string;
    customer: string;
    amount: number;
    status: string;
    createdAt?: string;
};

type RecentContext = Context & {
    router: RouterLike;
    store: StoreLike;
    orderDetail: Context['business']['orderDetail'];
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

const ORDERS_KEY = 'orders';
const EMPTY_ORDERS: OrderLike[] = [];

const AVATAR_TONES = [
    'bg-blue-50 text-blue-700',
    'bg-emerald-50 text-emerald-700',
    'bg-amber-50 text-amber-700',
    'bg-violet-50 text-violet-700',
    'bg-rose-50 text-rose-700',
    'bg-sky-50 text-sky-700',
];

function avatarTone(name: string) {
    let hash = 0;
    for (let index = 0; index < name.length; index++) hash = (hash * 31 + name.charCodeAt(index)) | 0;
    return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]!;
}

const statusTones: Record<string, string> = {
    '待付款': 'border-rose-200 bg-rose-50 text-rose-700',
    '待发货': 'border-amber-200 bg-amber-50 text-amber-700',
    '已支付': 'border-sky-200 bg-sky-50 text-sky-700',
    '已发货': 'border-violet-200 bg-violet-50 text-violet-700',
    '已完成': 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

function statusTone(status: string) {
    return statusTones[status] ?? 'border-zinc-200 bg-zinc-50 text-zinc-600';
}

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

function formatCurrency(value: number, locale: Locale) {
    return new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
    }).format(value);
}

function formatDate(value: string | undefined, locale: Locale) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(date);
}

function createRecentOrders(ctx: RecentContext) {
    const {router, store} = ctx;
    const orderDetail = ctx.business.orderDetail;
    return function RecentOrders() {
        const {locale, t} = useLocale();
        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getOrders = useCallback(() => store.get<OrderLike[]>(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
        const orders = useSyncExternalStore(subscribe, getOrders, getOrders);
        const recent = useMemo(() => orders.slice(0, 5), [orders]);

        return (
            <Card className="gap-0 overflow-hidden rounded-xl border-zinc-200 py-0 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-5">
                    <div>
                        <p className="text-xs font-medium text-zinc-500">{t('订单动态', 'Order activity')}</p>
                        <h2 className="mt-1 text-base font-semibold tracking-tight text-zinc-950">{t('最近订单', 'Recent orders')}</h2>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push('/order')}>
                        {t('全部订单', 'All orders')}
                        <ArrowRightIcon />
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs text-zinc-500">
                                <th className="px-4 py-3 font-medium sm:px-5">{t('订单号', 'Order number')}</th>
                                <th className="px-3 py-3 font-medium">{t('客户', 'Customer')}</th>
                                <th className="px-3 py-3 font-medium">{t('金额', 'Amount')}</th>
                                <th className="hidden px-3 py-3 font-medium sm:table-cell">{t('状态', 'Status')}</th>
                                <th className="hidden px-3 py-3 font-medium md:table-cell">{t('下单时间', 'Order time')}</th>
                                <th className="hidden px-4 py-3 text-right font-medium sm:table-cell sm:px-5">{t('操作', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {recent.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-zinc-500">
                                        {t('暂无订单数据，订单列表插件加载后会出现在这里。', 'No order data yet. Orders will appear here once the order list plugin loads.')}
                                    </td>
                                </tr>
                            ) : recent.map(order => (
                                <tr key={order.orderNumber} className="transition-colors hover:bg-zinc-50/80">
                                    <td className="px-4 py-3 sm:px-5">
                                        <button
                                            type="button"
                                            onClick={() => orderDetail.open(order.orderNumber)}
                                            className="rounded-sm text-sm font-medium text-zinc-900 underline-offset-4 transition-colors hover:text-blue-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                                        >
                                            {order.orderNumber}
                                            <ArrowUpRightIcon className="ml-1 inline size-3 text-zinc-400 sm:hidden" />
                                        </button>
                                    </td>
                                    <td className="px-3 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold', avatarTone(order.customer))}>
                                                {order.customer.slice(0, 1)}
                                            </span>
                                            <span className="text-sm font-medium text-zinc-800">{order.customer}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3 text-sm font-medium text-zinc-900 tabular-nums">
                                        {formatCurrency(order.amount, locale)}
                                    </td>
                                    <td className="hidden px-3 py-3 sm:table-cell">
                                        <Badge variant="outline" className={cn('rounded-full px-2', statusTone(order.status))}>
                                            {statusLabel(order.status, t)}
                                        </Badge>
                                    </td>
                                    <td className="hidden px-3 py-3 text-xs text-zinc-500 md:table-cell">
                                        {formatDate(order.createdAt, locale)}
                                    </td>
                                    <td className="hidden px-4 py-3 text-right sm:table-cell sm:px-5">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                                            aria-label={t('查看订单', 'View order') + ' ' + order.orderNumber}
                                            onClick={() => orderDetail.open(order.orderNumber)}
                                        >
                                            <ArrowRightIcon />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        );
    };
}

export const name = 'home-recent-orders';
export const inject = ['slot', 'router', 'store', 'orderDetail', 'locale'];

export function apply(ctx: RecentContext) {
    const {locale} = (ctx as unknown as LocalizedContext).business;
    const RecentOrders = createRecentOrders(ctx);
    function RecentOrdersRoot() {
        return (
            <LocaleProvider service={locale}>
                <RecentOrders />
            </LocaleProvider>
        );
    }
    ctx.slot.register('home-recent-orders', Object.assign(RecentOrdersRoot, {displayName: name}));
}
