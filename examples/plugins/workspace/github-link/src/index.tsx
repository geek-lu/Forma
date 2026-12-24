/**
 * [INPUT]: 依赖 Cordis Context、slot/locale 服务与共享 Button/GithubIcon/LocaleProvider
 * [OUTPUT]: 向 topbar-actions 注册 GitHub 仓库外链按钮
 * [POS]: 工作台领域的顶栏外链插件，不修改宿主布局，也不参与站内路由
 */

import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    GithubIcon,
    LocaleProvider,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

export const name = 'github-link';
export const inject = ['slot', 'locale'];
export const GITHUB_URL = 'https://github.com/geek-lu/Forma';

type GithubContext = Context & {
    business: {locale: LocaleService};
};

function GithubLink() {
    const {t} = useLocale();
    const label = t('在 GitHub 上查看 Forma 源码', 'View Forma source on GitHub');
    return (
        <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 gap-1.5 px-2 text-xs"
        >
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                <GithubIcon className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">GitHub</span>
            </a>
        </Button>
    );
}

export function apply(ctx: Context) {
    const {locale} = (ctx as GithubContext).business;
    function GithubLinkRoot() {
        return (
            <LocaleProvider service={locale}>
                <GithubLink />
            </LocaleProvider>
        );
    }
    ctx.slot.register('topbar-actions', Object.assign(GithubLinkRoot, {displayName: name}), {order: -10});
}
