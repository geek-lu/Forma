/**
 * [INPUT]: 依赖 @forma-mf/react 的 Slot；docs 插件由 shared.json 常驻装配
 * [OUTPUT]: 导出 Docs，为 /docs 与 /docs/:slug 提供文档阅读插槽
 * [POS]: React Router 的文档页面，只负责路由挂载，目录与正文由 docs 远程插件贡献
 */

import {Slot} from '@forma-mf/react';

export default function Docs() {
    return <Slot name="docs-page" />;
}
