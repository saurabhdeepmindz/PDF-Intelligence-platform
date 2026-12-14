/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the log records. In plain words: what the service may ask of the database to add a line, read the lines of a job in order and remove lines past their keeping time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/processing-logs/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-03
 */


export interface LogLine {
  id: string; jobId: string; tenantId: string; position?: number; step?: string; event: string; result: string; errorCode?: string; attempt?: number;
  startedAt?: Date; finishedAt?: Date; createdAt: Date;
}
export type NewLogLine = Omit<LogLine, 'id' | 'createdAt'>;
export interface LogPage { items: LogLine[]; nextCursor?: string }

export interface ProcessingLogsRepository {
  add(line: NewLogLine): Promise<LogLine>;
  /** The lines of one job, oldest first. */
  list(o: { jobId: string; step?: string; result?: string; limit: number; cursor?: string }): Promise<LogPage>;
  /** Removes the lines of a tenant written before `before`; returns how many. */
  purge(o: { tenantId: string; before: Date }): Promise<number>;
}
