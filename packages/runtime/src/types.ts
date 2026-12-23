/**
 * [INPUT]: 依赖 Cordis Context、SlotService 与 @forma/loader 的公开类型
 * [OUTPUT]: 定义 FormaOptions 与运行时公开的 Forma 接口
 * [POS]: @forma/runtime 的公开类型层
 */

import type {Context} from "cordis";
import type {SlotService} from '@forma/slot';
import type {ActiveRecord, EntryPolicy, ManifestFailure, ManifestResult} from '@forma/loader';

declare module 'cordis' {
    interface BusinessServices {}
    interface Context {
        business: BusinessServices;
    }
}

export type FormaOptions = {
    importModule: (entry: string) => Promise<unknown>;
    entryPolicy: EntryPolicy;
    /** 宿主额外灌注的顶层服务名，未列出的插件服务自动进入 business。 */
    topLevelServices?: readonly string[];
};

export type Forma = {
    root: Context;
    slot: SlotService;
    applyManifest(manifest: unknown): Promise<ManifestResult>;
    getActiveRecords(): ReadonlyMap<string, ActiveRecord>;
    getFailures(): readonly ManifestFailure[];
    getBusinessServices(): readonly string[];
    dispose(): Promise<void>;
};
