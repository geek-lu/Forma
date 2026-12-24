/**
 * [INPUT]: 依赖 React 外部存储/效果、react-markdown/remark-gfm/rehype-highlight、高亮样式、router 服务、共享 UI 与 catalog
 * [OUTPUT]: 导出 RouterLike、DocsSidebar 与 DocsView，提供左侧文档目录、带语法高亮的 Markdown 阅读界面
 * [POS]: docs 插件的视图层，按 /docs/:slug 与站点 locale 选择正文，目录和前后篇导航随路由更新
 */

import {
    createContext,
    isValidElement,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from 'react';
import ReactMarkdown, {type Components} from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    Button,
    CheckIcon,
    ChevronDownIcon,
    CopyIcon,
    FileTextIcon,
    cn,
    useLocale,
    type Locale,
} from '@forma-example/ui';
import {
    DOCS,
    DEFAULT_DOC_SLUG,
    docHref,
    docsSlugFromPath,
    findDoc,
    type DocEntry,
    type DocSlug,
} from './catalog';
import highlightCss from './highlight.css?raw';

export type RouterLike = {
    getPath(): string;
    subscribe(listener: () => void): () => void;
    push(path: string): void;
};

function useRoutePath(router: RouterLike): string {
    const subscribe = useCallback((listener: () => void) => router.subscribe(listener), [router]);
    const getSnapshot = useCallback(() => router.getPath(), [router]);
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function textOf(node: ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (isValidElement(node)) return textOf((node.props as {children?: ReactNode}).children);
    return '';
}

function plainText(value: string): string {
    return value
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[\x60*_~]/g, '')
        .trim();
}

function headingId(text: string): string {
    const slug = plainText(text)
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .trim()
        .replace(/\s+/g, '-');
    return slug || 'section';
}

