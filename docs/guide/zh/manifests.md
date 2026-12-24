# Manifest 与入口加载

Manifest 描述“当前页面的运行时由哪些插件组成”。它只包含版本、入口和配置，不包含组件实现；插件的导入、激活、替换、恢复和销毁都由 `@forma-mf/loader` 处理。

## Manifest 的结构

顶层对象包含 `revision` 和 `plugins`：

```ts
type Manifest = {
  revision: number;
  plugins: Record<string, PluginTarget>;
};

type PluginTarget = {
  name: string;
  version: string;
  entry: string;
  config?: Record<string, JsonValue>;
};
```

字段约束来自 `packages/loader/src/manifest.ts` 与 `packages/loader/src/types.ts`：

- `revision` 必须是非负安全整数。直接调用 `forma.applyManifest` 时必须提供；React 的 `<Manifest>` 在省略时会自动生成。
- `plugins` 必须是以 logicalId 为键的对象。
- 每个目标的 `name`、`version`、`entry` 必须是非空字符串。
- `config` 可以省略；提供时必须是 JSON-safe 的对象，可包含字符串、布尔值、有限数字、`null`、数组和普通对象，不能包含类实例、循环引用、`undefined` 或非有限数字。
- 目标 `name` 必须与远程模块导出的插件 `name` 一致。
- `entry` 会按 `entryPolicy` 解析和校验来源，详见下文。

## 完整示例

下面的清单使用仓库中的订单插件版本与路径，展示常驻详情浮层、订单列表和订单操作三个插件：

```json
{
  "revision": 1,
  "plugins": {
    "order-detail": {
      "name": "order-detail",
      "version": "1.1.0",
      "entry": "/plugins/order-detail/1.1.0/index.js",
      "config": {"apiBaseUrl": "/api"}
    },
    "order-list": {
      "name": "order-list",
      "version": "1.1.0",
      "entry": "/plugins/order-list/1.1.0/index.js"
    },
    "order-actions": {
      "name": "order-actions",
      "version": "1.1.0",
      "entry": "/plugins/order-actions/1.1.0/index.js"
    }
  }
}
```

仓库中的 `examples/playground/src/manifests/shared.json`、`orders.json` 等文件没有写 `revision`，因为它们交给 React 的 `<Manifest>` 提交，由适配器自动生成 revision。若你把同样的对象直接传给 `forma.applyManifest`，需要补上 `revision`。

## 逻辑 ID、版本与入口字符串

`plugins` 的键是 logicalId，它是 Loader 跟踪插件的稳定身份，不一定等于插件导出的 `name`：

- 同一个 logicalId 从 `layout-admin` 换成另一份 `name` 或版本，会生成 `replace`。
- 从清单中删除某个 logicalId，会生成 `dispose`。
- 同一 `name` 与 `version` 下修改配置会生成 `replace`；修改 `entry` 会被拒绝，并抛出 `<logicalId> 的同一版本不能修改 entry`。要更换产物地址，请提升 `version` 并放到新的版本目录。
- 未变化的 logicalId 生成 `keep`，不会重复导入或执行 `apply`。

`entry` 可以是绝对 URL、协议相对 URL 或以 `/` 开头的站内路径。解析规则在 `resolveEntry` 中：

- 相对路径与站内路径以 `entryPolicy.baseUrl` 为基准解析。
- 如果 `baseUrl` 的 pathname 以 `/` 结尾，以 `/` 开头的 `entry` 会被加上该 pathname 作为站点基路径；例如 `baseUrl` 为 `https://example.com/Forma/` 时，`/plugins/a/1.0.0/index.js` 解析为 `https://example.com/Forma/plugins/a/1.0.0/index.js`。
- 如果 `baseUrl` 指向具体文件（例如 `https://example.com/manifests/latest.json`），以 `/` 开头的 `entry` 从 origin 根解析。
- 解析后的 `entry` 必须与 `allowedOrigins` 中的某个 `URL.origin` 精确相等，否则抛出 `<logicalId>.entry 的来源 ... 不在可信来源列表内`。

## 使用 entryPolicy 限定入口来源

`EntryPolicy` 是宿主对入口来源的显式约束，与 Manifest JSON 从哪里下载无关：

```ts
import type {EntryPolicy} from '@forma-mf/runtime';

const entryPolicy: EntryPolicy = {
  baseUrl: new URL('.', document.baseURI).href,
  allowedOrigins: [location.origin, 'https://cdn.example.com'],
};
```

`baseUrl` 与每个 `allowedOrigins` 项都必须是绝对 `http:` 或 `https:` URL；`allowedOrigins` 按解析后的 origin 精确比较，路径部分会被忽略。如果入口是相对路径或站内路径，它的 origin 来自 `baseUrl`，所以 `baseUrl` 的 origin 也需要出现在 `allowedOrigins` 中。Playground 的 `examples/playground/src/host.ts` 使用 `new URL('.', document.baseURI).href` 和 `[location.origin]`，与 `index.html` 的 `<base href="%BASE_URL%" />` 配合工作。

## revision 的提交规则

Loader 用一个队列串行执行 `applyManifest`，并按以下规则处理 revision：

```ts
// 简化自 packages/loader/src/loader.ts
if (target.revision < latestRevision) {
  return {revision: target.revision, accepted: false, failures: []};
}
if (target.revision === latestRevision && fingerprint(target) !== latestFingerprint) {
  throw new Error('revision ' + target.revision + ' 已绑定到另一份清单');
}
```

