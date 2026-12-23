# examples/playground/
> L2 | 父级: [examples](../CLAUDE.md)

Playground 是 Forma 的真实宿主示例。`src/` 负责 React Router、Forma Runtime、顶层服务、页面清单和 SystemJS 入口，并在开发与生产环境显示 Slot 插件边界。`public/` 提供 favicon 与 SystemJS。Vite 开发时读取本地 CDN，生产时将插件入口写入 dist，并生成 404.html 供 GitHub Pages 回退。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
