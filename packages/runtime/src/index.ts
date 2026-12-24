/**
 * [INPUT]: 依赖 Forma 实现与宿主选项类型
 * [OUTPUT]: 提供 createForma，并转出宿主配置与清单结果类型
 * [POS]: @forma-mf/runtime 的唯一公共入口
 */

import {Forma as FormaImpl} from './Forma.js';

import type {Forma as IForma, FormaOptions} from './types.js';

export type {Forma, FormaOptions} from './types.js';
export type {EntryPolicy, ManifestFailure, ManifestResult} from '@forma-mf/loader';

export function createForma(options: FormaOptions): IForma {
    return new FormaImpl(options);
}
