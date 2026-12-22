/**
 * @file    insight-request.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The request of insights. In plain words: reads the tasks asked for and checks the body of a request (the types, the limit and the options of a summary) before anything is queued.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/insight-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-SEC-INS-02
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-05
 */


import { DEFAULT_MIN_CONFIDENCE, isProblems, typesFromBody } from './type-definitions';
import type { Problem } from './type-definitions';
import type { TypeDefinition } from './classification-model';
import { entityOptions } from './entity-options';
import type { EntityOptions } from './entity-options';
import { summaryOptions } from './summary-options';
import type { SummaryOptions } from './summary-options';
import { keyPointOptions } from './key-points-options';
import { rewriteOptions } from './rewrite-options';
import type { RewriteOptions } from './rewrite-options';
import type { KeyPointOptions } from './key-points-options';
import { translationOptions } from './translation-options';
import type { TranslationOptions } from './translation-options';

export const TASKS = ['classification', 'summary', 'entities', 'translation', 'key_points', 'rewrite'] as const;
export type Task = (typeof TASKS)[number];
export interface InsightBody { tasks: Task[]; types: TypeDefinition[]; minConfidence: number; summary: SummaryOptions | null; entities: EntityOptions | null; translation: TranslationOptions | null; keyPoints: KeyPointOptions | null; rewrite: RewriteOptions | null }
const available = `available now: ${TASKS.join(', ')}`;
const fail = (fields: Problem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };

/** The tasks of a query (`tasks=classification,summary`); without the query, classification. */
export function tasksFromQuery(text: unknown): Task[] {
  if (text === undefined) return ['classification'];
  const list = typeof text === 'string' ? text.split(',') : [];
  const bad = list.findIndex((t) => !(TASKS as readonly string[]).includes(t));
  if (list.length === 0 || bad >= 0) return fail([{ field: 'tasks', problem: `give a list of tasks; ${available}` }]);
  return [...new Set(list)] as Task[];
}

/** The body of a request: the tasks, the types (for a classification), the limit and the options of a summary. */
export function insightBody(input: unknown): InsightBody {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return fail([{ field: 'body', problem: 'send an object with tasks' }]);
  const o = input as Record<string, unknown>;
  const known = ['tasks', 'types', 'min_confidence', 'scope', 'pages', 'section_id', 'length', 'audience', 'save', 'kinds', 'flag_below', 'target_language', 'for_review', 'items', 'level'];
  const extra = Object.keys(o).filter((k) => !known.includes(k));
  if (extra.length) return fail([{ field: extra[0], problem: 'this field is not part of the contract' }]);
  const tasks = o.tasks;
  if (!Array.isArray(tasks) || tasks.length === 0 || tasks.some((t) => typeof t !== 'string')) return fail([{ field: 'tasks', problem: `give a list of tasks; ${available}` }]);
  const bad = (tasks as string[]).findIndex((t) => !(TASKS as readonly string[]).includes(t));
  if (bad >= 0) return fail([{ field: `tasks[${bad}]`, problem: `this task is not available yet; ${available}` }]);
  const list = [...new Set(tasks as Task[])];
  const m = o.min_confidence;
  if (m !== undefined && (typeof m !== 'number' || !Number.isInteger(m) || m < 0 || m > 100)) return fail([{ field: 'min_confidence', problem: 'give a whole number from 0 to 100 (percent)' }]);
  let types: TypeDefinition[] = [];
  if (list.includes('classification')) { const t = typesFromBody(o.types); if (isProblems(t)) return fail(t); types = t; } else if (o.types !== undefined || m !== undefined) return fail([{ field: o.types !== undefined ? 'types' : 'min_confidence', problem: 'goes with the task classification' }]);
  let summary: SummaryOptions | null = null;
  if (list.includes('summary')) { const s = summaryOptions(o); if (Array.isArray(s)) return fail(s); summary = s; } else { const k = ['length', 'audience', 'save'].find((x) => o[x] !== undefined); if (k) return fail([{ field: k, problem: 'goes with the task summary' }]); }
  let translation: TranslationOptions | null = null;
  if (list.includes('translation')) { const t = translationOptions(o); if (Array.isArray(t)) return fail(t); translation = t; } else { const k = ['target_language', 'for_review'].find((x) => o[x] !== undefined); if (k) return fail([{ field: k, problem: 'goes with the task translation' }]); }
  let keyPoints: KeyPointOptions | null = null;
  if (list.includes('key_points')) { const k = keyPointOptions(o, typeof o.flag_below === 'number' ? o.flag_below / 100 : undefined); if (Array.isArray(k)) return fail(k); keyPoints = k; } else if (o.items !== undefined) return fail([{ field: 'items', problem: 'goes with the task key_points' }]);
  let rewrite: RewriteOptions | null = null;
  if (list.includes('rewrite')) { const r = rewriteOptions(o); if (Array.isArray(r)) return fail(r); rewrite = r; } else if (o.level !== undefined) return fail([{ field: 'level', problem: 'goes with the task rewrite' }]);
  if (!summary && !translation && !keyPoints && !rewrite) { const k = ['scope', 'pages', 'section_id'].find((x) => o[x] !== undefined); if (k) return fail([{ field: k, problem: 'goes with the tasks summary, translation, key_points and rewrite' }]); }
  let entities: EntityOptions | null = null;
  const fb = o.flag_below;
  if (fb !== undefined && (typeof fb !== 'number' || !Number.isInteger(fb) || fb < 0 || fb > 100)) return fail([{ field: 'flag_below', problem: 'give a whole number from 0 to 100 (percent)' }]);
  if (list.includes('entities')) { const e = entityOptions(o.kinds, fb === undefined ? undefined : (fb as number) / 100); if (Array.isArray(e)) return fail(e); entities = e; } else { const k = ['kinds', ...(keyPoints ? [] : ['flag_below'])].find((x) => o[x] !== undefined); if (k) return fail([{ field: k, problem: k === 'kinds' ? 'goes with the task entities' : 'goes with the tasks entities and key_points' }]); }
  return { tasks: list, types, minConfidence: m === undefined ? Math.round(DEFAULT_MIN_CONFIDENCE * 100) : (m as number), summary, entities, translation, keyPoints, rewrite };
}
