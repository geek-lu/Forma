/**
 * [INPUT]: 依赖 Cordis Context、ctx 上的 slot/locale 业务服务、React useState 与 @forma-example/ui 的 Popover/Button/Badge/图标/LocaleProvider/useLocale
 * [OUTPUT]: 导出 global-reminders 插件协议，向 topbar-actions 注册经 LocaleProvider 包裹、带待处理计数与本地化文案的全局提醒 Popover 中心
 * [POS]: 消息中心领域，顶栏全局提醒入口，基于本地演示数据维护完成状态，全部完成后提供恢复示例提醒
 */

import {useState} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    AlarmClockIcon,
    Badge,
    Button,
    CheckCheckIcon,
    CheckIcon,
    LocaleProvider,
    Popover,
    PopoverContent,
    PopoverTrigger,
    cn,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type ReminderStatus = 'active' | 'done';

type Reminder = {
    id: string;
    title: string;
    time: string;
    description: string;
    status: ReminderStatus;
};

const initialReminders: Reminder[] = [
    {
        id: 'promotion-review',
        title: '15:00 大促复盘会',
        time: '今天 15:00',
        description: '会议室 A · 与运营、投放团队同步大促数据。',
        status: 'active',
    },
    {
        id: 'contract-renewal',
        title: '合同续签截止提醒',
        time: '今天 18:00',
        description: '华东仓配服务合同今天到期，请确认续签进度。',
        status: 'active',
    },
    {
        id: 'weekly-report',
        title: '周报提交',
        time: '昨天 17:30',
        description: '本周运营周报已提交。',
        status: 'done',
    },
];

const REMINDER_TEXT_EN: Record<string, {title: string; time: string; description: string}> = {
    'promotion-review': {
        title: '15:00 Promotion review meeting',
        time: 'Today 15:00',
        description: 'Meeting room A · Sync promotion data with the operations and ads teams.',
    },
    'contract-renewal': {
        title: 'Contract renewal deadline',
        time: 'Today 18:00',
        description: 'The east China warehousing and distribution contract expires today; confirm renewal progress.',
    },
    'weekly-report': {
        title: 'Weekly report submission',
        time: 'Yesterday 17:30',
        description: 'This week\'s operations report has been submitted.',
    },
};

export const name = 'global-reminders';
export const inject = ['slot', 'locale'];

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

function GlobalReminders() {
    const {t} = useLocale();
    const [reminders, setReminders] = useState(initialReminders);
    const active = reminders.filter(item => item.status === 'active').length;

    const completeReminder = (id: string) => {
        setReminders(current => current.map(item => (
            item.id === id ? {...item, status: 'done'} : item
        )));
    };

    const completeAll = () => {
        setReminders(current => current.map(item => ({...item, status: 'done'})));
    };

    const restoreReminders = () => {
        setReminders(initialReminders);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="relative"
                    aria-label={active > 0
                        ? t(`全局提醒，${active} 条待处理`, `Global reminders, ${active} pending`)
                        : t('全局提醒', 'Global reminders')}
                >
                    <AlarmClockIcon />
                    {active > 0 && (
                        <Badge
                            aria-hidden="true"
                            className="absolute -top-1 -right-1 h-4 min-w-4 justify-center rounded-full border-0 bg-blue-600 px-1 py-0 text-[10px] leading-none text-white tabular-nums"
                        >
                            {active}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[360px] max-w-[calc(100vw-2rem)] gap-0 p-0">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                    <h2 className="text-sm font-semibold text-slate-900">{t('全局提醒', 'Global reminders')}</h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-slate-600"
                        disabled={active === 0}
                        onClick={completeAll}
                    >
                        {t('全部完成', 'Complete all')}
                    </Button>
                </div>
                {active > 0 ? (
                    <ul className="max-h-80 overflow-y-auto py-1">
                        {reminders.map(item => {
                            const done = item.status === 'done';
                            const en = REMINDER_TEXT_EN[item.id];
                            const title = t(item.title, en?.title ?? item.title);
                            return (
                                <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'mt-1.5 size-2 shrink-0 rounded-full',
                                            done ? 'bg-slate-300' : 'bg-blue-600',
                                        )}
                                    />
                                    <div className={cn('min-w-0 flex-1', done && 'opacity-60')}>
                                        <div className="flex items-baseline justify-between gap-2">
                                            <p className={cn(
                                                'truncate text-sm',
                                                done ? 'font-normal text-slate-600 line-through' : 'font-medium text-slate-900',
                                            )}>
                                                {title}
                                            </p>
                                            <span className="shrink-0 text-[11px] whitespace-nowrap text-muted-foreground">
                                                {t(item.time, en?.time ?? item.time)}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-muted-foreground">{t(item.description, en?.description ?? item.description)}</p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7 shrink-0 rounded-full text-slate-500 hover:text-slate-900"
                                        aria-label={t(`完成提醒：${item.title}`, `Complete reminder: ${title}`)}
                                        disabled={done}
                                        onClick={() => completeReminder(item.id)}
                                    >
                                        {done ? <CheckCheckIcon className="size-4" /> : <CheckIcon className="size-4" />}
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
                        <span className="grid size-10 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                            <CheckCheckIcon className="size-5" />
                        </span>
                        <p className="text-sm font-medium text-slate-900">{t('所有提醒已处理', 'All reminders handled')}</p>
                        <Button variant="outline" size="sm" className="mt-1" onClick={restoreReminders}>
                            {t('恢复示例提醒', 'Restore sample reminders')}
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}

export function apply(ctx: Context) {
    const {locale} = (ctx as LocalizedContext).business;
    function GlobalRemindersRoot() {
        return (
            <LocaleProvider service={locale}>
                <GlobalReminders />
            </LocaleProvider>
        );
    }
    ctx.slot.register('topbar-actions', Object.assign(GlobalRemindersRoot, {displayName: 'global-reminders'}));
}
