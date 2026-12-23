/**
 * [INPUT]: 依赖 React 快照订阅、orderDetail 服务、订单 Store 与共享 Sheet 组件
 * [OUTPUT]: 创建订单抽屉，展示加载态、客户、商品和配送信息，关闭时调用 orderDetail.close
 * [POS]: 订单详情的展示层，由插件入口注册到 overlays 插槽
 */

import {useSyncExternalStore} from 'react';
import type {DetailContext, Order, OrderDetailService, OrderItem} from './types';
import {
    Badge,
    Button,
    Card,
    CardIcon,
    ClockIcon,
    CloseIcon,
    MailIcon,
    MapPinIcon,
    PackageIcon,
    PhoneIcon,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    Skeleton,
    TruckIcon,
} from '@forma-example/ui';

export function createOrderDetailDrawer(orderDetail: OrderDetailService, store: DetailContext['store']) {
    const subscribe = store.subscribe.bind(store);
    const getOrders = () => store.get<Order[]>('orders');

    return function OrderDetailDrawer() {
        const current = useSyncExternalStore(orderDetail.subscribe, orderDetail.getCurrent);
        const orders = useSyncExternalStore(subscribe, getOrders);
        const order = orders?.find(item => item.orderNumber === current);

        return (
            <Sheet open={Boolean(current)} onOpenChange={open => { if (!open) orderDetail.close(); }}>
                <SheetContent side="right" showCloseButton={false} className="w-full gap-0 p-0 sm:max-w-md">
                    <DetailHeader order={order} close={orderDetail.close} />
                    <div className="flex-1 overflow-y-auto bg-slate-50 px-5 py-4">
                        {order ? <OrderSummary order={order} /> : <Loading orderNumber={current} />}
                    </div>
                </SheetContent>
            </Sheet>
        );
    };
}

function OrderSummary({order}: {order: Order}) {
    return (
        <div className="grid gap-3">
            <CustomerCard order={order} />
            <ItemsCard order={order} />
            <DeliveryCard order={order} />
        </div>
    );
}

function DetailHeader({order, close}: {order?: Order; close(): void}) {
    return (
        <SheetHeader className="flex-row items-start justify-between gap-3 border-b bg-background px-5 py-4">
            <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">订单信息</p>
                <SheetTitle className="mt-1 text-lg font-semibold tracking-tight">订单详情</SheetTitle>
                <SheetDescription className="sr-only">
                    查看订单的客户信息、商品清单、配送与支付详情。
                </SheetDescription>
                {order && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">{order.orderNumber}</span>
                        <Badge variant="outline" className={statusTone(order.status)}>
                            {order.status}
                        </Badge>
                    </div>
                )}
            </div>
            <Button variant="outline" size="sm" onClick={close} aria-label="关闭">
                <CloseIcon />
                关闭
            </Button>
        </SheetHeader>
    );
}

function Loading({orderNumber}: {orderNumber?: string}) {
    return (
        <div className="grid gap-3" role="status" aria-live="polite">
            <p className="text-xs text-muted-foreground">正在加载订单 {orderNumber}…</p>
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
        </div>
    );
}

function CustomerCard({order}: {order: Order}) {
    return (
        <Card className="gap-0 rounded-xl p-4 shadow-xs">
            <p className="text-xs font-medium text-muted-foreground">客户信息</p>
            <div className="mt-3 flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {order.customer.slice(0, 1)}
                </span>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{order.customer}</p>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {order.email && (
                            <span className="inline-flex items-center gap-1">
                                <MailIcon className="size-3.5" />
                                {order.email}
                            </span>
                        )}
                        {order.phone && (
                            <span className="inline-flex items-center gap-1">
                                <PhoneIcon className="size-3.5" />
                                {order.phone}
                            </span>
                        )}
                        {!order.email && !order.phone && <span>暂无联系方式</span>}
                    </div>
                </div>
            </div>
        </Card>
    );
}

function ItemsCard({order}: {order: Order}) {
    const items = order.items ?? [
        {name: '订单商品', sku: order.orderNumber, quantity: 1, price: order.amount},
    ];
    return (
        <Card className="gap-0 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-muted-foreground">商品清单</p>
                <span className="text-xs text-muted-foreground">{items.length} 件商品</span>
            </div>
            <div className="mt-3 grid gap-3">
                {items.map(item => <ItemRow key={`${item.sku}-${item.name}`} item={item} />)}
            </div>
            <div className="mt-4 grid gap-1.5 border-t pt-3 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                    <span>商品合计</span>
                    <span className="tabular-nums">{formatCurrency(order.amount)}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                    <span>运费</span>
                    <span>免运费</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm font-semibold text-foreground">
                    <span>实付金额</span>
                    <span className="tabular-nums">{formatCurrency(order.amount)}</span>
                </div>
            </div>
        </Card>
    );
}

function ItemRow({item}: {item: OrderItem}) {
    return (
        <div className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                <PackageIcon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.sku} · ×{item.quantity}</p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                {formatCurrency(item.price * item.quantity)}
            </span>
        </div>
    );
}

function DeliveryCard({order}: {order: Order}) {
    return (
        <Card className="gap-3 rounded-xl p-4 shadow-xs">
            <InfoRow icon={MapPinIcon} label="配送地址" value={order.address ?? '待补充配送地址'} />
            <InfoRow icon={CardIcon} label="支付方式" value={order.payment ?? '在线支付'} />
            <InfoRow icon={ClockIcon} label="下单时间" value={formatDate(order.createdAt)} />
            {order.note && <InfoRow icon={TruckIcon} label="订单备注" value={order.note} />}
        </Card>
    );
}

type InfoRowProps = {
    icon: typeof MapPinIcon;
    label: string;
    value: string;
};

function InfoRow({icon: Icon, label, value}: InfoRowProps) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                <Icon className="size-3.5" />
            </span>
            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-0.5 text-sm leading-5 text-foreground">{value}</p>
            </div>
        </div>
    );
}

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
        year: 'numeric',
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
