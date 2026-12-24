/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、slot/locale 服务、共享 UI 的 Card/Badge/Tabs/TrendUpIcon/LocaleProvider/useLocale 与主题边框色
 * [OUTPUT]: 导出 home-trend 插件协议，向 home-trend 插槽注册经 LocaleProvider 包裹、可切换 7/30/90 天的本地化成交趋势卡片
 * [POS]: 数据看板领域，首页成交趋势卡片插件，使用本地演示趋势数据并保留时间范围切换
 */

import {useState} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {Badge, Card, CardContent, LocaleProvider, Tabs, TabsList, TabsTrigger, TrendUpIcon, useLocale, type LocaleService} from '@forma-example/ui';

type Trend = {
    label: string;
    labelEn: string;
    total: number;
    delta: string;
    points: number[];
    axis: string[];
    axisEn: string[];
    comparison: string;
    comparisonEn: string;
};

type RangeKey = '7d' | '30d' | '90d';

const RANGE_OPTIONS: {value: RangeKey; zh: string; en: string}[] = [
    {value: '7d', zh: '7 天', en: '7 days'},
    {value: '30d', zh: '30 天', en: '30 days'},
    {value: '90d', zh: '90 天', en: '90 days'},
];

const TRENDS: Record<RangeKey, Trend> = {
    '7d': {
        label: '近 7 天',
        labelEn: 'Last 7 days',
        total: 28460,
        delta: '+12.8%',
        points: [11.5, 17.2, 14.8, 23.6, 21.1, 29.4, 36.2],
        axis: ['周一', '周三', '周五', '周日'],
        axisEn: ['Mon', 'Wed', 'Fri', 'Sun'],
        comparison: '较前 7 天',
        comparisonEn: 'vs. previous 7 days',
    },
    '30d': {
        label: '近 30 天',
        labelEn: 'Last 30 days',
        total: 96820,
        delta: '+8.4%',
        points: [18, 24, 21, 28, 25, 32, 29, 38, 35, 42, 39, 48],
        axis: ['11/23', '12/02', '12/12', '12/22'],
        axisEn: ['11/23', '12/02', '12/12', '12/22'],
        comparison: '较前 30 天',
        comparisonEn: 'vs. previous 30 days',
    },
    '90d': {
        label: '近 90 天',
        labelEn: 'Last 90 days',
        total: 284600,
        delta: '+18.6%',
        points: [22, 26, 24, 31, 28, 36, 33, 42, 38, 47, 44, 54, 49, 58, 63],
        axis: ['9 月', '10 月', '11 月', '12 月'],
        axisEn: ['Sep', 'Oct', 'Nov', 'Dec'],
        comparison: '较前 90 天',
        comparisonEn: 'vs. previous 90 days',
    },
};

function formatCurrency(value: number) {
    return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
    }).format(value);
}

function RevenueChart({trend}: {trend: Trend}) {
    const {t} = useLocale();
    const width = 640;
    const height = 220;
    const top = 18;
    const bottom = 196;
    const left = 8;
    const right = width - 8;
    const max = Math.max(...trend.points);
    const min = Math.min(...trend.points);
    const span = Math.max(max - min, 1);

    const coords = trend.points.map((value, index) => ({
        x: left + (index / (trend.points.length - 1)) * (right - left),
        y: bottom - ((value - min) / span) * (bottom - top),
    }));
    const line = coords
        .map((point, index) => (index === 0 ? 'M ' : 'L ') + point.x.toFixed(1) + ' ' + point.y.toFixed(1))
        .join(' ');
    const area = line + ' L ' + right + ' ' + bottom + ' L ' + left + ' ' + bottom + ' Z';

    return (
        <div className="mt-5">
            <div className="h-44 w-full overflow-hidden rounded-lg">
                <svg
                    viewBox={'0 0 ' + width + ' ' + height}
                    preserveAspectRatio="none"
                    className="h-full w-full"
                    role="img"
                    aria-label={t(trend.label + '成交趋势', trend.labelEn + ' revenue trend')}
                >
                    <defs>
                        <linearGradient id="home-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.12" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    {[0.25, 0.5, 0.75].map(lineY => (
                        <line
                            key={lineY}
                            x1={left}
                            x2={right}
                            y1={top + (bottom - top) * lineY}
                            y2={top + (bottom - top) * lineY}
                            className="stroke-border"
                            strokeDasharray="4 8"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                    <path d={area} fill="url(#home-revenue-fill)" />
                    <path
                        d={line}
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-medium text-zinc-500">
                {trend.axis.map((label, index) => <span key={label}>{t(label, trend.axisEn[index] ?? label)}</span>)}
            </div>
        </div>
    );
}

function TrendCard() {
    const {t} = useLocale();
    const [range, setRange] = useState<RangeKey>('7d');
    const trend = TRENDS[range];

    const handleRangeChange = (value: string) => {
        const next = RANGE_OPTIONS.find(option => option.value === value)?.value;
        if (next) setRange(next);
    };

    return (
        <Card className="h-full min-w-0 gap-0 rounded-xl border-zinc-200 py-0 shadow-xs">
            <CardContent className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-zinc-500">{t(trend.label + '成交额', trend.labelEn + ' revenue')}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <p className="text-2xl leading-none font-semibold tracking-tight text-zinc-950 tabular-nums">
                                {formatCurrency(trend.total)}
                            </p>
                            <Badge variant="outline" className="gap-1 rounded-full border-emerald-200 bg-emerald-50 px-2 text-emerald-700">
                                <TrendUpIcon />
                                {trend.delta}
                            </Badge>
                        </div>
                        <p className="mt-1.5 text-xs text-zinc-500">{t(trend.comparison, trend.comparisonEn)}</p>
                    </div>
                    <Tabs value={range} onValueChange={handleRangeChange} className="w-fit">
                        <TabsList aria-label={t('成交趋势时间范围', 'Revenue trend time range')} className="h-8">
                            {RANGE_OPTIONS.map(option => (
                                <TabsTrigger key={option.value} value={option.value} className="px-2.5 text-xs">
                                    {t(option.zh, option.en)}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
                <RevenueChart trend={trend} />
            </CardContent>
        </Card>
    );
}

export const name = 'home-trend';
export const inject = ['slot', 'locale'];

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

export function apply(ctx: Context) {
    const {locale} = (ctx as LocalizedContext).business;
    function TrendCardRoot() {
        return (
            <LocaleProvider service={locale}>
                <TrendCard />
            </LocaleProvider>
        );
    }
    ctx.slot.register('home-trend', Object.assign(TrendCardRoot, {displayName: 'home-trend'}));
}
