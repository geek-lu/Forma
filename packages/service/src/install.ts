/**
 * [INPUT]: 接收 Cordis Root Context 和业务方选择的服务绑定
 * [OUTPUT]: 提供显式灌注内置或自定义服务的 installServices 函数
 * [POS]: @forma-mf/service 的装配工具，不自动创建或安装任何服务
 */

import type {Context} from 'cordis';

export type ServiceBindings = Readonly<Record<string, unknown>>;

export function installServices(root: Context, bindings: ServiceBindings): () => Promise<void> {
    const disposers = Object.entries(bindings).map(([name, value]) => root.provide(name, value));
    let disposed = false;
    return async () => {
        if (disposed) return;
        disposed = true;
        for (const dispose of [...disposers].reverse()) await dispose();
    };
}
