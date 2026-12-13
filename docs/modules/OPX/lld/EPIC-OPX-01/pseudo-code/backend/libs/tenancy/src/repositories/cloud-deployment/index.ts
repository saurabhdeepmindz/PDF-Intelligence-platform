/**
 * @file    index.ts
 * @module  EPIC-OPX-01 Deployment, scalability and operations
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OPX-01-deployment-scalability-and-operations-v0.1.md
 * @lld-file      docs/modules/OPX/lld/EPIC-OPX-01/LLD-EPIC-OPX-01-deployment-scalability-and-operations-v0.1.md
 * @pseudo-source docs/modules/OPX/lld/EPIC-OPX-01/pseudo-code/backend/libs/tenancy/src/repositories/cloud-deployment/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPX01-001
 * @subtask ST-OPX01-001-BE-03
 */

export * from './contract';
export * from './database';
