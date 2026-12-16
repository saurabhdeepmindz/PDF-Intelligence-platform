/**
 * @file    contract.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * What the status store offers. In plain words: read a document, read the progress of its job, record a change of status and read the history.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/processing-status-tracking/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-009-BE-03
 */


import type { DocumentStatus } from '../../document-rules';
import type { DocumentRow } from '../single-file-upload';
import type { JobProgress } from '../../status-rules';

export interface StatusEvent { status: DocumentStatus; reason?: string; at: Date }

export interface ProcessingStatusTrackingRepository {
  /** One document of this tenant that is not removed; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<DocumentRow | undefined>;
  /** The job of a document with its steps, only when the job belongs to the tenant. */
  jobProgress(tenantId: string, jobId: string): Promise<JobProgress | undefined>;
  /** Moves the document to the status and records the change with its time, in one write; nothing happens when the status is the same. */
  recordStatus(tenantId: string, id: string, status: DocumentStatus, reason?: string): Promise<boolean>;
  /** Every change of status, oldest first. */
  history(tenantId: string, id: string): Promise<StatusEvent[]>;
}
