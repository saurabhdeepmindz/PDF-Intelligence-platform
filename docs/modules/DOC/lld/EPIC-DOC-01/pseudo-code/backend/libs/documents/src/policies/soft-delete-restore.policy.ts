/**
 * @file    soft-delete-restore.policy.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The decisions of the recycle bin. In plain words: a deleted document can be restored until its restore window ends, the window is counted in days from the delete, and a document whose window has ended is the one a purge may remove; no database, no audit.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/policies/soft-delete-restore.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-009-BE-02
 */


import type { FieldRule } from '@pdf/security';
import type { LifecycleState } from './document-lifecycle-states.policy';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** How many documents one run of the bin clean-up removes; the schedule runs again for the rest. */
export const BIN_BATCH = 100;
export const BIN_PAGE = 100;

export const RESTORE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  restore: { comment: { type: 'string', min: 1, max: 500, optional: true } },
};

/** The last moment a deleted document can be restored: the window in days after the delete. */
export function restoreDeadline(deletedAt: Date, windowDays: number): Date {
  const d = new Date(deletedAt);
  d.setUTCDate(d.getUTCDate() + windowDays);
  return d;
}

/** A document can be restored up to and including the deadline. */
export const withinWindow = (deletedAt: Date, windowDays: number, now: Date): boolean => now.getTime() <= restoreDeadline(deletedAt, windowDays).getTime();

/** Documents deleted on or before this moment have lost their window and may be removed for good. */
export function expiryCutoff(now: Date, windowDays: number): Date {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - windowDays);
  return d;
}

/** A restored document goes back to the state it had before the delete; one that has no record of it becomes a Draft. */
export const stateAfterRestore = (before: LifecycleState | undefined): LifecycleState => (before && before !== 'Deleted' ? before : 'Draft');
