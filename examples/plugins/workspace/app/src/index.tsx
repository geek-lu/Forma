/**
 * [INPUT]: 依赖 Cordis Context、@forma/slot 类型扩展和 AdminApp
 * [OUTPUT]: 导出 app 插件协议，激活时向 root 注册实际后台布局
 * [POS]: 工作台领域，app 远程插件入口，交由宿主 Cordis 管理生命周期
 */

import type {Context} from 'cordis';
import type {} from '@forma/slot';
import AdminApp from './App';

export const name = 'app';
export const inject = ['slot'];

export function apply(ctx: Context) {
    ctx.slot.register('root', Object.assign(AdminApp, {displayName: name}));
}
