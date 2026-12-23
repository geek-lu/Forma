/**
 * [INPUT]: 依赖 React Component、子节点与可选错误占位
 * [OUTPUT]: 提供包内使用的 ErrorBoundary
 * [POS]: Slot 的单项渲染错误边界，不作为公共组件导出
 */

import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = {hasError: false};

    static getDerivedStateFromError(): ErrorBoundaryState {
        return {hasError: true};
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error(error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? <b>ErrorBoundary</b>;
        }
        return this.props.children;
    }
}
