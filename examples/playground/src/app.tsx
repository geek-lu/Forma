/**
 * [INPUT]: 依赖 React Router 路由类型、布局与页面组件
 * [OUTPUT]: 导出 routes，声明路径与组件的对应关系
 * [POS]: 宿主路由表，浏览器入口与集成测试共用
 */

import type {RouteObject} from 'react-router';
import Layout from './pages/layout';
import Home from './pages/home';
import Order from './pages/order';
import Placeholder from './pages/placeholder';

export const routes: RouteObject[] = [
    {
        element: <Layout />,
        children: [
            {index: true, element: <Home />},
            {path: 'order', element: <Order />},
            {path: '*', element: <Placeholder />},
        ],
    },
];
