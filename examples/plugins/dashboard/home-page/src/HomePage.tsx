/**
 * [INPUT]: 依赖共享 UI 的 Button/CalendarIcon/ArrowRightIcon/useLocale、@forma-mf/react Slot、查看订单回调与首页卡片插槽
 * [OUTPUT]: 导出 HomePageProps 与按语言渲染的 HomePage 布局：日期与订单入口 + home-kpis/home-trend/home-status/home-recent-orders 插槽
 * [POS]: 数据看板领域，home-page 插件的首页布局容器，卡片内容由独立 home-* 插件注入
 */

import {useMemo} from 'react';
import {Slot} from '@forma-mf/react';
import {ArrowRightIcon, Button, CalendarIcon, useLocale} from '@forma-example/ui';

export type HomePageProps = {onViewOrders: () => void};

export default function HomePage({onViewOrders}: HomePageProps) {
    const {locale, t} = useLocale();
    const today = useMemo(() => (
        new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {month: 'long', day: 'numeric', weekday: 'short'}).format(new Date())
    ), [locale]);

    return (
        <div className="flex w-full flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5" />
                    {today}
                </span>
                <Button size="sm" onClick={onViewOrders}>
                    {t('查看订单', 'View Orders')}
                    <ArrowRightIcon />
                </Button>
            </div>

            <section aria-label={t('关键指标', 'Key Metrics')}>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <Slot name="home-kpis" />
                </div>
            </section>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.75fr)]">
                <section aria-label={t('成交趋势', 'Revenue Trend')} className="min-w-0">
                    <Slot name="home-trend" />
                </section>
                <section aria-label={t('订单状态分布', 'Order Status Distribution')}>
                    <Slot name="home-status" />
                </section>
            </div>

            <section aria-label={t('最近订单', 'Recent Orders')}>
                <Slot name="home-recent-orders" />
            </section>
        </div>
    );
}
