# packages/service/
> L2 | 父级: [packages](../CLAUDE.md)

可选能力工具箱。HTTP 保持业务响应结构原样并支持拦截器，I18n 提供语言切换、回退和命名空间资源注册，Store 提供命名空间和稳定订阅，Events 复用 Cordis，Logger 提供彩色输出。Runtime 仅在宿主配置时安装 I18n，其他能力仍由宿主显式加入。

成员清单
- `src/i18n.ts`：实现语言状态、异步资源加载、命名空间查找、参数插值和订阅通知。
- `src/http.ts`：可替换传输器与拦截器驱动的 HTTP 服务。
- `src/install.ts`：将宿主选择的服务绑定到 Root Context。
- `src/logger.ts`：结构化日志工厂与 Cordis exporter。
- `src/store.ts`：支持命名空间的内存 Store 与订阅。
- `src/index.ts`：汇总公开服务 API。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
