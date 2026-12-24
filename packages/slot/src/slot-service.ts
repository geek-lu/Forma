/**
 * [INPUT]: 依赖 Cordis Service、调用方的 ctx.effect、插槽配置和 createSlotRegistry
 * [OUTPUT]: 导出 SlotService、ISlotService，并扩展 Cordis Context.slot
 * [POS]: @forma-mf/slot 的生命周期接入层，把注册清理绑定到调用插件的 Fiber
 */

import {Service, type Context} from 'cordis';
import {
    createSlotRegistry,
    type ISlotRegistry,
    type SlotOptions,
    type SlotRegistryProps,
} from './slot-registry.js';

export interface ISlotService {
    name: string;
    getSnapshot: ISlotRegistry['getSnapshot'];
    subscribe: ISlotRegistry['subscribe'];
    register<T>(slotName: string, value: T, options?: SlotOptions): void;
}

declare module 'cordis' {
    interface Context {
        slot: ISlotService;
    }
}

export class SlotService extends Service implements ISlotService {
    private readonly slotRegistry: ISlotRegistry;
    readonly getSnapshot: ISlotRegistry['getSnapshot'];
    readonly subscribe: ISlotRegistry['subscribe'];

    constructor(ctx: Context, name: string, props: SlotRegistryProps = {}) {
        super(ctx, name);
        this.name = name;
        this.slotRegistry = createSlotRegistry(props);
        this.getSnapshot = this.slotRegistry.getSnapshot;
        this.subscribe = this.slotRegistry.subscribe;
    }

    register<T>(slotName: string, value: T, options?: SlotOptions) {
        this.ctx.effect(() => this.slotRegistry.register(slotName, value, options));
    }
}