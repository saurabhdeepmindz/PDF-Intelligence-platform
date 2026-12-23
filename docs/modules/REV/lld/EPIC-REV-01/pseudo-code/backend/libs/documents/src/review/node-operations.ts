/**
 * @file    node-operations.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Changes the tree of a review. In plain words: adds, removes, restores, moves, merges and splits sections in the working draft, keeps each section's link to its source page, renumbers the sections that carry a number, and says which sections changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/node-operations.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-02
 */


import type { ReviewNode } from './draft';
import { MAX_NODES } from './draft';
import type { NodeOperation } from './node-operation-request';

export interface Applied { nodes: ReviewNode[]; changed: string[]; primary: string }
const NUMBERED = /^\d+(\.\d+)*\.?$/;
const fail = (code: string, problem?: string): never => { throw Object.assign(new Error(code), problem ? { fields: [{ field: 'operation', problem }] } : {}); };

const childrenOf = (nodes: readonly ReviewNode[], parent: string | null): ReviewNode[] => nodes.filter((n) => n.parentId === parent);
/** The node and everything under it. */
function subtree(nodes: readonly ReviewNode[], rootId: string): ReviewNode[] {
  const out: ReviewNode[] = [];
  const walk = (id: string): void => { const n = nodes.find((x) => x.id === id); if (!n) return; out.push(n); for (const c of childrenOf(nodes, id)) walk(c.id); };
  walk(rootId);
  return out;
}
/** Puts the nodes in reading order (each parent before its children, siblings by their place), gives each its level and order. */
export function arranged(nodes: ReviewNode[], sibling: Map<string, number>): ReviewNode[] {
  const out: ReviewNode[] = [];
  const walk = (parent: string | null, level: number): void => {
    const kids = nodes.filter((n) => n.parentId === parent).sort((a, b) => (sibling.get(a.id) ?? 0) - (sibling.get(b.id) ?? 0));
    for (const k of kids) { out.push({ ...k, level }); walk(k.id, level + 1); }
  };
  walk(null, 1);
  return out.map((n, i) => ({ ...n, order: i + 1 }));
}
/** The numbers of the sections that carry a number follow their place: 1, 2 for the top level and 1.1, 1.2 under 1 (a trailing dot of the top level is kept). Removed sections do not count. */
function renumbered(nodes: ReviewNode[]): ReviewNode[] {
  const out = nodes.map((n) => ({ ...n }));
  const walk = (parent: string | null, prefix: string, dot: boolean): void => {
    let i = 0;
    for (const n of out.filter((x) => x.parentId === parent && !x.removed)) {
      if (n.number !== null && NUMBERED.test(n.number)) {
        i += 1;
        const plain = prefix ? `${prefix}.${i}` : `${i}`;
        const keep = prefix ? false : n.number.endsWith('.') || dot;
        n.number = keep ? `${plain}.` : plain;
        n.edited = n.number !== n.original.number || n.title !== n.original.title || n.text !== n.original.text || !!n.added;
        walk(n.id, plain, keep);
      } else walk(n.id, prefix, dot);
    }
  };
  walk(null, '', false);
  return out;
}
const freshId = (nodes: readonly ReviewNode[]): string => { let k = 1; const used = new Set(nodes.map((n) => n.id)); while (used.has(`n${k}`)) k += 1; return `n${k}`; };

