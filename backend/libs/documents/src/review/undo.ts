/**
 * @file    undo.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Undoes one recorded change. In plain words: puts the sections a change touched back to what they were before it, but only when nothing later touched the same sections; otherwise it says so and changes nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/undo.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-006
 * @ac       AC-REV-26, AC-REV-27
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-02
 */



import type { ReviewNode } from './draft';
import { arranged } from './node-operations';
import type { Applied } from './node-operations';

/** What an undo needs to know of a recorded change: the kind, the section it was about, and the values before and after it. */
export interface UndoSource { kind: string; nodeId: string | null; before: Record<string, unknown>; after: Record<string, unknown> }
const blocked = (): never => { throw Object.assign(new Error('UNDO_BLOCKED'), { hint: 'A later change touched the same sections, so this change cannot be undone on its own. Undo the later change first.' }); };
const stable = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
/** Two sections are the same when they hold the same values; their place in the reading order is not counted. */
const same = (a: ReviewNode | null | undefined, b: unknown): boolean => {
  const strip = (n: unknown): unknown => (n && typeof n === 'object' ? Object.fromEntries(Object.entries(n as Record<string, unknown>).filter(([k]) => k !== 'order' && k !== 'level')) : n ?? null);
  return stable(strip(a ?? null)) === stable(strip(b));
};
const FIELDS = ['number', 'title', 'text'] as const;

/** The draft with the change undone: the sections it touched are put back; `changed` lists them and `before`/`after` give the values for the record of the undo. */
export function undoChange(nodes: readonly ReviewNode[], ev: UndoSource): Applied & { before: Record<string, unknown>; after: Record<string, unknown> } {
  const now = new Map(nodes.map((n) => [n.id, n]));
  let wanted: Record<string, ReviewNode | null>;
  let expected: Record<string, unknown>;
  if (ev.kind === 'edit_node') {
    const cur = now.get(ev.nodeId ?? '');
    if (!cur) return blocked();
    if (FIELDS.some((k) => k in ev.after && cur[k] !== ev.after[k])) return blocked();
    const back: ReviewNode = { ...cur, ...Object.fromEntries(FIELDS.filter((k) => k in ev.before).map((k) => [k, ev.before[k]])) } as ReviewNode;
    back.edited = back.number !== back.original.number || back.title !== back.original.title || back.text !== back.original.text || !!back.added;
    wanted = { [cur.id]: back }; expected = { [cur.id]: cur };
  } else if (ev.kind === 'node_operation') {
    wanted = (ev.before.nodes ?? {}) as Record<string, ReviewNode | null>;
    expected = (ev.after.nodes ?? {}) as Record<string, unknown>;
    for (const id of Object.keys(expected)) if (!same(now.get(id), expected[id])) return blocked();
  } else return blocked();
  const ids = Object.keys(wanted);
  const gone = new Set(ids.filter((id) => wanted[id] === null));
  const kept = nodes.filter((n) => !gone.has(n.id)).map((n) => (wanted[n.id] ? { ...(wanted[n.id] as ReviewNode) } : { ...n }));
  const have = new Set(kept.map((n) => n.id));
  const restored = ids.filter((id) => wanted[id] && !have.has(id)).map((id) => ({ ...(wanted[id] as ReviewNode) }));
  const all = [...kept, ...restored];
  const ok = new Set(all.map((n) => n.id));
  if (all.some((n) => n.parentId !== null && !ok.has(n.parentId))) return blocked();
  const next = arranged(all, new Map(all.map((n) => [n.id, n.order])));
  if (next.length !== all.length) return blocked();
  const touched = ids.filter((id) => !same(now.get(id), wanted[id]));
  return {
    nodes: next, changed: touched, primary: ev.nodeId ?? touched[0] ?? '',
    before: Object.fromEntries(touched.map((id) => [id, now.get(id) ?? null])),
    after: Object.fromEntries(touched.map((id) => [id, wanted[id] ? next.find((n) => n.id === id) ?? null : null])),
  };
}
