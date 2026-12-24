/**
 * [INPUT]: 汇总 Tailwind + shadcn 风格的共享组件、工具与图标
 * [OUTPUT]: 提供宿主与远程插件共享的 UI 契约
 * [POS]: @forma-example/ui 的唯一公共入口；由宿主打包并经 SystemJS 共享
 */

export {cn} from './lib/utils';
export {Button, buttonVariants, type ButtonProps} from './button';
export {Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent} from './card';
export {Input} from './input';
export {Badge, badgeVariants, type BadgeProps} from './badge';
export {Tabs, TabsList, TabsTrigger, TabsContent} from './tabs';
export {
    DropdownMenu,
    DropdownMenuPortal,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from './dropdown-menu';
export {Popover, PopoverTrigger, PopoverContent, PopoverAnchor} from './popover';
export {Avatar, AvatarImage, AvatarFallback} from './avatar';
export {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
    DialogTrigger,
} from './dialog';
export {
    Sheet,
    SheetTrigger,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetFooter,
    SheetTitle,
    SheetDescription,
    SheetOverlay,
    SheetPortal,
} from './sheet';
export {Separator} from './separator';
export {Skeleton} from './skeleton';
export {Alert, AlertTitle, AlertDescription} from './alert';
export * from './icons';
export * from './lucide-icons';
export * from './i18n';