function extractHeadings(markdown: string): {level: 2 | 3; text: string; id: string}[] {
    const headings: {level: 2 | 3; text: string; id: string}[] = [];
    let fenced = false;
    for (const line of markdown.split(/\r?\n/)) {
        if (/^\s*```/.test(line)) {
            fenced = !fenced;
            continue;
        }
        if (fenced) continue;
        const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
        if (!match) continue;
        const text = plainText(match[2]!);
        headings.push({level: match[1]!.length as 2 | 3, text, id: headingId(text)});
    }
    return headings;
}

function stripLeadingTitle(markdown: string): string {
    return markdown.replace(/^\s*#\s+[^\n]+(?:\r?\n)+/, '').trimStart();
}

const DocsRouterContext = createContext<RouterLike | null>(null);

function internalDocHref(href: string): string | undefined {
    const relative = /^(?:\.\/)?([a-z0-9-]+)\.md(?:#.*)?$/.exec(href);
    if (relative && DOCS.some(doc => doc.slug === relative[1])) return docHref(relative[1] as DocSlug);
    if (/^\/docs(?:\/[a-z0-9-]+)?(?:#.*)?$/.test(href)) return href.split('#')[0] || '/docs';
    return undefined;
}

function MarkdownLink({href, children}: {href?: string; children?: ReactNode}) {
    const router = useContext(DocsRouterContext);
    const internal = href ? internalDocHref(href) : undefined;
    const external = typeof href === 'string' && /^https?:\/\//.test(href);
    return (
        <a
            href={internal ?? href}
            onClick={internal && router ? event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                router.push(internal);
            } : undefined}
            className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
            {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
        >
            {children}
        </a>
    );
}

function CodeElement({className, children}: {className?: string; children?: ReactNode}) {
    if (typeof className === 'string' && /(?:^|\s)(?:hljs|language-)/.test(className)) {
        return <code className={['hljs block font-mono text-inherit', className].join(' ')}>{children}</code>;
    }
    return (
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.86em] text-foreground">
            {children}
        </code>
    );
}

function CodeBlock({children}: {children?: ReactNode}) {
    const {t} = useLocale();
    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const code = textOf(children).replace(/\n$/, '');

    useEffect(() => () => {
        if (timer.current) clearTimeout(timer.current);
    }, []);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 1600);
        }
        catch {
            // 非安全上下文或未授予剪贴板权限时保持可选中复制。
        }
    };

    return (
        <div className="forma-code group relative my-5 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
            <pre className="overflow-x-auto p-4 pr-16 text-[12.5px] leading-6 text-zinc-100">
                {children}
            </pre>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={copy}
                aria-label={copied ? t('已复制代码', 'Code copied') : t('复制代码', 'Copy code')}
                className="absolute top-2 right-2 h-7 gap-1.5 px-2 text-[11px] text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
                {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                <span>{copied ? t('已复制', 'Copied') : t('复制', 'Copy')}</span>
            </Button>
        </div>
    );
}

const markdownComponents: Components = {
    h1: ({children}) => (
        <h1 id={headingId(textOf(children))} className="mt-2 mb-4 text-3xl font-semibold tracking-tight text-foreground">
            {children}
        </h1>
    ),
    h2: ({children}) => (
        <h2 id={headingId(textOf(children))} className="mt-9 mb-3 scroll-mt-6 border-b border-border pb-2 text-[21px] font-semibold tracking-tight text-foreground first:mt-0">
            {children}
        </h2>
    ),
    h3: ({children}) => (
        <h3 id={headingId(textOf(children))} className="mt-7 mb-2 scroll-mt-6 text-base font-semibold text-foreground">
            {children}
        </h3>
    ),
    p: ({children}) => <p className="my-3 text-[14px] leading-7 text-foreground/80">{children}</p>,
    a: MarkdownLink,
    ul: ({children}) => <ul className="my-3 list-disc space-y-1.5 pl-5 text-[14px] leading-7 text-foreground/80">{children}</ul>,
    ol: ({children}) => <ol className="my-3 list-decimal space-y-1.5 pl-5 text-[14px] leading-7 text-foreground/80">{children}</ol>,
    li: ({children}) => <li className="pl-1 marker:text-muted-foreground">{children}</li>,
    blockquote: ({children}) => (
        <blockquote className="my-5 rounded-r-lg border-l-4 border-primary/60 bg-primary/[0.04] px-4 py-1 text-foreground/80 [&_p]:my-2">
            {children}
        </blockquote>
    ),
    hr: () => <hr className="my-8 border-border" />,
    strong: ({children}) => <strong className="font-semibold text-foreground">{children}</strong>,
    table: ({children}) => (
        <div className="my-5 overflow-x-auto rounded-lg border border-border">
            <table className="w-full border-collapse text-left text-[13px]">{children}</table>
        </div>
    ),
    thead: ({children}) => <thead className="bg-muted/70 text-foreground">{children}</thead>,
    th: ({children}) => <th className="border-b border-border px-3 py-2.5 font-semibold">{children}</th>,
    td: ({children}) => <td className="border-b border-border px-3 py-2.5 align-top text-foreground/80 last:border-0">{children}</td>,
    tr: ({children}) => <tr className="last:[&_td]:border-b-0">{children}</tr>,
    pre: ({children}) => <CodeBlock>{children}</CodeBlock>,
    code: CodeElement,
};

function useActiveHeading(ids: readonly string[], resetKey: string): string {
    const [active, setActive] = useState(ids[0] ?? '');
    useEffect(() => {
        setActive(ids[0] ?? '');
        if (!ids.length || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(entries => {
            const visible = entries.find(entry => entry.isIntersecting);
            if (visible?.target.id) setActive(visible.target.id);
        }, {rootMargin: '-80px 0px -68% 0px'});
        for (const id of ids) {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        }
        return () => observer.disconnect();
    }, [ids, resetKey]);
    return active;
}

type DocsSidebarProps = {
    router: RouterLike;
    onNavigate?: () => void;
};

export function DocsSidebar({router, onNavigate}: DocsSidebarProps) {
    const {t, locale} = useLocale();
    const currentPath = useRoutePath(router);
    const pathname = (currentPath.split(/[?#]/)[0] ?? '/').replace(/\/+$/, '') || '/';
    const inDocs = pathname === '/docs' || pathname.startsWith('/docs/');
    const activeSlug = inDocs ? docsSlugFromPath(currentPath) : null;
    const [expanded, setExpanded] = useState(true);
    const panelId = 'docs-menu-list';

    const openDoc = (slug: DocSlug) => {
        onNavigate?.();
        router.push(docHref(slug));
    };

    return (
        <nav
            aria-label={t('文档导航', 'Documentation')}
            className="mt-1 flex shrink-0 flex-col gap-1.5 border-t border-sidebar-border pt-3 pb-1"
        >
            <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setExpanded(previous => !previous)}
                className={cn(
                    'flex h-9 w-full min-w-0 items-center gap-2.5 rounded-md px-2.5 text-left text-[12.5px] font-medium tracking-wide transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring/50',
                    inDocs ? 'text-sidebar-foreground' : 'text-sidebar-foreground/60',
                )}
            >
                <FileTextIcon
                    className={cn('size-4 shrink-0', inDocs ? 'text-sidebar-primary' : 'text-sidebar-foreground/45')}
                    aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{t('文档', 'Documentation')}</span>
                <ChevronDownIcon
                    className={cn(
                        'size-3.5 shrink-0 text-sidebar-foreground/35 transition-transform duration-200',
                        expanded && 'rotate-180',
                    )}
                    aria-hidden="true"
                />
            </button>
            {expanded && (
                <ul
                    id={panelId}
                    className="mt-1 ml-4 flex min-w-0 flex-col gap-0.5 border-l border-sidebar-border pl-2"
                >
                    {DOCS.map(doc => {
                        const active = activeSlug === doc.slug;
                        return (
                            <li key={doc.slug} className="min-w-0">
                                <button
                                    type="button"
                                    aria-current={active ? 'page' : undefined}
                                    onClick={() => openDoc(doc.slug)}
                                    className={cn(
                                        'relative flex h-8 w-full min-w-0 items-center rounded-md px-2.5 text-left text-[12.5px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/50',
                                        active
                                            ? 'bg-sidebar-accent font-medium text-sidebar-primary shadow-xs'
                                            : 'text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                    )}
                                >
                                    {active && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-1/2 left-0 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-sidebar-primary"
                                        />
                                    )}
                                    <span className="min-w-0 truncate">{doc.title[locale]}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </nav>
    );
}

function DocPagerButton({doc, direction, router}: {doc?: DocEntry; direction: 'previous' | 'next'; router: RouterLike}) {
    const {t, locale} = useLocale();
    const isNext = direction === 'next';
    const label = isNext ? t('下一篇', 'Next') : t('上一篇', 'Previous');
    const Icon = isNext ? ArrowRightIcon : ArrowLeftIcon;
    if (!doc) return <div className="hidden sm:block" aria-hidden="true" />;
    return (
        <button
            type="button"
            onClick={() => router.push(docHref(doc.slug))}
            aria-label={label + ': ' + doc.title[locale]}
            className={cn(
                'group flex min-w-0 max-w-[48%] flex-1 flex-col gap-1 rounded-lg border border-border px-4 py-3 text-left transition-colors outline-none hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:ring-2 focus-visible:ring-ring/50',
                isNext ? 'ml-auto items-end' : 'items-start',
            )}
        >
            <span className={cn('flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground', isNext && 'flex-row-reverse')}>
                <Icon className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                {label}
            </span>
            <span className="max-w-full truncate text-[13px] font-medium text-foreground">{doc.title[locale]}</span>
        </button>
    );
}

export function DocsView({router}: {router: RouterLike}) {
    const {t, locale} = useLocale();
    const currentPath = useRoutePath(router);
    const slug = docsSlugFromPath(currentPath);
    const doc = findDoc(slug);
    const index = DOCS.findIndex(item => item.slug === doc.slug);
    const previous = index > 0 ? DOCS[index - 1] : undefined;
    const next = index >= 0 && index < DOCS.length - 1 ? DOCS[index + 1] : undefined;
    const content = doc.content[locale];
    const body = useMemo(() => stripLeadingTitle(content), [content]);
    const headings = useMemo(() => extractHeadings(body), [body]);
    const headingIds = useMemo(() => headings.map(heading => heading.id), [headings]);
    const activeHeading = useActiveHeading(headingIds, slug + ':' + locale);

    useEffect(() => {
        if (!/^\/docs(?:\/|$)/.test((currentPath.split(/[?#]/)[0] ?? '').replace(/\/+$/, '') || '/')) return;
        const main = document.querySelector('main');
        if (main && typeof main.scrollTo === 'function') main.scrollTo({top: 0});
    }, [slug, currentPath]);

    return (
        <DocsRouterContext.Provider value={router}>
        <div className="min-h-full">
            <style>{highlightCss}</style>
            <div className="mx-auto flex w-full max-w-[1180px] items-start gap-8 px-4 py-6 sm:px-6 lg:px-8">
                <article className="min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                    <header className="border-b border-border bg-gradient-to-br from-primary/[0.06] via-background to-background px-6 py-7 sm:px-10">
                        <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            <FileTextIcon className="size-3.5 text-primary" aria-hidden="true" />
                            {t('文档', 'Documentation')}
                            <span className="text-muted-foreground/40">/</span>
                            <span className="normal-case tracking-normal">{doc.title[locale]}</span>
                        </p>
                        <h1 className="mt-3 text-[28px] leading-tight font-semibold tracking-tight text-foreground sm:text-[32px]">
                            {doc.title[locale]}
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{doc.description[locale]}</p>
                    </header>
                    <div className="px-6 py-7 sm:px-10 sm:py-9">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[[rehypeHighlight, {plainText: ['text']}]]}
                            components={markdownComponents}
                        >
                            {body}
                        </ReactMarkdown>
                    </div>
                    <footer className="flex items-stretch justify-between gap-3 border-t border-border bg-muted/20 px-6 py-5 sm:px-10">
                        <DocPagerButton doc={previous} direction="previous" router={router} />
                        <DocPagerButton doc={next} direction="next" router={router} />
                    </footer>
                </article>
                {headings.length > 0 && (
                    <aside className="sticky top-6 hidden w-56 shrink-0 lg:block" aria-label={t('本页目录', 'On this page')}>
                        <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                            {t('本页目录', 'On this page')}
                        </p>
                        <ul className="flex flex-col gap-0.5 border-l border-border">
                            {headings.map(heading => (
                                <li key={heading.id}>
                                    <a
                                        href={'#' + heading.id}
                                        onClick={event => {
                                            event.preventDefault();
                                            document.getElementById(heading.id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
                                        }}
                                        className={cn(
                                            '-ml-px block border-l-2 py-1 text-[12.5px] leading-5 transition-colors',
                                            heading.level === 2 ? 'pl-3' : 'pl-6',
                                            activeHeading === heading.id
                                                ? 'border-primary font-medium text-primary'
                                                : 'border-transparent text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        {heading.text}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </aside>
                )}
            </div>
        </div>
        </DocsRouterContext.Provider>
    );
}
