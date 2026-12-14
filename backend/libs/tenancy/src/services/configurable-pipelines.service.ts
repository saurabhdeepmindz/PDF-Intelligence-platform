/**
 * @file    configurable-pipelines.service.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Holds the business rules of configurable pipelines. In plain words: a tenant copies a pipeline and changes its copy (steps on or off, in any order that works, with options); a ready-made pipeline is never changed; each change of the steps is a new version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/services/configurable-pipelines.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import { MAX_DESCRIPTION, MAX_PIPELINES_PER_TENANT, PIPELINE_RULES, checkConfigure, checkCopy, sameSettings } from '../pipeline-rules';
import type { CustomOptionRules } from '../pipeline-rules';
import type { PipelineRecord } from '../repositories/predefined-pipelines';
import type { ConfigurablePipelinesRepository } from '../repositories/configurable-pipelines';
import type { TenantFlags } from './model-routing-fallback.service';
import { pipelineView } from './predefined-pipelines.service';
import type { PipelineView } from './predefined-pipelines.service';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort } from './tenant-onboarding.types';

const ROLES = new Set(['A1', 'A2', 'A3', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);

/**
 * ConfigurablePipelinesService
 * Holds the business rules of the story.
 * In plain words: only a tenant works on pipelines, and only on its own copies; the steps are checked so that they can work together and the reason is told;
 * a change of the steps makes a new version, a change of name or description does not; two people changing the same pipeline cannot overwrite each other.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-006; workflows W02; frd FR-136; contracts API-PIP-04, API-PIP-03
 * @story    US-PIP01-006
 * @contract API-PIP-04, API-PIP-03
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-04
 * @owasp   A01 AC-SEC-PIP-01
 * @owasp   A03 AC-SEC-PIP-02
 * @owasp   A04 AC-SEC-PIP-03
 * @owasp   A09 AC-SEC-PIP-04
 */
export class ConfigurablePipelinesService {
  constructor(
    private readonly repo: ConfigurablePipelinesRepository,
    private readonly tenants: Pick<TenantFlags, 'statusOf'>,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    /** The option rules of the custom steps the project registered (FR-140.2); none until a plug-in is registered. */
    private readonly custom: () => CustomOptionRules = () => ({}),
  ) {}

  /**
   * Change the steps and settings of a pipeline.
   * In plain words: the name, the description and the whole list of steps of one of the tenant's own pipelines; a new version when the steps change.
   *
   * @contract API-PIP-04
   * @ac       AC-PIP-04, AC-PIP-05, AC-SEC-PIP-02, AC-SEC-PIP-04
   */
  async configurePipeline(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PipelineView> {
    const id = await this.begin(caller, params);
    const current = await this.own(caller, id);
    if (current.predefined) await this.refuse(caller, id, 'PIPELINE_READ_ONLY');
    const req = await this.checked(caller, () => checkConfigure(this.validator, input, this.custom()));
    return this.once(caller, `change:${id}`, key, async () => {
      if (req.name && (await this.repo.nameTaken(caller.tenantId, req.name, id))) await this.refuse(caller, id, 'PIPELINE_NAME_TAKEN');
      const stepsChanged = req.steps !== undefined && !sameSettings(req.steps, current.steps);
      const saved = await this.repo.inTransaction(async (tx) => {
        const done = await this.repo.update(tx, id, current.version, { name: req.name, description: req.description, steps: req.steps, version: current.version + (stepsChanged ? 1 : 0), actorId: caller.userId });
        if (!done) return this.refuse(caller, id, 'PIPELINE_CHANGED');
        await this.record(caller, 'pipeline.changed', { pipeline_id: id, from_version: current.version, to_version: done.version, fields: [req.name !== undefined && 'name', req.description !== undefined && 'description', req.steps !== undefined && 'steps'].filter(Boolean) });
        return done;
      });
      return pipelineView(saved);
    });
  }

  /**
   * Copy a pipeline to change it.
   * In plain words: the copy is the tenant's own, starts at version 1, remembers what it was copied from and can be changed freely.
   *
   * @contract API-PIP-03
   * @ac       AC-PIP-04, AC-PIP-06, AC-SEC-PIP-02, AC-SEC-PIP-04
   */
  async copyPipeline(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PipelineView> {
    const id = await this.begin(caller, params);
    const source = await this.own(caller, id, true);
    const req = await this.checked(caller, () => checkCopy(this.validator, input));
    return this.once(caller, `copy:${id}`, key, async () => {
      const saved = await this.repo.inTransaction(async (tx) => {
        if (await this.repo.nameTaken(caller.tenantId, req.name, undefined, tx)) await this.refuse(caller, id, 'PIPELINE_NAME_TAKEN');
        if ((await this.repo.countOwn(caller.tenantId, tx)) >= MAX_PIPELINES_PER_TENANT) await this.refuse(caller, id, 'PIPELINE_LIMIT_REACHED');
        const made = await this.repo.create(tx, { tenantId: caller.tenantId, name: req.name, description: (req.description ?? `A copy of ${source.name}.`).slice(0, MAX_DESCRIPTION), steps: source.steps, copyOf: source.id, actorId: caller.userId });
        await this.record(caller, 'pipeline.copied', { source_id: id, pipeline_id: made.id });
        return made;
      });
      return pipelineView(saved);
    });
  }

  /** Who may call, the pipeline identifier, and the open state of the tenant. A platform administrator has no tenant of its own. */
  private async begin(caller: Caller, params: unknown): Promise<string> {
    if (!ROLES.has(caller.role) || caller.role === PLATFORM_ADMIN) await this.refuse(caller, undefined, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(PIPELINE_RULES.id, params) as { pipeline_id: string }).pipeline_id);
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, id, 'TRANSITION_REFUSED');
    return id;
  }

  /** The caller's own pipeline; a ready-made one is returned only for a copy and is read-only otherwise; anything else is not found. */
  private async own(caller: Caller, id: string, orReadyMade = false): Promise<PipelineRecord> {
    const found = await this.repo.find(id);
    if (found?.scopeKey === caller.tenantId) return found;
    if (found?.scopeKey === 'platform') return orReadyMade ? found : this.refuse(caller, id, 'PIPELINE_READ_ONLY');
    return this.refuse(caller, id, 'PIPELINE_NOT_FOUND');
  }

  private async refuse(caller: Caller, pipelineId: string | undefined, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'pipeline.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(pipelineId ? { pipeline_id: pipelineId } : {}) } });
    throw new Error(code);
  }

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

  private record(caller: Caller, action: string, detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, result: 'success', detail });
  }
}
