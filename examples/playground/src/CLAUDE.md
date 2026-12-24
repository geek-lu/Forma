# playground/src/
> L2 | 父级: [playground](../CLAUDE.md)

- `main.tsx` 创建 React 根、Router、启用英文 i18n 的 Forma 和顶层服务
- `app.tsx` 声明宿主路由（含 `/docs` 与 `/docs/:slug`）
- `host.ts` 提供基于文档 base URL 的远程入口策略
- `remote.ts` 注册共享模块并导入 SystemJS 插件
- `services.ts` 装配 HTTP、Events、Store、Router、Logger，并把部署 basename 从插件路由路径中剥离
- `pages/` 提供布局、订单、占位与文档挂载页
- `manifests/` 提供共享与页面插件清单
- `data/` 提供演示数据

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
