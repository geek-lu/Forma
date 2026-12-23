/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展、宿主注入的 store/slot/business.orderDetail、共享 shadcn 组件与图标、order-detail 公开类型与 @forma/react Slot
 * [OUTPUT]: 通过 inject 获取 store、slot 与详情服务，订阅共享订单和当前详情状态，并渲染订单表
 * [POS]: 订单领域，订单列表插件入口，面向 business.orderDetail 接口并把详情操作委托给 order-actions 插槽
 */

import {useCallback, useEffect, useMemo, useState, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {Slot} from '@forma/react';
import {
    Badge,
    Button,
    Card,
    CloseIcon,
    DownloadIcon,
    Input,
    PackageIcon,
    SearchIcon,
    Tabs,
    TabsList,
    TabsTrigger,
    cn,
} from '@forma-example/ui';
import type {Order, OrderDetailService} from '../../order-detail/src';

type OrderStore = {
    get<T>(key: string): T | undefined;
    subscribe(listener: () => void): () => void;
};

type ListContext = Context & {
    store: OrderStore;
};

const emptyOrders: Order[] = [];

type StatusFilter = 'all' | '待付款' | '待发货' | '已支付' | '已发货' | '已完成';

const STATUS_OPTIONS: {value: StatusFilter; label: string}[] = [
    {value: 'all', label: '全部'},
    {value: '待付款', label: '待付款'},
    {value: '待发货', label: '待发货'},
    {value: '已支付', label: '已支付'},
    {value: '已发货', label: '已发货'},
    {value: '已完成', label: '已完成'},
];

function formatCurrency(value: number) {
    return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
    }).format(value);
}

function formatDate(value?: string) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(date);
}

