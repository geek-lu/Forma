/**
 * [INPUT]: 依赖 Cordis Fiber、Context 与 JSON-safe 配置值
 * [OUTPUT]: 定义 name、inject、apply 插件协议及清单、运行记录与失败结果类型
 * [POS]: @forma-mf/loader 的协议边界，供 manifest、runtime 和宿主测试共享
 */

import type {Fiber, Context} from 'cordis';

export type PluginTarget = {
    name: string;
    version: string;
    entry: string;
    config?: Record<string, JsonValue>;
};

export type JsonValue = string | number | boolean | null | JsonValue[] | {[key: string]: JsonValue};

export type Manifest = {
    revision: number;
    plugins: Record<string, PluginTarget>;
};

export type EntryPolicy = {
    /** 宿主指定的入口解析基准 URL；与清单 JSON 从哪里取得无关。 */
    baseUrl: string | URL;
    /** 允许的入口 origin；校验按 URL.origin 精确比较。 */
    allowedOrigins: readonly string[];
};

export type ActiveRecord = PluginTarget & {
    logicalId: string;
    module: Plugin;
    fiber: Fiber;
    config: Record<string, JsonValue>;
};

export type ManifestAction =
    | {kind: 'install'; logicalId: string; target: PluginTarget}
    | {kind: 'keep'; logicalId: string; active: ActiveRecord}
    | {kind: 'replace'; logicalId: string; active: ActiveRecord; target: PluginTarget}
    | {kind: 'dispose'; logicalId: string; active: ActiveRecord};

export type FailurePhase = 'import' | 'export' | 'dependency' | 'activate' | 'recover' | 'dispose';

export type FailedAction = ManifestAction['kind'];

export type ManifestFailure = {
    logicalId: string;
    action: FailedAction;
    target: PluginTarget;
    phase: FailurePhase;
    error: Error;
};

export type ManifestResult = {
    revision: number;
    accepted: boolean;
    failures: ManifestFailure[];
};

export type RuntimeState = ReadonlyMap<string, ActiveRecord>;

export type Plugin = {
    name: string;
    inject: string[];
    apply(ctx: Context, config: Record<string, JsonValue>): void;
};
