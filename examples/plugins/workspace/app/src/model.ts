/**
 * [INPUT]: 接收页面路径字符串
 * [OUTPUT]: 提供占位页标题映射、路径规范化与占位页使用的导航、路径订阅接口
 * [POS]: 工作台领域，占位插件的展示辅助层，清单选择归宿主
 */

export type AppRouter = {
    getPath(): string;
    subscribe(listener: () => void): () => void;
    push(path: string): void;
};

const PAGE_HEADINGS: Record<string, string> = {
    '/dashboard': '数据概览',
    '/after-sales': '售后管理',
    '/customers': '客户列表',
    '/customers/segments': '客户分群',
    '/products': '商品列表',
    '/products/inventory': '库存管理',
    '/analytics': '经营分析',
    '/analytics/reports': '报表中心',
    '/settings': '基础设置',
    '/settings/permissions': '角色权限',
};

export function normalizePath(path: string) {
    const pathname = path.split('#')[0].split('?')[0];
    return pathname || '/';
}

export function pageHeading(path: string) {
    const pathname = normalizePath(path);
    return PAGE_HEADINGS[pathname] ?? '演示页面';
}
