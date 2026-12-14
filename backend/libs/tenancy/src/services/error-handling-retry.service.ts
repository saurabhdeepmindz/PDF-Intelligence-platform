/**
 * @file    error-handling-retry.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of retry. In plain words: a failed step is tried again after a longer wait each time, up to the number of retries of the tenant; when they are used up the job is failed with a reason and a failed event is raised; a person starts a failed job again from the step that failed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/error-handling-retry.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { ERROR_CODES, RERUN_RULES, afterFailure, reasonFor, retriesFor } from '../job-rules';
import type { AfterFailure } from '../job-rules';
import { resumePoint } from '../job-rules';
import type { StepCode } from '../pipeline-rules';
import type { ErrorHandlingRetryRepository } from '../repositories/error-handling-retry';
import type { JobLogPort } from './processing-logs.service';
import type { JobQueuePort } from './predefined-pipelines.service';
import type { TenantFlags } from './model-routing-fallback.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

/** The tenant's own number of retries per step. Until the tenant setting is built, a stand-in answers "none", so the defaults apply. */
export interface RetrySettingsPort { overrides(tenantId: string): Promise<Partial<Record<StepCode, number>>> }
/** Raises an event for the webhooks and mail (job.failed). Ids and codes only, never document text. */
export interface JobEventPort { raise(name: 'job.failed', payload: { jobId: string; tenantId: string; step: string; errorCode: string; reason: string }): Promise<void> }
export interface RerunView { jobId: string; state: string; resumeFromStep?: string }
export interface FailureOutcome { attempts: number; decision: AfterFailure; reason: string }
const CLOSED = new Set(['deleting', 'removed']);

/**
 * ErrorHandlingRetryService
 * Holds the business rules of the story.
 * In plain words: the worker reports a failed try here; the service counts it, decides to wait and retry or to fail the job for good, and tells the outside world once;
 * a platform administrator or a tenant administrator may start a failed job again, and only a job of the caller's own tenant.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-008; workflows W19, W20; frd FR-138; contracts API-JOB-03
 * @story    US-PIP01-008
 * @contract API-JOB-03
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @owasp   A01 AC-SEC-PIP-01
 * @owasp   A03 AC-SEC-PIP-02
 * @owasp   A04 AC-SEC-PIP-03
 * @owasp   A09 AC-SEC-PIP-04
 */
export class ErrorHandlingRetryService {
  constructor(
    private readonly repo: ErrorHandlingRetryRepository,
    private readonly settings: RetrySettingsPort,
    private readonly queue: JobQueuePort,
    private readonly events: JobEventPort,
    private readonly tenants: Pick<TenantFlags, 'statusOf'>,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    /** Writes the lines of the processing log; none when not given. */
    private readonly logs?: JobLogPort,
  ) {}

  /**
   * Report a failed try of a step (called by the workers, not over HTTP).
   * In plain words: count the try; while retries are left the step waits in the queue for the time given; otherwise step and job are failed together and the failed event is raised.
   *
   * @contract API-JOB-03
   * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12
   */
  async recordStepFailure(input: { jobId: string; position: number; errorCode: string }): Promise<FailureOutcome> {
    const job = await this.repo.find(input.jobId);
    const step = job?.steps.find((s) => s.position === input.position);
    if (!job || !step) throw new Error('JOB_NOT_FOUND');
    const errorCode = ERROR_CODES.includes(input.errorCode) ? input.errorCode : 'STEP_ERROR';
    const attempts = (await this.repo.bumpAttempt({ jobId: job.id, position: step.position, errorCode })) as number;
    const retries = retriesFor(step.step as StepCode, await this.settings.overrides(job.tenantId));
    const decision = afterFailure(attempts, retries);
    const reason = reasonFor(errorCode) as string;
    await this.repo.settle({ jobId: job.id, position: step.position, outcome: decision.action === 'retry' ? 'retry' : 'failed' });
    const retry = decision.action === 'retry';
    await this.logs?.record({ jobId: job.id, tenantId: job.tenantId, position: step.position, step: step.step, event: retry ? 'step.retry_scheduled' : 'step.failed', result: retry ? 'retry' : 'failed', errorCode, attempt: attempts, finishedAt: new Date() });
    if (!retry) await this.logs?.record({ jobId: job.id, tenantId: job.tenantId, event: 'job.failed', result: 'failed', errorCode });
    await this.audit.write({ actorId: 'system', action: decision.action === 'retry' ? 'job.step_retry_scheduled' : 'job.failed', tenantId: job.tenantId, targetId: job.id, result: decision.action === 'retry' ? 'success' : 'refused',
      detail: { step: step.step, attempts, error_code: errorCode, ...(decision.action === 'retry' ? { wait_seconds: decision.waitSeconds } : {}) } });
    if (decision.action === 'fail') await this.events.raise('job.failed', { jobId: job.id, tenantId: job.tenantId, step: step.step, errorCode, reason }).catch(() => undefined);
    return { attempts, decision, reason };
  }

  /**
   * Start a failed job again.
   * In plain words: the steps already done stay done; the failed step and the ones after it are queued again with their tries reset; then the job goes to the queue.
   *
   * @contract API-JOB-03
   * @ac       AC-PIP-10, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
   */
  async rerunJob(caller: Caller, params: unknown, key?: string): Promise<RerunView> {
    if (caller.role !== PLATFORM_ADMIN && caller.role !== 'A4') await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(RERUN_RULES.id, params) as { job_id: string }).job_id);
    return this.once(caller, `rerun:${id}`, key, async () => {
      const job = await this.repo.find(id);
      if (!job || (caller.role !== PLATFORM_ADMIN && job.tenantId !== caller.tenantId)) return this.refuse(caller, id, 'JOB_NOT_FOUND');
      if (job.state !== 'failed') await this.refuse(caller, id, 'JOB_NOT_RERUNNABLE');
      if (CLOSED.has((await this.tenants.statusOf(job.tenantId)) ?? 'removed')) await this.refuse(caller, id, 'TRANSITION_REFUSED');
      const again = await this.repo.resetForRerun(id);
      if (!again) return this.refuse(caller, id, 'JOB_NOT_RERUNNABLE');
      await this.audit.write({ actorId: caller.userId, action: 'job.rerun_requested', tenantId: again.tenantId, targetId: id, result: 'success', detail: { resume_from_step: resumePoint(again.steps)?.step } });
      await this.logs?.record({ jobId: id, tenantId: again.tenantId, step: resumePoint(again.steps)?.step, event: 'job.rerun', result: 'info' });
      await this.queue.enqueue([{ jobId: id, tenantId: again.tenantId }]).catch(() => undefined);
      return { jobId: id, state: again.state, resumeFromStep: resumePoint(again.steps)?.step };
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
