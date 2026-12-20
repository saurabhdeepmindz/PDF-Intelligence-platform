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

import type { StandardReport } from '../../validation/conformance-rules';

export interface DocumentRow {
  id: string; tenantId: string; title: string; description?: string; tags: string[]; metadata: Record<string, MetadataValue>;
  profile: string; externalRef?: string; owner?: string; status: DocumentStatus; statusReason?: string; lifecycleState?: string; legalHoldAt?: Date; version: number; originalName: string; contentType: string; sizeBytes: number;
  contentHash: string; storageKey: string; repairedStorageKey?: string; repairNote?: string; classification?: string; classificationSource?: 'detected' | 'override'; pageClasses?: string[]; conformance?: StandardReport[]; pageCount?: number; jobId?: string; originalId?: string; sourceLocation?: string; batchId?: string; createdBy: string; createdAt: Date; updatedAt: Date;
}
export interface NewDocument {
  id: string; tenantId: string; title: string; description?: string; tags: string[]; metadata: Record<string, MetadataValue>; profile: string; externalRef?: string; owner?: string;
  originalName: string; contentType: string; sizeBytes: number; contentHash: string; storageKey: string; createdBy: string;
  /** Set when the file is stored as a new version of an earlier identical file: the first document of the group and this version number. */
  originalId?: string; version?: number;
  /** The address the document was fetched from, without query or credential. */
  sourceLocation?: string;
  /** The batch this document was sent in. */
  batchId?: string;
  /** A repaired copy kept beside the original (which stays unchanged) and the note saying what was repaired and what was not recovered. */
  repairedStorageKey?: string; repairNote?: string;
  /** Set to Quarantined, with the plain reasons, when the file holds active content or a scanner reported it; the document is then not processed. */
  status?: 'Quarantined'; statusReason?: string;
  /** The kind of PDF, how it was decided, and for a mixed file the class of each page. */
  classification?: string; classificationSource?: 'detected' | 'override'; pageClasses?: string[];
  /** The report of the standards check. */
  conformance?: StandardReport[];
  /** The number of pages read at upload; absent when it could not be read. */
  pageCount?: number;
}

export interface SingleFileUploadRepository {
  save(d: NewDocument): Promise<DocumentRow>;
  /** One document of this tenant that is not removed; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<DocumentRow | undefined>;
  exists(tenantId: string, id: string): Promise<boolean>;
  /** Notes the job and moves the document from Uploaded to Queued. */
  markQueued(tenantId: string, id: string, jobId: string): Promise<DocumentRow | undefined>;
  /** The earliest document of this tenant that is not removed and holds exactly this content; documents of other tenants are never looked at. */
  findByHash(tenantId: string, contentHash: string): Promise<DocumentRow | undefined>;
  /** The highest version number in the group of this first document (1 when it stands alone). */
  latestVersion(tenantId: string, originalId: string): Promise<number>;
  /** Soft delete. */
  remove(tenantId: string, id: string): Promise<void>;
}
