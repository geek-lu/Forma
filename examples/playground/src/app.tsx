/**
 * [INPUT]: 依赖宿主插槽服务、React Router 路由类型、布局、订单、占位与文档页面组件
 * [OUTPUT]: 导出 createRoutes，让首页、订单与兜底路由共享 page 插槽，文档路由独立挂载
 * [POS]: 宿主路由表，浏览器入口与集成测试共用；文档内容由 shared.json 中的 docs 插件提供
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import type {ISlotService} from '@forma-mf/slot';
import type {RouteObject} from 'react-router';
import Layout, {PageLayout} from './pages/layout';
import Home from './pages/home';
import Order from './pages/order';
import Placeholder from './pages/placeholder';
import Docs from './pages/docs';

export function createRoutes(slot: ISlotService): RouteObject[] {
    return [
        {
            element: <Layout />,
            children: [
                {path: 'docs', element: <Docs />},
                {path: 'docs/:slug', element: <Docs />},
                {
                    element: <PageLayout slot={slot} />,
                    children: [
                        {index: true, element: <Home />},
                        {path: 'order', element: <Order />},
                        {path: '*', element: <Placeholder />},
                    ],
                },
            ],
        },
    ];
}
