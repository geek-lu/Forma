// @vitest-environment jsdom
/**
 * [INPUT]: 依赖 React Router 路由表、FormaProvider 和页面组件、四个业务领域的插件源码、真实 Runtime 与模拟 SystemJS 导入
 * [OUTPUT]: 验证精简页头、按页装卸、常驻布局、共享 Store、菜单/页签/通知/提醒/快捷功能、搜索筛选、详情浮层与 URL 解耦、重复应用与整体释放
 * [POS]: 实际后台的浏览器宿主集成测试，真实经过 Loader、Slot 与插件 Fiber
 */

import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {FormaProvider} from '@forma-mf/react';
import {createForma} from '@forma-mf/runtime';
import type {Forma, ManifestFailure} from '@forma-mf/runtime';
import {createBrowserRouter, RouterProvider} from 'react-router';
import {afterAll, afterEach, beforeAll, beforeEach, expect, it, vi} from 'vitest';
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
import {routes} from '../src/app';
import {ManifestAlert} from '../src/pages/manifest-ui';
import {entryPolicy, importModule} from '../src/host';
import {installPlaygroundServices} from '../src/services';
import {installDomMocks} from './dom-mocks';

let forma: Forma;
let services: ReturnType<typeof installPlaygroundServices>;
let router: ReturnType<typeof createBrowserRouter>;
const imported: string[] = [];

type DevGlobal = typeof globalThis & {dev?: boolean};

