/**
 * [INPUT]: 依赖 placeholder.json、@forma-mf/react 的 Manifest 与 Slot
 * [OUTPUT]: 导出 Placeholder，为未接入模块与未知路径提供插件挂载位置
 * [POS]: React Router 的未接入模块与未知路径页面，业务界面由远程插件提供
 */

import {Manifest, Slot} from '@forma-mf/react';
import {manifestUI} from './manifest-ui';

const load = async () => (await import('../manifests/placeholder.json')).default;

export default function Placeholder() {
    return (
        <Manifest load={load} {...manifestUI}>
            <Slot name="page" />
        </Manifest>
    );
}
