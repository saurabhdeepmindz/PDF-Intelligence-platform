/**
 * @file    asynchronous-job-processing.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of jobs. In plain words: a tenant reads only its own jobs; a platform administrator reads the jobs of every tenant but changes none; each job shows how far it has got, the tries used, the time limit of each step and where it would continue.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/asynchronous-job-processing.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_LIMIT, JOB_RULES, limitFor, progressOf, resumePoint } from '../job-rules';
import type { StepCode } from '../pipeline-rules';
import type { AsynchronousJobProcessingRepository, JobDetail } from '../repositories/asynchronous-job-processing';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller } from './tenant-onboarding.types';

/** The tenant's own time limits per step. Until the tenant setting is built, a stand-in answers "none", so the defaults apply. */
export interface TimeLimitsPort { overrides(tenantId: string): Promise<Partial<Record<StepCode, number>>> }
export interface JobStepView { position: number; step: string; state: string; attempts: number; errorCode?: string; startedAt?: Date; finishedAt?: Date; timeLimitSeconds: number }
export interface JobView {
  id: string; tenantId: string; pipelineId: string; pipelineName: string; pipelineVersion: number; documentId: string; state: string; priority: string; runAfter?: Date;
  progress: number; retriesUsed: number; resumeFromStep?: string; steps: JobStepView[]; createdAt: Date; startedAt?: Date; finishedAt?: Date;
}
const ROLES = new Set(['A1', 'A2', 'A3', 'A4']);

/**
 * AsynchronousJobProcessingService
 * Holds the business rules of the story.
 * In plain words: jobs are read only here; a tenant caller never sees another tenant's job, and asking for one gives "not found";
 * the answer carries progress, retries used and each step's time limit; every refusal is written to the audit trail without values.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-007; workflows W01; frd FR-137; contracts API-JOB-01, API-JOB-02
 * @story    US-PIP01-007
 * @contract API-JOB-01, API-JOB-02
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @owasp   A01 AC-SEC-PADM-14-01
 * @owasp   A01 AC-SEC-TADM-14-01
 * @owasp   A03 AC-SEC-PADM-14-02
 * @owasp   A09 AC-SEC-PADM-14-03
 */
export class AsynchronousJobProcessingService {
  constructor(
    private readonly repo: AsynchronousJobProcessingRepository,
    private readonly limits: TimeLimitsPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
  ) {}

  /**
   * List jobs.
   * In plain words: newest first; a tenant sees its own jobs, a platform administrator sees all and may narrow to one tenant.
   *
   * @contract API-JOB-01
   * @ac       AC-PIP-07, AC-SEC-PADM-14-01, AC-SEC-TADM-14-01
   */
  async listJobs(caller: Caller, query: unknown): Promise<{ items: JobView[]; nextCursor?: string }> {
    this.known(caller);
    const admin = caller.role === PLATFORM_ADMIN;
    const q = await this.checked(caller, () => this.validator.validate(admin ? JOB_RULES.listAll : JOB_RULES.list, query) as { limit?: number; cursor?: string; state?: string; pipeline_id?: string; document_id?: string; tenant_id?: string });
    const page = await this.repo.list({ filter: { tenantId: admin ? q.tenant_id : caller.tenantId, state: q.state, pipelineId: q.pipeline_id, documentId: q.document_id }, limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
    const cache = new Map<string, Partial<Record<StepCode, number>>>();
    const items: JobView[] = [];
    for (const j of page.items) {
      if (!cache.has(j.tenantId)) cache.set(j.tenantId, await this.limits.overrides(j.tenantId));
      items.push(this.view(j, cache.get(j.tenantId)));
    }
    return { items, nextCursor: page.nextCursor };
  }

  /**
   * Get one job.
   * In plain words: the job with its steps; another tenant's job, or an unknown one, is "not found".
   *
   * @contract API-JOB-02
   * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-02, AC-SEC-TADM-14-02
   */
  async getJob(caller: Caller, params: unknown): Promise<JobView> {
    this.known(caller);
    const id = await this.checked(caller, () => (this.validator.validate(JOB_RULES.id, params) as { job_id: string }).job_id);
    const found = await this.repo.find(id);
    if (!found || (caller.role !== PLATFORM_ADMIN && found.tenantId !== caller.tenantId)) {
      await this.audit.write({ actorId: caller.userId, action: 'job.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'JOB_NOT_FOUND', job_id: id } });
      throw new Error('JOB_NOT_FOUND');
    }
    return this.view(found, await this.limits.overrides(found.tenantId));
  }

  private view(j: JobDetail, own?: Partial<Record<StepCode, number>>): JobView {
    const resume = resumePoint(j.steps);
    return {
      id: j.id, tenantId: j.tenantId, pipelineId: j.pipelineId, pipelineName: j.pipelineName, pipelineVersion: j.pipelineVersion, documentId: j.documentId, state: j.state, priority: j.priority, runAfter: j.runAfter,
      progress: progressOf(j.steps), retriesUsed: j.steps.reduce((n, s) => n + Math.max(0, s.attempts - 1), 0),
      resumeFromStep: j.state === 'failed' || j.state === 'cancelled' ? resume?.step : undefined,
      steps: j.steps.map((s) => ({ ...s, timeLimitSeconds: limitFor(s.step as StepCode, own) })),
      createdAt: j.createdAt, startedAt: j.startedAt, finishedAt: j.finishedAt,
    };
  }

  private known(caller: Caller): void {
    if (!ROLES.has(caller.role)) throw new Error('FORBIDDEN');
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
