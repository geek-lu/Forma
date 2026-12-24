# packages/
> L2 | 父级: [项目根](../CLAUDE.md)

- `slot/` Slot Registry 与 Slot Service
- `react/` React 渲染适配器
- `loader/` Manifest、入口加载与 Fiber 生命周期
- `runtime/` Forma 宿主组装
- `service/` 可选 HTTP、Store、Events、Logger 工具与 Forma 使用的 I18n 基础能力

Runtime 不默认安装 I18n。业务方通过 Runtime 选项选择是否启用，语言资源由插件注册到 i18n 命名空间，其他服务仍由业务方从 Root Context 灌注。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
