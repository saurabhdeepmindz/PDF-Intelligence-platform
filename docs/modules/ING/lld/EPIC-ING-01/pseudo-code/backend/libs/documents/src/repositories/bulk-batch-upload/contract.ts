/**
 * @file    contract.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * What the batch store offers. In plain words: save a batch, note the refused files, find and list batches of one tenant, and count the documents of a batch by state.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/bulk-batch-upload/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-03
 */


import type { DocumentStatus } from '../../document-rules';

export interface RefusedFile { fileName: string; reason: string }
export interface BatchRow { id: string; tenantId: string; title?: string; fileCount: number; totalBytes: number; refused: RefusedFile[]; createdBy: string; createdAt: Date }
export interface NewBatch { id: string; tenantId: string; title?: string; fileCount: number; totalBytes: number; createdBy: string }
export interface BatchFile { id: string; originalName: string; status: DocumentStatus; statusReason?: string; jobId?: string }
export interface BatchCounts { complete: number; running: number; failed: number }
export interface BatchPage { items: BatchRow[]; nextCursor?: string }

export interface BulkBatchUploadRepository {
  save(b: NewBatch): Promise<BatchRow>;
  /** Notes the files that were refused, once all files were looked at. */
  setRefused(tenantId: string, id: string, refused: RefusedFile[]): Promise<void>;
  /** One batch of this tenant; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<BatchRow | undefined>;
  /** The batches of this tenant, newest first. */
  list(tenantId: string, o: { limit: number; cursor?: string }): Promise<BatchPage>;
  /** The documents of a batch (not removed), in the order they were made. */
  files(tenantId: string, batchId: string): Promise<BatchFile[]>;
  /** For each batch: documents complete, still running and failed, by their stored status. */
  counts(tenantId: string, batchIds: string[]): Promise<Record<string, BatchCounts>>;
}
