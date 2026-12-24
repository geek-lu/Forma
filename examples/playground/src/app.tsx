/**
 * [INPUT]: 依赖 React Router 路由类型、布局、订单、占位与文档页面组件
 * [OUTPUT]: 导出 routes，声明首页、订单、文档与兜底路径的对应关系
 * [POS]: 宿主路由表，浏览器入口与集成测试共用；文档内容由 shared.json 中的 docs 插件提供
 */

import type {RouteObject} from 'react-router';
import Layout from './pages/layout';
import Home from './pages/home';
import Order from './pages/order';
import Placeholder from './pages/placeholder';
import Docs from './pages/docs';

export const routes: RouteObject[] = [
    {
        element: <Layout />,
        children: [
            {index: true, element: <Home />},
            {path: 'order', element: <Order />},
            {path: 'docs', element: <Docs />},
            {path: 'docs/:slug', element: <Docs />},
            {path: '*', element: <Placeholder />},
        ],
    },
];
