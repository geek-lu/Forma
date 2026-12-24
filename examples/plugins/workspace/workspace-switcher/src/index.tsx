/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、插件从 ctx 读取的 slot/router/store/locale、共享 UI 的 LocaleProvider/useLocale、DropdownMenu/Button 与图标
 * [OUTPUT]: 导出 workspace-switcher 插件协议，向 sidebar-top 注册按站点语言显示名称/区域的工作区切换器并维护 Store 中的 workspace
 * [POS]: 工作台领域，侧边栏顶部工作区上下文插件，切换结果由共享 Store 通知其他订阅方
 */

import {useCallback, useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    CheckIcon,
    ChevronDownIcon,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    SettingsIcon,
    cn,
    LocaleProvider,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type StoreLike = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
    subscribe(listener: () => void): () => void;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type SwitcherContext = LocalizedContext & {
    router: RouterLike;
    store: StoreLike;
};

type Workspace = {
    id: string;
    name: string;
    short: string;
    region: string;
    members: number;
    tone: string;
};

const WORKSPACES: readonly Workspace[] = [
    {id: 'east', name: '华东运营中心', short: '华东', region: '上海 · 杭州', members: 24, tone: 'bg-blue-600'},
    {id: 'south', name: '华南增长组', short: '华南', region: '深圳 · 广州', members: 12, tone: 'bg-emerald-600'},
    {id: 'demo', name: '演示工作区', short: '演示', region: '本地数据', members: 3, tone: 'bg-amber-600'},
];

const WORKSPACE_TEXT_EN: Record<string, {name: string; short: string; region: string}> = {
    east: {name: 'East China Operations Center', short: 'East', region: 'Shanghai · Hangzhou'},
    south: {name: 'South China Growth Team', short: 'South', region: 'Shenzhen · Guangzhou'},
    demo: {name: 'Demo Workspace', short: 'Demo', region: 'Local data'},
};

const WORKSPACE_KEY = 'workspace';

export const name = 'workspace-switcher';
export const inject = ['slot', 'store', 'router', 'locale'];

function createWorkspaceSwitcher({router, store}: SwitcherContext, locale: LocaleService) {
    function WorkspaceSwitcher() {
        const {t} = useLocale();
        const subscribe = useCallback((listener: () => void) => store.subscribe(listener), [store]);
        const getSnapshot = useCallback(
            () => store.get<Workspace>(WORKSPACE_KEY) ?? WORKSPACES[0]!,
            [store],
        );
        const workspace = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
        const workspaceEn = WORKSPACE_TEXT_EN[workspace.id];

        const selectWorkspace = (next: Workspace) => {
            if (next.id === workspace.id) return;
            store.set(WORKSPACE_KEY, next);
        };

        return (
            <div className="px-2.5 pt-2.5 pb-1">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            aria-label={t('切换工作区', 'Switch workspace')}
                            className="h-auto w-full justify-start gap-2.5 rounded-lg border-sidebar-border bg-background px-2.5 py-2 text-left shadow-xs hover:border-zinc-300 hover:bg-background"
                        >
                            <span className={cn('grid size-8 shrink-0 place-items-center rounded-md text-[11px] font-semibold text-white shadow-xs', workspace.tone)}>
                                {t(workspace.short, workspaceEn?.short ?? workspace.short)}
                            </span>
                            <span className="min-w-0 flex-1 text-left">
                                <span className="block truncate text-[12.5px] leading-4 font-semibold text-foreground">{t(workspace.name, workspaceEn?.name ?? workspace.name)}</span>
                                <span className="mt-0.5 block truncate text-[11px] leading-4 text-muted-foreground">
                                    {t(workspace.region, workspaceEn?.region ?? workspace.region)} · {workspace.members} {t('人', 'members')}
                                </span>
                            </span>
                            <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-60">
                        <DropdownMenuLabel className="text-[11px] font-medium tracking-wide text-muted-foreground">{t('切换工作区', 'Switch workspace')}</DropdownMenuLabel>
                        {WORKSPACES.map(item => {
                            const itemEn = WORKSPACE_TEXT_EN[item.id];
                            return (
                                <DropdownMenuItem key={item.id} onSelect={() => selectWorkspace(item)} className="gap-2.5 py-2">
                                    <span className={cn('grid size-7 shrink-0 place-items-center rounded-md text-[10px] font-semibold text-white', item.tone)}>
                                        {t(item.short, itemEn?.short ?? item.short)}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium text-foreground">{t(item.name, itemEn?.name ?? item.name)}</span>
                                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                            {t(item.region, itemEn?.region ?? item.region)} · {item.members} {t('人', 'members')}
                                        </span>
                                    </span>
                                    {item.id === workspace.id && <CheckIcon className="size-4 text-primary" />}
                                </DropdownMenuItem>
                            );
                        })}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => router.push('/settings')} className="gap-2">
                            <SettingsIcon className="size-4 text-muted-foreground" />
                            {t('工作区设置', 'Workspace settings')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        );
    }

    function WorkspaceSwitcherRoot() {
        return (
            <LocaleProvider service={locale}>
                <WorkspaceSwitcher />
            </LocaleProvider>
        );
    }
    return WorkspaceSwitcherRoot;
}

export function apply(ctx: SwitcherContext) {
    const {store} = ctx;
    const {locale} = (ctx as LocalizedContext).business;
    if (store.get<Workspace>(WORKSPACE_KEY) === undefined) {
        store.set(WORKSPACE_KEY, WORKSPACES[0]!);
    }
    ctx.slot.register('sidebar-top', Object.assign(createWorkspaceSwitcher(ctx, locale), {displayName: name}));
}
