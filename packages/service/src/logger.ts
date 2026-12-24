/**
 * [INPUT]: 接收日志方法、scope 前缀和颜色开关
 * [OUTPUT]: 导出结构化 Logger 工厂与 Root Cordis Logger exporter 安装器
 * [POS]: @forma-mf/service 的日志层，保持输出目标可替换
 */

import {Logger as CordisLogger, type Context} from 'cordis';

export type Logger = {
    debug(message: unknown, ...details: unknown[]): void;
    info(message: unknown, ...details: unknown[]): void;
    warn(message: unknown, ...details: unknown[]): void;
    error(message: unknown, ...details: unknown[]): void;
    child(scope: string): Logger;
};

type LoggerOutput = Pick<Console, 'debug' | 'info' | 'warn' | 'error'>;

export type LoggerOptions = {
    scope?: string;
    output?: LoggerOutput;
    colors?: boolean;
};

export type RootLoggerOptions = {
    scope?: string;
    output?: LoggerOutput;
    colors?: boolean;
    levels?: Record<string, number>;
};

export function installLogger(root: Context, options: RootLoggerOptions = {}): () => void {
    const output = options.output ?? console;
    const color = {debug: '\u001b[90m', info: '\u001b[36m', warn: '\u001b[33m', error: '\u001b[31m'} as const;
    const reset = '\u001b[0m';
    const formatter = {
        colors: false as const,
        levels: options.levels ?? {default: 3},
        export(message: {type: keyof LoggerOutput; args: unknown[]; name: string; level: number}) {
            const body = formatCordisMessage(formatter, message);
            const scope = options.scope ? `[${options.scope}] ` : '';
            const text = `${scope}[${message.name}] ${body}`;
            output[message.type](options.colors === false ? text : `${color[message.type]}${text}${reset}`);
        },
    };
    const dispose = root.logger.exporter(formatter);
    return () => { dispose(); };
}

export function createLogger(options: LoggerOptions = {}): Logger {
    const output = options.output ?? console;
    const colors = options.colors ?? true;
    const prefix = options.scope ? `[${options.scope}] ` : '';
    const color = {
        debug: '\u001b[90m',
        info: '\u001b[36m',
        warn: '\u001b[33m',
        error: '\u001b[31m',
    } as const;
    const reset = '\u001b[0m';
    const write = (method: keyof LoggerOutput, message: unknown, details: unknown[]) => {
        const text = `${prefix}${typeof message === 'string' ? message : String(message)}`;
        output[method](colors ? `${color[method]}${text}${reset}` : text, ...details);
    };

    return {
        debug: (message, ...details) => write('debug', message, details),
        info: (message, ...details) => write('info', message, details),
        warn: (message, ...details) => write('warn', message, details),
        error: (message, ...details) => write('error', message, details),
        child: scope => createLogger({
            output,
            colors,
            scope: options.scope ? `${options.scope}/${scope}` : scope,
        }),
    };
}

function formatCordisMessage(exporter: unknown, message: {args: unknown[]; name: string; type: string; level: number}): string {
    return CordisLogger.format(exporter as never, message as never);
}
