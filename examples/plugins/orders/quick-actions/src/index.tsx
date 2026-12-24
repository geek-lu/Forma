/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、插件从 ctx 读取的 slot/router/store/business.locale、共享 UI 的 Dialog/Button/Input/LocaleProvider/useLocale 与图标
 * [OUTPUT]: 导出 quick-actions 插件协议，激活时向 sidebar-footer 注册由 LocaleProvider 包裹的新建订单、导出订单与系统设置入口
 * [POS]: 订单领域，侧边栏底部快捷功能远程插件，通过共享 Store 写入订单并导出 CSV，不导入其他插件源码
 */

import {useId, useState} from 'react';
import type {FormEvent} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DownloadIcon,
    Input,
    LocaleProvider,
    PlusIcon,
    SettingsIcon,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

export const name = 'quick-actions';
export const inject = ['slot', 'router', 'store', 'locale'];

type RouterLike = {
    push(path: string): void;
};

type StoreLike = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
};

type QuickActionsContext = Context & {
    router: RouterLike;
    store: StoreLike;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type OrderItemLike = {
    name: string;
    sku?: string;
    quantity: number;
    price: number;
};

type OrderLike = {
    orderNumber: string;
    customer: string;
    amount: number;
    status: string;
    createdAt: string;
    payment: string;
    items: OrderItemLike[];
};

const ORDER_STATUSES = ['待付款', '待发货', '已支付'] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];
type FormError = 'both' | 'customer' | 'amount';
const DEFAULT_STATUS: OrderStatus = '待付款';
const ORDERS_KEY = 'orders';
const ORDERS_PATH = '/order';
const SETTINGS_PATH = '/settings';

const STATUS_LABELS: Record<string, [string, string]> = {
    '待付款': ['待付款', 'Awaiting payment'],
    '待发货': ['待发货', 'Awaiting shipment'],
    '已支付': ['已支付', 'Paid'],
    '已发货': ['已发货', 'Shipped'],
    '已完成': ['已完成', 'Completed'],
};

const ERROR_MESSAGES: Record<FormError, [string, string]> = {
    both: ['请填写客户姓名和订单金额', 'Enter the customer name and order amount'],
    customer: ['请填写客户姓名', 'Enter the customer name'],
    amount: ['订单金额需为不低于 1 的数字', 'Order amount must be a number of at least 1'],
};

type Translate = (zh: string, en: string) => string;

function statusLabel(status: string, t: Translate) {
    const labels = STATUS_LABELS[status];
    return labels ? t(labels[0], labels[1]) : status;
}

function errorText(error: FormError, t: Translate) {
    const labels = ERROR_MESSAGES[error];
    return t(labels[0], labels[1]);
}

function readOrders(store: StoreLike): OrderLike[] {
    const orders = store.get<OrderLike[]>(ORDERS_KEY);
    return Array.isArray(orders) ? orders : [];
}

function nextOrderNumber(orders: readonly OrderLike[]): string {
    const used = new Set<string>();
    let max = 0;
    for (const order of orders) {
        const value = typeof order?.orderNumber === 'string' ? order.orderNumber : '';
        if (!value) continue;
        used.add(value);
        const match = /^A-(\d+)$/.exec(value);
        if (match) {
            const sequence = Number.parseInt(match[1], 10);
            if (Number.isFinite(sequence) && sequence > max) max = sequence;
        }
    }
    let sequence = max + 1;
    let candidate = 'A-' + String(sequence).padStart(3, '0');
    while (used.has(candidate)) {
        sequence += 1;
        candidate = 'A-' + String(sequence).padStart(3, '0');
    }
    return candidate;
}

