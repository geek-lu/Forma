/**
 * [INPUT]: 依赖 orders.json、@forma-mf/react 的 Manifest 与 page 插槽
 * [OUTPUT]: 导出 Order，为订单列表提供插件挂载位置
 * [POS]: React Router 的订单列表页面，业务界面由远程插件提供
 */

import {Manifest, Slot} from '@forma-mf/react';
import {manifestUI} from './manifest-ui';

const load = async () => (await import('../manifests/orders.json')).default;

export default function Order() {
    return (
        <Manifest load={load} {...manifestUI}>
            <Slot name="page" />
        </Manifest>
    );
}
