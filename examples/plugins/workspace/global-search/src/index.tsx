/**
 * [INPUT]: 依赖 Cordis 注入的 slot/router/store/locale/orderDetail、共享 UI/LocaleProvider/useLocale 与订单类型契约
 * [OUTPUT]: 导出 global-search 插件协议，向 topbar-actions 注册文案随站点语言切换的全局搜索面板（页面/订单搜索、业务详情、键盘导航、Cmd/Ctrl+K）
 * [POS]: 工作台领域，顶栏全局检索插件，页面结果走 Router，订单结果调用 orderDetail.open 展示浮层
 */

import {useCallback, useEffect, useState, useSyncExternalStore} from 'react';
import type {KeyboardEvent as ReactKeyboardEvent, ReactNode} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../../../orders/order-detail/src';
import {
    ArrowRightIcon,
    BarChart3Icon,
    BoxesIcon,
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
    HomeIcon,
    OrdersIcon,
    SearchIcon,
    SettingsIcon,
    UsersIcon,
    cn,
    LocaleProvider,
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

type OrderLike = {
    orderNumber: string;
    customer: string;
    amount: number;
    status: string;
};

type PageEntry = {
    title: string;
    titleEn: string;
    path: string;
    keywords: string;
    icon: ReactNode;
};

type ResultItem = {
    id: string;
    title: string;
    subtitle: string;
    icon: ReactNode;
    run: () => void;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type SearchContext = LocalizedContext & {
    router: RouterLike;
    store: StoreLike;
    orderDetail: Context['business']['orderDetail'];
};

const PAGES: readonly PageEntry[] = [
    {title: '首页', titleEn: 'Home', path: '/', keywords: 'home 工作台 概览', icon: <HomeIcon className="size-3.5" />},
    {title: '数据概览', titleEn: 'Overview', path: '/dashboard', keywords: 'dashboard 工作台 数据', icon: <BarChart3Icon className="size-3.5" />},
    {title: '订单列表', titleEn: 'Orders', path: '/order', keywords: 'orders 订单管理 订单', icon: <OrdersIcon className="size-3.5" />},
    {title: '客户列表', titleEn: 'Customers', path: '/customers', keywords: 'customers 客户 客户运营', icon: <UsersIcon className="size-3.5" />},
    {title: '商品列表', titleEn: 'Products', path: '/products', keywords: 'products 商品 商品管理', icon: <BoxesIcon className="size-3.5" />},
    {title: '经营分析', titleEn: 'Analytics', path: '/analytics', keywords: 'analytics 数据 分析', icon: <BarChart3Icon className="size-3.5" />},
    {title: '基础设置', titleEn: 'General settings', path: '/settings', keywords: 'settings 设置 系统', icon: <SettingsIcon className="size-3.5" />},
];

const ORDERS_KEY = 'orders';
const EMPTY_ORDERS: OrderLike[] = [];

function formatAmount(value: number) {
    return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
    }).format(value);
}

export const name = 'global-search';
export const inject = ['slot', 'router', 'store', 'orderDetail', 'locale'];

function ResultRow({item, active, onActivate, onHover}: {
    item: ResultItem;
    active: boolean;
    onActivate: () => void;
    onHover: () => void;
}) {
    return (
        <button
            type="button"
            onMouseEnter={onHover}
            onFocus={onHover}
            onClick={onActivate}
            data-active={active ? 'true' : undefined}
            className={cn(
                'flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors outline-none',
                active ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/60',
            )}
        >
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                {item.icon}
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.subtitle}</span>
            </span>
            <ArrowRightIcon className="size-3.5 shrink-0 text-muted-foreground/60" />
        </button>
    );
}

