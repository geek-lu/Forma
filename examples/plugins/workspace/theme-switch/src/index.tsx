/**
 * [INPUT]: 依赖 Cordis Context、slot/store/locale 服务、共享 UI 的 LocaleProvider/useLocale/图标与浏览器存储
 * [OUTPUT]: 在插件内部维护并持久化主题状态，向 topbar-actions 注册主题切换按钮，同时同步根元素 dark 类与 color-scheme
 * [POS]: 工作台领域，站点主题的 UI 状态所有者；视觉切换完全由 CSS 变量与 dark 类响应，不向其他插件发布 service
 */

import {useCallback, useSyncExternalStore, type ComponentType, type SVGProps} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import {
    Button,
    LocaleProvider,
    MoonIcon,
    SunIcon,
    useLocale,
    type LocaleService,
} from '@forma-example/ui';

export const name = 'theme-switch';
export const inject = ['slot', 'store', 'locale'];

const STORAGE_KEY = 'forma.theme';
const STORE_KEY = 'theme';
const LIGHT_THEME_COLOR = '#ffffff';
const DARK_THEME_COLOR = '#0b0f19';

type StoreLike = {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
};

type ThemeContext = Context & {
    store: StoreLike;
    business: {locale: LocaleService};
};

type Theme = 'light' | 'dark';

type ThemeController = {
    get(): Theme;
    toggle(): void;
    subscribe(listener: () => void): () => void;
};

function isTheme(value: unknown): value is Theme {
    return value === 'light' || value === 'dark';
}

function readStoredTheme(): Theme | undefined {
    try {
        const value = globalThis.localStorage?.getItem(STORAGE_KEY);
        return isTheme(value) ? value : undefined;
    }
    catch {
        return undefined;
    }
}

function persistTheme(theme: Theme) {
    try {
        globalThis.localStorage?.setItem(STORAGE_KEY, theme);
    }
    catch {
        // 隐私模式或嵌入式环境禁用存储时，当前会话内仍然生效。
    }
}

function syncDocument(theme: Theme) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
}

function ThemeSwitch({controller}: {controller: ThemeController}) {
    const {t} = useLocale();
    const subscribe = useCallback((listener: () => void) => controller.subscribe(listener), [controller]);
    const getSnapshot = useCallback(() => controller.get(), [controller]);
    const theme = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const dark = theme === 'dark';
    const label = dark ? t('切换为浅色', 'Switch to light mode') : t('切换为深色', 'Switch to dark mode');
    const Icon: ComponentType<SVGProps<SVGSVGElement>> = dark ? SunIcon : MoonIcon;
    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={controller.toggle}
            aria-label={label}
            title={label}
            className="h-8 gap-1.5 px-2 text-xs"
        >
            <Icon className="size-4" aria-hidden="true" />
            <span className="hidden xl:inline">{dark ? t('浅色', 'Light') : t('深色', 'Dark')}</span>
        </Button>
    );
}

export function apply(ctx: Context) {
    const {store, business: {locale}} = ctx as ThemeContext;
    const stored = store.get<Theme>(STORE_KEY);
    let current: Theme = isTheme(stored) ? stored : readStoredTheme() ?? 'light';
    const listeners = new Set<() => void>();

    const update = (next: Theme, persist: boolean) => {
        if (!isTheme(next) || next === current) return;
        current = next;
        store.set(STORE_KEY, next);
        if (persist) persistTheme(next);
        syncDocument(next);
        for (const listener of [...listeners]) listener();
    };

    const controller: ThemeController = {
        get: () => current,
        toggle() {
            update(current === 'dark' ? 'light' : 'dark', true);
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
    };

    store.set(STORE_KEY, current);
    syncDocument(current);

    ctx.effect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== STORAGE_KEY || !isTheme(event.newValue)) return;
            update(event.newValue, false);
        };
        if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
        return () => {
            if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
            listeners.clear();
            if (typeof document !== 'undefined') {
                document.documentElement.classList.remove('dark');
                document.documentElement.style.colorScheme = '';
                const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
                if (meta) meta.content = LIGHT_THEME_COLOR;
            }
        };
    });

    function SwitchRoot() {
        return (
            <LocaleProvider service={locale}>
                <ThemeSwitch controller={controller} />
            </LocaleProvider>
        );
    }

    ctx.slot.register('topbar-actions', Object.assign(SwitchRoot, {displayName: name}), {order: -4});
}
