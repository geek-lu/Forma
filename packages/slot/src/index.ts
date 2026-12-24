/**
 * [INPUT]: 依赖 SlotRegistry 与 SlotService 的公开模块
 * [OUTPUT]: 汇总导出 @forma-mf/slot 的注册表、服务、类型和清理契约
 * [POS]: @forma-mf/slot 的唯一公共入口，隐藏内部实现文件边界
 */

export * from './slot-registry.js';
export * from './slot-service.js';
