# 宿主服务与业务服务

Forma 区分两类协作能力：宿主提供的**顶层服务**和插件提供的**业务服务**。顶层服务是基础设施，由宿主在启动时显式安装；业务服务是插件能力，通过 `ctx.provide` 发布，并自动收进 `ctx.business` 命名空间。

## 通过 installServices 显式安装顶层服务

`@forma-mf/service` 的 `installServices(root, bindings)` 接收 Root Context 和服务绑定对象，对每个绑定调用 `root.provide(name, value)`，并返回一个异步释放函数。释放函数是幂等的，按绑定的逆序释放服务。

```ts
import {createForma} from '@forma-mf/runtime';
import {createHttp, createStore, installLogger, installServices} from '@forma-mf/service';

const forma = createForma({importModule, entryPolicy});

const disposeLogger = installLogger(forma.root);
const disposeServices = installServices(forma.root, {
  http: createHttp({baseUrl: location.origin}),
  events: forma.root.events,
  store: createStore(),
});
```

`slot` 由 `createForma` 自动提供；`events` 与 `logger` 是 Cordis 内建服务，`logger` 由 `installLogger` 配置输出格式；HTTP、Store、Router 等由宿主显式安装。Playground 的完整装配见 `examples/playground/src/services.ts`。

Loader 默认把 `http`、`events`、`store`、`router`、`slot`、`logger` 视作顶层服务。若宿主安装了自定义顶层服务（例如 `auth`），并希望插件写 `inject: ['auth']` 后直接读取 `ctx.auth`，需要把它加入 `createForma` 的 `topLevelServices`。注意该选项会整体替换默认列表，仍要使用的默认名需要一起列出：

```ts
const forma = createForma({
  importModule,
  entryPolicy,
  topLevelServices: ['http', 'events', 'store', 'router', 'slot', 'logger', 'auth'],
});
```

## HTTP 服务 createHttp

`createHttp(options?)` 返回实现了 `request`、`get`、`post` 的服务。可选配置包括 `baseUrl`、`fetch`、`transport`、`requestInterceptors` 和 `responseInterceptors`。

```ts
import {createHttp} from '@forma-mf/service';

const http = createHttp({
  baseUrl: 'https://api.example.com/',
  requestInterceptors: [request => {
    request.headers.set('Authorization', 'Bearer token');
    return request;
  }],
  responseInterceptors: [response => {
    const body = response.data as {code: number; data: unknown};
    if (response.status >= 400 || body.code !== 0) {
      throw new Error('请求失败：' + response.status);
    }
    return {...response, data: body.data};
  }],
});

const orders = await http.get<Order[]>('/orders');
```

行为要点：

- 方法签名为 `request<T>(url, options?)`、`get<T>(url, options?)`、`post<T>(url, body?, options?)`，返回 Promise<T>。
- 默认 transport 使用传入的 `fetch` 或全局 `fetch`；它按响应 `content-type` 解析 JSON 或文本，204 的响应数据为 `null`，但**不会**因为非 2xx 状态码自动抛错。业务状态码和错误策略交给响应拦截器。
- 请求拦截器可以修改 `url`、`method`、`headers`、`body`、`signal` 并返回新请求；响应拦截器依次处理上一个结果。
- 如果拦截器返回的对象仍有 `status` 与 `data` 字段（即 `HttpResponse` 形状），最终 `request` 返回它的 `data`；否则直接返回拦截器结果。
- 可以传入自定义 `transport` 替换网络层，适合测试或非浏览器环境。

## 状态服务 createStore

`createStore()` 返回一个不依赖 React 的内存 Store：

| 方法 | 说明 |
| --- | --- |
| `get<T>(key)` | 读取值，不存在时返回 `undefined` |
| `set<T>(key, value)` | 写入值；与旧值满足 `Object.is` 时不通知订阅者 |
| `delete(key)` | 删除键；键不存在时不通知 |
| `subscribe(listener)` | 订阅当前前缀下的键变化，返回取消订阅函数 |
| `namespace(name)` | 创建共享底层数据、带 `name.` 前缀的命名空间 Store |
| `listenerCount()` | 统计当前前缀下注册的监听器数量 |

```ts
import {createStore} from '@forma-mf/service';

const store = createStore();
const orders = store.namespace('orders');

orders.set('A-001', {status: 'open'});
store.get('orders.A-001'); // {status: 'open'}

const stop = orders.subscribe(() => {
  console.log('订单数据变化');
});

store.set('users.1', {name: 'Ada'}); // 不会通知 orders 的订阅者
stop();
```

命名空间 Store 写入的实际键是 `orders.A-001`；它和根 Store 共享数据。订阅只会在写入或删除的完整键以订阅时前缀开头时触发。Playground 在 `examples/playground/src/data/orders.ts` 中创建订单 Store，并通过 `installServices` 以 `store` 名字安装，插件用 `inject: ['store']` 后读取 `ctx.store`。

## 日志工具 installLogger 与 createLogger

`installLogger(root, options?)` 给 Cordis 的 Root Logger 添加一个 exporter，决定日志如何输出。它不是“创建 logger 服务”：Cordis 已经内建 `ctx.logger`。返回值是一个无参释放函数。

```ts
import {createLogger, installLogger} from '@forma-mf/service';

const disposeLogger = installLogger(forma.root, {
  scope: 'host',
  colors: true,
  levels: {default: 3},
});

const log = createLogger({scope: 'host'}).child('orders');
log.info('loaded', {count: 3});
```

