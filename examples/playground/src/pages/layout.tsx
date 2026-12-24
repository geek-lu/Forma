/**
 * [INPUT]: 依赖 shared.json、Manifest、宿主插槽服务与 React Router 的 Outlet 上下文
 * [OUTPUT]: 导出共享壳层 Layout、常驻页面插槽 PageLayout 与按路由提交清单的 PageManifest
 * [POS]: 子路由切换清单时保留 page 插槽，旧页面随插件卸载退出
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import {useCallback, useLayoutEffect, useMemo, useState} from 'react';
import type {ISlotService, SlotRegistration} from '@forma-mf/slot';
import {FormaProvider, Manifest, Slot, type ManifestProps} from '@forma-mf/react';
import {Outlet, useOutletContext} from 'react-router';
import shared from '../manifests/shared.json';
import {manifestUI} from './manifest-ui';

export function PageManifest(props: ManifestProps) {
    return (
        <Manifest {...props} {...manifestUI}>
            <PageReady />
        </Manifest>
    );
}

function PageReady() {
    const commit = useOutletContext<() => void>();
    useLayoutEffect(commit, [commit]);
    return null;
}

const emptyPage: readonly SlotRegistration[] = [];

export function PageLayout({slot}: {slot: ISlotService}) {
    const [page, setPage] = useState(emptyPage);
    const commit = useCallback(() => setPage(slot.getSnapshot('page')), [slot]);

    // 只展示已提交且仍在运行的页面，跳过切页时短暂共存的注册项。
    const reader = useMemo(() => ({
        subscribe: slot.subscribe,
        getSnapshot(name: string) {
            const current = slot.getSnapshot(name);
            if (name !== 'page') return current;
            return page.every(item => current.includes(item)) ? page : emptyPage;
        },
    }), [slot, page]);

    return (
        <>
            <Outlet context={commit} />
            <FormaProvider slot={reader}>
                <Slot name="page" />
            </FormaProvider>
        </>
    );
}

export default function Layout() {
    return (
        <Manifest value={shared} {...manifestUI}>
            <Slot name="root">
                <Outlet />
            </Slot>
            <Slot name="overlays" />
        </Manifest>
    );
}
