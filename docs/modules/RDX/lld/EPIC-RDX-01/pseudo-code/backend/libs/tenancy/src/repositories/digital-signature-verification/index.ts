/**
 * @file    index.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/tenancy/src/repositories/digital-signature-verification/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-RDX01-003
 * @subtask ST-RDX01-003-BE-03
 */

export * from './contract';
export * from './database';
