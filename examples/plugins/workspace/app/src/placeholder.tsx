/**
 * [INPUT]: 依赖 Cordis 的 slot/router/locale 服务、宿主 router、共享 UI/LocaleProvider/useLocale 与页面标题映射
 * [OUTPUT]: 导出 placeholder 插件，在 page 插槽展示可随站点语言切换的面包屑与模块状态卡片
 * [POS]: 工作台领域，app 包的独立远程入口，仅由占位页清单装载
 */

import {useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    Card,
    CardContent,
    LocaleProvider,
    SparklesIcon,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';
import {normalizePath, pageHeadingEntry, type AppRouter, type Heading} from './model';

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

function PagePlaceholder({heading, pathname, router}: {
    heading: Heading;
    pathname: string;
    router: AppRouter;
}) {
    const {t} = useLocale();
    const known = heading.zh !== '演示页面';
    const title = t(heading.zh, heading.en);
    return (
        <div className="flex w-full flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground">{t('运营台', 'Operations console')} / {title}</p>
            <Card className="gap-0 border-zinc-200 py-0 shadow-xs">
                <CardContent className="flex flex-col items-start gap-4 p-5 sm:p-6">
                    <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                        <SparklesIcon className="size-4.5" />
                    </span>
                    <div className="grid gap-1.5">
                        <h2 className="text-base font-semibold tracking-tight text-foreground">
                            {known ? t(heading.zh + '模块尚未接入', heading.en + ' module is not connected yet') : t('页面不存在', 'Page not found')}
                        </h2>
                        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                            {known
                                ? t('当前展示的是演示占位内容，业务插件接入后会出现在这里。', 'This is placeholder demo content. The business plugin will appear here once connected.')
                                : t('未找到路径 ' + pathname + ' 对应的页面，可以从订单列表或首页继续浏览。', 'No page was found for path ' + pathname + '. You can continue from the order list or home page.')}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => router.push('/order')}>{t('返回订单', 'Back to orders')}</Button>
                        <Button size="sm" variant="outline" onClick={() => router.push('/')}>{t('返回首页', 'Back to home')}</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export const name = 'placeholder';
export const inject = ['slot', 'router', 'locale'];

export function apply(ctx: Context) {
    const {router} = ctx as Context & {router: AppRouter};
    const {locale} = (ctx as LocalizedContext).business;
    function Placeholder() {
        const pathname = normalizePath(useSyncExternalStore(router.subscribe, router.getPath));
        return (
            <LocaleProvider service={locale}>
                <PagePlaceholder heading={pageHeadingEntry(pathname)} pathname={pathname} router={router} />
            </LocaleProvider>
        );
    }
    ctx.slot.register('page', Object.assign(Placeholder, {displayName: name}));
}
