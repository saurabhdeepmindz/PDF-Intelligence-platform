/**
 * @file    index.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/tenancy/src/repositories/chat-with-document-collections/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-SRC01-005
 * @subtask ST-SRC01-005-BE-03
 */

export * from './contract';
export * from './database';
