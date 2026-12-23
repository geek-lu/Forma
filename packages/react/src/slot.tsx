/**
 * [INPUT]: 依赖 useSlotService 快照/订阅、React 外部存储 Hook、ErrorBoundary、createPortal、注册组件 name 与全局 dev 标记
 * [OUTPUT]: 导出 Slot 与 SlotProps；按注册顺序渲染组件，dev 为真时用顶层 Portal 浮层绘制完整彩色边框与组件名角标
 * [POS]: React 适配器的插槽视图；调试层不参与业务布局、不接收指针事件，并始终绘制在弹层/抽屉之上
 */

import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from 'react';
import type {ComponentType} from 'react';
import {createPortal} from 'react-dom';
import type {SlotRegistration} from '@forma/slot';
import {useSlotService} from './provider.js';
import {ErrorBoundary} from './ErrorBoundary.js';

export type SlotProps<P extends object = {}> = P & {
    name: string;
};

declare global {
    /** 开发调试开关：为 true 时 Slot 为每个注册项显示彩色边框与组件名角标。 */
    var dev: boolean | undefined;
}

type NamedComponent = {
    displayName?: string | null;
    name?: string;
};

function componentOwner(value: unknown): string | undefined {
    if (typeof value === 'function') {
        const component = value as NamedComponent;
        return component.displayName || component.name || undefined;
    }
    if (value && typeof value === 'object') {
        return (value as NamedComponent).displayName || undefined;
    }
    return undefined;
}

function hslToHex(hue: number, saturation: number, lightness: number) {
    const l = lightness / 100;
    const a = (saturation / 100) * Math.min(l, 1 - l);
    const channel = (n: number) => {
        const k = (n + hue / 30) % 12;
        const value = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(255 * value).toString(16).padStart(2, '0');
    };
    return '#' + channel(0) + channel(8) + channel(4);
}

function withAlpha(hex: string, alpha: number) {
    const red = Number.parseInt(hex.slice(1, 3), 16);
    const green = Number.parseInt(hex.slice(3, 5), 16);
    const blue = Number.parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + red + ', ' + green + ', ' + blue + ', ' + alpha + ')';
}

