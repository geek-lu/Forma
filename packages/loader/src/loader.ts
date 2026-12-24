/**
 * [INPUT]: 依赖 Cordis 根 Context、入口来源策略和宿主提供的模块导入函数
 * [OUTPUT]: 提供串行应用清单、绑定修订号与清单内容、查询插件记录与失败结果
 * [POS]: @forma-mf/loader 的调度层，执行计划交给 PluginRuntime，依赖激活交给 Cordis
 */

import type {Context} from 'cordis';
import {DEFAULT_TOP_LEVEL_SERVICES} from './business.js';
import {planManifest, validateManifest} from './manifest.js';
import {PluginRuntime} from './plugin-runtime.js';
import type {
    ActiveRecord,
    EntryPolicy,
    Manifest,
    ManifestFailure,
    ManifestResult,
} from './types.js';

export type Loader = {
    applyManifest(manifest: unknown): Promise<ManifestResult>;
    dispose(): Promise<void>;
    getActiveRecords(): ReadonlyMap<string, ActiveRecord>;
    getFailures(): readonly ManifestFailure[];
    getBusinessServices(): readonly string[];
};

type ImportModule = (entry: string) => Promise<unknown>;

function fingerprint(manifest: Manifest): string {
    const plugins = Object.entries(manifest.plugins).map(([logicalId, target]) => [
        logicalId,
        target.name,
        target.version,
        target.entry,
        target.config ?? {},
    ]);
    return JSON.stringify([manifest.revision, plugins]);
}

class LoaderImpl implements Loader {
    private readonly runtime: PluginRuntime;
    private failures: ManifestFailure[] = [];
    private queue: Promise<void> = Promise.resolve();
    private closing = false;
    private latestRevision: number | undefined;
    private latestFingerprint: string | undefined;

    constructor(
        root: Context,
        importModule: ImportModule,
        private readonly entryPolicy: EntryPolicy,
        topLevelServices: readonly string[] = DEFAULT_TOP_LEVEL_SERVICES,
    ) {
        root.reflect.namespace('business');
        this.runtime = new PluginRuntime(root, importModule, topLevelServices);
    }

    applyManifest(manifest: unknown): Promise<ManifestResult> {
        if (this.closing) {
            return Promise.reject(new Error('Loader 已开始释放，不能再应用清单'));
        }

        return this.enqueue(async () => {
            const target = validateManifest(manifest, this.entryPolicy);
            const targetFingerprint = fingerprint(target);

            if (this.latestRevision !== undefined && target.revision < this.latestRevision) {
                return {revision: target.revision, accepted: false, failures: []};
            }
            if (target.revision === this.latestRevision
                && targetFingerprint !== this.latestFingerprint) {
                throw new Error(`revision ${target.revision} 已绑定到另一份清单`);
            }

            const actions = planManifest(this.runtime.getActiveRecords(), target);
            const failures = await this.runtime.apply(actions);
            this.failures = [...failures];
            this.latestRevision = target.revision;
            this.latestFingerprint = targetFingerprint;
            return {revision: target.revision, accepted: true, failures};
        });
    }

    dispose(): Promise<void> {
        this.closing = true;
        return this.enqueue(async () => {
            await this.runtime.disposeAll();
            this.failures = [];
        });
    }

    getActiveRecords(): ReadonlyMap<string, ActiveRecord> {
        return this.runtime.getActiveRecords();
    }

    getFailures(): readonly ManifestFailure[] {
        return [...this.failures];
    }

    getBusinessServices(): readonly string[] {
        return this.runtime.getBusinessServices();
    }

    private enqueue<T>(operation: () => Promise<T>): Promise<T> {
        const result = this.queue.then(operation);
        this.queue = result.then(() => undefined, () => undefined);
        return result;
    }
}

export function createLoader(
    root: Context,
    importModule: ImportModule,
    entryPolicy: EntryPolicy,
    topLevelServices: readonly string[] = DEFAULT_TOP_LEVEL_SERVICES,
): Loader {
    return new LoaderImpl(root, importModule, entryPolicy, topLevelServices);
}
