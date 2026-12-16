/**
 * @file    contract.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * What the upload store offers. In plain words: open an upload, keep its parts, close it and list the ones that ran out of time; every call names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/large-file-resumable-upload/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-003-BE-03
 */


export type UploadStatus = 'open' | 'completed' | 'cancelled' | 'expired';
export interface UploadRow {
  id: string; tenantId: string; fileName: string; sizeBytes: number; partSizeBytes: number; totalParts: number; sha256?: string;
  fields: Record<string, unknown>; status: UploadStatus; expiresAt: Date; documentId?: string; createdBy: string; createdAt: Date;
}
export interface NewUpload { tenantId: string; fileName: string; sizeBytes: number; partSizeBytes: number; totalParts: number; sha256?: string; fields: Record<string, unknown>; expiresAt: Date; createdBy: string }
export interface PartRow { partNumber: number; sizeBytes: number; sha256: string; storageKey: string }

export interface LargeFileResumableUploadRepository {
  create(u: NewUpload): Promise<UploadRow>;
  /** One upload of this tenant; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<UploadRow | undefined>;
  /** Uploads of this tenant that are open and not out of time. */
  countOpen(tenantId: string, now: Date): Promise<number>;
  /** The parts received, in order of number. */
  parts(uploadId: string): Promise<PartRow[]>;
  /** Keeps a part of an open upload; returns the key of the part it replaced, if any. */
  savePart(tenantId: string, uploadId: string, part: PartRow): Promise<{ replacedKey?: string } | undefined>;
  /** Closes an open upload (completed with its document, cancelled or expired), removes the part rows and returns the keys of the part files; undefined when it was not open. */
  close(tenantId: string, id: string, status: 'completed' | 'cancelled' | 'expired', documentId?: string): Promise<string[] | undefined>;
  /** Open uploads whose time is over, oldest first. */
  stale(now: Date, max: number): Promise<{ id: string; tenantId: string }[]>;
}
