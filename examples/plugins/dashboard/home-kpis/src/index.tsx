/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展、插件从 ctx 读取的 slot/store、共享 UI 的 Card/Badge/图标与共享订单 Store
 * [OUTPUT]: 导出 home-kpis 插件协议，向 home-kpis 插槽注册四张 KPI 指标卡
 * [POS]: 数据看板领域，首页关键指标卡片插件，只读订单 Store 计算成交额、订单数、待发货与履约完成率
 */

import {useCallback, useSyncExternalStore} from 'react';
import type {ReactNode} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {
    Badge,
    Card,
    CardContent,
    OrdersIcon,
    TrendUpIcon,
    TruckIcon,
    UsersIcon,
    WalletIcon,
    type IconProps,
} from '@forma-example/ui';

type StoreLike = {
    get<T>(key: string): T | undefined;
    subscribe(listener: () => void): () => void;
};

type OrderLike = {
    amount: number;
    status: string;
};

type KpisContext = Context & {
    store: StoreLike;
};

const ORDERS_KEY = 'orders';
const EMPTY_ORDERS: OrderLike[] = [];

function formatCurrency(value: number) {
    return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
    }).format(value);
}

type MetricCardProps = {
    label: string;
    value: string;
    hint: string;
    delta?: string;
    icon: (props: IconProps) => ReactNode;
    iconClass: string;
};

function MetricCard({label, value, hint, delta, icon: Icon, iconClass}: MetricCardProps) {
    return (
        <Card className="min-w-0 gap-0 rounded-xl border-zinc-200 py-0 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-zinc-300 hover:shadow-sm">
            <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-500">{label}</p>
                        <p className="mt-2 text-2xl leading-none font-semibold tracking-tight text-zinc-950 tabular-nums">
                            {value}
                        </p>
                    </div>
                    <span className={'grid size-9 shrink-0 place-items-center rounded-lg ' + iconClass}>
                        <Icon className="size-4" />
                    </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    {delta && (
                        <Badge variant="outline" className="gap-1 rounded-full border-emerald-200 bg-emerald-50 px-2 text-emerald-700">
                            <TrendUpIcon />
                            {delta}
                        </Badge>
                    )}
                    <span>{hint}</span>
                </div>
            </CardContent>
        </Card>
    );
}

function createKpiCards({store}: KpisContext) {
    return function KpiCards() {
        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getOrders = useCallback(() => store.get<OrderLike[]>(ORDERS_KEY) ?? EMPTY_ORDERS, [store]);
        const orders = useSyncExternalStore(subscribe, getOrders, getOrders);

        const count = (status: string) => orders.filter(order => order.status === status).length;
        const revenue = orders.reduce((total, order) => total + order.amount, 0);
        const pending = count('待发货');
        const completed = count('已完成');
        const completion = orders.length === 0 ? 0 : Math.round((completed / orders.length) * 100);

        return (
            <>
                <MetricCard
                    label="订单成交额"
                    value={formatCurrency(revenue)}
                    hint="全部订单合计"
                    delta="+12.8%"
                    icon={WalletIcon}
                    iconClass="bg-blue-50 text-blue-600"
                />
                <MetricCard
                    label="订单总数"
                    value={String(orders.length).padStart(2, '0')}
                    hint="实时订单快照"
                    delta="+2 笔"
                    icon={OrdersIcon}
                    iconClass="bg-sky-50 text-sky-600"
                />
                <MetricCard
                    label="待发货"
                    value={String(pending).padStart(2, '0')}
                    hint="需要尽快处理"
                    icon={TruckIcon}
                    iconClass="bg-amber-50 text-amber-600"
                />
                <MetricCard
                    label="履约完成率"
                    value={completion + '%'}
                    hint={'已完成 ' + completed + ' 笔'}
                    delta="+6.4%"
                    icon={UsersIcon}
                    iconClass="bg-emerald-50 text-emerald-600"
                />
            </>
        );
    };
}

export const name = 'home-kpis';
export const inject = ['slot', 'store'];

export function apply(ctx: KpisContext) {
    ctx.slot.register('home-kpis', Object.assign(createKpiCards(ctx), {displayName: name}));
}
