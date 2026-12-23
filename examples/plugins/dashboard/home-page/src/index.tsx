/**
 * [INPUT]: 依赖 Cordis Context、宿主注入的 slot/router 与 HomePage 视图
 * [OUTPUT]: 导出 home-page 插件协议，激活时向 page 插槽注册首页组件
 * [POS]: 数据看板领域，首页远程插件入口，首页内容与数据订阅不再属于 app 壳层
 */

import type {Context} from 'cordis';
import type {} from '@forma/slot';
import HomePage from './HomePage';

export const name = 'home-page';
export const inject = ['slot', 'router'];

export function apply(ctx: Context) {
    const {router} = ctx as Context & {router: {push(path: string): void}};
    const onViewOrders = () => router.push('/order');
    ctx.slot.register('page', Object.assign(() => <HomePage onViewOrders={onViewOrders} />, {displayName: name}));
}
