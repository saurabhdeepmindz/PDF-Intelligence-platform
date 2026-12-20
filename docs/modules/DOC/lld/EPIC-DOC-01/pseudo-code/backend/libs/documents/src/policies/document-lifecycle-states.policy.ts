/**
 * @file    document-lifecycle-states.policy.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The decisions of the document lifecycle. In plain words: the six states, the moves a tenant allows between them, the roles that may move a document into each state, and the clear reason when a move is refused; no database, no audit.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/policies/document-lifecycle-states.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-007-BE-02
 */


import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const LIFECYCLE_STATES = ['Draft', 'In Review', 'Approved', 'Published', 'Archived', 'Deleted'] as const;
export type LifecycleState = (typeof LIFECYCLE_STATES)[number];
/** For each state, the states a document may move to. */
export type Transitions = Readonly<Record<LifecycleState, readonly LifecycleState[]>>;
/** For each state, the roles that may move a document into it. */
export type MoveRoles = Readonly<Record<LifecycleState, readonly string[]>>;

/** {blue}The moves and the roles a tenant starts with: suggested, to be confirmed by the customer.{/blue} A deleted document has no way out here; bringing it back is the restore of the recycle bin. */
export const DEFAULT_TRANSITIONS: Transitions = {
  Draft: ['In Review', 'Deleted'],
  'In Review': ['Draft', 'Approved', 'Deleted'],
  Approved: ['In Review', 'Published', 'Archived', 'Deleted'],
  Published: ['Archived', 'Deleted'],
  Archived: ['Draft', 'Deleted'],
  Deleted: [],
};
export const DEFAULT_MOVE_ROLES: MoveRoles = {
  Draft: ['A1', 'A2', 'A4'], 'In Review': ['A1', 'A2', 'A4'], Approved: ['A2', 'A4'], Published: ['A4'], Archived: ['A4'], Deleted: ['A1', 'A2', 'A4'],
};

export const LIFECYCLE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  move: { state: { type: 'enum', values: LIFECYCLE_STATES }, comment: { type: 'string', min: 1, max: 500, optional: true } },
};

export type MoveDecision = { ok: true } | { ok: false; code: 'TRANSITION_REFUSED' | 'FORBIDDEN'; reason: string };

/** Whether a document may move from one state to another for this role; a refusal carries a reason a person can read. */
export function decideMove(from: LifecycleState, to: LifecycleState, transitions: Transitions, roles: MoveRoles, role: string): MoveDecision {
  if (!(transitions[from] ?? []).includes(to)) return { ok: false, code: 'TRANSITION_REFUSED', reason: `A document that is ${from} cannot be moved to ${to}.` };
  if (!(roles[to] ?? []).includes(role)) return { ok: false, code: 'FORBIDDEN', reason: `Your role may not move a document to ${to}.` };
  return { ok: true };
}
