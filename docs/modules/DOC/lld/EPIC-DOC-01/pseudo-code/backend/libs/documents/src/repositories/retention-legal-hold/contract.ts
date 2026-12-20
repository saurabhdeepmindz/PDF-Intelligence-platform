/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the retention store offers. In plain words: place and release a hold, find the documents due for purge, and remove one document for good unless it is on hold.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/retention-legal-hold/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-008-BE-03
 */


export interface HoldRow { documentId: string; held: boolean; reason?: string; by?: string; at?: Date }
/** A document that is due for purge, with every stored file it owns. */
export interface DueDocument { id: string; title: string; createdAt: Date; storageKeys: string[] }

export interface RetentionLegalHoldRepository {
  /** Places the hold; a hold that already stands is kept as it is (`changed` false). Undefined when the tenant has no such document. */
  place(tenantId: string, documentId: string, by: string, reason: string | undefined, at: Date): Promise<{ row: HoldRow; changed: boolean } | undefined>;
  /** Releases the hold; a document with no hold is left as it is (`changed` false). Undefined when the tenant has no such document. */
  release(tenantId: string, documentId: string): Promise<{ row: HoldRow; changed: boolean } | undefined>;
  /** The documents of this tenant stored on or before the date, not on hold, the oldest first (deleted ones included). */
  due(tenantId: string, storedOnOrBefore: Date, limit: number): Promise<DueDocument[]>;
  /** Removes the document and its versions and records for good; false when it is on hold or already gone. */
  purge(tenantId: string, documentId: string): Promise<boolean>;
}
