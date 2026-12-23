/**
 * [INPUT]: 接收 Radix Avatar 属性
 * [OUTPUT]: 导出 shadcn 风格 Avatar 家族
 * [POS]: 共享 UI 的头像与文字回退
 */

import type {ComponentProps} from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import {cn} from './lib/utils';

function Avatar({className, ...props}: ComponentProps<typeof AvatarPrimitive.Root>) {
    return (
        <AvatarPrimitive.Root
            data-slot="avatar"
            className={cn('relative flex size-8 shrink-0 overflow-hidden rounded-full', className)}
            {...props}
        />
    );
}

function AvatarImage({className, ...props}: ComponentProps<typeof AvatarPrimitive.Image>) {
    return (
        <AvatarPrimitive.Image
            data-slot="avatar-image"
            className={cn('aspect-square size-full object-cover', className)}
            {...props}
        />
    );
}

function AvatarFallback({className, ...props}: ComponentProps<typeof AvatarPrimitive.Fallback>) {
    return (
        <AvatarPrimitive.Fallback
            data-slot="avatar-fallback"
            className={cn('flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground', className)}
            {...props}
        />
    );
}

export {Avatar, AvatarImage, AvatarFallback};
