/**
 * [INPUT]: 接收 Vite 构建请求、React/Tailwind 插件和本地 CDN 插件产物目录
 * [OUTPUT]: 启用 React、Tailwind v4，并在 dev/preview 中提供 /plugins 静态入口
 * [POS]: 宿主构建与本地插件服务边界，不参与远程插件打包
 */

import {copyFileSync, createReadStream, existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';

const cdnRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../cdn');

function cdnAssets(): Plugin {
    return {
        name: 'forma-cdn-assets',
        generateBundle() {
            const emit = (directory: string) => {
                for (const entry of readdirSync(directory, {withFileTypes: true})) {
                    const absolute = path.join(directory, entry.name);
                    if (entry.isDirectory()) {
                        emit(absolute);
                        continue;
                    }
                    if (!entry.name.endsWith('.js')) continue;
                    this.emitFile({
                        type: 'asset',
                        fileName: path.relative(cdnRoot, absolute),
                        source: readFileSync(absolute),
                    });
                }
            };
            emit(path.join(cdnRoot, 'plugins'));
        },
        writeBundle(options) {
            if (options.dir) copyFileSync(path.join(options.dir, 'index.html'), path.join(options.dir, '404.html'));
        },
    };
}

function serveCdnPlugins(): Plugin {
    const middleware = (req: {url?: string}, res: any, next: () => void) => {
        if (!req.url?.startsWith('/plugins/')) return next();
        let pathname: string;
        try {
            pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        }
        catch {
            res.statusCode = 400;
            res.end('Bad Request');
            return;
        }
        const target = path.resolve(cdnRoot, '.' + pathname);
        if (!target.startsWith(cdnRoot + path.sep)) {
            res.statusCode = 403;
            res.end('Forbidden');
            return;
        }
        if (!existsSync(target) || !statSync(target).isFile()) return next();
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        createReadStream(target).pipe(res);
    };

    return {
        name: 'forma-cdn-plugins',
        configureServer(server) {
            server.middlewares.use(middleware);
        },
        configurePreviewServer(server) {
            server.middlewares.use(middleware);
        },
    };
}

export default defineConfig({
    base: process.env.VITE_BASE_PATH ?? (() => {
        const repository = process.env.GITHUB_REPOSITORY?.split('/').at(-1);
        return repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/';
    })(),
    plugins: [react(), tailwindcss(), serveCdnPlugins(), cdnAssets()],
    resolve: {dedupe: ['react', 'react-dom']},
});
