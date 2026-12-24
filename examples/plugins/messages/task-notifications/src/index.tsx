/**
 * [INPUT]: 依赖 Cordis Context、插件从 ctx 获取的 slot/router/locale、React useState 与 @forma-example/ui 的 Popover/Button/Badge/图标/LocaleProvider/useLocale
 * [OUTPUT]: 导出 task-notifications 插件协议，向 topbar-actions 注册经 LocaleProvider 包裹、带未读计数与本地化文案的任务通知 Popover 中心
 * [POS]: 消息中心领域，顶栏任务通知入口，基于本地演示数据维护已读状态，并跳转订单路由
 */

import {useState} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Badge,
    BellIcon,
    Button,
    LocaleProvider,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Separator,
    cn,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type TaskNotificationsProps = {
    router: RouterLike;
};

type TaskNotificationsContext = Context & {
    router: RouterLike;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type TaskNotification = {
    id: string;
    title: string;
    description: string;
    time: string;
    read: boolean;
};

const initialNotifications: TaskNotification[] = [
    {
        id: 'order-a-001',
        title: '订单 A-001 等待发货',
        description: '订单已支付，等待仓库安排出库与物流揽收。',
        time: '5 分钟前',
        read: false,
    },
    {
        id: 'order-a-008',
        title: '新订单 A-008 已支付',
        description: '客户已完成支付，可以开始备货。',
        time: '22 分钟前',
        read: false,
    },
    {
        id: 'stock-cable-set',
        title: '库存预警：桌面理线套装',
        description: '当前库存低于安全阈值，请及时补货。',
        time: '1 小时前',
        read: true,
    },
];

const NOTIFICATION_TEXT_EN: Record<string, {title: string; description: string; time: string}> = {
    'order-a-001': {
        title: 'Order A-001 awaiting shipment',
        description: 'The order is paid; the warehouse is arranging dispatch and carrier pickup.',
        time: '5 minutes ago',
    },
    'order-a-008': {
        title: 'New order A-008 paid',
        description: 'The customer has paid and fulfillment can begin.',
        time: '22 minutes ago',
    },
    'stock-cable-set': {
        title: 'Stock alert: Cable management set',
        description: 'Current stock is below the safety threshold; restock soon.',
        time: '1 hour ago',
    },
};

export const name = 'task-notifications';
export const inject = ['slot', 'router', 'locale'];

function TaskNotifications({router}: TaskNotificationsProps) {
    const {t} = useLocale();
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(initialNotifications);
    const unread = notifications.filter(item => !item.read).length;

    const markRead = (id: string) => {
        setNotifications(current => current.map(item => (
            item.id === id ? {...item, read: true} : item
        )));
    };

    const openNotification = (id: string) => {
        markRead(id);
        setOpen(false);
        router.push('/order');
    };

    const markAllRead = () => {
        setNotifications(current => current.map(item => ({...item, read: true})));
    };

    const viewAll = () => {
        setOpen(false);
        router.push('/order');
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="relative"
                    aria-label={unread > 0
                        ? t(`任务通知，${unread} 条未读`, `Task notifications, ${unread} unread`)
                        : t('任务通知', 'Task notifications')}
                >
                    <BellIcon />
                    {unread > 0 && (
                        <Badge
                            aria-hidden="true"
                            className="absolute -top-1 -right-1 h-4 min-w-4 justify-center rounded-full border-0 bg-blue-600 px-1 py-0 text-[10px] leading-none text-white tabular-nums"
                        >
                            {unread}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[360px] max-w-[calc(100vw-2rem)] gap-0 p-0">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                    <h2 className="text-sm font-semibold text-slate-900">{t('任务通知', 'Task notifications')}</h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-slate-600"
                        disabled={unread === 0}
                        onClick={markAllRead}
                    >
                        {t('全部已读', 'Mark all as read')}
                    </Button>
                </div>
                <ul className="max-h-80 overflow-y-auto py-1">
                    {notifications.map(item => {
                        const en = NOTIFICATION_TEXT_EN[item.id];
                        return (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => openNotification(item.id)}
                                className={cn(
                                    'flex w-full items-start gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                                    item.read && 'opacity-60',
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'mt-1.5 size-2 shrink-0 rounded-full',
                                        item.read ? 'bg-slate-300' : 'bg-blue-600',
                                    )}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-baseline justify-between gap-2">
                                        <span className={cn(
                                            'truncate text-sm',
                                            item.read ? 'font-normal text-slate-600' : 'font-medium text-slate-900',
                                        )}>
                                            {t(item.title, en?.title ?? item.title)}
                                        </span>
                                        <span className="shrink-0 text-[11px] whitespace-nowrap text-muted-foreground">
                                            {t(item.time, en?.time ?? item.time)}
                                        </span>
                                    </span>
                                    <span className="mt-0.5 block text-xs text-muted-foreground">
                                        {t(item.description, en?.description ?? item.description)}
                                    </span>
                                </span>
                            </button>
                        </li>
                        );
                    })}
                </ul>
                <Separator />
                <div className="p-1.5">
                    <Button
                        variant="ghost"
                        className="h-8 w-full text-sm text-slate-700"
                        onClick={viewAll}
                    >
                        {t('查看全部任务', 'View all tasks')}
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}

export function apply(ctx: Context) {
    const router = (ctx as TaskNotificationsContext).router;
    const {locale} = (ctx as LocalizedContext).business;
    function TaskNotificationsRoot() {
        return (
            <LocaleProvider service={locale}>
                <TaskNotifications router={router} />
            </LocaleProvider>
        );
    }
    ctx.slot.register('topbar-actions', Object.assign(TaskNotificationsRoot, {displayName: name}));
}
