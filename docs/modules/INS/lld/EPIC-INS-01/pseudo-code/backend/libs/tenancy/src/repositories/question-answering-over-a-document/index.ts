/**
 * @file    index.ts
 * @module  EPIC-INS-01 AI understanding, answers and insights
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/tenancy/src/repositories/question-answering-over-a-document/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-INS01-005
 * @subtask ST-INS01-005-BE-03
 */

export * from './contract';
export * from './database';
