/**
 * [INPUT]: 接收键值、命名空间和订阅监听器
 * [OUTPUT]: 导出非 React 的稳定 Store、命名空间 Store 和创建工厂
 * [POS]: @forma-mf/service 的状态层，支持插件私有和页面共享命名空间
 */

export type StoreListener = () => void;

export type Store = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
    delete(key: string): void;
    subscribe(listener: StoreListener): () => void;
    namespace(name: string): Store;
    listenerCount(): number;
};

type Subscription = {
    prefix: string;
    listener: StoreListener;
};

class MemoryStore implements Store {
    constructor(
        private readonly data = new Map<string, unknown>(),
        private readonly subscriptions = new Set<Subscription>(),
        private readonly prefix = '',
    ) {}

    get<T>(key: string): T | undefined {
        return this.data.get(this.key(key)) as T | undefined;
    }

    set<T>(key: string, value: T): void {
        const fullKey = this.key(key);
        if (Object.is(this.data.get(fullKey), value)) return;
        this.data.set(fullKey, value);
        this.notify(fullKey);
    }

    delete(key: string): void {
        const fullKey = this.key(key);
        if (!this.data.delete(fullKey)) return;
        this.notify(fullKey);
    }

    subscribe(listener: StoreListener): () => void {
        const subscription = {prefix: this.prefix, listener};
        this.subscriptions.add(subscription);
        let active = true;
        return () => {
            if (!active) return;
            active = false;
            this.subscriptions.delete(subscription);
        };
    }

    namespace(name: string): Store {
        const segment = name.trim();
        if (!segment) throw new Error('Store 命名空间不能为空');
        return new MemoryStore(this.data, this.subscriptions, this.key(segment) + '.');
    }

    listenerCount(): number {
        return [...this.subscriptions].filter(item => item.prefix.startsWith(this.prefix)).length;
    }

    private key(key: string): string {
        return this.prefix + key;
    }

    private notify(key: string): void {
        for (const {prefix, listener} of this.subscriptions) {
            if (key.startsWith(prefix)) listener();
        }
    }
}

export function createStore(): Store {
    return new MemoryStore();
}
