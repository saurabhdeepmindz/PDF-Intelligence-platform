/**
 * @file    redaction-requests.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The requests of the redaction. In plain words: what a person may send to add a find, to approve or reject finds; any other field is refused and each refusal names the field.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-requests.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-02
 */


import type { Problem } from '../generation/template/template-model';

export const MAX_ADDED = 100;
export const MAX_DECIDED = 2000;
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DECISIONS = ['approved', 'rejected', 'proposed'] as const;
export type Choice = (typeof DECISIONS)[number];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const shown = (key: string): string => key.replace(/[^A-Za-z0-9_.\[\]-]/g, '?').slice(0, 60);
const unknownKeys = (input: Record<string, unknown>, allowed: string[], prefix = ''): Problem[] => Object.keys(input).filter((k) => !allowed.includes(k)).map((k) => ({ field: prefix + shown(k), problem: 'is not a field of this request' }));

export interface AddedPlace { blockId: string; start: number; end: number; type: string }

/** The finds a person adds (a place in a block of the text), or the problems found. */
export function addItemsRequest(input: unknown): AddedPlace[] | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with items' }];
  const problems = unknownKeys(input, ['items']);
  const items = input.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_ADDED) return [...problems, { field: 'items', problem: `must be a list of 1 to ${MAX_ADDED} places` }];
  items.forEach((it, i) => {
    if (!isObject(it)) { problems.push({ field: `items[${i}]`, problem: 'must be an object with block_id, start and end' }); return; }
    problems.push(...unknownKeys(it, ['block_id', 'start', 'end', 'type'], `items[${i}].`));
    if (typeof it.block_id !== 'string' || it.block_id.length < 1 || it.block_id.length > 200) problems.push({ field: `items[${i}].block_id`, problem: 'must be text of 1 to 200 characters' });
    if (!Number.isInteger(it.start) || (it.start as number) < 0) problems.push({ field: `items[${i}].start`, problem: 'must be a whole number from 0' });
    else if (!Number.isInteger(it.end) || (it.end as number) <= (it.start as number)) problems.push({ field: `items[${i}].end`, problem: 'must be a whole number after start' });
    if (it.type !== undefined && (typeof it.type !== 'string' || !NAME.test(it.type))) problems.push({ field: `items[${i}].type`, problem: 'must be 2 to 40 characters: small letters, digits and _, starting with a letter' });
  });
  if (problems.length) return problems.slice(0, 50);
  return items.map((it) => ({ blockId: (it as Record<string, string>).block_id, start: (it as Record<string, number>).start, end: (it as Record<string, number>).end, type: ((it as Record<string, string>).type) ?? 'manual' }));
}

export type DecisionsRequest = { all: Choice } | { list: Array<{ id: string; decision: Choice }> };

/** The decisions of a person: the same for every find, or one for each find named; exactly one of the two. */
export function decisionsRequest(input: unknown): DecisionsRequest | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with decisions or all' }];
  const problems = unknownKeys(input, ['decisions', 'all']);
  const { decisions, all } = input;
  if ((decisions === undefined) === (all === undefined)) return [...problems, { field: 'decisions', problem: 'give exactly one of decisions (a list) and all (one decision for every find)' }];
  if (all !== undefined) {
    if (typeof all !== 'string' || !(DECISIONS as readonly string[]).includes(all)) problems.push({ field: 'all', problem: `must be one of ${DECISIONS.join(', ')}` });
    return problems.length ? problems : { all: all as Choice };
  }
  if (!Array.isArray(decisions) || decisions.length < 1 || decisions.length > MAX_DECIDED) return [...problems, { field: 'decisions', problem: `must be a list of 1 to ${MAX_DECIDED} decisions` }];
  decisions.forEach((d, i) => {
    if (!isObject(d)) { problems.push({ field: `decisions[${i}]`, problem: 'must be an object with id and decision' }); return; }
    problems.push(...unknownKeys(d, ['id', 'decision'], `decisions[${i}].`));
    if (typeof d.id !== 'string' || !UUID.test(d.id)) problems.push({ field: `decisions[${i}].id`, problem: 'must be the identifier of a find' });
    if (typeof d.decision !== 'string' || !(DECISIONS as readonly string[]).includes(d.decision)) problems.push({ field: `decisions[${i}].decision`, problem: `must be one of ${DECISIONS.join(', ')}` });
  });
  const seen = new Set<string>();
  decisions.forEach((d, i) => { const id = isObject(d) && typeof d.id === 'string' ? d.id.toLowerCase() : ''; if (id && seen.has(id)) problems.push({ field: `decisions[${i}].id`, problem: 'names a find that is already decided in this list' }); seen.add(id); });
  if (problems.length) return problems.slice(0, 50);
  return { list: decisions.map((d) => ({ id: (d as Record<string, string>).id.toLowerCase(), decision: (d as Record<string, string>).decision as Choice })) };
}
