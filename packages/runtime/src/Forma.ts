/**
 * [INPUT]: 依赖 Cordis、SlotService、Loader、I18n 工厂、宿主导入函数与入口来源策略
 * [OUTPUT]: 组装 root、slot、i18n、Loader，并暴露清单应用、失败与 active record 查询
 * [POS]: @forma-mf/runtime 的装配层，不解释插件协议或 UI
 */

import {createLoader, DEFAULT_TOP_LEVEL_SERVICES} from '@forma-mf/loader';
import {createI18n} from '@forma-mf/service';
import {SlotService} from '@forma-mf/slot';
import {Context} from 'cordis';

import type {Loader} from '@forma-mf/loader';
import type {ActiveRecord, ManifestFailure, ManifestResult} from '@forma-mf/loader';
import type {Forma as IForma, FormaOptions} from './types.js';

export class Forma implements IForma {
    readonly root = new Context();
    readonly slot = new SlotService(this.root, 'slot', {exclusive: ['root']});
    private readonly loader: Loader;
    private readonly stack = new AsyncDisposableStack();

    constructor({importModule, entryPolicy, topLevelServices, i18n}: FormaOptions) {
        const services = [...(topLevelServices ?? DEFAULT_TOP_LEVEL_SERVICES)];
        if (i18n) {
            this.root.provide('i18n', createI18n(i18n));
            services.push('i18n');
        }
        this.loader = createLoader(this.root, importModule, entryPolicy, services);
        this.stack.adopt(this.root.fiber, fiber => fiber.dispose());
        this.stack.adopt(this.loader, loader => loader.dispose());
    }

    applyManifest(manifest: unknown): Promise<ManifestResult> {
        return this.loader.applyManifest(manifest);
    }

    getActiveRecords(): ReadonlyMap<string, ActiveRecord> {
        return this.loader.getActiveRecords();
    }

    getFailures(): readonly ManifestFailure[] {
        return this.loader.getFailures();
    }

    getBusinessServices(): readonly string[] {
        return this.loader.getBusinessServices();
    }

    dispose(): Promise<void> {
        return this.stack.disposeAsync();
    }
}
