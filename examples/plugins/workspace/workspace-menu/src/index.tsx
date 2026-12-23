/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展、插件从 ctx 获取的 slot/router、共享 UI 的导航图标、ChevronDownIcon 与 cn
 * [OUTPUT]: 导出 workspace-menu 插件协议，激活时向 sidebar-menu 注册可折叠分组导航与路由高亮
 * [POS]: 工作台领域，侧边栏主导航远程插件，按路由自动展开当前分组，菜单分组为模块常量
 */

import {useCallback, useEffect, useState, useSyncExternalStore} from 'react';
import type {ComponentType, SVGProps} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {
    BarChart3Icon,
    BoxesIcon,
    ChevronDownIcon,
    LayoutDashboardIcon,
    OrdersIcon,
    SettingsIcon,
    UsersIcon,
    cn,
} from '@forma-example/ui';

export const name = 'workspace-menu';
export const inject = ['slot', 'router'];

type RouterLike = {
    getPath(): string;
    subscribe(listener: () => void): () => void;
    push(path: string): void;
};

type MenuContext = Context & {
    router: RouterLike;
};

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type MenuItem = {
    label: string;
    path: string;
};

type MenuGroup = {
    id: string;
    label: string;
    icon: IconComponent;
    items: readonly MenuItem[];
};

const MENU_GROUPS: readonly MenuGroup[] = [
    {
        id: 'workspace',
        label: '工作台',
        icon: LayoutDashboardIcon,
        items: [
            {label: '首页', path: '/'},
            {label: '数据概览', path: '/dashboard'},
        ],
    },
    {
        id: 'orders',
        label: '订单管理',
        icon: OrdersIcon,
        items: [
            {label: '订单列表', path: '/order'},
            {label: '售后管理', path: '/after-sales'},
        ],
    },
    {
        id: 'customers',
        label: '客户运营',
        icon: UsersIcon,
        items: [
            {label: '客户列表', path: '/customers'},
            {label: '客户分群', path: '/customers/segments'},
        ],
    },
    {
        id: 'products',
        label: '商品管理',
        icon: BoxesIcon,
        items: [
            {label: '商品列表', path: '/products'},
            {label: '库存管理', path: '/products/inventory'},
        ],
    },
    {
        id: 'analytics',
        label: '数据分析',
        icon: BarChart3Icon,
        items: [
            {label: '经营分析', path: '/analytics'},
            {label: '报表中心', path: '/analytics/reports'},
        ],
    },
    {
        id: 'settings',
        label: '系统设置',
        icon: SettingsIcon,
        items: [
            {label: '基础设置', path: '/settings'},
            {label: '角色权限', path: '/settings/permissions'},
        ],
    },
];

const MENU_ITEMS: readonly MenuItem[] = MENU_GROUPS.flatMap(group => group.items);
const DEFAULT_EXPANDED_GROUP = 'workspace';

function normalizePathname(raw: string): string {
    const [pathname = ''] = raw.split(/[?#]/);
    if (!pathname) return '/';
    const prefixed = pathname.startsWith('/') ? pathname : '/' + pathname;
    if (prefixed.length > 1 && prefixed.endsWith('/')) {
        return prefixed.replace(/\/+$/, '') || '/';
    }
    return prefixed;
}

function resolveActiveTarget(pathname: string): string | null {
    let active: string | null = null;
    for (const item of MENU_ITEMS) {
        const matched = pathname === item.path
            || (item.path !== '/' && pathname.startsWith(item.path + '/'));
        if (matched && (!active || item.path.length > active.length)) {
            active = item.path;
        }
    }
    return active;
}

function groupIdForTarget(target: string | null): string | null {
    if (!target) return null;
    for (const group of MENU_GROUPS) {
        if (group.items.some(item => item.path === target)) return group.id;
    }
    return null;
}

function useRoutePath(router: RouterLike): string {
    const subscribe = useCallback((listener: () => void) => router.subscribe(listener), [router]);
    const getSnapshot = useCallback(() => router.getPath(), [router]);
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

type SidebarMenuProps = {
    router: RouterLike;
    onNavigate?: () => void;
};

function SidebarMenu({router, onNavigate}: SidebarMenuProps) {
    const currentPath = useRoutePath(router);
    const pathname = normalizePathname(currentPath);
    const activeTarget = resolveActiveTarget(pathname);
    const activeGroupId = groupIdForTarget(activeTarget);

    const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(() => {
        const initial = new Set<string>([DEFAULT_EXPANDED_GROUP]);
        if (activeGroupId) initial.add(activeGroupId);
        return initial;
    });

    useEffect(() => {
        if (!activeGroupId) return;
        setExpandedGroups(previous => {
            if (previous.has(activeGroupId)) return previous;
            const next = new Set(previous);
            next.add(activeGroupId);
            return next;
        });
    }, [activeGroupId, pathname]);

    const toggleGroup = (groupId: string) => {
        setExpandedGroups(previous => {
            const next = new Set(previous);
            if (next.has(groupId)) next.delete(groupId);
            else next.add(groupId);
            return next;
        });
    };

    const navigateTo = (target: string) => {
        onNavigate?.();
        router.push(target);
    };

    return (
        <nav
            aria-label="主导航"
            className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain py-1"
        >
            {MENU_GROUPS.map(group => {
                const expanded = expandedGroups.has(group.id);
                const groupActive = group.id === activeGroupId;
                const panelId = 'workspace-menu-' + group.id;
                const GroupIcon = group.icon;
                return (
                    <div key={group.id} className="flex min-w-0 flex-col">
                        <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={panelId}
                            onClick={() => toggleGroup(group.id)}
                            className={cn(
                                'flex h-9 w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 text-left text-[12.5px] font-medium tracking-wide transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/50',
                                groupActive ? 'text-sidebar-foreground' : 'text-sidebar-foreground/60',
                            )}
                        >
                            <GroupIcon
                                className={cn(
                                    'size-4 shrink-0 transition-colors',
                                    groupActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/45',
                                )}
                                aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate">{group.label}</span>
                            <ChevronDownIcon
                                className={cn(
                                    'size-3.5 shrink-0 text-sidebar-foreground/35 transition-transform duration-200',
                                    expanded && 'rotate-180',
                                )}
                                aria-hidden="true"
                            />
                        </button>
                        {expanded && (
                            <ul
                                id={panelId}
                                className="mt-1 ml-4 flex min-w-0 flex-col gap-0.5 border-l border-sidebar-border pl-2"
                            >
                                {group.items.map(item => {
                                    const active = item.path === activeTarget;
                                    return (
                                        <li key={item.path} className="min-w-0">
                                            <button
                                                type="button"
                                                aria-current={active ? 'page' : undefined}
                                                onClick={() => navigateTo(item.path)}
                                                className={cn(
                                                    'relative flex h-8 w-full min-w-0 items-center rounded-md px-2.5 text-left text-[12.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/50',
                                                    active
                                                        ? 'bg-sidebar-accent font-medium text-sidebar-primary shadow-xs'
                                                        : 'text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                                )}
                                            >
                                                {active && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="absolute top-1/2 left-0 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-sidebar-primary"
                                                    />
                                                )}
                                                <span className="min-w-0 truncate">{item.label}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}

export function apply(ctx: Context) {
    const {slot, router} = ctx as MenuContext;
    slot.register('sidebar-menu', Object.assign(
        ({onNavigate}: {onNavigate?: () => void}) => <SidebarMenu router={router} onNavigate={onNavigate} />,
        {displayName: name},
    ));
}