const pluginEntries: Record<string, unknown> = {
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

const sharedModules = new Map<string, unknown>();

const nav = () => screen.getByRole('navigation', {name: '主导航'});
const row = (orderNumber: string) => {
    const element = document.querySelector<HTMLElement>(`[aria-label="订单 ${orderNumber}"]`);
    if (!element) throw new Error(`找不到订单行：${orderNumber}`);
    return element;
};
const orderRows = () => [...document.querySelectorAll<HTMLElement>('tr[aria-label]')];
const detailButton = (orderNumber: string) => {
    const button = [...row(orderNumber).querySelectorAll<HTMLButtonElement>('button')]
        .find(item => item.textContent?.includes('详情'));
    if (!button) throw new Error(`找不到订单 ${orderNumber} 的详情按钮`);
    return button;
};
const footerButton = (name: string) => {
    const button = screen.getAllByRole('button', {name}).find(item => !item.hasAttribute('aria-expanded'));
    if (!button) throw new Error(`找不到底部快捷功能：${name}`);
    return button;
};
const selectTab = (name: string) => {
    const tab = screen.getByRole('tab', {name});
    fireEvent.mouseDown(tab, {button: 0});
    fireEvent.click(tab);
};
const navigateFromMenu = (group: string, item: string) => {
    const groupButton = within(nav()).getByRole('button', {name: group});
    if (groupButton.getAttribute('aria-expanded') !== 'true') fireEvent.click(groupButton);
    fireEvent.click(within(nav()).getByRole('button', {name: item}));
};

beforeAll(() => {
    installDomMocks();
    Object.defineProperty(globalThis, 'System', {
        configurable: true,
        value: {
            resolve: (name: string) => `http://localhost/shared/${encodeURIComponent(name)}.js`,
            has: (url: string) => sharedModules.has(url),
            get: (url: string) => sharedModules.get(url) ?? null,
            set: (url: string, module: object) => sharedModules.set(url, module),
            delete: (url: string) => sharedModules.delete(url),
            import: async (url: string) => {
                const {pathname} = new URL(url);
                imported.push(pathname);
                const plugin = pluginEntries[pathname];
                if (!plugin) throw new Error(`没有模拟入口：${pathname}`);
                return plugin;
            },
        },
    });
});

afterAll(() => {
    delete (globalThis as {System?: unknown}).System;
});

async function boot(path = '/', locale: 'zh' | 'en' = 'zh') {
    window.history.replaceState({}, '', path);
    router = createBrowserRouter(routes);
    forma = createForma({importModule, entryPolicy});
    imported.length = 0;
    services = installPlaygroundServices(forma.root, router);
    render(
        <FormaProvider forma={forma}>
            <RouterProvider router={router} />
        </FormaProvider>,
    );
    await screen.findByRole('navigation', {name: locale === 'zh' ? '主导航' : 'Main navigation', hidden: true});
    await screen.findAllByRole('heading', {level: 2, hidden: true});
}

async function shutdown() {
    cleanup();
    router.dispose();
    await forma.dispose();
    await services.dispose();
}

beforeEach(async () => {
    delete (globalThis as DevGlobal).dev;
    window.localStorage.setItem('forma.locale', 'zh');
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await boot('/');
});

afterEach(async () => {
    await shutdown();
    vi.restoreAllMocks();
    delete (globalThis as DevGlobal).dev;
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
});

it('首页只加载共享插件和首页清单，无需导入订单页面', () => {
    expect([...forma.getActiveRecords().keys()].sort()).toEqual([
        'account-menu', 'app', 'docs', 'fulfilment-pulse', 'github-link', 'global-reminders', 'global-search', 'home-kpis',
        'home-page', 'home-recent-orders', 'home-status', 'home-trend', 'locale-switch', 'order-detail',
        'quick-actions', 'task-notifications', 'theme-switch', 'workspace-menu', 'workspace-switcher', 'workspace-tabs',
    ]);
    expect(forma.slot.getSnapshot('root')).toHaveLength(1);
    expect(forma.slot.getSnapshot('sidebar-top')).toHaveLength(1);
    expect(forma.slot.getSnapshot('sidebar-menu')).toHaveLength(2);
    expect(forma.slot.getSnapshot('sidebar-insights')).toHaveLength(1);
    expect(forma.slot.getSnapshot('sidebar-footer')).toHaveLength(1);
    expect(forma.slot.getSnapshot('topbar-tabs')).toHaveLength(1);
    expect(forma.slot.getSnapshot('topbar-actions')).toHaveLength(6);
    expect(forma.slot.getSnapshot('topbar-account')).toHaveLength(1);
    expect(forma.slot.getSnapshot('page')).toHaveLength(1);
    expect(forma.slot.getSnapshot('home-kpis')).toHaveLength(1);
    expect(forma.slot.getSnapshot('home-trend')).toHaveLength(1);
    expect(forma.slot.getSnapshot('home-status')).toHaveLength(1);
    expect(forma.slot.getSnapshot('home-recent-orders')).toHaveLength(1);
    expect(imported.filter(entry => entry.startsWith('/plugins/order-'))).toEqual(['/plugins/order-detail/1.1.0/index.js']);
    expect(forma.slot.getSnapshot('order-actions')).toHaveLength(0);
    expect(forma.slot.getSnapshot('overlays')).toHaveLength(1);

    expect(screen.queryByRole('heading', {level: 1, hidden: true})).toBeNull();
    expect(screen.queryByText(/运营团队|从订单到履约/)).toBeNull();
    expect(within(screen.getByRole('main')).getByRole('button', {name: '查看订单'})).toBeTruthy();
    expect(screen.getByRole('heading', {name: '最近订单'})).toBeTruthy();
    expect(screen.getByRole('heading', {name: '订单状态分布'})).toBeTruthy();
    expect(screen.queryByRole('heading', {name: '全部订单'})).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();

    for (const group of ['工作台', '订单管理', '客户运营', '商品管理', '数据分析', '系统设置']) {
        expect(within(nav()).getByRole('button', {name: group})).toBeTruthy();
    }
    expect(screen.getByRole('tab', {name: '首页'}).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('button', {name: /任务通知/})).toBeTruthy();
    expect(screen.getByRole('button', {name: /全局提醒/})).toBeTruthy();
    expect(screen.getByRole('button', {name: '打开账号菜单'})).toBeTruthy();
    expect(screen.getByRole('button', {name: '新建订单'})).toBeTruthy();
    expect(screen.getByRole('button', {name: '导出订单'})).toBeTruthy();
    expect(footerButton('系统设置')).toBeTruthy();
});

it('全局 dev 为真时用顶层浮层显示每个插件的完整边框与归属角标', async () => {
    await shutdown();
    (globalThis as DevGlobal).dev = true;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 120,
        height: 32,
        right: 120,
        bottom: 32,
        toJSON: () => ({}),
    } as DOMRect);

    await boot('/');

    const anchors = [...document.querySelectorAll<HTMLElement>('[data-forma-slot-anchor]')];
    expect(anchors.length).toBeGreaterThan(0);
    expect(anchors.every(anchor => anchor.style.display === 'contents')).toBe(true);
    expect(anchors.some(anchor => (
        anchor.getAttribute('data-forma-slot') === 'overlays' &&
        anchor.getAttribute('data-forma-component') === 'order-detail'
    ))).toBe(true);

    const layers = [...document.querySelectorAll<HTMLElement>('[data-forma-slot-debug-layer]')];
    expect(layers.length).toBeGreaterThan(0);
    expect(layers.every(layer => layer.style.pointerEvents === 'none')).toBe(true);
    expect(layers.every(layer => layer.style.zIndex === '40')).toBe(true);

    const frames = [...document.querySelectorAll<HTMLElement>('[data-forma-slot-debug]')];
    expect(frames).toHaveLength(19);
    const chips = frames.map(frame => frame.querySelector<HTMLElement>('[data-forma-slot-label]')!);
    const shortLabels = chips.map(chip => chip.textContent);
    expect(shortLabels).toEqual(expect.arrayContaining(['APP', 'HP', 'HK', 'HT', 'HS', 'HRO', 'WS', 'FP', 'GS', 'WM', 'QA', 'WT', 'TN', 'GR', 'AM', 'DOC', 'LS', 'GL', 'TS']));
    const fullLabels = chips.map(chip => chip.getAttribute('data-full-label'));
    expect(fullLabels).toContain('app · root');
    expect(fullLabels).toContain('home-page · page');
    expect(fullLabels).toContain('home-kpis · home-kpis');
    expect(fullLabels).toContain('home-trend · home-trend');
    expect(fullLabels).toContain('home-status · home-status');
    expect(fullLabels).toContain('home-recent-orders · home-recent-orders');
    expect(fullLabels).toContain('workspace-switcher · sidebar-top');
    expect(fullLabels).toContain('fulfilment-pulse · sidebar-insights');
    expect(fullLabels).toContain('global-search · topbar-actions');
    expect(fullLabels).toContain('workspace-menu · sidebar-menu');
    expect(fullLabels).toContain('docs · sidebar-menu');
    expect(fullLabels).toContain('locale-switch · topbar-actions');
    expect(fullLabels).toContain('github-link · topbar-actions');
    expect(fullLabels).toContain('theme-switch · topbar-actions');
    expect(fullLabels).toContain('quick-actions · sidebar-footer');
    expect(fullLabels).toContain('workspace-tabs · topbar-tabs');
    expect(fullLabels).toContain('task-notifications · topbar-actions');
    expect(fullLabels).toContain('global-reminders · topbar-actions');
    expect(fullLabels).toContain('account-menu · topbar-account');
    expect(frames.every(frame => frame.style.outline.includes('solid'))).toBe(true);
    expect(frames.map(frame => frame.getAttribute('data-forma-slot'))).toContain('sidebar-menu');
    expect(frames.map(frame => frame.getAttribute('data-forma-slot'))).toContain('sidebar-top');
    expect(frames.map(frame => frame.getAttribute('data-forma-slot'))).toContain('sidebar-insights');

    act(() => forma.root.business.orderDetail?.open('A-001'));
    const drawer = await screen.findByRole('dialog', {name: '订单详情'});
    expect(drawer.className).toContain('z-50');
    expect(Number(layers[0]!.style.zIndex)).toBeLessThan(50);
});