function escapeCell(value: string): string {
    if (!/[",\n\r]/.test(value)) return value;
    return '"' + value.replace(/"/g, '""') + '"';
}

function exportOrdersCsv(store: StoreLike, t: Translate): void {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    if (typeof Blob === 'undefined' || typeof document === 'undefined') return;
    const orders = readOrders(store);
    const header = [
        t('订单号', 'Order number'),
        t('客户', 'Customer'),
        t('金额', 'Amount'),
        t('状态', 'Status'),
        t('下单时间', 'Order time'),
    ];
    const rows = orders.map(order => [
        order.orderNumber ?? '',
        order.customer ?? '',
        typeof order.amount === 'number' ? order.amount.toFixed(2) : String(order.amount ?? ''),
        statusLabel(order.status ?? '', t),
        order.createdAt ?? '',
    ]);
    const csv = '\uFEFF' + [header, ...rows]
        .map(row => row.map(escapeCell).join(','))
        .join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'forma-orders.csv';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
}

function isValidAmount(amount: string): boolean {
    if (amount.trim() === '') return false;
    const value = Number(amount);
    return Number.isFinite(value) && value >= 1;
}

function createQuickActions({router, store}: QuickActionsContext) {
    return function QuickActions({onNavigate}: {onNavigate?: () => void}) {
        const {t} = useLocale();
        const [open, setOpen] = useState(false);
        const [customer, setCustomer] = useState('');
        const [amount, setAmount] = useState('');
        const [status, setStatus] = useState<OrderStatus>(DEFAULT_STATUS);
        const [error, setError] = useState<FormError | null>(null);
        const fieldId = useId();
        const customerId = fieldId + '-customer';
        const amountId = fieldId + '-amount';
        const statusId = fieldId + '-status';

        const resetForm = () => {
            setCustomer('');
            setAmount('');
            setStatus(DEFAULT_STATUS);
            setError(null);
        };

        const handleOpenChange = (nextOpen: boolean) => {
            setOpen(nextOpen);
            if (!nextOpen) setError(null);
        };

        const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const trimmedCustomer = customer.trim();
            const customerMissing = trimmedCustomer === '';
            const amountMissing = !isValidAmount(amount);
            if (customerMissing && amountMissing) {
                setError('both');
                return;
            }
            if (customerMissing) {
                setError('customer');
                return;
            }
            if (amountMissing) {
                setError('amount');
                return;
            }
            const parsedAmount = Number(amount);
            const existing = readOrders(store);
            const orderNumber = nextOrderNumber(existing);
            const normalizedAmount = Math.round(parsedAmount * 100) / 100;
            const order: OrderLike = {
                orderNumber,
                customer: trimmedCustomer,
                amount: normalizedAmount,
                status,
                createdAt: new Date().toISOString(),
                payment: '在线支付',
                items: [{
                    name: 'Forma 演示商品',
                    sku: 'FRM-DEMO',
                    quantity: 1,
                    price: normalizedAmount,
                }],
            };
            store.set<OrderLike[]>(ORDERS_KEY, [order, ...existing]);
            setOpen(false);
            resetForm();
            onNavigate?.();
            router.push(ORDERS_PATH);
        };

        const buttonClass = 'h-8 w-full min-w-0 justify-start gap-2 px-2 text-[12.5px]';
        const customerInvalid = error !== null && customer.trim() === '';
        const amountInvalid = error !== null && !isValidAmount(amount);

        return (
            <div className="flex min-w-0 shrink-0 flex-col gap-1">
                <p className="px-2 text-[11px] font-medium tracking-wide text-muted-foreground">{t('常用功能', 'Common actions')}</p>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={buttonClass}
                    onClick={() => {
                        setError(null);
                        setOpen(true);
                    }}
                >
                    <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('新建订单', 'New order')}</span>
                </Button>
                <Dialog open={open} onOpenChange={handleOpenChange}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>{t('新建订单', 'New order')}</DialogTitle>
                            <DialogDescription>{t('填写订单信息，创建后会写入订单列表并跳转查看。', 'Fill in the order details. Once created, the order will be added to the order list and opened there.')}</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
                            <div className="grid gap-1.5">
                                <label htmlFor={customerId} className="text-sm leading-none font-medium">
                                    {t('客户姓名', 'Customer name')}
                                </label>
                                <Input
                                    id={customerId}
                                    name="customer"
                                    value={customer}
                                    onChange={event => setCustomer(event.target.value)}
                                    placeholder={t('请输入客户姓名', 'Enter customer name')}
                                    required
                                    aria-invalid={customerInvalid || undefined}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor={amountId} className="text-sm leading-none font-medium">
                                    {t('订单金额', 'Order amount')}
                                </label>
                                <Input
                                    id={amountId}
                                    name="amount"
                                    type="number"
                                    min={1}
                                    step={0.01}
                                    value={amount}
                                    onChange={event => setAmount(event.target.value)}
                                    placeholder={t('请输入订单金额', 'Enter order amount')}
                                    required
                                    aria-invalid={amountInvalid || undefined}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor={statusId} className="text-sm leading-none font-medium">
                                    {t('初始状态', 'Initial status')}
                                </label>
                                <select
                                    id={statusId}
                                    name="status"
                                    value={status}
                                    onChange={event => setStatus(event.target.value as OrderStatus)}
                                    className="flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                                >
                                    {ORDER_STATUSES.map(option => (
                                        <option key={option} value={option}>{statusLabel(option, t)}</option>
                                    ))}
                                </select>
                            </div>
                            {error && (
                                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                                    {errorText(error, t)}
                                </p>
                            )}
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="outline">{t('取消', 'Cancel')}</Button>
                                </DialogClose>
                                <Button type="submit">{t('创建订单', 'Create order')}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={buttonClass}
                    onClick={() => exportOrdersCsv(store, t)}
                >
                    <DownloadIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('导出订单', 'Export orders')}</span>
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={buttonClass}
                    onClick={() => {
                        onNavigate?.();
                        router.push(SETTINGS_PATH);
                    }}
                >
                    <SettingsIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('系统设置', 'System settings')}</span>
                </Button>
            </div>
        );
    };
}

export function apply(ctx: QuickActionsContext) {
    const {locale} = (ctx as unknown as LocalizedContext).business;
    const QuickActions = createQuickActions(ctx);
    function QuickActionsRoot(props: {onNavigate?: () => void}) {
        return (
            <LocaleProvider service={locale}>
                <QuickActions {...props} />
            </LocaleProvider>
        );
    }
    ctx.slot.register('sidebar-footer', Object.assign(QuickActionsRoot, {displayName: name}));
}
