# Forma — 运行时可组合的 React 微前端基座

Forma 用 Cordis 管理插件 Fiber，用 Manifest 驱动远程入口，用 Slot 组合界面，用显式 service 建立业务能力边界。

## 项目地图

- `packages/` 可复用运行时包
- `examples/plugins/` 按业务领域组织的真实插件
- `examples/playground/` 可运行的运营台宿主与 GitHub Pages 演示
- `examples/cdn/` 版本化 System.register 插件产物
- `examples/ui/` 宿主与插件共享的 UI 契约
- `.github/workflows/` 开源演示站部署流程

## 设计边界

宿主显式提供基础服务。Forma 可选提供 `i18n`，宿主启用后初始化语言与资源加载策略，插件通过 `inject = ['i18n']` 注册自己的命名空间语言包并订阅切换。其他插件声明 `inject`，通过 Slot 注册视图，通过 `ctx.provide` 发布业务服务。业务调用依赖接口，例如 `ctx.business.orderDetail.open(orderNumber)`，不依赖事件名或组件层级。Loader 负责清单校验、依赖激活、替换、失败报告和 Fiber 生命周期。

## 开发命令

```sh
pnpm install
pnpm dev
pnpm build
pnpm test
```

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
