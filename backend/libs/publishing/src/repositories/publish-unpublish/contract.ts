/**
 * @file    contract.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The records of publication and the port to keep them. In plain words: what is saved about the publication of a document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/publish-unpublish/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-03
 */


export type PublicationStatus = 'published' | 'unpublished' | 'expired';
/** The publication of a document (one row for each document, so one published version at a time). The identifier is the one of the document. */
export interface PublicationRow {
  id: string; tenantId: string; documentId: string; status: PublicationStatus;
  /** The version of the document and the revision of its review that are published (kept after an unpublish, for the record). */
  version: number | null; revision: number | null; note: string | null;
  publishedBy: string | null; publishedAt: Date | null; unpublishedBy: string | null; unpublishedAt: Date | null;
  /** When the expiry date took the document off publication (it stays stored and is available to administrators). */
  expiredAt: Date | null;
  createdAt: Date; updatedAt: Date;
}
/** What the publish and unpublish calls write; the expiry and the schedule are kept by the schedule store. */
export type PublicationChange = Pick<PublicationRow, 'tenantId' | 'documentId' | 'status' | 'version' | 'revision' | 'note' | 'publishedBy' | 'publishedAt' | 'unpublishedBy' | 'unpublishedAt'>;

export interface PublicationsRepository {
  /** The publication of this tenant for this document, or nothing (also when the document belongs to another tenant). */
  find(tenantId: string, documentId: string): Promise<PublicationRow | undefined>;
  /** Keep the publication of a document (the first one creates it), only when nobody changed it since `had` was read (the state, version and revision are compared); nothing is saved and nothing is returned when somebody did. */
  save(change: PublicationChange, had: PublicationRow | undefined): Promise<PublicationRow | undefined>;
}