- `installLogger` 的选项：`scope`、`output`（默认 `console`）、`colors`、`levels`（传给 Cordis Logger 的级别表，默认 `{default: 3}`）。它通过 `root.logger.exporter(...)` 注册 exporter。
- `createLogger(options?)` 是可独立使用的轻量日志器，选项为 `scope`、`output`、`colors`（默认开启），提供 `debug`、`info`、`warn`、`error` 和 `child(scope)`。

## Router 服务契约

`router` **不是** `@forma-mf/service` 导出的实现，而是宿主提供的契约。Playground 在 `examples/playground/src/services.ts` 中用 `routerService(router, basename)` 把 React Router 适配成下面这个对象，再通过 `installServices` 以 `router` 名字安装：

```ts
type RouterService = {
  getPath(): string;
  getParam(name: string): string | undefined;
  push(path: string): void;
  replace(path: string): void;
  subscribe(listener: () => void): () => void;
};
```

| 成员 | 契约 |
| --- | --- |
| `getPath()` | 返回插件可见的当前应用路径加查询串；已剥离部署 basename，例如 `/Forma/order?page=2` 对应 `/order?page=2` |
| `getParam(name)` | 返回当前路由最后一个 match 中名为 `name` 的参数 |
| `push(path)` | 站内导航并入栈；`path` 是不含部署 basename 的应用路径；解析到其他 origin 时抛出 `Router 只允许站内导航`；路径相同且路由器空闲时忽略 |
| `replace(path)` | 与 `push` 相同，但替换当前历史记录 |
| `subscribe(listener)` | 在 `getPath()` 变化时通知监听器，返回取消订阅函数 |

插件不需要依赖 React Router 的类型，声明 `inject = ['router']` 并定义自己需要的接口即可。下面是一个注册到 Slot 的小组件，使用 `useSyncExternalStore` 订阅路由：

```tsx
import {useSyncExternalStore} from 'react';
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';

type RouterLike = {
  getPath(): string;
  push(path: string): void;
  subscribe(listener: () => void): () => void;
};

export const name = 'order-shortcut';
export const inject = ['slot', 'router'];

export function apply(ctx: Context & {router: RouterLike}) {
  function OrdersLink() {
    const path = useSyncExternalStore(
      ctx.router.subscribe,
      ctx.router.getPath,
      ctx.router.getPath,
    );
    return (
      <button type="button" onClick={() => ctx.router.push('/order')}>
        订单（当前：{path}）
      </button>
    );
  }

  ctx.slot.register('home-actions', OrdersLink);
}
```

## Events 事件总线

`@forma-mf/service` 没有导出事件总线工厂；事件总线是 Cordis 内建的 `ctx.events`（`EventsService`）。Playground 在 `installServices` 中显式写入 `events: forma.root.events`，而默认顶层服务列表也包含 `events`，因此插件可以声明 `inject: ['events']`。

事件类型通过扩展 Cordis 的 `Events` 接口声明。监听器优先用 `ctx.on` / `ctx.once` 注册：它们挂在当前插件 Fiber 上，卸载时自动移除。

```ts
import type {Context} from 'cordis';

declare module 'cordis' {
  interface Events {
    'order:opened'(orderNumber: string): void;
  }
}

export const name = 'order-observer';
export const inject = ['events'];

export function apply(ctx: Context) {
  ctx.on('order:opened', orderNumber => {
    console.log('订单被打开', orderNumber);
  });
}
```

另一个插件可以同步广播事件：

```ts
ctx.emit('order:opened', 'A-001');
```

如果监听器返回 Promise 并且发送方需要等待全部完成，可以使用 `await ctx.parallel('order:opened', 'A-001')`；同步的 `ctx.emit` 会调用所有匹配监听器，并把监听器抛出的错误汇总为 `AggregateError` 重新抛出。事件是广播语义：没有监听器时什么也不会发生。

## 何时使用业务服务而不是事件

一个经验规则是：**需要“某个能力现在是否存在”、需要返回值或需要明确的依赖顺序时，用业务服务；只需要通知、允许多个匿名监听者且不要求有人接收时，用事件。**

| 场景 | 推荐 | 原因 |
| --- | --- | --- |
| 订单操作按钮要求打开订单详情 | `ctx.business.orderDetail.open(orderNumber)` | 提供方和消费方之间有稳定接口；提供方暂时卸载时 Cordis 暂停消费方，恢复后继续 |
| 查询当前语言、切换语言 | 业务服务 `ctx.business.locale` | 有状态和返回值，提供方负责生命周期与清理 |
| 页面广播“某个订单已打开”给日志或埋点插件 | `ctx.emit('order:opened', id)` | 发送方不关心有多少监听者，也不依赖接收方存在 |
| 多个插件并行处理同一个通知 | `ctx.emit` 或 `ctx.parallel` | 事件天然支持多个监听者，不要求提供方接口 |
| 关键业务命令，缺少处理方应当阻塞或失败 | 业务服务 | 事件缺少监听器时是静默无操作，无法表达依赖 |

仓库中的订单示例选择了业务服务：`order-actions` 不发送事件，而是声明 `inject: ['orderDetail', 'slot']` 并调用 `ctx.business.orderDetail.open(orderNumber)`；消费方不需要知道提供方是哪个插件、哪个 Fiber。

业务服务的提供与清理由 Loader 的 `scopePlugin` 自动处理：提供方卸载时服务从 `ctx.business` 和 `getBusinessServices()` 目录中移除，消费方随 Cordis 依赖机制暂停；提供方重新出现后服务恢复，消费方继续激活。不要用事件去模拟这条依赖链。