function contrastWithWhite(hex: string) {
    const channels = [1, 3, 5].map(index => {
        const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
        return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    const luminance = 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
    return 1.05 / (luminance + 0.05);
}

const debugHueSeed = Math.random() * 360;
let debugColorCursor = 0;

function randomDebugColor() {
    const hue = (debugHueSeed + debugColorCursor * 137.508 + Math.random() * 16) % 360;
    debugColorCursor++;
    const saturation = 62 + Math.floor(Math.random() * 24);
    for (const lightness of [48, 44, 40, 36, 32, 28, 24]) {
        const color = hslToHex(hue, saturation, lightness);
        if (contrastWithWhite(color) >= 4) return color;
    }
    return '#334155';
}

const DEBUG_LAYER_Z_INDEX = 2147483647;

const debugColorCache = new Map<string, string>();

function debugColorFor(registrationId: string) {
    let color = debugColorCache.get(registrationId);
    if (!color) {
        color = randomDebugColor();
        debugColorCache.set(registrationId, color);
    }
    return color;
}

function shortName(owner: string) {
    const parts = owner.split(/[-_\s]+/).filter(Boolean);
    if (parts.length === 0) return owner.slice(0, 3).toUpperCase() || '?';
    if (parts.length === 1) return parts[0]!.slice(0, 3).toUpperCase();
    return parts.map(part => part[0]!).join('').slice(0, 4).toUpperCase();
}

function labelWidthFor(text: string) {
    return Math.ceil(text.length * 5.8 + 12);
}

type ViewportRect = {
    left: number;
    top: number;
    width: number;
    height: number;
};

type DebugBox = {
    registrationId: string;
    owner: string;
    color: string;
    rect: ViewportRect;
    shortLabel: string;
    fullLabel: string;
    shortWidth: number;
    fullWidth: number;
    shortLeft: number;
    fullLeft: number;
    labelTop: number;
};

type AnchorsRef = {current: Map<string, HTMLElement>};

function collectElementRects(node: ChildNode, rects: ViewportRect[]) {
    if (node.nodeType === 3) {
        const text = node.textContent;
        if (!text || !text.trim()) return;
        try {
            const range = document.createRange();
            range.selectNodeContents(node);
            if (typeof range.getClientRects !== 'function') return;
            for (const rect of Array.from(range.getClientRects())) {
                if (rect.width > 0 || rect.height > 0) {
                    rects.push({left: rect.left, top: rect.top, width: rect.width, height: rect.height});
                }
            }
        }
        catch {
            // jsdom 等环境可能未实现 Range 测量，退回只测元素。
        }
        return;
    }
    if (node.nodeType !== 1) return;
    const element = node as HTMLElement;
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    if (style.display === 'contents') {
        for (const child of Array.from(element.childNodes)) collectElementRects(child, rects);
        return;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
        rects.push({left: rect.left, top: rect.top, width: rect.width, height: rect.height});
    }
}

function unionRect(rects: readonly ViewportRect[]): ViewportRect | undefined {
    if (rects.length === 0) return undefined;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const rect of rects) {
        left = Math.min(left, rect.left);
        top = Math.min(top, rect.top);
        right = Math.max(right, rect.left + rect.width);
        bottom = Math.max(bottom, rect.top + rect.height);
    }
    return {
        left: Math.round(left),
        top: Math.round(top),
        width: Math.round(right - left),
        height: Math.round(bottom - top),
    };
}

function measureRegistration(anchor: HTMLElement): ViewportRect | undefined {
    const rects: ViewportRect[] = [];
    for (const child of Array.from(anchor.childNodes)) collectElementRects(child, rects);
    return unionRect(rects);
}

function clipRectFor(anchor: HTMLElement) {
    let left = 0;
    let top = 0;
    let right = window.innerWidth;
    let bottom = window.innerHeight;
    let current = anchor.parentElement;
    while (current) {
        const style = window.getComputedStyle(current);
        const clips = (value: string) => value !== '' && value !== 'visible';
        if (clips(style.overflowX) || clips(style.overflowY)) {
            const rect = current.getBoundingClientRect();
            left = Math.max(left, rect.left);
            top = Math.max(top, rect.top);
            right = Math.min(right, rect.right);
            bottom = Math.min(bottom, rect.bottom);
        }
        current = current.parentElement;
    }
    return {left, top, right, bottom};
}

function sameBoxes(left: readonly DebugBox[], right: readonly DebugBox[]) {
    if (left.length !== right.length) return false;
    for (let index = 0; index < left.length; index++) {
        const a = left[index]!;
        const b = right[index]!;
        if (
            a.registrationId !== b.registrationId ||
            a.owner !== b.owner ||
            a.rect.left !== b.rect.left ||
            a.rect.top !== b.rect.top ||
            a.rect.width !== b.rect.width ||
            a.rect.height !== b.rect.height ||
            a.shortWidth !== b.shortWidth ||
            a.fullWidth !== b.fullWidth ||
            a.shortLeft !== b.shortLeft ||
            a.fullLeft !== b.fullLeft ||
            a.labelTop !== b.labelTop
        ) {
            return false;
        }
    }
    return true;
}

function measureSlot(
    slotName: string,
    registrations: readonly SlotRegistration[],
    anchorsRef: AnchorsRef,
): DebugBox[] {
    const entries: {
        registrationId: string;
        owner: string;
        color: string;
        rect: ViewportRect;
        shortLabel: string;
        fullLabel: string;
        shortWidth: number;
        fullWidth: number;
    }[] = [];
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    for (const registration of registrations) {
        const anchor = anchorsRef.current.get(registration.id);
        if (!anchor) continue;
        const measured = measureRegistration(anchor);
        if (!measured || (measured.width === 0 && measured.height === 0)) continue;
        const clip = clipRectFor(anchor);
        const left = Math.max(measured.left, clip.left);
        const top = Math.max(measured.top, clip.top);
        const right = Math.min(measured.left + measured.width, clip.right);
        const bottom = Math.min(measured.top + measured.height, clip.bottom);
        if (right <= left || bottom <= top) continue;
        const rect = {
            left: Math.round(left),
            top: Math.round(top),
            width: Math.round(right - left),
            height: Math.round(bottom - top),
        };
        if (rect.width <= 0 || rect.height <= 0) continue;
        const owner = componentOwner(registration.value) ?? registration.id;
        const shortLabel = shortName(owner);
        const fullLabel = owner + ' · ' + slotName;
        entries.push({
            registrationId: registration.id,
            owner,
            color: debugColorFor(registration.id),
            rect,
            shortLabel,
            fullLabel,
            shortWidth: labelWidthFor(shortLabel),
            fullWidth: labelWidthFor(fullLabel),
        });
    }

    const placed: {left: number; right: number; top: number; bottom: number}[] = [];
    const labelHeight = 14;
    return entries.map(entry => {
        const right = Math.min(Math.max(4, entry.rect.left + entry.rect.width), Math.max(4, viewportWidth - 4));
        const left = Math.max(4, right - entry.shortWidth);
        let top = Math.max(2, entry.rect.top);
        const maxTop = Math.max(2, viewportHeight - labelHeight - 2);
        let guard = 0;
        while (
            guard < 80 &&
            top < maxTop &&
            placed.some(item => (
                left < item.right - 1 &&
                right > item.left + 1 &&
                top < item.bottom &&
                top + labelHeight > item.top
            ))
        ) {
            top += labelHeight;
            guard++;
        }
        top = Math.min(top, maxTop);
        placed.push({left, right, top, bottom: top + labelHeight});
        return {
            ...entry,
            shortLeft: left,
            fullLeft: Math.max(4, right - entry.fullWidth),
            labelTop: top,
        };
    });
}

type SlotDebugOverlayProps = {
    slotName: string;
    registrations: readonly SlotRegistration[];
    anchorsRef: AnchorsRef;
};

function SlotDebugOverlay({slotName, registrations, anchorsRef}: SlotDebugOverlayProps) {
    const [boxes, setBoxes] = useState<DebugBox[]>([]);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const hoveredRef = useRef<string | null>(null);

    useEffect(() => {
        if (!boxes.some(box => box.registrationId === hoveredRef.current)) {
            hoveredRef.current = null;
            setHoveredId(null);
        }
        const setHovered = (id: string | null) => {
            if (hoveredRef.current === id) return;
            hoveredRef.current = id;
            setHoveredId(id);
        };
        const onPointerMove = (event: PointerEvent) => {
            const x = event.clientX;
            const y = event.clientY;
            let hit: DebugBox | undefined;
            const current = hoveredRef.current;
            if (current) {
                const active = boxes.find(box => box.registrationId === current);
                if (
                    active &&
                    x >= active.fullLeft &&
                    x <= active.fullLeft + active.fullWidth &&
                    y >= active.labelTop &&
                    y <= active.labelTop + 14
                ) {
                    hit = active;
                }
            }
            if (!hit) {
                hit = boxes.find(box => (
                    x >= box.shortLeft &&
                    x <= box.shortLeft + box.shortWidth &&
                    y >= box.labelTop &&
                    y <= box.labelTop + 14
                ));
            }
            setHovered(hit?.registrationId ?? null);
        };
        const clear = () => setHovered(null);
        window.addEventListener('pointermove', onPointerMove, true);
        window.addEventListener('blur', clear);
        document.documentElement.addEventListener('pointerleave', clear);
        return () => {
            window.removeEventListener('pointermove', onPointerMove, true);
            window.removeEventListener('blur', clear);
            document.documentElement.removeEventListener('pointerleave', clear);
        };
    }, [boxes]);

    useLayoutEffect(() => {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        let disposed = false;
        let frame = 0;
        let timeout = 0;

        const update = () => {
            if (disposed) return;
            const next = measureSlot(slotName, registrations, anchorsRef);
            setBoxes(previous => (sameBoxes(previous, next) ? previous : next));
        };
        const schedule = () => {
            if (disposed) return;
            if (typeof window.requestAnimationFrame === 'function') {
                if (frame !== 0) return;
                frame = window.requestAnimationFrame(() => {
                    frame = 0;
                    update();
                });
            }
            else if (timeout === 0) {
                timeout = window.setTimeout(() => {
                    timeout = 0;
                    update();
                }, 0);
            }
        };

        update();
        const timer = window.setInterval(update, 200);
        window.addEventListener('resize', schedule);
        window.addEventListener('scroll', schedule, true);

        let resizeObserver: ResizeObserver | undefined;
        if (typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(schedule);
            const observed = new Set<Element>();
            const observe = (element: Element | null) => {
                if (!element || observed.has(element)) return;
                observed.add(element);
                resizeObserver?.observe(element);
            };
            for (const anchor of anchorsRef.current.values()) {
                observe(anchor.parentElement);
                for (const child of Array.from(anchor.children)) observe(child);
            }
        }

        return () => {
            disposed = true;
            window.clearInterval(timer);
            if (frame !== 0 && typeof window.cancelAnimationFrame === 'function') {
                window.cancelAnimationFrame(frame);
            }
            if (timeout !== 0) window.clearTimeout(timeout);
            window.removeEventListener('resize', schedule);
            window.removeEventListener('scroll', schedule, true);
            resizeObserver?.disconnect();
        };
    }, [slotName, registrations, anchorsRef]);

    if (boxes.length === 0 || typeof document === 'undefined' || !document.body) return null;

    return createPortal(
        <div
            data-forma-slot-debug-layer="true"
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: DEBUG_LAYER_Z_INDEX,
                pointerEvents: 'none',
                overflow: 'visible',
            }}
        >
            {boxes.map(box => {
                const hovered = hoveredId === box.registrationId;
                return (
                    <div
                        key={box.registrationId}
                        data-forma-slot-debug="true"
                        data-forma-slot={slotName}
                        data-forma-component={box.owner}
                        style={{
                            position: 'fixed',
                            left: box.rect.left,
                            top: box.rect.top,
                            width: box.rect.width,
                            height: box.rect.height,
                            boxSizing: 'border-box',
                            borderRadius: 2,
                            outline: '1px solid ' + withAlpha(box.color, 0.72),
                            outlineOffset: -1,
                            pointerEvents: 'none',
                        }}
                    >
                        <span
                            aria-hidden="true"
                            data-forma-slot-label="true"
                            data-full-label={box.fullLabel}
                            data-hovered={hovered ? 'true' : undefined}
                            style={{
                                position: 'absolute',
                                left: (hovered ? box.fullLeft : box.shortLeft) - box.rect.left,
                                top: box.labelTop - box.rect.top,
                                zIndex: hovered ? 5 : 2,
                                width: hovered ? box.fullWidth : box.shortWidth,
                                padding: '1px 4px 1px',
                                borderRadius: 2,
                                background: box.color,
                                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.12)',
                                color: '#fff',
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                fontSize: 9,
                                fontWeight: 700,
                                lineHeight: 1.35,
                                letterSpacing: '0.01em',
                                whiteSpace: 'nowrap',
                                textAlign: 'center',
                                pointerEvents: 'none',
                                userSelect: 'none',
                                transition: 'left 110ms ease, width 110ms ease',
                            }}
                        >
                            {hovered ? box.fullLabel : box.shortLabel}
                        </span>
                    </div>
                );
            })}
        </div>,
        document.body,
    );
}

