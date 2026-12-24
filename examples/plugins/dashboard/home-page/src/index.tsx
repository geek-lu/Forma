/**
 * [INPUT]: 依赖 Cordis Context、宿主注入的 slot/router/locale 业务服务、共享 LocaleProvider 与 HomePage 视图
 * [OUTPUT]: 导出 home-page 插件协议，激活时向 page 插槽注册经 LocaleProvider 包裹的首页组件
 * [POS]: 数据看板领域，首页远程插件入口，首页内容与数据订阅不再属于 app 壳层
 */

import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {LocaleProvider, type LocaleService} from '@forma-example/ui';
import HomePage from './HomePage';

export const name = 'home-page';
export const inject = ['slot', 'router', 'locale'];

type LocalizedContext = Context & {
    router: {push(path: string): void};
    business: {locale: LocaleService};
};

export function apply(ctx: Context) {
    const {router} = ctx as LocalizedContext;
    const {locale} = (ctx as LocalizedContext).business;
    const onViewOrders = () => router.push('/order');
    function HomePageRoot() {
        return (
            <LocaleProvider service={locale}>
                <HomePage onViewOrders={onViewOrders} />
            </LocaleProvider>
        );
    }
    ctx.slot.register('page', Object.assign(HomePageRoot, {displayName: name}));
}
