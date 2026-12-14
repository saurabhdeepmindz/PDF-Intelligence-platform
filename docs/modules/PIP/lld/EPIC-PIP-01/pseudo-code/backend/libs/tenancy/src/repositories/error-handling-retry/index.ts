/**
 * @file    index.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The only door of the retry records. In plain words: other code imports the contract and the database class from here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/error-handling-retry/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-03
 */


export * from './contract';
export { PrismaErrorHandlingRetryRepository } from './database';
