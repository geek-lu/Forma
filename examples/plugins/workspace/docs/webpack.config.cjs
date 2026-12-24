/**
 * [INPUT]: 读取包版本、TSX 入口与仓库内 Markdown 源文件，外置 React、JSX 运行时和共享 UI
 * [OUTPUT]: 在 examples/cdn/plugins/docs/<version> 生成内嵌双语文档的 System.register 入口
 * [POS]: 工作台团队的 docs 独立构建配置，Markdown 在构建时作为原文打入单文件插件
 */

const path = require('node:path');
const {version} = require('./package.json');

module.exports = {
    mode: 'production',
    entry: './src/index.tsx',
    output: {
        path: path.resolve(__dirname, '../../../cdn/plugins/docs', version),
        filename: 'index.js',
        library: {type: 'system'},
    },
    externalsType: 'system',
    externals: ['react', 'react/jsx-runtime', '@forma-example/ui'],
    resolve: {extensions: ['.tsx', '.ts', '.js']},
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                exclude: /node_modules/,
                loader: 'esbuild-loader',
                options: {target: 'es2022', jsx: 'automatic'},
            },
            {
                test: /\.md$/,
                type: 'asset/source',
            },
            {
                test: /\.css$/,
                type: 'asset/source',
            },
        ],
    },
    optimization: {minimize: true},
};
