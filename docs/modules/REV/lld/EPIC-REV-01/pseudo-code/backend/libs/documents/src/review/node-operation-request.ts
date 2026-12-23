/**
 * @file    node-operation-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the body of an operation on the tree. In plain words: the revision the reviewer read, the operation (add, remove, restore, move, merge or split) and only the fields that operation takes; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/node-operation-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-REV-11, AC-SEC-REV-02
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-02
 */


import type { Problem } from '../insights/type-definitions';
import { NODE_ID } from './node-edit-request';

export const OPERATIONS = ['add', 'remove', 'restore', 'move', 'merge', 'split', 'undo'] as const;
export type OperationName = (typeof OPERATIONS)[number];
export interface NodeOperation {
  baseRevision: number; operation: OperationName;
  nodeId?: string; intoId?: string;
  /** add and move: the parent (null for the top level); undefined keeps the parent (move) or means the top level (add). */
  parentId?: string | null;
  /** add and move: the sibling after which the node goes (null for the first place); undefined means the last place. */
  afterId?: string | null;
  number?: string | null; title?: string; text?: string; at?: number;
  /** undo: the revision made by the change to undo (the seq of its entry in the history). */
  seq?: number;
}
const ALLOWED: Record<OperationName, readonly string[]> = {
  add: ['parent_id', 'after_id', 'number', 'title', 'text'], remove: ['node_id'], restore: ['node_id'], move: ['node_id', 'parent_id', 'after_id'], merge: ['node_id', 'into_id'], split: ['node_id', 'at', 'title', 'number'], undo: ['seq'],
};
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const id = (v: unknown): v is string => typeof v === 'string' && NODE_ID.test(v);

/** The body of an operation: base_revision, operation and the fields of that operation (add: title, parent_id, after_id, number, text; remove and restore: node_id; move: node_id, parent_id, after_id; merge: node_id, into_id; split: node_id, at, title, number). */
export function nodeOperationRequest(input: unknown): NodeOperation | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with base_revision and operation');
  const o = input as Record<string, unknown>;
  const rev = o.base_revision;
  if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 1 || rev > 1000000) return bad('base_revision', 'give the revision of the review you read (a whole number from 1)');
  const op = o.operation;
  if (typeof op !== 'string' || !(OPERATIONS as readonly string[]).includes(op)) return bad('operation', `give one of ${OPERATIONS.join(', ')}`);
  const name = op as OperationName;
  const extra = Object.keys(o).find((k) => k !== 'base_revision' && k !== 'operation' && !ALLOWED[name].includes(k));
  if (extra) return bad(extra, `this field is not part of the operation ${name}`);
  const out: NodeOperation = { baseRevision: rev, operation: name };
  for (const k of ['node_id', 'into_id'] as const) if (o[k] !== undefined) { if (!id(o[k])) return bad(k, 'give the identifier of a section'); out[k === 'node_id' ? 'nodeId' : 'intoId'] = o[k] as string; }
  for (const k of ['parent_id', 'after_id'] as const) if (o[k] !== undefined) { if (o[k] !== null && !id(o[k])) return bad(k, 'give the identifier of a section, or null'); out[k === 'parent_id' ? 'parentId' : 'afterId'] = o[k] as string | null; }
  if (o.title !== undefined) { if (typeof o.title !== 'string' || o.title.trim().length === 0 || o.title.length > 500 || /[\u0000-\u001f\u007f]/.test(o.title)) return bad('title', 'give a title of 1 to 500 characters'); out.title = o.title.trim(); }
  if (o.number !== undefined) { if (o.number !== null && (typeof o.number !== 'string' || o.number.trim().length === 0 || o.number.length > 40 || /[\u0000-\u001f\u007f]/.test(o.number))) return bad('number', 'give a number of 1 to 40 characters, or null'); out.number = o.number === null ? null : o.number.trim(); }
  if (o.text !== undefined) { if (typeof o.text !== 'string' || o.text.length > 200000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(o.text)) return bad('text', 'give the text (up to 200000 characters, no control characters)'); out.text = o.text; }
  if (o.at !== undefined) { if (typeof o.at !== 'number' || !Number.isInteger(o.at) || o.at < 1 || o.at > 200000) return bad('at', 'give the place in the text where it is split (a whole number from 1)'); out.at = o.at; }
  if (o.seq !== undefined) { if (typeof o.seq !== 'number' || !Number.isInteger(o.seq) || o.seq < 2 || o.seq > 1000000) return bad('seq', 'give the revision made by the change to undo (a whole number from 2)'); out.seq = o.seq; }
  const need: Record<OperationName, string[]> = { add: ['title'], remove: ['node_id'], restore: ['node_id'], move: ['node_id'], merge: ['node_id', 'into_id'], split: ['node_id', 'at', 'title'], undo: ['seq'] };
  const have = (f: string): boolean => o[f] !== undefined;
  const missing = need[name].find((f) => !have(f));
  return missing ? bad(missing, `the operation ${name} needs this field`) : out;
}
