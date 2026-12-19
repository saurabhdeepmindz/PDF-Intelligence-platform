/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the version store offers. In plain words: the versions of one document, one version by number, and the adding of a new version that becomes the current one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/version-management/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-03
 */


import type { StandardReport } from '../../validation/conformance-rules';

/** One version of a document. `current` is true for the version the document shows. */
export interface VersionRow {
  documentId: string; tenantId: string; version: number; originalName: string; sizeBytes: number; contentHash: string;
  storageKey: string; repairedStorageKey?: string; pageCount?: number; source: string; createdBy: string; createdAt: Date; current: boolean;
}
export interface NewVersion {
  storageKey: string; repairedStorageKey?: string; repairNote?: string; contentHash: string; sizeBytes: number; originalName: string;
  contentType: string; pageCount?: number; createdBy: string; conformance: StandardReport[];
}
export interface VersionPage { items: VersionRow[]; nextCursor?: string }

export interface VersionManagementRepository {
  /** The versions of this document, the newest first, after the given number; undefined when the tenant has no such document. */
  list(tenantId: string, documentId: string, limit: number, after?: number): Promise<VersionPage | undefined>;
  find(tenantId: string, documentId: string, version: number): Promise<VersionRow | undefined>;
  /** Adds the next version and makes it the current one: the document shows the new file and goes back to Uploaded. Undefined when the document is gone; CONFLICT when another version was added at the same time. */
  add(tenantId: string, documentId: string, v: NewVersion): Promise<VersionRow | undefined>;
}
