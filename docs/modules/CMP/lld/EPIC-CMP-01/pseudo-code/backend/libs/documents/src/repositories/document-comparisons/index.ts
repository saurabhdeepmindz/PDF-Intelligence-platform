/**
 * @file    index.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The door of the store of comparisons. In plain words: the only way other code reaches the comparisons store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/repositories/document-comparisons/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01
 * @contract none
 * @subtask  ST-CMP01-001-BE-03
 */


export * from './contract';
export { PrismaComparisonsRepository } from './database';
