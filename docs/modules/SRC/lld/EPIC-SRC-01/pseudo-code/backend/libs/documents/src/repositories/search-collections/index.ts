/**
 * @file    index.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The door of the collections store. In plain words: what other code may use of the store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/repositories/search-collections/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-004
 * @ac       AC-SRC-15
 * @contract none
 * @subtask  ST-SRC01-004-BE-03
 */


export * from './contract';
export { PrismaCollectionsRepository } from './database';
