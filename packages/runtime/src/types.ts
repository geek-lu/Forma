/**
 * [INPUT]: 依赖 Cordis Context、I18nService、SlotService 与 @forma-mf/loader 的公开类型
 * [OUTPUT]: 定义 FormaOptions、i18n Context 类型与运行时公开的 Forma 接口
 * [POS]: @forma-mf/runtime 的公开类型层
 */

import type {Context} from "cordis";
import type {I18nOptions, I18nService} from '@forma-mf/service';
import type {SlotService} from '@forma-mf/slot';
import type {ActiveRecord, EntryPolicy, ManifestFailure, ManifestResult} from '@forma-mf/loader';

declare module 'cordis' {
    interface BusinessServices {}
    interface Context {
        business: BusinessServices;
        i18n: I18nService;
    }
}

export type FormaOptions = {
    importModule: (entry: string) => Promise<unknown>;
    entryPolicy: EntryPolicy;
    /** 宿主额外灌注的顶层服务名，未列出的插件服务自动进入 business。 */
    topLevelServices?: readonly string[];
    /** 宿主选择启用的国际化服务配置。语言包仍由插件注册。 */
    i18n?: I18nOptions;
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
