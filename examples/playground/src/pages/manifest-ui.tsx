/**
 * [INPUT]: 依赖 @forma-mf/react 的 ManifestErrorProps、共享界面组件与 useLocale
 * [OUTPUT]: 提供 PageLoading、manifestUI 和按站点语言显示文案的 ManifestAlert
 * [POS]: 共享及页面清单的加载与错误反馈，短时切页不显示加载提示
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import {useEffect, useState} from 'react';
import type {ManifestErrorProps} from '@forma-mf/react';
import {Alert, AlertDescription, AlertTitle, Button, useLocale} from '@forma-example/ui';

export function PageLoading() {
    const {t} = useLocale();
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const timer = window.setTimeout(() => setVisible(true), 150);
        return () => window.clearTimeout(timer);
    }, []);

    if (!visible) return null;
    return (
        <div role="status" className="pointer-events-none sticky top-0 z-10 flex h-0 justify-center">
            <span className="flex h-8 items-center gap-2 rounded-full border border-border bg-background px-3 text-xs text-muted-foreground shadow-sm">
                <span aria-hidden="true" className="size-3 rounded-full border-2 border-primary/20 border-t-primary motion-safe:animate-spin" />
                {t('正在加载页面…', 'Loading page…')}
            </span>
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
