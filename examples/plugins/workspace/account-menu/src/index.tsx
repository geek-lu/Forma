/**
 * [INPUT]: 依赖 Cordis Context、插件从 ctx 获取的 slot/router/locale、@forma-mf/react 的 Slot 与 @forma-example/ui 的 LocaleProvider/useLocale/组件和图标
 * [OUTPUT]: 导出 account-menu 插件协议，向 topbar-account 注册随站点语言切换的头像账号菜单，并在菜单内暴露 account-menu-items 子插槽
 * [POS]: 工作台领域，顶栏账号入口插件，菜单导航走本地 Router，退出登录仅打开本地演示 Dialog
 */

import {useState} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {Slot} from '@forma-mf/react';
import {
    Avatar,
    AvatarFallback,
    Button,
    ChevronDownIcon,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    LogOutIcon,
    LocaleProvider,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type AccountMenuProps = {
    router: RouterLike;
};

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

type AccountMenuContext = LocalizedContext & {
    router: RouterLike;
};

export const name = 'account-menu';
export const inject = ['slot', 'router', 'locale'];

function AccountMenu({router}: AccountMenuProps) {
    const {t} = useLocale();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const goSettings = () => router.push('/settings');

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-full p-0 sm:w-auto sm:gap-1.5 sm:px-2.5"
                        aria-label={t('打开账号菜单', 'Open account menu')}
                    >
                        <Avatar className="size-6">
                            <AvatarFallback className="bg-slate-900 text-[11px] font-medium text-white">{t('运', 'O')}</AvatarFallback>
                        </Avatar>
                        <span className="hidden text-sm font-medium text-slate-700 sm:inline">{t('运营管理员', 'Operations admin')}</span>
                        <ChevronDownIcon className="hidden size-3.5 text-slate-500 sm:block" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 max-w-[calc(100vw-2rem)]">
                    <div className="flex items-center gap-2.5 px-2 py-2">
                        <Avatar className="size-9">
                            <AvatarFallback className="bg-slate-100 text-xs font-medium text-slate-700">{t('运', 'O')}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{t('运营管理员', 'Operations admin')}</p>
                            <p className="truncate text-xs text-muted-foreground">{t('ops@forma.local', 'ops@forma.local')}</p>
                        </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={goSettings}>{t('个人资料', 'Profile')}</DropdownMenuItem>
                    <DropdownMenuItem onSelect={goSettings}>{t('账号设置', 'Account settings')}</DropdownMenuItem>
                    <DropdownMenuItem onSelect={goSettings}>{t('偏好设置', 'Preferences')}</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <Slot name="account-menu-items" />
                    <DropdownMenuItem variant="destructive" onSelect={() => setLogoutOpen(true)}>
                        <LogOutIcon />
                        {t('退出登录', 'Log out')}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>{t('退出登录', 'Log out')}</DialogTitle>
                        <DialogDescription>
                            {t('当前为本地演示环境，退出登录不会清除真实会话。', 'This is a local demo environment. Logging out will not clear your real session.')}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button onClick={() => setLogoutOpen(false)}>{t('知道了', 'Got it')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

export function apply(ctx: Context) {
    const router = (ctx as AccountMenuContext).router;
    const {locale} = (ctx as LocalizedContext).business;
    function AccountMenuRoot() {
        return (
            <LocaleProvider service={locale}>
                <AccountMenu router={router} />
            </LocaleProvider>
        );
    }
    ctx.slot.register('topbar-account', Object.assign(AccountMenuRoot, {displayName: name}));
}
