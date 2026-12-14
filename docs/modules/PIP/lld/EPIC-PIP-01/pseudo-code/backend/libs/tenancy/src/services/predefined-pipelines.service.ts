/**
 * @file    predefined-pipelines.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of pipelines. In plain words: every tenant sees the ready-made pipelines and its own; a ready-made pipeline is never changed by a tenant; a run makes one job with its steps for each document, all or none, on the version the pipeline has at that moment.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/predefined-pipelines.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { DEFAULT_LIMIT, PIPELINE_RULES, checkRun } from '../pipeline-rules';
import { DEFAULT_OFF_PEAK, startFor } from '../scheduling-rules';
import type { Lane, OffPeakWindow } from '../scheduling-rules';
import type { StepSetting } from '../pipeline-rules';
import type { JobRecord, PipelineRecord, PredefinedPipelinesRepository } from '../repositories/predefined-pipelines';
import type { TenantFlags } from './model-routing-fallback.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

/** The document modules answer whether a document belongs to the tenant. Until they exist, a stand-in accepts any valid identifier. */
export interface DocumentLookupPort { exists(tenantId: string, documentId: string): Promise<boolean> }
/** The queue: hands the new jobs to the workers. A failure leaves the jobs queued in the database. */
export interface JobQueuePort { enqueue(jobs: { jobId: string; tenantId: string }[]): Promise<void> }
/** The priority lane of a tenant (by its plan, or its own setting) and its off-peak hours. Until the settings exist, stand-ins answer the normal lane and the platform window. */
export interface SchedulingPort { laneOf(tenantId: string): Promise<Lane>; offPeakOf(tenantId: string): Promise<OffPeakWindow> }
export interface PipelineView { id: string; name: string; description: string; steps: StepSetting[]; predefined: boolean; version: number; scope: 'platform' | 'tenant'; copyOf?: string; updatedAt: Date }
export interface PipelineRunView { pipelineId: string; pipelineVersion: number; jobs: { jobId: string; documentId: string; state: string; priority: string; runAfter?: Date; steps: { position: number; step: string; state: string }[] }[] }
const ROLES = new Set(['A1', 'A2', 'A3', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);

export const pipelineView = (p: PipelineRecord): PipelineView => ({ id: p.id, name: p.name, description: p.description, steps: p.steps, predefined: p.predefined, version: p.version, scope: p.scopeKey === 'platform' ? 'platform' : 'tenant', copyOf: p.copyOf, updatedAt: p.updatedAt });

/**
 * PredefinedPipelinesService
 * Holds the business rules of the story.
 * In plain words: the ready-made pipelines are the platform's and cannot be changed by a tenant; a caller sees only the ready-made ones and its own;
 * a run names a pipeline and documents, makes the jobs in one write and records who asked; a repeat with the same key returns the first answer.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-005; workflows W01; frd FR-135; contracts API-PIP-01, API-PIP-02, API-PIP-05
 * @story    US-PIP01-005
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @owasp   A01 AC-SEC-PADM-13-01
 * @owasp   A01 AC-SEC-PADM-13-02
 * @owasp   A03 AC-SEC-PADM-13-03
 * @owasp   A04 AC-SEC-PADM-13-05
 * @owasp   A09 AC-SEC-PADM-13-04
 */
export class PredefinedPipelinesService {
  constructor(
    private readonly repo: PredefinedPipelinesRepository,
    private readonly documents: DocumentLookupPort,
    private readonly queue: JobQueuePort,
    private readonly tenants: Pick<TenantFlags, 'statusOf'>,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly scheduling: SchedulingPort = { laneOf: async () => 'normal', offPeakOf: async () => DEFAULT_OFF_PEAK },
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * List pipelines.
   * In plain words: a page with the ready-made pipelines first and then the caller's own.
   *
   * @contract API-PIP-01
   * @ac       AC-PIP-01, AC-PIP-03, AC-SEC-PADM-13-01
   */
  async listPipelines(caller: Caller, query: unknown): Promise<{ items: PipelineView[]; nextCursor?: string }> {
    this.known(caller);
    const q = await this.checked(caller, () => this.validator.validate(PIPELINE_RULES.list, query) as { limit?: number; cursor?: string });
    const page = await this.repo.list({ tenantId: this.tenantOf(caller), limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor });
    return { items: page.items.map(pipelineView), nextCursor: page.nextCursor };
  }

  /**
   * Get one pipeline.
   * In plain words: a ready-made pipeline or one of the caller's own; any other identifier is "not found", never another tenant's pipeline.
   *
   * @contract API-PIP-02
   * @ac       AC-PIP-02, AC-SEC-PADM-13-02
   */
  async getPipeline(caller: Caller, params: unknown): Promise<PipelineView> {
    this.known(caller);
    return pipelineView(await this.visible(caller, await this.pipelineId(caller, params)));
  }

  /**
   * Run a pipeline on documents.
   * In plain words: one job per document, each with its steps, written together on the version the pipeline has now; then handed to the queue.
   *
   * @contract API-PIP-05
   * @ac       AC-PIP-01, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
   */
  async runPipeline(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PipelineRunView> {
    this.known(caller);
    if (caller.role === PLATFORM_ADMIN) await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.pipelineId(caller, params);
    const pipeline = await this.visible(caller, id);
    const req = await this.checked(caller, () => checkRun(this.validator, input));
    const start = await this.checked(caller, async () => { const s = startFor(req, this.clock(), await this.scheduling.offPeakOf(caller.tenantId)); if ('problems' in s) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: s.problems }); return s.at; });
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, id, 'TRANSITION_REFUSED');
    await this.checked(caller, () => this.knownDocuments(caller.tenantId, req.documentIds));
    return this.once(caller, `run:${id}`, key, async () => {
      const jobs = await this.repo.inTransaction(async (tx) => {
        const made = await this.repo.createJobs(tx, { tenantId: caller.tenantId, pipeline, documentIds: req.documentIds, actorId: caller.userId, priority: await this.scheduling.laneOf(caller.tenantId), runAfter: start });
        await this.audit.write({ actorId: caller.userId, action: 'pipeline.run_requested', tenantId: caller.tenantId, result: 'success', detail: { pipeline_id: id, pipeline_version: pipeline.version, documents: made.length, jobs: made.map((j) => j.id) } });
        return made;
      });
      await this.queue.enqueue(jobs.map((j) => ({ jobId: j.id, tenantId: j.tenantId }))).catch(() => undefined);
      return { pipelineId: id, pipelineVersion: pipeline.version, jobs: jobs.map(jobView) };
    });
  }

  private async knownDocuments(tenantId: string, ids: string[]): Promise<void> {
    const problems: FieldProblem[] = [];
    for (const [i, documentId] of ids.entries()) if (!(await this.documents.exists(tenantId, documentId))) problems.push({ field: `document_ids[${i}]`, problem: 'is not a document of this tenant' });
    if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  }

  /** The pipeline when it is ready-made or the caller's own; anything else is not found. */
  private async visible(caller: Caller, id: string): Promise<PipelineRecord> {
    const found = await this.repo.find(id);
    if (!found || (found.scopeKey !== 'platform' && (caller.role === PLATFORM_ADMIN || found.scopeKey !== caller.tenantId))) return this.refuse(caller, id, 'PIPELINE_NOT_FOUND');
    return found;
  }

  private tenantOf(caller: Caller): string | undefined { return caller.role === PLATFORM_ADMIN ? undefined : caller.tenantId; }

  private async pipelineId(caller: Caller, params: unknown): Promise<string> {
    return this.checked(caller, () => (this.validator.validate(PIPELINE_RULES.id, params) as { pipeline_id: string }).pipeline_id);
  }

  private known(caller: Caller): void {
    if (!ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }

  private async refuse(caller: Caller, pipelineId: string | undefined, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'pipeline.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(pipelineId ? { pipeline_id: pipelineId } : {}) } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'pipeline.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}

const jobView = (j: JobRecord): PipelineRunView['jobs'][number] => ({ jobId: j.id, documentId: j.documentId, state: j.state, priority: j.priority, runAfter: j.runAfter, steps: j.steps.map((s) => ({ position: s.position, step: s.step, state: s.state })) });
