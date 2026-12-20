/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the lifecycle store offers. In plain words: read the state of a document, move it from one state to another together with the record of the change, and read the record.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/document-lifecycle-states/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-007-BE-03
 */


import type { LifecycleState } from '../../policies/document-lifecycle-states.policy';

/** One change of state: who, when and the comment where given. */
export interface LifecycleEvent { documentId: string; tenantId: string; from: LifecycleState; to: LifecycleState; comment?: string; actorId: string; at: Date }

export interface DocumentLifecycleStatesRepository {
  /** The state of a document of this tenant; undefined when the tenant has no such document (a deleted document is gone). */
  find(tenantId: string, documentId: string): Promise<{ state: LifecycleState } | undefined>;
  /** Moves the document and writes the record of the change in one step. Undefined when the document is gone; CONFLICT when its state is no longer `from`; LEGAL_HOLD when the move is a delete and the document is on legal hold. Moving to Deleted also removes it from every read. */
  move(tenantId: string, documentId: string, from: LifecycleState, to: LifecycleState, actorId: string, comment?: string): Promise<LifecycleEvent | undefined>;
  /** Every change of state of the document, the oldest first; undefined when the document is gone. */
  history(tenantId: string, documentId: string): Promise<LifecycleEvent[] | undefined>;
}
