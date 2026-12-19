/**
 * @file    flatten-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of flatten and sanitise. In plain words: the caller chooses which clean-up actions to apply (flatten forms, flatten annotations, remove metadata, scripts or hidden content); at least one is needed and nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/flatten-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-007
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-24
 * @subtask  ST-OPS01-007-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { fail } from './merge-split-rules';

export const FLATTEN_ACTIONS = ['flatten_forms', 'flatten_annotations', 'remove_metadata', 'remove_scripts', 'remove_hidden_content'] as const;
export type FlattenAction = (typeof FLATTEN_ACTIONS)[number];
export interface FlattenRequest { actions: FlattenAction[]; title?: string }
const HIDDEN = /[\u0000-\u001f\u007f]/;

/** Checks the body. The actions keep the order of the list of the contract so that two requests with the same choice give the same record. */
export function checkFlatten(input: unknown): FlattenRequest {
  const b = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const p: FieldProblem[] = Object.keys(b).filter((k) => !['actions', 'title'].includes(k)).map((k) => ({ field: k, problem: 'is not a field of this operation' }));
  const chosen = new Set<string>();
  if (!Array.isArray(b.actions) || b.actions.length < 1) p.push({ field: 'actions', problem: `must name at least one of ${FLATTEN_ACTIONS.join(', ')}` });
  else b.actions.forEach((a, i) => {
    if (typeof a !== 'string' || !(FLATTEN_ACTIONS as readonly string[]).includes(a)) p.push({ field: `actions[${i}]`, problem: `must be one of ${FLATTEN_ACTIONS.join(', ')}` });
    else if (chosen.has(a)) p.push({ field: `actions[${i}]`, problem: 'is named twice' });
    else chosen.add(a);
  });
  let title: string | undefined;
  if (b.title !== undefined) {
    title = typeof b.title === 'string' ? b.title.trim() : '';
    if (!title || title.length > 200 || HIDDEN.test(title)) { p.push({ field: 'title', problem: 'must be 1 to 200 characters without control characters' }); title = undefined; }
  }
  if (p.length) fail(p);
  return { actions: FLATTEN_ACTIONS.filter((a) => chosen.has(a)), ...(title ? { title } : {}) };
}
