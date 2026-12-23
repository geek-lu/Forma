/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展、插件从 ctx 获取的 slot/router、共享 UI 的 cn 与 XIcon
 * [OUTPUT]: 导出 workspace-tabs 插件协议，激活时向 topbar-tabs 注册与路由同步的可关闭页签
 * [POS]: 工作台领域，顶栏页签远程插件，把路由规范化为唯一 tabPath，页签仅在内存维护且不持久化
 */

import {useCallback, useEffect, useState, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {XIcon, cn} from '@forma-example/ui';

export const name = 'workspace-tabs';
export const inject = ['slot', 'router'];

type RouterLike = {
    getPath(): string;
    subscribe(listener: () => void): () => void;
    push(path: string): void;
    replace(path: string): void;
};

type TabsContext = Context & {
    router: RouterLike;
};

type Tab = {
    path: string;
    title: string;
};

const TAB_TITLES: Record<string, string> = {
    '/': '首页',
    '/dashboard': '数据概览',
    '/order': '订单列表',
    '/after-sales': '售后管理',
    '/customers': '客户列表',
    '/customers/segments': '客户分群',
    '/products': '商品列表',
    '/products/inventory': '库存管理',
    '/analytics': '经营分析',
    '/analytics/reports': '报表中心',
    '/settings': '基础设置',
    '/settings/permissions': '角色权限',
};

const UNKNOWN_TITLE = '页面';
const HOME_PATH = '/';
const ORDERS_PATH = '/order';

function normalizeTabPath(raw: string | undefined): string {
    const [pathname = ''] = (raw ?? '').split(/[?#]/);
    if (!pathname) return HOME_PATH;
    let normalized = pathname.startsWith('/') ? pathname : '/' + pathname;
    if (normalized.length > 1 && normalized.endsWith('/')) {
        normalized = normalized.replace(/\/+$/, '') || HOME_PATH;
    }
    if (normalized === ORDERS_PATH || normalized.startsWith(ORDERS_PATH + '/')) {
        return ORDERS_PATH;
    }
    return normalized;
}

function titleFor(tabPath: string): string {
    return TAB_TITLES[tabPath] ?? UNKNOWN_TITLE;
}

function createTab(tabPath: string): Tab {
    return {path: tabPath, title: titleFor(tabPath)};
}

function useRoutePath(router: RouterLike): string {
    const subscribe = useCallback((listener: () => void) => router.subscribe(listener), [router]);
    const getSnapshot = useCallback(() => router.getPath(), [router]);
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

type WorkspaceTabsProps = {
    router: RouterLike;
};

function WorkspaceTabs({router}: WorkspaceTabsProps) {
    const currentPath = useRoutePath(router);
    const tabPath = normalizeTabPath(currentPath);
    const [tabs, setTabs] = useState<Tab[]>(() => [createTab(tabPath)]);

    useEffect(() => {
        setTabs(previous => (
            previous.some(tab => tab.path === tabPath)
                ? previous
                : [...previous, createTab(tabPath)]
        ));
    }, [tabPath]);

    const selectTab = (target: string) => {
        router.push(target);
    };

    const closeTab = (target: string) => {
        const index = tabs.findIndex(tab => tab.path === target);
        if (index === -1) return;
        const remaining = tabs.filter(tab => tab.path !== target);
        if (remaining.length === 0) {
            setTabs([createTab(HOME_PATH)]);
            router.replace(HOME_PATH);
            return;
        }
        setTabs(remaining);
        if (target === tabPath) {
            const next = remaining[index] ?? remaining[index - 1];
            if (next) router.push(next.path);
        }
    };

    return (
        <div
            role="tablist"
            aria-label="页面标签"
            className="flex h-14 w-full min-w-0 flex-1 items-center gap-1 overflow-x-auto overscroll-x-contain px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
            {tabs.map(tab => {
                const active = tab.path === tabPath;
                return (
                    <div
                        key={tab.path}
                        role="presentation"
                        className={cn(
                            'group relative flex h-9 shrink-0 items-center rounded-[2px] transition-colors',
                            active
                                ? 'bg-muted text-foreground shadow-xs'
                                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                        )}
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={active}
                            title={tab.title}
                            onClick={() => selectTab(tab.path)}
                            className={cn(
                                'flex h-full min-w-0 items-center rounded-l-[2px] pr-0.5 pl-3 text-[13px] leading-none whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                                active ? 'font-medium' : 'font-normal',
                            )}
                        >
                            <span className="max-w-36 truncate">{tab.title}</span>
                        </button>
                        <button
                            type="button"
                            aria-label={'关闭 ' + tab.title}
                            onClick={() => closeTab(tab.path)}
                            className={cn(
                                'mr-1.5 flex size-4 shrink-0 items-center justify-center rounded-[2px] transition-[opacity,background-color,color] outline-none hover:bg-background/80 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50',
                                active
                                    ? 'opacity-70 hover:opacity-100'
                                    : 'opacity-0 group-hover:opacity-70 group-focus-within:opacity-70',
                            )}
                        >
                            <XIcon className="size-3" aria-hidden="true" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}


export function apply(ctx: Context) {
    const {slot, router} = ctx as TabsContext;
    slot.register('topbar-tabs', Object.assign(
        () => <WorkspaceTabs router={router} />,
        {displayName: name},
    ));
}
