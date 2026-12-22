/**
 * @file    entity-options.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The options of entity extraction. In plain words: reads which kinds of entity are wanted (a comma list in a query, a list in a body; all kinds when none is named) and the confidence below which an entity is flagged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/entity-options.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-003
 * @ac       AC-INS-12, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-003-BE-03
 */


import { ENTITY_KINDS } from './entity-model';
import type { EntityKind } from './entity-model';
import type { Problem } from './type-definitions';

export const DEFAULT_ENTITY_FLAG = 0.6;
export interface EntityOptions { kinds: EntityKind[]; flagBelow: number }

/** The kinds wanted: all of them when none is named; a name that is not a kind is named in the problem. */
export function entityOptions(kinds: unknown, flagBelow: number | undefined, field = 'kinds'): EntityOptions | Problem[] {
  if (kinds === undefined) return { kinds: [...ENTITY_KINDS], flagBelow: flagBelow ?? DEFAULT_ENTITY_FLAG };
  const list = Array.isArray(kinds) ? kinds : typeof kinds === 'string' ? kinds.split(',') : null;
  const bad = list === null || list.length === 0 ? 0 : list.findIndex((k) => typeof k !== 'string' || !(ENTITY_KINDS as readonly string[]).includes(k));
  if (list === null || list.length === 0 || bad >= 0) return [{ field: Array.isArray(kinds) && bad >= 0 ? `${field}[${bad}]` : field, problem: `give kinds from: ${ENTITY_KINDS.join(', ')}` }];
  return { kinds: [...new Set(list as EntityKind[])], flagBelow: flagBelow ?? DEFAULT_ENTITY_FLAG };
}
