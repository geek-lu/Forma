/**
 * [INPUT]: 依赖 React Context、Slot 只读接口与 Loader 的清单提交契约
 * [OUTPUT]: 提供 FormaProvider、FormaProviderProps 和包内的插槽及清单上下文
 * [POS]: React 适配器的宿主入口，同时支持仅渲染插槽的用法
 */

import {createContext, useContext, useMemo, type ReactNode} from 'react';
import type {Loader, Manifest} from '@forma-mf/loader';
import type {ISlotService} from '@forma-mf/slot';

type SlotReader = Pick<ISlotService, 'getSnapshot' | 'subscribe'>;
type Host = Pick<Loader, 'applyManifest'> & {slot: SlotReader};
type Scope = {forma: Host; plugins: Manifest['plugins']};

const SlotContext = createContext<SlotReader | undefined>(undefined);
export const ManifestContext = createContext<Scope | undefined>(undefined);

export type FormaProviderProps = {children?: ReactNode} & (
    | {forma: Host; slot?: never}
    | {slot: SlotReader; forma?: never}
);

export function FormaProvider({forma, slot, children}: FormaProviderProps) {
    const scope = useMemo(() => forma && {forma, plugins: {}}, [forma]);
    return (
        <SlotContext.Provider value={forma?.slot ?? slot}>
            <ManifestContext.Provider value={scope}>{children}</ManifestContext.Provider>
        </SlotContext.Provider>
    );
}

export function useSlotService(): SlotReader {
    const slot = useContext(SlotContext);
    if (!slot) throw new Error('Slot 必须在 FormaProvider 内使用');
    return slot;
}
