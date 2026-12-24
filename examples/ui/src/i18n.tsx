/**
 * [INPUT]: 依赖 React Context 与外部订阅，接收插件提供的 LocaleService
 * [OUTPUT]: 导出 Locale、LocaleService、LocaleProvider 与 useLocale
 * [POS]: 宿主与远程插件共享的界面语言契约；状态由 locale-switch 插件拥有，本模块只负责订阅与翻译辅助
 */

import {createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode} from 'react';

export type Locale = 'zh' | 'en';

export type LocaleService = {
    get(): Locale;
    set(locale: Locale): void;
    toggle(): void;
    subscribe(listener: () => void): () => void;
};

export type LocaleValue = {
    locale: Locale;
    setLocale(locale: Locale): void;
    toggleLocale(): void;
    t(zh: string, en: string): string;
};

const fallback: LocaleValue = {
    locale: 'en',
    setLocale() {},
    toggleLocale() {},
    t(_zh, en) {
        return en;
    },
};

const LocaleContext = createContext<LocaleValue>(fallback);

export function LocaleProvider({service, children}: {service: LocaleService; children?: ReactNode}) {
    const subscribe = useCallback((listener: () => void) => service.subscribe(listener), [service]);
    const getSnapshot = useCallback(() => service.get(), [service]);
    const locale = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const value = useMemo<LocaleValue>(() => ({
        locale,
        setLocale: service.set,
        toggleLocale: service.toggle,
        t: (zh, en) => locale === 'zh' ? zh : en,
    }), [locale, service]);
    return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
    return useContext(LocaleContext);
}