it('侧边导航进入订单列表，可搜索、筛选并打开和关闭详情抽屉', async () => {
    navigateFromMenu('订单管理', '订单列表');

    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    expect(await screen.findByRole('heading', {name: '全部订单'})).toBeTruthy();
    expect(screen.queryByRole('heading', {level: 1, hidden: true})).toBeNull();
    expect(screen.queryByText(/查看并管理全部订单/)).toBeNull();
    expect(screen.getByRole('button', {name: '导出 CSV'})).toBeTruthy();
    expect(orderRows().map(item => item.getAttribute('aria-label'))).toEqual([
        '订单 A-001', '订单 A-002', '订单 A-003', '订单 A-004',
        '订单 A-005', '订单 A-006', '订单 A-007', '订单 A-008',
    ]);

    const search = screen.getByPlaceholderText('搜索订单号或客户');
    fireEvent.change(search, {target: {value: '李四'}});
    await waitFor(() => {
        expect(orderRows().map(item => item.getAttribute('aria-label'))).toEqual(['订单 A-002']);
    });

    fireEvent.change(search, {target: {value: ''}});
    await waitFor(() => expect(orderRows()).toHaveLength(8));

    selectTab('待发货');
    await waitFor(() => {
        expect(orderRows().map(item => item.getAttribute('aria-label'))).toEqual(['订单 A-001', '订单 A-008']);
    });

    selectTab('全部');
    await waitFor(() => expect(orderRows()).toHaveLength(8));

    fireEvent.click(detailButton('A-001'));
    const dialog = await screen.findByRole('dialog', {name: '订单详情'});

    expect(window.location.pathname).toBe('/order');
    expect(dialog.textContent).toContain('A-001');
    expect(dialog.textContent).toContain('张三');
    expect(dialog.textContent).toContain('Forma 桌面收纳套装');
    expect(row('A-001').getAttribute('aria-current')).toBe('true');

    fireEvent.click(within(dialog).getByRole('button', {name: '关闭'}));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(window.location.pathname).toBe('/order');
    expect(row('A-001').getAttribute('aria-current')).toBeNull();
});

it('直接进入订单页只加载列表，不会自动打开详情浮层', async () => {
    await shutdown();

    await boot('/order');

    expect(imported.some(entry => entry.startsWith('/plugins/home-'))).toBe(false);
    expect(screen.getByRole('region', {name: '订单列表'})).toBeTruthy();
    expect(window.location.pathname).toBe('/order');
    expect(screen.queryByRole('dialog', {name: '订单详情'})).toBeNull();
    expect(screen.getByRole('tab', {name: '订单列表', hidden: true}).getAttribute('aria-selected')).toBe('true');
});

it('数据概览保留面包屑和模块状态，省去一级标题与页面介绍', async () => {
    navigateFromMenu('工作台', '数据概览');
    expect(await screen.findByText('运营台 / 数据概览')).toBeTruthy();
    expect(screen.queryByRole('heading', {level: 1, hidden: true})).toBeNull();
    expect(screen.queryByText(/汇总核心经营指标/)).toBeNull();
    expect(screen.getByRole('heading', {name: '数据概览模块尚未接入'})).toBeTruthy();
});

