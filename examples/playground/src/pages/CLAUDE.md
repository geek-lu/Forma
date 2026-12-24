# playground/src/pages/
> L2 | 父级: [src](../CLAUDE.md)

- `layout.tsx` 挂载共享壳层，PageLayout 保留仍在运行的旧页面，PageManifest 成功后才切换 page 插槽快照。
- `home.tsx` 提交首页清单。
- `order.tsx` 按需加载订单清单。
- `placeholder.tsx` 按需加载占位页清单。
- `docs.tsx` 单独渲染共享插件提供的 docs-page 插槽。
- `manifest-ui.tsx` 在加载超过 150 ms 后显示不占布局高度的提示，并提供失败重试。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