- 更旧的 revision 会被拒绝：返回 `accepted: false`、空的 `failures`，不会导入或卸载任何插件。
- 相同 revision 但清单内容不同会抛错；清单指纹包含 revision、按顺序排列的 logicalId 及其 `name`、`version`、`entry`、`config`。相同 revision 下调整插件键顺序也被视为不同清单。
- 相同 revision 且内容相同可以安全重试：之前失败的动作会再次执行，已经 active 且未变化的插件仍走 `keep`。
- 更大的 revision 会被接受并执行；只要清单通过校验，即使部分插件失败，返回值仍是 `accepted: true`，失败项放在 `failures` 中，同时该 revision 成为最新 revision。

`ManifestResult` 的形状是：

```ts
type ManifestResult = {
  revision: number;
  accepted: boolean;
  failures: ManifestFailure[];
};
```

React 的 `<Manifest>` 在这个基础上提供了更适合页面的行为：

- `value` 可传同步对象，`load(signal)` 可返回 `Promise<ManifestValue>`；请求被替换或组件卸载时会通过 `AbortSignal` 取消旧请求。
- 子级清单的 `plugins` 会合并到父级清单上，同一 logicalId 由子级覆盖；合并后的完整清单被提交给 Loader。
- 不提供 `revision` 时，按当前 `forma` 维护递增计数；显式提供更大的 revision 时计数跟随该值。
- `accepted: false` 会被当作错误（提示“清单 revision ... 已过期”）；返回非空 `failures` 时显示 `errorFallback`。`errorFallback` 收到 `{error?, failures, retry}`，`retry()` 会重新发起加载并再次提交。

典型的页面用法如下，来自 `examples/playground/src/pages/layout.tsx` 与 `home.tsx` 的模式：

```tsx
import {Manifest, Slot} from '@forma-mf/react';
import type {ManifestErrorProps} from '@forma-mf/react';
import shared from './manifests/shared.json';

function ManifestAlert({error, failures, retry}: ManifestErrorProps) {
  return (
    <div role="alert">
      {error?.message ?? failures.map(failure => failure.error.message).join('; ')}
      <button onClick={retry}>重试</button>
    </div>
  );
}

export function Shell() {
  return (
    <Manifest value={shared} errorFallback={ManifestAlert} fallback={<p>加载中…</p>}>
      <Slot name="root" />
      <Slot name="overlays" />
    </Manifest>
  );
}
```

需要注意，`<Manifest>` 本身没有在卸载时自动提交空清单；插件的卸载由“后续清单的差异”驱动。路由切换到另一个页面时，新页面会挂载新的 `<Manifest>`，它提交的合并清单不包含旧页面的 logicalId，Loader 就会卸载旧页面插件。如果只是卸载组件而不再提交任何清单，Runtime 中的插件会保持不变。

## 规划 install、keep、replace 与 dispose

`planManifest` 会遍历新清单中的 logicalId，再检查当前仍 active 但新清单中不存在的 logicalId：

| 当前状态 | 新清单中的目标 | 动作 |
| --- | --- | --- |
| 不存在 | 存在 | `install` |
| 存在 | `name`、`version`、`entry`、`config` 全部相同 | `keep` |
| 存在 | `name` 或 `version` 变化，或同一 release 下 `config` 变化 | `replace` |
| 存在 | 不存在 | `dispose` |

`keep` 会复用原来的 Fiber；新增 logicalId 不会影响其他逻辑 ID 的 Fiber。这个规划是纯函数，位于 `packages/loader/src/manifest.ts`，测试覆盖见 `packages/loader/tests/manifest.test.ts`。

## 替换失败与恢复

Loader 处理失败的基本目标是：**尽量不影响仍在工作的旧插件，并把每个失败明确交还给宿主**。

- 候选模块先导入并校验，通过后才释放旧 Fiber；候选在 `import` 或 `export` 阶段失败时，旧插件保持原样。
- 候选在 `activate` 或 `dependency` 阶段失败时，Loader 会清理候选；如果是 `replace`，它会用旧模块与旧配置重新挂载旧插件。恢复成功时 active record 回到旧版本，失败项仍会报告这次替换失败。
- 如果旧插件恢复也失败，会追加一条 `recover` 阶段的失败项，并移除该 logicalId 的 active record。
- 新安装失败只影响自己的 logicalId；同一清单中的其他独立插件仍会继续执行。清单的 `accepted` 仍为 `true`，失败详情通过 `ManifestResult.failures` 返回。
- 失败阶段 `FailurePhase` 包括 `import`、`export`、`dependency`、`activate`、`recover`、`dispose`。

`ManifestFailure` 包含 `logicalId`、`action`（`install`、`keep`、`replace`、`dispose`）、`target`、`phase` 和 `error`。`forma.getFailures()` 返回最近一次 `applyManifest` 的失败列表；`forma.getActiveRecords()` 返回当前逻辑 ID 到 `ActiveRecord` 的只读映射。

## 在代码中直接应用清单

```ts
import {createForma} from '@forma-mf/runtime';

const forma = createForma({importModule, entryPolicy});

const result = await forma.applyManifest({
  revision: 1,
  plugins: {
    'order-detail': {
      name: 'order-detail',
      version: '1.1.0',
      entry: '/plugins/order-detail/1.1.0/index.js',
      config: {apiBaseUrl: '/api'},
    },
  },
});

if (!result.accepted) {
  throw new Error('清单 revision ' + result.revision + ' 已过期');
}

for (const failure of result.failures) {
  console.error(failure.logicalId, failure.action, failure.phase, failure.error);
}
```

这次调用入队的顺序由 Loader 保证；如果旧 revision 的请求更晚返回，它会被拒绝而不会覆盖较新的目标。更新清单时递增 `revision`；重试同一份失败清单时保持相同的 `revision` 与相同内容。
