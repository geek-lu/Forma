# examples/plugins/workspace/locale-switch/
> L2 | 父级: [workspace](../CLAUDE.md)

中英文切换插件。激活后提供 `business.locale` 服务，把语言选择持久化到 Store 与 localStorage，并向 `topbar-actions` 注册切换按钮。其他插件通过 `@forma-example/ui` 的 `LocaleProvider/useLocale` 订阅语言并渲染对应文案；默认语言为英文，可切换到中文。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