/** Applies one operation to the draft; the answer is the new draft, the ids of the sections that differ from before and the section the operation is about. */
export function applyOperation(before: readonly ReviewNode[], op: NodeOperation): Applied {
  let nodes = before.map((n) => ({ ...n }));
  const find = (id: string | undefined | null): ReviewNode => nodes.find((n) => n.id === id) ?? fail('NODE_NOT_FOUND');
  const sibling = new Map<string, number>(nodes.map((n, i) => [n.id, i * 2]));
  const place = (n: ReviewNode, parent: string | null, after: string | null | undefined): void => {
    const kids = childrenOf(nodes, parent).filter((k) => k.id !== n.id).sort((x, y) => (sibling.get(x.id) ?? 0) - (sibling.get(y.id) ?? 0));
    if (after !== undefined && after !== null && !kids.some((k) => k.id === after)) fail('VALIDATION_FAILED', 'after_id is not a section under that parent');
    const prev = after === null ? -1 : after === undefined ? kids.length - 1 : kids.findIndex((k) => k.id === after);
    const lo = prev < 0 ? -1 : (sibling.get(kids[prev].id) ?? 0);
    const hi = prev + 1 < kids.length ? (sibling.get(kids[prev + 1].id) ?? 0) : lo + 4;
    sibling.set(n.id, lo + (hi - lo) / 2);
  };
  if (op.operation === 'undo') fail('VALIDATION_FAILED', 'an undo is not a change of the tree');
  let primary = op.nodeId ?? '';
  if (op.operation === 'add') {
    if (nodes.length >= MAX_NODES) fail('VALIDATION_FAILED', `a review holds at most ${MAX_NODES} sections`);
    const parent = op.parentId ?? null;
    if (parent !== null && find(parent).removed) fail('VALIDATION_FAILED', 'the parent was removed');
    const n: ReviewNode = { id: freshId(nodes), parentId: parent, level: 1, order: 0, number: op.number ?? null, title: op.title as string, text: op.text ?? '', source: null, confidence: 1, needsReview: false, reason: null, original: { number: null, title: null, text: '' }, edited: true, removed: false, added: true };
    nodes.push(n); place(n, parent, op.afterId);
    primary = n.id;
  } else if (op.operation === 'remove') {
    const root = find(op.nodeId);
    if (root.removed) fail('VALIDATION_FAILED', 'the section is already removed');
    const ids = new Set(subtree(nodes, root.id).filter((n) => !n.removed).map((n) => n.id));
    nodes = nodes.map((n) => (ids.has(n.id) ? { ...n, removed: true, removedWith: root.id } : n));
  } else if (op.operation === 'restore') {
    const root = find(op.nodeId);
    if (!root.removed || root.removedWith !== root.id) fail('VALIDATION_FAILED', 'only a section that was removed can be restored');
    const up = root.parentId === null ? null : find(root.parentId);
    if (up?.removed) fail('VALIDATION_FAILED', 'the parent of the section is removed; restore it first');
    nodes = nodes.map((n) => (n.removed && n.removedWith === root.id ? { ...n, removed: false, removedWith: null } : n));
  } else if (op.operation === 'move') {
    const n = find(op.nodeId);
    if (n.removed) fail('VALIDATION_FAILED', 'the section is removed');
    const parent = op.parentId === undefined ? n.parentId : op.parentId;
    if (parent !== null) { if (find(parent).removed) fail('VALIDATION_FAILED', 'the new parent was removed'); if (subtree(nodes, n.id).some((x) => x.id === parent)) fail('VALIDATION_FAILED', 'a section cannot be moved under itself'); }
    n.parentId = parent; place(n, parent, op.afterId);
  } else if (op.operation === 'merge') {
    const from = find(op.nodeId);
    const into = find(op.intoId);
    if (from.id === into.id) fail('VALIDATION_FAILED', 'give two different sections');
    if (from.removed || into.removed) fail('VALIDATION_FAILED', 'a removed section cannot be merged');
    if (from.parentId !== into.parentId) fail('VALIDATION_FAILED', 'the two sections must have the same parent');
    into.text = [into.text, from.text].filter((t) => t.length > 0).join('\n');
    into.extraSources = [...(into.extraSources ?? []), ...(from.source ? [from.source] : []), ...(from.extraSources ?? [])];
    into.needsReview = into.needsReview || from.needsReview; into.confidence = Math.min(into.confidence, from.confidence);
    into.reason = into.reason ?? from.reason; into.edited = true;
    for (const c of childrenOf(nodes, from.id)) { c.parentId = into.id; place(c, into.id, undefined); }
    from.removed = true; from.removedWith = `merge:${into.id}`;
    primary = into.id;
  } else {
    const n = find(op.nodeId);
    if (n.removed) fail('VALIDATION_FAILED', 'the section is removed');
    if (nodes.length >= MAX_NODES) fail('VALIDATION_FAILED', `a review holds at most ${MAX_NODES} sections`);
    const first = n.text.slice(0, op.at as number).trimEnd();
    const second = n.text.slice(op.at as number).replace(/^\s+/, '');
    if (first.length === 0 || second.length === 0) fail('VALIDATION_FAILED', 'at must fall inside the text, with text on both sides');
    const part: ReviewNode = { ...n, id: freshId(nodes), number: op.number ?? null, title: op.title as string, text: second, original: { number: null, title: null, text: '' }, edited: true, added: true, removed: false, removedWith: null, extraSources: undefined };
    n.text = first; n.edited = true;
    nodes.push(part); place(part, n.parentId, n.id);
    primary = n.id;
  }
  const next = renumbered(arranged(nodes, sibling));
  const was = new Map(before.map((n) => [n.id, JSON.stringify(n)]));
  return { nodes: next, changed: next.filter((n) => was.get(n.id) !== JSON.stringify(n)).map((n) => n.id), primary };
}
