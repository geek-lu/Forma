/**
 * [INPUT]: 读取包版本与 TSX 入口，外置 React、JSX 运行时和共享 UI
 * [OUTPUT]: 在 examples/cdn/plugins/task-notifications/<version> 生成 System.register 入口
 * [POS]: 消息中心团队的 task-notifications 独立构建配置，不参与 playground 的 Vite 构建
 */

const path = require('node:path');
const {version} = require('./package.json');

module.exports = {
    mode: 'production',
    entry: './src/index.tsx',
    output: {
        path: path.resolve(__dirname, '../../../cdn/plugins/task-notifications', version),
        filename: 'index.js',
        library: {type: 'system'},
    },
    externalsType: 'system',
    externals: ['react', 'react/jsx-runtime', '@forma-example/ui'],
    resolve: {extensions: ['.tsx', '.ts', '.js']},
    module: {
        rules: [{
            test: /\.tsx?$/,
            exclude: /node_modules/,
            loader: 'esbuild-loader',
            options: {target: 'es2022', jsx: 'automatic'},
        }],
    },
    optimization: {minimize: false},
};
