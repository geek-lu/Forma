/**
 * [INPUT]: 依赖 placeholder.json 与 PageManifest
 * [OUTPUT]: 导出 Placeholder，提交占位页插件清单
 * [POS]: 占位页路由，页面内容由 PageLayout 的 page 插槽展示
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import {PageManifest} from './layout';

const load = async () => (await import('../manifests/placeholder.json')).default;

export default function Placeholder() {
    return <PageManifest load={load} />;
}
