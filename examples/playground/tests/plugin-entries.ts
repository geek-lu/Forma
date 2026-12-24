/**
 * [INPUT]: 依赖工作台、看板、订单和消息插件的源码入口
 * [OUTPUT]: 导出按远程入口路径索引的 pluginEntries
 * [POS]: 为 Playground 集成测试的 SystemJS 模拟导入提供插件
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import * as placeholder from '../../plugins/workspace/app/src/placeholder';
import * as app from '../../plugins/workspace/app/src';
import * as homePage from '../../plugins/dashboard/home-page/src';
import * as homeKpis from '../../plugins/dashboard/home-kpis/src';
import * as homeTrend from '../../plugins/dashboard/home-trend/src';
import * as homeStatus from '../../plugins/orders/home-status/src';
import * as homeRecentOrders from '../../plugins/orders/home-recent-orders/src';
import * as workspaceSwitcher from '../../plugins/workspace/workspace-switcher/src';
import * as fulfilmentPulse from '../../plugins/orders/fulfilment-pulse/src';
import * as globalSearch from '../../plugins/workspace/global-search/src';
import * as workspaceMenu from '../../plugins/workspace/workspace-menu/src';
import * as workspaceTabs from '../../plugins/workspace/workspace-tabs/src';
import * as localeSwitch from '../../plugins/workspace/locale-switch/src';
import * as githubLink from '../../plugins/workspace/github-link/src';
import * as docs from '../../plugins/workspace/docs/src';
import * as themeSwitch from '../../plugins/workspace/theme-switch/src';
import * as quickActions from '../../plugins/orders/quick-actions/src';
import * as accountMenu from '../../plugins/workspace/account-menu/src';
import * as taskNotifications from '../../plugins/messages/task-notifications/src';
import * as globalReminders from '../../plugins/messages/global-reminders/src';
import * as orderActions from '../../plugins/orders/order-actions/src';
import * as orderDetail from '../../plugins/orders/order-detail/src';
import * as orderList from '../../plugins/orders/order-list/src';

export const pluginEntries: Record<string, unknown> = {
    '/plugins/app/1.0.0/index.js': app,
    '/plugins/app/1.0.0/placeholder.js': placeholder,
    '/plugins/home-page/1.0.0/index.js': homePage,
    '/plugins/home-kpis/1.0.0/index.js': homeKpis,
    '/plugins/home-trend/1.0.0/index.js': homeTrend,
    '/plugins/home-status/1.0.0/index.js': homeStatus,
    '/plugins/home-recent-orders/1.0.0/index.js': homeRecentOrders,
    '/plugins/workspace-switcher/1.0.0/index.js': workspaceSwitcher,
    '/plugins/fulfilment-pulse/1.0.0/index.js': fulfilmentPulse,
    '/plugins/global-search/1.0.0/index.js': globalSearch,
    '/plugins/workspace-menu/1.0.0/index.js': workspaceMenu,
    '/plugins/workspace-tabs/1.0.0/index.js': workspaceTabs,
    '/plugins/locale-switch/1.0.0/index.js': localeSwitch,
    '/plugins/theme-switch/1.0.0/index.js': themeSwitch,
    '/plugins/github-link/1.0.0/index.js': githubLink,
    '/plugins/docs/1.0.0/index.js': docs,
    '/plugins/quick-actions/1.0.0/index.js': quickActions,
    '/plugins/account-menu/1.0.0/index.js': accountMenu,
    '/plugins/task-notifications/1.0.0/index.js': taskNotifications,
    '/plugins/global-reminders/1.0.0/index.js': globalReminders,
    '/plugins/order-detail/1.1.0/index.js': orderDetail,
    '/plugins/order-actions/1.1.0/index.js': orderActions,
    '/plugins/order-list/1.1.0/index.js': orderList,
};
