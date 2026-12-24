/**
 * @file    contract.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The controls of a document and the port to keep them. In plain words: whether download, print and copy are allowed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/download-export-controls/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-03
 */


/** What a reader may do with a published document. Everything is allowed until a publisher blocks it. */
export interface Controls { download: boolean; print: boolean; copy: boolean }
export const ALLOW_ALL: Controls = { download: true, print: true, copy: true };
export interface ControlsRow extends Controls { tenantId: string; documentId: string; setBy: string | null; setAt: Date | null }
export interface ControlsChange extends Controls { tenantId: string; documentId: string; setBy: string; setAt: Date }

export interface ControlsRepository {
  /** The controls of this tenant's document, or nothing when none were ever set (also when the document belongs to another tenant). */
  find(tenantId: string, documentId: string): Promise<ControlsRow | undefined>;
  /** Keep the controls of a document (the first ones create the record of the document, not yet published). */
  save(change: ControlsChange): Promise<ControlsRow>;
}
