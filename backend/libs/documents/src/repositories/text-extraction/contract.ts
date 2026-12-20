/**
 * @file    contract.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The shape of the store of extracted content. In plain words: find the content read from one version of a document and keep it; the first copy kept wins when two reads run at the same time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/repositories/text-extraction/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-03
 */


import type { ExtractedContentRow } from '../../extraction/content-model';

export type { ExtractedContentRow };

export interface TextExtractionRepository {
  /** The content read from this version of this tenant's document; undefined when none is kept. */
  find(tenantId: string, documentId: string, version: number): Promise<ExtractedContentRow | undefined>;
  /** Keeps the content; when another read kept it first, that copy is returned and nothing is changed. */
  save(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow>;
  /** Puts a newer reading in place of the kept one (after another engine read the file), or keeps it when none is kept. */
  replace(row: Omit<ExtractedContentRow, 'extractedAt'>): Promise<ExtractedContentRow>;
}
