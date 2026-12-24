# playground/tests/
> L2 | 父级: [playground](../CLAUDE.md)

测试通过真实 Runtime、Loader、Slot、React 和插件入口验证生命周期、切页时保留原内容与忽略迟到清单、业务服务、HTTP 乱序、Store 同步、路由解耦和卸载清理。测试不读取插件私有状态。

- `playground.test.tsx` 验证路由、页面清单、共享壳层与插件交互。
- `plugin-entries.ts` 将模拟 SystemJS 入口映射到插件源码，供测试控制加载顺序。
- `dom-mocks.ts` 补齐 jsdom 缺少的浏览器 API。
- `lifecycle.test.ts` 验证插件生命周期和释放行为。
- `plugin-data-contract.test.ts` 验证插件数据契约。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