function statusTone(status: string) {
    const tones: Record<string, string> = {
        '待付款': 'border-rose-200 bg-rose-50 text-rose-700',
        '待发货': 'border-amber-200 bg-amber-50 text-amber-700',
        '已支付': 'border-sky-200 bg-sky-50 text-sky-700',
        '已发货': 'border-violet-200 bg-violet-50 text-violet-700',
        '已完成': 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
    return tones[status] ?? 'border-slate-200 bg-slate-50 text-slate-600';
}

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

type SummaryProps = {
    label: string;
    value: number;
    tone: string;
};

function Summary({label, value, tone}: SummaryProps) {
    return (
        <Card className="flex-row items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-zinc-300 hover:shadow-sm">
            <div>
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-1 text-xl leading-none font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
            </div>
            <span aria-hidden className={cn('size-2 rounded-full', tone)} />
        </Card>
    );
}

function EmptyState({onReset}: {onReset: () => void}) {
    return (
        <div className="mx-auto grid max-w-xs justify-items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                <SearchIcon className="size-4" />
            </span>
            <p className="text-sm font-semibold text-foreground">没有匹配的订单</p>
            <p className="text-xs leading-relaxed text-muted-foreground">尝试更换关键词或状态筛选。</p>
            <Button variant="outline" size="sm" onClick={onReset}>清除筛选</Button>
        </div>
    );
}

function useIsMobile() {
    const [mobile, setMobile] = useState(() => (
        typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
    ));

    useEffect(() => {
        const query = window.matchMedia('(max-width: 767px)');
        const onChange = () => setMobile(query.matches);
        onChange();
        query.addEventListener('change', onChange);
        return () => query.removeEventListener('change', onChange);
    }, []);

    return mobile;
}

function createOrderListPanel({store}: ListContext, orderDetail: OrderDetailService) {
    return function OrderListPanel() {
        const subscribeOrders = useCallback(
            (listener: () => void) => store.subscribe(listener),
            [store],
        );
        const getOrders = useCallback(
            () => store.get<Order[]>('orders') ?? emptyOrders,
            [store],
        );
        const orders = useSyncExternalStore(subscribeOrders, getOrders);
        const opened = useSyncExternalStore(orderDetail.subscribe, orderDetail.getCurrent);
        const isMobile = useIsMobile();
        const [query, setQuery] = useState('');
        const [status, setStatus] = useState<StatusFilter>('all');

        const filtered = useMemo(() => {
            const keyword = query.trim().toLowerCase();
            return orders.filter(order => {
                if (status !== 'all' && order.status !== status) return false;
                if (!keyword) return true;
                return `${order.orderNumber} ${order.customer}`.toLowerCase().includes(keyword);
            });
        }, [orders, query, status]);

        const resetFilters = useCallback(() => {
            setQuery('');
            setStatus('all');
        }, []);

        const exportCsv = useCallback(() => {
            const header = ['订单号', '客户', '金额', '状态', '下单时间'];
            const rows = filtered.map(order => [
                order.orderNumber,
                order.customer,
                order.amount.toFixed(2),
                order.status,
                order.createdAt ?? '',
            ]);
            const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
            const csv = '\uFEFF' + [header, ...rows].map(row => row.map(escape).join(',')).join('\n');
            const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'forma-orders.csv';
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        }, [filtered]);

        const pending = orders.filter(order => order.status === '待发货').length;
        const paid = orders.filter(order => order.status === '已支付').length;
        const completed = orders.filter(order => order.status === '已完成').length;

        return (
            <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] font-medium tracking-wide text-muted-foreground">运营台 / 订单列表</p>
                    <Button size="sm" onClick={exportCsv}>
                        <DownloadIcon />
                        导出 CSV
                    </Button>
                </div>
                <section aria-label="订单列表" className="grid gap-3.5">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Summary label="全部订单" value={orders.length} tone="bg-slate-400" />
                    <Summary label="待发货" value={pending} tone="bg-amber-400" />
                    <Summary label="已支付" value={paid} tone="bg-sky-400" />
                    <Summary label="已完成" value={completed} tone="bg-emerald-400" />
                </div>

                <Card className="gap-0 overflow-hidden rounded-xl py-0 shadow-xs">
                    <div className="flex flex-col gap-3 border-b px-4 py-3 xl:flex-row xl:items-center xl:justify-between">
                        <div className="grid min-w-0 gap-2">
                            <h2 className="text-sm font-semibold tracking-tight text-foreground">全部订单</h2>
                            <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center">
                                <div className="relative w-full lg:w-64">
                                    <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={query}
                                        onChange={event => setQuery(event.target.value)}
                                        placeholder="搜索订单号或客户"
                                        aria-label="搜索订单"
                                        className="h-9 pr-9 pl-8"
                                    />
                                    {query && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label="清空搜索"
                                            onClick={() => setQuery('')}
                                            className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
                                        >
                                            <CloseIcon />
                                        </Button>
                                    )}
                                </div>
                                <div className="min-w-0 max-w-full overflow-x-auto">
                                    <Tabs
                                        value={status}
                                        onValueChange={value => setStatus(value as StatusFilter)}
                                    >
                                        <TabsList aria-label="按订单状态筛选">
                                            {STATUS_OPTIONS.map(option => (
                                                <TabsTrigger
                                                    key={option.value}
                                                    value={option.value}
                                                    className="px-2.5 text-xs"
                                                >
                                                    {option.label}
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>
                                </div>
                            </div>
                        </div>
                        <div className="shrink-0 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">{filtered.length}</span> / {orders.length} 笔订单
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                            <EmptyState onReset={resetFilters} />
                        </div>
                    ) : isMobile ? (
                        <ul aria-label="订单卡片列表" className="grid gap-2 p-3">
                            {filtered.map(order => {
                                const current = opened === order.orderNumber;
                                return (
                                    <li
                                        key={order.orderNumber}
                                        aria-label={`订单 ${order.orderNumber}`}
                                        aria-current={current ? 'true' : undefined}
                                        className={cn(
                                            'rounded-lg border bg-card p-3 transition-colors',
                                            current ? 'border-ring bg-muted/60' : 'hover:bg-muted/40',
                                        )}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                                                    <PackageIcon className="size-4" />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-foreground">{order.orderNumber}</p>
                                                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                        {order.customer} · {formatDate(order.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className={statusTone(order.status)}>
                                                {order.status}
                                            </Badge>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
                                            <div>
                                                <p className="text-xs text-muted-foreground">订单金额</p>
                                                <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">{formatCurrency(order.amount)}</p>
                                            </div>
                                            <Slot name="order-actions" orderNumber={order.orderNumber} />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px] border-collapse text-left">
                                <thead>
                                    <tr className="border-b bg-muted/50 text-xs text-muted-foreground">
                                        <th className="px-4 py-2.5 font-medium">订单号</th>
                                        <th className="px-3 py-2.5 font-medium">客户</th>
                                        <th className="px-3 py-2.5 font-medium">金额</th>
                                        <th className="px-3 py-2.5 font-medium">状态</th>
                                        <th className="px-3 py-2.5 font-medium">下单时间</th>
                                        <th className="px-4 py-2.5 text-right font-medium">操作</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {filtered.map(order => {
                                        const current = opened === order.orderNumber;
                                        return (
                                            <tr
                                                key={order.orderNumber}
                                                aria-label={`订单 ${order.orderNumber}`}
                                                aria-current={current ? 'true' : undefined}
                                                className={cn(
                                                    'transition-colors',
                                                    current ? 'bg-muted/70' : 'hover:bg-muted/40',
                                                )}
                                            >
                                                <td className="px-4 py-2.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                                                            <PackageIcon className="size-4" />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-foreground">{order.orderNumber}</p>
                                                            <p className="mt-0.5 text-xs text-muted-foreground">{order.payment ?? '在线支付'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold', avatarTone(order.customer))}>
                                                            {order.customer.slice(0, 1)}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-foreground">{order.customer}</p>
                                                            <p className="mt-0.5 max-w-[160px] truncate text-xs text-muted-foreground">{order.email ?? '—'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 text-sm font-semibold text-foreground tabular-nums">
                                                    {formatCurrency(order.amount)}
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <Badge variant="outline" className={statusTone(order.status)}>
                                                        {order.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-3 text-xs text-muted-foreground">{formatDate(order.createdAt)}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <span className="inline-flex justify-end">
                                                        <Slot name="order-actions" orderNumber={order.orderNumber} />
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs text-muted-foreground">
                        <span>显示 {filtered.length} 笔订单</span>
                        <span>演示订单 · 点击“详情”查看订单</span>
                    </div>
                </Card>
                </section>
            </div>
        );
    };
}

export const name = 'order-list';
export const inject = ['store', 'orderDetail', 'slot'];

export function apply(ctx: ListContext) {
    const Panel = createOrderListPanel(ctx, ctx.business.orderDetail);
    ctx.slot.register('page', Object.assign(Panel, {displayName: name}));
}
