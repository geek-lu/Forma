/**
 * [INPUT]: 依赖共享 Locale 类型与 docs/guide 下中英文 Markdown 源文件
 * [OUTPUT]: 导出文档目录、slug 查询与路由解析函数
 * [POS]: docs 插件的内容清单，把菜单、标题与 Markdown 正文绑定到稳定的 slug
 */

import type {Locale} from '@forma-example/ui';
import zhIntroduction from '../../../../../docs/guide/zh/introduction.md?raw';
import zhQuickStart from '../../../../../docs/guide/zh/quick-start.md?raw';
import zhInstallation from '../../../../../docs/guide/zh/installation.md?raw';
import zhArchitecture from '../../../../../docs/guide/zh/architecture.md?raw';
import zhManifests from '../../../../../docs/guide/zh/manifests.md?raw';
import zhPlugins from '../../../../../docs/guide/zh/plugins.md?raw';
import zhServices from '../../../../../docs/guide/zh/services.md?raw';
import zhDeploy from '../../../../../docs/guide/zh/deploy.md?raw';
import zhFaq from '../../../../../docs/guide/zh/faq.md?raw';
import enIntroduction from '../../../../../docs/guide/en/introduction.md?raw';
import enQuickStart from '../../../../../docs/guide/en/quick-start.md?raw';
import enInstallation from '../../../../../docs/guide/en/installation.md?raw';
import enArchitecture from '../../../../../docs/guide/en/architecture.md?raw';
import enManifests from '../../../../../docs/guide/en/manifests.md?raw';
import enPlugins from '../../../../../docs/guide/en/plugins.md?raw';
import enServices from '../../../../../docs/guide/en/services.md?raw';
import enDeploy from '../../../../../docs/guide/en/deploy.md?raw';
import enFaq from '../../../../../docs/guide/en/faq.md?raw';

export type DocSlug =
    | 'introduction'
    | 'quick-start'
    | 'installation'
    | 'architecture'
    | 'manifests'
    | 'plugins'
    | 'services'
    | 'deploy'
    | 'faq';

export type DocEntry = {
    slug: DocSlug;
    title: Record<Locale, string>;
    description: Record<Locale, string>;
    content: Record<Locale, string>;
};

export const DOCS: readonly DocEntry[] = [
    {
        slug: 'introduction',
        title: {zh: '项目介绍', en: 'Introduction'},
        description: {zh: '了解 Forma 的定位、核心能力与文档导航。', en: 'Understand what Forma is, what it solves, and how this guide is organized.'},
        content: {zh: zhIntroduction, en: enIntroduction},
    },
    {
        slug: 'quick-start',
        title: {zh: '快速开始', en: 'Quick Start'},
        description: {zh: '通过 npm 安装 Forma，并在自己的 React 项目中创建运行时。', en: 'Install Forma from npm and create a runtime in your own React project.'},
        content: {zh: zhQuickStart, en: enQuickStart},
    },
    {
        slug: 'installation',
        title: {zh: '接入你的项目', en: 'Use in Your Project'},
        description: {zh: '完整的 npm 依赖集合、可选服务与最小宿主接线。', en: 'The complete npm dependency set, optional services, and the smallest host wiring.'},
        content: {zh: zhInstallation, en: enInstallation},
    },
    {
        slug: 'architecture',
        title: {zh: '架构与核心概念', en: 'Architecture & Concepts'},
        description: {zh: '理解 Manifest、Loader、Cordis Fiber、Slot、Runtime 与业务服务的关系。', en: 'See how manifests, the loader, Cordis fibers, slots, the runtime, and business services fit together.'},
        content: {zh: zhArchitecture, en: enArchitecture},
    },
    {
        slug: 'manifests',
        title: {zh: 'Manifest 与加载', en: 'Manifests & Loading'},
        description: {zh: '用版本化 Manifest 描述远程入口、配置、替换与失败恢复。', en: 'Describe remote entries, config, replacement, and recovery with versioned manifests.'},
        content: {zh: zhManifests, en: enManifests},
    },
    {
        slug: 'plugins',
        title: {zh: '开发插件', en: 'Build a Plugin'},
        description: {zh: '从独立包、Webpack 产物到 inject、Slot 与业务服务，完成第一个插件。', en: 'Go from an isolated package and webpack output to inject, slots, and business services.'},
        content: {zh: zhPlugins, en: enPlugins},
    },
    {
        slug: 'services',
        title: {zh: '服务与业务接口', en: 'Services & APIs'},
        description: {zh: '使用宿主服务、安装可选工具箱，并通过 business 接口解耦插件协作。', en: 'Use host services, install optional utilities, and decouple plugins through business interfaces.'},
        content: {zh: zhServices, en: enServices},
    },
    {
        slug: 'deploy',
        title: {zh: '构建与部署', en: 'Build & Deploy'},
        description: {zh: '生成插件产物、执行测试，并部署到 GitHub Pages 或自己的静态站点。', en: 'Produce plugin artifacts, run tests, and deploy to GitHub Pages or your own static host.'},
        content: {zh: zhDeploy, en: enDeploy},
    },
    {
        slug: 'faq',
        title: {zh: '常见问题', en: 'FAQ'},
        description: {zh: 'React 版本要求、包名、Node 环境与依赖选择。', en: 'React version requirements, package naming, Node environment, and dependency choices.'},
        content: {zh: zhFaq, en: enFaq},
    },
];

export const DEFAULT_DOC_SLUG: DocSlug = 'introduction';

const docsBySlug = new Map<string, DocEntry>(DOCS.map(doc => [doc.slug, doc]));

export function docsSlugFromPath(rawPath: string): DocSlug {
    const pathname = (rawPath.split(/[?#]/)[0] ?? '/').replace(/\/+$/, '') || '/';
    const match = /^\/docs(?:\/([^/]+))?$/.exec(pathname);
    if (!match?.[1]) return DEFAULT_DOC_SLUG;
    try {
        const slug = decodeURIComponent(match[1]);
        return docsBySlug.has(slug) ? slug as DocSlug : DEFAULT_DOC_SLUG;
    }
    catch {
        return DEFAULT_DOC_SLUG;
    }
}

export function findDoc(slug: DocSlug): DocEntry {
    return docsBySlug.get(slug) ?? DOCS[0]!;
}

export function docHref(slug: DocSlug): string {
    return '/docs/' + slug;
}
