/**
 * [INPUT]: 依赖 React Effect、FormaProvider、Loader 清单类型与宿主 applyManifest
 * [OUTPUT]: 提供 Manifest、ManifestValue、ManifestProps 与 ManifestErrorProps
 * [POS]: 以对象或异步函数声明插件，沿组件树合并父级清单，加载与失败视图由调用方提供
 */

import {useContext, useEffect, useMemo, useState, type ComponentType, type ReactNode} from 'react';
import type {Manifest as Target, ManifestFailure} from '@forma-mf/loader';
import {ManifestContext} from './provider.js';

export type ManifestValue = {plugins: Target['plugins']; revision?: number};
export type ManifestErrorProps = {
    error?: Error;
    failures: readonly ManifestFailure[];
    retry(): void;
};

export type ManifestProps = {
    children?: ReactNode;
    fallback?: ReactNode;
    errorFallback?: ComponentType<ManifestErrorProps>;
} & (
    | {value: ManifestValue; load?: never}
    | {load: (signal: AbortSignal) => Promise<ManifestValue>; value?: never}
);

type Scope = NonNullable<React.ContextType<typeof ManifestContext>>;
type Result = {scope: Scope} | Omit<ManifestErrorProps, 'retry'>;

// 修订号跟随宿主，切页或重挂 Provider 时延续同一条提交序列。
const revisions = new WeakMap<Scope['forma'], number>();

async function submit({forma, plugins}: Scope, value: ManifestValue): Promise<Result> {
    if (!value?.plugins || typeof value.plugins !== 'object' || Array.isArray(value.plugins)) {
        throw new Error('manifest.plugins 必须是对象');
    }
    const previous = revisions.get(forma) ?? 0;
    const revision = value.revision ?? previous + 1;
    const target = {...plugins, ...value.plugins};
    if (Number.isSafeInteger(revision) && revision > previous) revisions.set(forma, revision);
    const result = await forma.applyManifest({revision, plugins: target});
    if (!result.accepted) throw new Error(`清单 revision ${revision} 已过期`);
    if (result.failures.length) return {failures: result.failures};
    return {scope: {forma, plugins: target}};
}

function useManifest(props: ManifestProps) {
    const parent = useContext(ManifestContext);
    if (!parent) throw new Error('Manifest 需要在 FormaProvider 上提供 forma');
    const source = props.load ?? props.value;
    if (!source) throw new Error('Manifest 需要提供 value 或 load');
    const [attempt, setAttempt] = useState(0);
    const request = useMemo(() => ({parent, source, attempt}), [parent, source, attempt]);
    const [completed, setCompleted] = useState<{request: typeof request; result: Result}>();

    useEffect(() => {
        const controller = new AbortController();
        const {signal} = controller;
        async function run() {
            const data = await (typeof request.source === 'function' ? request.source(signal) : request.source);
            if (signal.aborted) return;
            const result = await submit(request.parent, data);
            if (!signal.aborted) setCompleted({request, result});
        }
        void run().catch(cause => {
            if (signal.aborted) return;
            const error = cause instanceof Error ? cause : new Error(String(cause));
            setCompleted({request, result: {error, failures: []}});
        });
        return () => controller.abort();
    }, [request]);

    const result = completed?.request === request ? completed.result : undefined;
    return {result, retry: () => setAttempt(n => n + 1)};
}

export function Manifest(props: ManifestProps) {
    const {result, retry} = useManifest(props);
    if (!result) return props.fallback ?? null;
    if ('scope' in result) {
        return <ManifestContext.Provider value={result.scope}>{props.children}</ManifestContext.Provider>;
    }
    const ErrorView = props.errorFallback;
    if (!ErrorView) throw result.error ?? result.failures[0].error;
    return <ErrorView {...result} retry={retry} />;
}
