/**
 * @file    priority-scheduling.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of priority and cancel. In plain words: workers take queued jobs by lane with ageing so no lane starves; a person cancels a job that is queued or running, of the own tenant only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/priority-scheduling.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { RERUN_RULES } from '../job-rules';
import type { PrioritySchedulingRepository } from '../repositories/priority-scheduling';
import { dispatchOrder } from '../scheduling-rules';
import type { JobLogPort } from './processing-logs.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

export interface CancelView { jobId: string; state: string }
export interface NextJob { jobId: string; tenantId: string; priority: string; runAfter?: Date }
const WINDOW = 500;

/**
 * PrioritySchedulingService
 * Holds the business rules of the story.
 * In plain words: `nextJobs` tells a worker which queued jobs to take, highest lane first, a waiting job moving up over time; `cancelJob` stops a queued or running job
 * of the caller's own tenant (the platform administrator may cancel any) and nothing else; every refusal is audited without values.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-009; workflows W19, W20; frd FR-139; contracts API-JOB-05
 * @story    US-PIP01-009
 * @contract API-JOB-05
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @owasp   A01 AC-SEC-PIP-01
 * @owasp   A03 AC-SEC-PIP-02
 * @owasp   A04 AC-SEC-PIP-03
 * @owasp   A09 AC-SEC-PIP-04
 */
export class PrioritySchedulingService {
  constructor(
    private readonly repo: PrioritySchedulingRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly clock: () => Date = () => new Date(),
    /** Writes the lines of the processing log; none when not given. */
    private readonly logs?: JobLogPort,
  ) {}

  /**
   * The jobs a worker takes next (called by the workers, not over HTTP).
   * In plain words: only jobs that may start now; higher lanes first; a job that has waited long enough moves up.
   *
   * @contract API-JOB-05
   * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15
   */
  async nextJobs(limit: number): Promise<NextJob[]> {
    const now = this.clock();
    const ready = await this.repo.ready(now, WINDOW);
    return dispatchOrder(ready, now).slice(0, Math.max(0, limit)).map((j) => ({ jobId: j.id, tenantId: j.tenantId, priority: j.priority, runAfter: j.runAfter }));
  }

  /**
   * Cancel a job.
   * In plain words: a queued or running job and its open steps become cancelled together; a finished job cannot be cancelled.
   *
   * @contract API-JOB-05
   * @ac       AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
   */
  async cancelJob(caller: Caller, params: unknown, key?: string): Promise<CancelView> {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== 'A4') await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(RERUN_RULES.id, params) as { job_id: string }).job_id);
    return this.once(caller, `cancel:${id}`, key, async () => {
      const job = await this.repo.find(id);
      if (!job || (caller.role !== PLATFORM_ADMIN && job.tenantId !== caller.tenantId)) return this.refuse(caller, id, 'JOB_NOT_FOUND');
      const was = job.state;
      const done = await this.repo.cancel(id);
      if (!done) return this.refuse(caller, id, 'JOB_NOT_CANCELLABLE');
      await this.audit.write({ actorId: caller.userId, action: 'job.cancelled', tenantId: done.tenantId, targetId: id, result: 'success', detail: { was } });
      await this.logs?.record({ jobId: id, tenantId: done.tenantId, event: 'job.cancelled', result: 'info' });
      return { jobId: id, state: done.state };
    });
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

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}
