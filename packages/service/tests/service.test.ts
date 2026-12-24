import {describe, expect, it, vi} from 'vitest';
import {Context} from 'cordis';
import {createHttp, createI18n, createStore, installServices} from '../src/index.js';

describe('@forma-mf/service', () => {
    it('按命名空间查找语言包，支持回退、插值和切换订阅', async () => {
        const i18n = createI18n({
            locale: 'zh-CN',
            fallbackLocale: 'en',
            resources: {
                en: {orders: {detail: {title: 'Order {{id}}'}}},
            },
        });
        i18n.register('orders', {
            'zh-CN': {detail: {title: '订单 {{id}}'}},
            en: {detail: {fallback: 'Fallback'}},
        });
        const listener = vi.fn();
        i18n.subscribe(listener);

        expect(i18n.t('orders.detail.title', {id: 'A-001'})).toBe('订单 A-001');
        expect(i18n.t('orders.detail.fallback')).toBe('Fallback');
        await i18n.setLocale('en');
        expect(i18n.locale()).toBe('en');
        expect(i18n.t('orders.detail.title', {id: 'A-001'})).toBe('Order A-001');
        expect(listener).toHaveBeenCalledTimes(1);
    });

    it('切换语言前等待宿主资源加载策略', async () => {
        const loaded: string[] = [];
        const i18n = createI18n({
            locale: 'en',
            load: async locale => {
                loaded.push(locale);
                return locale === 'ja' ? {orders: {detail: {title: '注文'}}} : undefined;
            },
        });

        await i18n.setLocale('ja');
        expect(loaded).toEqual(['ja']);
        expect(i18n.t('orders.detail.title')).toBe('注文');
    });

    it('leaves HTTP status and business response interpretation to interceptors', async () => {
        const requests: string[] = [];
        const http = createHttp({
            baseUrl: 'https://api.test/',
            requestInterceptors: [request => {
                request.headers.set('x-request', '1');
                return request;
            }],
            transport: async request => {
                requests.push(`${request.method} ${request.url} ${request.headers.get('x-request')}`);
                return {
                    status: 500,
                    statusText: 'Server Error',
                    headers: new Headers(),
                    data: {code: 'ORDER_BUSY'},
                };
            },
            responseInterceptors: [response => {
                if (response.status === 500) {
                    const data = response.data as {code: string};
                    return {businessCode: data.code};
                }
                return response;
            }],
        });

        await expect(http.get('/orders')).resolves.toEqual({businessCode: 'ORDER_BUSY'});
        expect(requests).toEqual(['GET https://api.test/orders 1']);
    });

    it('lets business code install a custom service into the Root Context', async () => {
        const root = new Context();
        installServices(root, {custom: {value: 42}});
        let received: unknown;
        const fiber = root.use({
            name: 'consumer',
            inject: ['custom'],
            apply(ctx) { received = ctx.get('custom'); },
        });
        await fiber;
        expect(received).toEqual({value: 42});
        await root.fiber.dispose();
    });

    it('stores values in stable namespaces and only notifies affected subscribers', () => {
        const store = createStore();
        const orders = store.namespace('orders');
        const users = store.namespace('users');
        const orderListener = vi.fn();
        const userListener = vi.fn();
        orders.subscribe(orderListener);
        users.subscribe(userListener);

        orders.set('A-001', {status: 'open'});
        expect(orderListener).toHaveBeenCalledTimes(1);
        expect(userListener).not.toHaveBeenCalled();
        expect(orders.get('A-001')).toEqual({status: 'open'});
        expect(store.get('orders.A-001')).toEqual({status: 'open'});
    });
});