function createGlobalSearch(ctx: SearchContext) {
    const {router, store} = ctx;
    const {locale} = (ctx as LocalizedContext).business;
    const orderDetail = ctx.business.orderDetail;
    function GlobalSearch() {
        const {t} = useLocale();
        const [open, setOpen] = useState(false);
        const [query, setQuery] = useState('');
        const [activeIndex, setActiveIndex] = useState(0);

        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getOrders = useCallback(
            () => store.get<OrderLike[]>(ORDERS_KEY) ?? EMPTY_ORDERS,
            [store],
        );
        const orders = useSyncExternalStore(subscribe, getOrders, getOrders);

        useEffect(() => {
            const onKeyDown = (event: globalThis.KeyboardEvent) => {
                if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                    event.preventDefault();
                    setOpen(current => !current);
                }
            };
            window.addEventListener('keydown', onKeyDown);
            return () => window.removeEventListener('keydown', onKeyDown);
        }, []);

        useEffect(() => {
            if (!open) {
                setQuery('');
                setActiveIndex(0);
            }
        }, [open]);

        const keyword = query.trim().toLowerCase();
        const pageResults = PAGES.filter(page => (
            !keyword || (page.title + ' ' + page.path + ' ' + page.keywords).toLowerCase().includes(keyword)
        ));
        const orderResults = keyword
            ? orders.filter(order => (
                (order.orderNumber + ' ' + order.customer + ' ' + order.status).toLowerCase().includes(keyword)
            )).slice(0, 6)
            : orders.slice(0, 4);

        const pageItems: ResultItem[] = pageResults.map(page => ({
            id: 'page:' + page.path,
            title: t(page.title, page.titleEn),
            subtitle: page.path,
            icon: page.icon,
            run: () => {
                setOpen(false);
                router.push(page.path);
            },
        }));
        const orderItems: ResultItem[] = orderResults.map(order => ({
            id: 'order:' + order.orderNumber,
            title: order.orderNumber + ' · ' + order.customer,
            subtitle: order.status + ' · ' + formatAmount(order.amount),
            icon: <OrdersIcon className="size-3.5" />,
            run: () => {
                setOpen(false);
                orderDetail.open(order.orderNumber);
            },
        }));
        const results = [...pageItems, ...orderItems];
        const active = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);

        const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
            if (results.length === 0) return;
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActiveIndex(current => (current + 1) % results.length);
            }
            else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveIndex(current => (current - 1 + results.length) % results.length);
            }
            else if (event.key === 'Enter') {
                event.preventDefault();
                results[Math.max(0, active)]?.run();
            }
        };

        return (
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={t('全局搜索', 'Global search')}
                        className="h-8 gap-1.5 border-border/80 bg-muted/30 px-2.5 text-xs font-normal text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground"
                    >
                        <SearchIcon className="size-3.5" />
                        <span className="hidden lg:inline">{t('搜索', 'Search')}</span>
                        <kbd className="hidden rounded border border-border bg-background px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground lg:inline">
                            ⌘K
                        </kbd>
                    </Button>
                </DialogTrigger>
                <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0 sm:max-w-xl">
                    <DialogTitle className="sr-only">{t('全局搜索', 'Global search')}</DialogTitle>
                    <DialogDescription className="sr-only">{t('搜索页面或订单并快速跳转。', 'Search pages or orders and jump to them quickly.')}</DialogDescription>
                    <div className="flex items-center gap-2.5 border-b border-border px-4">
                        <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
                        <input
                            autoFocus
                            value={query}
                            onChange={event => {
                                setQuery(event.target.value);
                                setActiveIndex(0);
                            }}
                            onKeyDown={onInputKeyDown}
                            aria-label={t('搜索页面或订单', 'Search pages or orders')}
                            placeholder={t('搜索页面或订单…', 'Search pages or orders…')}
                            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                        />
                        <kbd className="hidden rounded border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
                            ESC
                        </kbd>
                    </div>
                    <div className="max-h-[360px] overflow-y-auto p-2" aria-label={t('搜索结果', 'Search results')}>
                        {results.length === 0 ? (
                            <div className="px-3 py-10 text-center text-sm text-muted-foreground">
                                {t('没有找到匹配的页面或订单', 'No matching pages or orders found')}
                            </div>
                        ) : (
                            <>
                                {pageItems.length > 0 && (
                                    <p className="px-2 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground">{t('页面', 'Pages')}</p>
                                )}
                                {pageItems.map((item, index) => (
                                    <ResultRow
                                        key={item.id}
                                        item={item}
                                        active={active === index}
                                        onActivate={item.run}
                                        onHover={() => setActiveIndex(index)}
                                    />
                                ))}
                                {orderItems.length > 0 && (
                                    <p className="px-2 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground">
                                        {keyword ? t('订单', 'Orders') : t('最近订单', 'Recent orders')}
                                    </p>
                                )}
                                {orderItems.map((item, index) => {
                                    const globalIndex = pageItems.length + index;
                                    return (
                                        <ResultRow
                                            key={item.id}
                                            item={item}
                                            active={active === globalIndex}
                                            onActivate={item.run}
                                            onHover={() => setActiveIndex(globalIndex)}
                                        />
                                    );
                                })}
                            </>
                        )}
                    </div>
                    <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
                        <span>{t('↑↓ 选择 · Enter 打开', '↑↓ to select · Enter to open')}</span>
                        <span className="hidden sm:inline">{t('Esc 关闭', 'Esc to close')}</span>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    function GlobalSearchRoot() {
        return (
            <LocaleProvider service={locale}>
                <GlobalSearch />
            </LocaleProvider>
        );
    }
    return GlobalSearchRoot;
}

export function apply(ctx: SearchContext) {
    ctx.slot.register('topbar-actions', Object.assign(createGlobalSearch(ctx), {displayName: name}), {order: 10});
}