it('菜单二级入口进入演示占位页，页签可新增、关闭并回到相邻页签', async () => {
    navigateFromMenu('客户运营', '客户列表');
    await waitFor(() => expect(window.location.pathname).toBe('/customers'));
    expect(await screen.findByText('运营台 / 客户列表')).toBeTruthy();
    expect(screen.getByRole('heading', {name: '客户列表模块尚未接入'})).toBeTruthy();
    expect(within(screen.getByRole('tablist', {name: '页面标签'})).getAllByRole('tab').map(tab => tab.textContent?.trim())).toEqual(['首页', '客户列表']);
    expect(screen.getByRole('tab', {name: '客户列表'}).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('button', {name: '关闭 客户列表'}));
    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(screen.queryByRole('tab', {name: '客户列表'})).toBeNull();
    expect(screen.getByRole('tab', {name: '首页'}).getAttribute('aria-selected')).toBe('true');

    navigateFromMenu('订单管理', '订单列表');
    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    navigateFromMenu('客户运营', '客户列表');
    await waitFor(() => expect(window.location.pathname).toBe('/customers'));
    expect(within(screen.getByRole('tablist', {name: '页面标签'})).getAllByRole('tab').map(tab => tab.textContent?.trim())).toEqual(['首页', '订单列表', '客户列表']);

    fireEvent.click(screen.getByRole('button', {name: '关闭 客户列表'}));
    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    expect(screen.queryByRole('tab', {name: '客户列表'})).toBeNull();
    expect(screen.getByRole('tab', {name: '订单列表'}).getAttribute('aria-selected')).toBe('true');
});

it('任务通知可全部已读，全局提醒可全部完成并恢复示例数据', async () => {
    fireEvent.click(screen.getByRole('button', {name: '任务通知，2 条未读'}));
    expect(await screen.findByRole('heading', {name: '任务通知'})).toBeTruthy();
    expect(screen.getByText('订单 A-001 等待发货')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: '全部已读'}));
    await waitFor(() => expect(screen.getByRole('button', {name: '任务通知'})).toBeTruthy());
    expect(screen.queryByRole('button', {name: /条未读/})).toBeNull();
    expect(screen.getByRole('button', {name: '全部已读'}).hasAttribute('disabled')).toBe(true);

    fireEvent.click(screen.getByRole('button', {name: '任务通知'}));
    await waitFor(() => expect(screen.queryByRole('heading', {name: '任务通知'})).toBeNull());

    fireEvent.click(screen.getByRole('button', {name: '全局提醒，2 条待处理'}));
    expect(await screen.findByRole('heading', {name: '全局提醒'})).toBeTruthy();
    expect(screen.getByText('15:00 大促复盘会')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: '全部完成'}));
    await waitFor(() => expect(screen.getByText('所有提醒已处理')).toBeTruthy());
    expect(screen.getByRole('button', {name: '全局提醒'})).toBeTruthy();
    expect(screen.queryByRole('button', {name: /条待处理/})).toBeNull();

    fireEvent.click(screen.getByRole('button', {name: '恢复示例提醒'}));
    await waitFor(() => expect(screen.getByRole('button', {name: '全局提醒，2 条待处理'})).toBeTruthy());
    expect(screen.getByText('15:00 大促复盘会')).toBeTruthy();
});

