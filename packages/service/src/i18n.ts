/**
 * [INPUT]: 接收宿主的语言、回退语言、预加载资源与异步资源加载器
 * [OUTPUT]: 提供 I18nService、资源类型和 createI18n 工厂
 * [POS]: @forma-mf/service 的国际化基础能力，语言资源由插件按命名空间注册
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export type I18nMessages = Record<string, unknown>;

export type I18nResourceLoader =
    (locale: string) => Promise<Readonly<Record<string, I18nMessages>> | undefined>
    | Readonly<Record<string, I18nMessages>>
    | undefined;

export type I18nOptions = {
    locale?: string;
    fallbackLocale?: string;
    resources?: Readonly<Record<string, Readonly<Record<string, I18nMessages>>>>;
    load?: I18nResourceLoader;
};

export type I18nService = {
    locale(): string;
    setLocale(locale: string): Promise<void>;
    t(key: string, params?: Record<string, unknown>): string;
    subscribe(listener: () => void): () => void;
    register(namespace: string, messages: I18nMessages): void;
};

type NamespaceResources = Map<string, Map<string, I18nMessages>>;

const LOCALE_PATTERN = /^[A-Za-z]{2,8}(?:[-_][A-Za-z0-9]{2,8})*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireLocale(value: string, field: string): string {
    const locale = value.trim();
    if (!locale) throw new Error(`${field} 不能为空`);
    return locale;
}

function isLocaleMap(messages: I18nMessages, knownLocales: ReadonlySet<string>): boolean {
    const keys = Object.keys(messages);
    return keys.length > 0
        && keys.every(key => knownLocales.has(key) || LOCALE_PATTERN.test(key))
        && Object.values(messages).every(isRecord);
}

function readPath(value: unknown, path: readonly string[]): unknown {
    let current = value;
    for (const segment of path) {
        if (!isRecord(current) || !(segment in current)) return undefined;
        current = current[segment];
    }
    return current;
}

function mergeMessages(base: I18nMessages | undefined, next: I18nMessages): I18nMessages {
    if (!base) return next;
    const result: I18nMessages = {...base};
    for (const [key, value] of Object.entries(next)) {
        const previous = result[key];
        result[key] = isRecord(previous) && isRecord(value)
            ? mergeMessages(previous, value)
            : value;
    }
    return result;
}

function interpolate(message: string, params: Record<string, unknown> | undefined): string {
    if (!params) return message;
    return message.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, key: string) => {
        const value = params[key];
        return value === undefined || value === null ? '' : String(value);
    });
}

class I18n implements I18nService {
    private current: string;
    private readonly fallback: string;
    private readonly resources: NamespaceResources = new Map();
    private readonly listeners = new Set<() => void>();
    private readonly loading = new Map<string, Promise<void>>();

    constructor(private readonly options: I18nOptions = {}) {
        this.current = requireLocale(options.locale ?? 'en', 'locale');
        this.fallback = requireLocale(options.fallbackLocale ?? 'en', 'fallbackLocale');
        for (const [locale, namespaces] of Object.entries(options.resources ?? {})) {
            for (const [namespace, messages] of Object.entries(namespaces)) {
                this.put(locale, namespace, messages as I18nMessages);
            }
        }
    }

    locale(): string {
        return this.current;
    }

    async setLocale(locale: string): Promise<void> {
        const next = requireLocale(locale, 'locale');
        await this.ensureLoaded(next);
        if (next === this.current) return;
        this.current = next;
        this.notify();
    }

    t(key: string, params?: Record<string, unknown>): string {
        const path = key.split('.').filter(Boolean);
        if (!path.length) return key;
        const value = this.lookup(this.current, path) ?? this.lookup(this.fallback, path);
        return interpolate(typeof value === 'string' ? value : key, params);
    }

    subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        let active = true;
        return () => {
            if (!active) return;
            active = false;
            this.listeners.delete(listener);
        };
    }

    register(namespace: string, messages: I18nMessages): void {
        const name = namespace.trim();
        if (!name) throw new Error('i18n namespace 不能为空');
        if (!isRecord(messages)) throw new Error(`i18n.${name} 语言包必须是对象`);

        const knownLocales = new Set([this.current, this.fallback]);
        if (isLocaleMap(messages, knownLocales)) {
            for (const [locale, resource] of Object.entries(messages)) {
                this.put(locale, name, resource as I18nMessages);
            }
        }
        else {
            this.put(this.current, name, messages);
        }
        this.notify();
    }

    private async ensureLoaded(locale: string): Promise<void> {
        if (!this.options.load || this.loading.has(locale)) {
            await this.loading.get(locale);
            return;
        }
        const request = Promise.resolve(this.options.load(locale)).then(resources => {
            if (!resources) return;
            for (const [namespace, messages] of Object.entries(resources)) {
                this.put(locale, namespace, messages);
            }
        });
        this.loading.set(locale, request);
        try {
            await request;
        }
        finally {
            this.loading.delete(locale);
        }
    }

    private lookup(locale: string, path: readonly string[]): unknown {
        const namespaces = this.resources.get(locale);
        if (!namespaces) return undefined;
        for (let length = path.length; length > 0; length--) {
            const namespace = path.slice(0, length).join('.');
            const messages = namespaces.get(namespace);
            if (!messages) continue;
            const value = readPath(messages, path.slice(length));
            if (value !== undefined) return value;
        }
        return undefined;
    }

    private put(locale: string, namespace: string, messages: I18nMessages): void {
        let namespaces = this.resources.get(locale);
        if (!namespaces) this.resources.set(locale, namespaces = new Map());
        namespaces.set(namespace, mergeMessages(namespaces.get(namespace), messages));
    }

    private notify(): void {
        for (const listener of [...this.listeners]) listener();
    }
}

export function createI18n(options: I18nOptions = {}): I18nService {
    return new I18n(options);
}
