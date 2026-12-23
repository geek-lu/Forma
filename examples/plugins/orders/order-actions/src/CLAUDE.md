# examples/plugins/orders/order-actions/src/
> L2 | 父级: [order-actions](../CLAUDE.md)

入口依赖 `business.orderDetail` 和 `slot`，把行内的订单号传给 `orderDetail.open(orderNumber)`。该插件不持有订单状态，也不直接依赖详情实现。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