it('账号菜单可导航到设置，退出登录打开本地演示弹窗', async () => {
    const trigger = screen.getByRole('button', {name: '打开账号菜单'});
    trigger.focus();
    fireEvent.keyDown(trigger, {key: 'ArrowDown'});

    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', {name: '个人资料'})).toBeTruthy();
    fireEvent.click(within(menu).getByRole('menuitem', {name: '偏好设置'}));
    await waitFor(() => expect(window.location.pathname).toBe('/settings'));
    expect(await screen.findByText('运营台 / 基础设置')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

    const triggerAgain = screen.getByRole('button', {name: '打开账号菜单'});
    triggerAgain.focus();
    fireEvent.keyDown(triggerAgain, {key: 'ArrowDown'});
    const secondMenu = await screen.findByRole('menu');
    fireEvent.click(within(secondMenu).getByRole('menuitem', {name: '退出登录'}));

    const dialog = await screen.findByRole('dialog', {name: '退出登录'});
    expect(dialog.textContent).toContain('本地演示环境');
    fireEvent.click(within(dialog).getByRole('button', {name: '知道了'}));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

it('底部快捷功能可新建演示订单并跳转订单列表', async () => {
    fireEvent.click(screen.getByRole('button', {name: '新建订单'}));
    const dialog = await screen.findByRole('dialog', {name: '新建订单'});

    fireEvent.change(within(dialog).getByLabelText('客户姓名'), {target: {value: '测试客户'}});
    fireEvent.change(within(dialog).getByLabelText('订单金额'), {target: {value: '199'}});
    fireEvent.click(within(dialog).getByRole('button', {name: '创建订单'}));

    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(orderRows()).toHaveLength(9));
    expect(orderRows()[0].getAttribute('aria-label')).toBe('订单 A-009');
    expect(orderRows()[0].textContent).toContain('测试客户');
    const pulse = screen.getByRole('region', {name: '履约摘要'});
    await waitFor(() => {
        expect(pulse.textContent).toContain('33%');
        expect(pulse.textContent).toContain('已完成 2/9');
    });

    fireEvent.click(footerButton('系统设置'));
    await waitFor(() => expect(window.location.pathname).toBe('/settings'));
    expect(await screen.findByText('运营台 / 基础设置')).toBeTruthy();

    act(() => services.router.push('/'));
    const recent = await screen.findByRole('region', {name: '最近订单'});
    expect(recent.textContent).toContain('测试客户');
    fireEvent.click(within(recent).getByRole('button', {name: '查看订单 A-009'}));
    const detail = await screen.findByRole('dialog', {name: '订单详情'});
    expect(detail.textContent).toContain('测试客户');
    expect(forma.root.get('store')?.get('orders')).toHaveLength(9);
});

it('侧边工作区切换器更新当前工作区', async () => {
    const trigger = screen.getByRole('button', {name: '切换工作区'});
    expect(trigger.textContent).toContain('华东运营中心');

    trigger.focus();
    fireEvent.keyDown(trigger, {key: 'ArrowDown'});
    fireEvent.click(await screen.findByRole('menuitem', {name: /华南增长组/}));

    await waitFor(() => {
        expect(screen.getByRole('button', {name: '切换工作区'}).textContent).toContain('华南增长组');
    });
});

it('侧边履约摘要汇总订单进度并可进入订单页', async () => {
    const pulse = screen.getByRole('region', {name: '履约摘要'});
    expect(pulse.textContent).toContain('38%');
    expect(pulse.textContent).toContain('已完成 2/8');

    fireEvent.click(within(pulse).getByRole('button', {name: '查看订单'}));
    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    expect(await screen.findByRole('region', {name: '订单列表'})).toBeTruthy();
});

it('全局搜索选择订单时只打开详情浮层，不改变 URL', async () => {
    fireEvent.click(screen.getByRole('button', {name: '全局搜索'}));
    const dialog = await screen.findByRole('dialog', {name: '全局搜索'});
    const input = within(dialog).getByRole('textbox', {name: '搜索页面或订单'});
    fireEvent.change(input, {target: {value: '李四'}});

    const result = await within(dialog).findByRole('button', {name: /A-002/});
    expect(result.textContent).toContain('李四');
    fireEvent.click(result);

    await waitFor(() => expect(screen.queryByRole('dialog', {name: '全局搜索'})).toBeNull());
    expect(window.location.pathname).toBe('/');
    const detail = await screen.findByRole('dialog', {name: '订单详情'});
    expect(detail.textContent).toContain('李四');
});

it('全局搜索支持 Cmd/Ctrl+K 打开并跳转页面', async () => {
    fireEvent.keyDown(window, {key: 'k', metaKey: true});
    const dialog = await screen.findByRole('dialog', {name: '全局搜索'});
    const input = within(dialog).getByRole('textbox', {name: '搜索页面或订单'});
    fireEvent.change(input, {target: {value: '客户'}});

    fireEvent.click(await within(dialog).findByRole('button', {name: /客户列表/}));
    await waitFor(() => expect(window.location.pathname).toBe('/customers'));
    expect(await screen.findByText('运营台 / 客户列表')).toBeTruthy();
});

it('页面切换时保留共享详情浮层、壳层与 Store', async () => {
    const initial = forma.getActiveRecords();
    const store = forma.root.get('store');
    const apply = vi.spyOn(forma, 'applyManifest');
    navigateFromMenu('订单管理', '订单列表');
    await screen.findByRole('heading', {name: '全部订单'});
    const list = forma.getActiveRecords().get('order-list')!;
    expect(forma.getActiveRecords().has('home-page')).toBe(false);
    expect(initial.get('home-kpis')!.fiber.isReady).toBe(false);
    expect(forma.slot.getSnapshot('home-kpis')).toHaveLength(0);
    expect(forma.slot.getSnapshot('page')).toHaveLength(1);
    expect(forma.getActiveRecords().get('app')).toBe(initial.get('app'));

    fireEvent.click(detailButton('A-001'));
    await screen.findByRole('dialog', {name: '订单详情'});
    act(() => forma.root.business.orderDetail?.open('A-002'));
    expect(window.location.pathname).toBe('/order');
    expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-002');
    expect(forma.getActiveRecords().get('order-list')).toBe(list);
    expect(apply).toHaveBeenCalledTimes(1);

    act(() => services.router.push('/'));
    await screen.findByRole('heading', {name: '最近订单', hidden: true});
    expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-002');
    expect(forma.slot.getSnapshot('overlays')).toHaveLength(1);
    expect(forma.slot.getSnapshot('order-actions')).toHaveLength(0);
    expect(list.fiber.isReady).toBe(false);
    expect(forma.getActiveRecords().get('workspace-tabs')).toBe(initial.get('workspace-tabs'));
    expect(forma.root.get('store')).toBe(store);
    expect(forma.getActiveRecords().get('home-page')!.fiber).not.toBe(initial.get('home-page')!.fiber);

    act(() => services.router.push('/order'));
    await screen.findByRole('heading', {name: '全部订单', hidden: true});
    expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-002');
    expect(forma.getActiveRecords().get('order-list')!.fiber).not.toBe(list.fiber);
    expect(apply.mock.calls.map(([value]) => (value as {revision: number}).revision)).toEqual([3, 4, 5]);
});

it('React Router 页面变化与订单详情浮层相互独立', async () => {
    await act(async () => { await router.navigate('/order'); });
    const search = await screen.findByPlaceholderText('搜索订单号或客户') as HTMLInputElement;
    const apply = vi.spyOn(forma, 'applyManifest');
    fireEvent.change(search, {target: {value: '李四'}});
    act(() => forma.root.business.orderDetail?.open('A-001'));
    await waitFor(() => expect(screen.getByRole('dialog').textContent).toContain('张三'));
    await act(async () => { await router.navigate('/order?from=menu'); });
    expect(screen.getByRole('dialog').textContent).toContain('张三');
    expect(forma.root.business.orderDetail?.getCurrent()).toBe('A-001');
    await act(async () => { await router.navigate('/order?from=menu'); });
    expect(screen.getByPlaceholderText('搜索订单号或客户')).toBe(search);
    expect(search.value).toBe('李四');
    expect(screen.getByRole('dialog').textContent).toContain('张三');
    expect(apply).not.toHaveBeenCalled();
});

it('同一轮快速切页只应用最后一份清单，销毁后不再监听路由', async () => {
    const apply = vi.spyOn(forma, 'applyManifest');
    act(() => {
        services.router.push('/order');
        services.router.push('/settings');
    });
    await screen.findByText('运营台 / 基础设置');
    expect(imported.filter(entry => entry.startsWith('/plugins/order-'))).toEqual(['/plugins/order-detail/1.1.0/index.js']);
    expect(forma.getActiveRecords().has('placeholder')).toBe(true);
    expect(apply).toHaveBeenCalledTimes(1);
    router.dispose();
    window.history.replaceState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(router.state.location.pathname).toBe('/settings');
    expect(apply).toHaveBeenCalledTimes(1);
});

it('导航先完成，页面插件加载期间可继续切页，迟到的插件不会覆盖当前页面', async () => {
    const system = (globalThis as unknown as {System: {import(url: string): Promise<unknown>}}).System;
    let finish!: (value: unknown) => void;
    const pending = new Promise<unknown>(resolve => { finish = resolve; });
    const load = vi.spyOn(system, 'import').mockReturnValueOnce(pending);
    const menu = nav();

    try {
        act(() => services.router.push('/customers'));
        await waitFor(() => expect(load).toHaveBeenCalled());
        expect(window.location.pathname).toBe('/customers');
        expect(router.state.navigation.state).toBe('idle');
        expect(screen.getByText('正在加载页面…')).toBeTruthy();
        expect(nav()).toBe(menu);
        act(() => services.router.push('/order'));
        await waitFor(() => expect(window.location.pathname).toBe('/order'));
    } finally {
        finish(placeholder);
    }

    await screen.findByRole('heading', {name: '全部订单'});
    expect(forma.getActiveRecords().has('placeholder')).toBe(false);
    expect(nav()).toBe(menu);
});

it('页面入口失败时保留导航，可重试当前清单并清除告警', async () => {
    const system = (globalThis as unknown as {System: {import(url: string): Promise<unknown>}}).System;
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(system, 'import').mockRejectedValueOnce(new Error('入口暂不可用'));
    act(() => services.router.push('/customers'));
    expect((await screen.findByRole('alert')).textContent).toContain('入口暂不可用');
    expect(nav()).toBeTruthy();
    expect(log).toHaveBeenCalledWith(expect.stringContaining('placeholder@1.0.0'), expect.any(Error));
    fireEvent.click(screen.getByRole('button', {name: '重试'}));
    await screen.findByText('运营台 / 客户列表');
    expect(screen.queryByRole('alert')).toBeNull();
});

it('React Router 重新验证不触发清单装卸，也不重置当前页面', async () => {
    navigateFromMenu('订单管理', '订单列表');
    await screen.findByRole('heading', {name: '全部订单'});
    const rootRegistration = forma.slot.getSnapshot('root')[0];
    const menuRegistration = forma.slot.getSnapshot('sidebar-menu')[0];
    const listRegistration = forma.slot.getSnapshot('page')[0];
    const detailRegistration = forma.slot.getSnapshot('overlays')[0];

    const apply = vi.spyOn(forma, 'applyManifest');
    await act(async () => { await router.revalidate(); });
    expect(apply).not.toHaveBeenCalled();

    expect(forma.slot.getSnapshot('root')[0]).toBe(rootRegistration);
    expect(forma.slot.getSnapshot('sidebar-menu')[0]).toBe(menuRegistration);
    expect(forma.slot.getSnapshot('page')[0]).toBe(listRegistration);
    expect(forma.slot.getSnapshot('overlays')[0]).toBe(detailRegistration);
    await waitFor(() => expect(window.location.pathname).toBe('/order'));
    expect(screen.getByRole('heading', {name: '全部订单'})).toBeTruthy();
});

it('dispose 后释放全部插件并卸载实际后台', async () => {
    await act(async () => {
        await forma.dispose();
    });

    for (const name of ['root', 'sidebar-menu', 'sidebar-footer', 'topbar-tabs', 'topbar-actions', 'topbar-account', 'page', 'overlays']) {
        expect(forma.slot.getSnapshot(name)).toHaveLength(0);
    }
    await waitFor(() => expect(screen.queryByRole('navigation', {name: '主导航'})).toBeNull());
    expect(screen.queryByRole('region', {name: '关键指标'})).toBeNull();
    expect(screen.queryByRole('button', {name: '打开账号菜单'})).toBeNull();
});

it('清单失败结果在页面上显示为带 logicalId 与版本的告警', () => {
    cleanup();
    const failure: ManifestFailure = {
        logicalId: 'app',
        action: 'install',
        phase: 'activate',
        target: {
            name: 'app',
            version: '1.0.0',
            entry: 'https://app.test/plugins/app/1.0.0/index.js',
        },
        error: new Error('app apply failed'),
    };

    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ManifestAlert failures={[failure]} retry={vi.fn()} />);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('app@1.0.0'), failure.error);

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Failed to apply manifest');
    expect(alert.textContent).toContain('Retry');
    expect(alert.textContent).toContain('app');
    expect(alert.textContent).toContain('1.0.0');
    expect(alert.textContent).toContain('activate');
    expect(alert.textContent).toContain('https://app.test/plugins/app/1.0.0/index.js');
    expect(alert.textContent).toContain('app apply failed');
});

