/**
 * [INPUT]: 依赖 Cordis Context、slot/store 顶层服务、共享 LocaleProvider/useLocale/Button/LanguagesIcon 与浏览器存储
 * [OUTPUT]: 提供 business.locale 服务，持久化并通知语言变化，同时向 topbar-actions 注册中英文切换按钮
 * [POS]: 工作台领域，站点语言的唯一状态所有者；展示组件只订阅服务，不直接读写 localStorage
 */

import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    LanguagesIcon,
    LocaleProvider,
    useLocale,
    type Locale,
    type LocaleService,
} from '@forma-example/ui';

export const name = 'locale-switch';
export const inject = ['slot', 'store'];

const STORAGE_KEY = 'forma.locale';
const STORE_KEY = 'locale';

type StoreLike = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
};

type LocaleContext = Context & {
    store: StoreLike;
};

function isLocale(value: unknown): value is Locale {
    return value === 'zh' || value === 'en';
}

function readStoredLocale(): Locale | undefined {
    try {
        const value = globalThis.localStorage?.getItem(STORAGE_KEY);
        return isLocale(value) ? value : undefined;
    }
    catch {
        return undefined;
    }
}

function persistLocale(locale: Locale) {
    try {
        globalThis.localStorage?.setItem(STORAGE_KEY, locale);
    }
    catch {
        // 隐私模式或嵌入式环境禁用存储时，当前会话内仍然生效。
    }
}

function LanguageSwitch() {
    const {locale, toggleLocale, t} = useLocale();
    const action = t('切换为英文', 'Switch to Chinese');
    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleLocale}
            aria-label={action}
            title={action}
            className="h-8 gap-1.5 px-2 text-xs"
        >
            <LanguagesIcon className="size-4" aria-hidden="true" />
            <span className="flex items-center gap-1 tabular-nums" aria-hidden="true">
                <span className={locale === 'zh' ? 'font-semibold text-foreground' : 'text-muted-foreground'}>中</span>
                <span className="text-muted-foreground/50">/</span>
                <span className={locale === 'en' ? 'font-semibold text-foreground' : 'text-muted-foreground'}>EN</span>
            </span>
        </Button>
    );
}

export function apply(ctx: Context) {
    const {store} = ctx as LocaleContext;
    const stored = store.get<Locale>(STORE_KEY);
    let current: Locale = isLocale(stored) ? stored : readStoredLocale() ?? 'en';
    const listeners = new Set<() => void>();

    const syncDocument = () => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en';
            document.title = current === 'zh' ? 'Forma 运营台' : 'Forma Operations';
        }
    };

    const update = (next: Locale, persist: boolean) => {
        if (!isLocale(next) || next === current) return;
        current = next;
        store.set(STORE_KEY, next);
        if (persist) persistLocale(next);
        syncDocument();
        for (const listener of [...listeners]) listener();
    };

    const service: LocaleService = {
        get: () => current,
        set(next) {
            update(next, true);
        },
        toggle() {
            update(current === 'zh' ? 'en' : 'zh', true);
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };

    store.set(STORE_KEY, current);
    syncDocument();
    ctx.provide('locale', service);

    ctx.effect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== STORAGE_KEY || !isLocale(event.newValue)) return;
            update(event.newValue, false);
        };
        if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
        return () => {
            if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
            listeners.clear();
        };
    });

    function SwitchRoot() {
        return (
            <LocaleProvider service={service}>
                <LanguageSwitch />
            </LocaleProvider>
        );
    }

    ctx.slot.register('topbar-actions', Object.assign(SwitchRoot, {displayName: name}), {order: -5});
}
