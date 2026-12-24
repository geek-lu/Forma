/**
 * [INPUT]: 依赖 provider、manifest 与 slot 模块的组件和属性类型
 * [OUTPUT]: 导出 FormaProvider、Manifest、Slot 和对应的公开类型
 * [POS]: @forma-mf/react 的包入口，隔离内部上下文、读取 Hook 与错误边界
 */

export {FormaProvider, type FormaProviderProps} from './provider.js';
export {Manifest, type ManifestValue, type ManifestProps, type ManifestErrorProps} from './manifest.js';
export {Slot, type SlotProps} from './slot.js';
