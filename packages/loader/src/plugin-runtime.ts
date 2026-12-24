/**
 * [INPUT]: 依赖 Cordis 根 Context、宿主导入函数、插件校验与清单动作
 * [OUTPUT]: 执行插件装卸、等待 Cordis 激活、报告未就绪依赖并按旧配置恢复失败的替换
 * [POS]: @forma-mf/loader 的实例层，管理 Fiber 和运行记录，依赖关系由 Cordis 维护
 */

import type {Context} from 'cordis';
import {DEFAULT_TOP_LEVEL_SERVICES, scopePlugin} from './business.js';
import {validatePlugin} from './plugin.js';
import type {
    ActiveRecord, FailurePhase, ManifestAction, ManifestFailure, Plugin, PluginTarget,
} from './types.js';

type ImportModule = (entry: string) => Promise<unknown>;
type Change = Extract<ManifestAction, {kind: 'install' | 'replace'}>;
type Plan = (Change & {plugin: Plugin}) | Exclude<ManifestAction, Change>;

function targetOf({name, version, entry, config}: ActiveRecord): PluginTarget {
    return {name, version, entry, config};
}

function failure(
    action: ManifestAction,
    phase: FailurePhase,
    cause: unknown,
    target = 'target' in action ? action.target : targetOf(action.active),
): ManifestFailure {
    const error = cause instanceof Error ? cause : new Error(String(cause), {cause});
    return {logicalId: action.logicalId, action: action.kind, target, phase, error};
}

export class PluginRuntime {
    private readonly records = new Map<string, ActiveRecord>();
    private readonly businessServices = new Map<string, unknown>();
    private readonly pluginServices = new WeakMap<Plugin, Map<string, unknown>>();
    private readonly topLevelServices: ReadonlySet<string>;

    constructor(
        private readonly root: Context,
        private readonly importModule: ImportModule,
        topLevelServices: readonly string[] = DEFAULT_TOP_LEVEL_SERVICES,
    ) {
        this.topLevelServices = new Set(topLevelServices);
    }

    getActiveRecords(): ReadonlyMap<string, ActiveRecord> {
        return new Map(this.records);
    }

    getBusinessServices(): readonly string[] {
        return [...this.businessServices.keys()].sort();
    }

    async apply(actions: readonly ManifestAction[]): Promise<ManifestFailure[]> {
        const failures: ManifestFailure[] = [];
        const replacements: ManifestAction[] = [];
        const others: ManifestAction[] = [];
        const plans = await Promise.all(actions.map(action => this.prepare(action)));
        for (const plan of plans) {
            if ('phase' in plan) {
                failures.push(plan);
                continue;
            }
            const errors = await this.execute(plan);
            failures.push(...errors);
            if (errors.length || plan.kind === 'dispose') continue;
            if (plan.kind === 'replace') replacements.push(plan);
            else others.push(plan);
        }

        // 替换失败会恢复旧服务，等恢复引发的激活结束后再诊断其他插件。
        if (replacements.length) failures.push(...await this.verify(replacements));
        failures.push(...await this.verify(others));
        return failures;
    }

    async disposeAll(): Promise<void> {
        const stack = new AsyncDisposableStack();
        for (const record of this.records.values()) {
            stack.adopt(record, active => this.remove(active));
        }
        await stack.disposeAsync();
    }

    private async prepare(action: ManifestAction) {
        if (action.kind === 'keep' || action.kind === 'dispose') return action;

        let phase: FailurePhase = 'import';
        try {
            const exported = await this.importModule(action.target.entry);
            phase = 'export';
            const plugin = validatePlugin(exported, action.target.entry);
            if (plugin.name !== action.target.name) {
                throw new Error(`清单 name ${action.target.name} 与插件导出 name ${plugin.name} 不一致`);
            }
            return {...action, plugin: this.scope(plugin)};
        }
        catch (error) {
            return failure(action, phase, error);
        }
    }

    private async execute(action: Plan): Promise<ManifestFailure[]> {
        if (action.kind === 'keep') return [];
        if ('active' in action) {
            try {
                await this.remove(action.active);
            }
            catch (error) {
                return [failure(action, 'dispose', error, targetOf(action.active))];
            }
        }
        if (action.kind === 'dispose') return [];

        try {
            await this.mount(action.logicalId, action.target, action.plugin);
            return [];
        }
        catch (error) {
            return this.recover(action, failure(action, 'activate', error));
        }
    }

    private async mount(logicalId: string, target: PluginTarget, plugin: Plugin) {
        const config = target.config ?? {};
        const fiber = this.root.use(plugin, config);
        try {
            // PENDING 也会返回，后续提供方注册后 Cordis 会自动唤醒它。
            await fiber;
            this.records.set(logicalId, {...target, config, logicalId, module: plugin, fiber});
        }
        catch (error) {
            await fiber.dispose();
            throw error;
        }
    }

    private async verify(actions: ManifestAction[]) {
        await this.settle();
        const failures: ManifestFailure[] = [];
        for (const action of actions) {
            const record = this.records.get(action.logicalId)!;
            if (record.fiber.isReady) continue;
            failures.push(...await this.checkActivation(action, record));
        }
        return failures;
    }

    private async settle() {
        // 异步提供方完成后可能唤醒下一层消费者，永远只等已开始的生命周期。
        const fibers = [...this.records.values()].map(record => record.fiber);
        while (fibers.some(fiber => fiber.inertia)) {
            await Promise.allSettled(fibers);
        }
    }

    private async checkActivation(action: ManifestAction, record: ActiveRecord) {
        let issue: ManifestFailure;
        try {
            await record.fiber;
            // 保留的插件可随提供方卸载而暂停，再次提供时复用原 Fiber。
            if (record.fiber.isReady || action.kind === 'keep') return [];
            const missing = record.module.inject.filter(key => this.root.get(key) === undefined);
            const names = missing.length ? missing : record.module.inject;
            issue = failure(action, 'dependency', new Error(`插件依赖未就绪：${names.join(', ')}`));
        }
        catch (error) {
            issue = failure(action, 'activate', error);
        }
        await this.remove(record);
        return this.recover(action, issue);
    }

    private async recover(action: ManifestAction, issue: ManifestFailure) {
        if (action.kind !== 'replace') return [issue];
        try {
            await this.mount(action.logicalId, targetOf(action.active), action.active.module);
            return [issue];
        }
        catch (error) {
            return [issue, failure(action, 'recover', error, targetOf(action.active))];
        }
    }

    private async remove(record: ActiveRecord) {
        this.records.delete(record.logicalId);
        await record.fiber.dispose();
        const services = this.pluginServices.get(record.module);
        if (!services) return;
        for (const [name, value] of services) {
            if (this.businessServices.get(name) === value) this.businessServices.delete(name);
        }
        services.clear();
    }

    private scope(plugin: Plugin): Plugin {
        const services = new Map<string, unknown>();
        const scoped = scopePlugin(
            plugin,
            this.topLevelServices,
            (name, value) => {
                services.set(name, value);
                this.businessServices.set(name, value);
            },
            (name, value) => {
                services.delete(name);
                if (this.businessServices.get(name) === value) this.businessServices.delete(name);
            },
        );
        this.pluginServices.set(scoped, services);
        return scoped;
    }
}
