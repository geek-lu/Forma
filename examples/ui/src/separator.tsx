/**
 * [INPUT]: 接收 Radix Separator 属性
 * [OUTPUT]: 导出 shadcn 风格 Separator
 * [POS]: 共享 UI 的分隔线
 */

import type {ComponentProps} from 'react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import {cn} from './lib/utils';

function Separator({
    className,
    orientation = 'horizontal',
    decorative = true,
    ...props
}: ComponentProps<typeof SeparatorPrimitive.Root>) {
    return (
        <SeparatorPrimitive.Root
            data-slot="separator"
            decorative={decorative}
            orientation={orientation}
            className={cn(
                'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
                className,
            )}
            {...props}
        />
    );
}

export {Separator};
