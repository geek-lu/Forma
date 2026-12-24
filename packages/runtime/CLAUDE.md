# packages/runtime/
> L2 | 父级: [packages](../CLAUDE.md)

Runtime 负责组装 Root Context、Slot Service、Loader 和宿主选择启用的 `i18n` 顶层服务。宿主通过 `i18n` 选项初始化语言与资源加载策略，插件维护自己的命名空间语言包。HTTP、Store、Events、Router、Logger 等能力仍由业务方通过 `topLevelServices` 或 service 包显式加入。

成员清单
- `src/Forma.ts`：创建 Root、安装 i18n、装配 Loader 并管理释放顺序。
- `src/types.ts`：声明 FormaOptions、Cordis Context 的 i18n 类型和运行时公开接口。
- `src/index.ts`：导出 createForma 与运行时公共类型。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
