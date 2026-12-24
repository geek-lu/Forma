/**
 * [INPUT]: 依赖订单领域 order-detail 公开的 Order 类型和 @forma-mf/service 的 Store
 * [OUTPUT]: 为每个宿主创建持有独立演示订单快照的 Store
 * [POS]: 运营台演示数据入口，供服务装配和订单集成测试共用
 */

import {createStore} from '@forma-mf/service';
import type {Order} from '../../../plugins/orders/order-detail/src';

const seedOrders: Order[] = [
    {
        orderNumber: 'A-001',
        customer: '张三',
        amount: 1280,
        status: '待发货',
        email: 'zhangsan@example.com',
        phone: '138 **** 1024',
        createdAt: '2026-12-22T09:42:00+08:00',
        payment: '微信支付',
        address: '上海市浦东新区张江路 88 号 6 栋 1203 室',
        note: '工作日送达，签收前请电话联系。',
        items: [
            {name: 'Forma 桌面收纳套装', sku: 'FRM-001', quantity: 2, price: 420},
            {name: '亚克力展示架', sku: 'FRM-108', quantity: 1, price: 440},
        ],
    },
    {
        orderNumber: 'A-002',
        customer: '李四',
        amount: 2560,
        status: '已支付',
        email: 'lisi@example.com',
        phone: '139 **** 5521',
        createdAt: '2026-12-22T09:18:00+08:00',
        payment: '支付宝',
        address: '北京市朝阳区望京街 12 号院 3 号楼 802',
        note: '礼盒包装，附赠手写卡片。',
        items: [
            {name: '轻量通勤双肩包', sku: 'FRM-204', quantity: 1, price: 1680},
            {name: '防泼水收纳内胆', sku: 'FRM-219', quantity: 1, price: 880},
        ],
    },
    {
        orderNumber: 'A-003',
        customer: '王五',
        amount: 640,
        status: '已完成',
        email: 'wangwu@example.com',
        phone: '136 **** 9087',
        createdAt: '2026-12-21T18:26:00+08:00',
        payment: '微信支付',
        address: '杭州市西湖区文三路 478 号 2 单元 501',
        items: [
            {name: '玻璃质感随行杯', sku: 'FRM-311', quantity: 1, price: 640},
        ],
    },
    {
        orderNumber: 'A-004',
        customer: '陈晨',
        amount: 1899,
        status: '已发货',
        email: 'chenchen@example.com',
        phone: '137 **** 2146',
        createdAt: '2026-12-21T15:05:00+08:00',
        payment: '银联云闪付',
        address: '深圳市南山区科技园科苑路 15 号 A 座 1806',
        note: '放前台代收。',
        items: [
            {name: '桌面氛围灯 Pro', sku: 'FRM-402', quantity: 1, price: 1299},
            {name: '磁吸充电底座', sku: 'FRM-418', quantity: 1, price: 600},
        ],
    },
    {
        orderNumber: 'A-005',
        customer: '林夏',
        amount: 3299,
        status: '已完成',
        email: 'linxia@example.com',
        phone: '135 **** 6712',
        createdAt: '2026-12-21T11:34:00+08:00',
        payment: '支付宝',
        address: '成都市高新区天府三街 199 号 5 栋 2306',
        items: [
            {name: '人体工学办公椅', sku: 'FRM-508', quantity: 1, price: 2499},
            {name: '透气腰靠套装', sku: 'FRM-521', quantity: 1, price: 800},
        ],
    },
    {
        orderNumber: 'A-006',
        customer: '赵敏',
        amount: 899,
        status: '待付款',
        email: 'zhaomin@example.com',
        phone: '188 **** 4309',
        createdAt: '2026-12-20T20:17:00+08:00',
        payment: '微信支付',
        address: '南京市鼓楼区中山北路 105 号 1 幢 602',
        items: [
            {name: '便携桌面音箱', sku: 'FRM-603', quantity: 1, price: 899},
        ],
    },
    {
        orderNumber: 'A-007',
        customer: '周航',
        amount: 4680,
        status: '已支付',
        email: 'zhouhang@example.com',
        phone: '186 **** 1108',
        createdAt: '2026-12-20T14:52:00+08:00',
        payment: '对公转账',
        address: '苏州市工业园区星湖街 328 号 8 栋 1101',
        note: '企业采购，发票随货寄出。',
        items: [
            {name: '会议桌智能线盒', sku: 'FRM-702', quantity: 1, price: 3980},
            {name: '桌面理线套件', sku: 'FRM-716', quantity: 1, price: 700},
        ],
    },
    {
        orderNumber: 'A-008',
        customer: '苏禾',
        amount: 1288,
        status: '待发货',
        email: 'suhe@example.com',
        phone: '189 **** 2283',
        createdAt: '2026-12-20T10:08:00+08:00',
        payment: '微信支付',
        address: '武汉市洪山区珞喻路 726 号 4 栋 903',
        items: [
            {name: '香氛加湿器', sku: 'FRM-808', quantity: 1, price: 988},
            {name: '植物精油补充装', sku: 'FRM-812', quantity: 1, price: 300},
        ],
    },
];

export function createPlaygroundStore() {
    const store = createStore();
    store.set('orders', structuredClone(seedOrders));
    return store;
}
