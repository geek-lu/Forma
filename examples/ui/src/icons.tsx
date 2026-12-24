/**
 * [INPUT]: 接收 SVG 属性与图标路径
 * [OUTPUT]: 导出后台界面使用的线性图标组件
 * [POS]: 共享 UI 的本地线性图标子集，与 lucide-icons.ts 的显式别名共同导出
 */

import type {ReactNode, SVGProps} from 'react';

export type IconProps = SVGProps<SVGSVGElement>;

export function GithubIcon(props: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z" />
        </svg>
    );
}

function Icon({children, ...props}: IconProps & {children: ReactNode}) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            {children}
        </svg>
    );
}

export function HomeIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M3 10.8 12 3l9 7.8" />
            <path d="M5.5 9.5V21h13V9.5" />
            <path d="M9.5 21v-6h5v6" />
        </Icon>
    );
}

export function OrdersIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
            <path d="M9 8h6M9 12h6M9 16h3" />
        </Icon>
    );
}

export function SearchIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </Icon>
    );
}

export function ArrowRightIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </Icon>
    );
}

export function ArrowLeftIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M19 12H5M11 18l-6-6 6-6" />
        </Icon>
    );
}

export function ArrowUpRightIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M7 17 17 7M8 7h9v9" />
        </Icon>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M6 6l12 12M18 6 6 18" />
        </Icon>
    );
}

export function DownloadIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M12 3v12M7 10l5 5 5-5" />
            <path d="M4 20h16" />
        </Icon>
    );
}

export function CalendarIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M8 3v4M16 3v4M3 10h18" />
        </Icon>
    );
}

export function WalletIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v14H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" />
            <path d="M4 8h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4" />
            <circle cx="16" cy="12" r=".8" fill="currentColor" stroke="none" />
        </Icon>
    );
}

export function TruckIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" />
            <circle cx="7" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
        </Icon>
    );
}

export function UsersIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <circle cx="9" cy="8" r="3.5" />
            <path d="M2.5 20c.6-3.5 3.1-5.5 6.5-5.5s5.9 2 6.5 5.5" />
            <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.8c2 .8 3.2 2.5 3.5 5.2" />
        </Icon>
    );
}

export function TrendUpIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="m3 17 6-6 4 4 8-8" />
            <path d="M15 7h6v6" />
        </Icon>
    );
}

export function PackageIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="m12 3 9 5-9 5-9-5 9-5Z" />
            <path d="M3 8v8l9 5 9-5V8M12 13v8" />
        </Icon>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3.5 2" />
        </Icon>
    );
}

export function CheckIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="m5 12.5 4.5 4.5L19 7.5" />
        </Icon>
    );
}

export function SparklesIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
            <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
        </Icon>
    );
}

export function MailIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m4 7 8 6 8-6" />
        </Icon>
    );
}

export function PhoneIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M6.5 3.5 9 8 7.2 9.8c1 2.4 2.6 4 5 5L14 13l4.5 2.5-.8 4c-6.9.4-13.6-6.3-13.2-13.2l2-2.8Z" />
        </Icon>
    );
}

export function MapPinIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
            <circle cx="12" cy="9" r="2.5" />
        </Icon>
    );
}

export function CardIcon(props: IconProps) {
    return (
        <Icon {...props}>
            <rect x="2.5" y="5" width="19" height="14" rx="3" />
            <path d="M2.5 10h19M6 15h4" />
        </Icon>
    );
}
