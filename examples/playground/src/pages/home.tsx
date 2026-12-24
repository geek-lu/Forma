/**
 * [INPUT]: 依赖 home.json 与 PageManifest
 * [OUTPUT]: 导出 Home，提交首页插件清单
 * [POS]: 首页路由，页面内容由 PageLayout 的 page 插槽展示
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import home from '../manifests/home.json';
import {PageManifest} from './layout';

export default function Home() {
    return <PageManifest value={home} />;
}
