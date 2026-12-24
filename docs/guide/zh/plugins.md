# 创建插件

Forma 插件是一个独立构建的模块，最终以 `System.register` 格式发布。Loader 导入模块后只认三个导出：`name`、`inject` 和 `apply`；插件通过宿主提供的顶层服务和 Slot 工作，通过 `ctx.provide` 发布业务服务供其他插件调用。

以下示例在**你自己的项目**中创建一个名为 `order-panel` 的插件，目录使用 `plugins/order-panel/`。这个目录只是推荐位置，可以按你的工程约定调整。Forma 仓库里的 `examples/plugins/orders/order-detail/` 与 `examples/plugins/orders/order-actions/` 是官方示例，用来参考文件结构，但不是插件开发必须放置的位置。

## 创建插件包与 package.json

在自有项目中新建一个独立插件包目录，例如 `plugins/order-panel/`。如果项目使用 workspace，把这个目录加入**你自己项目**的 workspace 配置（pnpm 是 `pnpm-workspace.yaml`，npm/yarn 是根 `package.json` 的 `workspaces`）；不要求也不应该把业务插件放进 Forma 仓库。

```text
my-app/
├─ src/                 宿主应用
└─ plugins/
   └─ order-panel/      独立插件包
      ├─ package.json
      ├─ tsconfig.json
      ├─ webpack.config.cjs
      └─ src/index.tsx
```

只有给 Forma 仓库本身贡献官方示例时，才把插件放到 `examples/plugins/<domain>/<plugin-id>/`。根仓库的 `pnpm-workspace.yaml` 已包含 `examples/plugins/*/*`，因此官方示例新增后会被自动纳入；这条规则不适用于外部项目。

```json
{
  "name": "order-panel",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "typecheck": "tsc -p tsconfig.json",
    "build": "tsc -p tsconfig.json && webpack --config webpack.config.cjs"
  },
  "devDependencies": {
    "@forma-mf/slot": "^0.1.0",
    "@types/react": "^19.3.4",
    "cordis": "4.0.0-rc.15",
    "esbuild-loader": "^4.3.0",
    "react": "^19.3.1",
    "webpack": "5.106.2",
    "webpack-cli": "^6.0.0"
  }
}
```

插件的 React、Forma 类型和构建工具都只用于开发构建，运行时由宿主经 SystemJS 提供，因此放在 `devDependencies`。如果你使用自己的组件库，也把它按同样方式外置并由宿主共享。`version` 会被 Webpack 配置读取，决定输出目录。

## TypeScript 配置

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "verbatimModuleSyntax": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

`noEmit` 让 TypeScript 只做类型检查，实际产物由 Webpack 输出；`jsx: "react-jsx"` 会把 JSX 编译为对 `react/jsx-runtime` 的导入，因此该模块必须被宿主共享。

## Webpack 与 System.register 产物

下面是一份可用于自有项目的配置；Forma 仓库示例中的配置结构相同，只是按示例仓库的目录调整了输出路径：

```js
const path = require('node:path');
const {version} = require('./package.json');

module.exports = {
  mode: 'production',
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist', version),
    filename: 'index.js',
    library: {type: 'system'},
  },
  externalsType: 'system',
  externals: ['react', 'react/jsx-runtime'],
  resolve: {extensions: ['.tsx', '.ts', '.js']},
  module: {
    rules: [{
      test: /\.tsx?$/,
      exclude: /node_modules/,
      loader: 'esbuild-loader',
      options: {target: 'es2022', jsx: 'automatic'},
    }],
  },
  optimization: {minimize: true},
};
```

这份配置的产物写入 `plugins/order-panel/dist/1.0.0/index.js`。`output.library.type` 与 `externalsType` 都设为 `system`，所以模块使用 System.register 包装，并且不会打包 `react`、`react/jsx-runtime`。你需要让 Web 服务器或 CDN 把这个产物暴露在 Manifest 的 `entry` 对应地址，例如把 `plugins/order-panel/dist/` 映射到站点的 `/plugins/order-panel/`，这样入口就是 `/plugins/order-panel/1.0.0/index.js`。

如果插件在运行时导入 `@forma-mf/react`（例如自己渲染 `<Slot>`），要把 `@forma-mf/react` 也加入 `externals`，并在宿主侧共享同名模块；Playground 的 `examples/playground/src/remote.ts` 是一个参考实现，你的宿主可以用自己的模块加载方案。仅用 `import type` 引入的类型模块（例如 `@forma-mf/slot`、`cordis`）会被 TypeScript 擦除，不需要加入 externals。

## 插件协议：name、inject 与 apply

Loader 的 `validatePlugin` 要求远程模块导出：

- `name`：非空字符串，且必须与 Manifest 目标的 `name` 一致；
- `inject`：字符串数组，列出所需的顶层服务名或业务服务名；
- `apply(ctx, config)`：函数，`config` 是 Manifest 目标中的 `config` 对象（缺省为空对象）。

`apply` 可以返回 Promise，Cordis 会等待它。插件在 `apply` 中只依赖 `ctx` 提供的服务和资源，不要直接访问宿主内部状态。

### 注册 Slot 视图并发布业务服务

`src/index.tsx` 的完整示例：

```tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
export type OrderPanelConfig = {
  title?: string;
};

export type OrderPanelService = {
  open(orderNumber: string): void;
  close(): void;
  getCurrent(): string | undefined;
};

declare module 'cordis' {
  interface BusinessServices {
    orderPanel: OrderPanelService;
  }
  interface Context {
    business: BusinessServices;
  }
}

export const name = 'order-panel';
export const inject = ['slot'];

export function apply(ctx: Context, config: OrderPanelConfig = {}) {
  let current: string | undefined;

  const service: OrderPanelService = {
    open(orderNumber) {
      current = orderNumber;
    },
    close() {
      current = undefined;
    },
    getCurrent: () => current,
  };

  ctx.provide('orderPanel', service);

  function OrderPanelButton() {
    return (
      <button type="button" onClick={() => service.open('A-001')}>
        {config.title ?? '打开订单'}
      </button>
    );
  }

  OrderPanelButton.displayName = name;
  ctx.slot.register('order-actions', OrderPanelButton);
}
```

`import type {} from '@forma-mf/slot'` 引入的是 `declare module 'cordis'` 对 `ctx.slot` 的类型扩展，不会产生运行时导入。`declare module 'cordis'` 中的 `BusinessServices` 把 `orderPanel` 加入 `ctx.business` 的类型；`ctx.provide('orderPanel', service)` 在运行时实际注册为 `business:orderPanel`，并在 Fiber 释放时自动从 `ctx.business` 移除。

`ctx.slot.register(slotName, value, options?)` 的 `value` 通常是 React 组件，也可以由宿主自定义渲染；`options` 支持 `{order?: number}`，`order` 越大越靠前，相同 `order` 按注册顺序排列。注册通过 `ctx.effect` 绑定到当前 Fiber，插件卸载时自动移除，不需要手动注销。`root` Slot 由 `createForma` 设为独占，只能存在一个注册项；其他 Slot 可以接受多个插件贡献。

### 消费其他插件提供的业务服务

消费方只需声明依赖并读取 `ctx.business.<name>`，不导入提供方的实现。为了让 TypeScript 获得 `BusinessServices` 类型扩展，可以像下面这样只做类型导入（路径按你的项目结构调整）：

```tsx
import type {Context} from 'cordis';
import type {} from '@forma-mf/slot';
import type {} from '../../order-panel/src';

export const name = 'order-summary';
export const inject = ['orderPanel', 'slot'];

export function apply(ctx: Context) {
  const panel = ctx.business.orderPanel;

  function OrderSummaryButton() {
    return <button type="button" onClick={() => panel.open('A-002')}>查看订单</button>;
  }

  OrderSummaryButton.displayName = name;
  ctx.slot.register('order-actions', OrderSummaryButton);
}
```

消费方的 `inject` 写业务服务名 `orderPanel` 即可，Loader 会规范化为 `business:orderPanel`。如果提供方尚未安装或暂时被卸载，Cordis 会让消费方 Fiber 等待；提供方恢复后消费方继续激活，不需要事件总线或组件层级传参。业务服务与事件的取舍见 [宿主服务与业务服务](./services.md)。

## 构建、产物与清单入口

在插件包目录中构建（使用 npm/pnpm/yarn 均可）：

```bash
npm run build
```

如果插件已加入你自己的 workspace，也可以在根目录用 `pnpm --filter order-panel build` 构建。Forma 仓库根目录的 `pnpm build` 只负责官方示例和站点，不会构建你自有项目里的插件。

构建成功后应存在：

```text
plugins/order-panel/dist/1.0.0/index.js
```

在 Manifest 中引用它（React 的 `<Manifest>` 会自动补 revision）：

```json
{
  "plugins": {
    "order-panel": {
      "name": "order-panel",
      "version": "1.0.0",
      "entry": "/plugins/order-panel/1.0.0/index.js",
      "config": {"title": "打开订单"}
    }
  }
}
```

Manifest 的 `name` 与插件导出的 `name` 一致；`version` 与 Webpack 输出目录一致；`entry` 是宿主实际能访问到的 URL，并且 origin 必须被 `entryPolicy.allowedOrigins` 允许。宿主还必须共享插件 externals 中列出的模块（例如 `react`、`react/jsx-runtime`，以及运行时用到的 `@forma-mf/react`）。Playground 在 `examples/playground/src/remote.ts` 中演示了 SystemJS 的共享方式；自有项目可以继续使用 SystemJS，也可以按同样的模块契约换成自己的远程加载方案。

## 常见问题

- **Loader 报告 `export` 失败：插件导出无效或 name 不一致。** 检查模块是否导出 `name`、`inject`、`apply`，以及 `name` 是否与 Manifest 的 `target.name` 完全相同。
- **Loader 报告 `dependency` 失败。** 检查 `inject` 里的顶层服务是否已由宿主安装，业务服务提供方是否在同一份清单中；自定义顶层服务名是否传入了 `createForma` 的 `topLevelServices`。
- **抛出“插件不能提供顶层服务”。** 顶层服务只能由宿主提供；插件应使用其他名字发布业务服务，实际会进入 `business:*` 命名空间。
- **抛出“root 不可重复”。** `root` 是独占 Slot；只让一个插件注册它，替换布局时通过 Manifest 的 logicalId 触发 `replace`。
- **运行时出现重复 React 或 `@forma-mf/react` 未定义。** 插件把 React、JSX 运行时或共享 UI 标为 external 时，宿主必须共享同名模块；如果只是类型导入，不要加入 externals。