it('GitHub 顶栏插件在新标签页打开项目仓库', () => {
    const link = screen.getByRole('link', {name: '在 GitHub 上查看 Forma 源码'});
    expect(link.getAttribute('href')).toBe('https://github.com/geek-lu/Forma');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
});

it('文档菜单进入 Markdown 阅读页并支持前后篇导航', async () => {
    const docsNav = screen.getByRole('navigation', {name: '文档导航'});
    expect(within(docsNav).getByRole('button', {name: '文档'}).getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(within(docsNav).getByRole('button', {name: '快速开始'}));

    await waitFor(() => expect(window.location.pathname).toBe('/docs/quick-start'));
    expect(await screen.findByRole('heading', {level: 1, name: '快速开始'})).toBeTruthy();
    expect(within(docsNav).getByRole('button', {name: '快速开始'}).getAttribute('aria-current')).toBe('page');
    expect(within(docsNav).getByRole('button', {name: '项目介绍'}).getAttribute('aria-current')).toBeNull();
    expect(screen.getAllByRole('button', {name: '复制代码'}).length).toBeGreaterThan(0);
    expect(screen.getByRole('tab', {name: '文档'}).getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getAllByRole('link', {name: '接入你的项目'})[0]!);
    await waitFor(() => expect(window.location.pathname).toBe('/docs/installation'));
    expect(await screen.findByRole('heading', {level: 1, name: '接入你的项目'})).toBeTruthy();
    expect(document.querySelector('.forma-code code.hljs')).toBeTruthy();
    expect(document.querySelectorAll('.forma-code [class*="hljs-"]').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', {name: /上一篇/}));
    await waitFor(() => expect(window.location.pathname).toBe('/docs/quick-start'));
    expect(await screen.findByRole('heading', {level: 1, name: '快速开始'})).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: /下一篇/}));
    await waitFor(() => expect(window.location.pathname).toBe('/docs/installation'));
    expect(await screen.findByRole('heading', {level: 1, name: '接入你的项目'})).toBeTruthy();
    expect(within(docsNav).getByRole('button', {name: '接入你的项目'}).getAttribute('aria-current')).toBe('page');
    expect(screen.getAllByRole('tab').filter(tab => tab.textContent?.trim() === '文档')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', {name: /上一篇/}));
    await waitFor(() => expect(window.location.pathname).toBe('/docs/quick-start'));
    expect(await screen.findByRole('heading', {level: 1, name: '快速开始'})).toBeTruthy();
});

