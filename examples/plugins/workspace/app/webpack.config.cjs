/**
 * [INPUT]: 读取包版本、TSX 入口与宿主共享依赖名
 * [OUTPUT]: 在 examples/cdn/plugins/app/<version> 分别生成壳层与占位页的 System.register 入口
 * [POS]: 工作台团队的 app 独立构建配置，不参与 playground 的 Vite 构建
 */

const path = require('node:path');
const {version} = require('./package.json');

module.exports = {
    mode: 'production',
    entry: {index: './src/index.tsx', placeholder: './src/placeholder.tsx'},
    output: {
        path: path.resolve(__dirname, '../../../cdn/plugins/app', version),
        filename: '[name].js',
        library: {type: 'system'},
    },
    externalsType: 'system',
    externals: ['react', 'react/jsx-runtime', '@forma-mf/react', '@forma-example/ui'],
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
