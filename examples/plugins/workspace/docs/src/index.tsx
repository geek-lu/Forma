/**
 * [INPUT]: 依赖 Cordis Context、slot/router/locale 服务、共享 LocaleProvider 与 DocsSidebar/DocsView
 * [OUTPUT]: 导出 docs 插件协议，向 sidebar-menu 与 docs-page 注册双语文档界面
 * [POS]: 工作台领域的文档插件入口，Markdown 内容由 catalog 静态打包，路由由宿主 /docs 页面提供挂载点
 */

import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {LocaleProvider, type LocaleService} from '@forma-example/ui';
import {DocsSidebar, DocsView, type RouterLike} from './DocsView';

export const name = 'docs';
export const inject = ['slot', 'router', 'locale'];

type DocsContext = Context & {
    router: RouterLike;
    business: {locale: LocaleService};
};

export function apply(ctx: Context) {
    const {slot, router, business: {locale}} = ctx as DocsContext;

    function SidebarRoot({onNavigate}: {onNavigate?: () => void}) {
        return (
            <LocaleProvider service={locale}>
                <DocsSidebar router={router} onNavigate={onNavigate} />
            </LocaleProvider>
        );
    }

    function PageRoot() {
        return (
            <LocaleProvider service={locale}>
                <DocsView router={router} />
            </LocaleProvider>
        );
    }

    slot.register('sidebar-menu', Object.assign(SidebarRoot, {displayName: name}));
    slot.register('docs-page', Object.assign(PageRoot, {displayName: name}));
}
