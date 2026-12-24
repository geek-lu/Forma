/**
 * [INPUT]: 依赖外部清单、入口来源策略、PluginTarget 类型与 Loader 当前运行记录
 * [OUTPUT]: 提供清单与入口校验，以及 install、keep、replace、dispose 计划
 * [POS]: @forma-mf/loader 的纯状态转换模块，不导入插件或操作 Fiber
 */

import type {EntryPolicy, JsonValue, Manifest, ManifestAction, PluginTarget, RuntimeState} from './types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object'
        && value !== null
        && !Array.isArray(value);
}

function toHttpUrl(value: string | URL, field: string): URL {
    let url: URL;
    try {
        url = new URL(value);
    } catch {
        throw new Error(`${field} 必须是绝对 URL`);
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error(`${field} 只支持 http 或 https origin`);
    }
    return url;
}

function normalizeJson(value: unknown, field: string, ancestors = new Set<object>()): JsonValue {
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value !== 'object') throw new Error(`${field} 必须是 JSON-safe 值`);
    if (ancestors.has(value)) throw new Error(`${field} 不能包含循环引用`);
    ancestors.add(value);
    let result: JsonValue;
    if (Array.isArray(value)) {
        result = value.map((item, index) => normalizeJson(item, `${field}[${index}]`, ancestors));
    }
    else {
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== Object.prototype && prototype !== null) {
            throw new Error(`${field} 不能包含类实例`);
        }
        const object: Record<string, JsonValue> = {};
        for (const key of Object.keys(value).sort()) {
            object[key] = normalizeJson((value as Record<string, unknown>)[key], `${field}.${key}`, ancestors);
        }
        result = object;
    }
    ancestors.delete(value);
    return result;
}

function compilePolicy(policy: EntryPolicy) {
    if (!policy || !policy.baseUrl || !Array.isArray(policy.allowedOrigins)) {
        throw new Error('entryPolicy 需要 baseUrl 和 allowedOrigins');
    }

    const baseUrl = toHttpUrl(policy.baseUrl, 'entryPolicy.baseUrl');
    const origins = new Set<string>();
    for (const allowed of policy.allowedOrigins) {
        origins.add(toHttpUrl(allowed, 'entryPolicy.allowedOrigins').origin);
    }
    return {baseUrl, origins};
}

function siteBasePath(baseUrl: URL): string {
    if (!baseUrl.pathname.endsWith('/')) return '/';
    return baseUrl.pathname;
}

function resolveEntry(entry: string, logicalId: string, policy: ReturnType<typeof compilePolicy>) {
    let resolved: URL;
    try {
        const basePath = siteBasePath(policy.baseUrl);
        const normalized = entry.startsWith('/') && !entry.startsWith('//') && basePath !== '/'
            ? `${basePath}${entry.slice(1)}`
            : entry;
        resolved = new URL(normalized, policy.baseUrl);
    } catch {
        throw new Error(`${logicalId}.entry 不是合法 URL`);
    }
    if (!policy.origins.has(resolved.origin)) {
        throw new Error(`${logicalId}.entry 的来源 ${resolved.origin} 不在可信来源列表内`);
    }
    return resolved.href;
}

export function validateManifest(input: unknown, policy: EntryPolicy): Manifest {
    let value: unknown = input;

    if (typeof input === 'string') {
        try {
            value = JSON.parse(input);
        } catch {
            throw new Error('manifest 必须是合法 JSON');
        }
    }

    if (!isRecord(value) || !isRecord(value.plugins)) {
        throw new Error('manifest.plugins 必须是对象');
    }

    if (!Number.isSafeInteger(value.revision) || (value.revision as number) < 0) {
        throw new Error('manifest.revision 必须是非负安全整数');
    }

    const compiledPolicy = compilePolicy(policy);
    const plugins: Record<string, PluginTarget> = Object.create(null);

    for (const [logicalId, rawTarget] of Object.entries(value.plugins)) {
        if (!logicalId.trim()) {
            throw new Error('logicalId 不能为空');
        }

        if (!isRecord(rawTarget)) {
            throw new Error(`${logicalId} 必须是插件目标对象`);
        }

        const {name, version, entry} = rawTarget;

        for (const [field, fieldValue] of Object.entries({name, version, entry})) {
            if (typeof fieldValue !== 'string' || !fieldValue.trim()) {
                throw new Error(`${logicalId}.${field} 必须是非空字符串`);
            }
        }

        let config: Record<string, JsonValue> | undefined;
        if (rawTarget.config !== undefined) {
            if (!isRecord(rawTarget.config)) throw new Error(`${logicalId}.config 必须是对象`);
            config = normalizeJson(rawTarget.config, `${logicalId}.config`) as Record<string, JsonValue>;
        }
        plugins[logicalId] = {
            name: name as string,
            version: version as string,
            entry: resolveEntry(entry as string, logicalId, compiledPolicy),
            ...(config === undefined ? {} : {config}),
        };
    }

    return {revision: value.revision as number, plugins};
}


export function planManifest(runtimeState: RuntimeState, manifest: Manifest): ManifestAction[] {
    const actions: ManifestAction[] = [];

    for (const [logicalId, target] of Object.entries(manifest.plugins)) {
        const active = runtimeState.get(logicalId);

        if (!active) {
            actions.push({kind: 'install', logicalId, target});
            continue;
        }

        const sameRelease = active.name === target.name
            && active.version === target.version;

        if (sameRelease && active.entry !== target.entry) {
            throw new Error(`${logicalId} 的同一版本不能修改 entry`);
        }

        const unchanged = sameRelease && active.entry === target.entry
            && JSON.stringify(active.config ?? {}) === JSON.stringify(target.config ?? {});

        if (unchanged) {
            actions.push({kind: 'keep', logicalId, active});
        }
        else {
            actions.push({kind: 'replace', logicalId, active, target});
        }
    }

    runtimeState.forEach((active, logicalId) => {
        if (!Object.hasOwn(manifest.plugins, logicalId)) {
            actions.push({kind: 'dispose', logicalId, active});
        }
    });

    return actions;
}