it('中英文切换即时更新站点与文档，并在重新启动后保持选择', async () => {
    fireEvent.click(within(screen.getByRole('navigation', {name: '文档导航'})).getByRole('button', {name: '快速开始'}));
    expect(await screen.findByRole('heading', {level: 1, name: '快速开始'})).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: '切换为英文'}));
    expect(await screen.findByRole('heading', {level: 1, name: 'Quick Start'})).toBeTruthy();
    expect(screen.getByRole('navigation', {name: 'Main navigation'})).toBeTruthy();
    expect(screen.getByRole('navigation', {name: 'Documentation'})).toBeTruthy();
    expect(within(screen.getByRole('navigation', {name: 'Main navigation'})).getByRole('button', {name: 'Workspace'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Next: Use in Your Project'})).toBeTruthy();
    expect(screen.getByRole('link', {name: 'View Forma source on GitHub'})).toBeTruthy();
    expect(screen.getByRole('tab', {name: 'Docs'}).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('complementary', {name: 'Sidebar'}).textContent).not.toMatch(/[一-龥]/);
    expect(document.querySelector('header')?.textContent?.replace('中/EN', '')).not.toMatch(/[一-龥]/);
    expect(window.localStorage.getItem('forma.locale')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Forma Operations');

    await shutdown();
    await boot('/docs/quick-start', 'en');
    expect(await screen.findByRole('heading', {level: 1, name: 'Quick Start'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Switch to Chinese'})).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');

    fireEvent.click(screen.getByRole('button', {name: 'Switch to Chinese'}));
    await waitFor(() => expect(screen.getByRole('heading', {level: 1, name: '快速开始'})).toBeTruthy());
    expect(screen.getByRole('navigation', {name: '主导航'})).toBeTruthy();
    expect(window.localStorage.getItem('forma.locale')).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(document.title).toBe('Forma 运营台');
});

it('没有保存过语言选择时默认英文，并可切换为中文', async () => {
    await shutdown();
    window.localStorage.clear();
    await boot('/', 'en');

    expect(screen.getByRole('button', {name: 'Switch to Chinese'})).toBeTruthy();
    expect(screen.getByRole('navigation', {name: 'Main navigation'})).toBeTruthy();
    expect(screen.getByRole('heading', {name: 'Recent orders'})).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Forma Operations');

    fireEvent.click(screen.getByRole('button', {name: 'Switch to Chinese'}));
    await waitFor(() => expect(screen.getByRole('button', {name: '切换为英文'})).toBeTruthy());
    expect(await screen.findByRole('heading', {name: '最近订单'})).toBeTruthy();
    expect(window.localStorage.getItem('forma.locale')).toBe('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(document.title).toBe('Forma 运营台');
});

it('主题插件切换深浅色、同步根元素状态并在重新启动后保持选择', async () => {
    const root = document.documentElement;
    expect(root.classList.contains('dark')).toBe(false);
    expect(root.style.colorScheme).toBe('light');
    expect(screen.getByRole('button', {name: '切换为深色'})).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: '切换为深色'}));
    await waitFor(() => expect(root.classList.contains('dark')).toBe(true));
    expect(root.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem('forma.theme')).toBe('dark');
    expect(screen.getByRole('button', {name: '切换为浅色'})).toBeTruthy();

    await shutdown();
    await boot('/');
    expect(root.classList.contains('dark')).toBe(true);
    expect(root.style.colorScheme).toBe('dark');
    expect(screen.getByRole('button', {name: '切换为浅色'})).toBeTruthy();

    fireEvent.click(screen.getByRole('button', {name: '切换为浅色'}));
    await waitFor(() => expect(root.classList.contains('dark')).toBe(false));
    expect(root.style.colorScheme).toBe('light');
    expect(window.localStorage.getItem('forma.theme')).toBe('light');
    expect(screen.getByRole('button', {name: '切换为深色'})).toBeTruthy();
});

it('文档目录的全部章节都可直接打开', async () => {
    const chapters = [
        ['introduction', '项目介绍'],
        ['quick-start', '快速开始'],
        ['installation', '接入你的项目'],
        ['architecture', '架构与核心概念'],
        ['manifests', 'Manifest 与加载'],
        ['plugins', '开发插件'],
        ['services', '服务与业务接口'],
        ['deploy', '构建与部署'],
        ['faq', '常见问题'],
    ] as const;
    const docsNav = screen.getByRole('navigation', {name: '文档导航'});
    for (const [slug, title] of chapters) {
        fireEvent.click(within(docsNav).getByRole('button', {name: title}));
        await waitFor(() => expect(window.location.pathname).toBe('/docs/' + slug));
        expect(await screen.findByRole('heading', {level: 1, name: title})).toBeTruthy();
    }
    expect(screen.getByRole('link', {name: '在 GitHub 上查看 Forma 源码'})).toBeTruthy();
});

it('英文模式覆盖首页、订单列表与订单详情的核心界面', async () => {
    fireEvent.click(screen.getByRole('button', {name: '切换为英文'}));
    expect(await screen.findByRole('region', {name: 'Key Metrics'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Switch to dark mode'})).toBeTruthy();
    expect(screen.getByRole('heading', {name: 'Recent orders'})).toBeTruthy();
    expect(screen.getByRole('heading', {name: 'Order status distribution'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'View Orders'})).toBeTruthy();

    act(() => services.router.push('/order'));
    expect(await screen.findByRole('heading', {name: 'All orders'})).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Export CSV'})).toBeTruthy();
    expect(screen.getByPlaceholderText('Search by order number or customer')).toBeTruthy();
    const firstOrder = document.querySelector<HTMLElement>('[aria-label="Order A-001"]');
    if (!firstOrder) throw new Error('找不到英文订单行 A-001');
    fireEvent.click(within(firstOrder).getByRole('button', {name: 'Details'}));
    const dialog = await screen.findByRole('dialog', {name: 'Order details'});
    expect(within(dialog).getByRole('button', {name: 'Close'})).toBeTruthy();
    expect(screen.getByRole('tab', {name: 'Orders', hidden: true}).getAttribute('aria-selected')).toBe('true');
});
