/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the recycle-bin store offers. In plain words: read the deleted documents of a tenant, find one with the state it had, bring it back with its record, and find those whose window has ended.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/soft-delete-restore/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-009-BE-03
 */


import type { LifecycleState } from '../../policies/document-lifecycle-states.policy';
import type { LifecycleEvent } from '../document-lifecycle-states';
import type { DueDocument } from '../retention-legal-hold';

/** A deleted document as the recycle bin shows it. */
export interface BinnedDocument { id: string; title: string; deletedAt: Date; before: LifecycleState | undefined }

export interface SoftDeleteRestoreRepository {
  /** The deleted documents of this tenant, the latest delete first. */
  binned(tenantId: string, limit: number): Promise<BinnedDocument[]>;
  /** One deleted document; undefined when the tenant has none with this identifier (or it was never deleted). */
  find(tenantId: string, documentId: string): Promise<BinnedDocument | undefined>;
  /** Brings the document back in the given state and writes the record in one step. Undefined when it is not in the bin (any more). */
  restore(tenantId: string, documentId: string, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined>;
  /** The deleted documents of this tenant that were deleted on or before the date and are not on hold, with every file they own. */
  expired(tenantId: string, deletedOnOrBefore: Date, limit: number): Promise<DueDocument[]>;
}
