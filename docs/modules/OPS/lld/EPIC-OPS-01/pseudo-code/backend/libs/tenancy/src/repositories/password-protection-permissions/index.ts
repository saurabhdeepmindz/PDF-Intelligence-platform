/**
 * @file    index.ts
 * @module  EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/tenancy/src/repositories/password-protection-permissions/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPS01-005
 * @subtask ST-OPS01-005-BE-03
 */

export * from './contract';
export * from './database';
