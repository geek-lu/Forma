/**
 * [INPUT]: 接收插槽名称、值、排序权重、独占插槽配置和变化监听器
 * [OUTPUT]: 提供 createSlotRegistry、ISlotRegistry、SlotRegistration 与清理类型
 * [POS]: @forma-mf/slot 的纯数据层，不依赖 Cordis 或 React
 */

export type SlotRegistration<T = unknown> = Readonly<{
    id: string;
    value: T;
    order: number;
    sequence: number;
}>;

export type SlotOptions = {order?: number};
type Listener = () => void;

export type DisposeRegistration = () => void;
export type Unsubscribe = () => void;

const emptySnapshot: readonly SlotRegistration[] = Object.freeze([]);

export interface SlotRegistryProps {
    exclusive?: readonly string[];
}

export interface ISlotRegistry {
    register<T>(slotName: string, value: T, options?: SlotOptions): DisposeRegistration;
    getSnapshot(slotName: string): readonly SlotRegistration[];
    subscribe(slotName: string, listener: Listener): Unsubscribe;
}

class SlotRegistry implements ISlotRegistry {
    private readonly items = new Map<string, readonly SlotRegistration[]>();
    private readonly listeners = new Map<string, Set<Listener>>();
    private readonly exclusive: Set<string>;
    private sequence = 0;

    constructor(props: SlotRegistryProps = {}) {
        this.exclusive = new Set(props.exclusive ?? []);
    }

    register: ISlotRegistry['register'] = (slotName, value, options = {}) => {
        const current = this.getSnapshot(slotName);
        if (this.exclusive.has(slotName) && current.length > 0) {
            throw new Error(`${slotName} 不可重复`);
        }

        const sequence = this.sequence++;
        const registration = Object.freeze({
            id: `slot-${sequence}`,
            value,
            order: options.order ?? 0,
            sequence,
        });
        const items = [...current, registration].sort(
            (left, right) => right.order - left.order || left.sequence - right.sequence,
        );

        this.items.set(slotName, items);
        this.notify(slotName);

        const registrationId = registration.id;
        return () => {
            const current = this.getSnapshot(slotName);
            const remaining = current.filter(item => item.id !== registrationId);
            if (remaining.length === current.length) return;

            this.items.set(slotName, remaining);
            this.notify(slotName);
        };
    };

    getSnapshot: ISlotRegistry['getSnapshot'] = slotName => {
        return this.items.get(slotName) ?? emptySnapshot;
    };

    subscribe: ISlotRegistry['subscribe'] = (slotName, listener) => {
        let listeners = this.listeners.get(slotName);
        if (!listeners) {
            listeners = new Set();
            this.listeners.set(slotName, listeners);
        }
        listeners.add(listener);

        return () => {
            listeners.delete(listener);
            if (listeners.size === 0 && this.listeners.get(slotName) === listeners) {
                this.listeners.delete(slotName);
            }
        };
    };

    private notify(slotName: string) {
        this.listeners.get(slotName)?.forEach(listener => listener());
    }
}

export const createSlotRegistry = (props: SlotRegistryProps = {}): ISlotRegistry => {
    return new SlotRegistry(props);
};