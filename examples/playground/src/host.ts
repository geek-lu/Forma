/**
 * [INPUT]: 依赖浏览器地址与 SystemJS 远程入口
 * [OUTPUT]: 提供入口策略和 importModule
 * [POS]: 宿主的远程插件加载配置
 */

export {importRemoteModule as importModule} from './remote';

export const entryPolicy = {
    baseUrl: new URL('.', document.baseURI).href,
    allowedOrigins: [location.origin],
};
