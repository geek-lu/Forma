# packages/runtime/
> L2 | 父级: [packages](../CLAUDE.md)

Runtime 只负责组装 Root Context、Slot Service 和 Loader。HTTP、Store、Events、Router、Logger 等能力由业务方通过 `topLevelServices` 或 service 包显式加入。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
