/**
 * [INPUT]: 接收页面路径字符串
 * [OUTPUT]: 提供占位页标题的中英文映射、路径规范化与占位页使用的导航、路径订阅接口
 * [POS]: 工作台领域，占位插件的展示辅助层，清单选择归宿主
 */

export type AppRouter = {
    getPath(): string;
    subscribe(listener: () => void): () => void;
    push(path: string): void;
};

export type Heading = {zh: string; en: string};

const PAGE_HEADINGS: Record<string, Heading> = {
    '/dashboard': {zh: '数据概览', en: 'Overview'},
    '/after-sales': {zh: '售后管理', en: 'After-sales'},
    '/customers': {zh: '客户列表', en: 'Customers'},
    '/customers/segments': {zh: '客户分群', en: 'Customer segments'},
    '/products': {zh: '商品列表', en: 'Products'},
    '/products/inventory': {zh: '库存管理', en: 'Inventory'},
    '/analytics': {zh: '经营分析', en: 'Analytics'},
    '/analytics/reports': {zh: '报表中心', en: 'Reports'},
    '/settings': {zh: '基础设置', en: 'General settings'},
    '/settings/permissions': {zh: '角色权限', en: 'Roles & permissions'},
};

const UNKNOWN_HEADING: Heading = {zh: '演示页面', en: 'Demo page'};

export function normalizePath(path: string) {
    const pathname = path.split('#')[0].split('?')[0];
    return pathname || '/';
}

export function pageHeadingEntry(path: string): Heading {
    return PAGE_HEADINGS[normalizePath(path)] ?? UNKNOWN_HEADING;
}

export function pageHeading(path: string) {
    return pageHeadingEntry(path).zh;
}
