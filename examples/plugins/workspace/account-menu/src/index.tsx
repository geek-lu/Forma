/**
 * [INPUT]: 依赖 Cordis Context、插件从 ctx 获取的 slot/router、@forma/react 的 Slot 与 @forma-example/ui 组件和图标
 * [OUTPUT]: 导出 account-menu 插件协议，向 topbar-account 注册头像账号菜单，并在菜单内暴露 account-menu-items 子插槽
 * [POS]: 工作台领域，顶栏账号入口插件，菜单导航走本地 Router，退出登录仅打开本地演示 Dialog
 */

import {useState} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma/slot';
import {Slot} from '@forma/react';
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
} from '@forma-example/ui';

type RouterLike = {
    push(path: string): void;
};

type AccountMenuProps = {
    router: RouterLike;
};

type AccountMenuContext = Context & {
    router: RouterLike;
};

export const name = 'account-menu';
export const inject = ['slot', 'router'];

function AccountMenu({router}: AccountMenuProps) {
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
                        aria-label="打开账号菜单"
                    >
                        <Avatar className="size-6">
                            <AvatarFallback className="bg-slate-900 text-[11px] font-medium text-white">运</AvatarFallback>
                        </Avatar>
                        <span className="hidden text-sm font-medium text-slate-700 sm:inline">运营管理员</span>
                        <ChevronDownIcon className="hidden size-3.5 text-slate-500 sm:block" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 max-w-[calc(100vw-2rem)]">
                    <div className="flex items-center gap-2.5 px-2 py-2">
                        <Avatar className="size-9">
                            <AvatarFallback className="bg-slate-100 text-xs font-medium text-slate-700">运</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">运营管理员</p>
                            <p className="truncate text-xs text-muted-foreground">ops@forma.local</p>
                        </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={goSettings}>个人资料</DropdownMenuItem>
                    <DropdownMenuItem onSelect={goSettings}>账号设置</DropdownMenuItem>
                    <DropdownMenuItem onSelect={goSettings}>偏好设置</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <Slot name="account-menu-items" />
                    <DropdownMenuItem variant="destructive" onSelect={() => setLogoutOpen(true)}>
                        <LogOutIcon />
                        退出登录
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>退出登录</DialogTitle>
                        <DialogDescription>
                            当前为本地演示环境，退出登录不会清除真实会话。
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button onClick={() => setLogoutOpen(false)}>知道了</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

export function apply(ctx: Context) {
    const router = (ctx as AccountMenuContext).router;
    ctx.slot.register('topbar-account', Object.assign(
        () => <AccountMenu router={router} />,
        {displayName: name},
    ));
}
