/**
 * [INPUT]: 依赖 @forma/react 的 ManifestErrorProps 与共享界面组件
 * [OUTPUT]: 提供 manifestUI 和 ManifestAlert，显示加载、失败信息与重试操作
 * [POS]: 运营台清单反馈视图，插件装配由 @forma/react 的 Manifest 负责
 */

import {useEffect} from 'react';
import type {ManifestErrorProps} from '@forma/react';
import {Alert, AlertDescription, AlertTitle, Button} from '@forma-example/ui';

export const manifestUI = {
    fallback: <p role="status" className="p-6 text-sm text-muted-foreground">正在加载页面…</p>,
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
