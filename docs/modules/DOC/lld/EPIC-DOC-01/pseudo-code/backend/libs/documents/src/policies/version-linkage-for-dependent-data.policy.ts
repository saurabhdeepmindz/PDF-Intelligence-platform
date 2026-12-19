/**
 * @file    version-linkage-for-dependent-data.policy.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The decisions of version linkage. In plain words: which version dependent data is tied to or read from, whether data tied to a version still has its version, and whether data may be carried over to a new version; no database, no audit.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/policies/version-linkage-for-dependent-data.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-006
 * @ac       AC-DOC-15, AC-DOC-16, AC-DOC-17, AC-DOC-18, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-006-BE-02
 */


/** The exact version a piece of dependent data (structure, annotation, feedback) belongs to. */
export interface VersionLink { documentId: string; version: number }
export type VersionDecision = { ok: true; version: number; defaulted: boolean } | { ok: false; reason: 'VERSION_UNKNOWN' };

/** A request names a version, or gets the current one when it names none (FR-020.3). A version that does not exist is refused. */
export function decideVersion(requested: number | undefined, current: number, known: readonly number[]): VersionDecision {
  if (requested === undefined) return { ok: true, version: current, defaulted: true };
  return known.includes(requested) ? { ok: true, version: requested, defaulted: false } : { ok: false, reason: 'VERSION_UNKNOWN' };
}

/** Dependent data stays with the version it was made on: a new version never moves or removes it (FR-020.2). */
export const keepsAfterNewVersion = (link: VersionLink, known: readonly number[]): boolean => known.includes(link.version);

/** Carrying data over to a newer version is a separate action: the customer must allow it and a person must choose it (FR-020.4). */
export function mayCarryOver(allowedByCustomer: boolean, chosenByPerson: boolean, from: number, to: number, current: number): boolean {
  return allowedByCustomer && chosenByPerson && from < to && to <= current;
}
