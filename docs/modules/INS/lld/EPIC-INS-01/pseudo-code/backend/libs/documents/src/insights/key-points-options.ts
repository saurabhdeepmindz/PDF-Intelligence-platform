/**
 * @file    key-points-options.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The options of the key points task. In plain words: reads which kinds of item are wanted, the part of the document and the limit below which an item is flagged, before any model is called.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/key-points-options.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-007
 * @ac       AC-INS-28, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-007-BE-02
 */


import { scopeOptions } from './text-scope';
import type { ScopeOptions } from './text-scope';
import type { Problem } from './type-definitions';

export const ITEM_KINDS = ['key_point', 'obligation', 'deadline', 'risk', 'action_item'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];
export const DEFAULT_FLAG = 0.6;
export interface KeyPointOptions extends ScopeOptions { items: ItemKind[]; flagBelow: number }

/** Reads the options (the same names in a query and in a body): items as a comma list or a list, default all five. */
export function keyPointOptions(o: Record<string, unknown>, flagBelow: number | undefined, fieldOf: (n: string) => string = (n) => n): KeyPointOptions | Problem[] {
  const scope = scopeOptions(o, 'read', fieldOf);
  const out: Problem[] = Array.isArray(scope) ? [...scope] : [];
  let items: ItemKind[] = [...ITEM_KINDS];
  if (o.items !== undefined) {
    const list = Array.isArray(o.items) ? o.items : typeof o.items === 'string' ? o.items.split(',') : null;
    const bad = list === null || list.length === 0 ? 0 : list.findIndex((k) => typeof k !== 'string' || !(ITEM_KINDS as readonly string[]).includes(k));
    if (list === null || list.length === 0 || bad >= 0) out.push({ field: Array.isArray(o.items) && bad >= 0 ? `${fieldOf('items')}[${bad}]` : fieldOf('items'), problem: `give items from: ${ITEM_KINDS.join(', ')}` });
    else items = [...new Set(list as ItemKind[])];
  }
  if (out.length) return out;
  return { ...(scope as ScopeOptions), items, flagBelow: flagBelow ?? DEFAULT_FLAG };
}
