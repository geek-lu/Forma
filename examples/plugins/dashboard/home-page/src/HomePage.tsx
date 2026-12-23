/**
 * [INPUT]: 依赖共享 UI 的 Button/CalendarIcon/ArrowRightIcon、@forma/react Slot、查看订单回调与首页卡片插槽
 * [OUTPUT]: 导出 HomePageProps 与 HomePage 布局：日期与订单入口 + home-kpis/home-trend/home-status/home-recent-orders 插槽
 * [POS]: 数据看板领域，home-page 插件的首页布局容器，卡片内容由独立 home-* 插件注入
 */

import {useMemo} from 'react';
import {Slot} from '@forma/react';
import {ArrowRightIcon, Button, CalendarIcon} from '@forma-example/ui';

export type HomePageProps = {onViewOrders: () => void};

export default function HomePage({onViewOrders}: HomePageProps) {
    const today = useMemo(() => (
        new Intl.DateTimeFormat('zh-CN', {month: 'long', day: 'numeric', weekday: 'short'}).format(new Date())
    ), []);

    return (
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3.5" />
                    {today}
                </span>
                <Button size="sm" onClick={onViewOrders}>
                    查看订单
                    <ArrowRightIcon />
                </Button>
            </div>

            <section aria-label="关键指标">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <Slot name="home-kpis" />
                </div>
            </section>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.75fr)]">
                <section aria-label="成交趋势" className="min-w-0">
                    <Slot name="home-trend" />
                </section>
                <section aria-label="订单状态分布">
                    <Slot name="home-status" />
                </section>
            </div>

            <section aria-label="最近订单">
                <Slot name="home-recent-orders" />
            </section>
        </div>
    );
}
