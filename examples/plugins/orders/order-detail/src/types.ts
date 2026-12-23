/**
 * [INPUT]: 依赖 Cordis Context 的模块扩展
 * [OUTPUT]: 声明订单、详情命令、配置与插件需要的宿主服务类型
 * [POS]: 订单详情插件的类型定义，消费方从插件入口导入公开类型
 */

import type {Context} from 'cordis';

export type OrderItem = {
    name: string;
    sku: string;
    quantity: number;
    price: number;
};

export type Order = {
    orderNumber: string;
    customer: string;
    amount: number;
    status: string;
    email?: string;
    phone?: string;
    createdAt?: string;
    payment?: string;
    address?: string;
    note?: string;
    items?: OrderItem[];
};

export type OrderDetailConfig = {
    apiBaseUrl: string;
};

export type OrderDetailService = {
    open(orderNumber: string): void;
    close(): void;
    getCurrent(): string | undefined;
    subscribe(listener: () => void): () => void;
};

declare module 'cordis' {
    interface Context {
        business: BusinessServices;
    }
    interface BusinessServices {
        orderDetail: OrderDetailService;
    }
}

export type DetailContext = Context & {
    http: {
        get<T>(url: string): Promise<T>;
    };
    store: {
        get<T>(key: string): T | undefined;
        set<T>(key: string, value: T): void;
        subscribe(listener: () => void): () => void;
    };
};
