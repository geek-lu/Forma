# examples/plugins/orders/order-detail/src/
> L2 | 父级: [order-detail](../CLAUDE.md)

`index.tsx` 发布 `business.orderDetail` 并注册浮层，`types.ts` 定义订单与公开服务，`service.ts` 管理打开、关闭、查询、订阅和异步加载，`OrderDetailDrawer.tsx` 负责内部视图。详情命令不读写 URL，不通过事件总线与列表通信。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
