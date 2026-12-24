/**
 * @file    contract.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The record of the audience of a document and the port to keep it. In plain words: who may see the published document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/audience-access-rules/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-03
 */


import type { Audience } from '../../audience-policy';

/** The audience of a document, with who set it and when (nothing set: all users) and whether the document is published now. */
export interface AudienceRow extends Audience { tenantId: string; documentId: string; setBy: string | null; setAt: Date | null; published: boolean }
export interface AudienceChange { tenantId: string; documentId: string; mode: Audience['mode']; roles: string[]; groups: string[]; setBy: string; setAt: Date }

export interface AudienceRepository {
  /** The audience of this tenant's document, or nothing when none was ever set (also when the document belongs to another tenant). */
  find(tenantId: string, documentId: string): Promise<AudienceRow | undefined>;
  /** Keep the audience of a document (the first one creates the record of the document, not yet published). */
  save(change: AudienceChange): Promise<AudienceRow>;
}
