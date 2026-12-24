// @vitest-environment jsdom
/**
 * [INPUT]: 依赖 React、Testing Library、公开适配器入口和可控的清单提交函数
 * [OUTPUT]: 验证同步对象、异步加载、父子合并、取消、拒绝与重试
 * [POS]: @forma-mf/react 的清单组件契约测试，真实插件装卸由 playground 覆盖
 */

import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {StrictMode} from 'react';
import {afterEach, expect, it, vi} from 'vitest';
import {FormaProvider, Manifest, type ManifestErrorProps, type ManifestValue} from '../src/index.js';

const slot = {getSnapshot: () => [], subscribe: () => () => {}};
const shared = {plugins: {app: {name: 'app', version: '1', entry: '/app.js'}}};
const orders = {plugins: {list: {name: 'list', version: '1', entry: '/list.js'}}};

function host() {
    const applyManifest = vi.fn(async (target: unknown) => ({
        accepted: true,
        revision: (target as {revision: number}).revision,
        failures: [],
    }));
    return {slot, applyManifest};
}

function Retry({error, retry}: ManifestErrorProps) {
    return <button onClick={retry}>{error?.message}</button>;
}

afterEach(cleanup);

it('同步对象与异步子清单合并，严格模式只提交一次，保留指定修订号', async () => {
    const forma = host();
    const load = vi.fn(async () => orders);
    render(
        <StrictMode>
            <FormaProvider forma={forma}>
                <Manifest value={{...shared, revision: 8}}>
                    <Manifest load={load}>订单</Manifest>
                </Manifest>
            </FormaProvider>
        </StrictMode>,
    );
    await screen.findByText('订单');
    expect(forma.applyManifest.mock.calls).toEqual([
        [{...shared, revision: 8}],
        [{revision: 9, plugins: {...shared.plugins, ...orders.plugins}}],
    ]);
    expect(shared.plugins).not.toHaveProperty('list');
});

it('异步输入被同步对象替换时取消旧请求，迟到的数据不提交', async () => {
    const forma = host();
    let resolve!: (value: ManifestValue) => void;
    const load = vi.fn((_signal: AbortSignal) => new Promise<ManifestValue>(done => { resolve = done; }));
    const view = render(
        <FormaProvider forma={forma}>
            <Manifest load={load} fallback="加载中">旧页面</Manifest>
        </FormaProvider>,
    );
    expect(screen.getByText('加载中')).toBeTruthy();
    view.rerender(<FormaProvider forma={forma}><Manifest value={orders}>新页面</Manifest></FormaProvider>);
    await screen.findByText('新页面');
    expect(load.mock.calls[0][0].aborted).toBe(true);
    await act(async () => resolve(shared));
    expect(forma.applyManifest.mock.calls).toEqual([[{...orders, revision: 1}]]);
    expect(screen.queryByText('旧页面')).toBeNull();
});

it('异步加载失败可以重试，成功前不渲染 children', async () => {
    const forma = host();
    const load = vi.fn(async () => orders).mockRejectedValueOnce(new Error('重试下载'));
    render(
        <FormaProvider forma={forma}>
            <Manifest load={load} errorFallback={Retry}>订单</Manifest>
        </FormaProvider>,
    );
    const retry = await screen.findByRole('button', {name: '重试下载'});
    expect(forma.applyManifest).not.toHaveBeenCalled();
    expect(screen.queryByText('订单')).toBeNull();
    fireEvent.click(retry);
    await screen.findByText('订单');
    expect(load).toHaveBeenCalledTimes(2);
    expect(forma.applyManifest).toHaveBeenCalledTimes(1);
});

it('不把 Loader 拒绝的旧清单显示为成功', async () => {
    const forma = host();
    forma.applyManifest.mockResolvedValueOnce({accepted: false, revision: 1, failures: []});
    render(
        <FormaProvider forma={forma}>
            <Manifest value={shared} errorFallback={Retry}>过期页面</Manifest>
        </FormaProvider>,
    );
    await screen.findByText(/已过期/);
    expect(screen.queryByText('过期页面')).toBeNull();
});

it('仅注入插槽时提示需要提供 forma', () => {
    expect(() => render(
        <FormaProvider slot={slot}><Manifest value={orders} /></FormaProvider>,
    )).toThrow(/FormaProvider.*forma/);
});
