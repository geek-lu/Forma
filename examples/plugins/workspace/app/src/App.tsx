/**
 * [INPUT]: 依赖宿主传入的 React children、共享 UI 的 Button/Separator/图标与 useLocale、@forma-mf/react Slot
 * [OUTPUT]: 导出 AdminApp，渲染视口内固定壳层：侧边栏、顶栏、带 8px 内边距的内部滚动主区域与固定插槽，壳层文案随站点语言切换
 * [POS]: 工作台领域，app 插件的常驻布局，主内容由宿主的 Outlet 填充；首页、导航、页签、通知、头像与底部快捷功能由其他插件注入
 */

import {useCallback, useEffect, useState, type ReactNode} from 'react';
import {Slot} from '@forma-mf/react';
import {
    Button,
    MenuIcon,
    Separator,
    SparklesIcon,
    cn,
    useLocale,
} from '@forma-example/ui';

function Brand() {
    const {t} = useLocale();
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <SparklesIcon className="size-4" />
            </span>
            <div className="min-w-0">
                <p className="truncate text-sm leading-tight font-semibold tracking-tight text-sidebar-foreground">Forma</p>
                <p className="mt-0.5 text-[11px] leading-none text-muted-foreground">{t('运营台', 'Operations console')}</p>
            </div>
        </div>
    );
}

export default function AdminApp({children}: {children: ReactNode}) {
    const {t} = useLocale();
    const [mobileOpen, setMobileOpen] = useState(false);
    const closeMobile = useCallback(() => setMobileOpen(false), []);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') closeMobile();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileOpen, closeMobile]);

    return (
        <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
            {mobileOpen && (
                <div
                    aria-hidden="true"
                    data-sidebar-overlay=""
                    className="fixed inset-0 z-40 bg-zinc-950/40 lg:hidden"
                    onClick={closeMobile}
                />
            )}

            <aside
                aria-label={t('侧边栏', 'Sidebar')}
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-200 ease-out lg:sticky lg:inset-y-auto lg:top-0 lg:left-auto lg:z-auto lg:w-64 lg:translate-x-0 lg:shadow-none',
                    mobileOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex h-14 shrink-0 items-center border-b border-sidebar-border px-5">
                    <Brand />
                </div>
                <div className="shrink-0">
                    <Slot name="sidebar-top" />
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3 [scrollbar-gutter:stable]">
                    <Slot name="sidebar-menu" onNavigate={closeMobile} />
                </div>
                <div className="shrink-0">
                    <Slot name="sidebar-insights" />
                </div>
                <div className="shrink-0 border-t border-sidebar-border bg-sidebar p-2.5">
                    <Slot name="sidebar-footer" onNavigate={closeMobile} />
                </div>
            </aside>

            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
                <header className="z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:px-4 lg:px-5">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="shrink-0 lg:hidden"
                        aria-label={t('打开导航菜单', 'Open navigation menu')}
                        aria-expanded={mobileOpen}
                        onClick={() => setMobileOpen(true)}
                    >
                        <MenuIcon />
                    </Button>
                    <div className="flex min-w-0 flex-1 items-center">
                        <Slot name="topbar-tabs" />
                    </div>
                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                        <Slot name="topbar-actions" />
                        <Separator orientation="vertical" className="mx-0.5 hidden h-5 sm:block" />
                        <Slot name="topbar-account" />
                    </div>
                </header>

                <main
                    aria-label={t('主内容', 'Main content')}
                    className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-muted/40 p-2 [scrollbar-gutter:stable]"
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
