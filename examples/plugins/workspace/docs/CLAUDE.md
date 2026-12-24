# examples/plugins/workspace/docs/
> L2 | 父级: [workspace](../CLAUDE.md)

双语文档插件。把 `docs/guide/zh/*.md` 与 `docs/guide/en/*.md` 在构建时打入 System.register 入口，向 `sidebar-menu` 注册可折叠文档目录，向 `docs-page` 注册带右侧页内目录、代码复制和上一篇/下一篇的 Markdown 阅读视图。文档 slug、标题与语言映射由 `src/catalog.ts` 维护；路由为 `/docs/:slug`，跟随站点 locale 即时切换语言。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
