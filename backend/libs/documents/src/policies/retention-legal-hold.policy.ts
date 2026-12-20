/**
 * @file    retention-legal-hold.policy.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The decisions of retention and legal hold. In plain words: when a document falls due for purge, how far ahead a person may look, who may place a hold, and the rule that a document on hold is never removed; no database, no audit.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/policies/retention-legal-hold.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-008-BE-02
 */


import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** The roles that may place or release a hold. {blue}Suggested: A2 and A4; the contract lists A1 and A5 as well.{/blue} */
export const HOLD_ROLES: readonly string[] = ['A2', 'A4'];
export const MAX_LOOK_AHEAD_DAYS = 365;
/** How many documents one purge run removes; the scheduler runs again for the rest. */
export const PURGE_BATCH = 100;

export const RETENTION_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  hold: { reason: { type: 'string', min: 1, max: 500, optional: true } },
  due: { within_days: { type: 'int', min: 0, max: MAX_LOOK_AHEAD_DAYS, optional: true } },
};

/** The day a document falls due for purge: the retention years after it was stored (calendar years, UTC). */
export function purgeDate(createdAt: Date, years: number): Date {
  const d = new Date(createdAt);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d;
}

/** Documents stored on or before this moment are due, or due within `withinDays` days when looking ahead. */
export function purgeCutoff(now: Date, years: number, withinDays = 0): Date {
  const d = new Date(now);
  d.setUTCFullYear(d.getUTCFullYear() - years);
  d.setUTCDate(d.getUTCDate() + withinDays);
  return d;
}

/** A document on legal hold is never removed, by any route or by a purge. */
export const mayPurge = (heldAt: Date | undefined | null): boolean => !heldAt;
