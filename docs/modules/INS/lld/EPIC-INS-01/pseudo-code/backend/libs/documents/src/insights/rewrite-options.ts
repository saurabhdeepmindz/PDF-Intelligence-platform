/**
 * @file    rewrite-options.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The options of a rewrite. In plain words: reads the reading level wanted and the part of the document (a section, some pages or the whole document), before any model is called.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/rewrite-options.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-008
 * @ac       AC-INS-32, AC-INS-35, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-008-BE-02
 */


import { scopeOptions } from './text-scope';
import type { ScopeOptions } from './text-scope';
import type { Problem } from './type-definitions';

export const LEVELS = ['simple', 'standard', 'professional'] as const;
export type Level = (typeof LEVELS)[number];
export interface RewriteOptions extends ScopeOptions { level: Level }

/** Reads the options (the same names in a query and in a body); the level is simple when none is asked for. */
export function rewriteOptions(o: Record<string, unknown>, fieldOf: (n: string) => string = (n) => n): RewriteOptions | Problem[] {
  const scope = scopeOptions(o, 'rewrite', fieldOf);
  const out: Problem[] = Array.isArray(scope) ? [...scope] : [];
  const level = o.level === undefined ? 'simple' : o.level;
  if (typeof level !== 'string' || !(LEVELS as readonly string[]).includes(level)) out.push({ field: fieldOf('level'), problem: `give the reading level: ${LEVELS.join(', ')}` });
  if (out.length) return out;
  return { ...(scope as ScopeOptions), level: level as Level };
}
