/**
 * [INPUT]: 依赖 Cordis Context、@forma-mf/slot 类型扩展、共享 LocaleProvider/LocaleService 与 AdminApp
 * [OUTPUT]: 导出 app 插件协议，激活时注入 locale 服务并向 root 注册由 LocaleProvider 包裹的后台布局
 * [POS]: 工作台领域，app 远程插件入口，交由宿主 Cordis 管理生命周期
 */

import type {ReactNode} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {LocaleProvider, type LocaleService} from '@forma-example/ui';
import AdminApp from './App';

export const name = 'app';
export const inject = ['slot', 'locale'];

type LocalizedContext = Context & {
    business: {locale: LocaleService};
};

export function apply(ctx: Context) {
    const {locale} = (ctx as LocalizedContext).business;
    function AppRoot({children}: {children?: ReactNode}) {
        return (
            <LocaleProvider service={locale}>
                <AdminApp>{children}</AdminApp>
            </LocaleProvider>
        );
    }
    ctx.slot.register('root', Object.assign(AppRoot, {displayName: name}));
}
