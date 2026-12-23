/**
 * [INPUT]: 在 jsdom 上补齐浏览器观察器、媒体查询和滚动方法
 * [OUTPUT]: 导出 installDomMocks，供 Radix 浮层与响应式订单列表在测试环境使用
 * [POS]: 测试环境辅助，不改变生产代码路径
 */

let installed = false;

export function installDomMocks() {
    if (installed) return;
    installed = true;

    class NoopObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
            return [];
        }
    }

    Object.defineProperty(globalThis, 'ResizeObserver', {
        configurable: true,
        value: NoopObserver,
    });
    Object.defineProperty(globalThis, 'IntersectionObserver', {
        configurable: true,
        value: NoopObserver,
    });

    if (!window.matchMedia) {
        Object.defineProperty(window, 'matchMedia', {
            configurable: true,
            value: (query: string) => ({
                matches: false,
                media: query,
                onchange: null,
                addListener() {},
                removeListener() {},
                addEventListener() {},
                removeEventListener() {},
                dispatchEvent() {
                    return false;
                },
            }),
        });
    }

    if (!Element.prototype.scrollIntoView) {
        Element.prototype.scrollIntoView = () => {};
    }
}
