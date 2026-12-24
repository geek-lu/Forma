/**
 * [INPUT]: 依赖 home.json、@forma-mf/react 的 Manifest 与 Slot
 * [OUTPUT]: 导出 Home，为首页提供插件挂载位置
 * [POS]: React Router 的首页页面，业务界面由远程插件提供
 */

import {Manifest, Slot} from '@forma-mf/react';
import home from '../manifests/home.json';
import {manifestUI} from './manifest-ui';

export default function Home() {
    return (
        <Manifest value={home} {...manifestUI}>
            <Slot name="page" />
        </Manifest>
    );
}
