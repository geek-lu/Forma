/**
 * [INPUT]: 依赖 @forma/react 的 ManifestErrorProps 与共享界面组件
 * [OUTPUT]: 提供 PageLoading、manifestUI 和 ManifestAlert，显示页面切换、失败信息与重试操作
 * [POS]: 运营台清单反馈视图，插件装配由 @forma/react 的 Manifest 负责
 */

import {useEffect} from 'react';
import type {ManifestErrorProps} from '@forma/react';
import {Alert, AlertDescription, AlertTitle, Button} from '@forma-example/ui';

export function PageLoading() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[2147483646] grid place-items-center bg-background/60 backdrop-blur-[2px]"
        >
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground shadow-lg">
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
                正在加载页面…
            </div>
        </div>
    );
}

export const manifestUI = {
    fallback: <PageLoading />,
    errorFallback: ManifestAlert,
};

export function ManifestAlert({error, failures, retry}: ManifestErrorProps) {
    useEffect(() => {
        if (error) console.error('[Forma] 清单加载失败', error);
        for (const failure of failures) {
            console.error(`[Forma] ${failure.logicalId}@${failure.target.version} ${failure.phase} 失败`, failure.error);
        }
    }, [error, failures]);

    return (
        <div className="fixed top-4 left-1/2 z-[100] w-[min(92vw,42rem)] -translate-x-1/2">
            <Alert variant="destructive" className="border-rose-200 bg-white shadow-lg">
                <AlertTitle>清单应用失败</AlertTitle>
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
                    <Button size="sm" onClick={retry}>重试</Button>
                </AlertDescription>
            </Alert>
        </div>
    );
}
