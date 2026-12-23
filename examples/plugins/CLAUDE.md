# examples/plugins/
> L2 | 父级: [examples](../CLAUDE.md)

插件按团队领域组织。每个插件包独立拥有入口、配置、类型、视图和 Webpack 构建配置。领域插件通过公开服务接口协作，不直接导入其他插件实现。

- `dashboard/` 工作台与数据看板
- `orders/` 订单领域
- `messages/` 消息中心
- `workspace/` 工作区壳层能力

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
