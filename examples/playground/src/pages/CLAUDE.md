# playground/src/pages/
> L2 | 父级: [src](../CLAUDE.md)

页面只负责 React Router 结构和 Manifest/Slot 边界。`layout.tsx` 常驻壳层，`home.tsx`、`order.tsx` 和 `placeholder.tsx` 绑定页面清单，`docs.tsx` 只渲染 `docs-page` 插槽（文档插件随 `shared.json` 常驻），`manifest-ui.tsx` 提供异步清单状态 UI。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
