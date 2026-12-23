/**
 * [INPUT]: 依赖 Cordis 的 slot、宿主 router、共享 UI 与页面标题映射
 * [OUTPUT]: 导出 placeholder 插件，在 page 插槽展示面包屑与模块状态卡片
 * [POS]: 工作台领域，app 包的独立远程入口，仅由占位页清单装载
 */

import {useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {Button, Card, CardContent, SparklesIcon} from '@forma-example/ui';
import {normalizePath, pageHeading, type AppRouter} from './model';

function PagePlaceholder({heading, pathname, router}: {
    heading: string;
    pathname: string;
    router: AppRouter;
}) {
    const known = heading !== '演示页面';
    return (
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground">运营台 / {heading}</p>
            <Card className="gap-0 border-zinc-200 py-0 shadow-xs">
                <CardContent className="flex flex-col items-start gap-4 p-5 sm:p-6">
                    <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                        <SparklesIcon className="size-4.5" />
                    </span>
                    <div className="grid gap-1.5">
                        <h2 className="text-base font-semibold tracking-tight text-foreground">
                            {known ? heading + '模块尚未接入' : '页面不存在'}
                        </h2>
                        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                            {known
                                ? '当前展示的是演示占位内容，业务插件接入后会出现在这里。'
                                : '未找到路径 ' + pathname + ' 对应的页面，可以从订单列表或首页继续浏览。'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => router.push('/order')}>返回订单</Button>
                        <Button size="sm" variant="outline" onClick={() => router.push('/')}>返回首页</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export const name = 'placeholder';
export const inject = ['slot', 'router'];

export function apply(ctx: Context) {
    const {router} = ctx as Context & {router: AppRouter};
    function Placeholder() {
        const pathname = normalizePath(useSyncExternalStore(router.subscribe, router.getPath));
        return <PagePlaceholder heading={pageHeading(pathname)} pathname={pathname} router={router} />;
    }
    ctx.slot.register('page', Object.assign(Placeholder, {displayName: name}));
}
