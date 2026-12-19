/**
 * @file    contract.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * What the catalogue store offers. In plain words: one page of the documents of a tenant, filtered, sorted and continued from a cursor.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/document-catalogue/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-03
 */


import type { CatalogueQuery } from '../../catalogue-rules';
import type { DocumentRow } from '../single-file-upload/contract';

export interface CataloguePage { items: DocumentRow[]; nextCursor?: string }

export interface DocumentCatalogueRepository {
  /** The documents of this tenant that are not removed, one page; the cursor of the page is given when more follow. */
  list(tenantId: string, q: CatalogueQuery): Promise<CataloguePage>;
}
