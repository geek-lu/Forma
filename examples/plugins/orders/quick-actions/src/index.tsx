/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展、插件从 ctx 读取的 slot/router/store、共享 UI 的 Dialog/Button/Input 与图标
 * [OUTPUT]: 导出 quick-actions 插件协议，激活时向 sidebar-footer 注册新建订单、导出订单与系统设置入口
 * [POS]: 订单领域，侧边栏底部快捷功能远程插件，通过共享 Store 写入订单并导出 CSV，不导入其他插件源码
 */

import {useId, useState} from 'react';
import type {FormEvent} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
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
    PlusIcon,
    SettingsIcon,
} from '@forma-example/ui';

export const name = 'quick-actions';
export const inject = ['slot', 'router', 'store'];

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
const DEFAULT_STATUS: OrderStatus = '待付款';
const ORDERS_KEY = 'orders';
const ORDERS_PATH = '/order';
const SETTINGS_PATH = '/settings';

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

function exportOrdersCsv(store: StoreLike): void {
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    if (typeof Blob === 'undefined' || typeof document === 'undefined') return;
    const orders = readOrders(store);
    const header = ['订单号', '客户', '金额', '状态', '下单时间'];
    const rows = orders.map(order => [
        order.orderNumber ?? '',
        order.customer ?? '',
        typeof order.amount === 'number' ? order.amount.toFixed(2) : String(order.amount ?? ''),
        order.status ?? '',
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
        const [open, setOpen] = useState(false);
        const [customer, setCustomer] = useState('');
        const [amount, setAmount] = useState('');
        const [status, setStatus] = useState<OrderStatus>(DEFAULT_STATUS);
        const [error, setError] = useState<string | null>(null);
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
                setError('请填写客户姓名和订单金额');
                return;
            }
            if (customerMissing) {
                setError('请填写客户姓名');
                return;
            }
            if (amountMissing) {
                setError('订单金额需为不低于 1 的数字');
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
                <p className="px-2 text-[11px] font-medium tracking-wide text-muted-foreground">常用功能</p>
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
                    <span className="truncate">新建订单</span>
                </Button>
                <Dialog open={open} onOpenChange={handleOpenChange}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>新建订单</DialogTitle>
                            <DialogDescription>填写订单信息，创建后会写入订单列表并跳转查看。</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
                            <div className="grid gap-1.5">
                                <label htmlFor={customerId} className="text-sm leading-none font-medium">
                                    客户姓名
                                </label>
                                <Input
                                    id={customerId}
                                    name="customer"
                                    value={customer}
                                    onChange={event => setCustomer(event.target.value)}
                                    placeholder="请输入客户姓名"
                                    required
                                    aria-invalid={customerInvalid || undefined}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor={amountId} className="text-sm leading-none font-medium">
                                    订单金额
                                </label>
                                <Input
                                    id={amountId}
                                    name="amount"
                                    type="number"
                                    min={1}
                                    step={0.01}
                                    value={amount}
                                    onChange={event => setAmount(event.target.value)}
                                    placeholder="请输入订单金额"
                                    required
                                    aria-invalid={amountInvalid || undefined}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor={statusId} className="text-sm leading-none font-medium">
                                    初始状态
                                </label>
                                <select
                                    id={statusId}
                                    name="status"
                                    value={status}
                                    onChange={event => setStatus(event.target.value as OrderStatus)}
                                    className="flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                                >
                                    {ORDER_STATUSES.map(option => (
                                        <option key={option} value={option}>{option}</option>
                                    ))}
                                </select>
                            </div>
                            {error && (
                                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                                    {error}
                                </p>
                            )}
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="outline">取消</Button>
                                </DialogClose>
                                <Button type="submit">创建订单</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={buttonClass}
                    onClick={() => exportOrdersCsv(store)}
                >
                    <DownloadIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">导出订单</span>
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
                    <span className="truncate">系统设置</span>
                </Button>
            </div>
        );
    };
}

export function apply(ctx: QuickActionsContext) {
    ctx.slot.register('sidebar-footer', Object.assign(createQuickActions(ctx), {displayName: name}));
}
