/**
 * @file    processing-logs.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of processing logs. In plain words: a tenant administrator reads the log of its own jobs and the platform support reads any; lines are only added and never changed; each line names the step, its start and end, its result and a plain reason for an error; lines are removed after the keeping time of the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/processing-logs.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { reasonFor } from '../job-rules';
import { DEFAULT_LOG_LIMIT, LOG_RULES, keepUntil, retentionFor } from '../log-rules';
import type { LogEvent, LogResult } from '../log-rules';
import type { AsynchronousJobProcessingRepository } from '../repositories/asynchronous-job-processing';
import type { ProcessingLogsRepository } from '../repositories/processing-logs';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller } from './tenant-onboarding.types';

export interface LogEntryView { id: string; jobId: string; position?: number; step?: string; event: string; result: string; errorCode?: string; reason?: string; attempt?: number; startedAt?: Date; finishedAt?: Date; createdAt: Date }
export interface LogEntryInput { jobId: string; tenantId: string; event: LogEvent; result: LogResult; position?: number; step?: string; errorCode?: string; attempt?: number; startedAt?: Date; finishedAt?: Date }
/** What the other job services call to write a line; a failure to write never stops the work being logged. */
export interface JobLogPort { record(entry: LogEntryInput): Promise<void> }
/** The tenant's own keeping time in days. Until the tenant setting is built, a stand-in answers "none", so the default applies. */
export interface RetentionPort { daysOf(tenantId: string): Promise<number | undefined> }

/**
 * ProcessingLogsService
 * Holds the business rules of the story.
 * In plain words: `record` adds a line (workers and the job services call it); `listLogs` reads the lines of one job oldest first, only of the caller's own tenant
 * (the platform administrator, who stands for the platform support, may read any); `purgeExpired` removes what is past the keeping time; nothing here changes a line.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-012; workflows W08; frd FR-142; contracts API-JOB-04
 * @story    US-PIP01-012
 * @contract API-JOB-04
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @owasp   A01 AC-SEC-PIP-01
 * @owasp   A03 AC-SEC-PIP-02
 * @owasp   A04 AC-SEC-PIP-03
 * @owasp   A09 AC-SEC-PIP-04
 */
export class ProcessingLogsService implements JobLogPort {
  constructor(
    private readonly repo: ProcessingLogsRepository,
    private readonly jobs: Pick<AsynchronousJobProcessingRepository, 'find'>,
    private readonly retention: RetentionPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * Add a line to the log of a job.
   * In plain words: the step, its start and end, its result and a short error code; no document text.
   *
   * @contract API-JOB-04
   * @ac       AC-PIP-24
   */
  async record(entry: LogEntryInput): Promise<void> {
    await this.repo.add(entry).catch(() => undefined);
  }

  /**
   * Read the log of a job.
   * In plain words: oldest first, paged, filtered by step or result; a job of another tenant, or an unknown job, is "not found".
   *
   * @contract API-JOB-04
   * @ac       AC-PIP-24, AC-PIP-25, AC-SEC-PIP-01, AC-SEC-PIP-02
   */
  async listLogs(caller: Caller, params: unknown, query: unknown): Promise<{ items: LogEntryView[]; nextCursor?: string }> {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== 'A4' && caller.role !== 'A2') await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(LOG_RULES.id, params) as { job_id: string }).job_id);
    const q = await this.checked(caller, () => this.validator.validate(LOG_RULES.list, query) as { limit?: number; cursor?: string; step?: string; result?: string });
    const job = await this.jobs.find(id);
    if (!job || (caller.role !== PLATFORM_ADMIN && job.tenantId !== caller.tenantId)) return this.refuse(caller, id, 'JOB_NOT_FOUND');
    const page = await this.repo.list({ jobId: id, step: q.step, result: q.result, limit: q.limit ?? DEFAULT_LOG_LIMIT, cursor: q.cursor });
    return { items: page.items.map((l) => ({ id: l.id, jobId: l.jobId, position: l.position, step: l.step, event: l.event, result: l.result, errorCode: l.errorCode, reason: reasonFor(l.errorCode), attempt: l.attempt, startedAt: l.startedAt, finishedAt: l.finishedAt, createdAt: l.createdAt })), nextCursor: page.nextCursor };
  }

  /**
   * Remove the lines of a tenant that are past its keeping time (called by a scheduled job).
   *
   * @contract API-JOB-04
   * @ac       AC-PIP-26
   */
  async purgeExpired(tenantId: string): Promise<number> {
    const days = retentionFor(await this.retention.daysOf(tenantId));
    const removed = await this.repo.purge({ tenantId, before: keepUntil(this.clock(), days) });
    if (removed > 0) await this.audit.write({ actorId: 'system', action: 'job_logs.purged', tenantId, result: 'success', detail: { removed, keep_days: days } });
    return removed;
  }

  private async refuse(caller: Caller, jobId: string | undefined, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'job.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(jobId ? { job_id: jobId } : {}) } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'job.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
