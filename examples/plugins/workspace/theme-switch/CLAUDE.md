# examples/plugins/workspace/theme-switch/
> L2 | 父级: [workspace](../CLAUDE.md)

深浅色主题切换插件。插件内部维护并持久化主题选择，向 `topbar-actions` 注册切换按钮，不对外发布业务 service。主题状态映射为根元素上的 `dark` 类与 `color-scheme`，界面颜色由 Tailwind 语义令牌、宿主 CSS 变量和暗色兼容层响应；默认主题为浅色。
