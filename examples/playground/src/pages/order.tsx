/**
 * [INPUT]: 依赖 orders.json 与 PageManifest
 * [OUTPUT]: 导出 Order，提交订单列表插件清单
 * [POS]: 订单列表路由，页面内容由 PageLayout 的 page 插槽展示
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import {PageManifest} from './layout';

const load = async () => (await import('../manifests/orders.json')).default;

export default function Order() {
    return <PageManifest load={load} />;
}