export function Slot<P extends object = {}>({name, ...props}: SlotProps<P>) {
    const slotService = useSlotService();
    const anchorsRef = useRef<Map<string, HTMLElement>>(new Map());

    const subscribe = useCallback(
        (onStoreChange: () => void) => slotService.subscribe(name, onStoreChange),
        [slotService, name],
    );
    const getSnapshot = useCallback(
        () => slotService.getSnapshot(name),
        [slotService, name],
    );

    const registrations = useSyncExternalStore(subscribe, getSnapshot);
    const debug = globalThis.dev === true;

    if (!debug) {
        return (
            <>
                {registrations.map(registration => {
                    const Component = registration.value as ComponentType<P>;
                    return (
                        <ErrorBoundary key={registration.id}>
                            <Component {...(props as P)} />
                        </ErrorBoundary>
                    );
                })}
            </>
        );
    }

    return (
        <>
            {registrations.map(registration => {
                const Component = registration.value as ComponentType<P>;
                const owner = componentOwner(registration.value) ?? registration.id;
                return (
                    <span
                        key={registration.id}
                        ref={node => {
                            if (node) anchorsRef.current.set(registration.id, node);
                            else anchorsRef.current.delete(registration.id);
                        }}
                        data-forma-slot-anchor="true"
                        data-forma-slot={name}
                        data-forma-component={owner}
                        style={{display: 'contents'}}
                    >
                        <ErrorBoundary>
                            <Component {...(props as P)} />
                        </ErrorBoundary>
                    </span>
                );
            })}
            <SlotDebugOverlay
                slotName={name}
                registrations={registrations}
                anchorsRef={anchorsRef}
            />
        </>
    );
}
