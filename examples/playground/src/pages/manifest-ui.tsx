/**
 * [INPUT]: 依赖 @forma-mf/react 的 ManifestErrorProps、共享界面组件与 useLocale
 * [OUTPUT]: 提供 PageLoading、manifestUI 和按站点语言显示文案的 ManifestAlert
 * [POS]: 运营台清单反馈视图，渲染时位于 app 插件的 LocaleProvider 内，插件装配由 @forma-mf/react 的 Manifest 负责
 */

import {useEffect} from 'react';
import type {ManifestErrorProps} from '@forma-mf/react';
import {Alert, AlertDescription, AlertTitle, Button, useLocale} from '@forma-example/ui';

export function PageLoading() {
    const {t} = useLocale();
    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[2147483646] grid place-items-center bg-background/60 backdrop-blur-[2px]"
        >
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground shadow-lg">
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                {t('正在加载页面…', 'Loading page…')}
            </div>
        </div>
    );
}

export const manifestUI = {
    fallback: <PageLoading />,
    errorFallback: ManifestAlert,
};

export function ManifestAlert({error, failures, retry}: ManifestErrorProps) {
    const {t} = useLocale();
    useEffect(() => {
        if (error) console.error('[Forma] 清单加载失败', error);
        for (const failure of failures) {
            console.error(`[Forma] ${failure.logicalId}@${failure.target.version} ${failure.phase} 失败`, failure.error);
        }
    }, [error, failures]);

    return (
        <div className="fixed top-4 left-1/2 z-[100] w-[min(92vw,42rem)] -translate-x-1/2">
            <Alert variant="destructive" className="border-rose-200 bg-white shadow-lg">
                <AlertTitle>{t('清单应用失败', 'Failed to apply manifest')}</AlertTitle>
                <AlertDescription>
                    {error && <p>{error.message}</p>}
                    <ul className="mt-1 grid gap-1.5">
                        {failures.map((failure, index) => (
                            <li key={`${failure.logicalId}-${failure.phase}-${index}`} className="break-all text-xs leading-5 text-rose-800/90">
                                {failure.logicalId} · {failure.target.version} · {failure.phase} ·{' '}
                                <code className="rounded bg-rose-50 px-1 py-0.5 text-xs">{failure.target.entry}</code> · {failure.error.message}
                            </li>
                        ))}
                    </ul>
                    <Button size="sm" onClick={retry}>{t('重试', 'Retry')}</Button>
                </AlertDescription>
            </Alert>
        </div>
    );
}
