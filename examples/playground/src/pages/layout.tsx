/**
 * [INPUT]: 依赖 shared.json、Manifest、root/overlays 插槽与 React Router 的 Outlet
 * [OUTPUT]: 导出 Layout，在常驻布局内展示子页面和全局浮层
 * [POS]: 宿主顶层布局，负责挂载共享插件
 */

import {Manifest, Slot} from '@forma-mf/react';
import {Outlet} from 'react-router';
import shared from '../manifests/shared.json';
import {manifestUI} from './manifest-ui';

export default function Layout() {
    return (
        <Manifest value={shared} {...manifestUI}>
            <Slot name="root">
                <Outlet />
            </Slot>
            <Slot name="overlays" />
        </Manifest>
    );
}
