/**
 * @file    contract.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * What the document store offers. In plain words: save a document row, find it, note its job, and remove it; every call names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/single-file-upload/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-001-BE-03
 */


import type { DocumentStatus, MetadataValue } from '../../document-rules';

export interface DocumentRow {
  id: string; tenantId: string; title: string; description?: string; tags: string[]; metadata: Record<string, MetadataValue>;
  profile: string; externalRef?: string; owner?: string; status: DocumentStatus; statusReason?: string; version: number; originalName: string; contentType: string; sizeBytes: number;
  contentHash: string; storageKey: string; jobId?: string; createdBy: string; createdAt: Date; updatedAt: Date;
}
export interface NewDocument {
  id: string; tenantId: string; title: string; description?: string; tags: string[]; metadata: Record<string, MetadataValue>; profile: string; externalRef?: string; owner?: string;
  originalName: string; contentType: string; sizeBytes: number; contentHash: string; storageKey: string; createdBy: string;
}

export interface SingleFileUploadRepository {
  save(d: NewDocument): Promise<DocumentRow>;
  /** One document of this tenant that is not removed; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<DocumentRow | undefined>;
  exists(tenantId: string, id: string): Promise<boolean>;
  /** Notes the job and moves the document from Uploaded to Queued. */
  markQueued(tenantId: string, id: string, jobId: string): Promise<DocumentRow | undefined>;
  /** Soft delete. */
  remove(tenantId: string, id: string): Promise<void>;
}
